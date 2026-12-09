/* KYC verification — insurer back office for customers who bought cover in the no-KYC app.
   The app sells cover without an identity step; the insurer verifies each customer here
   from their M-PESA registration, the Fayda record and screening. Cover is provisional
   until verified, and claim payouts are held until then. */
(function () {
  'use strict';
  const P = window.Portal, ui = P.ui, fmt = P.fmt, D = P.data;

  const TAB = 'kyc.tab';
  const PER = 6;
  const OPEN = ['Pending review', 'Info requested'];
  const TABS = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending review', status: 'Pending review' },
    { key: 'info', label: 'Info requested', status: 'Info requested' },
    { key: 'verified', label: 'Verified', status: 'Verified' },
    { key: 'rejected', label: 'Rejected', status: 'Rejected' }
  ];
  const REASONS = ['Identity could not be verified', 'Name or date of birth does not match', 'Age or occupation outside eligibility',
    'Duplicate policy for the same person', 'Sanctions or fraud screening hit', 'Customer did not respond in time'];
  const CHECKS = [
    ['mpesa', 'M-PESA registration', 'Customer already KYC\'d by M-PESA'],
    ['fayda', 'Fayda national ID', 'Name, date of birth and photo against the Fayda record'],
    ['sanctions', 'Sanctions & PEP screening', 'UN, local and PEP lists'],
    ['duplicate', 'Duplicate check', 'Same ID or phone on another policy'],
    ['age', 'Eligibility', 'Age and occupation rules for the covers bought']
  ];
  const GOOD = { Pass: 1, Match: 1, Clear: 1, None: 1, Eligible: 1 };

  const all = () => D.kycReviews;
  const byId = id => all().find(k => k.id === id);
  const isOpen = k => OPEN.indexOf(k.status) > -1;
  const pad = n => (n < 10 ? '0' : '') + n;
  const now = () => { const d = new Date(); return D.TODAY + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const clean = k => CHECKS.every(c => GOOD[k.checks[c[0]]]);
  const flagsOf = k => k.flags || [];

  function checkBadge(v) { return ui.badge(v, GOOD[v] ? 'success' : /No record|Partial|Possible/.test(v) ? 'warn' : 'danger'); }
  function riskBadge(r) { return ui.badge(r || '—', r === 'High' ? 'danger' : r === 'Medium' ? 'warn' : 'success'); }
  function slaBadge(k) {
    if (!isOpen(k)) return '<span class="muted small">Closed</span>';
    return k.sla <= 0 ? ui.badge('Breached', 'danger') : ui.badge(k.sla + 'h left', k.sla <= 4 ? 'warn' : 'info');
  }
  function coverText(k) { return k.covers.join(', '); }

  /* ---------- List ---------- */
  function list() {
    const tab = P.tab(TAB, 'pending');
    const f = P.filters('kyc', { q: '', risk: '', page: 1 });
    const st = (TABS.find(t => t.key === tab) || {}).status;
    const q = String(f.q || '').toLowerCase().trim();
    const rows = all().filter(k => (!st || k.status === st) && (!f.risk || k.risk === f.risk) &&
      (!q || [k.id, k.name, k.phone, k.policyId, k.occupation].join(' ').toLowerCase().indexOf(q) > -1));
    const pages = Math.max(1, Math.ceil(rows.length / PER));
    const page = Math.min(Math.max(1, Number(f.page) || 1), pages);
    const counts = {}; TABS.forEach(t => { counts[t.key] = t.status ? all().filter(k => k.status === t.status).length : all().length; });

    const pending = counts.pending, info = counts.info;
    const autoClean = all().filter(k => k.status === 'Pending review' && clean(k)).length;
    const held = all().filter(k => k.claimHeld && isOpen(k)).length;
    const side = ui.kqDonut({
      title: 'Queue by status', sub: all().length + ' customers from the no-KYC app',
      segments: [['Pending review', '#FE353D'], ['Info requested', '#F59E0B'], ['Verified', '#1E1E22'], ['Rejected', '#D4D4DA']]
        .map(s => ({ label: s[0], color: s[1], value: all().filter(k => k.status === s[0]).length })),
      centerValue: String(pending + info), centerLabel: 'need action'
    });

    const table = ui.table({
      columns: [{ label: 'Customer' }, { label: 'Covers bought' }, { label: 'Paid' }, { label: 'Checks' }, { label: 'Risk' }, { label: 'SLA' }, { label: 'Status' }],
      rows: rows.slice((page - 1) * PER, page * PER).map(k => {
        const bad = CHECKS.filter(c => !GOOD[k.checks[c[0]]]).length;
        return {
          key: k.id,
          cells: [
            { html: ui.cellMain(ui.esc(k.name), ui.esc(k.phone) + ' · <span class="mono">' + ui.esc(k.id) + '</span>', { avatar: k.name }) },
            { html: ui.esc(coverText(k)) + '<small class="muted" style="display:block">' + ui.esc(k.policyId) + '</small>' },
            { html: fmt.etb(k.premium, { decimals: 0 }) + '<small class="muted" style="display:block">' + fmt.date(k.submitted.slice(0, 10)) + '</small>' },
            { html: bad ? ui.badge(bad + ' to review', 'warn') : ui.badge('All clear', 'success') },
            { html: riskBadge(k.risk) },
            { html: slaBadge(k) },
            { html: ui.statusBadge(k.status) + (k.claimHeld && isOpen(k) ? '<small class="muted" style="display:block">Claim payout held</small>' : '') }
          ]
        };
      }),
      onRow: true, emptyTitle: 'No customers here', emptyText: 'Change the tab or filters.'
    });

    return '<div class="page-head"><div><h1>KYC verification</h1><p>Customers who bought cover in the M-PESA app without a KYC step. Verify each one from their M-PESA registration, Fayda record and screening. Cover is provisional until verified.</p></div>' +
        '<div class="page-actions">' +
          ui.btn('Export', { variant: 'ghost', icon: 'download', data: { act: 'export.csv', entity: 'kycReviews' } }) +
          ui.btn('Verify ' + autoClean + ' clean record' + (autoClean === 1 ? '' : 's'), { icon: 'check', disabled: !autoClean, data: { act: 'kyc.bulk' } }) +
        '</div></div>' +
      ui.kpiQuad([
        ui.kpi({ label: 'Pending review', value: pending, icon: 'eye', tint: 'amber', foot: autoClean + ' with all checks clear' }),
        ui.kpi({ label: 'Info requested', value: info, icon: 'clock', tint: 'blue', foot: '72-hour customer response window' }),
        ui.kpi({ label: 'Claim payouts held', value: held, icon: 'lock', tint: 'violet', foot: 'Released when KYC is verified' }),
        ui.kpi({ label: 'Auto-verified', value: all().filter(k => k.decidedBy === 'Auto-verify rule').length, icon: 'checkCircle', tint: 'green', foot: 'M-PESA full KYC + Fayda match + clear screening' })
      ], side) +
      '<section class="card tab-panel">' + ui.tabs(TABS.map(t => ({ key: t.key, label: t.label, count: counts[t.key] })), tab, TAB) +
        '<div class="tp-body">' +
          ui.filters({ key: 'kyc', search: { value: f.q, placeholder: 'Search name, phone, policy…' },
            selects: [{ key: 'risk', value: f.risk || '', options: [{ value: '', label: 'All risk levels' }, 'Low', 'Medium', 'High'] }],
            right: '<span class="spacer"></span><span class="note">' + rows.length + ' matching</span>' }) +
          '<section class="card" style="margin-top:14px"><div class="card-body tight">' + table + '</div>' +
            '<div class="card-foot">' + ui.pager({ total: rows.length, page: page, per: PER, key: 'kyc' }) + '</div></section>' +
          '<div style="margin-top:14px">' + ui.callout('Verifying confirms the policy and releases any held claim payout. Requesting information sends an SMS and an in-app task; the customer has 72 hours. Rejecting cancels the policy and refunds every premium to the customer\'s M-PESA wallet.', { tone: 'info', title: 'What each decision does' }) + '</div>' +
        '</div></section>';
  }

  /* ---------- Detail ---------- */
  function compare(k) {
    const m = k.mpesa, f = k.fayda || {};
    const row = (label, a, b, app) => {
      const same = !a || !b ? null : String(a).toLowerCase().replace(/\s+/g, ' ').indexOf(String(b).toLowerCase().split(' ').slice(0, 2).join(' ')) > -1 || String(a) === String(b);
      return '<tr><td class="muted small">' + label + '</td><td>' + ui.esc(a || '—') + '</td><td>' + ui.esc(b || '—') + '</td><td>' + ui.esc(app || '—') + '</td><td>' +
        (same === null ? '<span class="muted small">—</span>' : same ? ui.badge('Match', 'success') : ui.badge('Differs', 'warn')) + '</td></tr>';
    };
    return '<div class="table-wrap"><table class="tbl"><thead><tr><th></th><th>M-PESA registration</th><th>Fayda record</th><th>Told us in the app</th><th></th></tr></thead><tbody>' +
      row('Name', m.name, f.name, k.name) +
      row('Date of birth', fmt.date(m.dob), f.dob ? fmt.date(f.dob) : '', '') +
      row('ID', m.idType + ' ' + m.idNo, k.fayda ? 'Fayda' : 'No record', '') +
      row('Phone', k.phone, '', k.phone) +
      row('Region', '', f.region, '') +
      row('Occupation', '', '', k.occupation) +
      '</tbody></table></div>';
  }

  function decision(k) {
    if (!isOpen(k)) {
      return ui.rdSec({ title: 'Decision', sub: 'Recorded in the audit trail', body: ui.kv([
        ['Result', ui.statusBadge(k.status)], ['Decided by', ui.esc(k.decidedBy || '—')], ['At', k.decidedAt ? fmt.dateTime(k.decidedAt) : '—'],
        k.reason ? ['Reason', ui.esc(k.reason)] : null, k.refund ? ['Refund', ui.esc(k.refund)] : null
      ].filter(Boolean), 'tight') });
    }
    return ui.rdSec({
      title: 'Decision', sub: 'One decision updates the customer, the policy and any held claim',
      body: (k.request ? ui.callout(ui.esc(k.request) + '<br><small class="muted">Sent ' + fmt.dateTime(k.requestedAt) + '</small>', { tone: 'warn', icon: 'mail', title: 'Waiting for the customer' }) : '') +
        (k.claimHeld ? '<div style="margin-top:10px">' + ui.callout('Claim <a class="link mono" href="#/claims/' + ui.esc(k.claimRef) + '">' + ui.esc(k.claimRef) + '</a> is waiting for this decision. Its payout is held until KYC is verified (claim status “Payout on hold · KYC”).', { tone: 'warn', icon: 'lock', title: 'Claim payout held' }) + '</div>' : ''),
      foot: '<div class="btn-row">' +
        ui.btn('Verify customer', { icon: 'check', data: { act: 'kyc.verify', id: k.id } }) +
        ui.btn('Request information', { variant: 'ghost', icon: 'mail', data: { act: 'kyc.info', id: k.id } }) +
        ui.btn('Reject', { variant: 'ghost', icon: 'x', data: { act: 'kyc.reject', id: k.id } }) + '</div>'
    });
  }

  function detail(id) {
    const k = byId(id);
    if (!k) return '<div class="page-head"><div><h1>Customer not found</h1><p>No KYC review matches “' + ui.esc(id) + '”.</p></div><div class="page-actions">' +
      ui.btn('Back to queue', { variant: 'ghost', icon: 'arrowLeft', data: { go: 'kyc' } }) + '</div></div>';
    const open = isOpen(k), flags = flagsOf(k);
    const audit = D.audit.filter(a => a.entityId === k.id);

    const tabs = [
      { key: 'identity', label: 'Identity', fn: () =>
        (flags.length ? ui.callout('<ul style="margin:4px 0 0 16px">' + flags.map(x => '<li>' + ui.esc(x) + '</li>').join('') + '</ul>', { tone: 'warn', icon: 'alert', title: flags.length + ' thing' + (flags.length === 1 ? '' : 's') + ' to check' }) : ui.callout('M-PESA, Fayda and the app details agree.', { tone: 'success', icon: 'checkCircle', title: 'No discrepancies' })) +
        ui.rdSec({ title: 'Side-by-side', sub: 'The app collected no documents; these come from M-PESA and Fayda', body: compare(k) }) +
        ui.rdSec({ title: 'M-PESA account', body: ui.rdGrid([['KYC tier', ui.esc(k.mpesa.tier)], ['Registered', fmt.date(k.mpesa.registered)], ['ID on file', ui.esc(k.mpesa.idType + ' ' + k.mpesa.idNo)], ['Premium paid', fmt.etb(k.premium, { decimals: 0 }) + ' · ' + ui.esc(k.paymentRef)]]) }) },
      { key: 'checks', label: 'Checks', count: CHECKS.filter(c => !GOOD[k.checks[c[0]]]).length || '', fn: () =>
        ui.rdSec({ cls: 'first', title: 'Automated checks', sub: 'Run when the premium was paid', body: '<div class="list">' + CHECKS.map(c =>
          '<div class="row" style="justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--Border)"><div><b>' + c[1] + '</b><small class="muted" style="display:block">' + c[2] + '</small></div>' + checkBadge(k.checks[c[0]]) + '</div>').join('') + '</div>',
          foot: open ? ui.btn('Re-run checks', { variant: 'ghost', size: 'sm', icon: 'refresh', data: { act: 'kyc.rerun', id: k.id } }) : '' }) },
      { key: 'docs', label: 'Documents', count: k.docs.length || '', fn: () =>
        ui.rdSec({ cls: 'first', title: 'Documents from the customer', sub: 'Only asked for when M-PESA and Fayda are not enough',
          body: k.docs.length ? '<div class="list">' + k.docs.map(d => '<div class="row" style="justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--Border)"><span>' + ui.esc(d.name) + '</span>' + ui.statusBadge(d.status) + '</div>').join('') + '</div>'
            : ui.activityEmpty('No documents needed', 'This customer has not been asked for anything.', 'file') }) },
      { key: 'decision', label: 'Decision', fn: () => decision(k).replace('class="rd-sec"', 'class="rd-sec first"') },
      { key: 'audit', label: 'Audit trail', count: audit.length || '', fn: () =>
        ui.rdSec({ cls: 'first', title: 'Audit trail', body: audit.length ? ui.timeline(audit.map(a => ({ label: ui.esc(a.action), date: fmt.dateTime(a.at), body: ui.esc(a.actor) }))) : ui.activityEmpty('No actions yet', 'Decisions on this customer appear here.') }) }
    ];

    return '<div class="page-head"><div><div class="row wrap" style="gap:8px;margin-bottom:6px">' + ui.statusBadge(k.status) + riskBadge(k.risk) + slaBadge(k) + '</div>' +
        '<h1>' + ui.esc(k.name) + '</h1><p>' + ui.esc(coverText(k)) + ' · policy <b class="mono">' + ui.esc(k.policyId) + '</b> · bought in the app ' + fmt.dateTime(k.submitted) + ' · no KYC at purchase</p></div>' +
        '<div class="page-actions">' + ui.btn('Back to queue', { variant: 'ghost', icon: 'arrowLeft', data: { go: 'kyc' } }) +
          (open ? ui.btn('Request information', { variant: 'ghost', icon: 'mail', data: { act: 'kyc.info', id: k.id } }) +
            ui.btn('Reject', { variant: 'ghost', icon: 'x', data: { act: 'kyc.reject', id: k.id } }) +
            ui.btn('Verify customer', { icon: 'check', data: { act: 'kyc.verify', id: k.id } }) : '') + '</div></div>' +
      ui.record({
        key: 'kyc.detail.tab', tabs: tabs, status: k.status,
        profile: {
          name: k.name, person: true, photo: k.photo, id: k.id, status: k.status,
          facts: [
            { icon: 'phone', label: 'Phone', value: ui.esc(k.phone) },
            { icon: 'shield', label: 'Policy', value: '<span class="mono">' + ui.esc(k.policyId) + '</span>' },
            { icon: 'wallet', label: 'Premium', value: fmt.etb(k.premium, { decimals: 0 }) + ' / month' },
            { icon: 'mobile', label: 'Channel', value: ui.esc(k.channel) },
            { icon: 'users', label: 'Owner', value: ui.esc(k.owner) }
          ],
          buttons: [{ label: 'Checks', icon: 'checkCircle', tab: 'checks' }, { label: 'Decision', icon: 'clipboard', tab: 'decision', primary: open }]
        }
      });
  }

  /* ---------- Actions ---------- */
  /* A KYC decision moves the held claim: verified → released to its next step, rejected → declined */
  function settleHeldClaim(k, verified) {
    const c = k.claimRef && D.claims.find(x => x.id === k.claimRef);
    if (!c || c.status !== 'Payout on hold · KYC') return;
    const when = fmt.date(D.TODAY);
    const timeline = c.timeline.map(t => Object.assign({}, t)).concat([{
      label: verified ? 'KYC verified (' + k.id + ') · payout hold released' : 'KYC rejected (' + k.id + ') · claim declined', date: when, done: true
    }]);
    const changes = verified
      ? { status: c.afterKyc || 'Under review', progress: Math.max(Number(c.progress) || 0, c.afterKyc === 'Approved' ? 80 : 50), timeline: timeline }
      : { status: 'Declined', progress: 100, benefit: 0, timeline: timeline, decisionNote: 'Declined: customer identity could not be verified (KYC ' + k.id + ' rejected). Premium refunded to M-PESA.' };
    P.store.patch('claims', c.id, changes, { action: verified ? 'Released claim payout hold' : 'Declined claim after KYC rejection', silent: true });
  }

  function close(k, patch, action, note) {
    P.closeModal();
    settleHeldClaim(k, patch.status === 'Verified');
    P.store.patch('kycReviews', k.id, Object.assign({ sla: 0, decidedAt: now(), decidedBy: P.state.user.name }, patch),
      { action: action, beforeKey: 'status', afterKey: 'status', after: patch.status, note: note });
  }

  P.action('kyc.verify', function (d) {
    const k = byId(d.id); if (!k) return;
    P.modal({
      title: 'Verify ' + ui.esc(k.name) + '?',
      sub: 'Confirms policy ' + ui.esc(k.policyId) + (k.claimHeld ? ' and releases the held claim payout.' : '.'),
      body: ui.kv(CHECKS.map(c => [c[1], checkBadge(k.checks[c[0]])]), 'tight') +
        (flagsOf(k).length ? '<div style="margin-top:12px">' + ui.callout('You are verifying with ' + flagsOf(k).length + ' open flag' + (flagsOf(k).length === 1 ? '' : 's') + '. Your name is recorded on the decision.', { tone: 'warn', icon: 'alert' }) + '</div>' : ''),
      footer: ui.btn('Cancel', { variant: 'ghost', attrs: 'data-close="1"' }) + ui.btn('Verify customer', { icon: 'check', data: { act: 'kyc.verify.ok', id: k.id } })
    });
  });
  P.action('kyc.verify.ok', function (d) {
    const k = byId(d.id); if (!k) return;
    close(k, { status: 'Verified', claimHeld: false, request: null }, 'Verified customer KYC', 'Verified · policy confirmed' + (k.claimHeld ? ' · claim payout released' : ''));
  });

  P.action('kyc.info', function (d) {
    const k = byId(d.id); if (!k) return;
    P.modal({
      title: 'Request information · ' + ui.esc(k.name),
      sub: 'Sent by SMS and as a task in the M-PESA app. The customer has 72 hours.',
      body: ui.field({ label: 'What do you need?', id: 'kyc-ask', options: ['Photo of Fayda ID or Kebele ID', 'Selfie holding the ID', 'Confirm date of birth', 'Dependant names and birth years', 'Proof of occupation'], value: '' }) +
        ui.field({ label: 'Message to the customer', id: 'kyc-msg', type: 'textarea', placeholder: 'e.g. Your date of birth on M-PESA and Fayda differ. Please send a photo of your ID.' }),
      footer: ui.btn('Cancel', { variant: 'ghost', attrs: 'data-close="1"' }) + ui.btn('Send request', { icon: 'mail', data: { act: 'kyc.info.ok', id: k.id } })
    });
  });
  P.action('kyc.info.ok', function (d, el) {
    const k = byId(d.id); if (!k) return;
    const root = el.closest('.modal-wrap'), ask = root.querySelector('#kyc-ask').value, msg = root.querySelector('#kyc-msg').value.trim();
    P.closeModal();
    P.store.patch('kycReviews', k.id, { status: 'Info requested', sla: 72, request: msg || ask, requestedAt: now(), docs: k.docs.concat([{ name: ask, status: 'Requested' }]) },
      { action: 'Requested KYC information', beforeKey: 'status', afterKey: 'status', after: 'Info requested', note: 'Request sent · 72h to respond' });
  });

  P.action('kyc.reject', function (d) {
    const k = byId(d.id); if (!k) return;
    P.modal({
      title: 'Reject ' + ui.esc(k.name) + '?',
      sub: 'Cancels policy ' + ui.esc(k.policyId) + ' and refunds ' + fmt.etb(k.premium, { decimals: 0 }) + ' to the customer\'s M-PESA wallet.',
      body: ui.field({ label: 'Reason', id: 'kyc-reason', options: [{ value: '', label: 'Select a reason…' }].concat(REASONS), value: '' }) +
        '<div style="margin-top:12px">' + ui.callout('The customer gets an SMS with the reason and the refund reference. This cannot be undone here.', { tone: 'warn', icon: 'alert' }) + '</div>',
      footer: ui.btn('Cancel', { variant: 'ghost', attrs: 'data-close="1"' }) + ui.btn('Reject and refund', { variant: 'danger', icon: 'x', data: { act: 'kyc.reject.ok', id: k.id } })
    });
  });
  P.action('kyc.reject.ok', function (d, el) {
    const k = byId(d.id); if (!k) return;
    const reason = el.closest('.modal-wrap').querySelector('#kyc-reason').value;
    if (!reason) { P.toast('Select a reason', 'err'); return; }
    close(k, { status: 'Rejected', reason: reason, claimHeld: false, refund: k.premium + ' ETB refunded to M-PESA · Q' + (749000 + Math.floor(Math.random() * 900)) }, 'Rejected customer KYC', 'Rejected · policy cancelled · premium refunded');
  });

  P.action('kyc.rerun', function (d) { P.store.log('Re-ran KYC checks', 'kycReviews', d.id); P.toast('Checks re-run · no change'); });

  P.action('kyc.bulk', function () {
    const list = all().filter(k => k.status === 'Pending review' && clean(k));
    if (!list.length) return;
    P.modal({
      title: 'Verify ' + list.length + ' clean record' + (list.length === 1 ? '' : 's') + '?',
      sub: 'Only customers where every check passed: M-PESA, Fayda match, screening, duplicates and eligibility.',
      body: ui.kv(list.map(k => [ui.esc(k.name), ui.esc(coverText(k))]), 'tight'),
      footer: ui.btn('Cancel', { variant: 'ghost', attrs: 'data-close="1"' }) + ui.btn('Verify all', { icon: 'check', data: { act: 'kyc.bulk.ok' } })
    });
  });
  P.action('kyc.bulk.ok', function () {
    const list = all().filter(k => k.status === 'Pending review' && clean(k));
    P.closeModal();
    list.forEach(k => settleHeldClaim(k, true));
    list.forEach(k => P.store.patch('kycReviews', k.id, { status: 'Verified', claimHeld: false, sla: 0, decidedAt: now(), decidedBy: P.state.user.name },
      { action: 'Verified customer KYC (bulk)', beforeKey: 'status', afterKey: 'status', after: 'Verified', silent: true }));
    P.toast(list.length + ' customer' + (list.length === 1 ? '' : 's') + ' verified');
  });

  function mount(root) {
    root.querySelectorAll('tr[data-row]').forEach(row => row.addEventListener('click', () => P.go('kyc', row.getAttribute('data-row'))));
  }

  P.views.kyc = { title: 'KYC verification', render: ctx => ctx && ctx.id ? detail(ctx.id) : list(), mount };
})();
