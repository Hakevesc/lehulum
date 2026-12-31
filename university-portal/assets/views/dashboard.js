/* One dashboard, shaped by role. */
(function () {
  'use strict';
  const P = window.Portal, U = window.Uni, ui = P.ui, fmt = P.fmt, D = P.data, esc = ui.esc, sum = U.sum;
  const amt = p => p.amount;
  const k = (label, value, icon, tint, go, unit) => ({ label, value, icon, tint, go, unit });
  const money = n => fmt.compact(n);
  const ok = list => list.filter(p => p.status === 'Successful');
  const all = (label, go) => ui.btn(label, { variant: 'quiet', size: 'sm', data: { go } });

  function trend(list) {
    const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(D.TODAY + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - 13 + i); return d.toISOString().slice(0, 10); });
    return ui.card({ title: 'Collected, last 14 days', body: ui.areaChart({ showYAxis: true, height: 230, labels: days.map(d => Number(d.slice(8)) + (d.slice(8) === '01' || d === days[0] ? ' ' + fmt.date(d).slice(3, 6) : '')), values: days.map(d => sum(ok(list).filter(p => p.confirmedAt.slice(0, 10) === d), amt)), ariaLabel: 'Money collected each day' }) });
  }
  function mix(list, title, group, name) {
    const m = {}; ok(list).forEach(p => { m[p[group]] = (m[p[group]] || 0) + p.amount; });
    const seg = Object.keys(m).sort((a, b) => m[b] - m[a]).map((id, i) => ({ label: name(id), value: m[id], color: U.COLORS[i % 7] }));
    return '<section class="card kq-side">' + (seg.length ? ui.kqDonut({ title, sub: '', segments: seg, centerValue: money(sum(seg, x => x.value)), centerLabel: 'ETB' }) : ui.empty('No payments yet')) + '</section>';
  }
  const byChannel = l => mix(l, 'By channel', 'channelId', id => U.channel(id).name);
  const byCategory = l => mix(l, 'By category', 'categoryId', id => U.category(id).name);
  function recent(list) {
    return ui.card({ title: 'Latest payments', actions: all('See all', 'payments'), tight: true, body: U.table(['Student', 'Fee', 'Paid with', 'Status', '>Amount'], list.slice().sort((a, b) => a.at < b.at ? 1 : -1).slice(0, 6).map(p => ({ act: 'pay.view', id: p.id, cells: [U.who(p.studentId, true), esc(p.name), U.chan(p.channelId), ui.statusBadge(p.status), '<b>' + fmt.etb(p.amount) + '</b>'] }))) });
  }
  const todo = rows => ui.card({ title: 'To do', tight: true, body: rows.some(r => r[1]) ? '<div class="list">' + rows.filter(r => r[1]).map(r => '<button class="list-row u-rowbtn" data-go="' + r[2] + '"><span class="li-ic">' + P.icon(r[3]) + '</span><span class="li-main"><b>' + r[0] + '</b></span><span class="u-n">' + r[1] + '</span>' + P.icon('chevron') + '</button>').join('') + '</div>' : ui.empty('All done') });
  function owing(students) {
    const l = students.map(s => [s, U.owed(s)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 6);
    return ui.card({ title: 'Highest balances', actions: all('See all', 'students'), tight: true, body: U.table(['Student', 'Department', '>Owes'], l.map(([s, o]) => ({ go: 'students', id: s.id, cells: [U.who(s.id, true), esc(s.dept), '<b>' + fmt.etb(o) + '</b>'] })), 'Nobody owes') });
  }
  function paidByDept(students) {
    const g = {}; students.forEach(s => { const x = g[s.dept] = g[s.dept] || [0, 0]; x[1]++; if (U.cleared(s)) x[0]++; });
    return '<section class="card kq-side">' + ui.kqBars({ title: 'Cleared by department', sub: '', rows: Object.keys(g).map(d => ({ label: d, value: g[d][0] + ' of ' + g[d][1], pct: g[d][0] / g[d][1] * 100 })) }) + '</section>';
  }
  const grid = (a, b) => '<div class="grid side u-gap"><div class="stack">' + a + '</div><div class="stack">' + b + '</div></div>';

  P.views.dashboard = {
    title: 'Dashboard',
    render() {
      const role = U.role(), pays = U.payments(), studs = U.students(), good = ok(pays), owed = sum(studs, U.owed);
      const n = st => pays.filter(p => st.includes(p.status)).length, clear = studs.filter(U.cleared).length;
      const today = good.filter(p => p.confirmedAt.slice(0, 10) === D.TODAY);
      const collected = k('Collected this semester', money(sum(good, amt)), 'wallet', 'red', 'payments', 'ETB'), due = k('Still owed', money(owed), 'clock', 'amber', 'students', 'ETB');
      const cl = k('Cleared students', clear + ' <small>of ' + studs.length + '</small>', 'shield', 'green', 'clearance');
      let kp, body;
      if (role === 'Finance') {
        kp = [collected, k('Collected today', money(sum(today, amt)), 'trending', 'green', 'payments', 'ETB'), k('Deposits to check', n(['Under review', 'Unmatched']), 'checkCircle', 'amber', 'verify'), k('Waiting to settle', money(sum(D.settlements.filter(s => s.status === 'Waiting'), s => s.gross)), 'building', 'blue', 'settlements', 'ETB')];
        body = grid(trend(pays) + recent(pays), todo([['Deposits to check', n(['Under review', 'Unmatched']), 'verify', 'checkCircle'], ['Reconciliation differences', D.payments.filter(p => ['Missing', 'Variance'].includes(p.recon)).length, 'recon', 'swap'], ['Refunds to approve', D.refunds.filter(r => r.status === 'In approval' && r.stage > 0).length, 'refunds', 'refresh'], ['Fee changes to approve', D.changes.filter(c => c.status === 'Waiting').length, 'fees', 'layers']]) + byChannel(pays));
      } else if (role === 'Registrar') {
        kp = [cl, k('Not cleared', studs.length - clear, 'alert', 'red', 'clearance'), k('Fee adjustments waiting', D.adjustments.filter(a => a.status === 'Waiting').length, 'edit', 'amber', 'adjustments'), k('Not activated', studs.filter(s => s.account === 'Not activated').length, 'users', 'blue', 'students')];
        body = grid(owing(studs), paidByDept(studs));
      } else if (role === 'ICT Admin') {
        kp = [k('Students', studs.length, 'users', 'red', 'students'), k('Not activated', studs.filter(s => s.account === 'Not activated').length, 'lock', 'amber', 'students'), k('Active staff', D.users.filter(u => u.status === 'Active').length, 'shield', 'green', 'users'), k('Channels on', D.channels.filter(c => c.on).length + ' <small>of ' + D.channels.length + '</small>', 'globe', 'blue', 'channels')];
        body = grid(ui.card({ title: 'Latest activity', actions: all('See all', 'audit'), tight: true, body: U.table(['Who', 'What', 'When'], D.audit.slice(0, 7).map(a => ({ cells: ['<b>' + esc(a.actor) + '</b><small class="u-sub">' + esc(a.role) + '</small>', esc(a.action) + '<small class="u-sub">' + esc(a.entityId) + '</small>', fmt.dateTime(a.at)] }))) }),
          ui.card({ title: 'Channel connections', actions: all('Manage', 'channels'), tight: true, body: '<div class="list">' + D.channels.map(c => '<div class="list-row">' + U.chan(c.id) + '<span class="spacer"></span>' + ui.statusBadge(c.link) + '</div>').join('') + '</div>' }));
      } else if (role === 'Management') {
        kp = [Object.assign(collected, { go: 'reports' }), Object.assign(due, { go: 'reports' }), Object.assign(cl, { go: null }), k('Settled to accounts', money(sum(D.settlements.filter(s => s.status === 'Settled'), s => s.gross - s.charges)), 'building', 'blue', 'settlements', 'ETB')];
        body = grid(trend(pays) + byCategory(pays), byChannel(pays) + paidByDept(studs));
      } else {
        kp = [collected, due, cl, k('Waiting for confirmation', n(['Pending', 'Under review']), 'clock', 'blue', 'payments')];
        let extra = byChannel(pays);
        if (role === 'Postgraduate') {
          const th = D.obligations.filter(o => o.feeId === 'PG-THS');
          extra = ui.card({ title: 'Thesis fees', tight: true, body: th.map(o => '<div class="u-part"><div><b>' + esc(U.student(o.studentId).name) + '</b><small>' + fmt.money(U.paid(o)) + ' of ' + fmt.etb(o.amount) + '</small></div>' + ui.progRow(U.paid(o) / o.amount * 100) + '</div>').join('') || ui.empty('No thesis fees') }) + extra;
        }
        if (role === 'Department') extra = todo([['Refunds to approve', D.refunds.filter(U.canRefund).length, 'refunds', 'refresh'], ['Fee adjustments waiting', D.adjustments.filter(a => a.status === 'Waiting' && U.inScope(U.student(a.studentId))).length, 'adjustments', 'edit']]) + extra;
        if (role === 'CEP/CPE') extra += byCategory(pays);
        body = grid(trend(pays) + recent(pays), extra + owing(studs));
      }
      return U.head(role === 'Department' ? esc(P.state.user.scope) : 'Dashboard', '<span class="dash-date">' + P.icon('calendar') + D.periods[0].name + '</span>') + U.kpis(kp) + body;
    }
  };
})();
