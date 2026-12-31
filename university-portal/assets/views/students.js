/* Student register: list, record, add, edit, import, access. */
(function () {
  'use strict';
  const P = window.Portal, U = window.Uni, ui = P.ui, fmt = P.fmt, D = P.data, esc = ui.esc;
  const canEdit = () => ['ICT Admin', 'Registrar'].includes(U.role());
  /* Every office with a student list can add students, inside its own type or department */
  const canAdd = () => canEdit() || ['Finance', 'Department', 'Postgraduate', 'CEP/CPE'].includes(U.role());
  const TYPES = ['Regular', 'Postgraduate', 'CEP/CPE', 'Remedial'];
  /* New students get the compulsory fees of their type, at today's price */
  function bill(s) {
    D.fees.filter(f => f.on && !f.request && f.parts === 1 && U.category(f.categoryId).types.length === 1 && U.category(f.categoryId).types[0] === s.type).forEach(f =>
      D.obligations.push({ id: 'OB-' + (1001 + D.obligations.length), ref: 'DDU-' + (260001 + D.obligations.length), studentId: s.id, feeId: f.id, categoryId: f.categoryId, name: f.name, periodId: 'P1', amount: f.amount, due: f.due, adj: [] }));
  }
  const payState = s => { const o = U.owed(s); return !o ? 'Paid' : U.obs(s).some(x => U.obStatus(x) === 'Overdue') ? 'Overdue' : 'Unpaid'; };

  P.views.students = {
    title: 'Students',
    render(ctx) {
      if (ctx.id) return record(U.student(ctx.id));
      const f = P.filters('students'), role = U.role();
      const list = U.students().filter(s => (!f.dept || s.dept === f.dept) && (!f.type || s.type === f.type) && (!f.pay || payState(s) === f.pay) && (!f.account || s.account === f.account) && U.has(f.q, s.id, s.name, s.phone));
      const sel = [];
      if (role !== 'Department') sel.push(['dept', 'All departments', D.departments]);
      if (!['Postgraduate', 'CEP/CPE'].includes(role)) sel.push(['type', 'All types', TYPES]);
      sel.push(['pay', 'Any payment', ['Paid', 'Unpaid', 'Overdue']], ['account', 'Any account', ['Active', 'Not activated', 'Deactivated']]);
      return U.head('Students', (canEdit() ? U.act('Import', 'stu.import', { variant: 'ghost', icon: 'upload' }) : '') + (canAdd() ? U.act('Add student', 'stu.new', { icon: 'plus' }) : '')) +
        U.listCard({ key: 'students', search: 'Name, ID or phone', selects: sel, cols: ['Student', 'Department', 'Type', 'Year', 'Account', 'Payment', '>Owes'],
          rows: list.map(s => ({ go: 'students', id: s.id, cells: [U.who(s.id), esc(s.dept), s.type, s.year, ui.statusBadge(s.account), ui.statusBadge(payState(s)), '<b>' + fmt.etb(U.owed(s)) + '</b>'] })) });
    }
  };

  function record(s) {
    if (!s || !U.inScope(s)) return U.head('Student not found', U.back('students', 'Students'));
    const obs = U.obs(s), pays = D.payments.filter(p => p.studentId === s.id).sort((a, b) => a.at < b.at ? 1 : -1), adj = D.adjustments.filter(a => a.studentId === s.id), logs = D.audit.filter(a => a.entityId === s.id || pays.some(p => p.id === a.entityId));
    const tabs = [
      { key: 'fees', label: 'Fees', count: obs.length, fn: () => U.table(['Fee', 'Due', '>Amount', '>Paid', '>Owes', 'Status'], obs.map(o => ({ cells: ['<b>' + esc(o.name) + '</b><small class="u-sub">' + o.ref + (o.adj.length ? ' · ' + o.adj.map(a => esc(a.label) + ' ' + (a.amount > 0 ? '+' : '') + fmt.money(a.amount)).join(', ') : '') + '</small>', fmt.date(o.due), fmt.money(o.amount), fmt.money(U.paid(o)), '<b>' + fmt.money(U.balance(o)) + '</b>', ui.statusBadge(U.obStatus(o))] })), 'No fees yet') },
      { key: 'pays', label: 'Payments', count: pays.length, fn: () => U.table(['Fee', 'Paid with', 'Date', 'Status', '>Amount'], pays.map(p => ({ act: 'pay.view', id: p.id, cells: ['<b>' + esc(p.name) + '</b><small class="u-sub">' + p.id + '</small>', U.chan(p.channelId), fmt.dateTime(p.at), ui.statusBadge(p.status), '<b>' + fmt.etb(p.amount) + '</b>'] })), 'No payments yet') },
      { key: 'adj', label: 'Adjustments', count: adj.length, fn: () => U.table(['Change', 'Course or period', 'Date', 'Status', '>Amount'], adj.map(a => ({ cells: ['<b>' + esc(a.type) + '</b>', esc(a.item), fmt.dateTime(a.at), ui.statusBadge(a.status), fmt.money(a.change)] })), 'No adjustments') },
      { key: 'info', label: 'Details', fn: () => ui.rdGrid([['Program', esc(s.program)], ['Year', s.year], ['Type', s.type], ['Phone', esc(s.phone)], ['Email', esc(s.email)], ['Studies', ui.statusBadge(s.enrolled)], ['Added', fmt.date(s.added)], ['How', s.source]]) },
      { key: 'log', label: 'Activity', fn: () => U.table(['What', 'Who', 'When'], logs.map(a => ({ cells: ['<b>' + esc(a.action) + '</b>', esc(a.actor), fmt.dateTime(a.at)] })), 'No activity') }
    ];
    const e = canEdit(), more = !e ? [] : [{ label: 'Reset password', icon: 'lock', data: { act: 'stu.reset', id: s.id } }, { label: s.account === 'Deactivated' ? 'Turn account on' : 'Turn account off', icon: 'logout', data: { act: 'stu.toggle', id: s.id } }];
    return U.head('Student', U.back('students', 'Students')) + ui.record({ key: 'stu.' + s.id, tabs, status: U.cleared(s) ? 'Cleared' : 'Not cleared', more,
      profile: { name: s.name, id: s.id, status: s.account, person: true, facts: [{ icon: 'wallet', label: 'Owes', value: fmt.etb(U.owed(s)) }, { icon: 'building', label: 'Department', value: esc(s.dept) }, { icon: 'phone', label: 'Phone', value: esc(s.phone) }],
        buttons: (e ? [{ label: 'Edit', icon: 'edit', data: { act: 'stu.edit', id: s.id } }] : []).concat(['Registrar', 'Department'].includes(U.role()) ? [{ label: 'Adjust fee', icon: 'swap', data: { act: 'adj.new', id: s.id } }] : []) } });
  }

  const myTypes = () => ['Postgraduate', 'CEP/CPE'].includes(U.role()) ? [U.role()] : TYPES;
  const myDepts = () => U.role() === 'Department' ? [P.state.user.scope] : D.departments;
  const form = s => '<div class="form-grid">' + ui.field({ label: 'Student ID', id: 'sId', value: s.id, placeholder: 'DDU1900000' }) + ui.field({ label: 'Full name', id: 'sName', value: s.name }) + ui.field({ label: 'Type', id: 'sType', value: s.type, options: myTypes() }) + ui.field({ label: 'Department', id: 'sDept', value: s.dept, options: myDepts() }) + ui.field({ label: 'Year', id: 'sYear', type: 'number', min: 1, value: s.year || 1 }) + ui.field({ label: 'Phone', id: 'sPhone', type: 'tel', value: s.phone }) + ui.field({ label: 'Email', id: 'sEmail', type: 'email', value: s.email }) + '</div>';
  P.action('stu.new', () => U.form('Add student', form({}), 'stu.save', 'Add student', { wide: true }));
  P.action('stu.edit', d => U.form('Edit student', form(U.student(d.id)), 'stu.save', 'Save', { wide: true, data: { id: d.id }, onMount(el) { el.querySelector('#sId').disabled = true; el.querySelector('#sType').disabled = true; } }));
  P.action('stu.save', function (d) {
    const id = U.val('sId').toUpperCase(), v = { name: U.val('sName'), type: U.val('sType'), dept: U.val('sDept'), year: Number(U.val('sYear')), phone: U.val('sPhone').replace(/\s/g, ''), email: U.val('sEmail') };
    if (!/^DDU\d{7}$/.test(id)) return U.bad('sId', 'Use DDU and 7 digits');
    if (!d.id && U.student(id)) return U.bad('sId', 'This ID is already registered');
    if (v.name.split(/\s+/).length < 2) return U.bad('sName', 'Enter the full name');
    if (!(v.year >= 1 && v.year <= 7)) return U.bad('sYear', 'Enter a year from 1 to 7');
    if (!/^0[79]\d{8}$/.test(v.phone)) return U.bad('sPhone', 'Enter 10 digits starting with 07 or 09');
    if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) return U.bad('sEmail', 'Check the email');
    if (d.id) { Object.assign(U.student(d.id), v); U.log('Edited student', 'student', id); } else add(Object.assign({ id }, v), 'Registered');
    P.closeModal(); if (d.id) P.render(); else P.go('students', id);
    P.toast(d.id ? 'Student saved' : 'Student added');
  });
  function add(v, source) {
    const PRE = { Regular: 'BSc ', Postgraduate: 'MSc ', 'CEP/CPE': 'BSc extension ', Remedial: 'Remedial ' };
    const s = Object.assign({ program: PRE[v.type] + v.dept, account: 'Not activated', enrolled: 'Enrolled', added: D.TODAY, source }, v);
    D.students.unshift(s); bill(s); U.log(source === 'Imported' ? 'Imported student' : 'Registered student', 'student', s.id);
  }
  P.action('stu.reset', d => { U.log('Reset password', 'student', d.id, '—', 'Code sent'); P.render(); P.toast('Reset code sent to the student'); });
  P.action('stu.toggle', function (d) {
    const s = U.student(d.id), off = s.account !== 'Deactivated';
    U.form(off ? 'Turn this account off?' : 'Turn this account on?', '<b>' + esc(s.name) + '</b> · ' + s.id, 'stu.toggle.save', off ? 'Turn off' : 'Turn on', { danger: off, data: { id: s.id } });
  });
  P.action('stu.toggle.save', d => { const s = U.student(d.id), b = s.account; s.account = b === 'Deactivated' ? 'Active' : 'Deactivated'; U.log('Changed account status', 'student', s.id, b, s.account); P.closeModal(); P.render(); P.toast('Account updated'); });

  /* ---- Bulk import ---- */
  let imp = [];
  const HEAD = 'student id,name,type,department,year,phone,email';
  P.action('stu.import', () => { imp = []; U.form('Import students', '<div class="stack"><div class="field"><label for="iFile">CSV file</label><input type="file" id="iFile" accept=".csv"><small>In Excel, save as CSV first</small></div><div class="btn-row">' + U.act('Get template', 'stu.template', { variant: 'ghost', size: 'sm', icon: 'download' }) + U.act('Use a sample file', 'stu.sample', { variant: 'ghost', size: 'sm', icon: 'file' }) + '</div><div id="iOut"></div></div>', 'stu.import.save', 'Import', { wide: true, onMount(el) { el.querySelector('#iFile').addEventListener('change', e => { const f = e.target.files[0]; if (f) f.text().then(check); }); } }); });
  P.action('stu.template', () => U.csv('student-template', HEAD.split(','), []));
  P.action('stu.sample', () => check(HEAD + '\nDDU1900501,Eden Hailu Desta,Regular,Law,1,0911000501,eden@student.example\nDDU1900502,Robel Ahmed Wolde,CEP/CPE,Economics,2,0911000502,robel@student.example\n' + D.students[0].id + ',Repeat Person One,Regular,Law,1,0911000503,\nDDU1900504,Saron Girma Lemma,Regular,Astronomy,1,0911000504,\nDDU1900505,Kaleb Worku Negash,Postgraduate,Public Health,1,0911000505,kaleb@student.example'));
  function check(text) {
    const seen = {};
    imp = P.parseCsv(text).map(r => {
      const v = { id: (r['student id'] || '').toUpperCase(), name: r.name || '', type: r.type || '', dept: r.department || '', year: Number(r.year), phone: (r.phone || '').replace(/\s/g, ''), email: r.email || '' };
      if (/^[79]\d{8}$/.test(v.phone)) v.phone = '0' + v.phone;      // Excel drops the leading zero
      const err = !/^DDU\d{7}$/.test(v.id) ? 'Wrong ID format' : U.student(v.id) ? 'Already registered' : seen[v.id] ? 'Repeated in file' : v.name.split(/\s+/).length < 2 ? 'Name missing' : !TYPES.includes(v.type) ? 'Unknown type' : !D.departments.includes(v.dept) ? 'Unknown department' : !(v.year >= 1 && v.year <= 7) ? 'Wrong year' : !/^0[79]\d{8}$/.test(v.phone) ? 'Wrong phone' : '';
      seen[v.id] = 1; return { v, err };
    });
    const ok = imp.filter(r => !r.err).length;
    document.getElementById('iOut').innerHTML = imp.length ? '<p class="u-lead"><b>' + ok + ' ready</b> · ' + (imp.length - ok) + ' with problems</p>' + U.table(['ID', 'Name', 'Department', 'Check'], imp.slice(0, 50).map(r => ({ cells: [esc(r.v.id), esc(r.v.name), esc(r.v.dept), ui.badge(r.err || 'Ready', r.err ? 'danger' : 'success')] }))) : ui.callout('No rows found. Use the template.', { tone: 'warn' });
  }
  P.action('stu.import.save', function () {
    const ok = imp.filter(r => !r.err); if (!ok.length) return P.toast('No rows ready to import', 'err');
    ok.forEach(r => add(r.v, 'Imported')); P.closeModal(); P.render(); P.toast(ok.length + ' students imported');
  });
})();
