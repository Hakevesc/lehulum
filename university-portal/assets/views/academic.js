/* Clearance checks and fee adjustments (add/drop, withdrawal, NG). */
(function () {
  'use strict';
  const P = window.Portal, U = window.Uni, ui = P.ui, fmt = P.fmt, D = P.data, esc = ui.esc;

  P.views.clearance = {
    title: 'Clearance',
    render() {
      const f = P.filters('clear'), all = U.students(), yes = all.filter(U.cleared).length;
      const list = all.filter(s => (!f.state || (U.cleared(s) ? 'Cleared' : 'Not cleared') === f.state) && (!f.dept || s.dept === f.dept) && U.has(f.q, s.id, s.name));
      return U.head('Clearance', U.act('Export', 'clear.csv', { variant: 'ghost', icon: 'download' })) +
        '<div class="card u-clearbar"><div><b>' + yes + '</b> cleared</div>' + ui.progress(all.length ? yes / all.length * 100 : 0) + '<div><b>' + (all.length - yes) + '</b> not cleared</div></div>' +
        U.listCard({ key: 'clear', search: 'Student name or ID', selects: [['state', 'All students', ['Cleared', 'Not cleared']]].concat(U.role() === 'Department' ? [] : [['dept', 'All departments', D.departments]]), cols: ['Student', 'Department', 'Year', 'Waiting for confirmation', '>Must pay', 'Registration'],
          rows: list.map(s => { const it = U.clearItems(s), w = it.filter(o => U.balance(o) && U.waiting(o)).length; return { act: 'clear.view', id: s.id, cells: [U.who(s.id), esc(s.dept), s.year, w ? ui.badge(w + ' payment' + (w > 1 ? 's' : ''), 'warn') : '—', '<b>' + fmt.etb(U.sum(it, U.balance)) + '</b>', ui.statusBadge(U.cleared(s) ? 'Cleared' : 'Not cleared')] }; }) });
    }
  };
  P.action('clear.view', function (d) {
    const s = U.student(d.id), ok = U.cleared(s);
    P.drawer({ title: esc(s.name), sub: s.id, body: '<div class="stack"><div class="u-result small ' + (ok ? 'ok' : 'bad') + '"><span>' + P.icon(ok ? 'checkCircle' : 'lock') + '</span><h2>' + (ok ? 'Can register' : 'Cannot register yet') + '</h2></div>' +
      '<div class="list">' + U.clearItems(s).map(o => '<div class="list-row"><div class="li-main"><b>' + esc(o.name) + '</b><small>' + fmt.money(U.paid(o)) + ' of ' + fmt.etb(o.amount) + ' paid</small></div>' + ui.statusBadge(U.obStatus(o)) + '</div>').join('') + '</div></div>', footer: ui.btn('Open student', { variant: 'ghost', data: { go: 'students', id: s.id } }) });
  });
  P.action('clear.csv', () => U.csv('clearance', ['Student ID', 'Student', 'Department', 'Must pay', 'Registration'], U.students().map(s => [s.id, esc(s.name), esc(s.dept), U.sum(U.clearItems(s), U.balance), U.cleared(s) ? 'Cleared' : 'Not cleared'])));

  /* ---- Adjustments ---- */
  const approver = () => U.role() === 'Registrar';
  P.views.adjustments = {
    title: 'Fee adjustments',
    render() {
      const f = P.filters('adj'), dt = U.dates('adj'), list = D.adjustments.filter(a => dt.has(a.at) && U.inScope(U.student(a.studentId)) && (!f.status || a.status === f.status) && (!f.type || a.type === f.type) && U.has(f.q, a.studentId, U.student(a.studentId).name, a.item));
      return U.head('Fee adjustments', '<span class="u-note">Add/drop ends ' + fmt.date(D.periods[0].addDropEnd) + '</span>' + dt.html(D.adjustments.map(a => a.at)) + U.act('New adjustment', 'adj.new', { icon: 'plus' })) +
        U.listCard({ key: 'adj', search: 'Student or course', selects: [['type', 'All types', ['Add course', 'Drop course', 'Withdrawal', 'No-grade (NG) fee']], ['status', 'All statuses', ['Waiting', 'Approved', 'Rejected']]], cols: ['Student', 'Type', 'Course or period', 'Asked by', 'Status', '>Change', '>'],
          rows: list.map(a => ({ cells: [U.who(a.studentId), a.type, esc(a.item), esc(a.by) + '<small class="u-sub">' + fmt.dateTime(a.at) + '</small>', ui.statusBadge(a.status), '<b>' + (a.change > 0 ? '+' : '') + fmt.money(a.change) + '</b>', a.status === 'Waiting' && approver() ? '<div class="btn-row u-end">' + U.act('Reject', 'adj.no', { variant: 'ghost', size: 'sm', data: { id: a.id } }) + U.act('Approve', 'adj.ok', { size: 'sm', data: { id: a.id } }) + '</div>' : ''] })) });
    }
  };
  P.action('adj.new', function (d) {
    const studs = U.students().filter(s => s.enrolled === 'Enrolled');
    U.form('New adjustment', '<div class="stack">' + ui.field({ label: 'Student', id: 'aStu', value: d.id, options: studs.map(s => ({ value: s.id, label: s.name + ' · ' + s.id })) }) + ui.field({ label: 'Type', id: 'aType', options: ['Add course', 'Drop course', 'Withdrawal', 'No-grade (NG) fee'] }) + ui.field({ label: 'Course', id: 'aCourse', options: D.courses.map(c => ({ value: c.id, label: c.id + ' · ' + c.name })) }) + ui.field({ label: 'Amount (ETB)', id: 'aAmt', type: 'number', min: 0 }) + '</div>', 'adj.save', 'Send for approval', { onMount(el) {
      const g = i => el.querySelector('#' + i), sync = () => {
        const t = g('aType').value; g('aCourse').closest('.field').hidden = t === 'Withdrawal';
        g('aAmt').value = t === 'Withdrawal' ? '' : t[0] === 'N' ? U.fee('OTH-NG').amount : D.courses.find(c => c.id === g('aCourse').value).fee;
      };
      g('aType').addEventListener('change', sync); g('aCourse').addEventListener('change', sync); sync();
    } });
  });
  P.action('adj.save', function () {
    const type = U.val('aType'), amt = Number(U.val('aAmt')), c = D.courses.find(x => x.id === U.val('aCourse')), minus = type === 'Drop course' || type === 'Withdrawal', s = U.student(U.val('aStu')), item = type === 'Withdrawal' ? 'Semester I' : c.id + ' · ' + c.name;
    if (!(amt > 0)) return U.bad('aAmt', 'Enter an amount');
    if (/course/.test(type) && D.TODAY > D.periods[0].addDropEnd) return U.bad('aType', 'Add/drop is closed');
    if (minus && amt > (target(s) || { amount: 0 }).amount) return U.bad('aAmt', 'More than the student’s fee');
    if (D.adjustments.some(a => a.studentId === s.id && a.type === type && a.item === item && a.status !== 'Rejected')) return P.toast('This was already asked for', 'err');
    const a = { id: 'ADJ-' + (201 + D.adjustments.length), studentId: s.id, type, item, change: minus ? -amt : amt, status: 'Waiting', by: P.state.user.name, at: U.now() };
    D.adjustments.unshift(a); U.log('Asked for fee adjustment', 'adjustment', a.id, '—', fmt.money(a.change)); U.notify('Registrar', a.type + ' needs approval', 'adjustments', 'edit');
    P.closeModal(); P.render(); P.toast('Sent to the Registrar');
  });
  const target = s => U.obs(s).find(o => ['REG-TUI', 'PG-CRS', 'CEP-EXT', 'REM-TUI'].includes(o.feeId));
  P.action('adj.ok', function (d) {
    const a = U.get('adjustments', d.id), s = U.student(a.studentId), o = target(s); if (!o) return P.toast('No tuition fee to change', 'err');
    const before = o.amount; o.amount = Math.max(0, o.amount + a.change); o.adj.push({ id: a.id, label: a.type, amount: o.amount - before });
    a.status = 'Approved'; if (a.type === 'Withdrawal') s.enrolled = 'Withdrawn';
    U.log('Approved fee adjustment', 'adjustment', a.id, fmt.money(before), fmt.money(o.amount)); U.notify(s.id, a.type + ' approved', 'home', 'edit'); P.render();
    const over = U.paid(o) - o.amount; P.toast(over > 0 ? 'Approved. Paid ' + fmt.etb(over) + ' too much.' : 'Approved');
  });
  P.action('adj.no', d => { const a = U.get('adjustments', d.id); a.status = 'Rejected'; U.log('Rejected fee adjustment', 'adjustment', a.id, 'Waiting', 'Rejected'); P.render(); P.toast('Rejected'); });
})();
