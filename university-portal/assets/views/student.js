/* Student: my fees, pay, payments, account. */
(function () {
  'use strict';
  const P = window.Portal, U = window.Uni, ui = P.ui, fmt = P.fmt, D = P.data, esc = ui.esc;
  const me = () => U.student(P.state.user.id);
  let pay = {};

  P.views.home = {
    title: 'My fees',
    render() {
      const s = me(), obs = U.obs(s), open = obs.filter(o => U.balance(o)), done = obs.filter(o => !U.balance(o));
      const next = open.filter(o => o.due).sort((a, b) => a.due < b.due ? -1 : 1)[0];
      const row = o => {
        const st = U.obStatus(o), w = U.waiting(o), cat = U.category(o.categoryId);
        return '<div class="u-fee"><span class="li-ic">' + P.icon(st === 'Paid' ? 'checkCircle' : 'file') + '</span><div class="u-fee-main"><b>' + esc(o.name) + '</b><small>' + esc(cat.name) + (o.due && U.balance(o) ? ' · Due ' + fmt.date(o.due) : '') + '</small>' + ui.statusBadge(st) + '</div>' +
          '<div class="u-fee-amt"><b>' + fmt.etb(U.balance(o) || o.amount) + '</b>' + (U.balance(o) && U.paid(o) ? '<small>' + fmt.etb(U.paid(o)) + ' paid</small>' : '') + '</div>' +
          '<div class="u-fee-act">' + (!U.balance(o) ? !U.obPays(o).some(p => p.status === 'Successful') ? '' : ui.btn('Receipt', { variant: 'ghost', size: 'sm', icon: 'file', data: { act: 'receipt.open', id: (U.obPays(o).find(p => p.status === 'Successful') || {}).id } })
            : w ? ui.btn('View', { variant: 'ghost', size: 'sm', data: { go: 'history' } })
            : U.act('Share', 'fee.share', { variant: 'quiet', size: 'sm', data: { id: o.id } }) + ui.btn('Pay', { size: 'sm', data: { go: 'pay', id: o.id } })) + '</div></div>';
      };
      return U.head('My fees', U.act('Pay for something else', 'fee.other', { variant: 'ghost', icon: 'plus' })) +
        '<div class="u-hero"><div><small>You owe</small><strong>' + fmt.etb(U.owed(s)) + '</strong>' + (next ? '<span>' + P.icon('calendar') + 'Next due ' + fmt.date(next.due) + '</span>' : '<span>' + P.icon('checkCircle') + 'Nothing due</span>') + '</div>' +
          '<dl><div><dt>Student</dt><dd>' + esc(s.name) + '</dd></div><div><dt>ID</dt><dd>' + s.id + '</dd></div><div><dt>Program</dt><dd>' + esc(s.program) + ' · Year ' + s.year + '</dd></div><div><dt>Semester</dt><dd>' + D.periods[0].name + '</dd></div><div><dt>Registration</dt><dd>' + ui.statusBadge(U.cleared(s) ? 'Cleared' : 'Not cleared') + '</dd></div></dl></div>' +
        '<div class="stack u-gap">' + (open.length ? ui.card({ title: 'To pay', tight: true, body: open.map(row).join('') }) : ui.card({ body: ui.empty('Nothing to pay') })) +
        (done.length ? ui.card({ title: 'Paid', tight: true, body: done.map(row).join('') }) : '') + '</div>';
    }
  };
  P.action('fee.share', function (d) {
    const o = U.ob(d.id);
    P.modal({ title: 'Share with a parent or sponsor', body: ui.kv([['Student ID', '<b>' + o.studentId + '</b>'], ['Payment reference', '<b>' + o.ref + '</b>'], ['Amount', fmt.etb(U.balance(o))]]),
      footer: ui.btn('Close', { variant: 'ghost', attrs: 'data-close="1"' }) + U.act('Copy', 'fee.copy', { data: { id: o.id } }) });
  });
  P.action('fee.copy', function (d) {
    const o = U.ob(d.id), t = 'Student ID: ' + o.studentId + '\nPayment reference: ' + o.ref;
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => P.toast('Copied'), () => P.toast('Could not copy', 'err')); else P.toast('Could not copy', 'err');
  });
  P.action('fee.other', function () {
    const s = me(), list = D.fees.filter(f => f.on && f.request && U.category(f.categoryId).on && U.category(f.categoryId).types.includes(s.type));
    P.modal({ title: 'What are you paying for?', body: '<div class="list">' + list.map(f => '<button class="list-row u-rowbtn" data-act="fee.add" data-id="' + f.id + '"><span class="li-ic">' + P.icon('file') + '</span><span class="li-main"><b>' + esc(f.name) + '</b><small>' + esc(U.category(f.categoryId).name) + '</small></span><b>' + fmt.etb(f.amount) + '</b></button>').join('') + '</div>' });
  });
  P.action('fee.add', function (d) {
    const f = U.fee(d.id), s = me();
    let o = U.obs(s).find(x => x.feeId === f.id && U.balance(x) && !U.waiting(x));
    if (!o) { o = { id: 'OB-' + (1001 + D.obligations.length), ref: 'DDU-' + (260001 + D.obligations.length), studentId: s.id, feeId: f.id, categoryId: f.categoryId, name: f.name, periodId: 'P1', amount: f.amount, due: null, adj: [] }; D.obligations.push(o); }
    P.closeModal(); P.go('pay', o.id);
  });

  /* ---- Pay: channel → review → result ---- */
  const amountOf = o => { const f = U.fee(o.feeId), b = U.balance(o); return f.parts > 1 && pay.part !== 'all' ? Math.min(b, Math.round(o.amount / f.parts)) : b; };
  P.views.pay = {
    title: 'Pay',
    render(ctx) {
      const o = U.ob(ctx.id);
      if (!o || o.studentId !== P.state.user.id) return U.head('Fee not found', U.back('home', 'My fees'));
      if (pay.ob !== o.id) pay = { ob: o.id, step: 1, part: 'one' };
      const cat = U.category(o.categoryId), f = U.fee(o.feeId), acc = U.account(cat.accountId), c = pay.channel && U.channel(pay.channel);
      const step = n => '<div class="u-steps wide">' + ['Choose', 'Review', 'Done'].map((l, i) => '<span class="' + (i < n ? 'on' : '') + '"><i></i>' + l + '</span>').join('') + '</div>';
      const wrap = (n, body) => '<div class="u-pay">' + U.head('Pay ' + esc(o.name.toLowerCase()), n < 3 ? U.back('home', 'My fees') : '') + step(n) + body + '</div>';

      if (pay.step === 3) return wrap(3, result(U.get('payments', pay.id), o));
      if (!U.balance(o)) return wrap(1, ui.card({ body: ui.empty('Already paid') }));
      if (U.waiting(o)) return wrap(1, ui.card({ body: ui.empty('A payment for this fee is in progress') + '<div class="u-center">' + ui.btn('See payment', { data: { go: 'history' } }) + '</div>' }));

      if (pay.step === 1) {
        const chans = D.channels.filter(x => x.on && cat.channels.includes(x.id));
        return wrap(1, (f.parts > 1 && U.balance(o) > o.amount / f.parts ? '<div class="u-block">' + ui.seg([{ key: 'one', label: '1 part · ' + fmt.etb(Math.round(o.amount / f.parts)) }, { key: 'all', label: 'All · ' + fmt.etb(U.balance(o)) }], pay.part, 'pay.part') + '</div>' : '') +
          ui.card({ title: 'Pay with', tight: true, body: '<div role="radiogroup" aria-label="Pay with">' + chans.map(x => '<button type="button" role="radio" aria-checked="' + (pay.channel === x.id) + '" class="u-opt' + (pay.channel === x.id ? ' on' : '') + '" data-act="pay.channel" data-id="' + x.id + '">' + U.chan(x.id) +
            '<small>' + (x.confirm === 'Automatic' ? 'Confirmed right away' : 'Finance checks it first') + '</small><i class="u-dot"></i></button>').join('') + '</div>' }) +
          (D.settings.loanMessage && pay.channel === 'MPESA' ? ui.callout('Paying with M-PESA may help you qualify for loan services. This is not a promise of a loan. Terms apply.', { tone: 'info' }) : '') +
          '<div class="u-paybar"><div><small>Total</small><b>' + fmt.etb(amountOf(o)) + '</b></div>' + U.act('Continue', 'pay.next', { size: 'lg', disabled: !pay.channel }) + '</div>');
      }
      const manual = c.confirm !== 'Automatic';
      return wrap(2, ui.card({ title: 'Check the details', body: ui.kv([['Paying for', esc(o.name)], ['Amount', '<b>' + fmt.etb(amountOf(o)) + '</b>'], ['Student ID', o.studentId], ['Reference', '<b>' + o.ref + '</b>'], ['Goes to', esc(acc.name)], ['Pay with', esc(c.name)]]) }) +
        (manual ? ui.card({ title: 'Send the money to', body: ui.kv([['Bank', esc(acc.bank)], ['Account', acc.number], ['Write this reference', '<b>' + o.ref + '</b>']]) }) +
          ui.card({ title: 'After you pay', body: '<div class="stack">' + ui.field({ label: 'Bank reference number', id: 'bankRef', placeholder: 'On your slip or bank message' }) + '<div class="field"><label for="slip">Deposit slip</label><input type="file" id="slip" accept="image/*,application/pdf"></div></div>' })
          : c.kind === 'Wallet' ? ui.card({ body: ui.field({ label: c.name + ' number', id: 'payPhone', type: 'tel', value: me().phone }) }) : '') +
        '<div class="u-paybar">' + U.act('Back', 'pay.back', { variant: 'ghost', size: 'lg' }) + U.act(manual ? 'Send to Finance' : 'Pay ' + fmt.etb(amountOf(o)), 'pay.send', { size: 'lg' }) + '</div>');
    }
  };
  function result(p, o) {
    const T = { Pending: ['clock', 'wait', p.channelId === 'BANKAPP' ? 'Finish in your bank app' : 'Approve on your phone'], 'Under review': ['clock', 'wait', 'Finance is checking'], Successful: ['checkCircle', 'ok', 'Payment confirmed'], Failed: ['alert', 'bad', 'Payment failed'] }[p.status];
    return ui.card({ body: '<div class="u-result ' + T[1] + '"><span>' + P.icon(T[0]) + '</span><h2>' + T[2] + '</h2><p>' + fmt.etb(p.amount) + ' · ' + esc(o.name) + '</p>' + (p.reason ? '<p>' + esc(p.reason) + '</p>' : '') + '</div>' +
      ui.kv([['Status', ui.statusBadge(p.status)], ['Paid with', esc(U.channel(p.channelId).name)], ['Reference', o.ref]].concat(p.providerRef ? [['Payment reference', esc(p.providerRef)]] : [])) +
      '<div class="u-center">' + (p.status === 'Successful' ? U.act('Receipt', 'receipt.open', { variant: 'ghost', icon: 'file', data: { id: p.id } }) + ui.btn('Done', { data: { go: 'home' } })
        : p.status === 'Failed' ? U.act('Try again', 'pay.retry') + ui.btn('My fees', { variant: 'ghost', data: { go: 'home' } }) : ui.btn('My fees', { variant: p.status === 'Pending' ? 'ghost' : '', data: { go: 'home' } })) + '</div>' +
      (p.status === 'Pending' ? '<div class="u-demo"><b>Demo</b> What does the provider answer? <div>' + U.act('Approved', 'pay.answer', { variant: 'ghost', size: 'sm', data: { id: p.id, ok: 1 } }) + U.act('Declined', 'pay.answer', { variant: 'ghost', size: 'sm', data: { id: p.id } }) + '</div></div>' : '') });
  }
  const setTab = P.setTab;
  P.setTab = function (k, v) { if (k === 'pay.part') { pay.part = v; return P.render(); } setTab(k, v); };
  P.action('pay.channel', d => { pay.channel = d.id; P.render(); });
  P.action('pay.next', () => { pay.step = 2; P.render(); window.scrollTo(0, 0); });
  P.action('pay.back', () => { pay.step = 1; P.render(); });
  P.action('pay.retry', () => { pay = { ob: pay.ob, step: 1, part: 'one' }; P.render(); });
  P.action('pay.send', function () {
    const o = U.ob(pay.ob), c = U.channel(pay.channel);
    if (U.waiting(o)) return P.toast('A payment for this fee is already in progress', 'err');
    if (c.confirm !== 'Automatic') {
      const ref = U.val('bankRef').toUpperCase(), file = document.getElementById('slip').files[0];
      if (!ref) return U.bad('bankRef', 'Enter the bank reference number');
      if (D.payments.some(p => p.providerRef === ref)) return U.bad('bankRef', 'This reference was already used');
      if (!file) return U.bad('slip', 'Add your deposit slip');
      pay.id = U.newPayment(o, c.id, amountOf(o), { status: 'Under review', providerRef: ref, evidence: file.name }).id;
      U.notify('Finance', 'New deposit to check · ' + o.studentId, 'verify', 'checkCircle');
    } else {
      if (c.kind === 'Wallet' && !/^0[79]\d{8}$/.test(U.val('payPhone').replace(/\s/g, ''))) return U.bad('payPhone', 'Enter a 10-digit phone number');
      pay.id = U.newPayment(o, c.id, amountOf(o), { status: 'Pending' }).id;
    }
    pay.step = 3; P.render(); window.scrollTo(0, 0);
  });
  P.action('pay.answer', function (d) {
    const p = U.get('payments', d.id), old = P.state.user;
    if (p.status !== 'Pending') return;
    p.providerRef = 'RX' + (9100000 + D.payments.length * 29);
    P.state.user = Object.assign({}, old, { name: U.channel(p.channelId).name, role: 'Payment provider' });
    const err = d.ok ? U.confirm(p, 'Automatic') : (U.setStatus(p, 'Failed', 'Declined by the provider'), null);
    P.state.user = old;
    if (err) P.toast(err, 'err'); P.render();
  });

  /* ---- Payment history ---- */
  P.views.history = {
    title: 'Payments',
    render() {
      const f = P.filters('history'), dt = U.dates('history');
      const rows = D.payments.filter(p => p.studentId === P.state.user.id && dt.has(p.at) && (!f.status || p.status === f.status) && U.has(f.q, p.name, p.id, p.providerRef)).sort((a, b) => a.at < b.at ? 1 : -1);
      return U.head('Payments', dt.html(D.payments.filter(p => p.studentId === P.state.user.id).map(p => p.at))) + U.listCard({ key: 'history', search: 'Fee or reference', selects: [['status', 'All statuses', ['Successful', 'Pending', 'Under review', 'Failed', 'Reversed', 'Refunded']]],
        cols: ['Fee', 'Date', 'Paid with', 'Status', '>Amount', '>'], empty: 'No payments yet',
        rows: rows.map(p => ({ cells: ['<b>' + esc(p.name) + '</b><small class="u-sub">' + (p.providerRef || p.id) + '</small>', fmt.dateTime(p.at), U.chan(p.channelId), ui.statusBadge(p.status) + (p.reason && p.status !== 'Successful' ? '<small class="u-sub">' + esc(p.reason) + '</small>' : ''), '<b>' + fmt.etb(p.amount) + '</b>',
          ['Successful', 'Refunded', 'Reversed'].includes(p.status) ? U.act('Receipt', 'receipt.open', { variant: 'ghost', size: 'sm', icon: 'file', data: { id: p.id } })
            : p.status === 'Pending' ? U.act('Check status', 'pay.refresh', { variant: 'ghost', size: 'sm', icon: 'refresh', data: { id: p.id } }) : p.status === 'Failed' && U.balance(U.ob(p.obligationId)) ? ui.btn('Try again', { variant: 'ghost', size: 'sm', data: { go: 'pay', id: p.obligationId } }) : ''] })) });
    }
  };
  P.action('pay.refresh', d => { const p = U.get('payments', d.id); pay = { ob: p.obligationId, step: 3, id: p.id }; P.go('pay', p.obligationId); });

  P.views.account = {
    title: 'My account',
    render() {
      const s = me();
      return U.head('My account', U.act('Change password', 'pw.open', { icon: 'lock' })) + ui.card({ title: 'Details', body: ui.rdGrid([['Name', esc(s.name)], ['Student ID', s.id], ['Program', esc(s.program)], ['Department', esc(s.dept)], ['Year', s.year], ['Student type', s.type], ['Phone', s.phone], ['Email', s.email], ['Semester', D.periods[0].name], ['Registration', ui.statusBadge(U.cleared(s) ? 'Cleared' : 'Not cleared')], ['Status', ui.statusBadge(s.enrolled)]]) }) +
        '<div class="u-gap">' + ui.card({ title: 'Wrong details?', body: 'Ask the Registrar to correct them.' }) + '</div>';
    }
  };
})();
