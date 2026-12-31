/* The 12 reports of the URS. Each returns columns and rows; the same table is shown and exported. */
(function () {
  'use strict';
  const P = window.Portal, U = window.Uni, ui = P.ui, fmt = P.fmt, D = P.data, esc = ui.esc, sum = U.sum, m = fmt.money;
  const amt = p => p.amount, good = l => l.filter(p => p.status === 'Successful');
  const group = (list, key) => list.reduce((g, x) => { const k = key(x); (g[k] = g[k] || []).push(x); return g; }, {});
  const totals = (rows, idx, label) => rows.length ? rows.concat([rows[0].map((c, i) => i === 0 ? '<b>' + label + '</b>' : idx.includes(i) ? '<b>' + (Number.isInteger(rows[0][i]) ? sum(rows, r => r[i]) : m(sum(rows, r => Number(String(r[i]).replace(/,/g, ''))))) + '</b>' : '')]) : rows;
  const owedBy = (f, name) => ({ cols: [name, '>Students', '>Fees', '>Collected', '>Still owed'], rows: totals(Object.entries(group(U.students(), f)).map(([k, l]) => { const o = l.flatMap(U.obs); return [esc(k), l.length, m(sum(o, x => x.amount)), m(sum(o, U.paid)), m(sum(o, U.balance))]; }), [1, 2, 3, 4], 'Total') });

  const R = {
    daily: ['Daily collection', 'calendar', () => ({ cols: ['Date', 'Channel', 'Category', '>Payments', '>Collected'], rows: totals(Object.entries(group(good(U.payments()), p => p.confirmedAt.slice(0, 10) + '|' + p.channelId + '|' + p.categoryId)).sort((a, b) => a[0] < b[0] ? 1 : -1).map(([k, l]) => { const [d, c, g] = k.split('|'); return [fmt.date(d), esc(U.channel(c).name), esc(U.category(g).name), l.length, m(sum(l, amt))]; }), [3, 4], 'Total') })],
    student: ['Paid and not paid', 'users', () => ({ cols: ['Student ID', 'Student', 'Department', 'Semester', 'Payment'], rows: U.students().map(s => [s.id, esc(s.name), esc(s.dept), D.periods[0].name, U.owed(s) ? 'Not paid' : 'Paid']) })],
    dept: ['By department', 'building', () => owedBy(s => s.dept, 'Department')],
    category: ['By category', 'layers', () => { const g = group(good(U.payments()), p => p.categoryId); return { cols: ['Category', 'Account', '>Payments', '>Collected'], rows: totals(D.categories.map(c => [esc(c.name), esc(U.account(c.accountId).name), (g[c.id] || []).length, m(sum(g[c.id] || [], amt))]), [2, 3], 'Total') }; }],
    channel: ['By channel', 'globe', () => { const g = group(good(U.payments()), p => p.channelId); return { cols: ['Channel', 'Confirmed by', '>Payments', '>Collected'], rows: totals(D.channels.map(c => [esc(c.name), c.confirm, (g[c.id] || []).length, m(sum(g[c.id] || [], amt))]), [2, 3], 'Total') }; }],
    account: ['Student accounts', 'wallet', () => ({ cols: ['Student ID', 'Student', '>Fees', '>Paid', '>Owes'], rows: totals(U.students().map(s => { const o = U.obs(s); return [s.id, esc(s.name), m(sum(o, x => x.amount)), m(sum(o, U.paid)), m(U.owed(s))]; }), [2, 3, 4], 'Total') })],
    owing: ['Outstanding payments', 'clock', () => ({ cols: ['Student ID', 'Student', 'Fee', 'Due', 'Status', '>Owes'], rows: totals(U.obligations().filter(U.balance).map(o => [o.studentId, esc(U.student(o.studentId).name), esc(o.name), fmt.date(o.due), U.obStatus(o), m(U.balance(o))]), [5], 'Total') })],
    status: ['By status', 'info', () => { const g = group(U.payments(), p => p.status); return { cols: ['Status', '>Payments', '>Amount'], rows: totals(['Initiated', 'Pending', 'Successful', 'Failed', 'Under review', 'Unmatched', 'Reversed', 'Refunded'].map(s => [s, (g[s] || []).length, m(sum(g[s] || [], amt))]), [1, 2], 'Total') }; }],
    recon: ['Reconciliation', 'swap', () => ({ cols: ['Payment', 'Channel', 'Reference', 'Result', '>Our record', '>Difference'], rows: U.payments().filter(p => p.recon).sort((a, b) => (['Missing', 'Variance'].includes(b.recon) ? 1 : 0) - (['Missing', 'Variance'].includes(a.recon) ? 1 : 0)).map(p => [p.id, esc(U.channel(p.channelId).name), esc(p.providerRef), { Missing: 'Not in provider file', Variance: 'Amount differs', 'Not run': 'Not checked' }[p.recon] || p.recon, m(p.amount), m(p.recon === 'Missing' ? p.amount : p.recon === 'Variance' ? p.amount - p.providerAmount : 0)]) })],
    settle: ['Settlements', 'building', () => ({ cols: ['Batch', 'Account', 'Channel', 'Status', 'Reference', '>Collected', '>Charges', '>To account'], rows: totals(D.settlements.filter(s => U.role() !== 'CEP/CPE' || s.accountId === 'ACC-CEP').map(s => [s.id, esc(U.account(s.accountId).name), esc(U.channel(s.channelId).name), s.status, esc(s.ref || '—'), m(s.gross), m(s.charges), m(s.gross - s.charges)]), [5, 6, 7], 'Total') }), ['Finance', 'Management', 'CEP/CPE']],
    period: ['By program and year', 'book', () => owedBy(s => s.program + ' · Year ' + s.year, D.periods[0].name)],
    config: ['Setup changes', 'settings', () => ({ cols: ['When', 'Who', 'What', 'Record', 'Before', 'After'], rows: D.audit.filter(a => ['fee', 'category', 'channel', 'account', 'user', 'setting', 'period', 'course'].includes(a.entity) && a.action !== 'Signed in').map(a => [fmt.dateTime(a.at), esc(a.actor), esc(a.action), esc(a.entityId), esc(a.before), esc(a.after)]) }), ['Finance', 'Management']]
  };
  const open = k => R[k] && (!R[k][3] || R[k][3].includes(U.role()));

  P.views.reports = {
    title: 'Reports',
    render(ctx) {
      const keys = Object.keys(R).filter(open);
      if (!ctx.id || !open(ctx.id)) return U.head('Reports') + '<div class="u-reports">' + keys.map(k => '<button type="button" class="card u-report" data-go="reports" data-id="' + k + '"><span class="li-ic">' + P.icon(R[k][1]) + '</span><b>' + R[k][0] + '</b>' + P.icon('chevron') + '</button>').join('') + '</div>';
      const t = R[ctx.id][2](), f = P.filters('rep.' + ctx.id), last = t.rows.length && /^<b>Total/.test(t.rows[t.rows.length - 1][0]) ? t.rows.pop() : null, per = 15, page = Math.min(f.page || 1, Math.max(1, Math.ceil(t.rows.length / per)));
      const rows = t.rows.slice((page - 1) * per, page * per).concat(last ? [last] : []);
      return U.head(R[ctx.id][0], U.back('reports', 'Reports') + U.act('Export', 'report.csv', { icon: 'download', size: 'sm', data: { id: ctx.id } })) + '<section class="card"><div class="card-body tight">' + U.table(t.cols, rows.map(r => ({ cells: r })), 'No records') + ui.pager({ total: t.rows.length, page, per, key: 'rep.' + ctx.id }) + '</div></section>';
    }
  };
  P.action('report.csv', d => { const t = R[d.id][2](); U.csv(R[d.id][0].toLowerCase().replace(/\s+/g, '-'), t.cols, t.rows); });
})();
