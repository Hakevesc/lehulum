/* Small helpers shared by the P2 single-page apps (same pattern as Split Bill).
   Needs the page to have #app, #foot, #scrim, #sheet/#sheetBody and #toast. */
(function () {
  const $ = id => document.getElementById(id);
  let tt;
  function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2400); }
  function openSheet(id) { $('scrim').classList.add('show'); $(id || 'sheet').classList.add('show'); }
  function closeSheets() { $('scrim').classList.remove('show'); document.querySelectorAll('.sheet').forEach(x => x.classList.remove('show')); }
  function sheet(html) { $('sheetBody').innerHTML = html; openSheet('sheet'); }
  function syncFoot() { const f = $('foot'), on = !!f.innerHTML.trim(); $('app').classList.toggle('has-foot', on); if (on) $('app').style.setProperty('--foot-h', (f.offsetHeight + 12) + 'px'); }
  // Shared M-PESA PIN screen; it returns to data.next when the PIN is entered
  function toPin(data) { sessionStorage.setItem('termLoanData', JSON.stringify(data)); location.href = 'Term Loan - Enter PIN.html'; }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const iso = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
  const day = (s, opt) => new Date(s + 'T00:00:00').toLocaleDateString('en-GB', opt || { day: 'numeric', month: 'short' });
  const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return iso(d); };
  const I = {
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    bill: '<svg viewBox="0 0 24 24"><path d="M4 4h16v16l-3-2-2.5 2-2.5-2-2.5 2L7 18l-3 2z"/><path d="M8 9h8M8 13h5"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>',
    bank: '<svg viewBox="0 0 24 24"><path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/></svg>',
    pkg: '<svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg>',
    cv: '<svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:#8A8A94;stroke-width:2.2;fill:none;stroke-linecap:round;stroke-linejoin:round"><path d="M9 6l6 6-6 6"/></svg>',
    ban: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    store: '<svg viewBox="0 0 24 24"><path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9h18"/><path d="M9 20v-6h6v6"/></svg>',
    hist: '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
    share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
    ticket: '<svg viewBox="0 0 24 24"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/></svg>',
    help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 4.9.8c0 1.7-2.4 2.2-2.4 3.7M12 17h.01"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    filter: '<svg viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
  };
  const tick = '<i class="tick">' + I.check + '</i>';
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheets(); });
  // One person from contacts or by number (needs savings-store.js + savings-ui.js)
  function pickContact({ title = 'Choose a person', blocked = [], onPick }) {
    sheet(`<p class="sheet-title">${title}</p>
      <div class="mp-num"><span>+251</span><input id="pcNum" inputmode="numeric" maxlength="9" placeholder="7XX XXX XXX"><button type="button" id="pcAdd">Add</button></div>
      <p class="hint err" id="pcErr" style="display:none;margin-top:6px"></p>
      <div class="mp-list" style="margin-top:12px">${SV.CONTACTS.map(p => `<button type="button" class="mp-row" data-id="${p.id}">${SVUI.av(p)}<span><b>${p.name}</b><small>${SV.fmtPhone(p.phone)}</small></span></button>`).join('')}</div>`);
    const body = $('sheetBody'), err = body.querySelector('#pcErr');
    const take = id => { const p = SV.person(id); if (blocked.includes(p.phone || id)) { err.textContent = 'This number is blocked'; err.style.display = ''; return; } closeSheets(); onPick(p); };
    body.querySelectorAll('.mp-row').forEach(b => b.onclick = () => take(b.dataset.id));
    body.querySelector('#pcAdd').onclick = () => {
      const n = body.querySelector('#pcNum').value.replace(/\D/g, ''), known = SV.CONTACTS.find(c => c.phone === n);
      if (!/^7\d{8}$/.test(n)) { err.textContent = 'M-PESA numbers have 9 digits and start with 7'; err.style.display = ''; return; }
      if (n === SV.ME.phone) { err.textContent = 'That is your own number'; err.style.display = ''; return; }
      take(known ? known.id : n);
    };
  }
  window.P2 = { $, toast, openSheet, closeSheets, sheet, syncFoot, toPin, esc, fmt, iso, day, addDays, I, tick, pickContact };
})();
