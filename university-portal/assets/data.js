/* Dire Dawa University payment portal — sample data.
   Every person, amount, account and reference here is made up. Balances are never stored:
   they are worked out from the payments, so all screens agree. */
window.PORTAL_DATA = (function () {
  'use strict';
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const pad = (n, l) => String(n).padStart(l || 2, '0');

  const accounts = [
    { id: 'ACC-REG', name: 'Regular University Account', bank: 'Commercial Bank of Ethiopia', number: '1000 •••• 0001', use: 'Transferred to the government account' },
    { id: 'ACC-CEP', name: 'CEP/CPE Account', bank: 'Commercial Bank of Ethiopia', number: '1000 •••• 0002', use: 'Kept for instructor payments' }
  ];
  const channels = [
    { id: 'MPESA', name: 'M-PESA', kind: 'Wallet', confirm: 'Automatic', icon: 'mobile', logo: '../assets/banks logo/M-PESA-logo-icon.png', on: true, link: 'Connected' },
    { id: 'WALLET', name: 'Other wallet', kind: 'Wallet', confirm: 'Automatic', icon: 'wallet', on: true, link: 'Testing' },
    { id: 'BANKAPP', name: 'Bank app', kind: 'Bank', confirm: 'Automatic', icon: 'globe', on: true, link: 'Connected' },
    { id: 'TRANSFER', name: 'Bank transfer', kind: 'Bank', confirm: 'Finance check', icon: 'swap', on: true, link: 'Statement file' },
    { id: 'BRANCH', name: 'Bank branch deposit', kind: 'Bank', confirm: 'Finance check', icon: 'building', on: true, link: 'Statement file' }
  ];
  const ALL = channels.map(c => c.id);
  const categories = [
    { id: 'REG', name: 'Regular students', types: ['Regular'], unit: 'Registrar', accountId: 'ACC-REG', channels: ALL.slice(), on: true },
    { id: 'PG', name: 'Postgraduate', types: ['Postgraduate'], unit: 'Postgraduate Directorate', accountId: 'ACC-REG', channels: ALL.slice(), on: true },
    { id: 'CEP', name: 'CEP/CPE', types: ['CEP/CPE'], unit: 'CEP/CPE', accountId: 'ACC-CEP', channels: ALL.slice(), on: true },
    { id: 'SRV', name: 'Academic services', types: ['Regular', 'Postgraduate', 'CEP/CPE', 'Remedial'], unit: 'Registrar', accountId: 'ACC-REG', channels: ['MPESA', 'WALLET', 'BANKAPP'], on: true },
    { id: 'REM', name: 'Remedial programs', types: ['Remedial'], unit: 'Registrar', accountId: 'ACC-REG', channels: ALL.slice(), on: true },
    { id: 'EXT', name: 'Exit examination', types: ['Regular', 'CEP/CPE'], unit: 'Registrar', accountId: 'ACC-REG', channels: ALL.slice(), on: true },
    { id: 'OTH', name: 'Other services', types: ['Regular', 'Postgraduate', 'CEP/CPE', 'Remedial'], unit: 'Finance', accountId: 'ACC-REG', channels: ['MPESA', 'WALLET', 'BANKAPP'], on: true }
  ];
  const F = (id, cat, name, amount, kind, due, extra) => Object.assign({ id, categoryId: cat, name, amount, kind, currency: 'ETB', effective: '2026-09-01', due, parts: 1, on: true, request: false,
    history: [{ amount, effective: '2026-09-01', by: 'Finance office', at: '2026-08-20 10:00' }] }, extra || {});
  const fees = [
    F('REG-REG', 'REG', 'Registration', 200, 'Fixed', '2026-11-20'),
    F('REG-TUI', 'REG', 'Semester tuition', 4500, 'Variable', '2026-12-11'),
    F('PG-REG', 'PG', 'Registration', 500, 'Fixed', '2026-11-20'),
    F('PG-CRS', 'PG', 'Course fees', 7800, 'Variable', '2026-12-11'),
    F('PG-THS', 'PG', 'Thesis fee', 12000, 'Fixed', '2027-01-15', { parts: 2 }),
    F('CEP-REG', 'CEP', 'Registration', 300, 'Fixed', '2026-11-20'),
    F('CEP-EXT', 'CEP', 'Extension tuition', 5400, 'Variable', '2026-12-04'),
    F('CEP-APP', 'CEP', 'Application', 150, 'Fixed', '2026-12-18', { request: true }),
    F('CEP-SUM', 'CEP', 'Summer program', 6200, 'Fixed', '2027-06-30', { request: true }),
    F('SRV-TRN', 'SRV', 'Transcript', 250, 'Fixed', null, { request: true }),
    F('SRV-DEG', 'SRV', 'Degree certificate', 500, 'Fixed', null, { request: true }),
    F('SRV-TMP', 'SRV', 'Temporary certificate', 200, 'Fixed', null, { request: true }),
    F('REM-TUI', 'REM', 'Remedial tuition', 3800, 'Fixed', '2026-12-11'),
    F('EXT-EXM', 'EXT', 'Exit examination', 500, 'Fixed', '2026-12-18'),
    F('EXT-RET', 'EXT', 'Exit examination retake', 750, 'Fixed', null, { request: true }),
    F('OTH-NG', 'OTH', 'No-grade (NG) fee', 300, 'Fixed', null, { request: true }),
    F('OTH-PEN', 'OTH', 'Late payment penalty', 150, 'Fixed', '2026-12-18')
  ];
  fees[1].history.push({ amount: 4200, effective: '2025-09-01', by: 'Finance office', at: '2025-08-18 09:30' });

  const departments = ['Computer Science', 'Civil Engineering', 'Accounting & Finance', 'Public Health', 'Law', 'Economics'];
  const periods = [
    { id: 'P1', name: '2026/27 · Semester I', start: '2026-10-05', end: '2027-02-12', addDropEnd: '2026-12-18', status: 'Current' },
    { id: 'P2', name: '2026/27 · Semester II', start: '2027-03-01', end: '2027-07-02', addDropEnd: '2027-03-19', status: 'Planned' },
    { id: 'P0', name: '2025/26 · Semester II', start: '2026-03-02', end: '2026-07-03', addDropEnd: '2026-03-20', status: 'Closed' }
  ];
  const courses = [
    { id: 'CoSc3041', name: 'Operating Systems', dept: 'Computer Science', credits: 3, fee: 650 },
    { id: 'CoSc3052', name: 'Computer Networks', dept: 'Computer Science', credits: 4, fee: 850 },
    { id: 'CEng2021', name: 'Structural Analysis', dept: 'Civil Engineering', credits: 4, fee: 850 },
    { id: 'AcFn2032', name: 'Cost Accounting', dept: 'Accounting & Finance', credits: 3, fee: 650 },
    { id: 'PuHe3011', name: 'Epidemiology', dept: 'Public Health', credits: 3, fee: 650 },
    { id: 'LawS2014', name: 'Contract Law', dept: 'Law', credits: 3, fee: 650 },
    { id: 'Econ2063', name: 'Econometrics', dept: 'Economics', credits: 3, fee: 650 }
  ];

  const first = ['Liya', 'Abel', 'Hanna', 'Yonas', 'Meron', 'Dawit', 'Selam', 'Bereket', 'Ruth', 'Nahom', 'Fatuma', 'Abdi', 'Hawi', 'Kidus', 'Amina', 'Samuel', 'Tigist', 'Elias', 'Sara', 'Mubarek'];
  const father = ['Tesfaye', 'Bekele', 'Ahmed', 'Girma', 'Alemu', 'Mohammed', 'Tadesse', 'Hailu', 'Abdela', 'Kebede', 'Worku', 'Ibrahim', 'Assefa'];
  const grand = ['Desta', 'Wolde', 'Yusuf', 'Lemma', 'Negash', 'Mulugeta', 'Hassan'];
  const PROG = { Regular: 'BSc', Postgraduate: 'MSc', 'CEP/CPE': 'BSc extension', Remedial: 'Remedial' };

  const students = [], obligations = [], payments = [];
  for (let i = 0; i < 60; i++) {
    const type = i === 0 ? 'Regular' : i === 1 ? 'Postgraduate' : i === 2 ? 'CEP/CPE' : ['Regular', 'Regular', 'Regular', 'Postgraduate', 'CEP/CPE', 'CEP/CPE', 'Remedial'][i % 7];
    const dept = i < 3 ? 'Computer Science' : departments[i % 6];
    const year = type === 'Remedial' ? 1 : type === 'Postgraduate' ? 1 + (i % 2) : i === 0 ? 3 : 1 + (i % 4);
    const name = first[i % 20] + ' ' + father[(i * 5) % 13] + ' ' + grand[(i * 3) % 7];
    students.push({
      id: 'DDU' + (1900101 + i), name, type, dept, program: PROG[type] + ' ' + dept, year,
      phone: '09' + pad(10000000 + Math.floor(rnd() * 8.9e7), 8), email: name.split(' ')[0].toLowerCase() + (101 + i) + '@student.example',
      account: i % 9 === 8 ? 'Not activated' : i === 40 ? 'Deactivated' : 'Active',
      enrolled: i === 33 ? 'Withdrawn' : 'Enrolled', added: '2026-09-' + pad(10 + (i % 15)), source: i % 10 === 7 ? 'Registered' : 'Imported'
    });
  }

  let on = 0, pn = 0;
  const fee = id => fees.find(f => f.id === id);
  function owe(s, feeId, extra) {
    const f = fee(feeId);
    const o = Object.assign({ id: 'OB-' + (1001 + on), ref: 'DDU-' + (260001 + on), studentId: s.id, feeId, categoryId: f.categoryId, name: f.name, periodId: 'P1', amount: f.amount, due: f.due, adj: [] }, extra || {});
    on++; obligations.push(o); return o;
  }
  const PREFIX = { MPESA: 'MP', WALLET: 'WL', BANKAPP: 'BA', TRANSFER: 'FT', BRANCH: 'BR' };
  function pay(s, o, channelId, status, day, extra) {
    const cat = categories.find(c => c.id === (o ? o.categoryId : 'REG'));
    const auto = channels.find(c => c.id === channelId).confirm === 'Automatic';
    const at = day + ' ' + pad(day === '2026-12-04' ? 7 + Math.floor(rnd() * 2) : 8 + Math.floor(rnd() * 9)) + ':' + pad(Math.floor(rnd() * 60));
    const done = status === 'Successful';
    const p = Object.assign({
      id: 'PAY-' + (50001 + pn), studentId: s ? s.id : null, obligationId: o ? o.id : null, categoryId: o ? o.categoryId : null, name: o ? o.name : 'Not matched',
      amount: o ? o.amount : 0, channelId, accountId: cat.accountId, status, at, payer: 'Student',
      providerRef: status === 'Initiated' ? '' : PREFIX[channelId] + (7300000 + pn * 3917), how: done ? (auto ? 'Automatic' : 'Finance check') : '',
      confirmedAt: done ? at : null, by: done && !auto ? 'Mulu Getachew' : '', evidence: !auto && s ? 'deposit-slip.jpg' : '', notes: [], recon: done ? (day <= '2026-12-02' ? 'Matched' : 'Not run') : '', reason: ''
    }, extra || {});
    pn++; payments.push(p); return p;
  }
  const day = n => { const d = new Date(Date.UTC(2026, 10, 9 + n)); return d.toISOString().slice(0, 10); };
  const chan = () => { const r = rnd(); return r < .46 ? 'MPESA' : r < .56 ? 'WALLET' : r < .72 ? 'BANKAPP' : r < .86 ? 'TRANSFER' : 'BRANCH'; };
  const MAIN = { Regular: ['REG-REG', 'REG-TUI'], Postgraduate: ['PG-REG', 'PG-CRS'], 'CEP/CPE': ['CEP-REG', 'CEP-EXT'], Remedial: ['REM-TUI'] };

  students.forEach((s, i) => {
    const obs = MAIN[s.type].map(f => owe(s, f));
    if (i === 0) {                                   // demo student
      owe(s, 'EXT-EXM');
      pay(s, obs[0], 'MPESA', 'Successful', '2026-11-16');
      return;
    }
    if (s.type === 'Postgraduate' && s.year === 2) {
      const t = owe(s, 'PG-THS');
      if (i % 3) pay(s, t, chan(), 'Successful', day(4 + (i % 18)), { amount: 6000 });
    }
    if (s.type === 'Regular' && s.year === 4) { const x = owe(s, 'EXT-EXM'); if (i % 2) pay(s, x, chan(), 'Successful', day(10 + (i % 14))); }
    if (s.account === 'Not activated') return;
    obs.forEach((o, k) => {
      const r = rnd();
      const last = k === obs.length - 1;
      const c = chan(), auto = channels.find(x => x.id === c).confirm === 'Automatic';
      if (!last || r < .56) pay(s, o, c, 'Successful', last && i % 8 === 3 ? '2026-12-04' : day(Math.floor(rnd() * 25)), i % 11 === 5 ? { payer: 'Sponsor' } : {});
      else if (r < .72) pay(s, o, auto ? 'BRANCH' : c, 'Under review', day(20 + Math.floor(rnd() * 6)));
      else if (r < .78) pay(s, o, 'MPESA', 'Pending', '2026-12-04');
      else if (r < .85) pay(s, o, auto ? c : 'MPESA', 'Failed', day(18 + Math.floor(rnd() * 7)), { reason: 'Not enough balance' });
    });
  });
  const ok = payments.filter(p => p.status === 'Successful');
  // Exceptions that Finance has to work through
  const byId = id => students.find(s => s.id === id), ob = id => obligations.find(o => o.id === id);
  const d1 = ok.find(p => p.channelId === 'MPESA' && p.amount > 3000);
  pay(byId(d1.studentId), ob(d1.obligationId), 'MPESA', 'Under review', '2026-12-03', { duplicateOf: d1.id, reason: 'Same student, fee and amount' });
  pay(null, null, 'BRANCH', 'Unmatched', '2026-12-02', { amount: 4500, narration: 'CASH DEP LIYA T DDU' });
  pay(null, null, 'TRANSFER', 'Unmatched', '2026-12-03', { amount: 5400, narration: 'FT EXTENSION FEE SEM 1', accountId: 'ACC-CEP' });
  pay(null, null, 'TRANSFER', 'Unmatched', '2026-12-03', { amount: 3800, narration: 'SCHOOL FEE' });
  const v1 = ok.filter(p => p.channelId === 'MPESA' && p.id !== d1.id)[2], v2 = ok.filter(p => p.channelId === 'BANKAPP')[1];
  v1.recon = 'Missing'; v2.recon = 'Variance'; v2.providerAmount = v2.amount - 100;
  const rv = ok.filter(p => p.channelId === 'WALLET')[0]; rv.status = 'Reversed'; rv.reason = 'Reversed by provider'; rv.recon = 'Matched';

  // Settlement batches: one per account and channel, for money confirmed up to 29 Nov
  const settlements = [];
  accounts.forEach(a => channels.forEach(c => {
    [['2026-11-29', 'Settled'], ['2026-12-04', 'Waiting']].forEach(([to, status]) => {
      const list = payments.filter(p => p.status === 'Successful' && p.accountId === a.id && p.channelId === c.id && !p.settlementId && p.confirmedAt.slice(0, 10) <= to);
      if (!list.length) return;
      const gross = list.reduce((t, p) => t + p.amount, 0);
      const id = 'STL-' + (301 + settlements.length);
      list.forEach(p => { p.settlementId = id; });
      settlements.push({ id, accountId: a.id, channelId: c.id, to, count: list.length, gross, charges: c.id === 'MPESA' && status === 'Settled' ? Math.round(gross * .005) : 0,
        status, ref: status === 'Settled' ? 'SR' + (88410 + settlements.length * 37) : '', settledAt: status === 'Settled' ? '2026-12-01' : null });
    });
  }));

  const R = ok.filter(p => p.status === 'Successful' && p.recon === 'Matched');
  const refunds = [
    { p: R[4], stage: 0, status: 'In approval', reason: 'Paid twice', at: '2026-12-02 11:20' },
    { p: R[9], stage: 1, status: 'In approval', reason: 'Withdrew before classes started', at: '2026-11-30 09:05' },
    { p: R[14], stage: 2, status: 'In approval', reason: 'Dropped courses', at: '2026-11-27 14:42' },
    { p: R[19], stage: 3, status: 'Refunded', reason: 'Wrong fee selected', at: '2026-11-19 10:10' }
  ].map((r, i) => {
    if (r.status === 'Refunded') { r.p.status = 'Refunded'; r.p.reason = r.reason; const o = ob(r.p.obligationId); o.adj.push({ id: 'RF-' + (701 + i), label: 'Refund', amount: -r.p.amount }); o.amount -= r.p.amount; }
    return { id: 'RF-' + (701 + i), paymentId: r.p.id, studentId: r.p.studentId, amount: r.p.amount, reason: r.reason, at: r.at, stage: r.stage, status: r.status, evidence: 'refund-request.pdf',
      ref: r.status === 'Refunded' ? 'RV55120' : '', log: ['Department', 'Academic Vice President', 'Finance'].slice(0, r.stage).map((s, k) => ({ stage: s, by: ['Alemayehu Tola', 'Letter AVP/214', 'Mulu Getachew'][k], at: r.at.slice(0, 10) })) };
  });

  const reg = students.filter(s => s.type === 'Regular' && s.account === 'Active');
  const adjustments = [
    { id: 'ADJ-201', studentId: reg[1].id, type: 'Add course', item: 'CoSc3052 · Computer Networks', change: 850, status: 'Waiting', by: 'Alemayehu Tola', at: '2026-12-03 10:12' },
    { id: 'ADJ-202', studentId: reg[4].id, type: 'Drop course', item: 'AcFn2032 · Cost Accounting', change: -650, status: 'Waiting', by: 'Alemayehu Tola', at: '2026-12-03 15:48' },
    { id: 'ADJ-203', studentId: students[33].id, type: 'Withdrawal', item: 'Semester I', change: -1000, status: 'Waiting', by: 'Registrar office', at: '2026-12-02 09:20' },
    { id: 'ADJ-204', studentId: reg[6].id, type: 'No-grade (NG) fee', item: 'Econ2063 · Econometrics', change: 300, status: 'Approved', by: 'Registrar office', at: '2026-11-28 13:30' }
  ];
  const adjOb = obligations.find(o => o.studentId === reg[6].id && o.feeId === 'REG-TUI');
  adjOb.amount += 300; adjOb.adj.push({ id: 'ADJ-204', label: 'No-grade (NG) fee', amount: 300 });

  const changes = [
    { id: 'CH-41', feeId: 'SRV-TRN', from: 250, to: 300, effective: '2027-01-01', by: 'Biniam Lemma', at: '2026-12-03 16:05', status: 'Waiting' },
    { id: 'CH-40', feeId: 'REG-TUI', from: 4200, to: 4500, effective: '2026-09-01', by: 'Biniam Lemma', at: '2026-08-20 10:00', status: 'Approved' }
  ];
  const users = [
    { id: 'U1', name: 'Mulu Getachew', role: 'Finance', scope: 'All students', status: 'Active', last: '2026-12-04 08:31' },
    { id: 'U2', name: 'Rahel Fikadu', role: 'Registrar', scope: 'All students', status: 'Active', last: '2026-12-04 08:12' },
    { id: 'U3', name: 'Alemayehu Tola', role: 'Department', scope: 'Computer Science', status: 'Active', last: '2026-12-03 16:40' },
    { id: 'U4', name: 'Genet Abera', role: 'Postgraduate', scope: 'Postgraduate', status: 'Active', last: '2026-12-03 11:02' },
    { id: 'U5', name: 'Jemal Nuru', role: 'CEP/CPE', scope: 'CEP/CPE', status: 'Active', last: '2026-12-04 09:01' },
    { id: 'U6', name: 'Biniam Lemma', role: 'ICT Admin', scope: 'All settings', status: 'Active', last: '2026-12-04 07:55' },
    { id: 'U7', name: 'Almaz Demissie', role: 'Management', scope: 'View only', status: 'Active', last: '2026-12-01 10:20' },
    { id: 'U8', name: 'Tariku Moges', role: 'Finance', scope: 'All students', status: 'Disabled', last: '2026-10-14 15:33' }
  ];
  const audit = [
    ['2026-12-04 08:31', 'Mulu Getachew', 'Finance', 'Signed in', 'user', 'U1', '—', '—'],
    ['2026-12-03 16:05', 'Biniam Lemma', 'ICT Admin', 'Asked to change fee', 'fee', 'SRV-TRN', '250.00', '300.00'],
    ['2026-12-03 15:48', 'Alemayehu Tola', 'Department', 'Asked for fee adjustment', 'adjustment', 'ADJ-202', '—', '-650.00'],
    ['2026-12-02 17:10', 'Mulu Getachew', 'Finance', 'Ran reconciliation', 'payment', 'All channels', '—', '2 differences'],
    ['2026-12-01 09:44', 'Biniam Lemma', 'ICT Admin', 'Turned channel on', 'channel', 'WALLET', 'Off', 'On'],
    ['2026-11-24 11:08', 'Biniam Lemma', 'ICT Admin', 'Reset password', 'student', students[5].id, '—', 'Code sent'],
    ['2026-09-24 14:20', 'Biniam Lemma', 'ICT Admin', 'Imported students', 'student', '54 records', '—', '—']
  ].map((a, i) => ({ id: 'AU-' + (8000 + i), at: a[0], actor: a[1], role: a[2], action: a[3], entity: a[4], entityId: a[5], before: a[6], after: a[7] }));

  return {
    TODAY: '2026-12-04', accounts, channels, categories, fees, departments, periods, courses, students, obligations, payments, settlements, refunds, adjustments, changes, users, audit,
    imports: [{ id: 'IM-12', file: 'cbe-statement-02dec.csv', at: '2026-12-02 16:40', by: 'Mulu Getachew', rows: 18, matched: 15 }],
    notifications: [
      { id: 'N1', to: 'Finance', title: '3 deposits have no student', at: '2026-12-03 17:20', go: 'verify', icon: 'alert' },
      { id: 'N2', to: 'Finance', title: 'Transcript fee change needs approval', at: '2026-12-03 16:05', go: 'fees', icon: 'layers' },
      { id: 'N3', to: 'Registrar', title: '3 fee adjustments need approval', at: '2026-12-03 15:48', go: 'adjustments', icon: 'edit' },
      { id: 'N4', to: 'ICT Admin', title: 'Other wallet connection is still in testing', at: '2026-12-02 09:00', go: 'channels', icon: 'globe' },
      { id: 'N5', to: students[0].id, title: 'Registration payment confirmed', at: '2026-11-16 10:30', go: 'history', icon: 'checkCircle' },
      { id: 'N6', to: students[0].id, title: 'Semester tuition is due 11 Dec', at: '2026-12-02 08:00', go: 'home', icon: 'calendar' }
    ],
    settings: { refFormat: 'DDU-{number}', receiptLang: 'English', reconEvery: 'Weekly', approveFees: true, loanMessage: false, minPassword: 8, maxAttempts: 5, lockMinutes: 15,
      notify: { 'Payment confirmed': ['SMS', 'Email'], 'Payment failed': ['SMS'], 'Fee deadline': ['SMS', 'Email'], 'Activation code': ['SMS'], 'Refund update': ['SMS', 'Email'] } }
  };
})();
