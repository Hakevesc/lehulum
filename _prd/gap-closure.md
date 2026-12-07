# Gap closure — mobile audit → build

Baseline: `_prd/audit-mobile.md` (audit of `Income Protection.html` and `Trackers.html` against
`_prd/prd.txt`). Baseline verdict: **0 full / 14 partial / 5 missing** against FR-01…FR-19; no
USSD artefact; **Customer Support not built**; no outcome states for verification, enrollment,
payment, lapse, claim RFI/decision/payout, reward fulfilment or support.

This build closes the outcome gaps in the app and adds the operating back office
(`portal/`) so each state can be produced, not just displayed.

## Functional requirements

| Requirement | Baseline gap | Now |
|---|---|---|
| FR-01 Partner management | Partner flow asserted verification, no partner identity | Association invitation screen; partner register with agreement, channels, status, bulk invitations |
| FR-02 Membership verification | Missing entirely | `invite` + `verify` with success / pending / failure and individual escape; desk-side approve/reject on the member record |
| FR-03 Individual registration | Details only | Same flow, plus invitation-free entry and duplicate-phone validation |
| FR-04 KYC & eligibility | Pass-only path | App captures identity; pass/fail/referral/retry states are decided and recorded in underwriting (member KYC panel) — app path remains pass-only, so FR-04 is honestly **partial** |
| FR-05 Disclosure & consent | Unversioned checkbox | Versioned disclosure (`IP-CONSENT-v3`) with timestamped consent receipt; consent record with channel/version/IP in the portal |
| FR-06 Product information | "Insurer confirms" placeholders | Three-package comparison with premium, sum assured, waiting period, benefits; full disclosure; portal package/benefit/exclusion configuration |
| FR-07 Enrollment | Pending only | Pending / confirmed / declined / failed in the app; approve / info / decline queue with reason, SLA and member+policy cascade |
| FR-08 Payment | No money moved | M-PESA PIN authorisation, insufficient-balance path, receipt with transaction reference; ledger, matching and exception queue |
| FR-09 Coverage dashboard | No next due or history | Manage cover with next due countdown, contribution history with references, "status as at" source; authoritative status in the portal |
| FR-10 Renewal / lapse | Missing | Grace / lapsed / cancelled states, reinstatement, cancellation request, renewal; insurer-defined rules and notices in the portal |
| FR-11 Claims initiation | Optional attachment | Required-evidence checklist by claim type with completeness gate; evidence checklist operated at the desk |
| FR-12 Claims tracking | Static timeline | Live claim detail with progress, RFI, evidence statuses, decision; RFI reminder/response and decision actions |
| FR-13 Payout | Missing | Payout card with amount, destination, reference and date; queue and confirm payout with reference |
| FR-14 Rewards engine | Three static cards | Six PRD categories with status/expiry/terms; rules table with triggers, inventory, fulfilment, active toggle; retry/reversal |
| FR-15 Telecom bundle | Missing | Bundle detail (MSISDN, bundle, delivery ref) with retry and support route; fulfilment issues queue |
| FR-16 Goal tracking | Goals not funded, no disclosure | Goal detail with savings-product disclosure, consent and contribution; milestones; honest read-only goal boundary in the portal |
| FR-17 Notifications | Four hardcoded alerts | Inbox with filters, unread state, channel tags, deep links; notification templates, delivery status and preferences in the portal |
| FR-18 Customer support | "Coming soon" toast | Support home, case creation with `IP-CASE-…`, thread, owner, SLA, escalation; support desk with reply/escalate/resolve/reassign |
| FR-19 Reporting | Not in app | Portal reports: acquisition, premium, claims, channel, funnel, partner, sector, SLA, rewards, with exports |

## Trackers

| Tracker | Baseline | Now |
|---|---|---|
| Expense & Bill | Full | Unchanged (full) |
| Recurring Payments | Toggle + create only | Mandate authorisation with M-PESA PIN, last/next execution, failed-debit retry, link to the policy auto-pay |
| Claim & Goal | Hardcoded claim, unfunded goals | Claim card driven by `IP-CLM-408219` with deep link; goal detail with contribution, consent and milestones |
| Notifications & Reminders | Four static alerts, wrong deep links | Event categories, filters, preferences, correct deep links, channel tags |
| Customer Support | Not built | Reachable from trackers and the journey; case reference, owner, SLA, escalation |

## Non-functional

- **Audit / reporting:** append-only audit trail with actor, role, before/after and export.
- **Reconciliation:** payment ledger with matched / unmatched / reversed exception queue and a
  reconciliation run that logs an audit entry.
- **Accessibility:** USSD feature-phone journey, assisted registration via partner desks, text-first
  low-bandwidth app screens.
- **Resilience:** failed debit and retry, payment failure, enrollment failure, RFI response, delayed
  insurer review, bundle retry are explicit states.
- **Localization:** English only in this build (the repo already carries an EN–AM asset for Term
  Loan). Tracked as an open gap in the PRD coverage view.

## Deliberately still partial

1. KYC decisions are not automated in the app (pass path only; outcomes recorded in the portal).
2. Localization is not shipped.
3. No loading/offline states (the prototype renders synchronously).
4. USSD is a simulated session; the telecom gateway, bundle API and M-PESA debits are mocked.
5. Report packs are queued placeholders; exports are CSV of the underlying records.
6. Claim decisions and payouts are manual desk actions, not an automated rules engine.

## Where to verify

- In-app: portal → **PRD coverage** (requirement map plus an eight-step review walkthrough).
- Mobile: `index.html` → **Income Protection** (19 deep-linked screens) and **USSD channel**.
- Audit detail: `_prd/audit-mobile.md` (baseline) and this file (closure).
