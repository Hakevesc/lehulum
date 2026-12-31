/* Demo memory: what one person does (a student pays) stays after a reload and shows in every open tab.
   Kept in this browser only. "Reset demo" on the sign-in page goes back to the sample data. */
(function () {
  'use strict';
  const P = window.Portal, D = P.data, KEY = 'ddu.demo.v1';
  let last = '', timer, stale = false;
  const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };

  /* Update records in place, so a screen already holding one keeps the live copy */
  function merge(list, next) {
    const old = new Map(list.filter(x => x && x.id).map(x => [x.id, x]));
    const out = next.map(n => {
      const o = n && n.id && old.get(n.id); if (!o) return n;
      old.delete(n.id);
      Object.keys(o).forEach(k => { if (!(k in n)) delete o[k]; });
      return Object.assign(o, n);
    });
    list.length = 0; out.forEach(x => list.push(x));
  }
  function load(text) {
    if (!text || text === last) return false;
    let v; try { v = JSON.parse(text); } catch (e) { return false; }
    Object.keys(v).forEach(k => { if (Array.isArray(D[k]) && Array.isArray(v[k])) merge(D[k], v[k]); else D[k] = v[k]; });
    last = text; return true;
  }
  function save() {
    const t = JSON.stringify(D); if (t === last) return;
    last = t; try { localStorage.setItem(KEY, t); } catch (e) { /* private mode: works until reload */ }
  }
  const later = () => { clearTimeout(timer); timer = setTimeout(save, 0); };
  const busy = () => !!document.querySelector('.modal-wrap, .drawer') || (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && !document.activeElement.dataset.filter);
  function refresh() { if (!P.state.user) return; if (busy()) { stale = true; return; } stale = false; P.render(); }

  load(read());
  const log = P.store.log;
  P.store.log = function () { log.apply(P.store, arguments); later(); };
  document.addEventListener('click', () => setTimeout(() => { save(); if (stale) refresh(); }, 0));
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY && e.key !== null) return;
    if (!e.newValue) return location.reload();
    const seen = new Set(D.notifications.map(n => n.id)), u = P.state.user;
    if (!load(e.newValue)) return;
    refresh();
    if (u) D.notifications.filter(n => !seen.has(n.id) && (n.to === u.role || n.to === u.id)).slice(0, 2).forEach(n => P.toast(n.title));
  });
  P.resetDemo = function () { last = JSON.stringify(D); try { localStorage.removeItem(KEY); sessionStorage.removeItem('ddu.user'); } catch (e) { /* */ } location.reload(); };
})();
