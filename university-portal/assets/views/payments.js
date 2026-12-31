/* All payments, and the queue of deposits Finance must check or match. */
(function () {
  'use strict';
  const P = window.Portal, U = window.Uni, ui = P.ui, fmt = P.fmt, D = P.data, esc = ui.esc;
  const finance = () => U.role() === 'Finance';
  const newest = l => l.slice().sort((a, b) => a.at < b.at ? 1 : -1);

  /* What the list shows is also what Export saves */
  function found() {
    const f = P.filters('payments'), dt = U.dates('payments');
    return newest(U.payments().filter(p => dt.has(p.at) && (!f.status || p.status === f.status) && (!f.channel || p.channelId === f.channel) && (!f.category || p.categoryId === f.category) && (!f.how || p.how === f.how) &&
      U.has(f.q, p.id, p.providerRef, p.studentId, p.studentId && U.student(p.studentId).name, p.obligationId && U.ob(p.obligationId).ref, p.amount, p.at.slice(0, 10))));
  }

  P.views.payments = {
    title: 'Payments',
    render() {
      const f = P.filters('payments'), dt = U.dates('payments'), list = found();
      return U.head('Payments', dt.html(U.payments().map(p => p.at)) + U.act('Export', 'payments.csv', { variant: 'ghost', icon: 'download' })) + U.listCard({
        key: 'payments', search: 'Student, reference, amount or date', selects: [['status', 'All statuses', ['Initiated', 'Pending', 'Under review', 'Unmatched', 'Successful', 'Failed', 'Reversed', 'Refunded']], ['channel', 'All channels', U.opt(D.channels)], ['category', 'All categories', U.opt(D.categories)], ['how', 'Any confirmation', ['Automatic', 'Finance check']]],
        cols: ['Student', 'Fee', 'Paid with', 'Confirmed by', 'Date', 'Status', '>Amount'],
        rows: list.map(p => ({ act: 'pay.view', id: p.id, cells: [U.who(p.studentId), esc(p.name) + '<small class="u-sub">' + p.id + '</small>', U.chan(p.channelId), p.how || '—', fmt.dateTime(p.at), ui.statusBadge(p.status), '<b>' + fmt.etb(p.amount) + '</b>'] })) });
    }
  };
  P.action('payments.csv', () => U.csv('payments', ['Payment', 'Student ID', 'Student', 'Fee', 'Channel', 'Bank or wallet reference', 'Confirmed by', 'Date', 'Status', 'Amount'],
    found().map(p => [p.id, p.studentId || '', p.studentId ? esc(U.student(p.studentId).name) : '', esc(p.name), U.channel(p.channelId).name, esc(p.providerRef), p.how, p.at, p.status, p.amount])));

  /* ---- One payment ---- */
  P.action('pay.view', d => view(U.get('payments', d.id)));
  function view(p) {
    const s = p.studentId && U.student(p.studentId), o = p.obligationId && U.ob(p.obligationId), dup = p.duplicateOf && U.get('payments', p.duplicateOf);
    let foot = '';
    if (finance()) {
      if (p.status === 'Unmatched') foot = U.act('Match to student', 'verify.match', { data: { id: p.id } });
      else if (dup && p.status === 'Under review') foot = U.act('Not a duplicate', 'verify.notdup', { variant: 'ghost', data: { id: p.id } }) + U.act('Mark as duplicate', 'verify.dup', { data: { id: p.id } });
      else if (p.status === 'Under review') foot = U.act('Reject', 'verify.reject', { variant: 'ghost', data: { id: p.id } }) + U.act('Confirm payment', 'verify.ok', { data: { id: p.id } });
      else if (p.status === 'Pending') foot = U.act('Ask provider for status', 'pay.poll', { icon: 'refresh', data: { id: p.id } });
      else if (p.status === 'Successful') foot = U.act('Receipt', 'receipt.open', { variant: 'ghost', icon: 'file', data: { id: p.id } }) + U.act('Start refund', 'refund.new', { variant: 'ghost', data: { id: p.id } });
    } else if (p.status === 'Successful') foot = U.act('Receipt', 'receipt.open', { variant: 'ghost', icon: 'file', data: { id: p.id } });
    P.drawer({
      title: fmt.etb(p.amount), sub: p.id,
      body: '<div class="stack"><div>' + ui.statusBadge(p.status) + (p.reason ? ' <span class="muted small">' + esc(p.reason) + '</span>' : '') + '</div>' +
        (s ? '<button class="list-row u-rowbtn u-boxed" data-go="students" data-id="' + s.id + '">' + ui.av(s.name) + '<span class="li-main"><b>' + esc(s.name) + '</b><small>' + s.id + ' · ' + esc(s.dept) + '</small></span>' + P.icon('chevron') + '</button>' : '') +
        ui.kv([['Fee', esc(p.name)], ['Paid with', U.chan(p.channelId)], ['Bank or wallet ref.', '<span class="mono">' + esc(p.providerRef || '—') + '</span>'], ['University ref.', o ? o.ref : '—']].concat(p.narration ? [['Bank note', esc(p.narration)]] : [], [['Started', fmt.dateTime(p.at)], ['Confirmed', p.confirmedAt ? fmt.dateTime(p.confirmedAt) : '—'], ['Confirmed by', p.how ? p.how + (p.by ? ' · ' + esc(p.by) : '') : '—'], ['Paid by', esc(p.payer)], ['Account', esc(U.account(p.accountId).name)], ['Settlement', p.settlementId || '—']])) +
        (dup ? ui.callout('Looks the same as ' + dup.id + ', confirmed ' + fmt.dateTime(dup.confirmedAt) + '.', { tone: 'warn', icon: 'alert' }) : '') +
        (p.evidence ? '<div class="u-file">' + P.icon('file') + '<span><b>' + esc(p.evidence) + '</b><small>Sent by student. Not proof of payment.</small></span></div>' : '') +
        (p.notes.length ? '<div class="list">' + p.notes.map(n => '<div class="list-row"><div class="li-main"><b>' + esc(n.text) + '</b><small>' + esc(n.by) + ' · ' + fmt.dateTime(n.at) + (n.file ? ' · ' + esc(n.file) : '') + '</small></div></div>').join('') + '</div>' : '') +
        (finance() ? U.act('Add note', 'pay.note', { variant: 'ghost', size: 'sm', icon: 'plus', data: { id: p.id } }) : '') + '</div>',
      footer: foot
    });
  }
  const noteField = '<div class="stack">' + ui.field({ label: 'Note', id: 'note', type: 'textarea' }) + '<div class="field"><label for="noteFile">Attach a file (optional)</label><input type="file" id="noteFile"></div></div>';
  const addNote = p => { const t = U.val('note'), fl = document.getElementById('noteFile'); if (t) { p.notes.push({ text: t, by: P.state.user.name, at: U.now(), file: fl && fl.files[0] ? fl.files[0].name : '' }); U.log('Added note', 'payment', p.id); } return t; };
  const finish = msg => { P.closeModal(); P.closeDrawer(); P.render(); P.toast(msg); };
  P.action('pay.note', d => U.form('Add note', noteField, 'pay.note.save', 'Save', { data: { id: d.id } }));
  P.action('pay.note.save', d => { const p = U.get('payments', d.id); if (!addNote(p)) return U.bad('note', 'Write a note'); P.closeModal(); view(p); });
  P.action('pay.poll', d => { U.log('Asked provider for status', 'payment', d.id); P.toast('No answer from the provider yet. Still pending.'); });

  /* ---- Deposits to check ---- */
  P.views.verify = {
    title: 'Check deposits',
    render() {
      const slips = D.payments.filter(p => p.status === 'Under review' && !p.duplicateOf), lost = D.payments.filter(p => p.status === 'Unmatched'), dups = D.payments.filter(p => p.status === 'Under review' && p.duplicateOf), stuck = D.payments.filter(p => p.status === 'Pending' || p.status === 'Initiated');
      const tab = P.tab('verify', 'slips'), list = newest({ slips, lost, dups, stuck }[tab]);
      const cols = tab === 'lost' ? ['Bank note', 'Paid with', 'Bank reference', 'Date', '>Amount', '>'] : ['Student', 'Fee', 'Paid with', 'Reference', 'Date', '>Amount', '>'];
      const btn = p => tab === 'lost' ? U.act('Match', 'verify.match', { size: 'sm', data: { id: p.id } }) : ui.btn('Open', { variant: 'ghost', size: 'sm', data: { act: 'pay.view', id: p.id } });
      return U.head('Check deposits', U.act('Import bank statement', 'stmt.open', { icon: 'upload' })) + U.tabbed([{ key: 'slips', label: 'Deposit slips', count: slips.length }, { key: 'lost', label: 'No student', count: lost.length }, { key: 'dups', label: 'Duplicates', count: dups.length }, { key: 'stuck', label: 'Still pending', count: stuck.length }], tab, 'verify', U.table(cols, list.map(p => ({ act: 'pay.view', id: p.id, cells: (tab === 'lost' ? ['<b>' + esc(p.narration) + '</b>'] : [U.who(p.studentId), esc(p.name)]).concat([U.chan(p.channelId), '<span class="mono">' + esc(p.providerRef || '—') + '</span>', fmt.dateTime(p.at), '<b>' + fmt.etb(p.amount) + '</b>', btn(p)]) })), 'Nothing to check'));
    }
  };
  P.action('verify.ok', d => { const p = U.get('payments', d.id); U.form('Confirm this payment?', ui.kv([['Amount', '<b>' + fmt.etb(p.amount) + '</b>'], ['Bank reference', esc(p.providerRef)]]) + '<label class="u-check"><input type="checkbox" id="seen"> I found this money in the bank record</label>' + noteField, 'verify.ok.save', 'Confirm', { data: { id: p.id } }); });
  P.action('verify.ok.save', d => {
    const p = U.get('payments', d.id);
    if (!document.getElementById('seen').checked) return P.toast('Check the bank record first', 'err');
    const err = U.confirm(p, 'Finance check'); if (err) return P.toast(err, 'err');
    addNote(p); finish('Payment confirmed');
  });
  P.action('verify.reject', d => U.form('Reject this deposit?', '<div class="stack">' + ui.field({ label: 'Reason', id: 'why', options: ['Money not in bank record', 'Slip is not readable', 'Wrong amount', 'Wrong account'] }) + noteField + '</div>', 'verify.reject.save', 'Reject', { danger: true, data: { id: d.id } }));
  P.action('verify.reject.save', d => { const p = U.get('payments', d.id); U.setStatus(p, 'Failed', U.val('why')); addNote(p); finish('Deposit rejected'); });
  P.action('verify.dup', d => { U.setStatus(U.get('payments', d.id), 'Reversed', 'Duplicate'); finish('Marked as duplicate'); });
  P.action('verify.notdup', d => { const p = U.get('payments', d.id); p.duplicateOf = null; p.reason = ''; U.log('Cleared duplicate flag', 'payment', p.id); finish('Moved to deposit slips'); });

  /* Match a deposit that has no student: only fees with the right account and enough balance can be picked */
  P.action('verify.match', function (d) {
    const p = U.get('payments', d.id);
    P.closeDrawer();
    U.form('Match ' + fmt.etb(p.amount), '<div class="stack">' + ui.callout(esc(p.narration)) + ui.field({ label: 'Student name or ID', id: 'mq', placeholder: 'Type to search' }) + '<div id="mres" class="u-pick" role="radiogroup" aria-label="Fees"></div>' + noteField + '</div>', 'verify.match.save', 'Match and confirm', { data: { id: p.id }, onMount(el) {
      const draw = () => {
        const q = el.querySelector('#mq').value;
        const obs = D.obligations.filter(o => U.balance(o) >= p.amount && !U.waiting(o) && U.category(o.categoryId).accountId === p.accountId && U.has(q, o.studentId, U.student(o.studentId).name)).sort((a, b) => (U.balance(a) === p.amount ? 0 : 1) - (U.balance(b) === p.amount ? 0 : 1)).slice(0, 5);
        el.querySelector('#mres').innerHTML = obs.length ? obs.map(o => '<label class="u-check"><input type="radio" name="mob" value="' + o.id + '"> <span><b>' + esc(U.student(o.studentId).name) + '</b><small>' + o.studentId + ' · ' + esc(o.name) + ' · owes ' + fmt.etb(U.balance(o)) + '</small></span></label>').join('') : '<span class="muted small">No student owes this amount</span>';
      };
      el.querySelector('#mq').addEventListener('input', draw); draw();
    } });
  });
  P.action('verify.match.save', function (d) {
    const p = U.get('payments', d.id), r = document.querySelector('input[name=mob]:checked');
    if (!r) return P.toast('Pick a student', 'err');
    const o = U.ob(r.value), undo = { studentId: null, obligationId: null, categoryId: null, name: p.name };
    Object.assign(p, { studentId: o.studentId, obligationId: o.id, categoryId: o.categoryId, name: o.name });
    const err = U.confirm(p, 'Finance check');
    if (err) { Object.assign(p, undo); return P.toast(err, 'err'); }
    addNote(p); finish('Matched and confirmed');
  });

  /* ---- Bank statement import (CSV: date, reference, note, amount) ---- */
  let stmt = null;
  P.action('stmt.open', function () {
    stmt = null;
    U.form('Import bank statement', '<div class="stack">' + ui.field({ label: 'Account', id: 'sAcc', options: U.opt(D.accounts) }) + '<div class="field"><label for="sFile">CSV file</label><input type="file" id="sFile" accept=".csv"><small>Columns: date, reference, note, amount</small></div>' + U.act('Use a sample file', 'stmt.sample', { variant: 'ghost', size: 'sm', icon: 'file' }) + '<div id="sOut"></div></div>', 'stmt.save', 'Import', { onMount(el) {
      el.querySelector('#sFile').addEventListener('change', e => { const f = e.target.files[0]; if (f) f.text().then(t => read(f.name, t)); });
    } });
  });
  P.action('stmt.sample', function () {
    const slips = D.payments.filter(p => p.status === 'Under review' && !p.duplicateOf).slice(0, 3), used = D.payments.find(p => p.status === 'Successful' && p.how === 'Finance check');
    read('sample-statement.csv', 'date,reference,note,amount\n' + slips.map(p => '2026-12-04,' + p.providerRef + ',' + U.ob(p.obligationId).ref + ',' + p.amount).join('\n') + (used ? '\n2026-12-04,' + used.providerRef + ',REPEAT LINE,' + used.amount : '') + '\n2026-12-04,FT99120' + D.payments.length + ',FEE PAYMENT,200');
  });
  function read(name, text) {
    const seen = {};
    const rows = P.parseCsv(text).map(r => {
      const ref = (r.reference || '').toUpperCase(), amount = Number(String(r.amount || '').replace(/,/g, ''));
      const hit = D.payments.find(p => p.providerRef === ref);
      let res = 'New, no student';
      if (!ref || !(amount > 0)) res = 'Not readable'; else if (seen[ref] || (hit && hit.status !== 'Under review')) res = 'Already recorded'; else if (hit) res = hit.amount === amount ? 'Matched' : 'Amount differs';
      seen[ref] = 1; return { ref, amount, note: r.note || '', date: r.date || D.TODAY, res, hit };
    });
    stmt = { name, rows };
    const tone = { Matched: 'success', 'New, no student': 'warn', 'Already recorded': 'neutral', 'Amount differs': 'danger', 'Not readable': 'danger' };
    document.getElementById('sOut').innerHTML = rows.length ? U.table(['Reference', '>Amount', 'Result'], rows.map(r => ({ cells: ['<span class="mono">' + esc(r.ref || '—') + '</span>', fmt.money(r.amount), ui.badge(r.res, tone[r.res])] }))) : ui.callout('No rows found. Check the column names.', { tone: 'warn' });
  }
  P.action('stmt.save', function () {
    if (!stmt || !stmt.rows.length) return P.toast('Choose a file first', 'err');
    const accountId = U.val('sAcc'); let m = 0, un = 0, held = 0;
    stmt.rows.forEach(r => {
      if (r.res === 'Matched' && r.hit.accountId === accountId && !U.confirm(r.hit, 'Finance check')) m++;
      else if (r.res === 'New, no student') { un++; D.payments.unshift({ id: 'PAY-' + (50001 + D.payments.length), studentId: null, obligationId: null, categoryId: null, name: 'Not matched', amount: r.amount, channelId: 'TRANSFER', accountId, status: 'Unmatched', at: r.date + ' 00:00', payer: 'Unknown', providerRef: r.ref, narration: r.note, how: '', confirmedAt: null, by: '', evidence: '', notes: [], recon: '', reason: '' }); }
      else held++;
    });
    D.imports.unshift({ id: 'IM-' + (13 + D.imports.length), file: stmt.name, at: U.now(), by: P.state.user.name, rows: stmt.rows.length, matched: m });
    U.log('Imported bank statement', 'statement', stmt.name, stmt.rows.length + ' rows', m + ' matched');
    finish(m + ' confirmed · ' + un + ' need a student · ' + held + ' skipped');
  });
})();
