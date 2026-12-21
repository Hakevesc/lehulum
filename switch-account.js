/* Switch account: a bottom sheet on the Account tab (Account.html).
   Linked accounts (max 3) with the active one marked; tap another to switch at once.
   + Add account: number → 6-digit code → that account's PIN (shared PIN screen) → linked.
   ⋯ on a row → Remove → PIN → removed (the active account can't be removed).
   Data: sessionStorage.mpesaAccounts + activeAccount, read by active-account.js on Home. */
(function () {
  const KEY = 'mpesaAccounts', ACTIVE = 'activeAccount', MAX = 3;
  const MAIN = { id: 'main', name: 'Hana Kagnew', phone: '711293882', balance: '12,580.00', photo: 'assets/avatars/avatar-1.png' };
  const KNOWN = { '712345678': 'Beth Obura', '713456789': 'Sara Tesfaye', '714567890': 'Daniel Bekele', '715678901': 'Hana Girma', '716789012': 'Yonas Alemu' };
  const NAMES = ['Selam Tadesse', 'Abebe Kebede', 'Kidist Alemu'];
  const load = () => { let a = []; try { a = JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch (e) {} return a.length ? a : [MAIN]; };
  const save = a => sessionStorage.setItem(KEY, JSON.stringify(a));
  const activeId = () => sessionStorage.getItem(ACTIVE) || 'main';
  const mask = p => '0' + p.slice(0, 1) + '•• ••• ' + p.slice(-3);
  const ini = n => n.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const face = a => a.photo ? `<img src="${a.photo}" alt="">` : ini(a.name);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CHECK = '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>';
  const DOTS = '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>';

  const css = `
  .sa-scrim{position:absolute;inset:0;z-index:300;background:rgba(0,0,0,.42);opacity:0;visibility:hidden;transition:opacity .22s,visibility .22s}
  .sa-scrim.show{opacity:1;visibility:visible}
  .sa-sheet{position:absolute;left:0;right:0;bottom:0;z-index:301;max-height:86%;overflow-y:auto;background:#FFF;border-radius:28px 28px 0 0;padding:10px 16px 22px;transform:translateY(100%);transition:transform .28s cubic-bezier(.2,.8,.2,1);font-family:Switzer,sans-serif;color:#1C1C21}
  .sa-sheet.show{transform:none}
  .sa-grip{width:40px;height:4px;border-radius:2px;background:#D8D8DE;margin:0 auto 14px}
  .sa-title{font-size:16px;font-weight:700;margin:0 4px 12px}
  .sa-row{display:flex;align-items:center;gap:12px;width:100%;padding:12px 4px;border:0;background:none;font-family:inherit;text-align:left;cursor:pointer}
  .sa-row+.sa-row{border-top:1px solid #F1F1F4}
  .sa-av{width:42px;height:42px;border-radius:50%;background:#FFE4E5;color:#FE353D;display:grid;place-items:center;font-size:13px;font-weight:700;flex-shrink:0}
  .sa-row>span:not(.sa-av){flex:1;min-width:0}
  .sa-av img{width:100%;height:100%;border-radius:50%;object-fit:cover}
  .sa-row b{display:block;font-size:14px;font-weight:600}
  .sa-row small{display:block;margin-top:2px;font-size:12px;color:#7C7C87}
  .sa-on{font-style:normal;display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;color:#FE353D}
  .sa-on i{width:18px;height:18px;border-radius:50%;background:#FFE4E5;display:grid;place-items:center}
  .sa-on svg{width:11px;height:11px;stroke:#FE353D;stroke-width:3;fill:none;stroke-linecap:round;stroke-linejoin:round}
  .sa-dots{width:32px;height:32px;border:0;border-radius:50%;background:#F5F5F7;display:grid;place-items:center;cursor:pointer;flex-shrink:0}
  .sa-dots svg{width:16px;height:16px;fill:#55555E}
  .sa-add{width:100%;height:46px;margin-top:8px;border:1.5px dashed #F7C6CA;border-radius:14px;background:#FFF8F8;color:#FE353D;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer}
  .sa-btn{width:100%;height:52px;margin-top:14px;border:0;border-radius:14px;background:#FE353D;color:#FFF;font-family:inherit;font-size:15px;font-weight:500;cursor:pointer;box-shadow:0 4px 16px rgba(254,53,61,.25)}
  .sa-btn:disabled{background:#E0E0E0;color:#7C7C87;box-shadow:none;cursor:default}
  .sa-ghost{width:100%;height:46px;margin-top:6px;border:0;border-radius:14px;background:none;font-family:inherit;font-size:14px;font-weight:600;color:#55555E;cursor:pointer}
  .sa-num{display:flex;align-items:center;gap:8px;height:56px;padding:0 16px;border:1px solid #EFEFF1;border-radius:12px;background:#F8F8F9}
  .sa-num:focus-within{border-color:#FE353D;background:#FFF;box-shadow:0 0 0 3px rgba(254,53,61,.08)}
  .sa-num span{font-size:16px;font-weight:400;color:#7C7C87}
  .sa-num input{flex:1;min-width:0;border:0;outline:0;background:transparent;font-family:inherit;font-size:16px;font-weight:700;color:#1C1C21}
  .sa-num input::placeholder{color:#A5A5AE;font-weight:400}
  .sa-otp{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
  .sa-otp input{height:54px;min-width:0;border:1px solid #EFEFF1;border-radius:12px;background:#F8F8F9;text-align:center;font-family:inherit;font-size:22px;font-weight:700;outline:0}
  .sa-otp input:focus{border-color:#FE353D;background:#FFF}
  .sa-sub{margin:-4px 4px 14px;font-size:13px;color:#55555E}
  .sa-err{margin:8px 4px 0;font-size:12px;font-weight:600;color:#FE353D}
  .sa-err:empty{display:none}
  .sa-resend{display:block;margin:12px auto 0;border:0;background:none;color:#FE353D;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer}
  .sa-toast{position:absolute;top:84px;left:50%;z-index:400;transform:translateX(-50%) translateY(20px);background:#1C1C21;color:#FFF;padding:11px 18px;border-radius:12px;font-family:Switzer,sans-serif;font-size:13px;font-weight:500;white-space:nowrap;opacity:0;pointer-events:none;transition:all .25s}
  .sa-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}`;

  let sheet, scrim, toastEl, tt;
  function mount() {
    const frame = document.querySelector('.phone-frame'); if (!frame) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    scrim = document.createElement('div'); scrim.className = 'sa-scrim'; scrim.onclick = close;
    sheet = document.createElement('div'); sheet.className = 'sa-sheet'; sheet.setAttribute('role', 'dialog');
    toastEl = document.createElement('div'); toastEl.className = 'sa-toast';
    frame.append(scrim, sheet, toastEl);
  }
  function show(html) { sheet.innerHTML = '<div class="sa-grip"></div>' + html; scrim.classList.add('show'); sheet.classList.add('show'); }
  function close() { scrim.classList.remove('show'); sheet.classList.remove('show'); }
  function toast(m) { toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('show'), 2400); }

  // Profile card + menu line on the Account page
  function paintPage() {
    const list = load(), a = list.find(x => x.id === activeId()) || list[0];
    const sub = document.getElementById('saSub'); if (sub) sub.textContent = list.length > 1 ? list.length + ' linked accounts' : 'Link up to 3 accounts';
    if (a.id === 'main') return;
    const n = document.querySelector('.profile-info .name'), p = document.querySelector('.profile-info .phone'), av = document.querySelector('.profile-avatar');
    if (n) n.textContent = a.name; if (p) p.textContent = '251' + a.phone.slice(0, 2) + ' ' + a.phone.slice(2);
    if (av) av.innerHTML = `<span style="width:100%;height:100%;display:grid;place-items:center;background:#FFE4E5;color:#FE353D;font:700 15px Switzer,sans-serif">${ini(a.name)}</span>`;
  }

  function list() {
    const L = load(), act = activeId();
    show(`<p class="sa-title">Switch account</p>
      ${L.map(a => `<div class="sa-row" ${a.id === act ? '' : `onclick="SwitchAccount.use('${a.id}')"`}><span class="sa-av">${face(a)}</span><span><b>${esc(a.name)}</b><small>${mask(a.phone)}</small></span>
        ${a.id === act ? `<em class="sa-on"><i>${CHECK}</i>Active</em>` : `<button class="sa-dots" aria-label="Options" onclick="event.stopPropagation();SwitchAccount.remove('${a.id}')">${DOTS}</button>`}</div>`).join('')}
      ${L.length < MAX ? '<button class="sa-add" onclick="SwitchAccount.add()">+ Add account</button>' : ''}`);
  }
  function use(id) {
    const a = load().find(x => x.id === id); if (!a) return;
    sessionStorage.setItem(ACTIVE, id); close();
    if (id === 'main') { location.reload(); return; }
    paintPage(); toast('Now using ' + mask(a.phone));
  }

  function add(err) {
    show(`<p class="sa-title">Add account</p>
      <div class="sa-num"><span>+251</span><input id="saNum" inputmode="numeric" maxlength="9" placeholder="7XX XXX XXX" oninput="this.value=this.value.replace(/\\D/g,'');document.getElementById('saGo').disabled=this.value.length!==9"></div>
      <p class="sa-err">${err || ''}</p>
      <button class="sa-btn" id="saGo" disabled onclick="SwitchAccount.otp()">Continue</button><button class="sa-ghost" onclick="SwitchAccount.list()">Cancel</button>`);
    setTimeout(() => { const i = document.getElementById('saNum'); i && i.focus(); }, 300);
  }
  let pendingPhone = '';
  function otp() {
    const n = document.getElementById('saNum').value;
    if (!/^7\d{8}$/.test(n)) return add('M-PESA numbers have 9 digits and start with 7');
    if (load().some(a => a.phone === n)) return add('This account is already linked');
    pendingPhone = n;
    show(`<p class="sa-title">Enter the code</p><p class="sa-sub">Sent to ${mask(n)}</p>
      <div class="sa-otp">${Array.from({ length: 6 }, (_, i) => `<input inputmode="numeric" maxlength="1" data-i="${i}">`).join('')}</div>
      <button class="sa-btn" id="saGo" disabled onclick="SwitchAccount.verify()">Verify</button><button class="sa-resend" onclick="SwitchAccount.toast('Code sent again')">Resend code</button>`);
    const ins = [...sheet.querySelectorAll('.sa-otp input')];
    ins.forEach((el, i) => {
      el.oninput = () => { el.value = el.value.replace(/\D/g, '').slice(-1); if (el.value && ins[i + 1]) ins[i + 1].focus(); document.getElementById('saGo').disabled = ins.some(x => !x.value); };
      el.onkeydown = e => { if (e.key === 'Backspace' && !el.value && ins[i - 1]) ins[i - 1].focus(); };
    });
    setTimeout(() => ins[0].focus(), 300);
  }
  function verify() {
    const n = pendingPhone, name = KNOWN[n] || NAMES[Number(n.slice(-1)) % NAMES.length];
    sessionStorage.setItem('acctPending', JSON.stringify({ op: 'add', phone: n, name }));
    pin({ title: name, sub: '<b>Number:</b> ' + mask(n), btn: 'Link account', header: 'Add Account' });
  }
  function remove(id) {
    const a = load().find(x => x.id === id);
    show(`<p class="sa-title">Remove this account?</p>
      <div class="sa-row" style="cursor:default"><span class="sa-av">${face(a)}</span><span><b>${esc(a.name)}</b><small>${mask(a.phone)}</small></span></div>
      <button class="sa-btn" onclick="SwitchAccount.confirmRemove('${id}')">Remove</button><button class="sa-ghost" onclick="SwitchAccount.list()">Keep it</button>`);
  }
  function confirmRemove(id) {
    const a = load().find(x => x.id === id);
    sessionStorage.setItem('acctPending', JSON.stringify({ op: 'remove', id }));
    pin({ title: a.name, sub: '<b>Number:</b> ' + mask(a.phone), btn: 'Remove', header: 'Remove Account' });
  }
  function pin(d) {
    sessionStorage.setItem('termLoanData', JSON.stringify(Object.assign({ kind: 'account', amount: 0, initials: ini(d.title), next: 'Account.html?acct=done', back: 'Account.html?accounts=1' }, d)));
    location.href = 'Term Loan - Enter PIN.html';
  }

  // Back from the PIN screen
  function resume() {
    const q = new URLSearchParams(location.search);
    if (q.get('acct') === 'done') {
      let p = null; try { p = JSON.parse(sessionStorage.getItem('acctPending') || 'null'); } catch (e) {}
      sessionStorage.removeItem('acctPending'); history.replaceState(null, '', 'Account.html');
      if (!p) return;
      const L = load();
      if (p.op === 'add' && L.length < MAX && !L.some(a => a.phone === p.phone)) { L.push({ id: 'acct' + Date.now(), name: p.name, phone: p.phone, balance: (2000 + Number(p.phone.slice(-4))).toLocaleString('en-US') + '.00' }); save(L); list(); toast('Account linked'); }
      if (p.op === 'remove' && p.id !== activeId()) { save(L.filter(a => a.id !== p.id)); list(); toast('Account removed'); }
      paintPage();
    } else if (q.get('accounts')) { sessionStorage.removeItem('acctPending'); history.replaceState(null, '', 'Account.html'); list(); }
  }

  window.SwitchAccount = { open: list, list, use, add, otp, verify, remove, confirmRemove, toast };
  mount(); paintPage(); resume();
})();
