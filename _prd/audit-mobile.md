# Mobile UI vs PRD — Gap Analysis

Scope: `Income Protection.html` (360×780 journey, 14 screens, `?flow=individual|partner|approved`), `Trackers.html` (5 views), entry points in `More Services.html:133–141` and `index.html:474–484`. Read-only audit; design language not assessed.
Verdict in one line: the happy path from "details → identity → consent → pending" is a polished demo, but every *outcome* state the PRD demands (verification, KYC, enrollment, payment, lapse, claim RFI/decision/payout, reward fulfilment, support case) is absent or faked.

## 1. Coverage summary table

### 1a. Functional requirements (FR-01…FR-19; PRD mixes `FR-8/9/10` with `FR-01` zero-padding — kept as written)

| PRD item | Type | Present in mobile? | Where (screen/function) | Depth | Gap |
|---|---|---|---|---|---|
| FR-01 Partner / association management | FR | Yes (token) | `home` partner variant (`Income Protection.html:470–493`), offer partner branch `:524`, back map `:447` | partial | Hardcoded `?flow=partner`; no partner/association ID, partner type, agreement dates or permitted acquisition channel shown or captured. Only a "Partner Verified" pill (`:478`). |
| FR-02 Membership verification | FR | No | — | missing | No invitation link/code/association-reference entry, no membership lookup, no success / pending / failure state. Partner flow *assumes* verification already happened (`:478`, `:485–486`). |
| FR-03 Individual registration | FR | Yes | `chooseScreen` `:497–507`, `continueProfile` `:769–774` | partial | Name/phone/occupation only; no M-PESA account identification, no OTP/confirm (`OTP Verification.html`, `Confirm Profile.html` exist but are unreferenced), no existing-customer lookup. Phone hard-restricted to `07\d{8}` (`:772`). |
| FR-04 KYC and eligibility | FR | Yes | `identityScreen` `:510–519`, `continueIdentity` `:775–783` | partial | Pass-only path: `eligibleChecked` flips true after a length check. No fail, referral, retry, reason codes; no insurer eligibility call. Banner says "Demo only · no live identity check" (`:518`). |
| FR-05 Disclosure and consent | FR | Yes | `offerConsentControls` `:671–675`, footer gate `:737` | partial | One checkbox; no disclosure version, no timestamped consent record, no consent receipt ID. Disclosure = link to `policyDetails`, which is placeholder for non-approved users. |
| FR-06 Product information | FR | Yes | `policyDetailsScreen` `:540–555`, hero `:526–537` | partial | Non-approved state renders "Insurer confirms" / "Policy terms" (`:533–535`, `:548–550`). No benefit limits, exclusions, claim process or named insurer ("M-PESA Insurer", `:528`). Only the approved demo shows 150 ETB + 14-day waiting (`:546–547`). |
| FR-07 Enrollment | FR | Yes | `submittedScreen` `:565–575`, `submitEnrollment` `:784–787` | partial | Pending only ("Waiting for insurer review"). No confirmed / declined / failed, no decline reason, no activation handoff; timeline is 2 of 3 nodes hardcoded (`:570–572`). |
| FR-8 Payment collection | FR | Yes | `paymentScreen` `:639–648`, dashboard CTA `:741` | partial | Shows amount/frequency/wallet and a recurring checkbox; no M-PESA PIN authorisation (pattern exists: `Bill Payment_Enter PIN.html:168–177`, `pin-feedback.js`), no receipt/transaction ID (`Airtime Confirmation.html:169–171`), no policy-reference reconciliation, no failed/insufficient/timeout state. |
| FR-9 Coverage dashboard | FR | Yes | `coverTab` `:582–602`, `policyDetailsScreen` `:543–547` | partial | Status pill + policy ref + premium. "Premium and due date" row has **no date** (`:598`); payment history is prose ("Reminders and history", `:599`) not a list; status is hardcoded, not "authoritative insurer status". |
| FR-10 Renewal / lapse | FR | No | — | missing | No grace, lapse, reinstatement or cancellation state, notice or action. Only `Active` / `Pending` / `Active Demo` pills (`:585`). Repo has state-screen precedent (`Account Status.html:156–157`) that is not reused. |
| FR-11 Claims initiation | FR | Yes | `claimScreen` `:650–658` | partial | Type/date/description + *optional* file; no required-evidence checklist, no evidence rules per claim type, no cover/eligibility pre-check, upload is local-only (`:656`). |
| FR-12 Claims tracking | FR | Yes | `claimSentScreen` `:660–669`, `claimsTab` `:604–620` | partial | Reference + 3-node static timeline ("In Progress · Demo tracking", fixed 60% `:609`). No insurer RFI, no decision/reason, no status feed, no document re-upload. |
| FR-13 Payout facilitation | FR | No | — | missing | No payout screen, amount, destination, timeline or reconciliation. Closest artefact is a static "Wallet Payout — Pending approval" row in `Trackers.html:373`. |
| FR-14 Rewards engine | FR | Yes | `rewardsTab` `:622–627` | partial | 3 static cards; no trigger/eligibility rules, inventory, expiry, fulfilment status or reversal. |
| FR-15 Telecom bundle fulfilment | FR | No | — | missing | No bundle award, status, expiry or retry surface anywhere in the journey or Trackers. |
| FR-16 Goal tracking | FR | Yes | `Trackers.html:365–385` (`goalsScreen`), `saveGoal` `:455–462` | partial | Goal list + progress + create sheet. No contributions, no milestones, no "held in a separate approved savings product" disclosure/consent — just a link to `Savings.html` (`:376`). |
| FR-17 Notifications | FR | Yes | `Trackers.html:387–398` (`remindersScreen`) | partial | 4 hardcoded alerts (one premium, one claim). No event-driven enrollment/payment/coverage/reward alerts, no channel preference, no deep-link accuracy (claim alert routes to the goals view, `:238`). |
| FR-18 Customer support | FR | Yes | `helpTab` `:629–637` | partial | 3 FAQ accordions; "Customer care" is a toast "coming soon" (`:636`). No case creation, case reference, complaint route, ownership or escalation. |
| FR-19 Reporting | FR | No | — | missing | No customer statement/report in the mobile journey (`Manage Statement.html` exists but is not linked from Income Protection). Portal-only per PRD. |

