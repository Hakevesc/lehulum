/* Fees & categories, channels & accounts, users & roles, settings, audit trail. */
(function () {
  'use strict';
  const P = window.Portal, U = window.Uni, ui = P.ui, fmt = P.fmt, D = P.data, esc = ui.esc;
  const TYPES = ['Regular', 'Postgraduate', 'CEP/CPE', 'Remedial'];
  const sw = (on, label, act, data, off) => '<button type="button" role="switch" aria-checked="' + !!on + '" aria-label="' + esc(label) + '" class="u-switch"' + (off ? ' disabled' : '') + ' data-act="' + act + '"' + Object.keys(data).map(k => ' data-' + k + '="' + esc(data[k]) + '"').join('') + '><i></i></button>';
  const word = v => v ? 'On' : 'Off';
  /* Unit teams manage only their own categories; ICT manages all; Finance approves */
  const UNIT = { Postgraduate: 'Postgraduate Directorate', 'CEP/CPE': 'CEP/CPE' };
  const mayEdit = catId => U.role() === 'ICT Admin' || (!!UNIT[U.role()] && U.category(catId).unit === UNIT[U.role()]);
  /* Finance also sets up categories, but not their fees: it approves the prices */
  const mayCat = catId => U.role() === 'Finance' || mayEdit(catId);
  const cats = () => D.categories.filter(c => ['ICT Admin', 'Finance'].includes(U.role()) || mayEdit(c.id));
  const done = msg => { P.closeModal(); P.closeDrawer(); P.render(); P.toast(msg); };
  const waiting = f => D.changes.find(c => c.feeId === f.id && c.status === 'Waiting');

  P.views.fees = {
    title: 'Fees & categories',
    render() {
      const mine = cats(), ids = mine.map(c => c.id), ch = D.changes.filter(c => ids.includes(U.fee(c.feeId).categoryId)), wait = ch.filter(c => c.status === 'Waiting').length;
      const tab = P.tab('fees', U.role() === 'Finance' && wait ? 'changes' : 'fees'), f = P.filters('fees');
      const create = mine.some(c => mayEdit(c.id));
      let body;
      if (tab === 'fees') body = U.listCard({ key: 'fees', per: 20, search: 'Fee name', selects: mine.length > 1 ? [['cat', 'All categories', U.opt(mine)]] : [], cols: ['Fee', 'Category', 'Price type', 'Deadline', 'Status', '>Price'],
        rows: D.fees.filter(x => ids.includes(x.categoryId) && (!f.cat || x.categoryId === f.cat) && U.has(f.q, x.name)).map(x => { const w = waiting(x), next = x.history.find(h => h.effective > D.TODAY); return { act: 'fee.view', id: x.id, cells: ['<b>' + esc(x.name) + '</b>' + (x.parts > 1 ? '<small class="u-sub">Can be paid in ' + x.parts + ' parts</small>' : ''), esc(U.category(x.categoryId).name), x.kind, fmt.date(x.due), ui.statusBadge(word(x.on)), '<b>' + fmt.etb(x.amount) + '</b>' + (w ? '<small class="u-sub">' + fmt.money(w.to) + ' waiting</small>' : next ? '<small class="u-sub">' + fmt.money(next.amount) + ' from ' + fmt.date(next.effective) + '</small>' : '')] }; }) });
      else if (tab === 'cats') body = '<section class="card"><div class="card-body tight">' + U.table(['Category', 'For', 'Managed by', 'Account', '>Fees', 'On', '>'], mine.map(c => ({ cells: ['<b>' + esc(c.name) + '</b>', c.types.join(', '), esc(c.unit), esc(U.account(c.accountId).name), D.fees.filter(x => x.categoryId === c.id).length, sw(c.on, c.name, 'cat.toggle', { id: c.id }, !mayCat(c.id)), mayCat(c.id) ? '<div class="btn-row u-end">' + U.act('Edit', 'cat.edit', { variant: 'ghost', size: 'sm', data: { id: c.id } }) + U.act('Delete', 'cat.del', { variant: 'quiet', size: 'sm', data: { id: c.id } }) + '</div>' : ''] }))) + '</div></section>';
      else body = '<section class="card"><div class="card-body tight">' + U.table(['Fee', '>From', '>To', 'Starts', 'Asked by', 'Status', '>'], ch.map(c => ({ cells: ['<b>' + esc(U.fee(c.feeId).name) + '</b><small class="u-sub">' + esc(U.category(U.fee(c.feeId).categoryId).name) + '</small>', fmt.money(c.from), '<b>' + fmt.money(c.to) + '</b>', fmt.date(c.effective), esc(c.by) + '<small class="u-sub">' + fmt.dateTime(c.at) + '</small>', ui.statusBadge(c.status), c.status === 'Waiting' && U.role() === 'Finance' ? '<div class="btn-row u-end">' + U.act('Reject', 'chg.no', { variant: 'ghost', size: 'sm', data: { id: c.id } }) + U.act('Approve', 'chg.ok', { size: 'sm', data: { id: c.id } }) + '</div>' : ''] })), 'No price changes') + '</div></section>';
      return U.head('Fees & categories', U.act('New category', 'cat.edit', { variant: tab === 'cats' || !create ? '' : 'ghost', icon: 'plus' }) + (create ? U.act('New fee', 'fee.edit', { variant: tab === 'cats' ? 'ghost' : '', icon: 'plus' }) : '')) +
        U.tabbed([{ key: 'fees', label: 'Fees' }, { key: 'cats', label: 'Categories' }, { key: 'changes', label: 'Price changes', count: wait || undefined }], tab, 'fees', body);
    }
  };
  P.action('fee.view', function (d) {
    const f = U.fee(d.id), e = mayEdit(f.categoryId);
    P.drawer({ title: esc(f.name), sub: esc(U.category(f.categoryId).name), body: '<div class="stack">' + ui.kv([['Price', '<b>' + fmt.etb(f.amount) + '</b>'], ['Price type', f.kind], ['Deadline', fmt.date(f.due)], ['Parts', f.parts > 1 ? f.parts : 'Full payment'], ['Student can ask for it', f.request ? 'Yes' : 'No'], ['Status', ui.statusBadge(word(f.on))]]) +
      '<div><h4 class="u-h4">Price history</h4>' + ui.timeline(f.history.slice().sort((a, b) => a.effective < b.effective ? 1 : -1).map(h => ({ label: fmt.etb(h.amount), date: 'From ' + fmt.date(h.effective), body: esc(h.by), done: h.effective <= D.TODAY }))) + '</div></div>',
      footer: e ? U.act(f.on ? 'Turn off' : 'Turn on', 'fee.toggle', { variant: 'ghost', data: { id: f.id } }) + U.act('Edit', 'fee.edit', { variant: 'ghost', data: { id: f.id } }) + (waiting(f) ? '' : U.act('Change price', 'chg.new', { data: { id: f.id } })) : '' });
  });
  P.action('fee.toggle', d => { const f = U.fee(d.id); f.on = !f.on; U.log('Turned fee ' + word(f.on).toLowerCase(), 'fee', f.id, word(!f.on), word(f.on)); done('Fee is ' + word(f.on).toLowerCase()); });
  P.action('fee.edit', function (d) {
    const f = d.id ? U.fee(d.id) : { parts: 1, kind: 'Fixed' }; P.closeDrawer();
    U.form(d.id ? 'Edit fee' : 'New fee', '<div class="form-grid">' + ui.field({ label: 'Name', id: 'fName', value: f.name }) + ui.field({ label: 'Category', id: 'fCat', value: f.categoryId, options: U.opt(D.categories.filter(c => mayEdit(c.id))) }) + (d.id ? '' : ui.field({ label: 'Price (ETB)', id: 'fAmt', type: 'number', min: 1 })) + ui.field({ label: 'Price type', id: 'fKind', value: f.kind, options: ['Fixed', 'Variable'] }) + ui.field({ label: 'Deadline', id: 'fDue', type: 'date', value: f.due }) + ui.field({ label: 'Pay in', id: 'fParts', value: f.parts, options: [{ value: 1, label: 'Full payment' }, { value: 2, label: '2 parts' }, { value: 3, label: '3 parts' }] }) + '</div><label class="u-check"><input type="checkbox" id="fReq"' + (f.request ? ' checked' : '') + '> Students can ask for this themselves</label>', 'fee.save', 'Save', { wide: true, data: d.id ? { id: d.id } : {} });
  });
  P.action('fee.save', function (d) {
    const v = { name: U.val('fName'), categoryId: U.val('fCat'), kind: U.val('fKind'), due: U.val('fDue') || null, parts: Number(U.val('fParts')), request: document.getElementById('fReq').checked };
    if (!v.name) return U.bad('fName', 'Enter a name');
    if (D.fees.some(x => x.id !== d.id && x.categoryId === v.categoryId && x.name.toLowerCase() === v.name.toLowerCase())) return U.bad('fName', 'This fee already exists');
    if (d.id) { const f = U.fee(d.id), b = f.name + ' · ' + (f.due || 'no deadline'); Object.assign(f, v); U.log('Edited fee', 'fee', f.id, b, v.name + ' · ' + (v.due || 'no deadline')); return done('Fee saved'); }
    const amount = Number(U.val('fAmt')); if (!(amount > 0)) return U.bad('fAmt', 'Enter a price');
    const f = Object.assign({ id: 'FEE-' + (100 + D.fees.length), amount, currency: 'ETB', effective: D.TODAY, on: true, history: [{ amount, effective: D.TODAY, by: P.state.user.name, at: U.now() }] }, v);
    D.fees.push(f); U.log('Created fee', 'fee', f.id, '—', fmt.money(amount)); done('Fee created');
  });
  /* Price changes start on a date and never touch fees already given to students */
  P.action('chg.new', d => { const f = U.fee(d.id); P.closeDrawer(); U.form('Change price', '<div class="stack">' + ui.kv([['Fee', esc(f.name)], ['Price now', fmt.etb(f.amount)]]) + ui.field({ label: 'New price (ETB)', id: 'cAmt', type: 'number', min: 1 }) + ui.field({ label: 'Starts on', id: 'cDate', type: 'date', value: '2027-03-01' }) + ui.callout('Fees already given to students stay the same.') + '</div>', 'chg.save', D.settings.approveFees ? 'Send to Finance' : 'Save', { data: { id: f.id } }); });
  P.action('chg.save', function (d) {
    const f = U.fee(d.id), to = Number(U.val('cAmt')), date = U.val('cDate');
    if (!(to > 0) || to === f.amount) return U.bad('cAmt', 'Enter a different price');
    if (!date || date < D.TODAY) return U.bad('cDate', 'Pick today or a later date');
    const c = { id: 'CH-' + (40 + D.changes.length), feeId: f.id, from: f.amount, to, effective: date, by: P.state.user.name, at: U.now(), status: 'Waiting' };
    D.changes.unshift(c); U.log('Asked to change fee', 'fee', f.id, fmt.money(c.from), fmt.money(to));
    if (!D.settings.approveFees) apply(c); else U.notify('Finance', f.name + ' price change needs approval', 'fees', 'layers');
    done(D.settings.approveFees ? 'Sent to Finance' : 'Price saved');
  });
  function apply(c) { const f = U.fee(c.feeId); c.status = 'Approved'; f.history.push({ amount: c.to, effective: c.effective, by: c.by, at: c.at }); if (c.effective <= D.TODAY) f.amount = c.to; }
  P.action('chg.ok', d => { const c = U.get('changes', d.id); apply(c); U.log('Approved fee change', 'fee', c.feeId, fmt.money(c.from), fmt.money(c.to)); done('Price change approved'); });
  P.action('chg.no', d => { const c = U.get('changes', d.id); c.status = 'Rejected'; U.log('Rejected fee change', 'fee', c.feeId, fmt.money(c.to), fmt.money(c.from)); done('Price change rejected'); });

  P.action('cat.toggle', d => { const c = U.category(d.id); c.on = !c.on; U.log('Turned category ' + word(c.on).toLowerCase(), 'category', c.id, word(!c.on), word(c.on)); done(c.name + ' is ' + word(c.on).toLowerCase()); });
  P.action('cat.edit', function (d) {
    const own = UNIT[U.role()], c = d.id ? U.category(d.id) : { types: own ? [U.role()] : [], accountId: U.role() === 'CEP/CPE' ? 'ACC-CEP' : 'ACC-REG' };
    U.form(d.id ? 'Edit category' : 'New category', '<div class="stack">' + ui.field({ label: 'Name', id: 'kName', value: c.name }) + '<div class="field"><label>For</label><div class="u-checks">' + (own ? [U.role()] : TYPES).map(t => '<label class="u-check"><input type="checkbox" name="kType" value="' + t + '"' + (c.types.includes(t) ? ' checked' : '') + '> ' + t + '</label>').join('') + '</div></div>' + ui.field({ label: 'Managed by', id: 'kUnit', value: c.unit, options: own ? [own] : ['Finance', 'Registrar', 'Postgraduate Directorate', 'CEP/CPE'] }) + ui.field({ label: 'Money goes to', id: 'kAcc', value: c.accountId, options: U.opt(D.accounts) }) + '</div>', 'cat.save', 'Save', { data: d.id ? { id: d.id } : {} });
  });
  P.action('cat.save', function (d) {
    const v = { name: U.val('kName'), types: Array.from(document.querySelectorAll('[name=kType]:checked')).map(x => x.value), unit: U.val('kUnit'), accountId: U.val('kAcc') };
    if (!v.name) return U.bad('kName', 'Enter a name');
    if (D.categories.some(x => x.id !== d.id && x.name.toLowerCase() === v.name.toLowerCase())) return U.bad('kName', 'This category already exists');
    if (!v.types.length) return P.toast('Pick at least one student type', 'err');
    if (d.id) { const c = U.category(d.id), b = U.account(c.accountId).name; Object.assign(c, v); U.log('Edited category', 'category', c.id, b, U.account(v.accountId).name); }
    else { const c = Object.assign({ id: 'CAT-' + Date.now().toString(36).toUpperCase(), channels: ['MPESA'], on: true }, v); D.categories.push(c); U.log('Created category', 'category', c.id, '—', c.name); P._tabs.fees = 'cats'; }
    done(d.id ? 'Category saved' : 'Category created');
  });
  P.action('cat.del', function (d) {
    const c = U.category(d.id);
    if (D.fees.some(f => f.categoryId === c.id)) return P.toast('It still has fees. Turn it off instead.', 'err');
    U.form('Delete this category?', '<b>' + esc(c.name) + '</b>', 'cat.del.save', 'Delete', { danger: true, data: { id: c.id } });
  });
  P.action('cat.del.save', d => { const i = D.categories.findIndex(c => c.id === d.id); U.log('Deleted category', 'category', d.id, D.categories[i].name, '—'); D.categories.splice(i, 1); done('Category deleted'); });

  /* ---- Channels & accounts ---- */
  P.views.channels = {
    title: 'Channels & accounts',
    render() {
      const tab = P.tab('channels', 'list');
      const body = tab === 'list' ? U.table(['Channel', 'Type', 'How it is confirmed', 'Connection', 'On', '>'], D.channels.map(c => ({ cells: [U.chan(c.id), c.kind, c.confirm, ui.statusBadge(c.link), sw(c.on, c.name, 'chan.toggle', { id: c.id }), U.act('Edit', 'chan.edit', { variant: 'ghost', size: 'sm', data: { id: c.id } })] })))
        : tab === 'map' ? U.table(['Category'].concat(D.channels.map(c => esc(c.name)), ['Money goes to']), D.categories.map(k => ({ cells: ['<b>' + esc(k.name) + '</b>'].concat(D.channels.map(c => sw(k.channels.includes(c.id), k.name + ' with ' + c.name, 'map.toggle', { id: k.id, chan: c.id }, !c.on)), [esc(U.account(k.accountId).name)]) })))
        : U.table(['Account', 'Bank', 'Number', 'Use', 'Categories', '>'], D.accounts.map(a => ({ cells: ['<b>' + esc(a.name) + '</b>', esc(a.bank), '<span class="mono">' + esc(a.number) + '</span>', esc(a.use), D.categories.filter(c => c.accountId === a.id).map(c => esc(c.name)).join(', '), U.act('Edit', 'acc.edit', { variant: 'ghost', size: 'sm', data: { id: a.id } })] })));
      return U.head('Channels & accounts') + U.tabbed([{ key: 'list', label: 'Channels' }, { key: 'map', label: 'Channels by category' }, { key: 'accounts', label: 'Accounts' }], tab, 'channels', body);
    }
  };
  P.action('chan.toggle', d => { const c = U.channel(d.id); c.on = !c.on; U.log('Turned channel ' + word(c.on).toLowerCase(), 'channel', c.id, word(!c.on), word(c.on)); done(c.name + ' is ' + word(c.on).toLowerCase()); });
  P.action('map.toggle', d => { const k = U.category(d.id), i = k.channels.indexOf(d.chan), was = i >= 0; if (was) k.channels.splice(i, 1); else k.channels.push(d.chan); U.log('Changed channels of category', 'category', k.id, d.chan + ' ' + word(was), d.chan + ' ' + word(!was)); P.render(); P.toast('Saved'); });
  P.action('chan.edit', d => { const c = U.channel(d.id); U.form('Edit ' + esc(c.name), '<div class="stack">' + ui.field({ label: 'Name', id: 'chName', value: c.name }) + ui.field({ label: 'Provider ID', id: 'chPid', value: c.pid || '', placeholder: 'Given by the provider' }) + ui.field({ label: 'Connection', id: 'chLink', value: c.link, options: ['Connected', 'Testing', 'Statement file', 'Not connected'] }) + ui.field({ label: 'How it is confirmed', id: 'chConf', value: c.confirm, options: ['Automatic', 'Finance check'] }) + '</div>', 'chan.save', 'Save', { data: { id: c.id } }); });
  P.action('chan.save', function (d) {
    const c = U.channel(d.id), v = { name: U.val('chName'), pid: U.val('chPid'), link: U.val('chLink'), confirm: U.val('chConf') };
    if (!v.name) return U.bad('chName', 'Enter a name');
    if (v.confirm === 'Automatic' && ['Statement file', 'Not connected'].includes(v.link)) return U.bad('chConf', 'Automatic needs a live connection');
    U.log('Edited channel', 'channel', c.id, c.link + ' · ' + c.confirm, v.link + ' · ' + v.confirm); Object.assign(c, v); done('Channel saved');
  });
  P.action('acc.edit', d => { const a = U.account(d.id); U.form('Edit account', '<div class="stack">' + ui.field({ label: 'Name', id: 'acName', value: a.name }) + ui.field({ label: 'Bank', id: 'acBank', value: a.bank }) + ui.field({ label: 'Use', id: 'acUse', value: a.use }) + '</div>', 'acc.save', 'Save', { data: { id: a.id } }); });
  P.action('acc.save', d => { const a = U.account(d.id), v = { name: U.val('acName'), bank: U.val('acBank'), use: U.val('acUse') }; if (!v.name) return U.bad('acName', 'Enter a name'); U.log('Edited account', 'account', a.id, a.name + ' · ' + a.bank, v.name + ' · ' + v.bank); Object.assign(a, v); done('Account saved'); });

  /* ---- Users & roles ---- */
  const ROLES = { Finance: 'Payments, deposits, reconciliation, refunds, reports', Registrar: 'Students, clearance, fee adjustments, reports', Department: 'Own students, adjustments, first refund approval', Postgraduate: 'Postgraduate students, fees and reports', 'CEP/CPE': 'CEP/CPE students, fees, account and reports', 'ICT Admin': 'Students, fees, channels, users, settings, audit', Management: 'View only: dashboard, settlements, reports' };
  P.views.users = {
    title: 'Users & roles',
    render() {
      const tab = P.tab('users', 'list'), f = P.filters('users');
      return U.head('Users & roles', U.act('Add user', 'user.edit', { icon: 'plus' })) + U.tabbed([{ key: 'list', label: 'Users' }, { key: 'roles', label: 'Roles' }], tab, 'users', tab === 'roles'
        ? '<section class="card"><div class="card-body tight">' + U.table(['Role', 'Can use', '>Users'], Object.keys(ROLES).map(r => ({ cells: ['<b>' + r + '</b>', ROLES[r], D.users.filter(u => u.role === r && u.status === 'Active').length] }))) + '</div></section>'
        : U.listCard({ key: 'users', search: 'Name', selects: [['role', 'All roles', Object.keys(ROLES)]], cols: ['Name', 'Role', 'Sees', 'Last sign-in', 'Status', '>'], rows: D.users.filter(u => (!f.role || u.role === f.role) && U.has(f.q, u.name)).map(u => ({ cells: [ui.cellMain(esc(u.name), u.id, { avatar: u.name }), u.role, esc(u.scope), fmt.dateTime(u.last), ui.statusBadge(u.status), '<div class="btn-row u-end">' + U.act('Edit', 'user.edit', { variant: 'ghost', size: 'sm', data: { id: u.id } }) + (u.id === P.state.user.id ? '' : U.act(u.status === 'Active' ? 'Disable' : 'Enable', 'user.toggle', { variant: 'quiet', size: 'sm', data: { id: u.id } })) + '</div>'] })) }));
    }
  };
  P.action('user.edit', function (d) {
    const u = d.id ? U.get('users', d.id) : {};
    U.form(d.id ? 'Edit user' : 'Add user', '<div class="stack">' + ui.field({ label: 'Full name', id: 'uName', value: u.name }) + ui.field({ label: 'Role', id: 'uRole', value: u.role, options: Object.keys(ROLES) }) + ui.field({ label: 'Department', id: 'uDept', value: u.scope, options: D.departments }) + (d.id ? U.act('Send password reset', 'user.reset', { variant: 'ghost', icon: 'lock', data: { id: d.id } }) : '') + '</div>', 'user.save', d.id ? 'Save' : 'Add user', { data: d.id ? { id: d.id } : {}, onMount(el) { const r = el.querySelector('#uRole'), s = () => { el.querySelector('#uDept').closest('.field').hidden = r.value !== 'Department'; }; r.addEventListener('change', s); s(); } });
  });
  P.action('user.save', function (d) {
    const name = U.val('uName'), role = U.val('uRole'); if (name.split(/\s+/).length < 2) return U.bad('uName', 'Enter the full name');
    if (d.id === P.state.user.id && role !== P.state.user.role) return U.bad('uRole', 'You cannot change your own role');
    const scope = { Department: U.val('uDept'), Postgraduate: 'Postgraduate', 'CEP/CPE': 'CEP/CPE', 'ICT Admin': 'All settings', Management: 'View only' }[role] || 'All students';
    if (d.id) { const u = U.get('users', d.id); U.log('Edited user', 'user', u.id, u.role + ' · ' + u.scope, role + ' · ' + scope); Object.assign(u, { name, role, scope }); }
    else { const u = { id: 'U' + (D.users.length + 1), name, role, scope, status: 'Active', last: '—' }; D.users.push(u); U.log('Created user', 'user', u.id, '—', role + ' · ' + scope); }
    done('User saved');
  });
  P.action('user.reset', d => { U.log('Reset password', 'user', d.id, '—', 'Link sent'); done('Reset link sent'); });
  P.action('user.toggle', d => { const u = U.get('users', d.id), b = u.status; u.status = b === 'Active' ? 'Disabled' : 'Active'; U.log('Changed user status', 'user', u.id, b, u.status); done(u.name + ' is ' + u.status.toLowerCase()); });

  /* ---- Settings ---- */
  const row = (t, control) => '<div class="u-set"><b>' + t + '</b>' + control + '</div>';
  const pickSet = (key, opts) => '<select class="u-select" data-set="' + key + '" aria-label="' + key + '">' + opts.map(o => { const v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return '<option value="' + v + '"' + (String(D.settings[key]) === String(v) ? ' selected' : '') + '>' + l + '</option>'; }).join('') + '</select>';
  P.views.settings = {
    title: 'Settings',
    render() {
      const tab = P.tab('settings', 'general'), S = D.settings, card = b => '<section class="card"><div class="card-body tight">' + b + '</div></section>';
      const body = {
        general: () => card(row('Finance must approve price changes', sw(S.approveFees, 'Finance must approve price changes', 'set.toggle', { key: 'approveFees' })) + row('Reconcile', pickSet('reconEvery', ['Daily', 'Weekly', 'Monthly'])) + row('Receipt language', pickSet('receiptLang', ['English', 'Amharic', 'English and Amharic'])) + row('Payment reference looks like', '<span class="mono">' + esc(S.refFormat.replace('{number}', '260001')) + '</span>') + row('M-PESA loan message <small>Keep off until M-PESA approves the wording</small>', sw(S.loanMessage, 'M-PESA loan message', 'set.toggle', { key: 'loanMessage' }))),
        periods: () => card(U.table(['Semester', 'Starts', 'Ends', 'Add/drop ends', 'Status', '>'], D.periods.map(p => ({ cells: ['<b>' + p.name + '</b>', fmt.date(p.start), fmt.date(p.end), fmt.date(p.addDropEnd), ui.statusBadge(p.status), p.status === 'Closed' ? '' : U.act('Edit', 'per.edit', { variant: 'ghost', size: 'sm', data: { id: p.id } })] })))),
        courses: () => card(U.table(['Course', 'Department', '>Credits', '>Fee', '>'], D.courses.map(c => ({ cells: ['<b>' + esc(c.name) + '</b><small class="u-sub">' + c.id + '</small>', esc(c.dept), c.credits, fmt.etb(c.fee), U.act('Edit', 'crs.edit', { variant: 'ghost', size: 'sm', data: { id: c.id } })] })))),
        access: () => card(row('Shortest password', pickSet('minPassword', [[8, '8 characters'], [10, '10 characters'], [12, '12 characters']])) + row('Lock after', pickSet('maxAttempts', [[3, '3 wrong tries'], [5, '5 wrong tries']])) + row('Lock for', pickSet('lockMinutes', [[15, '15 minutes'], [30, '30 minutes'], [60, '1 hour']]))),
        messages: () => card(U.table(['Message', 'SMS', 'Email'], Object.keys(S.notify).map(k => ({ cells: ['<b>' + k + '</b>'].concat(['SMS', 'Email'].map(c => sw(S.notify[k].includes(c), k + ' by ' + c, 'msg.toggle', { key: k, chan: c }))) })))),
        links: () => card(U.table(['System', 'Status'], [['M-PESA', 'Connected'], ['Bank app', 'Connected'], ['Other wallet', 'Testing'], ['Bank statements', 'Statement file'], ['Oracle MIS', 'Not connected']].map(l => ({ cells: ['<b>' + l[0] + '</b>', ui.statusBadge(l[1])] }))))
      }[tab]();
      return U.head('Settings') + U.tabbed([{ key: 'general', label: 'General' }, { key: 'periods', label: 'Semesters' }, { key: 'courses', label: 'Courses' }, { key: 'access', label: 'Passwords' }, { key: 'messages', label: 'Messages' }, { key: 'links', label: 'Connections' }], tab, 'settings', body);
    },
    mount(el) { el.querySelectorAll('[data-set]').forEach(s => s.addEventListener('change', () => { const k = s.dataset.set, b = D.settings[k]; D.settings[k] = typeof b === 'number' ? Number(s.value) : s.value; U.log('Changed setting', 'setting', k, b, s.value); P.toast('Saved'); })); }
  };
  P.action('set.toggle', d => { const b = D.settings[d.key]; D.settings[d.key] = !b; U.log('Changed setting', 'setting', d.key, word(b), word(!b)); P.render(); P.toast('Saved'); });
  P.action('msg.toggle', d => { const l = D.settings.notify[d.key], i = l.indexOf(d.chan); if (i >= 0) l.splice(i, 1); else l.push(d.chan); U.log('Changed message setting', 'setting', d.key, d.chan + ' ' + word(i >= 0), d.chan + ' ' + word(i < 0)); P.render(); P.toast('Saved'); });
  P.action('per.edit', d => { const p = U.get('periods', d.id); U.form(p.name, '<div class="stack">' + ui.field({ label: 'Starts', id: 'pS', type: 'date', value: p.start }) + ui.field({ label: 'Ends', id: 'pE', type: 'date', value: p.end }) + ui.field({ label: 'Add/drop ends', id: 'pA', type: 'date', value: p.addDropEnd }) + '</div>', 'per.save', 'Save', { data: { id: p.id } }); });
  P.action('per.save', d => { const p = U.get('periods', d.id), s = U.val('pS'), e = U.val('pE'), a = U.val('pA'); if (!(s && e > s)) return U.bad('pE', 'Must be after the start'); if (!(a >= s && a <= e)) return U.bad('pA', 'Must be inside the semester'); U.log('Edited semester', 'period', p.name, p.addDropEnd, a); Object.assign(p, { start: s, end: e, addDropEnd: a }); done('Semester saved'); });
  P.action('crs.edit', d => { const c = U.get('courses', d.id); U.form(esc(c.name), '<div class="stack">' + ui.field({ label: 'Credits', id: 'cCr', type: 'number', min: 1, value: c.credits }) + ui.field({ label: 'Fee (ETB)', id: 'cFee', type: 'number', min: 0, value: c.fee }) + '</div>', 'crs.save', 'Save', { data: { id: c.id } }); });
  P.action('crs.save', d => { const c = U.get('courses', d.id), cr = Number(U.val('cCr')), fee = Number(U.val('cFee')); if (!(cr > 0)) return U.bad('cCr', 'Enter the credits'); if (!(fee > 0)) return U.bad('cFee', 'Enter a fee'); U.log('Edited course', 'course', c.id, fmt.money(c.fee), fmt.money(fee)); c.credits = cr; c.fee = fee; done('Course saved'); });

  /* ---- Audit ---- */
  function trail() { const f = P.filters('audit'), dt = U.dates('audit'); return D.audit.filter(a => dt.has(a.at) && (!f.role || a.role === f.role) && (!f.entity || a.entity === f.entity) && U.has(f.q, a.actor, a.action, a.entityId)); }
  P.views.audit = {
    title: 'Audit trail',
    render() {
      const f = P.filters('audit'), dt = U.dates('audit'), list = trail();
      return U.head('Audit trail', dt.html(D.audit.map(a => a.at)) + U.act('Export', 'audit.csv', { variant: 'ghost', icon: 'download' })) + U.listCard({ key: 'audit', per: 12, search: 'Person, action or record', selects: [['role', 'All roles', Array.from(new Set(D.audit.map(a => a.role)))], ['entity', 'All records', Array.from(new Set(D.audit.map(a => a.entity)))]], cols: ['When', 'Who', 'What', 'Record', 'Before', 'After'],
        rows: list.map(a => ({ cells: [fmt.dateTime(a.at), '<b>' + esc(a.actor) + '</b><small class="u-sub">' + esc(a.role) + '</small>', esc(a.action), esc(a.entity) + '<small class="u-sub">' + esc(a.entityId) + '</small>', esc(a.before), esc(a.after)] })) });
    }
  };
  P.action('audit.csv', () => U.csv('audit', ['When', 'Who', 'Role', 'What', 'Record', 'ID', 'Before', 'After'], trail().map(a => [a.at, a.actor, a.role, a.action, a.entity, a.entityId, a.before, a.after].map(esc))));
})();
