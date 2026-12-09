/* Claims — evidence, RFI, decision and payout workflow (FR-11, FR-12, FR-13) */
(function () {
  'use strict';
  const P = window.Portal, ui = P.ui, fmt = P.fmt, D = P.data;
  const esc = ui.esc;

  const TAB_KEY = 'claims.tab';
  const FILTER_KEY = 'claims';
  const PER_PAGE = 8;
  const TODAY_LABEL = fmt.date(D.TODAY);
  const CLOSED = ['Paid', 'Declined'];
  const DECIDED = ['Approved', 'Paid', 'Declined'];
  const COVER_BLOCK = ['Grace period', 'Lapsed', 'Cancelled'];
  /* Statuses the member sees in the app's My claims list, plus the two hold states */
  const KYC_HOLD = 'Payout on hold · KYC';
  const STATUS_TABS = ['Submitted', 'Under review', 'Info requested', 'On hold', KYC_HOLD, 'Approved', 'Paid', 'Declined'];
  const MEMBER_APP = '../Manage Income Protection/index.html?member=1&screen=claims';
  const DECLINE_REASONS = [
    'Waiting period not served',
    'Pre-existing condition excluded',
    'Insufficient medical evidence',
    'Cover not in force at incident date',
    'Event outside policy terms',
    'Duplicate claim',
    'Other'
  ];
  const EVIDENCE_COPY = {
    Requested: 'Requested from member — awaiting upload',
    Received: 'Received — awaiting assessor verification',
    Verified: 'Verified by the assessor',
    Insufficient: 'Insufficient — request a replacement'
  };

  function findClaim(id) {
    return D.claims.find(function (c) { return c.id === id; }) || null;
  }
  function policyFor(c) {
    return D.policies.find(function (p) { return p.id === c.policyId; }) || null;
  }
  function partnerFor(c) {
    return D.partners.find(function (p) { return p.id === c.partnerId; }) || null;
  }
  function memberFor(c) {
    return D.members.find(function (m) { return m.id === c.memberId; }) || null;
  }
  function isClosed(c) {
    return CLOSED.indexOf(c.status) >= 0;
  }
  /* No-KYC app customers: the KYC review that gates this claim's payout */
  function kycFor(c) {
    return (D.kycReviews || []).find(function (k) { return k.id === c.kycId || k.claimRef === c.id; }) || null;
  }
  function kycHeld(c) {
    return c.status === KYC_HOLD;
  }
  function kycLink(k) {
    return k ? '<a class="link mono" href="#/kyc/' + esc(k.id) + '">' + esc(k.id) + '</a>' : '—';
  }
  function kycHoldCallout(c) {
    const k = kycFor(c);
    return ui.callout(
      esc(c.memberName) + ' bought cover in the M-PESA app without a KYC step. The claim can be assessed, but no money is paid until the insurer verifies their identity' +
      (k ? ' in KYC review ' + kycLink(k) + ' (currently ' + esc(k.status.toLowerCase()) + ')' : '') +
      '. Verifying releases the claim; rejecting declines it and refunds the premium.',
      { tone: 'warn', icon: 'lock', title: 'Payout on hold · KYC not verified' }
    ) + (k ? '<div class="btn-row" style="margin-top:10px">' + ui.btn('Open KYC review', { variant: 'soft', size: 'sm', icon: 'shield', data: { go: 'kyc', id: k.id } }) + '</div>' : '');
  }
  function coverIssue(c) {
    const pol = policyFor(c);
    return pol && COVER_BLOCK.indexOf(pol.status) >= 0 ? pol : null;
  }
  function paymentsFor(c) {
    return D.payments.filter(function (p) { return p.policyId === c.policyId; })
      .slice()
      .sort(function (a, b) { return String(b.paidAt).localeCompare(String(a.paidAt)); });
  }
  function copyTimeline(c) {
    return c.timeline.map(function (t) { return Object.assign({}, t); });
  }
  function evidenceStats(c) {
    const total = c.evidence.length;
    const verified = c.evidence.filter(function (e) { return e.status === 'Verified'; }).length;
    return { total: total, verified: verified, pct: total ? Math.round((verified / total) * 100) : 0 };
  }
  function stallCount() {
    return D.claims.filter(function (c) {
      return c.timeline.some(function (t) { return String(t.date).toLowerCase().indexOf('over sla') >= 0; });
    });
  }

  /* ------------------------------------------------------------------ list */
  function listRender() {
    const tab = P.tab(TAB_KEY, 'all');
    const f = P.filters(FILTER_KEY, { q: '', type: '', partner: '', page: 1 });
    const q = String(f.q || '').trim().toLowerCase();

    const filtered = D.claims.filter(function (c) {
      if (tab !== 'all' && c.status !== tab) return false;
      if (f.type && c.type !== f.type) return false;
      if (f.partner && c.partnerId !== f.partner) return false;
      if (!q) return true;
      return (c.id + ' ' + c.memberName + ' ' + c.insurerRef + ' ' + c.type + ' ' + c.assessor).toLowerCase().indexOf(q) >= 0;
    });

    const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
    const page = Math.max(1, Math.min(Number(f.page) || 1, pages));
    const slice = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    const open = D.claims.filter(function (c) { return !isClosed(c); }).length;
    const awaiting = D.claims.filter(function (c) {
      return c.status === 'Info requested' || c.evidence.some(function (e) { return e.status === 'Requested'; });
    }).length;
    const settled = D.claims.filter(function (c) { return c.status === 'Declined'; }).length;
    const decided = D.claims.filter(function (c) { return DECIDED.indexOf(c.status) >= 0; }).length;
    const paidTotal = D.claims.reduce(function (s, c) {
      return s + (c.payout && c.payout.status === 'Paid' ? Number(c.payout.amount) || 0 : 0);
    }, 0);
    const paidCount = D.claims.filter(function (c) { return c.payout && c.payout.status === 'Paid'; }).length;
    const stalls = stallCount();

    const tabs = [{ key: 'all', label: 'All', count: D.claims.length }].concat(STATUS_TABS.map(function (s) {
      return { key: s, label: s, count: D.claims.filter(function (c) { return c.status === s; }).length };
    }));

    const types = [];
    D.claims.forEach(function (c) { if (types.indexOf(c.type) < 0) types.push(c.type); });
    const partners = D.partners.filter(function (p) {
      return D.claims.some(function (c) { return c.partnerId === p.id; });
    }).map(function (p) { return { value: p.id, label: p.short }; });

    let rows = '';
    slice.forEach(function (c) {
      const pol = policyFor(c);
      const blocked = !!coverIssue(c);
      rows += '<tr class="clickable" data-go="claims" data-id="' + esc(c.id) + '">' +
        '<td>' + ui.cellMain('<span class="mono">' + esc(c.id) + '</span>', esc(c.insurerRef)) + '</td>' +
        '<td>' + ui.cellMain(esc(c.memberName), esc('Policy ' + c.policyId + (pol ? ' · ' + pol.status : (kycFor(c) ? ' · KYC ' + kycFor(c).status.toLowerCase() : ''))), { avatar: c.memberName, avatarCls: blocked || kycHeld(c) ? 'amber' : '' }) + '</td>' +
        '<td>' + ui.badge(c.type, c.type === 'Accident' ? 'warn' : 'info') + '</td>' +
        '<td class="nowrap">' + esc(fmt.date(c.incident)) + '</td>' +
        '<td class="nowrap"><span class="small muted">' + esc(fmt.date(c.reported)) + '</span></td>' +
        '<td class="right nowrap">' + (c.benefit ? esc(fmt.etb(c.benefit, { decimals: 0 })) : '<span class="muted">—</span>') + '</td>' +
        '<td>' + ui.statusBadge(c.status) + '</td>' +
        '<td><span class="small muted">' + esc(c.assessor) + '</span></td>' +
        '</tr>';
    });
    if (!slice.length) {
      rows = '<tr><td colspan="8">' + ui.empty('No claims match these filters', 'Clear the search or switch tab to see the full register.') + '</td></tr>';
    }

    const held = D.claims.filter(kycHeld);
    const slaNote = stalls.length
      ? 'Claim ' + esc(stalls[0].id) + ' is past the 5-day insurer decision SLA. Open the claim to escalate or record a decision.'
      : 'All open claims are inside the 5-day insurer decision service level.';

    return '' +
      '<div class="page-head">' +
        '<div><h1>Claims</h1><p>' + D.claims.length + ' claims in the register · ' + open + ' open and ' + awaiting + ' awaiting information. Evidence, insurer RFIs, decisions and wallet payouts in one workflow.</p></div>' +
        '<div class="page-actions">' +
          ui.btn('Export claims', { variant: 'ghost', icon: 'download', data: { act: 'export.csv', entity: 'claims' } }) +
          ui.btn('Information queue', { icon: 'filter', data: { act: 'claims.infoQueue' } }) +
        '</div>' +
      '</div>' +

      '<div class="grid c5">' +
        ui.kpi({ label: 'Open claims', value: String(open), icon: 'file', tint: 'amber', foot: 'Not yet paid or declined' }) +
        ui.kpi({ label: 'Awaiting information', value: String(awaiting), icon: 'alert', tint: 'red', foot: 'RFI or documents outstanding' }) +
        ui.kpi({ label: 'Avg decision time', value: '4.2', unit: 'days', icon: 'clock', tint: 'blue', foot: 'Rolling 30 days · SLA 5 days' }) +
        ui.kpi({ label: 'Paid to members · MTD', value: fmt.money(paidTotal, { decimals: 0 }), unit: 'ETB', icon: 'swap', tint: 'green', foot: paidCount + ' payouts reconciled' }) +
        ui.kpi({ label: 'Declined', value: String(settled), icon: 'x', tint: 'violet', foot: settled + ' of ' + decided + ' decisions' }) +
      '</div>' +

      '<section class="card tab-panel tp-flush">' + ui.tabs(tabs, tab, TAB_KEY) +
        '<div class="card-head"><div><h3>Claim register</h3><small>Select a claim to open the evidence, RFI, decision and payout desk.</small></div>' +
          '<div class="spacer">' + ui.badge(filtered.length + ' shown', 'plain') + '</div></div>' +
        '<div style="padding:12px 14px 4px">' +
          ui.filters({
            key: FILTER_KEY,
            search: { value: f.q, placeholder: 'Search claim or member…' },
            selects: [
              { key: 'type', value: f.type, options: [{ value: '', label: 'All claim types' }].concat(types) },
              { key: 'partner', value: f.partner, options: [{ value: '', label: 'All partners' }].concat(partners) }
            ]
          }) +
        '</div>' +
        '<div class="table-wrap"><table class="tbl">' +
          '<thead><tr><th>Claim</th><th>Member</th><th>Type</th><th>Incident</th><th>Reported</th><th class="right">Benefit</th><th>Status</th><th>Assessor</th></tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table></div>' +
        '<div style="padding:0 14px 6px">' + ui.pager({ total: filtered.length, page: page, per: PER_PAGE, key: FILTER_KEY }) + '</div>' +
        '<div class="card-foot">' + ui.callout(slaNote, { tone: 'warn', icon: 'clock', title: 'Service level' }) +
          (held.length ? '<div style="margin-top:10px">' + ui.callout(held.length + ' claim' + (held.length === 1 ? '' : 's') + ' from customers who bought in the no-KYC app ' + (held.length === 1 ? 'has its' : 'have their') + ' payout held until the insurer verifies their KYC: ' +
            held.map(function (c) { const k = kycFor(c); return '<b class="mono">' + esc(c.id) + '</b>' + (k ? ' → ' + kycLink(k) : ''); }).join(', ') + '.', { tone: 'info', icon: 'lock', title: 'Payout on hold · KYC' }) + '</div>' : '') +
          '<p class="note" style="margin-top:10px">Members track these statuses in the app under <a class="link" href="' + MEMBER_APP + '" target="_blank" rel="noopener">My claims ↗</a>.</p>' +
        '</div>' +
      '</section>';
  }

  /* ---------------------------------------------------------------- detail */
  function notFound(id) {
    return '' +
      '<div class="page-head"><div><h1>Claim not found</h1><p>No claim matches ' + esc(id) + '. It may have been closed or the reference is incomplete.</p></div>' +
        '<div class="page-actions">' + ui.btn('All claims', { variant: 'ghost', icon: 'arrowLeft', data: { go: 'claims' } }) + '</div></div>' +
      ui.empty('Nothing at this reference', 'Open the claim register to pick a claim.');
  }

  function coverWarning(c, pol) {
    if (!pol) return '';
    const grace = pol.status === 'Grace period' && pol.graceEnds && pol.graceEnds !== '—'
      ? ' Grace period ends ' + fmt.date(pol.graceEnds) + '.'
      : '';
    return ui.callout(
      'Policy <b>' + esc(pol.id) + '</b> is <b>' + esc(pol.status) + '</b>.' + esc(grace) +
      ' Approval is blocked until the contribution is settled or cover is reinstated. Keep the claim on hold, or decline it with a cover reason.',
      { tone: 'warn', icon: 'alert', title: 'Cover not in force — approval blocked' }
    );
  }

  /* Record detail layout helpers: pill tabs, profile column, label/value grid */
  const DETAIL_TAB = 'claims.detail.tab';
  function rdGrid(pairs) { return ui.rdGrid(pairs); }
  /* Same options as ui.card, rendered as a borderless section inside the record card */
  function sec(o) { return ui.rdSec(o); }
  function slaInfo(c) {
    if (DECIDED.indexOf(c.status) >= 0) return { label: 'Decided', html: ui.badge('Decided', 'success') };
    const over = c.timeline.some(function (t) { return String(t.date).toLowerCase().indexOf('over sla') >= 0; });
    const rep = new Date(String(c.reported).slice(0, 10) + 'T00:00:00');
    let due = '';
    if (!isNaN(rep)) {
      rep.setDate(rep.getDate() + 5);
      due = rep.getFullYear() + '-' + String(rep.getMonth() + 1).padStart(2, '0') + '-' + String(rep.getDate()).padStart(2, '0');
    }
    const late = over || (due && due < String(D.TODAY).slice(0, 10));
    return { html: (due ? esc(fmt.date(due)) + ' ' : '') + ui.badge(late ? 'Over SLA' : 'Within SLA', late ? 'danger' : 'success') };
  }
  function approvedAmount(c) {
    if (c.payout && c.payout.amount) return fmt.etb(c.payout.amount, { decimals: 0 });
    if (c.status === 'Approved' || c.status === 'Paid') return fmt.etb(c.benefit, { decimals: 0 });
    return '';
  }

  function overviewTab(c) {
    const pol = policyFor(c);
    const blocked = coverIssue(c);
    const claimed = c.benefit ? fmt.etb(c.benefit, { decimals: 0 }) : '—';
    const approved = approvedAmount(c);
    const decision = c.decisionNote || (c.status === 'Paid' ? 'Paid to member wallet' : c.status === 'Approved' ? 'Approved — awaiting payout queue' : kycHeld(c) ? 'Payout held until KYC is verified' : 'Pending insurer decision');
    const showCoverIssue = blocked && DECIDED.indexOf(c.status) < 0;
    const k = kycFor(c);

    return rdGrid([
      ['Claim ID', '<span class="mono">' + esc(c.id) + '</span>'],
      ['Benefit claimed', esc(claimed)],
      ['Approved amount', approved ? esc(approved) : '<span class="muted">—</span>'],
      ['Type of loss', esc(c.type)],
      ['Date of event', esc(fmt.date(c.incident))],
      ['Date reported', esc(fmt.dateTime(c.reported))],
      ['Policy number', '<span class="mono">' + esc(c.policyId) + '</span>' + (pol ? ' ' + ui.statusBadge(pol.status) : (k ? ' ' + ui.badge('Provisional', 'warn') : ''))],
      ['Status', ui.statusBadge(c.status)],
      ['Decision due (5-day SLA)', slaInfo(c).html],
      ['Cover', pol ? esc(pol.packageName) + ' · sum assured ' + esc(fmt.etb(pol.sumAssured, { decimals: 0 })) : (k ? esc(k.covers.join(' + ')) + ' · ' + esc(fmt.etb(k.premium, { decimals: 0 })) + ' / month · bought in the app' : '<span class="muted">No policy linked</span>')],
      k ? ['KYC review', kycLink(k) + ' ' + ui.statusBadge(k.status)] : null,
      ['Insurer reference', '<span class="mono">' + esc(c.insurerRef) + '</span>'],
      ['Assessor', esc(c.assessor)],
      ['Cause / description', esc(c.description || '—')],
      ['Decision', esc(decision)]
    ]) +
      '<div class="rd-sec">' +
        '<div class="row" style="margin-bottom:5px"><span class="small muted">Claim progress</span><span class="spacer small" style="font-weight:700">' + (Number(c.progress) || 0) + '%</span></div>' +
        ui.progress(c.progress, c.status === 'Paid' || c.status === 'Approved' ? 'green' : c.status === 'On hold' || kycHeld(c) ? 'amber' : '') +
        (kycHeld(c) ? '<div style="margin-top:14px">' + kycHoldCallout(c) + '</div>' : '') +
        (showCoverIssue ? '<div style="margin-top:14px">' + coverWarning(c, blocked) + '</div>' : '') +
        (c.status === 'Declined' && c.decisionNote ? '<div style="margin-top:14px">' + ui.callout(esc(c.decisionNote), { tone: 'warn', icon: 'alert', title: 'Decline reason' }) + '</div>' : '') +
      '</div>' +
      timelineCard(c);
  }

  function claimantTab(c) {
    const member = memberFor(c);
    const partner = partnerFor(c);
    const k = kycFor(c);
    if (!member && k) {
      /* Bought in the no-KYC app: no member record yet, identity comes from the KYC review */
      return rdGrid([
        ['Name', esc(c.memberName)],
        ['Phone', '<span class="mono">' + esc(k.phone) + '</span>'],
        ['KYC review', kycLink(k)],
        ['KYC status', ui.statusBadge(k.status)],
        ['Occupation', esc(k.occupation || '—')],
        ['Covers bought', esc(k.covers.join(' + '))],
        ['Premium paid', esc(fmt.etb(k.premium, { decimals: 0 })) + ' · <span class="mono">' + esc(k.paymentRef) + '</span>'],
        ['Channel', esc(k.channel)],
        ['Insurer', esc(k.insurer)]
      ]) +
        '<div class="rd-actions">' +
          ui.btn('Open KYC review', { variant: 'ghost', size: 'sm', icon: 'shield', data: { go: 'kyc', id: k.id } }) +
        '</div>' +
        '<p class="note rd-note">This customer bought cover in the M-PESA app without a KYC step. A member record is created once the insurer verifies them.</p>';
    }
    return rdGrid([
      ['Name', esc(c.memberName)],
      ['Phone', esc(member ? member.phone : '—')],
      ['Member ID', '<span class="mono">' + esc(c.memberId) + '</span>'],
      ['Occupation', esc(member ? (member.occupation || '—') : '—')],
      ['Partner', esc(partner ? partner.short : (member && member.partnerName) || 'Individual')],
      ['Customer group', esc(member ? (member.groupName || '—') : '—')],
      ['Package', esc(member ? (member.packageName || '—') : '—')],
      ['Member status', member ? ui.statusBadge(member.status) : '—'],
      ['KYC', member ? ui.statusBadge(member.kyc) : '—']
    ]) +
      '<div class="rd-actions">' +
        ui.btn('Open member profile', { variant: 'ghost', size: 'sm', icon: 'users', data: { go: 'members', id: c.memberId } }) +
        (partner ? ui.btn('Open partner', { variant: 'ghost', size: 'sm', data: { go: 'partners', id: partner.id } }) : '') +
      '</div>' +
      paymentsCard(c);
  }

  function evidenceTab(c) {
    const st = evidenceStats(c);
    return rdGrid([
      ['Documents required', String(st.total)],
      ['Verified', st.verified + ' of ' + st.total],
      ['Outstanding', String(c.evidence.filter(function (e) { return e.status === 'Requested' || e.status === 'Insufficient'; }).length)],
      ['Information request', c.rfi ? ui.badge(isClosed(c) ? 'Closed' : 'Open', isClosed(c) ? 'neutral' : 'warn') : ui.badge('None', 'neutral')]
    ]) + evidenceCard(c) + rfiCard(c);
  }

  function decisionTab(c) {
    const approved = approvedAmount(c);
    return rdGrid([
      ['Status', ui.statusBadge(c.status)],
      ['Benefit claimed', c.benefit ? esc(fmt.etb(c.benefit, { decimals: 0 })) : '—'],
      ['Approved amount', approved ? esc(approved) : '<span class="muted">—</span>'],
      ['Payout status', c.payout ? ui.statusBadge(c.payout.status) : ui.badge('Not queued', 'neutral')],
      ['Assessor', esc(c.assessor)],
      ['Decision note', esc(c.decisionNote || '—')]
    ]) + decisionCard(c) + payoutCard(c);
  }

  function walletTab(c) {
    const member = memberFor(c);
    const k = kycFor(c);
    const p = c.payout;
    return rdGrid([
      ['Payout destination', 'Member M-PESA wallet'],
      ['Wallet number', '<span class="mono">' + esc(member ? member.phone : (c.phone || (k ? k.phone : '—'))) + '</span>'],
      ['Beneficiary', esc(c.memberName)],
      ['Payout amount', p ? esc(fmt.etb(p.amount, { decimals: 0 })) : (approvedAmount(c) ? esc(approvedAmount(c)) : '<span class="muted">—</span>')],
      ['Payout status', p ? ui.statusBadge(p.status) : (c.status === 'Approved' ? ui.badge('Awaiting queue', 'warn') : ui.badge('Not queued', 'neutral'))],
      ['M-PESA receipt', p && p.ref && p.ref !== '—' ? '<span class="mono">' + esc(p.ref) + '</span>' : '<span class="muted">Pending</span>'],
      ['Paid / scheduled', p ? esc(p.status === 'Paid' ? fmt.dateTime(p.date) : (p.date || 'Next cycle')) : '—'],
      ['Wallet status', member ? (member.kyc === 'Verified' ? ui.badge('Verified wallet', 'success') : ui.statusBadge(member.kyc))
        : k ? (k.status === 'Verified' ? ui.badge('Verified wallet', 'success') : ui.badge('KYC ' + k.status.toLowerCase() + ' · payout held', 'warn') + ' ' + kycLink(k)) : '—']
    ]) +
      '<p class="note rd-note">Payouts go only to the verified M-PESA wallet registered to the member. Queue, settle and reconcile from Decision &amp; payout.</p>';
  }

  function decisionCard(c) {
    const pol = policyFor(c);
    const blocked = coverIssue(c);
    let body = '';

    if (c.status === 'Paid') {
      body = ui.callout('The benefit was approved and paid to the member wallet. The claim is closed.', { tone: 'success', icon: 'checkCircle', title: 'Settled' }) +
        '<div style="margin-top:12px">' + ui.kv([
          ['Approved benefit', esc(fmt.etb((c.payout && c.payout.amount) || c.benefit, { decimals: 0 }))],
          ['Decision note', esc(c.decisionNote || 'Approved by insurer')]
        ]) + '</div>';
    } else if (c.status === 'Approved') {
      body = ui.callout('Benefit approved. Queue the payout when the next disbursement cycle opens.', { tone: 'success', icon: 'checkCircle', title: 'Approved' }) +
        '<div style="margin-top:12px">' + ui.kv([
          ['Approved benefit', esc(fmt.etb(c.benefit, { decimals: 0 }))],
          ['Decision note', esc(c.decisionNote || 'Approved by insurer')]
        ]) + '</div>' +
        '<div class="note" style="margin-top:10px">The approved amount is locked. Use the payout panel to queue or settle the disbursement.</div>';
    } else if (c.status === 'Declined') {
      body = ui.callout(esc(c.decisionNote || 'Claim declined by the insurer.'), { tone: 'warn', icon: 'alert', title: 'Declined' }) +
        (c.rfi ? '<p class="note" style="margin-top:10px">' + esc(c.rfi) + '</p>' : '') +
        '<div class="note" style="margin-top:10px">A decline is final in this prototype. The member app surfaces the reason and the appeal route.</div>';
    } else if (kycHeld(c)) {
      body = kycHoldCallout(c) +
        '<div style="margin-top:12px">' + ui.kv([
          ['Benefit assessed', c.benefit ? esc(fmt.etb(c.benefit, { decimals: 0 })) : '—'],
          ['Released to', c.afterKyc ? esc(c.afterKyc) + ' when KYC is verified' : 'Insurer review when KYC is verified'],
          ['If KYC is rejected', 'Claim declined · premium refunded to M-PESA']
        ]) + '</div>' +
        '<div class="note" style="margin-top:10px">Approval and payout are decided after the KYC review. Decline here only for reasons unrelated to identity.</div>' +
        '<div class="hr" style="margin:16px 0 14px"></div>' +
        ui.field({ label: 'Decline reason', id: 'claim-decline-reason', options: [{ value: '', label: 'Select a reason' }].concat(DECLINE_REASONS) }) +
        '<div style="margin-top:10px">' + ui.field({ label: 'Decision note', id: 'claim-decline-note', type: 'textarea', placeholder: 'Explain the decline for the member and the audit record' }) + '</div>' +
        '<div class="btn-row" style="margin-top:12px">' + ui.btn('Decline claim', { variant: 'danger', icon: 'x', data: { act: 'claims.decline', id: c.id } }) + '</div>';
    } else {
      body = ui.field({
        label: 'Approved benefit (ETB)',
        id: 'claim-amount',
        type: 'number',
        min: 0,
        step: '1',
        value: c.benefit || '',
        hint: pol ? 'Policy sum assured ' + fmt.etb(pol.sumAssured, { decimals: 0 }) + ' · pre-filled from the claim' : 'No policy linked to this claim'
      }) +
        '<div class="btn-row" style="margin-top:12px">' +
          ui.btn('Approve benefit', { icon: 'checkCircle', data: { act: 'claims.approve', id: c.id }, disabled: !!blocked, title: blocked ? 'Approval blocked by cover status' : '' }) +
        '</div>' +
        (blocked ? '<div class="note" style="margin-top:8px;color:#92400E;font-weight:650">Approval is blocked while policy ' + esc(blocked.id) + ' is ' + esc(blocked.status.toLowerCase()) + '.</div>' : '') +
        '<div class="hr" style="margin:16px 0 14px"></div>' +
        ui.field({
          label: 'Decline reason',
          id: 'claim-decline-reason',
          options: [{ value: '', label: 'Select a reason' }].concat(DECLINE_REASONS)
        }) +
        '<div style="margin-top:10px">' + ui.field({
          label: 'Decision note',
          id: 'claim-decline-note',
          type: 'textarea',
          placeholder: 'Explain the decline for the member and the audit record'
        }) + '</div>' +
        '<div class="btn-row" style="margin-top:12px">' +
          ui.btn('Decline claim', { variant: 'danger', icon: 'x', data: { act: 'claims.decline', id: c.id } }) +
        '</div>';
    }

    return sec({
      title: 'Decision',
      sub: 'Benefit amount, decline reason and decision record',
      body: body
    });
  }

  function payoutCard(c) {
    const p = c.payout;
    let body = '';
    let actions = p ? ui.statusBadge(p.status) : ui.badge('Not queued', 'neutral');

    if (p && p.status === 'Paid') {
      body = ui.callout('Payout reconciled to M-PESA receipt ' + esc(p.ref) + '. The member wallet was credited.', { tone: 'success', icon: 'checkCircle', title: 'Payout paid' }) +
        '<div style="margin-top:12px">' + ui.kv([
          ['Amount', esc(fmt.etb(p.amount, { decimals: 0 }))],
          ['Reference', '<span class="mono">' + esc(p.ref) + '</span>'],
          ['Paid on', esc(fmt.dateTime(p.date))],
          ['Destination', 'Member M-PESA wallet']
        ]) + '</div>';
    } else if (p && p.status === 'Queued') {
      body = ui.callout('Queued for the next disbursement cycle. Mark paid once the M-PESA receipt is confirmed.', { tone: 'info', icon: 'clock', title: 'Payout queued' }) +
        '<div style="margin-top:12px">' + ui.kv([
          ['Amount', esc(fmt.etb(p.amount, { decimals: 0 }))],
          ['Reference', '<span class="muted">Pending M-PESA receipt</span>'],
          ['Scheduled', esc(p.date || 'Next cycle')],
          ['Destination', 'Member M-PESA wallet']
        ]) + '</div>' +
        '<div class="btn-row" style="margin-top:12px">' +
          ui.btn('Mark paid', { icon: 'wallet', data: { act: 'claims.payoutForm', id: c.id } }) +
        '</div>';
    } else if (c.status === 'Approved') {
      body = '<div class="note">The approved benefit is ready for disbursement to the verified member wallet.</div>' +
        '<div style="margin-top:12px">' + ui.kv([
          ['Approved amount', esc(fmt.etb(c.benefit, { decimals: 0 }))],
          ['Beneficiary', esc(c.memberName)],
          ['Destination', 'Member M-PESA wallet'],
          ['Status', ui.badge('Awaiting queue', 'warn')]
        ]) + '</div>' +
        '<div class="btn-row" style="margin-top:12px">' +
          ui.btn('Queue payout', { icon: 'swap', data: { act: 'claims.queuePayout', id: c.id } }) +
        '</div>';
    } else if (kycHeld(c)) {
      actions = ui.statusBadge(KYC_HOLD);
      body = '<div class="note">Payout is held: the customer bought cover without a KYC step and has not been verified yet. It is released automatically when the KYC review is verified.</div>' +
        '<div style="margin-top:12px">' + ui.kv([
          ['KYC review', kycLink(kycFor(c))],
          ['Benefit assessed', c.benefit ? esc(fmt.etb(c.benefit, { decimals: 0 })) : '<span class="muted">—</span>'],
          ['Destination', 'Customer M-PESA wallet (after verification)']
        ]) + '</div>';
    } else {
      body = '<div class="note">Payout actions unlock once the benefit is approved. Claims under review or declined cannot be paid.</div>' +
        '<div style="margin-top:12px">' + ui.kv([
          ['Destination', 'Member M-PESA wallet'],
          ['Benefit claimed', c.benefit ? esc(fmt.etb(c.benefit, { decimals: 0 })) : '<span class="muted">—</span>']
        ]) + '</div>';
    }

    return sec({
      title: 'Payout',
      sub: 'Wallet disbursement and reconciliation',
      actions: actions,
      body: body
    });
  }

  function evidenceCard(c) {
    const st = evidenceStats(c);
    const closed = isClosed(c);
    const rows = c.evidence.map(function (ev, i) {
      const state = ev.status || 'Requested';
      const tone = state === 'Verified' ? 'success' : state === 'Received' ? 'info' : state === 'Insufficient' ? 'danger' : 'warn';
      let control = '';
      if (!closed) {
        if (state === 'Requested') {
          control = ui.btn('Mark received', { variant: 'soft', size: 'sm', icon: 'check', data: { act: 'claims.evidence', id: c.id, idx: i, to: 'Received' } });
        } else if (state === 'Received') {
          control = ui.btn('Verify', { variant: 'soft', size: 'sm', icon: 'checkCircle', data: { act: 'claims.evidence', id: c.id, idx: i, to: 'Verified' } });
        } else if (state === 'Insufficient') {
          control = ui.btn('Request', { variant: 'ghost', size: 'sm', icon: 'mail', data: { act: 'claims.evidence', id: c.id, idx: i, to: 'Requested' } });
        }
      }
      return '<div class="list-row">' +
        '<span class="li-ic">' + ui.icon('file') + '</span>' +
        '<div class="li-main"><b>' + esc(ev.name) + '</b><small>' + esc(EVIDENCE_COPY[state] || state) + '</small></div>' +
        '<div class="li-right btn-row">' + ui.badge(state, tone) + control + '</div>' +
        '</div>';
    }).join('');

    return sec({
      title: 'Evidence checklist',
      sub: 'Required documents for ' + esc(c.type.toLowerCase()) + ' claims',
      actions: ui.badge(st.verified + ' of ' + st.total + ' verified', st.pct === 100 ? 'success' : 'warn'),
      body: '' +
        '<div class="row" style="margin-bottom:5px"><span class="small muted">Checklist completeness</span><span class="spacer small" style="font-weight:700">' + st.pct + '%</span></div>' +
        ui.progress(st.pct, st.pct === 100 ? 'green' : 'amber') +
        '<div class="list" style="margin-top:6px">' + rows + '</div>',
      foot: '<span class="note">' + (closed ? 'Claim closed — evidence is read-only and retained for audit.' : 'Document status is shared with the member app. Every change appends to the claim timeline.') + '</span>'
    });
  }

  function rfiCard(c) {
    const hasRfi = !!c.rfi;
    const closed = isClosed(c);
    let foot;
    if (closed) {
      foot = '<span class="note">Claim closed — RFI actions are disabled. The request history is retained for audit.</span>';
    } else if (!hasRfi) {
      foot = '<span class="note">No open request. RFIs raised by the assessor appear here with reminder controls.</span>';
    } else {
      foot = '<div class="btn-row">' +
        ui.btn('Send reminder', { variant: 'ghost', size: 'sm', icon: 'refresh', data: { act: 'claims.rfi.remind', id: c.id } }) +
        ui.btn('Mark response received', { variant: 'soft', size: 'sm', icon: 'checkCircle', data: { act: 'claims.rfi.received', id: c.id } }) +
        '<span class="spacer"></span><span class="note">Each action is logged</span>' +
        '</div>';
    }

    return sec({
      title: 'Information request (RFI)',
      sub: 'Insurer request, reminders and member response',
      actions: hasRfi ? ui.badge(closed ? 'Closed' : 'Open', closed ? 'neutral' : 'warn') : ui.badge('None', 'neutral'),
      body: hasRfi
        ? '<p style="font-size:12.5px;line-height:1.65">' + esc(c.rfi) + '</p>'
        : '<div class="note">No information request is open on this claim. RFIs raised by the assessor appear here with their reminder history.</div>',
      foot: foot
    });
  }

  function timelineCard(c) {
    const items = c.timeline.map(function (t) {
      return {
        label: esc(t.label),
        date: esc(t.date || ''),
        body: t.body ? esc(t.body) : '',
        done: t.done !== false
      };
    });
    return sec({
      title: 'Claim timeline',
      cls: 'activity-log',
      actions: ui.badge(c.timeline.length + ' events', 'plain'),
      body: '<div style="padding:4px 2px 0">' + ui.timeline(items) + '</div>'
    });
  }

  function paymentsCard(c) {
    const payments = paymentsFor(c);
    let rows = payments.map(function (p) {
      const when = p.paidAt && p.paidAt !== '—' ? fmt.dateTime(p.paidAt) : 'Due ' + fmt.date(p.dueDate);
      return '<tr>' +
        '<td class="nowrap"><span class="small">' + esc(when) + '</span></td>' +
        '<td class="right nowrap">' + esc(fmt.etb(p.amount, { decimals: 0 })) + '</td>' +
        '<td><span class="mono small">' + esc(p.mpesaRef) + '</span></td>' +
        '<td>' + ui.statusBadge(p.status) + '</td>' +
        '</tr>';
    }).join('');
    if (!payments.length) {
      rows = '<tr><td colspan="4">' + ui.empty('No contributions found', 'No premium payments are linked to this policy.') + '</td></tr>';
    }

    return sec({
      title: 'Related payments',
      cls: 'activity-log',
      actions: ui.btn('Open policy', { variant: 'ghost', size: 'sm', icon: 'shield', data: { go: 'policies', id: c.policyId } }),
      tight: true,
      body: '<div class="table-wrap"><table class="tbl">' +
        '<thead><tr><th>Paid</th><th class="right">Amount</th><th>M-PESA ref</th><th>Status</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>'
    });
  }

  function detail(c) {
    const pol = policyFor(c);
    const member = memberFor(c);
    const st = evidenceStats(c);
    const open = !isClosed(c);
    const kyc = kycFor(c);
    const TABS = [
      { key: 'overview', label: 'Claim overview', fn: function () { return overviewTab(c); } },
      { key: 'claimant', label: 'Claimant details', fn: function () { return claimantTab(c); } },
      { key: 'evidence', label: 'Evidence', count: st.verified + '/' + st.total, fn: function () { return evidenceTab(c); } },
      { key: 'decision', label: 'Decision &amp; payout', fn: function () { return decisionTab(c); } },
      { key: 'wallet', label: 'Wallet / payout details', fn: function () { return walletTab(c); } }
    ];

    return '' +
      '<div class="page-head">' +
        '<div style="min-width:0">' +
          '<button type="button" class="btn quiet sm" data-go="claims" style="margin-bottom:8px">' + ui.icon('arrowLeft') + '<span>All claims</span></button>' +
          '<h1 style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' + esc(c.id) + ui.statusBadge(c.status) + '</h1>' +
          '<p>' + esc(c.memberName) + ' · ' + esc(c.type) + ' claim · incident ' + esc(fmt.date(c.incident)) + ' · policy ' + esc(c.policyId) + (pol ? ' · ' + esc(pol.status) : '') + '</p>' +
        '</div>' +
        '<div class="page-actions">' +
          (member ? ui.btn('Member profile', { variant: 'ghost', icon: 'users', data: { go: 'members', id: c.memberId } }) : '') +
          (kyc ? ui.btn('KYC review', { variant: kycHeld(c) ? '' : 'ghost', icon: 'shield', data: { go: 'kyc', id: kyc.id } }) : '') +
          (pol ? ui.btn('Policy record', { variant: 'ghost', icon: 'shield', data: { go: 'policies', id: c.policyId } }) : '') +
        '</div>' +
      '</div>' +

      ui.record({
        key: DETAIL_TAB, fallback: 'overview', tabs: TABS, status: c.status,
        tools: pol ? [{ icon: 'external', title: 'Open policy record', data: { go: 'policies', id: c.policyId } }]
          : kyc ? [{ icon: 'external', title: 'Open KYC review', data: { go: 'kyc', id: kyc.id } }] : [],
        more: [
          member ? { label: 'Member profile', icon: 'users', data: { go: 'members', id: c.memberId } } : null,
          kyc ? { label: 'KYC review', icon: 'shield', data: { go: 'kyc', id: kyc.id } } : null,
          pol ? { label: 'Policy record', icon: 'shield', data: { go: 'policies', id: c.policyId } } : null,
          open && c.rfi ? { label: 'Send RFI reminder', icon: 'refresh', data: { act: 'claims.rfi.remind', id: c.id } } : null,
          c.status === 'Approved' && !c.payout ? { label: 'Queue payout', icon: 'swap', data: { act: 'claims.queuePayout', id: c.id } } : null,
          c.payout && c.payout.status === 'Queued' ? { label: 'Mark payout paid', icon: 'wallet', data: { act: 'claims.payoutForm', id: c.id } } : null,
          { label: 'All claims', icon: 'arrowLeft', data: { go: 'claims' } }
        ],
        profile: {
          name: c.memberName, person: true, id: c.id, status: c.status,
          photo: member && member.photo ? member.photo : null,
          facts: [
            member || !kyc
              ? { icon: 'user', label: 'Member ID', value: '<span class="mono">' + esc(c.memberId || '—') + '</span>' }
              : { icon: 'user', label: 'KYC review', value: kycLink(kyc) + ' ' + ui.statusBadge(kyc.status) },
            { icon: 'file', label: 'Claim type', value: esc(c.type) },
            { icon: 'wallet', label: 'Benefit', value: c.benefit ? esc(fmt.etb(c.benefit, { decimals: 0 })) : '—' },
            { icon: 'shield', label: 'Policy', value: '<span class="mono">' + esc(c.policyId) + '</span>' }
          ],
          buttons: [
            { label: 'Decision &amp; payout', icon: 'checkCircle', tab: 'decision' },
            member ? { label: 'Open member', icon: 'users', data: { go: 'members', id: c.memberId } } : null,
            !member && kyc ? { label: 'Open KYC review', icon: 'shield', data: { go: 'kyc', id: kyc.id } } : null
          ].filter(Boolean)
        }
      });
  }

  function render(ctx) {
    if (ctx && ctx.id) {
      const c = findClaim(ctx.id);
      return c ? detail(c) : notFound(ctx.id);
    }
    return listRender();
  }

  /* --------------------------------------------------------------- actions */
  P.action('claims.infoQueue', function () {
    P.setTab(TAB_KEY, 'Info requested');
    P.toast('Showing claims awaiting information');
  });

  P.action('claims.evidence', function (d) {
    const c = findClaim(d.id);
    if (!c) return;
    if (isClosed(c)) { P.toast('Closed claims cannot be changed', 'err'); return; }
    const idx = Number(d.idx);
    const to = d.to;
    if (!c.evidence[idx] || ['Requested', 'Received', 'Verified'].indexOf(to) < 0) return;

    const evidence = c.evidence.map(function (ev, i) {
      return i === idx ? Object.assign({}, ev, { status: to }) : Object.assign({}, ev);
    });
    const timeline = copyTimeline(c);
    const name = evidence[idx].name;
    const verb = to === 'Requested' ? 'Evidence requested' : to === 'Received' ? 'Evidence received' : 'Evidence verified';
    timeline.push({ label: verb + ' · ' + name, date: TODAY_LABEL, done: true });

    const changes = { evidence: evidence, timeline: timeline };
    if (to !== 'Requested' && c.status === 'Submitted') {
      const complete = evidence.every(function (ev) { return ev.status === 'Received' || ev.status === 'Verified'; });
      if (complete) {
        changes.status = 'Under review';
        changes.progress = Math.max(Number(c.progress) || 0, 40);
        timeline.push({ label: 'Evidence complete · sent to insurer review', date: TODAY_LABEL, done: true });
      }
    }

    const action = to === 'Requested' ? 'Requested claim evidence' : to === 'Received' ? 'Marked claim evidence received' : 'Verified claim evidence';
    P.store.patch('claims', c.id, changes, { action: action, note: name + ' · ' + to });
  });

  P.action('claims.rfi.remind', function (d) {
    const c = findClaim(d.id);
    if (!c) return;
    if (isClosed(c)) { P.toast('Closed claims cannot be changed', 'err'); return; }
    if (!c.rfi) { P.toast('There is no information request to remind', 'err'); return; }

    const timeline = copyTimeline(c);
    timeline.push({ label: 'RFI reminder sent to member', date: TODAY_LABEL, done: true });
    const rfi = c.rfi + ' Reminder sent ' + TODAY_LABEL + ' by SMS and app notification.';
    P.store.patch('claims', c.id, { rfi: rfi, timeline: timeline }, { action: 'Sent claim RFI reminder', note: 'RFI reminder sent for ' + c.id });
  });

  P.action('claims.rfi.received', function (d) {
    const c = findClaim(d.id);
    if (!c) return;
    if (isClosed(c)) { P.toast('Closed claims cannot be changed', 'err'); return; }
    if (!c.rfi) { P.toast('There is no information request to respond to', 'err'); return; }

    const timeline = copyTimeline(c);
    timeline.push({ label: 'Member response received · returned to insurer review', date: TODAY_LABEL, done: true });
    const changes = {
      rfi: c.rfi + ' Member response received ' + TODAY_LABEL + '.',
      timeline: timeline
    };
    if (c.status === 'Info requested') {
      changes.status = 'Under review';
      changes.progress = Math.max(Number(c.progress) || 0, 60);
    }
    P.store.patch('claims', c.id, changes, { action: 'Recorded claim RFI response', note: 'Member response received for ' + c.id });
  });

  P.action('claims.approve', function (d) {
    const c = findClaim(d.id);
    if (!c) return;
    if (DECIDED.indexOf(c.status) >= 0) { P.toast('This claim already has a decision', 'err'); return; }
    if (kycHeld(c)) { P.toast('Payout held — verify the customer\'s KYC first', 'err'); return; }

    const pol = policyFor(c);
    const blocked = pol && COVER_BLOCK.indexOf(pol.status) >= 0;
    if (blocked) { P.toast('Approval blocked — policy ' + pol.id + ' is ' + pol.status.toLowerCase(), 'err'); return; }

    const input = document.getElementById('claim-amount');
    const amount = input ? Number(input.value) : NaN;
    if (!amount || isNaN(amount) || amount <= 0) { P.toast('Enter the approved benefit amount', 'err'); return; }
    if (pol && amount > pol.sumAssured) {
      P.toast('Amount exceeds the sum assured of ' + fmt.etb(pol.sumAssured, { decimals: 0 }), 'err');
      return;
    }

    const timeline = copyTimeline(c);
    timeline.push({ label: 'Benefit approved · ' + fmt.etb(amount, { decimals: 0 }), date: TODAY_LABEL, done: true });
    P.store.patch('claims', c.id, {
      status: 'Approved',
      benefit: amount,
      progress: 80,
      decisionNote: 'Approved ' + fmt.etb(amount, { decimals: 0 }) + ' on ' + TODAY_LABEL + '.',
      timeline: timeline
    }, { action: 'Approved claim benefit', note: 'Benefit approved · ' + fmt.etb(amount, { decimals: 0 }) });
  });

  P.action('claims.queuePayout', function (d) {
    const c = findClaim(d.id);
    if (!c) return;
    if (c.status !== 'Approved') { P.toast('Approve the benefit before queueing a payout', 'err'); return; }
    if (c.payout) { P.toast('A payout already exists for this claim', 'err'); return; }

    const amount = Number(c.benefit) || 0;
    const timeline = copyTimeline(c);
    timeline.push({ label: 'Payout queued · ' + fmt.etb(amount, { decimals: 0 }) + ' to member wallet', date: TODAY_LABEL, done: true });
    P.store.patch('claims', c.id, {
      status: 'Approved',
      progress: 90,
      payout: { amount: amount, status: 'Queued', ref: '—', date: 'Scheduled · next disbursement' },
      timeline: timeline
    }, { action: 'Queued claim payout', note: 'Payout queued · ' + fmt.etb(amount, { decimals: 0 }) });
  });

  P.action('claims.payoutForm', function (d) {
    const c = findClaim(d.id);
    if (!c) return;
    if (!c.payout) { P.toast('Queue the payout before marking it paid', 'err'); return; }
    if (c.payout.status === 'Paid') { P.toast('This payout is already marked paid', 'err'); return; }

    const amount = Number(c.payout.amount) || Number(c.benefit) || 0;
    P.modal({
      title: 'Mark payout as paid',
      sub: esc(c.id) + ' · ' + esc(c.memberName),
      body: ui.callout('Enter the M-PESA receipt and the date the member wallet was credited. This closes the payout and reconciles the claim.', { tone: 'info', icon: 'wallet', title: 'Wallet disbursement' }) +
        '<div style="margin:16px 0">' + ui.kv([
          ['Amount', esc(fmt.etb(amount, { decimals: 0 }))],
          ['Destination', 'Verified member M-PESA wallet'],
          ['Policy', esc(c.policyId)]
        ]) + '</div>' +
        '<div class="form-grid">' +
          ui.field({ label: 'Payout reference', id: 'payout-ref', placeholder: 'M-PESA receipt, e.g. MP-88124', hint: 'Required. Must match the disbursement receipt.' }) +
          ui.field({ label: 'Payout date', id: 'payout-date', type: 'date', value: D.TODAY }) +
        '</div>',
      footer: ui.btn('Cancel', { variant: 'ghost', data: { close: '1' } }) +
        ui.btn('Confirm payout', { icon: 'check', data: { act: 'claims.markPaid', id: c.id } })
    });
  });

  P.action('claims.markPaid', function (d) {
    const c = findClaim(d.id);
    if (!c) return;
    const refEl = document.getElementById('payout-ref');
    const dateEl = document.getElementById('payout-date');
    const ref = refEl && refEl.value ? refEl.value.trim() : '';
    const date = dateEl && dateEl.value ? dateEl.value : '';

    if (!ref) { P.toast('Payout reference is required', 'err'); if (refEl) refEl.focus(); return; }
    if (!date) { P.toast('Payout date is required', 'err'); if (dateEl) dateEl.focus(); return; }
    if (date > D.TODAY) { P.toast('Payout date cannot be in the future', 'err'); return; }

    const amount = Number(c.payout && c.payout.amount) || Number(c.benefit) || 0;
    const timeline = copyTimeline(c);
    timeline.push({ label: 'Wallet payout · ' + ref, date: fmt.date(date), done: true });
    P.closeModal();
    P.store.patch('claims', c.id, {
      status: 'Paid',
      progress: 100,
      payout: { amount: amount, status: 'Paid', ref: ref, date: date + ' 10:00' },
      timeline: timeline
    }, { action: 'Confirmed claim payout', note: 'Payout marked paid · ' + ref });
  });

  P.action('claims.decline', function (d) {
    const c = findClaim(d.id);
    if (!c) return;
    if (DECIDED.indexOf(c.status) >= 0) { P.toast('This claim already has a decision', 'err'); return; }

    const reasonEl = document.getElementById('claim-decline-reason');
    const noteEl = document.getElementById('claim-decline-note');
    const reason = reasonEl ? reasonEl.value : '';
    if (!reason) { P.toast('Select a decline reason', 'err'); return; }
    const note = noteEl ? noteEl.value.trim() : '';

    const timeline = copyTimeline(c);
    timeline.push({ label: 'Benefit declined · ' + reason, date: TODAY_LABEL, done: true });
    P.store.patch('claims', c.id, {
      status: 'Declined',
      progress: 100,
      benefit: 0,
      decisionNote: 'Declined: ' + reason + (note ? '. ' + note : '.'),
      timeline: timeline
    }, { action: 'Declined claim', note: 'Claim declined · ' + reason });
  });

  P.views.claims = {
    title: 'Claims',
    render: render
  };
})();