### 1b. Additional Features (PRD "Additional Features" + "My Goals")

| PRD item | Type | Present in mobile? | Where | Depth | Gap |
|---|---|---|---|---|---|
| Expense & Bill Tracker | feature | Yes | `Trackers.html?view=expense` `:313–330`, `?view=bills` `:332–345` | full | Categories, paid/due/overdue filters, add-expense sheet, Pay deep link, IP premium row (`:221`). Gap only that data is client-side demo state. |
| Recurring Payments | feature | Yes | `?view=recurring` `:347–363`, sheet `:406–413` | partial | Toggle + create only; no PIN/mandate authorisation, no debit history, no failed-debit/retry, no link to the IP payment screen's own recurring flag (`Income Protection.html:646` — separate, unsynchronised). |
| Claim & Goal Tracker | feature | Yes | `?view=goals` `:365–385` | partial | Claim card is static (fixed 60%, fixed dates) and is not fed by the real claim reference from `Income Protection.html:794`; no claim detail; goals have no contributions. |
| Notifications & Reminders | feature | Yes | `?view=reminders` `:387–404` | partial | Hardcoded 4-item list, mark-all-read only; no preferences, no event generation, no push/SMS parity. |
| Customer Support | feature | No | only `helpTab` (`Income Protection.html:629–637`) | missing | Not a built feature: FAQ + "coming soon" toast. No case reference/ownership, so FR-18 cannot pass. |
| My Goals (financial goals) | feature | Yes | `?view=goals` `:377–384`, `saveGoal` `:455–462` | partial | Set target + view progress; no deposit, no savings-product ownership/withdrawal/fee wording, no milestone tracking. |

### 1c. Reward categories

