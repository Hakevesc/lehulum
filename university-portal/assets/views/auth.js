/* Sign in, first-time activation, forgot password, change password, pay for a student. */
(function () {
  'use strict';
  const P = window.Portal, U = window.Uni, ui = P.ui, fmt = P.fmt, D = P.data, esc = ui.esc;
  const DEMO = 'Demo@1234', CODE = '123456';
  const tries = {}, passwords = {};
  let flow = {};
  const mask = p => p.slice(0, 2) + '•• ••• ' + p.slice(-3);
  const maskName = n => n.split(' ').slice(0, 2).map(w => w[0] + '•••').join(' ');
  const cleanId = v => v.toUpperCase().replace(/[\s/-]/g, '');

  const frame = (title, body, foot) => '<section class="u-auth-side"><img src="../assets/M-PESA-white-logo.svg" alt="M-PESA"><div><img class="u-logo" src="assets/ddu-logo.png" alt=""><p>Dire Dawa University</p><h2>Pay Your University Fees</h2></div></section>' +
    '<section class="u-auth-main"><div class="u-auth-box" data-enter="1"><h1>' + title + '</h1>' + body + (foot ? '<div class="u-auth-foot">' + foot + '</div>' : '') + '</div></section>';
  const demo = t => '<div class="u-demo"><b>Demo</b> ' + t + '</div>';
  const link = (label, go) => '<button type="button" class="link" data-go="' + go + '">' + label + '</button>';
  const steps = (n, of) => '<div class="u-steps" aria-label="Step ' + n + ' of ' + of + '">' + Array.from({ length: of }, (_, i) => '<i class="' + (i < n ? 'on' : '') + '"></i>').join('') + '</div>';

  /* ---- Password rules (shared by activation, reset and change) ---- */
  const rules = () => [['len', D.settings.minPassword + ' or more characters', v => v.length >= D.settings.minPassword], ['up', 'A capital letter', v => /[A-Z]/.test(v)], ['num', 'A number', v => /\d/.test(v)], ['sym', 'A symbol', v => /[^A-Za-z0-9]/.test(v)]];
  const pwFields = () => ui.field({ label: 'New password', id: 'pw1', type: 'password' }) + '<ul class="u-rules" id="pwRules">' + rules().map(r => '<li data-r="' + r[0] + '">' + P.icon('check') + r[1] + '</li>').join('') + '</ul>' + ui.field({ label: 'Repeat password', id: 'pw2', type: 'password' });
  const pwOk = () => rules().every(r => r[2](U.val('pw1'))) ? (U.val('pw1') === U.val('pw2') || U.bad('pw2', 'Passwords do not match')) : U.bad('pw1', 'Follow all the rules below');
  document.addEventListener('input', e => { if (e.target.id === 'pw1') rules().forEach(r => { const li = document.querySelector('#pwRules [data-r="' + r[0] + '"]'); if (li) li.classList.toggle('ok', r[2](e.target.value)); }); });

  /* ---- Sign in ---- */
  P.views.signin = {
    title: 'Sign in',
    render() {
      const who = P.tab('signin', 'student'), st = who === 'student';
      return frame('Sign in', ui.seg([{ key: 'student', label: 'Student' }, { key: 'staff', label: 'Staff' }], who, 'signin') +
        (st ? ui.field({ label: 'Student ID', id: 'uid', value: D.students[0].id }) : ui.field({ label: 'Staff account', id: 'uid', options: D.users.filter(u => u.status === 'Active').map(u => ({ value: u.id, label: u.name + ' · ' + u.role })) })) +
        ui.field({ label: 'Password', id: 'pw', type: 'password', value: DEMO }) +
        (st ? '<div class="u-right">' + link('Forgot password?', 'forgot') + '</div>' : '') +
        U.act('Sign in', 'signin.go', { size: 'lg', block: true }) +
        (st ? ui.btn('Activate my account', { variant: 'ghost', size: 'lg', block: true, data: { go: 'activate' } }) : '') + demo('Password is filled in for you. <button type="button" class="link" data-act="demo.reset">Reset demo</button>'),
        st ? 'Parent or sponsor? ' + link('Pay for a student', 'sponsor') : '');
    }
  };
  P.action('demo.reset', () => P.resetDemo());
  P.action('signin.go', function () {
    const st = P.tab('signin') === 'student', id = st ? cleanId(U.val('uid')) : U.val('uid');
    if (!id) return U.bad('uid', 'Enter your Student ID');
    const rec = st ? U.student(id) : U.get('users', id);
    if (!rec) return U.bad('uid', 'This ID is not registered');
    if (st && rec.account === 'Not activated') { flow = { kind: 'activate', id, step: 1 }; P.toast('Activate your account first', 'err'); return P.go('activate'); }
    if (st && rec.account === 'Deactivated') return U.bad('uid', 'This account is off. Contact the Registrar.');
    const max = D.settings.maxAttempts;
    if ((tries[id] || 0) >= max) return U.bad('pw', 'Locked for ' + D.settings.lockMinutes + ' minutes');
    if (U.val('pw') !== (passwords[id] || DEMO)) {
      tries[id] = (tries[id] || 0) + 1;
      return U.bad('pw', tries[id] >= max ? 'Locked for ' + D.settings.lockMinutes + ' minutes' : 'Wrong password. ' + (max - tries[id]) + ' tries left.');
    }
    tries[id] = 0;
    U.signIn(st ? U.asStudent(rec) : U.asUser(rec));
  });

  /* ---- Activation and reset: ID → code → password ---- */
  function codeFlow(kind, title) {
    return function () {
      if (flow.kind !== kind) flow = { kind, step: 1 };
      const s = flow.id && U.student(flow.id), example = kind === 'activate' ? D.students.find(x => x.account === 'Not activated') : D.students[0];
      const body = flow.step === 1 ? ui.field({ label: 'Student ID', id: 'fid', value: flow.id || (example ? example.id : '') }) + U.act('Continue', 'flow.id', { size: 'lg', block: true })
        : flow.step === 2 ? '<p class="u-lead">We sent a code to ' + mask(s.phone) + '</p>' + ui.field({ label: '6-digit code', id: 'code' }) + U.act('Continue', 'flow.code', { size: 'lg', block: true }) + U.act('Send again', 'flow.again', { variant: 'quiet', block: true }) + demo('Use code ' + CODE + '.')
        : pwFields() + (kind === 'activate' ? '<label class="u-check"><input type="checkbox" id="terms"> I accept the terms of use</label>' : '') + U.act(kind === 'activate' ? 'Activate account' : 'Save password', 'flow.save', { size: 'lg', block: true });
      return frame(title, steps(flow.step, 3) + body, link('Back to sign in', 'signin'));
    };
  }
  P.views.activate = { title: 'Activate account', render: codeFlow('activate', 'Activate account') };
  P.views.forgot = { title: 'Reset password', render: codeFlow('forgot', 'Reset password') };
  P.action('flow.id', function () {
    const id = cleanId(U.val('fid')), s = U.student(id);
    if (!s) return U.bad('fid', 'This ID is not registered. Contact the Registrar.');
    if (s.account === 'Deactivated') return U.bad('fid', 'This account is off. Contact the Registrar.');
    if (flow.kind === 'activate' && s.account === 'Active') return U.bad('fid', 'Already active. Sign in instead.');
    if (flow.kind === 'forgot' && s.account !== 'Active') return U.bad('fid', 'Activate this account first.');
    flow.id = id; flow.step = 2; flow.tries = 0; P.render();
  });
  P.action('flow.again', () => P.toast('New code sent'));
  P.action('flow.code', function () {
    if (flow.tries >= D.settings.maxAttempts) return U.bad('code', 'Too many tries. Send a new code later.');
    if (U.val('code') !== CODE) { flow.tries++; return U.bad('code', 'Wrong code'); }
    flow.step = 3; P.render();
  });
  P.action('flow.save', function () {
    if (!pwOk()) return;
    if (flow.kind === 'activate' && !document.getElementById('terms').checked) return P.toast('Accept the terms to continue', 'err');
    const s = U.student(flow.id), act = flow.kind === 'activate';
    passwords[s.id] = U.val('pw1'); tries[s.id] = 0;
    P.state.user = U.asStudent(s);
    if (act) s.account = 'Active';
    U.log(act ? 'Activated account' : 'Reset password', 'student', s.id);
    flow = {};
    U.signIn(U.asStudent(s));
    P.toast(act ? 'Account activated' : 'Password changed');
  });

  /* ---- Change password (signed in) ---- */
  P.action('pw.open', () => U.form('Change password', '<div class="stack">' + ui.field({ label: 'Current password', id: 'pw0', type: 'password' }) + pwFields() + '</div>', 'pw.save', 'Save password'));
  P.action('pw.save', function () {
    const id = P.state.user.id;
    if (U.val('pw0') !== (passwords[id] || DEMO)) return U.bad('pw0', 'Wrong password');
    if (!pwOk()) return;
    passwords[id] = U.val('pw1');
    U.log('Changed password', P.state.user.role === 'Student' ? 'student' : 'user', id);
    P.closeModal(); P.toast('Password changed');
  });

  /* ---- Parent or sponsor: needs the student's ID and payment reference; shows no student record ---- */
  let sp = {};
  P.views.sponsor = {
    title: 'Pay for a student',
    render() {
      const o = sp.ob && U.ob(sp.ob), s = o && U.student(o.studentId), p = sp.pay && U.get('payments', sp.pay);
      const demoOb = D.obligations.find(x => x.studentId === D.students[0].id && x.feeId === 'REG-TUI');
      let body;
      if (p) {
        const ok = p.status === 'Successful';
        body = '<div class="u-result ' + (ok ? 'ok' : 'wait') + '"><span>' + P.icon(ok ? 'checkCircle' : 'clock') + '</span><h2>' + (ok ? 'Payment confirmed' : 'Approve on your phone') + '</h2><p>' + fmt.etb(p.amount) + ' · ' + esc(p.name) + '</p></div>' +
          (ok ? ui.kv([['Student', maskName(s.name)], ['Reference', o.ref], ['Payment reference', p.providerRef]]) + U.act('Pay another', 'sponsor.reset', { size: 'lg', block: true }) : U.act('Payment approved', 'sponsor.done', { size: 'lg', block: true }) + demo('This stands in for the M-PESA message on the phone.'));
      } else if (o) {
        body = ui.kv([['Student', maskName(s.name)], ['Student ID', s.id], ['Paying for', esc(o.name)], ['Amount', '<b>' + fmt.etb(U.balance(o)) + '</b>']]) +
          ui.field({ label: 'Your name', id: 'spName' }) + ui.field({ label: 'M-PESA number', id: 'spPhone', type: 'tel', placeholder: '07•• ••• •••' }) + U.act('Pay ' + fmt.etb(U.balance(o)), 'sponsor.pay', { size: 'lg', block: true }) + U.act('Back', 'sponsor.reset', { variant: 'quiet', block: true });
      } else {
        body = ui.field({ label: 'Student ID', id: 'spId', value: D.students[0].id }) + ui.field({ label: 'Payment reference', id: 'spRef', value: demoOb.ref, hint: 'The student can share this from My fees' }) + U.act('Continue', 'sponsor.find', { size: 'lg', block: true });
      }
      return frame('Pay for a student', body, link('Back to sign in', 'signin'));
    }
  };
  P.action('sponsor.reset', () => { sp = {}; P.render(); });
  P.action('sponsor.find', function () {
    const id = cleanId(U.val('spId')), ref = U.val('spRef').toUpperCase(), o = D.obligations.find(x => x.ref === ref && x.studentId === id);
    if (!o) return U.bad('spRef', 'ID and reference do not match');
    if (!U.balance(o)) return U.bad('spRef', 'This fee is already paid');
    if (U.waiting(o)) return U.bad('spRef', 'A payment for this fee is in progress');
    sp = { ob: o.id }; P.render();
  });
  P.action('sponsor.pay', function () {
    if (!U.val('spName')) return U.bad('spName', 'Enter your name');
    if (!/^07\d{8}$/.test(U.val('spPhone').replace(/\s/g, ''))) return U.bad('spPhone', 'Enter 10 digits starting with 07');
    const o = U.ob(sp.ob), payer = 'Sponsor · ' + U.val('spName'), old = P.state.user;
    P.state.user = { name: U.val('spName'), role: 'Sponsor', id: 'sponsor' };
    const p = U.newPayment(o, 'MPESA', U.balance(o), { payer, status: 'Pending' });
    P.state.user = old; sp.pay = p.id; P.render();
  });
  P.action('sponsor.done', function () {
    const p = U.get('payments', sp.pay), old = P.state.user;
    p.providerRef = 'MP' + (8100000 + D.payments.length * 13);
    P.state.user = { name: 'M-PESA', role: 'Payment provider', id: 'mpesa' };
    const err = U.confirm(p, 'Automatic'); P.state.user = old;
    if (err) P.toast(err, 'err'); P.render();
  });
})();
