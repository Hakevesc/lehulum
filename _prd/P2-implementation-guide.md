# M-PESA Lehulum — P2 implementation guide

Hand-off for building the P2 items that are **not done yet**, from
*Product Requirement Document – M-PESA Lehulum APP enhancement P2 Items* (Nov 2026).
Written so another engineer/AI can build each feature in this repo the same way the finished ones were built.

| P2 item | Status | Section |
|---|---|---|
| Send Again / Pay Again | Receipt actions now reopen wallet, bank, merchant, and bill amounts prefilled; repeated receipts get a new reference. Transaction history row actions remain | [A](#a-send-again--pay-again) |
| Scheduled (recurring) payment | `Scheduled Payments.html` has setup, date/amount validation, PIN confirmation, edit, stop, run simulation/history, and receipt shortcuts; provider mandates and automatic retries remain simulated | [B](#b-scheduled-payment) |
| Split Bill | **Done** — `Split Bill.html` (reference implementation) | — |
| Pay For Me | `Pay For Me.html` has requester/payer demo views, send/pay/decline, expiry, duplicate checks, blocking, and insufficient-balance entry points; push/SMS and actual bill/merchant settlement are simulated | [C](#c-pay-for-me) |
| Ticketing platform | `Tickets.html` now has event search/filters, details, section seat map, 5-minute hold, PIN checkout, digital QR tickets, sharing, calendar export, reminders, and support FAQ | [D](#d-ticketing) |
| Switch Account | `Switch Account.html` supports up to 3 linked demo accounts, OTP/PIN, switching, and PIN removal; Home reflects the active name/balance; transaction history remains shared demo data | [E](#e-switch-account) |
| Expense Tracker ("My Spend") | `My Spend.html` covers consent, dashboard/charts, budgets, editable custom categories, manual entry, transaction CSV import/export, PDF, and monthly milestones | [F](#f-expense-tracker-my-spend) |
| Loyalty platform | Draft exists under `Loyalty/`; PRD has a heading only — **needs a spec before product behavior is approved** | [G](#g-loyalty) |
| Flow export starts at Home (Figma) | Home + More Services lead-ins added to every Income Protection export flow | [H](#h-figma-flow-export--start-every-flow-at-home) |

---

## 0. Ground rules (read first)

### Repo, preview, git
- Repo root: `M-PESA Hub/M-PESA Lehulum` — static HTML/CSS/JS, no build step. Deployed on Vercel (`lehulum.vercel.app`) from `main`.
- Preview: `.claude/launch.json` → server **`static-alt`** on **port 8766**. Test at phone size (375×812) and check the console has no errors.
- Git: commit and push to **`main` on `origin`** only, **only when the product owner says "push"**. Never push to other remotes, never edit `.gitignore`. Never commit `.claude/launch.json`, `.chrome-*` folders, `Loyalty/`, `portal/screenshots/*`, `next-smart-ui-designer`, `Term Loan Feature URS.docx`, `Term Loan - Translation EN-AM.csv`.
- Another AI also edits this repo: always build on the current files, never revert someone else's work.

### Design rules (the product owner is strict about these)
- **Minimal text.** Short titles, the input/action, the one number that matters. No explanatory sub-lines, helper paragraphs or consent essays unless asked. Lists: keep to the essentials (≈4 items, not 6).
- Primary red `#FE353D` (dark `#E5141E`/`#C90F18`), ink `#1C1C21`, grey text `#7C7C87`, background `#F5F5F5`, font **Switzer** (`api.fontshare.com`, weights 400–800).
- **Cards are white with a soft pink fade**, not solid red:
  `background: radial-gradient(70% 80% at 92% 8%, #FFE9EA 0%, rgba(255,233,234,0) 70%), #FFF;`
  optional thin outline `box-shadow: 0 4px 16px rgba(15,23,42,.06), inset 0 0 0 1px #FFE1E3;`
- Ticks / checks: small **light-pink circle with a red tick** (`#FFE4E5` bg, `#FE353D` stroke).
- Buttons: red primary `.btn-primary` (52px, radius 14). Pairs at the bottom: black left + red right (see Withdraw Cash "Scan QR / Continue").
- Bottom action bar **pinned to the very bottom of the phone frame** (see Split Bill `#foot` + `syncFoot()`), content scrolls under it.
- No loading screens, no unrequested decorative indicators, English only (translations handled by CSV, see below).

### Building blocks to reuse (don't reinvent)
| Need | Use |
|---|---|
| Page head / CSS | Copy the `<head>` of `Split Bill.html`: `styles/design-tokens.css`, `base.css`, `component-status-bar.css`, `component-sc-card.css`, `savings.css`, then page `<style>`, then `styles/device.css` |
| Phone frame + status bar | Copy the `.phone-frame` + `.status-bar` markup from `Split Bill.html` |
| People / avatars / contact picker | `savings-store.js` (`SV.ME`, `SV.CONTACTS`, `SV.person(id)`, `SV.fmt`, `SV.fmtPhone`) and `savings-ui.js` (`SVUI.av(person)`, `SVUI.memberPicker({ picked, button, onDone })`) |
| Hero card, cards, lists, sheets, toast | `.sc-card` (`s-label`, `s-amount`, `s-row`, `s-bar`, `s-stats`), `.card`, `.pocket`, `.sheet` + `.scrim`, `.toast`, `.chip.ok/.behind/.none` (all in `savings.css` / `component-sc-card.css`) |
| Single-page app pattern | `Split Bill.html`: `state`, `go(screen)`, `paint()`, `foot()`, `back()`, data in `sessionStorage` |
| **M-PESA PIN** | `Term Loan - Enter PIN.html` — write `sessionStorage.termLoanData = JSON.stringify({ kind, header, title, amount, sub, logo?, initials?, btn, next, back })`, then navigate. Any 4 digits pass; it goes to `next` (add a query flag like `?paid=ID` and handle it on return). See `toPin()` in `Split Bill.html`. |
| Fayda (mandatory KYC) | Already linked if `sessionStorage.faydaLinked === '1'`. Otherwise bottom-sheet FAN → code (see `faydaSheet()` in `Manage Income Protection/index.html`) → `Confirm Profile.html?next=<return url>` which sets `faydaLinked` and returns. |
| Receipts | Existing receipt pages (`Send Money Receipt.html`, `Merchant Payment Confirmation.html`, `Pay Utility *.html`) — reuse their layout for new receipts |
| Test-data / Figma button / flow list | Include `figma-export.js` and `test-scenarios.js` at the end of `<body>` like other pages (they also load `flow-picker.js`: long-press anywhere opens the list of all flows) |

### Registering a page
Every new page must be added to the App Hub list in **both** `index.html` and `404.html` (array `const pages = [ … ]`, entries `{ group, label, file, icon }`), in the right group. The long-press flow list reads this array automatically.

### Translations
Build in **English**. Multilingual text follows the Income Protection pattern (`T` keyed labels, `PH` English→translation phrases, `RX` patterns, `localize()`), and translations are reviewed through the CSV exported from the flow-export page (Type, Key, English, Amharic, Afaan Oromoo, Tigrinya, Af-Soomaali). Don't add language-specific screens.

### Figma
Every service's flows are listed in `figma-flow/flows/` and exported from one page, `Flow Export.html` (pick the service there); it captures editable layers with `figma-flow/figma-capture.js` and the zip is imported with the **M-PESA Flow Import (Lehulum)** plugin (`figma-flow/plugin`). Add your feature's flows there when it's done.

### Definition of done (every feature)
1. All screens/states below exist and are reachable by tapping (no dead buttons, no `alert()`).
2. Entry points wired from the existing pages listed in the section.
3. Registered in `index.html` + `404.html`.
4. Checked in the preview at 375×812: no console errors, bottom bar pinned, text not clipped.
5. Minimal text respected.
6. Flows added to the service's file in `figma-flow/flows/`.

---

## A. Send Again / Pay Again

**PRD:** repeat a successful Send Money, bill or merchant payment with details pre-filled; amount editable; current fee + total shown; PIN every time; new unique reference; SMS + receipt; only for successful transactions (not failed/reversed/pending/cancelled); no duplicate on double-tap/timeout.

### Entry points (exist today, currently do nothing useful)
| Page | Button | Today |
|---|---|---|
| `Send Money Receipt.html` | Send Again → `sendAgain()` | toast only (line ~967) |
| `Merchant Payment Confirmation.html` | Pay Again → `payAgain()` | goes to `Pay Merchant.html` empty |
| `Pay Utility EEU.html` (+ DSTV, ET, School, Water) | Pay Again → `payAgain()` | toast only |
| `Bill Payment Confirmation.html` | Send Again → `sendAgain()` | goes to `Pay Bill.html` empty |
| `Transaction History.html` / `My Activity.html` | — | add "Send again" / "Pay again" on each **successful** row (and in its detail sheet) |

### How
1. **Shared helper** `repeat-tx.js` (root): `RepeatTx.save(tx)` writes `sessionStorage.repeatTx = { kind: 'wallet'|'bank'|'merchant'|'bill', recipient/biller/merchant fields, account/ref, lastAmount, lastRef }`; `RepeatTx.take()` reads and clears it.
2. **Send Again** → set `repeatTx` + the existing `sendTarget` (already read by `Transfer to Wallet_Enter Recipient.html` → `loadTarget()`), then open the recipient/amount step with **name + phone filled and the name check already passed**; amount field pre-filled with the last amount and **editable**.
3. **Pay Again (bill)** → set the existing `selectedBiller` (read by `Bill Payment_Enter Account.html`) plus account/reference → land on the amount/review step (`Bill Payment_Enter Amount.html` → `Bill Payment_Review.html`), account validated.
4. **Pay Again (merchant)** → `Pay Merchant.html` with merchant name + till resolved (it already has a `merchantResolved` flag) and the amount pre-filled.
5. Review step shows **fee recalculated now** (use the current tariff function on that page, never the old fee), total, then PIN, then the normal receipt with a **new** reference.
6. Show the buttons only when the receipt/row status is successful; hide for Failed/Reversed/Pending/Cancelled.
7. Double-submit guard: disable the confirm button after first tap; on the receipt page ignore a second render for the same in-flight id.

### Acceptance
- From each entry point the user reaches the amount step in ≤1 tap with details filled; can change the amount; sees current fee; enters PIN; gets a new receipt/ref.
- Failed/reversed rows in history have no repeat button.

---

## B. Scheduled payment

**PRD:** automate recurring Paybill (EEU, DSTV, water…), Send Money, Send to bank, packages. Frequency daily/weekly/monthly, start + end date, reminders (1/3 days before), low-balance alert, edit/cancel any time (PIN for set-up/edit/cancel), list of upcoming and past runs, summary per month; start date not in the past, end ≥ one cycle after start; send-money amount limit; retries (3 on connectivity; bill fetch retry 16/32/48h); max 2 scheduled utility payments per MSISDN; 3rd-party direct debits (consent via push, shown in the list).

### Reference to copy
Savings already has this exact pattern: **`Savings - Recurring.html`** (list: summary "Per month / Next transfer", All/Active/Paused tabs, cards with Edit / Pause / Delete) and **`Savings - Auto Save.html`** (set-up form). Income Protection's auto-pay (`autopayScreen`, `editAuto`, `stopAuto` in `Manage Income Protection/index.html`) is the minimal version. **No Pause** for payments (the owner removed Pause for auto-pay) — Edit + Stop only.

### Screens (new file `Scheduled Payments.html`, single-page app)
1. **Scheduled payments** (from `Account.html` → `handleMenuClick('Schedule Payment')`): summary card (Out this month · Next payment), tabs All / Active / Ended, one card per schedule: icon/logo, name, "500 ETB · Monthly", "Next 15 Jan", status chip, Edit · Stop. Empty state + "New schedule".
2. **New schedule — type**: Bill (pick biller), Send money (pick contact), Send to bank, Package.
3. **Details** (one screen): recipient/biller/account (validated name shown), amount (bills: "Outstanding amount" toggle), frequency chips Daily/Weekly/Monthly, start date, end date (or "Until I stop"), reminder chips 1 day / 3 days.
4. **Review** → PIN (`termLoanData` with `kind:'schedule'`) → **Scheduled** success with the summary.
5. **Edit** sheet (amount, frequency, end, reminder) → PIN → toast. **Stop** sheet → PIN → status Ended.
6. **History** (inside a schedule): past runs with Paid / Failed (low balance) / Retrying.
7. **Third-party** cards (e.g. "Ethio Telecom package — set up by ethio telecom") with a "3rd party" tag; Stop only.

### Also add "Schedule this" entry points
After a successful bill/send/package receipt add a secondary action **"Schedule"** that opens step 3 pre-filled (same `repeatTx` data as section A).

### Rules to enforce in the UI
- Start date ≥ today; end date ≥ start + one cycle (show inline error, disable Continue).
- Max 2 utility schedules per number → third one shows a short error.
- Send-money amount cap (e.g. 10,000 ETB) → inline error.

### Acceptance
Create, edit, stop each type; see next date; reminders chosen; validation errors show; appears in the list and survives navigation (sessionStorage).

---

## C. Pay For Me

**PRD:** ask someone else to pay a merchant/QR or utility bill for you. Payer gets a push + in-app request, approves with PIN. Both get SMS. Entry: under Pay with M-PESA, and **automatically offered on insufficient balance**. View all requests, accept/decline, **block a number**. Duplicate rule (10 min), same request same day not allowed, expiry 1 h merchant / 24 h utility, refunds go to the payer.

### Screens (new `Pay For Me.html`, single-page app; reuse Split Bill's request card + sheets)
1. **Pay For Me** home: tabs **Sent** / **Received**. Cards: who, what (merchant/biller + amount), status chip Pending / Paid / Declined / Expired, time left.
2. **New request**: pick what to pay (recent merchant/bill or from the insufficient-balance hand-off), pick a person (`SVUI.memberPicker`, one person), optional note (≤40 chars) → **Send request** → sent state with expiry countdown.
3. **Received request** (payer side): merchant/biller logo, amount, requester, Decline / Pay → PIN (`termLoanData`) → paid.
4. **Decline** sheet with "Block this number" option. **Blocked numbers** list in a ⋯ menu with Unblock.
5. **Hand-off on insufficient balance**: on `Bill Payment_Insufficient Balance.html` and the merchant insufficient state in `Pay Merchant.html`, add a button **"Ask someone to pay"** → step 2 pre-filled.

### Rules
Same org + same amount same day while pending → "You already asked for this today". Expiry: merchant 1 h, utility 24 h → status Expired. Duplicate within 10 min blocked.

### Acceptance
Requester and payer sides both work end to end (simulate the payer with a "View as payer" demo switch or a `?as=payer` URL); insufficient-balance pages offer it; block/unblock works.

---

## D. Ticketing

**PRD:** browse events by category (concerts, sports, cinema, tour & park, training), search + filters (date, location, type), event detail, ticket types (VIP/Regular…), **seat selection** with seat states (available / selected / reserved 5 min / sold / blocked) and price by section, checkout with a **5-minute hold** that releases on timeout, digital tickets (view/share/download, add to calendar), reminders, support/FAQ.

### Starting point
`Buy Ticket.html` exists (More Services → Event & Tickets). Turn it into (or replace it with) a single-page app `Tickets.html`; keep `Buy Ticket.html` redirecting to it.

### Screens
1. **Events**: search bar, category chips, featured banner carousel, event cards (image, title, date, venue, from-price).
2. **Filters** sheet: date range, location, type.
3. **Event detail**: banner, date/time, venue (map link), description (short), ticket types with price, **Choose seats** (seated events) or quantity stepper (general admission).
4. **Seat map**: sections (VVIP, VIP, East, West) → rows A… → seats; legend; tap to select (max 6); selected seats + total in the pinned bottom bar; **5:00 countdown** starts on Continue.
5. **Checkout**: seats, section, row, price each, fee, total → PIN → success.
6. **My tickets**: upcoming / past; ticket detail with QR, seat/section/row, Share, Download PDF, Add to calendar.
7. Timeout state: "Seats released" with Choose again.

### Data
Seed 6–8 events across categories in a JS array; seats generated per section with a few `sold`/`blocked`; hold stored with an expiry timestamp in sessionStorage.

### Acceptance
Browse → search/filter → detail → pick seats → hold countdown → pay → ticket with QR; timeout releases seats; sold/blocked seats can't be picked.

---

## E. Switch Account

**PRD:** link two or more M-PESA accounts to one app; add via MSISDN + OTP + authentication; switch from the Account tab without logging out; balance/history/services follow the active account; remove a linked account with security check; show active indicator.

### Where
`Account.html` (Account tab). Add a **"Switch account"** row near the profile header.

### Screens
1. **Accounts** sheet: list of linked accounts (avatar, name, masked number, "Active" tag), **+ Add account**.
2. **Add account**: number → OTP (6 boxes, like the Fayda code sheet) → PIN of that account → linked toast.
3. **Switch**: tap an account → short "Switching…" is not allowed (no loading screens) — switch instantly, toast "Now using 09•• ••• 421", Home re-renders with that account's name, balance, transactions.
4. **Remove** (⋯ on a row) → confirm sheet → PIN → removed (can't remove the active one).

### How
Store `sessionStorage.accounts = [{ id, name, phone, avatar, balance, … }]` and `activeAccount`. `Lehulum Home.html` and `Account.html` read the active account for name/number/balance (find where the greeting "Good Morning, Aster" and balance are rendered and read from it). Limit e.g. 3 linked accounts.

### Acceptance
Add a second account with OTP, switch back and forth from Account, Home shows the right name/balance each time, remove works, active can't be removed.

---

## F. Expense Tracker ("My Spend")

**PRD:** auto-categorised spending (Food & Dining, Transport, Utilities, Entertainment, Personal/Health, Others — editable), dashboard with pie (category split) + bar/line (over time), total this month, top 3 categories, vs last period, manual entry (amount, category, date, note, icon quick-add), category budgets with alerts at 90%/over, edit categories, full history, export PDF/CSV, consent, weekly/monthly summary, badges.

### Where
There is a "My Spend" entry in the real app; in the prototype add it to Home quick actions or `My Activity.html` and create `My Spend.html` (single-page app).

### Screens
1. **My Spend**: month switcher, total + "vs last month" chip, **donut** by category (legend with amounts), **bar chart** by week, top 3 categories.
2. **Category** detail: its transactions, budget bar.
3. **Budgets**: per category amount, progress bar, 90% warning colour, over-budget red; "Suggested" values from last month.
4. **Add expense** (manual cash spend): amount, category icons grid, date, note → saved.
5. **Transactions**: full list with category chip; tap → recategorise sheet.
6. **Export** sheet: PDF / CSV (CSV can be real: build and download it).
7. First visit: one-line consent ("Use my transactions to track spending") with Allow.

### Charts
Draw with inline SVG (no chart library): donut = `stroke-dasharray` arcs, bars = `<rect>`s. Use the red palette + greys; one accent per category.

### Acceptance
Dashboard numbers add up; adding an expense updates the totals; budget at ≥90% shows a warning; recategorising moves the amount; CSV downloads.

---

## G. Loyalty

The PRD only has the heading "Loyalty Platform". **Don't build until there's a spec.** An untracked `Loyalty/` folder exists in the repo — check with the product owner whether it's the start of this; it must not be committed until they say so.

---

## H. Figma flow export — start every flow at Home

**Request:** every exported flow must start at the app's starting point (Lehulum Home with the balance card, as in the Figma screenshots) and run to the final step, so reviewers see where it starts and where it ends. Today some Income Protection flows start mid-way and some are one screen (e.g. Payment history).

### How (in `Manage Income Protection/flow-export.html`)
1. Add a lead-in to every flow (like the Merchant Lite export does with `unshift`):
   - `['Home', '../Lehulum Home.html', '']` (set `sessionStorage.lehulumAuth = '1'` in `prepare()` so Home doesn't redirect to login),
   - `['More Services', '../More Services.html', '']`,
   - then the Income Protection entry (`index.html`, offer page for new users or `?member=1` My protection for members),
   - then the flow's own steps.
   Skip the lead-in for flows that are only sheet variations if the owner prefers (flag `only: true`).
2. Make single-screen flows full journeys, e.g. **Payment history** = Home → More Services → My protection → Payment history; **Tracker** = … → My protection → Tracker → See more.
3. `load()` already accepts full page paths (`/\.html/` in the step's 2nd field) and `root()` falls back to `.phone-frame`; make sure the flat-screen CSS (`FLAT`) also covers Home's frame (it targets `#phoneFrame, .phone-frame`).
4. Re-run the capture check (all steps load, no errors), then export.

---

## Suggested order
1. **A. Send/Pay Again** (small; buttons already exist) — also gives the `repeatTx` data that B reuses.
2. **H. Flow export from Home** (small; unblocks Figma reviews).
3. **B. Scheduled payment** (copy Savings recurring).
4. **C. Pay For Me** (reuse Split Bill request/PIN pieces).
5. **F. Expense Tracker**, **E. Switch Account**, **D. Ticketing** (largest).
6. **G. Loyalty** after a spec exists.