| PRD item | Type | Present in mobile? | Where | Depth | Gap |
|---|---|---|---|---|---|
| Welcome benefit (bundle after activation) | reward | Yes (label) | `rewardsTab` `:624` | partial | Text only ("Unlocked · Active member perk"); no bundle detail, value, delivery status or expiry. |
| Consistency milestone | reward | Yes (label) | `:625` ("On-time payments") | partial | No period, contribution threshold, progress or trigger. |
| Renewal recognition | reward | No | — | missing | No renewal reward; no renewal event exists at all (FR-10). |
| Referral reward | reward | No | — | missing | No referral code/share/status anywhere in the journey. |
| Occupation-based offer | reward | Yes (label) | `:626` ("Partner offers") | partial | Generic card; not keyed to the captured occupation field (`:503`), no coupon/promocode object. |
| Financial-goal reward | reward | No | — | missing | No M-PESA-usage → credit-limit style benefit, no goals linkage. |

### 1d. Customer-journey touchpoints (PRD "Sample Customer Journey" + Platform 2 bullets)

| Touchpoint | Type | Present? | Where | Depth | Gap |
|---|---|---|---|---|---|
| Discover | journey | Yes | cover `homeScreen` `:469–494` | full | Cover, benefits, trust pills; entry from `More Services.html:133`. |
| Register | journey | Yes | `chooseScreen` `:497` | partial | No account identification/OTP (see FR-03). |
| KYC | journey | Yes | `identityScreen` `:510` | partial | Single pass path (FR-04). |
| Package selection | journey | Yes | `offerScreen` `:522–538` | partial | One non-selectable plan; no package comparison, no premium/benefit values (FR-06). |
| Consent | journey | Yes | `:671–675` | partial | No timestamp/version (FR-05). |
| Enrollment | journey | Yes | `submittedScreen` `:565` | partial | Pending only (FR-07). |
| Payment | journey | Yes | `paymentScreen` `:639` | partial | No authorisation/receipt (FR-8). |
| Coverage status | journey | Yes | `coverTab` `:582` | partial | No next due date, history or insurer authority (FR-9). |
| Claims | journey | Yes | `claims/claim/claimSent` `:604–669` | partial | No RFI/decision/payout (FR-11–13). |
| Rewards | journey | Yes | `rewardsTab` `:622` | partial | Static, no fulfilment/expiry (FR-14–15). |

### 1e. Non-functional requirements

| PRD item | Type | Present? | Where | Depth | Gap |
|---|---|---|---|---|---|
| Performance | NFR | Yes | all screens render synchronously from in-memory `state` `:716–722` | partial | No slow-network, loading, timeout or offline states to validate. |
| Scalability | NFR | Yes (weak) | occupation list 8 options `:397–400` | partial | 7 PRD sectors + "Other"; no partner/segment dimension, no campaign-aware state. |
| Reporting and audit | NFR | No | — | missing | Consent, enrollment and claim submissions are not logged with timestamp/actor; `acceptedConsent` is a boolean (`:385`). |
| Reconciliation | NFR | No | — | missing | No transaction reference, no policy↔payment linkage, no exception queue/customer view. |
| Accessibility | NFR | No | — | missing | No USSD artefact in the repo (`USSD` appears only as prose in `Add Money - Bank Guide.html:239`), no assisted-servicing mode, no low-bandwidth path. |
| Resilience | NFR | No | — | missing | No delayed-insurer, duplicate-submit, timeout or retry handling; `submitClaim`/`submitEnrollment` fire once with no idempotency. |
| Localization | NFR | No | — | missing | English only, no language switch or local date/terminology layer (`Term Loan - Translation EN-AM.csv` is the only i18n asset in the repo). |

**Tally.** FR-01…19: **0 full / 14 partial / 5 missing** (missing: FR-02, FR-10, FR-13, FR-15, FR-19). NFRs: 0 full / 2 partial / 5 missing. Additional features: 1 full / 4 partial / 1 missing. Rewards: 0 full / 3 partial / 3 missing.

## 2. Missing or partial flows (ordered by severity)

