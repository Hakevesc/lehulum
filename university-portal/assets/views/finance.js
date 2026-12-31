/* Reconciliation, settlements, refunds. */
(function () {
  'use strict';
  const P = window.Portal, U = window.Uni, ui = P.ui, fmt = P.fmt, D = P.data, esc = ui.esc, sum = U.sum;
  const finance = () => U.role() === 'Finance';

  /* ---- Reconciliation ---- */
  const provider = p => p.recon === 'Missing' ? 0 : p.recon === 'Variance' ? p.providerAmount : p.amount;
  P.views.recon = {
    title: 'Reconciliation',
    render() {
      const dt = U.dates('recon'), base = D.payments.filter(p => p.recon && dt.has(p.confirmedAt || p.at)), open = base.filter(p => ['Missing', 'Variance'].includes(p.recon)), left = base.filter(p => p.recon === 'Not run');
      return U.head('Reconciliation', dt.html(D.payments.filter(p => p.recon).map(p => p.confirmedAt)) + U.act('Import bank statement', 'stmt.open', { variant: 'ghost', icon: 'upload' }) + U.act('Run now', 'recon.run', { icon: 'refresh' })) +
        U.kpis([{ label: 'Matched', value: base.filter(p => p.recon === 'Matched' || p.recon === 'Solved').length, icon: 'checkCircle', tint: 'green' }, { label: 'Differences', value: open.length, icon: 'alert', tint: 'red' }, { label: 'Not checked yet', value: left.length, icon: 'clock', tint: 'amber' }, { label: 'No student', value: D.payments.filter(p => p.status === 'Unmatched' && dt.has(p.at)).length, icon: 'users', tint: 'blue', go: 'verify' }]) +
        '<div class="stack u-gap">' + ui.card({ title: 'Differences', tight: true, body: U.table(['Student', 'Paid with', 'Reference', '>Our record', '>Provider', 'Problem', '>'], open.map(p => ({ act: 'pay.view', id: p.id, cells: [U.who(p.studentId), U.chan(p.channelId), '<span class="mono">' + esc(p.providerRef) + '</span>', fmt.money(p.amount), fmt.money(provider(p)), ui.badge(p.recon === 'Missing' ? 'Not in provider file' : 'Amount differs', 'danger'), U.act('Solve', 'recon.solve', { size: 'sm', data: { id: p.id } })] })), 'No differences') }) +
        ui.card({ title: 'By channel', tight: true, body: U.table(['Channel', '>Payments', '>Our records', '>Provider records', '>Difference', '>Not checked'], D.channels.map(c => { const l = base.filter(p => p.channelId === c.id && p.recon !== 'Not run'), a = sum(l, p => p.amount), b = sum(l, provider); return { cells: [U.chan(c.id), l.length, fmt.money(a), fmt.money(b), a - b ? '<b class="u-red">' + fmt.money(a - b) + '</b>' : '0.00', left.filter(p => p.channelId === c.id).length] }; })) }) +
        ui.card({ title: 'Imported statements', tight: true, body: U.table(['File', 'Imported by', 'Date', '>Rows', '>Matched'], D.imports.filter(i => dt.has(i.at)).map(i => ({ cells: ['<b>' + esc(i.file) + '</b>', esc(i.by), fmt.dateTime(i.at), i.rows, i.matched] })), 'No statements on these dates') }) + '</div>';
    }
  };
  P.action('recon.run', function () {
    const l = D.payments.filter(p => p.recon === 'Not run'); l.forEach(p => { p.recon = 'Matched'; });
    U.log('Ran reconciliation', 'payment', 'All channels', '—', l.length + ' matched'); P.render(); P.toast(l.length ? l.length + ' payments matched' : 'Everything is already checked');
  });
  P.action('recon.solve', d => U.form('Solve difference', '<div class="stack">' + ui.field({ label: 'What did you find?', id: 'rWhy', options: ['Provider file was late', 'Provider corrected the amount', 'Provider charge was taken off', 'Our record was corrected'] }) + ui.field({ label: 'Note', id: 'rNote', type: 'textarea' }) + '</div>', 'recon.solve.save', 'Save', { data: { id: d.id } }));
  P.action('recon.solve.save', function (d) {
    const p = U.get('payments', d.id), t = U.val('rNote'); if (!t) return U.bad('rNote', 'Write a note');
    U.log('Solved difference', 'payment', p.id, p.recon, U.val('rWhy')); p.recon = 'Solved'; p.notes.push({ text: U.val('rWhy') + '. ' + t, by: P.state.user.name, at: U.now() });
    P.closeModal(); P.render(); P.toast('Difference solved');
  });

  /* ---- Settlements ---- */
  P.views.settlements = {
    title: 'Settlements',
    render() {
      const f = P.filters('settle'), only = U.role() === 'CEP/CPE' ? 'ACC-CEP' : null;
      const accs = D.accounts.filter(a => !only || a.id === only), dt = U.dates('settle'), every = D.settlements.filter(s => !only || s.accountId === only), mine = every.filter(s => dt.has(s.to));
      const list = mine.filter(s => (!f.account || s.accountId === f.account) && (!f.status || s.status === f.status)).sort((a, b) => a.to < b.to ? 1 : -1);
      return U.head('Settlements', dt.html(every.map(s => s.to))) + '<div class="grid c2">' + accs.map(a => {
        const l = mine.filter(s => s.accountId === a.id), w = sum(l.filter(s => s.status === 'Waiting'), s => s.gross), done = sum(l.filter(s => s.status === 'Settled'), s => s.gross - s.charges);
        return ui.card({ title: esc(a.name), sub: esc(a.use), body: '<div class="u-split"><div><small>Settled</small><b>' + fmt.etb(done) + '</b></div><div><small>Waiting</small><b>' + fmt.etb(w) + '</b></div></div>' + ui.progRow(done + w ? done / (done + w) * 100 : 0) });
      }).join('') + '</div><div class="u-gap">' + U.listCard({ key: 'settle', selects: (only ? [] : [['account', 'All accounts', U.opt(D.accounts)]]).concat([['status', 'All statuses', ['Waiting', 'Settled']]]),
        cols: ['Batch', 'Account', 'Channel', '>Payments', '>Collected', '>Charges', '>To account', 'Status', '>'],
        rows: list.map(s => ({ cells: ['<b>' + s.id + '</b><small class="u-sub">Up to ' + fmt.date(s.to) + '</small>', esc(U.account(s.accountId).name), U.chan(s.channelId), s.count, fmt.money(s.gross), s.charges ? fmt.money(s.charges) : '—', '<b>' + fmt.money(s.gross - s.charges) + '</b>', ui.statusBadge(s.status) + (s.ref ? '<small class="u-sub">' + esc(s.ref) + ' · ' + fmt.date(s.settledAt) + '</small>' : ''), s.status === 'Waiting' && finance() ? U.act('Record', 'settle.open', { size: 'sm', data: { id: s.id } }) : ''] })) }) + '</div>';
    }
  };
  P.action('settle.open', d => { const s = U.get('settlements', d.id); U.form('Record settlement', '<div class="stack">' + ui.kv([['Account', esc(U.account(s.accountId).name)], ['Collected', fmt.etb(s.gross)]]) + ui.field({ label: 'Bank reference', id: 'stRef' }) + ui.field({ label: 'Charges (ETB)', id: 'stFee', type: 'number', min: 0, value: 0 }) + ui.field({ label: 'Date', id: 'stDate', type: 'date', value: D.TODAY }) + '</div>', 'settle.save', 'Save', { data: { id: s.id } }); });
  P.action('settle.save', function (d) {
    const s = U.get('settlements', d.id), ref = U.val('stRef'), fee = Number(U.val('stFee') || 0);
    if (!ref) return U.bad('stRef', 'Enter the bank reference');
    if (D.settlements.some(x => x.ref === ref)) return U.bad('stRef', 'This reference was already used');
    if (!(fee >= 0 && fee < s.gross)) return U.bad('stFee', 'Check the charges');
    Object.assign(s, { status: 'Settled', ref, charges: fee, settledAt: U.val('stDate') || D.TODAY });
    U.log('Recorded settlement', 'settlement', s.id, 'Waiting', 'Settled'); P.closeModal(); P.render(); P.toast('Settlement recorded');
  });

  /* ---- Refunds: Department → Academic Vice President → Finance ---- */
  U.canRefund = r => r.status === 'In approval' && (r.stage === 0 ? ['Department', 'Postgraduate', 'CEP/CPE'].includes(U.role()) && U.inScope(U.student(r.studentId)) : finance());
  P.views.refunds = {
    title: 'Refunds',
    render() {
      const f = P.filters('refunds'), dt = U.dates('refunds'), list = D.refunds.filter(r => dt.has(r.at) && U.inScope(U.student(r.studentId)) && (!f.status || r.status === f.status) && U.has(f.q, r.id, r.studentId, U.student(r.studentId).name, r.paymentId));
      return U.head('Refunds', dt.html(D.refunds.map(r => r.at)) + (finance() ? U.act('New refund', 'refund.new', { icon: 'plus' }) : '')) + U.listCard({ key: 'refunds', search: 'Student or reference', selects: [['status', 'All statuses', ['In approval', 'Refunded', 'Rejected']]],
        cols: ['Student', 'Reason', 'Asked on', 'Payment', 'Now with', 'Status', '>Amount'], rows: list.map(r => ({ act: 'refund.view', id: r.id, cells: [U.who(r.studentId), esc(r.reason), fmt.date(r.at), r.paymentId, r.status === 'In approval' ? U.STAGES[r.stage] : '—', ui.statusBadge(r.status), '<b>' + fmt.etb(r.amount) + '</b>'] })), empty: 'No refunds' });
    }
  };
  P.action('refund.view', function (d) {
    const r = U.get('refunds', d.id), p = U.get('payments', r.paymentId);
    P.drawer({ title: fmt.etb(r.amount), sub: r.id, body: '<div class="stack"><div>' + ui.statusBadge(r.status) + '</div>' + ui.kv([['Student', esc(U.student(r.studentId).name)], ['Fee', esc(p.name)], ['First payment', p.id + ' · ' + esc(p.providerRef)], ['Paid with', U.chan(p.channelId)], ['Reason', esc(r.reason)], ['Asked on', fmt.dateTime(r.at)], ['Evidence', esc(r.evidence || '—')]].concat(r.ref ? [['Refund reference', esc(r.ref)]] : [])) +
      ui.timeline(U.STAGES.map((s, i) => { const l = r.log[i]; return { label: s, done: !!l, date: l ? (l.no ? 'Rejected' : 'Approved') + ' · ' + esc(l.by) + ' · ' + fmt.date(l.at) : i === r.stage && r.status === 'In approval' ? 'Waiting' : '' }; })) + '</div>',
      footer: U.canRefund(r) ? U.act('Reject', 'refund.no', { variant: 'ghost', data: { id: r.id } }) + U.act(r.stage === 0 ? 'Approve' : r.stage === 1 ? 'Record AVP approval' : 'Record refund', 'refund.ok', { data: { id: r.id } }) : '' });
  });
  P.action('refund.new', function (d) {
    const list = D.payments.filter(p => p.status === 'Successful' && !D.refunds.some(r => r.paymentId === p.id && r.status !== 'Rejected'));
    if (d.id && !list.some(p => p.id === d.id)) return P.toast('This payment already has a refund', 'err');
    P.closeDrawer();
    U.form('New refund', '<div class="stack">' + ui.field({ label: 'Payment', id: 'rfPay', value: d.id, options: list.map(p => ({ value: p.id, label: U.student(p.studentId).name + ' · ' + p.name + ' · ' + fmt.etb(p.amount) })) }) + ui.field({ label: 'Reason', id: 'rfWhy', options: ['Paid twice', 'Withdrew', 'Dropped courses', 'Wrong fee selected', 'Other'] }) + '<div class="field"><label for="rfFile">Request letter</label><input type="file" id="rfFile"></div></div>', 'refund.save', 'Send for approval');
  });
  P.action('refund.save', function () {
    const p = U.get('payments', U.val('rfPay')), fl = document.getElementById('rfFile').files[0];
    if (!fl) return U.bad('rfFile', 'Add the request letter');
    const r = { id: 'RF-' + (701 + D.refunds.length), paymentId: p.id, studentId: p.studentId, amount: p.amount, reason: U.val('rfWhy'), at: U.now(), stage: 0, status: 'In approval', evidence: fl.name, ref: '', log: [] };
    D.refunds.unshift(r); U.log('Started refund', 'refund', r.id, '—', r.reason); P.closeModal(); P.render(); P.toast('Sent to the department');
  });
  P.action('refund.no', d => U.form('Reject this refund?', ui.field({ label: 'Reason', id: 'rfNo', type: 'textarea' }), 'refund.no.save', 'Reject', { danger: true, data: { id: d.id } }));
  P.action('refund.no.save', function (d) {
    const r = U.get('refunds', d.id); if (!U.val('rfNo')) return U.bad('rfNo', 'Write a reason');
    r.log[r.stage] = { by: P.state.user.name + ' · ' + U.val('rfNo'), at: D.TODAY, no: true }; r.status = 'Rejected';
    U.log('Rejected refund', 'refund', r.id, 'In approval', 'Rejected'); U.notify(r.studentId, 'Refund rejected', 'history', 'alert'); P.closeModal(); P.closeDrawer(); P.render(); P.toast('Refund rejected');
  });
  P.action('refund.ok', function (d) {
    const r = U.get('refunds', d.id);
    if (r.stage === 0) return next(r, P.state.user.name);
    U.form(r.stage === 1 ? 'Record AVP approval' : 'Record refund', '<div class="stack">' + ui.field({ label: r.stage === 1 ? 'Letter number' : 'Bank or wallet reference', id: 'rfRef' }) + (r.stage === 2 ? '<label class="u-check"><input type="checkbox" id="rfDrop"' + (r.reason === 'Paid twice' ? '' : ' checked') + '> The student no longer owes this fee</label>' : '') + '</div>', 'refund.ref', 'Save', { data: { id: r.id } });
  });
  P.action('refund.ref', function (d) {
    const r = U.get('refunds', d.id), ref = U.val('rfRef'); if (!ref) return U.bad('rfRef', 'Enter the number');
    if (r.stage === 1) return next(r, 'Letter ' + ref);
    const p = U.get('payments', r.paymentId), o = U.ob(p.obligationId);
    if (p.status !== 'Successful') return P.toast('This payment was already changed', 'err');
    if (document.getElementById('rfDrop').checked) { const cut = Math.min(o.amount, r.amount); o.amount -= cut; o.adj.push({ id: r.id, label: 'Refund', amount: -cut }); }
    r.ref = ref; r.status = 'Refunded'; U.setStatus(p, 'Refunded', r.reason);
    next(r, P.state.user.name);
  });
  function next(r, by) {
    U.log('Approved refund', 'refund', r.id, U.STAGES[r.stage], U.STAGES[r.stage + 1] || 'Refunded');
    r.log[r.stage] = { by, at: D.TODAY }; r.stage++;
    if (r.stage === 1) U.notify('Finance', 'Refund ' + r.id + ' needs AVP approval', 'refunds', 'refresh');
    P.closeModal(); P.closeDrawer(); P.render(); P.toast(r.status === 'Refunded' ? 'Refund recorded' : 'Sent to ' + U.STAGES[r.stage]);
  }
})();
