/* Business rules and shared pieces used by every screen. */
(function () {
  'use strict';
  const P = window.Portal, ui = P.ui, fmt = P.fmt, D = P.data, esc = ui.esc;
  const TONES = {
    Successful: 'success', Initiated: 'info', Refunded: 'violet', 'Under review': 'warn', Pending: 'warn', Unmatched: 'danger', Reversed: 'danger', Failed: 'danger',
    Paid: 'success', 'Partly paid': 'info', Unpaid: 'warn', Overdue: 'danger', 'Payment in progress': 'info',
    Cleared: 'success', 'Not cleared': 'danger', 'Not activated': 'neutral', Deactivated: 'danger', Disabled: 'danger', Enrolled: 'success', Withdrawn: 'danger',
    Waiting: 'warn', Settled: 'success', 'In approval': 'warn', Rejected: 'danger', Connected: 'success', Testing: 'warn', 'Statement file': 'info', 'Not connected': 'neutral',
    Current: 'success', Planned: 'info', Closed: 'neutral', On: 'success', Off: 'neutral', Matched: 'success', Variance: 'danger', Missing: 'danger', 'Not run': 'neutral', Solved: 'success'
  };
  const oldBadge = ui.statusBadge;
  ui.statusBadge = s => TONES[s] ? ui.badge(s, TONES[s]) : oldBadge(s);

  const get = (list, id) => D[list].find(x => x.id === id) || null;
  const sum = (a, f) => a.reduce((t, x) => t + (f ? f(x) : x), 0);
  const U = window.Uni = {
    get, sum,
    STAGES: ['Department', 'Academic Vice President', 'Finance'],
    COLORS: ['#FE353D', '#FF8A8F', '#FFC4C6', '#4A4A55', '#A9A9B4', '#D9D9DF', '#7C1D22'],
    now() { return D.TODAY + ' ' + new Date().toTimeString().slice(0, 5); },
    user() { return P.state.user; },
    role() { return P.state.user ? P.state.user.role : null; },
    student: id => get('students', id), channel: id => get('channels', id), category: id => get('categories', id), fee: id => get('fees', id), account: id => get('accounts', id),
    ob: id => get('obligations', id),

    /* ---- Ledger: balances always come from confirmed payments ---- */
    obPays: o => D.payments.filter(p => p.obligationId === o.id),
    paid: o => sum(D.payments.filter(p => p.obligationId === o.id && p.status === 'Successful'), p => p.amount),
    balance: o => Math.max(0, o.amount - U.paid(o)),
    waiting: o => D.payments.find(p => p.obligationId === o.id && ['Initiated', 'Pending', 'Under review'].includes(p.status) && !p.duplicateOf),
    obStatus(o) {
      const bal = U.balance(o);
      if (!o.amount) return 'Cancelled';
      if (!bal) return 'Paid';
      if (U.waiting(o)) return 'Payment in progress';
      if (o.due && o.due < D.TODAY) return 'Overdue';
      return U.paid(o) ? 'Partly paid' : 'Unpaid';
    },
    obs: s => D.obligations.filter(o => o.studentId === s.id),
    owed: s => sum(U.obs(s), U.balance),
    /* Clearance: every compulsory fee of the period is confirmed. Pending money never counts. */
    clearItems: s => U.obs(s).filter(o => !U.fee(o.feeId).request && U.fee(o.feeId).parts === 1),
    cleared: s => U.clearItems(s).length > 0 && U.clearItems(s).every(o => !U.balance(o)),

    /* ---- Who can see whom ---- */
    inScope(s) {
      const u = P.state.user;
      if (!s) return ['Finance', 'Management'].includes(u.role);
      if (u.role === 'Student') return s.id === u.id;
      if (u.role === 'Department') return s.dept === u.scope;
      if (u.role === 'Postgraduate') return s.type === 'Postgraduate';
      if (u.role === 'CEP/CPE') return s.type === 'CEP/CPE';
      return true;
    },
    students: () => D.students.filter(U.inScope),
    payments: () => D.payments.filter(p => U.inScope(p.studentId ? U.student(p.studentId) : null)),
    obligations: () => D.obligations.filter(o => U.inScope(U.student(o.studentId))),

    /* ---- Writes ---- */
    log: (action, entity, id, before, after) => P.store.log(action, entity, id, before, after),
    notify(to, title, go, icon) { D.notifications.unshift({ id: 'N' + Date.now() + Math.random(), to, title, at: U.now(), go, icon: icon || 'bell', fresh: true }); },
    newPayment(o, channelId, amount, extra) {
      const cat = U.category(o.categoryId);
      const p = Object.assign({ id: 'PAY-' + (50001 + D.payments.length), studentId: o.studentId, obligationId: o.id, categoryId: o.categoryId, name: o.name, amount, channelId, accountId: cat.accountId,
        status: 'Initiated', at: U.now(), payer: 'Student', providerRef: '', how: '', confirmedAt: null, by: '', evidence: '', notes: [], recon: '', reason: '' }, extra || {});
      D.payments.unshift(p);
      U.log('Started payment', 'payment', p.id, '—', p.status);
      return p;
    },
    /* The one place a payment becomes Successful. Returns an error text when it must not be posted. */
    confirm(p, how) {
      if (p.status === 'Successful') return 'Already confirmed';
      const o = U.ob(p.obligationId);
      if (!o) return 'Match it to a student first';
      if (p.providerRef && D.payments.some(x => x !== p && x.providerRef === p.providerRef && x.status === 'Successful')) return 'This bank reference is already used';
      if (p.amount > U.balance(o)) return 'Amount is more than the balance (' + fmt.etb(U.balance(o)) + ')';
      const before = p.status;
      Object.assign(p, { status: 'Successful', how, confirmedAt: U.now(), by: how === 'Finance check' ? P.state.user.name : '', recon: 'Not run', reason: '' });
      U.log('Confirmed payment', 'payment', p.id, before, 'Successful');
      U.notify(p.studentId, p.name + ' payment confirmed', 'history', 'checkCircle');
      if (how === 'Automatic') U.notify('Finance', U.student(p.studentId).name.split(' ').slice(0, 2).join(' ') + ' paid ' + fmt.etb(p.amount), 'payments', 'wallet');
      const cur = D.settlements.find(s => s.accountId === p.accountId && s.channelId === p.channelId && s.status === 'Waiting');
      if (cur) { cur.count++; cur.gross += p.amount; p.settlementId = cur.id; }
      else { const s = { id: 'STL-' + (301 + D.settlements.length), accountId: p.accountId, channelId: p.channelId, to: D.TODAY, count: 1, gross: p.amount, charges: 0, status: 'Waiting', ref: '', settledAt: null }; D.settlements.push(s); p.settlementId = s.id; }
      return null;
    },
    setStatus(p, status, reason) {
      const before = p.status; p.status = status; p.reason = reason || '';
      U.log('Changed payment status', 'payment', p.id, before, status);
      if (p.studentId) U.notify(p.studentId, p.name + ' payment: ' + status.toLowerCase(), 'history', 'alert');
    },

    /* ---- Pieces of screen ---- */
    head: (title, actions) => '<div class="page-head"><div><h1>' + title + '</h1></div>' + (actions ? '<div class="page-actions">' + actions + '</div>' : '') + '</div>',
    back: (view, label) => ui.btn(label, { variant: 'ghost', size: 'sm', icon: 'arrowLeft', data: { go: view } }),
    act: (label, act, o) => ui.btn(label, Object.assign({}, o, { data: Object.assign({ act }, (o || {}).data) })),
    kpis: list => '<div class="grid c4">' + list.map(ui.kpi).join('') + '</div>',
    chan(id) {
      const c = U.channel(id);
      return '<span class="u-chan">' + (c.logo ? '<img src="' + c.logo + '" alt="">' : '<i>' + P.icon(c.icon) + '</i>') + '<span>' + esc(c.name) + '</span></span>';
    },
    who(sid, short) { const s = sid && U.student(sid); return s ? ui.cellMain(esc(short ? s.name.split(' ').slice(0, 2).join(' ') : s.name), s.id, { avatar: s.name }) : ui.cellMain('No student', 'Needs matching'); },
    /* Tab strip and its content in one card, as in the Income Protection portal */
    tabbed: (items, active, key, body) => '<section class="card tab-panel u-tabbed">' + ui.tabs(items, active, key) + '<div class="tp-body">' + body + '</div></section>',
    /* rows: [{go,id,act,cells:[html]}] */
    table(cols, rows, empty) {
      return '<div class="table-wrap"><table class="tbl"><thead><tr>' + cols.map(c => '<th class="' + (/^>/.test(c) ? 'right' : '') + '">' + c.replace(/^>/, '') + '</th>').join('') + '</tr></thead><tbody>' +
        (rows.length ? rows.map(r => '<tr' + (r.go ? ' class="clickable" tabindex="0" data-go="' + r.go + '" data-id="' + esc(r.id) + '"' : r.act ? ' class="clickable" tabindex="0" data-act="' + r.act + '" data-id="' + esc(r.id) + '"' : '') + '>' +
          r.cells.map((c, i) => '<td class="' + (/^>/.test(cols[i]) ? 'right' : '') + '">' + c + '</td>').join('') + '</tr>').join('')
          : '<tr><td colspan="' + cols.length + '">' + ui.empty(empty || 'Nothing here') + '</td></tr>') + '</tbody></table></div>';
    },
    /* Filter bar + table + pager in one card */
    listCard(o) {
      const f = P.filters(o.key), per = o.per || 10;
      const page = Math.min(f.page || 1, Math.max(1, Math.ceil(o.rows.length / per)));
      return '<section class="card u-list"><div class="u-bar">' + ui.filters({ key: o.key, search: o.search && { value: f.q, placeholder: o.search }, selects: (o.selects || []).map(s => ({ key: s[0], value: f[s[0]] || '', options: [{ value: '', label: s[1] }].concat(s[2]) })), right: o.right }) + '</div>' +
        '<div class="card-body tight">' + U.table(o.cols, o.rows.slice((page - 1) * per, page * per), o.empty || 'No matches') + ui.pager({ total: o.rows.length, page, per, key: o.key }) + '</div></section>';
    },
    has: (q, ...vals) => !q || vals.join(' ').toLowerCase().includes(String(q).trim().toLowerCase()),
    opt: (list, label) => list.map(x => ({ value: x.id, label: label ? label(x) : x.name })),
    val: id => ((document.getElementById(id) || {}).value || '').trim(),
    /* Mark a field wrong and say why. Returns false so callers can `return U.bad(...)`. */
    bad(id, msg) {
      const el = document.getElementById(id), box = el && el.closest('.field');
      if (!box) { P.toast(msg, 'err'); return false; }
      box.classList.add('error');
      let e = box.querySelector('.err'); if (!e) { e = document.createElement('span'); e.className = 'err'; e.setAttribute('role', 'alert'); box.appendChild(e); }
      e.textContent = msg; el.focus(); return false;
    },
    form(title, body, action, label, o) {
      o = o || {};
      P.modal({ title, wide: o.wide, body: body, footer: ui.btn('Cancel', { variant: 'ghost', attrs: 'data-close="1"' }) + U.act(label, action, { variant: o.danger ? 'danger' : '', data: o.data }), onMount: o.onMount });
    },
    csv(name, cols, rows) {
      const strip = h => { const d = document.createElement('div'); d.innerHTML = String(h).replace(/<\/(b|small|span)>/g, ' '); return d.textContent.replace(/\s+/g, ' ').trim(); };
      const cell = v => { let t = strip(v); if (/^[=+@]|^-(?!\d)/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\ufeff' + [cols.map(c => c.replace(/^>/, ''))].concat(rows).map(r => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
      a.download = name + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      P.toast('File downloaded');
    },

    receipt(p) {
      const s = U.student(p.studentId), c = U.channel(p.channelId);
      const live = p.status === 'Successful';
      P.modal({
        title: 'Receipt',
        body: '<div class="u-receipt" id="receipt"><div class="u-rc-top"><img src="../assets/M-PESA-red-logo.svg" alt="M-PESA"><b>Dire Dawa University</b></div>' +
          '<div class="u-rc-amt">' + ui.statusBadge(p.status) + '<strong>' + fmt.etb(p.amount) + '</strong><span>' + esc(p.name) + '</span></div>' +
          ui.kv([['Receipt no.', p.id], ['Student', esc(s.name)], ['Student ID', s.id], ['Category', esc(U.category(p.categoryId).name)], ['Paid with', esc(c.name)], ['Payment reference', p.providerRef || '—'],
            ['University reference', U.ob(p.obligationId).ref], ['Date', fmt.dateTime(p.confirmedAt || p.at)], ['Confirmed by', p.how === 'Finance check' ? 'Finance office' : 'Payment provider'], ['Paid by', p.payer]]) + '</div>',
        footer: ui.btn('Close', { variant: 'ghost', attrs: 'data-close="1"' }) + U.act(live ? 'Download' : 'Print', 'receipt.print', { icon: 'download' })
      });
    }
  };
  P.action = (n, f) => { (P.actions = P.actions || {})[n] = f; };
  P.tab = (k, d) => { P._tabs = P._tabs || {}; if (P._tabs[k] === undefined) P._tabs[k] = d; return P._tabs[k]; };
  P.setTab = (k, v) => { P.tab(k); P._tabs[k] = v; P.render(); };
  P.action('receipt.open', d => U.receipt(get('payments', d.id)));
  P.action('receipt.print', () => window.print());
})();
/* Small CSV reader: quoted values, commas inside quotes, header row → objects with lower-case keys. */
window.Portal.parseCsv = function (text) {
  const rows = []; let row = [], cur = '', q = false;
  text = String(text).replace(/^\ufeff/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const head = (rows.shift() || []).map(h => h.trim().toLowerCase());
  return rows.filter(r => r.some(v => v.trim())).map(r => { const o = {}; head.forEach((h, i) => { o[h] = (r[i] || '').trim(); }); return o; });
};