### 1. Membership verification — completely absent (FR-02) · critical
- **PRD:** verify group membership via an approved method and return success, pending or failure; onboarding step 4 says members arrive via invitation link, code or association reference.
- **Exists:** `?flow=partner` opens the cover screen with a "Partner Verified" pill and jumps straight to consent (`:478`, `:485–486`); `offer` back-target is `home` for partners (`:447`).
- **Missing:** any capture of invite code / association reference, any lookup, all three result states, and any path for a member whose association is not yet approved.
- **Add:** `invite` → `verify` with `verifySuccess` / `verifyPending` / `verifyFailure`, retry loop back to `invite`.

### 2. Enrollment outcome states — pending only (FR-07) · critical
- **PRD:** submit enrollment, then display confirmed, pending, declined or failed based on insurer response.
- **Exists:** `submittedScreen` (`:565–575`) — "Request received / Waiting for insurer review", timeline nodes 2–3 static.
- **Missing:** confirmed (with policy number, start date, first premium), declined (reason, appeal/referral route), failed (retry), and any transition out of `submitted` other than the manual "View my protection" button (`:740`).
- **Add:** `enrollStatus` variants `enrollPending` / `enrollConfirmed` / `enrollDeclined` / `enrollFailed`; `payment` must only open from `enrollConfirmed`.

### 3. Payment collection, authorisation and reconciliation — no money moves (FR-8) · critical
- **PRD:** collect the approved contribution through M-PESA and reconcile it against insurer/policy reference.
- **Exists:** read-only summary of amount/frequency/wallet + recurring checkbox; footer either saves preferences or is disabled awaiting a quote (`:742–744`).
- **Missing:** PIN authorisation (the app already has the pattern: `Bill Payment_Enter PIN.html:168–177` + `pin-feedback.js`), debit confirmation, transaction ID/receipt (`Airtime Confirmation.html:169–171`), policy reference on the receipt, failed/insufficient/timeout/duplicate handling.
- **Add:** `payAuth` → `payProcessing` → `payReceipt` / `payFailed`; persist `txnRef` + `policyRef` into `state`.

### 4. KYC and eligibility states — single pass path (FR-04) · high
- **PRD:** pass, fail, referral and retry.
- **Exists:** three fields and a "Check eligibility" button that always sets `eligibleChecked = true` (`:775–783`); disabled-looking notice admits "no live identity check" (`:518`).
- **Missing:** fail (ID mismatch/under-age/not eligible occupation), referral (manual review with SLA), retry with attempt counter, document capture for Fayda/other ID.
- **Add:** `kycResult` with `pass` / `fail` / `referral` / `retry`; referral must show a case reference and expected turnaround.

### 5. Policy lifecycle — grace, lapse, reinstatement, cancellation (FR-10) · high
- **PRD:** apply insurer-defined renewal, grace, lapse, reinstatement and cancellation rules and notify the customer.
- **Exists:** nothing. Status is a three-value string in `coverTab` (`:585`) and a "Auto-pay active" line (`:599`).
- **Missing:** grace countdown, lapse notice with cover-end date, reinstatement offer/eligibility, cancellation request + confirmation, and renewal due reminder.
- **Add:** `lifecycle` (grace / lapsed / cancelled states) and `renewal`; both must be reachable from `coverTab` and from `inbox`.

### 6. Claims — evidence, RFI, decision, payout (FR-11, FR-12, FR-13) · high
- **PRD:** required evidence; claim reference, status, RFI and decision; payout to verified wallet with reconciliation.
- **Exists:** free-text claim form with optional attachment (`:650–658`); static 3-node timeline and "60%" progress (`:604–620`); claim ref generated client-side (`:794`).
- **Missing:** evidence checklist per event type, document re-upload, RFI prompt and response, decision with reasons, payout amount/date/destination and payout reference.
- **Add:** `claimEvidence` → `claimDetail` (timeline) → `claimRFI` → `claimDecision` → `payout`. `claimSent` should deep-link into `claimDetail` with the real reference.

