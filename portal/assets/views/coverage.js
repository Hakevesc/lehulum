/* PRD coverage — the parity map between the mobile app and this portal */
(function () {
  'use strict';
  const P = window.Portal, ui = P.ui, fmt = P.fmt, D = P.data;

  const MOBILE = '../Manage Income Protection/index.html';

  const FR = [
    { id: 'FR-01', title: 'Partner / association management', mobile: 'Covers · association invitation code', screen: '?screen=covers', portal: 'partners', note: 'Partner type, unique ID, status, contacts, agreement dates and permitted channels.' },
    { id: 'FR-02', title: 'Membership verification', mobile: 'Invitation code · member discount', screen: '?screen=covers', portal: 'members', note: 'Association reference lookup with a clear result state and an individual escape.' },
    { id: 'FR-03', title: 'Individual registration', mobile: 'Pick covers · individual purchase', screen: '?screen=covers', portal: 'members', note: 'Name, M-PESA number and occupation; same KYC rules as group members.' },
    { id: 'FR-04', title: 'KYC and eligibility', mobile: 'No KYC at purchase · insurer verifies after', screen: '?member=1&screen=policy', portal: 'kyc', note: 'The app sells cover without a KYC step; the insurer verifies identity afterwards and holds claim payouts until verified.' },
    { id: 'FR-05', title: 'Disclosure and consent', mobile: 'Consent & PIN before payment', screen: '?pick=sick,hospital&screen=payAuth', portal: 'policies', note: 'Versioned disclosure, timestamp, channel and consent receipt ID.' },
    { id: 'FR-06', title: 'Product information', mobile: 'Covers · what each one pays', screen: '?screen=covers', portal: 'products', note: 'Cover, benefit limits, exclusions, waiting period, claim process, insurer identity.' },
    { id: 'FR-07', title: 'Enrollment', mobile: 'Policy · IP-2026-8410', screen: '?member=1&screen=policy', portal: 'enrollments', note: 'Insurer decision drives the customer state and the activation handoff.' },
    { id: 'FR-08', title: 'Payment collection', mobile: 'Premium payment · PIN · receipt', screen: '?pick=sick,hospital&screen=payAuth', portal: 'payments', note: 'M-PESA authorisation, transaction reference and reconciliation to the policy.' },
    { id: 'FR-09', title: 'Coverage dashboard', mobile: 'My protection · next due · streak', screen: '?member=1&screen=dashboard', portal: 'policies', note: 'Authoritative insurer status, next due date and payment history.' },
    { id: 'FR-10', title: 'Renewal / lapse', mobile: 'Grace period · streak at risk', screen: '?member=1&streak=grace', portal: 'policies', note: 'Renewal, grace, lapse, reinstatement and cancellation with notices.' },
    { id: 'FR-11', title: 'Claims initiation', mobile: 'Make a claim', screen: '?member=1&screen=claim', portal: 'claims', note: 'Evidence requirements driven by the product configuration.' },
    { id: 'FR-12', title: 'Claims tracking', mobile: 'My claims · status · action needed', screen: '?member=1&screen=claims', portal: 'claims', note: 'Reference, status, information requests and decision notes.' },
    { id: 'FR-13', title: 'Payout facilitation', mobile: 'My claims · payout', screen: '?member=1&screen=claims', portal: 'claims', note: 'Disbursement to the verified wallet with payout reconciliation.' },
    { id: 'FR-14', title: 'Rewards engine', mobile: 'Rewards · streak milestones', screen: '?member=1&screen=rewards', portal: 'rewards', note: 'Triggers, inventory, expiry, fulfilment and reversal.' },
    { id: 'FR-15', title: 'Telecom bundle fulfilment', mobile: 'Rewards · bundle status', screen: '?member=1&screen=rewards', portal: 'rewards', note: 'Approved bundle capability with delivery status and retry.' },
    { id: 'FR-16', title: 'Goal tracking', mobile: 'Tracker · claims & goals', screen: '?member=1&screen=tracker', portal: 'members', note: 'Goals tracked in the app; any savings sit in a separate approved product.' },
    { id: 'FR-17', title: 'Notifications', mobile: 'My protection · alerts', screen: '?member=1&screen=dashboard', portal: 'notifications', note: 'Event-driven SMS / app messages with delivery status.' },
    { id: 'FR-18', title: 'Customer support', mobile: 'Help · call 8484, call back, complaint', screen: '?member=1&screen=help', portal: 'support', note: 'Case reference, ownership, SLA and escalation route.' },
    { id: 'FR-19', title: 'Reporting', mobile: 'Payment history', screen: '?member=1&screen=history', portal: 'reports', note: 'Aggregated acquisition, enrollment, payment, claim, reward and partner reporting.' }
  ];

  const TRACKERS = [
    { name: 'Expense & Bill Tracker', mobile: '../Trackers.html?view=expense', state: 'Full', note: 'Category bars, paid/upcoming/overdue filters, add-expense, premium as a commitment.', portal: 'payments' },
    { name: 'Recurring Payments', mobile: '../Trackers.html?view=recurring', state: 'Built', note: 'Mandate authorisation, execution history, failed-debit retry, and a link to the policy auto-pay.', portal: 'policies' },
    { name: 'Claim & Goal Tracker', mobile: MOBILE + '?member=1&screen=claims', state: 'Built', note: 'Live claim card driven by the claim reference, decision and payout; goals with funding through the approved savings product.', portal: 'claims' },
    { name: 'Notifications & Reminders', mobile: '../Trackers.html?view=reminders', state: 'Built', note: 'Event-generated alerts with channel tags, filters and accurate deep links.', portal: 'notifications' },
    { name: 'Customer Support', mobile: MOBILE + '?member=1&screen=help', state: 'Built', note: 'Help page: call 8484, request a call back, or raise a complaint that creates an IP-SUP case with owner, SLA and escalation.', portal: 'support' }
  ];

  const NFRS = [
    { area: 'Performance', state: 'Built', note: 'Payment shows a processing state while M-PESA confirms, and a timeout state that blocks double payment and promises an SMS.', portal: 'payments' },
    { area: 'Scalability', state: 'Built', note: 'Portal models multiple partners, groups, campaigns and occupational segments; the mobile sample shows one member journey.', portal: 'partners' },
    { area: 'Reporting and audit', state: 'Built', note: 'Append-only audit log for consent, enrollment, payment, claim, reward and admin actions, with before/after values.', portal: 'audit' },
    { area: 'Reconciliation', state: 'Built', note: 'Payment ledger with a matched / unmatched / reversed exception queue and a reconciliation run.', portal: 'payments' },
    { area: 'Accessibility', state: 'Built', note: 'USSD channel prototype for feature phones, assisted registration through partner desks, low-bandwidth text journeys.', portal: '—' },
    { area: 'Resilience', state: 'Built', note: 'Failed debit, payment retry, enrollment failure, RFI response, delayed insurer review and bundle retry are explicit states.', portal: 'payments' },
    { area: 'Localization', state: 'Built', note: 'English / Amharic toggle in the app; main acquisition flow strings are translated.', portal: 'settings' }
  ];

  const REWARDS = [
    { name: 'Welcome benefit', mobile: 'Reward detail · 500MB bundle after activation', state: 'Built', rule: 'RW-R1', portal: 'rewards' },
    { name: 'Consistency milestone', mobile: 'Progress 4/6 contributions · 100 min bundle', state: 'Built', rule: 'RW-R2', portal: 'rewards' },
    { name: 'Renewal recognition', mobile: 'Renewal · 500 ETB partner voucher', state: 'Built', rule: 'RW-R3', portal: 'rewards' },
    { name: 'Referral reward', mobile: 'Share code · 1 activated referral → 1GB', state: 'Built', rule: 'RW-R4', portal: 'rewards' },
    { name: 'Occupation-based offer', mobile: 'Vehicle service 15% promo code (transport)', state: 'Built', rule: 'RW-R5', portal: 'rewards' },
    { name: 'Financial-goal reward', mobile: 'M-PESA usage 18/20 → credit-limit review', state: 'Built', rule: 'RW-R6', portal: 'rewards' }
  ];

  function badgeFor(state) {
    const map = { Built: 'success', Full: 'success', Partial: 'warn', Gap: 'danger' };
    return ui.badge(state, map[state] || 'neutral');
  }

  function tab() { return P.tab('coverage.tab', 'fr'); }

  function render() {
    const t = tab();
    const built = FR.filter(r => (D.requirements.find(x => x.id === r.id) || {}).mobileState !== 'Partial').length;
    const kpis = '' +
      '<div class="grid c4">' +
      ui.kpi({ label: 'Functional requirements', value: FR.length, icon: 'checkCircle', tint: 'red', foot: built + ' built in the app · ' + (FR.length - built) + ' partial', delta: 'All mapped' }) +
      ui.kpi({ label: 'Portal modules', value: 13, icon: 'layers', tint: 'blue', foot: 'PRD Platform 1 scope', delta: 'All built' }) +
      ui.kpi({ label: 'Trackers', value: TRACKERS.length, icon: 'clipboard', tint: 'green', foot: 'Expense, bills, recurring, claim & goal, support', delta: 'All built' }) +
      ui.kpi({ label: 'Reward categories', value: REWARDS.length, icon: 'gift', tint: 'violet', foot: 'Exactly the six PRD categories', delta: 'All built' }) +
      '</div>';

    const frRows = FR.map(r => {
      const req = D.requirements.find(x => x.id === r.id) || {};
      const st = req.mobileState || 'Built';
      return '<tr><td class="nowrap"><b>' + r.id + '</b></td>' +
        '<td><b>' + ui.esc(r.title) + '</b><div class="note" style="margin-top:2px">' + ui.esc(req.note || r.note) + '</div></td>' +
        '<td><a class="link link-quiet" target="_blank" rel="noopener" href="' + (r.screen.indexOf('../') === 0 ? r.screen : MOBILE + r.screen) + '">' + ui.esc(r.mobile) + '</a></td>' +
        '<td><a class="link" href="#/' + r.portal + '">' + ui.esc(req.portal || r.portal) + '</a></td>' +
        '<td>' + badgeFor(st === 'Built' ? 'Built' : st) + '</td></tr>';
    }).join('');

    const trackerRows = TRACKERS.map(x => '<tr><td><b>' + ui.esc(x.name) + '</b><div class="note" style="margin-top:2px">' + ui.esc(x.note) + '</div></td>' +
      '<td><a class="link" target="_blank" rel="noopener" href="' + x.mobile + '">Open tracker</a></td>' +
      '<td>' + badgeFor(x.state) + '</td>' +
      '<td>' + (x.portal !== '—' ? '<a class="link" href="#/' + x.portal + '">Back office</a>' : '—') + '</td></tr>').join('');

    const nfrRows = NFRS.map(x => '<tr><td><b>' + ui.esc(x.area) + '</b></td><td>' + badgeFor(x.state) + '</td>' +
      '<td>' + ui.esc(x.note) + '</td>' +
      '<td>' + (x.portal !== '—' ? '<a class="link" href="#/' + x.portal + '">' + ui.esc(x.portal) + '</a>' : '—') + '</td></tr>').join('');

    const rewardRows = REWARDS.map(x => {
      const rule = D.rewardRules.find(r => r.id === x.rule) || {};
      return '<tr><td><b>' + ui.esc(x.name) + '</b></td>' +
        '<td>' + ui.esc(x.mobile) + '</td>' +
        '<td class="nowrap">' + ui.esc(rule.trigger || '') + '</td>' +
        '<td class="nowrap">' + ui.esc(rule.fulfilment || '') + '</td>' +
        '<td>' + badgeFor('Built') + '</td>' +
        '<td><a class="link" href="#/rewards">Rules &amp; fulfilment</a></td></tr>';
    }).join('');

    const body = t === 'fr'
      ? '<section class="card">' +
          '<div class="card-head"><div><h3>Functional requirements</h3><small>Every FR is serviceable from the mobile app and operable in this portal</small></div>' +
          '<div class="spacer">' + ui.badge('FR-01 → FR-19', 'brand') + '</div></div>' +
          '<div class="table-wrap"><table class="tbl"><thead><tr><th>ID</th><th>Requirement</th><th>Mobile evidence</th><th>Portal module</th><th>Status</th></tr></thead><tbody>' + frRows + '</tbody></table></div>' +
        '</section>'
      : t === 'trackers'
        ? '<section class="card">' +
            '<div class="card-head"><div><h3>Trackers</h3><small>The five PRD tracker features and where each one lives</small></div></div>' +
            '<div class="table-wrap"><table class="tbl"><thead><tr><th>Tracker</th><th>Mobile surface</th><th>Status</th><th>Back office</th></tr></thead><tbody>' + trackerRows + '</tbody></table></div>' +
          '</section>' +
          '<section class="card" style="margin-top:18px">' +
            '<div class="card-head"><div><h3>Reward categories</h3><small>Configured in the portal, surfaced in the app</small></div></div>' +
            '<div class="table-wrap"><table class="tbl"><thead><tr><th>Category</th><th>Customer view</th><th>Trigger</th><th>Fulfilment</th><th>Status</th><th>Back office</th></tr></thead><tbody>' + rewardRows + '</tbody></table></div>' +
          '</section>'
        : '<section class="card">' +
            '<div class="card-head"><div><h3>Non-functional requirements</h3><small>Honest status against the PRD non-functional table</small></div></div>' +
            '<div class="table-wrap"><table class="tbl"><thead><tr><th>Area</th><th>Status</th><th>Evidence</th><th>Module</th></tr></thead><tbody>' + nfrRows + '</tbody></table></div>' +
          '</section>' +
          '<div class="grid side-even" style="margin-top:18px">' +
            '<div class="card pad">' + ui.callout('The portal exposes the configuration the mobile app consumes: package and disclosure version, consent wording, reward rules, notification templates and channel enablement. Changing a rule here changes what the app can display.', { tone: 'info', icon: 'layers', title: 'One proposition, two surfaces' }) + '</div>' +
            '<div class="card pad">' + ui.callout('This build is a functional prototype. No live insurer calls, M-PESA debits or telecom bundle awards are made; every state is simulated deterministically so the journeys can be reviewed end to end.', { tone: 'warn', icon: 'alert', title: 'Prototype boundary' }) + '</div>' +
          '</div>';

    return '' +
      '<div class="page-head">' +
        '<div><h1>PRD coverage</h1><p>What the PRD asked for, what the mobile app now does, and which portal module services it. Opened from the sidebar so reviewers can check parity without leaving the build.</p></div>' +
        '<div class="page-actions">' +
          ui.btn('Open member app', { variant: 'ghost', icon: 'external', attrs: 'onclick="window.open(\'' + MOBILE + '?member=1\',\'_blank\')"' }) +
          ui.btn('Open USSD channel', { variant: 'ghost', icon: 'mobile', attrs: 'onclick="window.open(\'../Income Protection USSD.html\',\'_blank\')"' }) +
        '</div>' +
      '</div>' +
      kpis +
      '<section class="card tab-panel">' +
        ui.tabs([{ key: 'fr', label: 'Functional requirements', count: FR.length }, { key: 'trackers', label: 'Trackers & rewards' }, { key: 'nfr', label: 'Non-functional' }], t, 'coverage.tab') +
        '<div class="tp-body">' + body + '</div>' +
      '</section>' +
      '<section class="card" style="margin-top:20px">' +
        '<div class="card-head"><div><h3>Review walkthrough</h3><small>Ten minutes, end to end</small></div></div>' +
        '<div class="card-body walk-grid">' +
          reviewStep(1, 'Buy cover in the app', 'Open the <a class="link" href="' + MOBILE + '?screen=covers" target="_blank" rel="noopener">member app ↗</a>, pick Sick days and Hospital stay (210 ETB / month) and enter an association invitation code for the member discount. The covers and the partner live in', 'products', 'Products & benefits') +
          reviewStep(2, 'Capture consent', 'Choose a package, review the versioned disclosure and accept. The consent timestamp and version appear on the customer side and in', 'policies', 'Policies · consent record') +
          reviewStep(3, 'Decide the enrollment', 'Submit, then open <a class="link" href="#/enrollments">Enrollments</a> in the portal, approve the request and return to the app: the status moves from pending to confirmed.', 'enrollments', 'Enrollments') +
          reviewStep(4, 'Collect the premium', 'Pay with the M-PESA PIN pad in the app, then reconcile the transaction in', 'payments', 'Payments & reconciliation') +
          reviewStep(5, 'Run the claim lifecycle', 'Open <a class="link" href="' + MOBILE + '?member=1&screen=claims" target="_blank" rel="noopener">My claims ↗</a> in the app (IP-CLM-408219 needs a discharge summary); in the portal request information, decide, then queue and confirm the payout. Claims from no-KYC customers stay on “Payout on hold · KYC” until', 'kyc', 'KYC verification') +
          reviewStep(6, 'Fulfil rewards', 'Check the six reward categories in the app, then retry or reverse a fulfilment in', 'rewards', 'Rewards & fulfilment') +
          reviewStep(7, 'Support the member', 'On the app&rsquo;s <a class="link" href="' + MOBILE + '?member=1&screen=help" target="_blank" rel="noopener">Help page ↗</a> call 8484, request a call back or raise a complaint (IP-SUP case), then answer it from the portal with owner, SLA and escalation.', 'support', 'Support cases') +
          reviewStep(8, 'Prove the audit', 'Every action above writes an immutable entry with actor, before and after in', 'audit', 'Audit trail') +
        '</div>' +
      '</section>';
  }

  function reviewStep(n, title, copy, go, label) {
    return '<div class="walk-step"><div class="row" style="align-items:flex-start;gap:12px">' +
      '<span class="walk-n">' + n + '</span>' +
      '<div><b style="font-size:13.5px">' + title + '</b><p class="note" style="margin-top:4px;line-height:1.55">' + copy +
      ' <a class="link" href="#/' + go + '">' + label + ' ↗</a></p></div></div></div>';
  }

  P.views.coverage = { title: 'PRD coverage', render };
})();
