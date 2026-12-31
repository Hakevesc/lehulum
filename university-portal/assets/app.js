/* Shell, role menus and router. */
(function () {
  'use strict';
  const P = window.Portal, U = window.Uni, ui = P.ui, D = P.data, fmt = P.fmt, icon = P.icon;
  const PUBLIC = ['signin', 'activate', 'forgot', 'sponsor'];

  const N = {
    home: ['My fees', 'wallet'], history: ['Payments', 'file'], account: ['My account', 'users'],
    dashboard: ['Dashboard', 'dashboard'], payments: ['Payments', 'wallet'], verify: ['Check deposits', 'checkCircle'], recon: ['Reconciliation', 'swap'], settlements: ['Settlements', 'building'], refunds: ['Refunds', 'refresh'],
    students: ['Students', 'users'], clearance: ['Clearance', 'shield'], adjustments: ['Fee adjustments', 'edit'],
    fees: ['Fees & categories', 'layers'], channels: ['Channels & accounts', 'globe'], users: ['Users & roles', 'lock'], reports: ['Reports', 'chart'], audit: ['Audit trail', 'book'], settings: ['Settings', 'settings']
  };
  const GROUPS = [['Overview', ['dashboard', 'home', 'history', 'account']], ['Money', ['payments', 'verify', 'recon', 'settlements', 'refunds']], ['Students', ['students', 'clearance', 'adjustments']],
    ['Setup', ['fees', 'channels', 'users', 'settings']], ['Records', ['reports', 'audit']]];
  const ACCESS = {
    Student: ['home', 'history', 'account', 'pay'],
    Finance: ['dashboard', 'payments', 'verify', 'recon', 'settlements', 'refunds', 'students', 'fees', 'reports', 'audit'],
    Registrar: ['dashboard', 'students', 'clearance', 'adjustments', 'reports'],
    Department: ['dashboard', 'payments', 'students', 'clearance', 'adjustments', 'refunds', 'reports'],
    Postgraduate: ['dashboard', 'payments', 'students', 'clearance', 'refunds', 'fees', 'reports'],
    'CEP/CPE': ['dashboard', 'payments', 'students', 'clearance', 'settlements', 'refunds', 'fees', 'reports'],
    'ICT Admin': ['dashboard', 'students', 'fees', 'channels', 'users', 'settings', 'audit'],
    Management: ['dashboard', 'settlements', 'reports']
  };
  const can = key => (ACCESS[U.role()] || []).includes(key);
  const start = () => U.role() === 'Student' ? 'home' : 'dashboard';

  const count = {
    verify: () => D.payments.filter(p => p.status === 'Under review' || p.status === 'Unmatched').length,
    recon: () => D.payments.filter(p => ['Missing', 'Variance'].includes(p.recon)).length,
    refunds: () => D.refunds.filter(r => r.status === 'In approval' && U.canRefund(r)).length,
    adjustments: () => U.role() === 'Registrar' ? D.adjustments.filter(a => a.status === 'Waiting').length : 0,
    fees: () => U.role() === 'Finance' ? D.changes.filter(c => c.status === 'Waiting').length : 0
  };
  const mine = () => D.notifications.filter(n => n.to === U.role() || n.to === P.state.user.id);

  /* One navigator: the route always comes from the address, even when it does not change */
  P.go = function (name, id) {
    const h = '#/' + name + (id ? '/' + id : '');
    if (location.hash !== h) { location.hash = h; return; }
    P.state.route = P.parseHash(); render(); window.scrollTo(0, 0);
  };

  /* ---- Session ---- */
  U.signIn = function (user) {
    P.state.user = user; P.state.filters = {}; P._tabs = {};
    try { sessionStorage.setItem('ddu.user', user.id); } catch (e) { /* private mode */ }
    U.log('Signed in', user.role === 'Student' ? 'student' : 'user', user.id);
    document.getElementById('app').dataset.for = '';
    P.go(start());
  };
  U.signOut = function () { P.state.user = null; try { sessionStorage.removeItem('ddu.user'); } catch (e) { /* */ } P.closeModal(); P.closeDrawer(); P.go('signin'); };
  U.asUser = u => ({ id: u.id, name: u.name, role: u.role, scope: u.scope, initials: fmt.initials(u.name) });
  U.asStudent = s => ({ id: s.id, name: s.name, role: 'Student', scope: s.id, initials: fmt.initials(s.name) });
  function restore() {
    const as = new URLSearchParams(location.search).get('as');     // ?as=finance opens a role directly (used by the App Hub)
    let id = null; try { id = sessionStorage.getItem('ddu.user'); } catch (e) { /* */ }
    const key = as && as.toLowerCase();
    if (key === 'student') return U.asStudent(D.students[0]);
    const u = key && D.users.find(x => x.status === 'Active' && x.role.toLowerCase().replace(/[^a-z]/g, '').startsWith(key.replace(/[^a-z]/g, '')));
    if (u) return U.asUser(u);
    const s = id && U.student(id), v = id && U.get('users', id);
    return s ? U.asStudent(s) : v && v.status === 'Active' ? U.asUser(v) : null;
  }

  /* ---- Shell ---- */
  function shell() {
    const st = U.role() === 'Student';
    return '<div class="shell">' +
      '<aside class="sidebar"><div class="brand"><span class="brand-mark"><img src="../portal/assets/logos/mpesa-icon.svg" alt=""></span><div class="brand-txt"><strong>Dire Dawa University</strong><small>Payment Portal</small></div></div>' +
        '<nav class="nav" id="nav" aria-label="Main"></nav></aside>' +
      '<div class="main"><header class="topbar"><b class="u-mobile-brand">Dire Dawa University</b><div class="crumbs" id="crumbs"></div>' +
        (st ? '<span class="spacer"></span>' : '<label class="search">' + icon('search') + '<input type="search" id="globalSearch" placeholder="Student, ID or reference" aria-label="Search" autocomplete="off"></label>') +
        '<button class="icon-btn" id="bell" aria-label="Notifications" title="Notifications"></button>' +
        '<button class="who" id="who" title="Account"><span class="avatar">' + ui.esc(P.state.user.initials) + '</span><span class="who-txt"><strong>' + ui.esc(P.state.user.name) + '</strong><small>' + ui.esc(st ? P.state.user.id : P.state.user.role) + '</small></span>' + icon('chevronDown') + '</button></header>' +
        '<main class="view" id="view" tabindex="-1"></main></div></div>';
  }
  function nav() {
    const cur = P.state.route.name === 'pay' ? 'home' : P.state.route.name;
    document.getElementById('nav').innerHTML = GROUPS.map(([g, keys]) => {
      const list = keys.filter(can); if (!list.length) return '';
      return '<div class="nav-group"><div class="nav-label">' + g + '</div>' + list.map(k => {
        const n = count[k] ? count[k]() : 0;
        return '<button class="nav-item' + (k === cur ? ' active' : '') + '"' + (k === cur ? ' aria-current="page"' : '') + ' data-go="' + k + '" title="' + N[k][0] + '">' + icon(N[k][1]) + '<span>' + N[k][0] + '</span>' + (n ? '<span class="count alert">' + n + '</span>' : '') + '</button>';
      }).join('') + '</div>';
    }).join('');
    document.getElementById('bell').innerHTML = icon('bell') + (mine().some(n => !n.read) ? '<span class="dot"></span>' : '');
  }

  function render() {
    const app = document.getElementById('app'); if (!app) return;
    let r = P.state.route;
    if (!P.state.user && !PUBLIC.includes(r.name)) { P.state.route = r = { name: 'signin', id: null, query: {} }; }
    const pub = PUBLIC.includes(r.name);
    const want = pub ? 'public' : P.state.user.id;
    if (app.dataset.for !== want) { app.innerHTML = pub ? '<main id="view" class="u-auth"></main>' : shell(); app.dataset.for = want; }
    document.body.className = pub ? 'is-public' : U.role() === 'Student' ? 'is-student' : 'is-staff';
    const el = document.getElementById('view');

    // Keep the cursor in a filter box while the list redraws under it
    const a = document.activeElement, key = a && a.dataset && a.dataset.filter, pos = key && a.type === 'search' ? a.selectionStart : null;

    const def = P.views[r.name];
    if (!def || (!pub && !can(r.name))) {
      el.innerHTML = U.head(def ? 'Not available for your role' : 'Page not found', ui.btn('Go back', { data: { go: start() } }));
    } else {
      el.innerHTML = def.render({ id: r.id, query: r.query });
      if (def.mount) def.mount(el, r);
    }
    if (key) { const n = el.querySelector('[data-filter="' + key + '"]'); if (n) { n.focus(); if (pos !== null) n.setSelectionRange(pos, pos); } }
    const title = (N[r.name] || [def ? def.title : 'Payment Portal'])[0] || def.title;
    document.title = title + ' · Dire Dawa University';
    if (!pub) { nav(); document.getElementById('crumbs').innerHTML = '<span>' + ui.esc(U.role()) + '</span>' + icon('chevron') + '<b>' + title + '</b>'; }
  }
  window.PortalApp = { render };

  /* ---- Search: opens the best match, or the list filtered ---- */
  function search(q) {
    q = q.trim(); if (!q) return;
    const s = U.students().filter(x => U.has(q, x.id, x.name));
    if (s.length === 1 && can('students')) return P.go('students', s[0].id);
    const pay = can('payments') && U.payments().filter(p => U.has(q, p.id, p.providerRef, p.obligationId && U.ob(p.obligationId).ref));
    if (pay && pay.length && !s.length) { P.filters('payments').q = q; delete P.state.filters['date.payments']; return P.go('payments'); }
    if (!s.length) return P.toast('No match for “' + q + '”', 'err');
    if (can('students')) { P.filters('students').q = q; P.go('students'); }
  }

  function boot() {
    document.body.innerHTML = '<div id="app"></div>';
    P.state.user = restore();
    P.state.route = P.parseHash();
    if (P.state.user && (!location.hash || P.state.route.name === 'dashboard')) P.state.route = { name: start(), id: null, query: {} };
    render();

    document.addEventListener('click', function (e) {
      const t = e.target, on = s => t.closest(s);
      let x;
      if ((x = on('[data-act]'))) { const fn = P.actions[x.dataset.act]; if (fn) { if (x.tagName !== 'INPUT') e.preventDefault(); fn(x.dataset, x, e); } return; }
      if ((x = on('[data-go]'))) { e.preventDefault(); P.closeDrawer(); P.closeModal(); P.go(x.dataset.go, x.dataset.id); return; }
      if ((x = on('[data-tab]'))) return P.setTab(x.dataset.tabkey, x.dataset.tab);
      if ((x = on('[data-seg]'))) return P.setTab(x.dataset.segkey, x.dataset.seg);
      if ((x = on('[data-page]'))) { const [k, n] = x.dataset.page.split(':'); return P.setFilter(k, { page: Number(n) }); }
      if (on('#bell')) return bell();
      if (on('#who')) return account();
    });
    let timer;
    document.addEventListener('input', function (e) {
      const box = e.target.closest('.field.error'); if (box) { box.classList.remove('error'); const m = box.querySelector('.err'); if (m) m.remove(); }
      const f = e.target.dataset && e.target.dataset.filter;
      if (f && e.target.type === 'search') { clearTimeout(timer); timer = setTimeout(() => { const [k, n] = f.split(':'); P.setFilter(k, { [n]: e.target.value }); }, 200); }
    });
    document.addEventListener('change', function (e) {
      const f = e.target.dataset && e.target.dataset.filter;
      if (f && e.target.tagName === 'SELECT') { const [k, n] = f.split(':'); P.setFilter(k, { [n]: e.target.value }); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { P.closeDrawer(); P.closeModal(); }
      if (e.key !== 'Enter') return;
      if (e.target.id === 'globalSearch') return search(e.target.value);
      if (e.target.matches && e.target.matches('tr.clickable')) return e.target.click();
      const box = e.target.tagName === 'INPUT' && e.target.closest('[data-enter]');
      if (box) { const b = box.querySelector('.btn:not(.ghost):not(.quiet)'); if (b) b.click(); }
    });
  }

  function bell() {
    const list = mine();
    P.drawer({ title: 'Notifications', body: list.length ? '<div class="list">' + list.map(n => '<button class="list-row u-rowbtn" data-go="' + n.go + '"><span class="li-ic">' + icon(n.icon) + '</span><span class="li-main"><b>' + ui.esc(n.title) + '</b><small>' + fmt.dateTime(n.at) + '</small></span></button>').join('') + '</div>' : ui.empty('No notifications') });
    list.forEach(n => { n.read = true; }); nav();
  }
  function account() {
    const st = U.role() === 'Student';
    P.modal({ title: ui.esc(P.state.user.name), sub: ui.esc(st ? P.state.user.id : P.state.user.role + ' · ' + P.state.user.scope),
      body: '<div class="u-menu">' + (st ? ui.btn('My account', { variant: 'ghost', icon: 'users', block: true, data: { go: 'account' } }) : '') +
        U.act('Change password', 'pw.open', { variant: 'ghost', icon: 'lock', block: true }) + U.act('Sign out', 'signout', { variant: 'ghost', icon: 'logout', block: true }) + '</div>' });
  }
  P.action('signout', () => U.signOut());

  document.addEventListener('DOMContentLoaded', boot);
})();