### 7. Rewards fulfilment, expiry and reversal + telecom bundles (FR-14, FR-15) · high
- **PRD:** configurable triggers, inventory, expiry, fulfilment and reversal; bundles sent via approved capability with status returned.
- **Exists:** three static cards with no amounts, dates or statuses (`:622–627`).
- **Missing:** reward detail (value, validity, terms), fulfilment status, expiry warnings, reversal notice, bundle delivery state/retry, referral and renewal rewards.
- **Add:** `rewardDetail` (with `earned` / `fulfilling` / `delivered` / `expired` / `reversed`), `bundleStatus` (with retry).

### 8. Consent and disclosure — no timestamp, thin content (FR-05, FR-06) · high
- **PRD:** approved disclosures presented, consent captured and *timestamped* before enrollment.
- **Exists:** one checkbox label with an inline link (`:671–675`); product detail is placeholder for anyone not in the approved flow (`:548–550`).
- **Missing:** disclosure document/version, timestamp, consent receipt, benefit limits, exclusions, waiting period for pre-enrollment users, insurer identity, claim process.
- **Add:** `disclosures` — versioned document, scroll acknowledgement, explicit consent with recorded `consentedAt` + version shown back to the customer.

### 9. Coverage dashboard completeness (FR-9) · medium
- **PRD:** current status, policy reference, payment history and next due date from authoritative insurer status.
- **Exists:** status pill and ref for approved/demo only; premium line lacks a date (`:598`); "history" is a text row (`:599`).
- **Missing:** next due date, chronological payment/contribution history with references, insurer-sourced status and last-synced timestamp.
- **Add:** `coverageHistory` — payment list (date, amount, ref, status), next-due countdown, "as at" timestamp, dispute/reconcile action.

### 10. Support cases and escalation (FR-18) · medium
- **PRD:** help, complaint and escalation routes with case reference and ownership.
- **Exists:** three FAQs + a toast (`:636`).
- **Missing:** case creation, category (claim/payment/cover/complaint), case reference, owner, SLA, status, escalation to human/insurer, callback.
- **Add:** `supportHome` → `supportCase` (create) → `supportThread` (status, owner, escalation).

### 11. Event notifications (FR-17) · medium
- **PRD:** event-based SMS/app notifications for enrollment, payments, coverage changes, claims and rewards.
- **Exists:** 4 hardcoded alerts in `Trackers.html:235–240`; no insurance notification centre inside the journey.
- **Missing:** event-generated alerts, read/unread persistence beyond session, per-event preference, cross-channel (SMS/USSD) indication, deep links to the right screen.
- **Add:** `inbox` — insurance-scoped list with filters (All / Payments / Claims / Rewards) reusing `Notification Center.html:461–464` tab convention.

### 12. Goals and savings-product boundary (FR-16) · medium
- **PRD:** set a goal and view progress; any monetary savings must sit in a separate approved savings product with ownership, withdrawal, fees and regulatory treatment.
- **Exists:** two seeded goals + progress bars + "Create Goal" sheet; "Open Savings" link to `Savings.html` (`:376`).
- **Missing:** contribution flow, the required product disclosure/consent, withdrawal rules, fee display, milestone events.
- **Add:** `goalDetail` — target, progress, contribute (routes through approved savings product + consent), terms, milestone history.

### 13. USSD channel and assisted servicing (NFR accessibility, FR-03…FR-12 parity) · medium
- **PRD:** channels include USSD; journeys must support feature phones, low bandwidth, local languages and assisted servicing.
- **Exists:** nothing — no USSD screen or menu artefact in the repo.
- **Missing:** the whole USSD surface: registration by association code, premium/cover status, claim initiation, callback request.
- **Add:** `ussdMenu` prototype (text-only 360×780 states) covering enrol, status, pay, claim, help — the minimum parity set for FR-03, FR-07, FR-9, FR-11, FR-18.

**Reconciliation / audit cross-cutting gap:** no screen exposes a transaction or consent reference, so the NFR "daily reconciliation with exception queues" and "log enrollment, consent, payment…" cannot be demonstrated from the mobile side at all.

## 3. Trackers verdict

**No — not all five are built as tracker features.** Four of five exist as views; Customer Support does not exist as a feature.

