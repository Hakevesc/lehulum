/* The 12 reports of the URS. Each returns columns and rows for the chosen dates; the same rows are shown and exported. */
(function () {
  'use strict';
  const P = window.Portal, U = window.Uni, ui = P.ui, fmt = P.fmt, D = P.data, esc = ui.esc, sum = U.sum, m = fmt.money;
  const amt = p => p.amount, on = p => p.confirmedAt || p.at, good = l => l.filter(p => p.status === 'Successful');
  const group = (list, key) => list.reduce((g, x) => { const k = key(x); (g[k] = g[k] || []).push(x); return g; }, {});
  const plain = h => { const d = document.createElement('textarea'); d.innerHTML = String(h); return d.value; };
  const studs = dt => U.students().filter(s => s.added <= dt.to);
  const owedBy = (f, name) => dt => ({ cols: [name, '>Students', '>Fees', '>Collected', '>Still owed'], add: [1, 2, 3, 4], rows: Object.entries(group(studs(dt), f)).map(([k, l]) => { const o = l.flatMap(U.obs); return [esc(k), l.length, m(sum(o, x => x.amount)), m(sum(o, x => U.paidBy(x, dt.to))), m(sum(o, x => U.leftBy(x, dt.to)))]; }) });
  const paid = dt => good(U.payments()).filter(p => dt.has(p.confirmedAt));
  const oldStatus = (o, dt) => dt.to === D.TODAY ? U.obStatus(o) : o.due && o.due < dt.to ? 'Overdue' : U.paidBy(o, dt.to) ? 'Partly paid' : 'Unpaid';
  const SETUP = ['fee', 'category', 'channel', 'account', 'user', 'setting', 'period', 'course'];
  const batches = () => D.settlements.filter(s => U.role() !== 'CEP/CPE' || s.accountId === 'ACC-CEP');

  /* name, icon, rows(dates), and: asof = balances on one day, pick = columns to filter by, dots = days with records, only = roles */
  const R = {
    daily: { name: 'Daily collection', icon: 'calendar', pick: ['Channel', 'Category'], rows: dt => ({ cols: ['Date', 'Channel', 'Category', '>Payments', '>Collected'], add: [3, 4], rows: Object.entries(group(paid(dt), p => p.confirmedAt.slice(0, 10) + '|' + p.channelId + '|' + p.categoryId)).sort((a, b) => a[0] < b[0] ? 1 : -1).map(([k, l]) => { const [d, c, g] = k.split('|'); return [fmt.date(d), esc(U.channel(c).name), esc(U.category(g).name), l.length, m(sum(l, amt))]; }) }) },
    student: { name: 'Paid and not paid', icon: 'users', asof: true, pick: ['Department', 'Payment'], rows: dt => ({ cols: ['Student ID', 'Student', 'Department', 'Semester', 'Payment'], rows: studs(dt).map(s => [s.id, esc(s.name), esc(s.dept), D.periods[0].name, U.owedBy(s, dt.to) ? 'Not paid' : 'Paid']) }) },
    dept: { name: 'By department', icon: 'building', asof: true, rows: owedBy(s => s.dept, 'Department') },
    category: { name: 'By category', icon: 'layers', pick: ['Account'], rows: dt => { const g = group(paid(dt), p => p.categoryId); return { cols: ['Category', 'Account', '>Payments', '>Collected'], add: [2, 3], rows: D.categories.map(c => [esc(c.name), esc(U.account(c.accountId).name), (g[c.id] || []).length, m(sum(g[c.id] || [], amt))]) }; } },
    channel: { name: 'By channel', icon: 'globe', pick: ['Confirmed by'], rows: dt => { const g = group(paid(dt), p => p.channelId); return { cols: ['Channel', 'Confirmed by', '>Payments', '>Collected'], add: [2, 3], rows: D.channels.map(c => [esc(c.name), c.confirm, (g[c.id] || []).length, m(sum(g[c.id] || [], amt))]) }; } },
    account: { name: 'Student accounts', icon: 'wallet', asof: true, pick: ['Department'], rows: dt => ({ cols: ['Student ID', 'Student', 'Department', '>Fees', '>Paid', '>Owes'], add: [3, 4, 5], rows: studs(dt).map(s => { const o = U.obs(s); return [s.id, esc(s.name), esc(s.dept), m(sum(o, x => x.amount)), m(sum(o, x => U.paidBy(x, dt.to))), m(U.owedBy(s, dt.to))]; }) }) },
    owing: { name: 'Outstanding payments', icon: 'clock', asof: true, pick: ['Fee', 'Status'], rows: dt => ({ cols: ['Student ID', 'Student', 'Fee', 'Due', 'Status', '>Owes'], add: [5], rows: U.obligations().filter(o => U.leftBy(o, dt.to)).map(o => [o.studentId, esc(U.student(o.studentId).name), esc(o.name), fmt.date(o.due), oldStatus(o, dt), m(U.leftBy(o, dt.to))]) }) },
    status: { name: 'By status', icon: 'info', dots: () => U.payments().map(on), rows: dt => { const g = group(U.payments().filter(p => dt.has(on(p))), p => p.status); return { cols: ['Status', '>Payments', '>Amount'], add: [1, 2], rows: ['Initiated', 'Pending', 'Successful', 'Failed', 'Under review', 'Unmatched', 'Reversed', 'Refunded'].map(s => [s, (g[s] || []).length, m(sum(g[s] || [], amt))]) }; } },
    recon: { name: 'Reconciliation', icon: 'swap', pick: ['Channel', 'Result'], rows: dt => ({ cols: ['Payment', 'Date', 'Channel', 'Reference', 'Result', '>Our record', '>Difference'], rows: U.payments().filter(p => p.recon && dt.has(on(p))).sort((a, b) => (['Missing', 'Variance'].includes(b.recon) ? 1 : 0) - (['Missing', 'Variance'].includes(a.recon) ? 1 : 0)).map(p => [p.id, fmt.date(on(p)), esc(U.channel(p.channelId).name), esc(p.providerRef), { Missing: 'Not in provider file', Variance: 'Amount differs', 'Not run': 'Not checked' }[p.recon] || p.recon, m(p.amount), m(p.recon === 'Missing' ? p.amount : p.recon === 'Variance' ? p.amount - p.providerAmount : 0)]) }) },
    settle: { name: 'Settlements', icon: 'building', only: ['Finance', 'Management', 'CEP/CPE'], pick: ['Account', 'Channel', 'Status'], dots: () => batches().map(s => s.to), rows: dt => ({ cols: ['Batch', 'Up to', 'Account', 'Channel', 'Status', 'Reference', '>Collected', '>Charges', '>To account'], add: [6, 7, 8], rows: batches().filter(s => dt.has(s.to)).map(s => [s.id, fmt.date(s.to), esc(U.account(s.accountId).name), esc(U.channel(s.channelId).name), s.status, esc(s.ref || '—'), m(s.gross), m(s.charges), m(s.gross - s.charges)]) }) },
    period: { name: 'By program and year', icon: 'book', asof: true, rows: owedBy(s => s.program + ' · Year ' + s.year, D.periods[0].name) },
    config: { name: 'Setup changes', icon: 'settings', only: ['Finance', 'Management'], pick: ['Who'], dots: () => setup().map(a => a.at), rows: dt => ({ cols: ['When', 'Who', 'What', 'Record', 'Before', 'After'], rows: setup().filter(a => dt.has(a.at)).map(a => [fmt.dateTime(a.at), esc(a.actor), esc(a.action), esc(a.entityId), esc(a.before), esc(a.after)]) }) }
  };
  const setup = () => D.audit.filter(a => SETUP.includes(a.entity) && a.action !== 'Signed in');
  const open = k => R[k] && (!R[k].only || R[k].only.includes(U.role()));

  /* Dates, then search and column filters, then the total of what is left */
  function build(k) {
    const r = R[k], dt = U.dates('rep.' + k, r.asof ? 'asof' : ''), f = P.filters('rep.' + k), t = r.rows(dt), at = c => t.cols.indexOf(c);
    const selects = (r.pick || []).map(c => ({ c, i: at(c), values: Array.from(new Set(t.rows.map(x => plain(x[at(c)])))).sort() }));
    selects.forEach(s => { if (f[s.c] && !s.values.includes(f[s.c])) s.values.push(f[s.c]); });
    const rows = t.rows.filter(x => selects.every(s => !f[s.c] || plain(x[s.i]) === f[s.c]) && U.has(f.q, ...x.map(plain)));
    const total = rows.length && t.add ? t.cols.map((c, i) => i === 0 ? '<b>Total</b>' : t.add.includes(i) ? '<b>' + (Number.isInteger(rows[0][i]) ? sum(rows, x => x[i]) : m(sum(rows, x => Number(String(x[i]).replace(/,/g, ''))))) + '</b>' : '') : null;
    return { r, dt, f, cols: t.cols, rows, total, selects };
  }

  P.views.reports = {
    title: 'Reports',
    render(ctx) {
      if (!ctx.id || !open(ctx.id)) return U.head('Reports') + '<div class="u-reports">' + Object.keys(R).filter(open).map(k => '<button type="button" class="card u-report" data-go="reports" data-id="' + k + '"><span class="li-ic">' + P.icon(R[k].icon) + '</span><b>' + R[k].name + '</b>' + P.icon('chevron') + '</button>').join('') + '</div>';
      const b = build(ctx.id), key = 'rep.' + ctx.id, per = 15, page = Math.min(b.f.page || 1, Math.max(1, Math.ceil(b.rows.length / per)));
      const rows = b.rows.slice((page - 1) * per, page * per).concat(b.total ? [b.total] : []);
      return U.head(b.r.name, U.back('reports', 'Reports') + b.dt.html(b.r.dots ? b.r.dots() : good(U.payments()).map(p => p.confirmedAt)) + U.act('Export', 'report.csv', { icon: 'download', data: { id: ctx.id } })) +
        '<section class="card u-list"><div class="u-bar">' + ui.filters({ key, search: { value: b.f.q, placeholder: 'Search this report' }, selects: b.selects.map(s => ({ key: s.c, value: b.f[s.c] || '', options: [{ value: '', label: s.c + ': all' }].concat(s.values) })) }) + '</div>' +
        '<div class="card-body tight">' + U.table(b.cols, rows.map(r => ({ cells: r })), 'No records') + ui.pager({ total: b.rows.length, page, per, key }) + '</div></section>';
    }
  };
  P.action('report.csv', function (d) {
    const b = build(d.id), dates = !b.dt.to ? '' : b.r.asof || b.dt.from === b.dt.to ? '-' + b.dt.to : '-' + b.dt.from + '-to-' + b.dt.to;
    U.csv(b.r.name.toLowerCase().replace(/\s+/g, '-') + dates, b.cols, b.rows.concat(b.total ? [b.total] : []));
  });
})();
