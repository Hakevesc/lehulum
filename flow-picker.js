/* ============================================================
   Flow picker — open any prototype screen from a phone.
   Long-press anywhere (~0.6 s) → a sheet lists every
   flow from the App Hub sidebar (read from index.html, so it stays
   in sync). Search, tap a screen to open it. On desktop: Ctrl+K.
   Loaded by test-scenarios.js / figma-export.js; safe to include twice.
   ============================================================ */
(function () {
  'use strict';
  if (window.__flowPicker) return; window.__flowPicker = true;
  if (window.top !== window) return;                       // not inside the hub's iframe

  // Root of the prototype = folder this script was served from
  var me = document.currentScript || [].slice.call(document.scripts).filter(function (s) { return /flow-picker\.js/.test(s.src); })[0];
  var ROOT = me && me.src ? me.src.replace(/flow-picker\.js.*$/, '') : location.href.replace(/[^/]*$/, '');
  var pages = null, box = null;

  function loadPages() {
    if (pages) return Promise.resolve(pages);
    return fetch(ROOT + 'index.html', { cache: 'no-cache' }).then(function (r) { return r.text(); }).then(function (t) {
      var a = t.indexOf('const pages = ['), b = a > -1 ? t.indexOf('\n  ];', a) : -1;
      if (a < 0 || b < 0) throw new Error('no list');
      pages = Function('return ' + t.slice(a + 'const pages = '.length, b + 4))();
      return pages;
    });
  }

  var CSS = '#fpk{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(20,20,26,.45);font-family:Switzer,system-ui,sans-serif;animation:fpkIn .18s ease-out}' +
    '#fpk .s{width:100%;max-width:480px;max-height:86vh;display:flex;flex-direction:column;background:#F5F5F5;border-radius:24px 24px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.25);animation:fpkUp .22s ease-out}' +
    '#fpk .g{width:40px;height:4px;margin:10px auto 6px;border-radius:2px;background:#D8D8DE}' +
    '#fpk .h{display:flex;align-items:center;gap:8px;padding:4px 14px 10px}' +
    '#fpk .h b{flex:1;font-size:16px;font-weight:800;color:#1C1C21}' +
    '#fpk .h button{width:32px;height:32px;border:0;border-radius:50%;background:#EDEDF0;font-size:18px;line-height:1;color:#55555E;cursor:pointer}' +
    '#fpk input{margin:0 14px 10px;height:42px;padding:0 14px;border:1px solid #E6E6EA;border-radius:12px;background:#FFF;font:inherit;font-size:14px;outline:none}' +
    '#fpk input:focus{border-color:#FE353D}' +
    '#fpk .l{overflow-y:auto;padding:0 14px 20px;-webkit-overflow-scrolling:touch}' +
    '#fpk details{margin-bottom:8px;border-radius:14px;background:#FFF;overflow:hidden}' +
    '#fpk summary{list-style:none;display:flex;justify-content:space-between;padding:12px 14px;font-size:13px;font-weight:800;letter-spacing:.3px;text-transform:uppercase;color:#3A3A48;cursor:pointer}' +
    '#fpk summary::-webkit-details-marker{display:none}' +
    '#fpk summary span{color:#9A9AA3;font-weight:600}' +
    '#fpk a{display:block;padding:11px 14px;border-top:1px solid #F2F2F5;font-size:14px;color:#1C1C21;text-decoration:none}' +
    '#fpk a.on{color:#FE353D;font-weight:700}' +
    '#fpk .e{padding:24px;text-align:center;font-size:13px;color:#7C7C87}' +
    '@keyframes fpkIn{from{opacity:0}to{opacity:1}}@keyframes fpkUp{from{transform:translateY(40px)}to{transform:none}}';

  var CUR = decodeURIComponent(location.href.replace(ROOT, '')).split('#')[0];
  function here(file) { return CUR === file; }
  function sameScreen(file) { return CUR.split('?')[0] === file.split('?')[0]; }
  function render(q) {
    var list = box.querySelector('.l'), ql = (q || '').toLowerCase().trim(), groups = {}, order = [];
    pages.forEach(function (p) {
      if (ql && (p.label + ' ' + p.group + ' ' + p.file).toLowerCase().indexOf(ql) < 0) return;
      if (!groups[p.group]) { groups[p.group] = []; order.push(p.group); }
      groups[p.group].push(p);
    });
    if (!order.length) { list.innerHTML = '<div class="e">No screens match</div>'; return; }
    list.innerHTML = order.map(function (g) {
      var open = ql || groups[g].some(function (p) { return sameScreen(p.file); });
      return '<details' + (open ? ' open' : '') + '><summary>' + g + '<span>' + groups[g].length + '</span></summary>' +
        groups[g].map(function (p) { return '<a class="' + (here(p.file) ? 'on' : '') + '" href="' + ROOT + encodeURI(p.file).replace(/#/g, '%23') + '">' + p.label + '</a>'; }).join('') + '</details>';
    }).join('');
  }
  function open() {
    if (box) return;
    if (!document.getElementById('fpkCss')) { var st = document.createElement('style'); st.id = 'fpkCss'; st.textContent = CSS; document.head.appendChild(st); }
    box = document.createElement('div'); box.id = 'fpk';
    box.innerHTML = '<div class="s" role="dialog" aria-label="All flows"><div class="g"></div><div class="h"><b>All flows</b><button type="button" aria-label="Close">×</button></div>' +
      '<input type="search" placeholder="Search screens"><div class="l"><div class="e">Loading…</div></div></div>';
    document.body.appendChild(box);
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('.h button')) close(); });
    box.querySelector('input').addEventListener('input', function () { if (pages) render(this.value); });
    loadPages().then(function () { render(''); var on = box.querySelector('a.on') || box.querySelector('details[open] summary'); if (on) on.scrollIntoView({ block: 'center' }); })
      .catch(function () { box.querySelector('.l').innerHTML = '<div class="e">Couldn’t load the flow list</div>'; });
  }
  function close() { if (box) { box.remove(); box = null; } }
  window.openFlowPicker = open;

  // Long press (one finger, held still ~0.6 s) anywhere except text fields
  var t = null, sx = 0, sy = 0, fired = false;
  function cancel() { clearTimeout(t); t = null; }
  document.addEventListener('touchstart', function (e) {
    cancel(); fired = false;
    if (e.touches.length !== 1 || box) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"], #fpk')) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    t = setTimeout(function () { t = null; fired = true; open(); }, 600);
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!t) return;
    var p = e.touches[0];
    if (e.touches.length !== 1 || Math.abs(p.clientX - sx) > 10 || Math.abs(p.clientY - sy) > 10) cancel();
  }, { passive: true });
  document.addEventListener('touchend', function (e) { cancel(); if (fired) { fired = false; if (e.cancelable) e.preventDefault(); } }, { passive: false });
  document.addEventListener('touchcancel', cancel, { passive: true });
  // No browser long-press menu (copy / save image) when the list opens
  document.addEventListener('contextmenu', function (e) { if (fired || box) e.preventDefault(); });
  // Mouse: hold the button ~0.6 s (desktop preview)
  document.addEventListener('mousedown', function (e) {
    if (e.button !== 0 || box || (e.target.closest && e.target.closest('input, textarea, select, #fpk'))) return;
    sx = e.clientX; sy = e.clientY; cancel();
    t = setTimeout(function () { t = null; open(); }, 700);
  });
  document.addEventListener('mousemove', function (e) { if (t && (Math.abs(e.clientX - sx) > 6 || Math.abs(e.clientY - sy) > 6)) cancel(); });
  document.addEventListener('mouseup', cancel);
  // Desktop: Ctrl/Cmd + K
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); box ? close() : open(); }
    else if (e.key === 'Escape') close();
  });
})();