| Tracker | Built? | Verdict |
|---|---|---|
| Expense & Bill Tracker | Yes | Full for a prototype: category bars, paid/due/overdue filters, add-expense sheet, Pay deep link, and the IP premium appears as a commitment (`:221`). Missing only real persistence and premium-overdue consequences. |
| Recurring Payments (Auto-Pay) | Partly | List + on/off toggle + create sheet (`:347–363`, `:406–413`). Missing: PIN/mandate authorisation, execution history, failed-debit retry, and any sync with the IP screen's own recurring switch (`Income Protection.html:646`), so the two "auto-pay" stories contradict each other. |
| Claim & Goal Tracker | Partly | Claim progress card is hardcoded at 60% with fixed dates and is not linked to the claim reference generated in the journey (`:794`); no claim detail/RFI/decision. Goals can be created and viewed but not funded (`:455–462`), and the savings-product disclosure FR-16 demands is absent. |
| Notifications & Reminders | Partly | Static 4-alert list with mark-all-read (`:387–404`). Missing: event generation for enrollment/payment/coverage/reward, preferences, persistence, correct deep links (claim alert opens the goals view, `:238`). |
| Customer Support | **No** | Only `helpTab` in the journey: 3 FAQs and a "Customer care details coming soon" toast (`Income Protection.html:629–637`). No case creation, no case reference, no ownership, no complaint/escalation path — FR-18 fails. |

Also note the tracker surface is **not reachable from the income-protection journey**: `Trackers.html` links *into* `Income Protection.html?flow=approved` (`:221`, `:237`), but the journey never links out to Trackers. Everything tracker-related lives behind `More Services.html:138`.

## 4. Recommended new mobile screens

### Onboarding
1. **`invite`** — capture invitation link/code or association reference. Elements: code field, paste/scan link, "no code? register individually" escape. Entry: `home` secondary CTA. FR-02, FR-03; onboarding step 4.
2. **`verify`** — membership verification result. Elements: association name/ID, member name match, status card (success / pending with SLA / failure with reason), retry. Entry: `invite`. FR-02.
3. **`kycResult`** — KYC/eligibility outcome. Elements: pass, fail (reason + fix), referral (case ref + turnaround), retry with attempts, document upload. Entry: `identity`. FR-04.
4. **`disclosures`** — versioned product disclosure + recorded consent. Elements: cover summary, benefit limits, exclusions, waiting period, insurer identity, claim process, scroll-to-accept, consent timestamp/version receipt. Entry: `offer`. FR-05, FR-06.
5. **`enrollStatus`** — enrollment outcome. Elements: pending (timeline + SLA), confirmed (policy no., start date, first premium), declined (reason + appeal), failed (retry). Entry: after consent submit. FR-07.

### Payment
6. **`payAuth`** — M-PESA PIN authorisation of the contribution. Elements: amount, policy ref, fee, PIN pad (`pin-feedback.js`). Entry: `enrollStatus(confirmed)` and `dashboard` "Setup payment". FR-8.
7. **`payReceipt`** — receipt + reconciliation reference. Elements: M-PESA txn ID (copy), policy ref, amount, date/time, next due date, "auto-pay on/off". Entry: `payAuth`. FR-8, FR-9, NFR reconciliation.
8. **`payFailed`** — insufficient balance / timeout / duplicate / insurer-delay. Elements: reason, retry, change wallet, support link. Entry: `payAuth`. FR-8, NFR resilience.

### Coverage
9. **`coverageHistory`** — payment/contribution history + next due. Elements: chronological list with ref/status, next-due countdown, "status as at" timestamp, report-a-problem. Entry: `coverTab` "Payments & Activity". FR-9.
10. **`lifecycle`** — grace / lapsed / cancelled states. Elements: cover-end date, grace countdown, reinstate CTA, cancel request with confirmation, consequences copy. Entry: `coverTab` status pill, `inbox`. FR-10.
11. **`renewal`** — renewal due + confirm. Elements: renewal date, premium, keep/change cover, receipt link. Entry: `lifecycle`, `inbox`. FR-10.

