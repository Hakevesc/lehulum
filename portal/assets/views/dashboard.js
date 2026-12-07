/* Dashboard — portfolio overview (PRD FR-19, business objectives)
   Layout: greeting header · left (KPI row, partners table, work queue board)
           · right (calendar, partner spotlight). */
(function () {
  'use strict';
  const P = window.Portal, ui = P.ui, fmt = P.fmt, D = P.data;

  const S = D.reportSeries;
  const TODAY = D.TODAY; // 2026-12-04
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  /* client-side view state (not routed) */
  const view = { calY: 2026, calM: 11, spot: 0 };

  /* ---------- helpers --------------------------------------------------- */
  function iso(d) { return d.toISOString().slice(0, 10); }
  function addDays(isoDate, n) {
    const d = new Date(String(isoDate).slice(0, 10) + 'T00:00:00Z');
    if (isNaN(d)) return null;
    d.setUTCDate(d.getUTCDate() + n);
    return iso(d);
  }
  function addHours(stamp, h) {
    const d = new Date(String(stamp).replace(' ', 'T') + 'Z');
    if (isNaN(d)) return null;
    d.setUTCHours(d.getUTCHours() + h);
    return d.toISOString().slice(0, 16).replace('T', ' ');
  }
  function shortDate(v) { const d = new Date(String(v).slice(0, 10) + 'T00:00:00Z'); return isNaN(d) ? '—' : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit', timeZone: 'UTC' }); }
  function validDate(v) { return v && /^\d{4}-\d{2}-\d{2}/.test(v); }
  function dueLabel(isoDate) {
    if (!validDate(isoDate)) return '—';
    const days = Math.round((new Date(isoDate.slice(0, 10) + 'T00:00:00Z') - new Date(TODAY + 'T00:00:00Z')) / 86400000);
    if (days < 0) return 'Overdue · ' + fmt.date(isoDate.slice(0, 10));
    if (days === 0) return 'Due today';
    if (days === 1) return 'Due tomorrow';
    return 'Due ' + fmt.date(isoDate.slice(0, 10));
  }
  const PRIORITY_TONE = { Low: 'neutral', Medium: 'warn', High: 'danger' };
  function priorityBadge(p) {
    if (p === 'Urgent') return '<span class="badge urgent">Urgent</span>';
    return ui.badge(p, PRIORITY_TONE[p] || 'neutral');
  }

  function portfolio() {
    const activePartners = D.partners.filter(p => p.status === 'Active');
    const members = D.partners.reduce((s, p) => s + p.members, 0);
    const enrolled = D.partners.reduce((s, p) => s + p.enrolled, 0);
    const policies = D.partners.reduce((s, p) => s + p.activePolicies, 0);
    const premium = D.partners.reduce((s, p) => s + p.premiumMtd, 0);
    return { members, enrolled, policies, premium, partners: activePartners.length };
  }

  function partnerPriority(p) {
    if (p.status === 'Suspended' || p.health === 'risk') return 'High';
    if (p.health === 'watch' || p.status === 'Onboarding' || (p.members && p.enrolled / p.members < 0.3)) return 'Medium';
    return 'Low';
  }
  function partnerPct(p) { return p.members ? Math.round((p.enrolled / p.members) * 100) : 0; }

  /* ---------- calendar events ------------------------------------------ */
  function events() {
    const ev = {};
    const add = (date, kind, label) => {
      if (!validDate(date)) return;
      const k = date.slice(0, 10);
      (ev[k] = ev[k] || []).push({ kind, label });
    };
    D.members.forEach(m => {
      if (validDate(m.nextDue) && ['Active', 'Grace'].includes(m.status)) add(m.nextDue, 'premium', 'Premium due · ' + m.name);
      if (validDate(m.graceEnds)) add(m.graceEnds, 'claim', 'Grace period ends · ' + m.name);
    });
    D.claims.filter(c => !['Paid', 'Declined'].includes(c.status)).forEach(c => {
      add(addDays(c.reported, 14), 'claim', 'Claim decision due · ' + c.id);
    });
    D.partners.forEach(p => add(p.renewalDue, 'renewal', 'Agreement renewal · ' + p.short));
    D.policies.forEach(p => add(p.renewalDate, 'renewal', 'Policy renewal · ' + p.memberName));
    return ev;
  }

  /* ---------- work queue ----------------------------------------------- */
  function workQueue() {
    const member = id => D.members.find(m => m.id === id) || {};
    const kyc = D.members.filter(m => m.kyc === 'Referral' || m.kyc === 'Failed').map(m => ({
      go: 'members', id: m.id, ref: m.id,
      title: m.name,
      desc: 'Fayda KYC ' + m.kyc.toLowerCase() + ' · ' + m.partnerName,
      priority: m.kyc === 'Failed' ? 'Urgent' : 'High',
      due: addDays(m.joined, 3)
    }));
    const enr = D.enrollments.filter(e => e.status === 'Pending review' || e.status === 'Info requested').map(e => ({
      go: 'enrollments', id: e.id, ref: e.id,
      title: member(e.memberId).name || 'Member',
      desc: e.note,
      priority: e.risk === 'High' ? 'Urgent' : e.risk === 'Medium' ? 'High' : 'Medium',
      due: addHours(e.submitted, e.sla)
    }));
    const clm = D.claims.filter(c => c.status === 'Info requested' || c.status === 'On hold').map(c => {
      const due = addDays(c.reported, 14);
      return {
        go: 'claims', id: c.id, ref: c.id,
        title: c.memberName,
        desc: c.status === 'On hold' ? 'On hold — premium in grace period' : (c.rfi || c.description),
        priority: due < TODAY ? 'Urgent' : 'High',
        due
      };
    });
    return [
      { key: 'kyc', label: 'KYC review', go: 'members', items: kyc },
      { key: 'enr', label: 'Enrollments pending', go: 'enrollments', items: enr },
      { key: 'clm', label: 'Claims · info requested', go: 'claims', items: clm }
    ];
  }

  /* ---------- sections -------------------------------------------------- */
  function head(title, sub, actions) {
    return '<div class="dash-head"><div><h2>' + title + '</h2>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>' +
      (actions ? '<div class="spacer btn-row">' + actions + '</div>' : '') + '</div>';
  }

  function kpiRow(p, period) {
    const div = period === 'daily' ? 30 : period === 'weekly' ? 4.3 : 1;
    const word = period === 'daily' ? 'today' : period === 'weekly' ? 'this week' : 'this month';
    const last = a => a[a.length - 1];
    const ch = v => '+' + fmt.num(Math.round(v / div));
    const openClaims = D.claims.filter(c => !['Paid', 'Declined'].includes(c.status)).length;
    const stats = [
      { icon: 'users', tint: 'red', value: fmt.num(p.members), label: 'Members reached', go: 'members', delta: ch(last(S.acquisition)) + ' invited ' + word },
      { icon: 'shield', tint: 'green', value: fmt.num(p.policies), label: 'Active policies', go: 'policies', delta: ch(last(S.enrolled)) + ' enrolled ' + word },
      { icon: 'file', tint: 'amber', value: openClaims, label: 'Open claims', go: 'claims', delta: ch(last(S.claims)) + ' reported ' + word },
      { icon: 'wallet', tint: 'blue', value: fmt.compact(p.premium) + ' <small>ETB</small>', label: 'Premium collected · MTD', go: 'payments', delta: '+' + fmt.compact(Math.round(last(S.premium) / div)) + ' ETB ' + word }
    ];
    return '<div class="dash-kpis">' + stats.map(s =>
      '<div class="dash-kpi tint-' + s.tint + (s.go === 'payments' ? ' kpi-dark' : '') + '"><div class="kpi-top"><span class="kpi-ic">' + P.icon(s.icon) + '</span>' +
        '<button type="button" class="kpi-go" data-go="' + s.go + '" title="Open ' + s.label + '" aria-label="Open ' + s.label + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg></button></div>' +
      '<div><b>' + s.value + '</b><span>' + s.label + '</span><small>' + s.delta + '</small></div></div>').join('') + '</div>';
  }

  function partnersCard() {
    const rows = D.partners.slice(0, 5);
    return '<section class="card dash-partners">' +
      '<div class="card-head"><div><h3>Partners</h3><small>Your active partners overview</small></div>' +
        '<div class="spacer">' + ui.btn('New partner', { size: 'sm', icon: 'plus', data: { act: 'partners.new' } }) + '</div></div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr>' +
        '<th>Partner name</th><th>Status</th><th>Enrollment</th><th>Priority</th><th>Renewal</th><th class="right"></th>' +
      '</tr></thead><tbody>' +
      rows.map(p => '<tr class="clickable" data-go="partners" data-id="' + p.id + '">' +
        '<td>' + ui.cellMain(ui.esc(p.short), ui.esc(p.contact.name) + ' · ' + ui.esc(p.type)) + '</td>' +
        '<td>' + ui.statusBadge(p.status) + '</td>' +
        '<td class="dash-prog"><div class="prog-row">' + ui.progress(partnerPct(p), 'thin') + '<b>' + partnerPct(p) + '%</b></div>' +
          '<small class="muted">' + fmt.num(p.enrolled) + ' / ' + fmt.num(p.members) + '</small></td>' +
        '<td>' + priorityBadge(partnerPriority(p)) + '</td>' +
        '<td class="nowrap"><span class="dash-date">' + P.icon('calendar') + shortDate(p.renewalDue) + '</span></td>' +
        '<td class="right"><button type="button" class="btn quiet sm" data-go="partners" data-id="' + p.id + '">View ' + P.icon('chevron') + '</button></td>' +
      '</tr>').join('') +
      '</tbody></table></div></section>';
  }

  // Work queue: one list at a time, switched by pill tabs (same tabs as the record pages)
  function workBoard() {
    const cols = workQueue();
    const keys = cols.map((c, i) => 'q' + i);
    let active = P.tab('dashboard.wq', keys[0]);
    if (keys.indexOf(active) < 0) active = keys[0];
    const c = cols[keys.indexOf(active)];
    return '<section class="dash-sec">' +
      head('Work queue', 'Items that need action across teams', ui.btn('Open support', { size: 'sm', icon: 'support', data: { go: 'support' } })) +
      '<div class="card wq-tabbed">' +
        '<div class="rd-tabs" role="tablist">' + cols.map((col, i) =>
          '<button type="button" role="tab" aria-selected="' + (keys[i] === active) + '" class="' + (keys[i] === active ? 'on' : '') + '" data-tab="' + keys[i] + '" data-tabkey="dashboard.wq">' +
            col.label + ' <span class="rd-count">' + col.items.length + '</span></button>').join('') +
        '</div>' +
        (c.items.length
          ? '<div class="wq-list">' + c.items.map(it =>
            '<button type="button" class="wq-card" data-go="' + it.go + '" data-id="' + ui.esc(it.id) + '">' +
              '<span class="wq-ref">' + ui.esc(it.ref) + '</span><b>' + ui.esc(it.title) + '</b>' +
              '<small>' + ui.esc(it.desc) + '</small>' +
              '<span class="wq-tag">' + priorityBadge(it.priority) + '</span>' +
              '<span class="wq-foot">' + P.icon('clock') + dueLabel(it.due) + '</span>' +
            '</button>').join('') + '</div>'
          : '<div class="wq-empty">Nothing waiting</div>') +
        '<div class="wq-more"><button type="button" class="btn quiet sm" data-go="' + c.go + '">View all ' + P.icon('chevron') + '</button></div>' +
      '</div></section>';
  }

  function calendar() {
    const ev = events();
    const y = view.calY, m = view.calM;
    const first = new Date(Date.UTC(y, m, 1));
    const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const lead = first.getUTCDay();
    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<span class="cal-d out"></span>';
    for (let d = 1; d <= days; d++) {
      const key = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      const list = ev[key] || [];
      const kinds = Array.from(new Set(list.map(e => e.kind))).slice(0, 3);
      cells += '<button type="button" class="cal-d' + (key === TODAY ? ' today' : '') + (list.length ? ' has' : '') + '" data-act="dash.day" data-date="' + key + '" title="' + list.length + ' event' + (list.length === 1 ? '' : 's') + '">' +
        '<span>' + d + '</span><i class="cal-dots">' + kinds.map(k => '<em class="' + k + '"></em>').join('') + '</i></button>';
    }
    const monthKey = y + '-' + String(m + 1).padStart(2, '0');
    const upcoming = Object.keys(ev).filter(k => k >= TODAY).sort().slice(0, 3);
    const daysTo = k => Math.round((Date.parse(k) - Date.parse(TODAY)) / 86400000);
    const whenLbl = k => { const n = daysTo(k); return n <= 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'In ' + n + ' days'; };
    return '<section class="dash-sec">' +
      '<div class="card cal-card">' +
        /* Header inside the calendar card: icon tile, title, subtitle, Add reminder */
        '<div class="cal-head"><span class="cal-hic">' + P.icon('calendar') + '</span>' +
          '<div class="cal-htxt"><h3>Calendar</h3><small>Premium due dates, renewals and claim deadlines</small></div>' +
          ui.btn('Add reminder', { variant: 'ghost', size: 'sm', icon: 'plus', data: { act: 'dash.reminder' } }) + '</div>' +
        '<div class="cal-top"><button type="button" class="icon-btn sm" data-act="dash.calPrev" aria-label="Previous month"><span class="flip-x">' + P.icon('chevron') + '</span></button>' +
          '<b>' + MONTHS[m] + ' ' + y + '</b>' +
          '<button type="button" class="icon-btn sm" data-act="dash.calNext" aria-label="Next month">' + P.icon('chevron') + '</button></div>' +
        '<div class="cal-grid">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(w => '<span class="cal-w">' + w + '</span>').join('') + cells + '</div>' +
        '<div class="cal-legend"><span><em class="premium"></em>Premium due</span><span><em class="renewal"></em>Renewal</span><span><em class="claim"></em>Claim / grace deadline</span>' +
          '<span class="spacer muted">' + Object.keys(ev).filter(k => k.startsWith(monthKey)).reduce((s, k) => s + ev[k].length, 0) + ' this month</span></div>' +
        '<div class="cal-next">' + upcoming.map(k => '<button type="button" class="cal-ev" data-act="dash.day" data-date="' + k + '">' +
          '<span class="cal-ev-d"><b>' + Number(k.slice(8)) + '</b><small>' + MONTHS[Number(k.slice(5, 7)) - 1].slice(0, 3) + '</small></span>' +
          '<span class="cal-ev-t"><b>' + ui.esc(ev[k][0].label) + '</b>' + (ev[k].length > 1 ? '<small>+' + (ev[k].length - 1) + ' more on this day</small>' : '') + '</span>' +
          '<span class="cal-ev-when">' + whenLbl(k) + '</span></button>').join('') + '</div>' +
      '</div></section>';
  }

  function spotlight() {
    const list = D.partners.filter(p => p.status === 'Active');
    const p = list[view.spot % list.length];
    const pct = partnerPct(p);
    const pending = Math.max(0, p.invited - p.enrolled);
    const people = D.members.filter(m => m.partnerId === p.id).slice(0, 3).map(m => m.name);
    while (people.length < 3) people.push([p.contact.name, p.owner.split('·').pop().trim(), 'Partner desk'][people.length]);
    return '<section class="dash-sec">' +
      head('Partner spotlight', (view.spot % list.length + 1) + ' of ' + list.length + ' active partners', ui.btn('Filter', { variant: 'ghost', size: 'sm', icon: 'filter', data: { act: 'dash.spotFilter' } })) +
      '<div class="card spot-card spot-accent">' +
        '<div class="spot-top"><div><h3>' + ui.esc(p.short) + '</h3><small>' + ui.esc(p.type + ' · ' + p.sector + ' · ' + p.region) + '</small></div>' + ui.statusBadge(p.status) + '</div>' +
        '<div class="spot-prog"><div class="row"><span>Enrollment</span><b class="spacer">' + pct + '%</b></div>' + ui.progress(pct) + '</div>' +
        '<div class="spot-stats">' +
          '<div><b>' + fmt.num(p.invited) + '</b><small>Invited</small></div>' +
          '<div><b>' + fmt.num(p.enrolled) + '</b><small>Enrolled</small></div>' +
          '<div><b>' + fmt.num(pending) + '</b><small>Pending</small></div>' +
        '</div>' +
        '<div class="spot-foot"><span class="dash-date">' + P.icon('calendar') + fmt.date(p.renewalDue) + '</span>' + priorityBadge(partnerPriority(p)) +
          '<span class="av-stack spacer">' + people.map((n, i) => ui.av(n, { cls: ['', 'green', 'blue'][i] })).join('') + '</span></div>' +
        ui.btn('View details →', { block: true, data: { go: 'partners', id: p.id } }) +
      '</div></section>';
  }

  /* Date range menu (the "Today" pill): sets the period of the stat lines and the calendar month */
  const DATE_RANGES = {
    today:     { label: 'Today',       hint: '04 Dec 2026',          sub: 'today',       period: 'daily',   y: 2026, m: 11 },
    yesterday: { label: 'Yesterday',   hint: '03 Dec 2026',          sub: 'yesterday',   period: 'daily',   y: 2026, m: 11 },
    last7:     { label: 'Last 7 days', hint: '28 Nov – 04 Dec 2026', sub: 'last 7 days', period: 'weekly',  y: 2026, m: 11 },
    month:     { label: 'This month',  hint: 'December 2026',        sub: 'this month',  period: 'monthly', y: 2026, m: 11 },
    lastMonth: { label: 'Last month',  hint: 'November 2026',        sub: 'last month',  period: 'monthly', y: 2026, m: 10 }
  };

  /* ---------- render ---------------------------------------------------- */
  function render() {
    const p = portfolio();
    const range = P.tab('dashboard.range', 'today');
    const period = DATE_RANGES[range].period;   // one date control: the range sets the period
    const first = String(P.state.user.name || '').split(' ')[0] || 'there';

    return '<div class="dash-wrap">' +
      '<div class="page-head dash-top">' +
        '<div><h1>Welcome back, ' + ui.esc(first) + ' 👋</h1><p class="dash-sub">Here\'s a quick overview of Income Protection · ' + DATE_RANGES[range].sub + '.</p></div>' +
        '<div class="page-actions">' +
          '<div class="dash-date">' +
            '<button type="button" class="dash-datepill" data-act="dash.dateMenu" aria-haspopup="listbox" aria-expanded="' + !!view.dateOpen + '">' + P.icon('calendar') + '<span>' + DATE_RANGES[range].label + '</span>' + P.icon('chevronDown') + '</button>' +
            (view.dateOpen ? '<div class="dash-datemenu" role="listbox">' + Object.keys(DATE_RANGES).map(k =>
              '<button type="button" role="option" aria-selected="' + (k === range) + '" class="' + (k === range ? 'on' : '') + '" data-act="dash.range" data-range="' + k + '">' +
                '<span>' + DATE_RANGES[k].label + '</span><small>' + DATE_RANGES[k].hint + '</small></button>').join('') + '</div>' : '') +
          '</div>' +
          ui.btn('Export pack', { variant: 'ghost', icon: 'download', data: { act: 'export.csv', entity: 'partners' } }) +
          ui.btn('Invite members', { icon: 'plus', data: { act: 'members.invite' } }) +
        '</div>' +
      '</div>' +
      '<div class="dash-grid">' +
        '<div class="dash-col">' + kpiRow(p, period) + partnersCard() + workBoard() + '</div>' +
        '<div class="dash-col">' + calendar() + spotlight() + '</div>' +
      '</div></div>';
  }

  /* ---------- actions --------------------------------------------------- */
  P.action('dash.calPrev', function () { view.calM--; if (view.calM < 0) { view.calM = 11; view.calY--; } P.render(); });
  P.action('dash.calNext', function () { view.calM++; if (view.calM > 11) { view.calM = 0; view.calY++; } P.render(); });
  P.action('dash.dateMenu', function () { view.dateOpen = !view.dateOpen; P.render(); });
  P.action('dash.range', function (d) {
    const r = DATE_RANGES[d.range]; if (!r) return;
    view.dateOpen = false;
    view.calY = r.y; view.calM = r.m;
    P._tabs = P._tabs || {}; P._tabs['dashboard.range'] = d.range; P._tabs['dashboard.period'] = r.period;
    P.render();
  });
  // Close the date menu when clicking anywhere else
  document.addEventListener('click', function (e) {
    if (view.dateOpen && !e.target.closest('.dash-date')) { view.dateOpen = false; P.render(); }
  });
  P.action('dash.day', function (d) {
    const list = events()[d.date] || [];
    if (!list.length) { P.toast(fmt.date(d.date) + ' · no events'); return; }
    P.toast(fmt.date(d.date) + ' · ' + list.slice(0, 3).map(e => e.label).join(' · ') + (list.length > 3 ? ' · +' + (list.length - 3) + ' more' : ''));
  });
  P.action('dash.reminder', function () { P.toast('Reminder added for ' + fmt.date(TODAY) + ' · premium follow-ups'); });
  P.action('dash.spotFilter', function () {
    view.spot++;
    P.render();
    const list = D.partners.filter(p => p.status === 'Active');
    P.toast('Spotlight · ' + list[view.spot % list.length].short);
  });

  P.views.dashboard = { title: 'Dashboard', group: 'Overview', render };
})();