### Claims
12. **`claimEvidence`** — required evidence per event type. Elements: checklist, camera/PDF upload, completeness meter. Entry: `claim` step 2. FR-11.
13. **`claimRFI`** — insurer request for information. Elements: question list, due date, upload, submit response. Entry: `claimDetail`, `inbox`. FR-12.
14. **`claimDecision`** — decision + reasons. Elements: approved/declined, benefit amount, reason, appeal route. Entry: `claimDetail`. FR-12.
15. **`payout`** — payout status. Elements: amount, destination wallet, payout ref, date, reconciliation note, "not received?" action. Entry: `claimDecision`. FR-13.

### Rewards
16. **`rewardDetail`** — one reward end-to-end. Elements: value, trigger/progress, status (earned/fulfilling/delivered/expired/reversed), expiry date, terms, redemption. Entry: `rewardsTab`. FR-14.
17. **`bundleStatus`** — telecom bundle fulfilment. Elements: bundle size/validity, MSISDN, delivery status, retry, "not received" support. Entry: `rewardDetail`, `inbox`. FR-15.

### Support
18. **`supportHome`** — FAQ + contact routes. Elements: topic tiles (claim, payment, cover, complaint), call/chat/callback, existing cases. Entry: `helpTab`, `coverTab` help card. FR-18.
19. **`supportCase`** — create/track a case. Elements: category, description, attachments, case reference, owner, status, SLA, escalate. Entry: `supportHome`. FR-18.

### Notifications
20. **`inbox`** — insurance-scoped alert centre. Elements: filters (All/Payments/Claims/Rewards/Cover), unread state, channel tag (App/SMS/USSD), deep links. Entry: dashboard bell, header. FR-17.

### Goals / trackers
21. **`goalDetail`** — goal progress + funding. Elements: target, progress, contribute (routes to approved savings product with its terms/consent), milestone history, withdraw rules. Entry: `Trackers.html?view=goals` card. FR-16.

### USSD channel
22. **`ussdMenu`** — text-only parity flow. Elements: enrol with association code, cover/premium status, pay, claim, callback. Entry: USSD short code (prototype launcher from `index.html`). FR-03, FR-07, FR-09, FR-11, FR-18, NFR accessibility.

## 5. Portal implications (Platform 1)

The mobile gaps are only serviceable if the back office exposes:

1. **Partners** — partner/association records, partner type, unique ID, status, contacts, agreement dates, permitted acquisition channels (FR-01).
2. **Member verification queue** — approve/reject membership lookups, resolve `pending`, surface the reason codes the `verify` screen must show (FR-02).
3. **Groups & campaigns** — targeted customer groups by occupation/route/location, invitation code generation and bulk invites (onboarding steps 2–4).
4. **Product & disclosure configuration** — cover, benefit limits, exclusions, waiting periods, premium, plus versioned disclosure text/consent wording so the app can display and record a version (FR-05, FR-06).
5. **Enrollment / underwriting queue** — insurer decision (confirm/pend/decline/fail) with reasons and SLA, feeding `enrollStatus` (FR-07).
6. **Payments & reconciliation exceptions** — contribution capture status, policy-reference matching, exception queue, retry/refund actions (FR-8, NFR reconciliation).
7. **Policy lifecycle engine** — renewal, grace, lapse, reinstatement, cancellation rules and the notices they trigger (FR-10).
8. **Claims desk** — RFI templates, evidence requirements per event, decision + reason, handoff status (FR-11, FR-12).
9. **Payouts** — approved benefit, verified wallet destination, disbursement status and payout reconciliation (FR-13).
10. **Rewards & bundle fulfilment** — trigger rules, inventory, expiry, reversal, telecom bundle awarding with delivery status and retry (FR-14, FR-15).
11. **Support desk** — case creation, ownership, SLA, escalation, complaint categories and case references (FR-18).
12. **Audit trail** — immutable log of consent (with timestamp + disclosure version), enrollment, payment, claim handoff, reward and admin actions (NFR reporting/audit).
13. **Reporting** — aggregated acquisition, enrollment, payment, claim, reward and partner performance, plus association-level campaign monitoring (FR-19, onboarding step 7).
14. **Channel configuration** — USSD menu/short-code content and notification templates for App/SMS/USSD event parity (FR-17, NFR accessibility).
