/* Icon Library scanner. Opens every screen in a hidden 390×844 frame, walks through its menus, sheets and tabs,
   and copies each icon out as a stand-alone SVG with its final colours.
   The frames get their own in-memory storage and cannot navigate, so a scan never touches the app's saved data.
   Changing this file (or the list of screens in index.html) makes the library rescan by itself. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', XL = 'http://www.w3.org/1999/xlink';
  var FRAMES = 10, MAX = 76, MAX_SIMPLE = 132, MAX_CALLS = 60;

  /* ---------- Screens ---------- */
  /* Screens the hub does not list, by service */
  var MORE = {
    'Home': ['first-visit-2.html', 'first-visit-3.html', 'first-visit-4.html', 'More Services.html', 'Loyalty/index.html', 'Date Picker.html'],
    'Airtime & Package': ['Airtime_Insufficient Balance.html', 'Airtime_Invalid Number.html', 'Airtime_Limit Exceeded.html', 'Airtime_Review.html', 'Package Confirmation.html', 'Package_Buy.html', 'Package_Enter PIN.html', 'Package_Failed.html', 'Package_Insufficient Balance.html', 'Package_Invalid Number.html', 'Package_Overdraft Activate.html', 'Package_Overdraft Activated.html', 'Package_Overdraft Offer.html', 'Package_Overdraft PIN.html', 'Package_Overdraft Terms.html', 'Package_Review.html', 'Package_Select.html', 'Package_Service Unavailable.html', 'Package_Timeout.html'],
    'Bill Payment': ['Bill Payment_Airlines.html', 'Bill Payment_Amhara Revenue Bureau.html', 'Bill Payment_DSTV Addons.html', 'Bill Payment_DSTV Amount.html', 'Bill Payment_DSTV Card.html', 'Bill Payment_DSTV Package.html', 'Bill Payment_DSTV.html', 'Bill Payment_EEU.html', 'Bill Payment_Enter Account.html', 'Bill Payment_Insufficient Balance.html', 'Bill Payment_Insurance Company.html', 'Bill Payment_Insurance.html', 'Bill Payment_Invalid Reference.html', 'Bill Payment_Limit Exceeded.html', 'Bill Payment_Overdraft Activate.html', 'Bill Payment_Overdraft Activated.html', 'Bill Payment_Overdraft Offer.html', 'Bill Payment_Overdraft Terms.html', 'Bill Payment_Partial.html', 'Bill Payment_School.html', 'Bill Payment_Water Town.html', 'Bill Payment_Water.html', 'Pay Utility DSTV.html', 'Pay Utility EEU.html', 'Pay Utility ET.html', 'Pay Utility School.html', 'Pay Utility Water.html'],
    'Cash In': ['Agency Banking Cash In.html', 'M-PESA Customer Cash In.html'],
    'Withdraw': ['Agency Banking Cashout.html', 'Withdraw Cash - Insufficient Balance.html'],
    'Transfer': ['M-PESA Customer_Customer.html', 'Send Money Receipt.html', 'Send To Bank Receipt PDF.html'],
    'Saving': ['Savings - Help.html', 'Savings - Recurring.html'],
    'Credit': ['Errif Activation/Activate Errif Overdraft.html', 'Errif Activation/index.html'],
    'PIN Management': ['Forgot-PIN-IncorrectSQ.html', 'Forgot-PIN-MobileData.html', 'Forgot-PIN-Success.html', 'Forgot-PIN-WrongSIM.html', 'PIN-Reset-Result.html']
  };
  var GROUP = { 'Airtime / Package': 'Airtime & Package', 'IP · Full flow (old)': 'Income Protection', 'IP · Full flow states': 'Income Protection', 'IP · Web Portal': 'Web Portal', 'Popup & Other': 'Pop-ups' };
  function serviceOf(file, group) {
    if (/^BeU/.test(file)) return 'BeU Delivery';
    if (/^Pay For Me/.test(file)) return 'Pay For Me';
    if (/^Withdraw/.test(file)) return 'Withdraw';
    if (/^Cash In/.test(file)) return 'Cash In';
    if (/^All Services/.test(file)) return 'Home';
    return GROUP[group] || group;
  }
  /* States a function call alone does not reach: [service, url, name, script run in the screen, wait, sample session data] */
  var IP = 'Manage Income Protection/index.html';
  var STATES = [
    ['Tickets', 'Tickets.html?list=1', 'All events · filters', "filters();", 300],
    ['Tickets', 'Tickets.html?view=mine', 'My tickets · past', "mineTab='past';paint();"],
    ['Tickets', 'Tickets.html?view=mine', 'My tickets · empty', "mine=[];paint();"],
    ['Tickets', 'Tickets.html?event=ev5', 'Bus ticket'],
    ['Tickets', 'Tickets.html?view=ticket', 'Digital bus ticket', "mine=[Object.assign({},mine[0],{id:'TK-BUS',eid:'ev5',section:'Seat',seats:[],qty:1})];openT='TK-BUS';openI=0;go('ticket');", 200],
    ['Tickets', 'Tickets.html?cat=Transport', 'Buses', "busDay=1;paint();"],
    ['Tickets', 'Tickets.html?cat=Tour%20%26%20Park', 'Trips'],
    ['Tickets', 'Tickets.html?cat=Theatre', 'Plays'],
    ['Tickets', 'Tickets.html?cat=Training', 'Courses'],
    ['Tickets', 'Tickets.html?event=pk5', 'Trip'],
    ['Tickets', 'Tickets.html?event=tr2', 'Course'],
    ['Tickets', 'Tickets.html?event=th1', 'Play'],
    ['Tickets', 'Tickets.html?event=ev1', 'About the place', "TKPlace.open('Millennium Hall');", 300],
    ['Tickets', 'Tickets.html?event=ev4', 'Seats released', "go('timeout');"],
    ['Tickets', 'Buy Ticket.html?tab=all', 'Search · no results', "toggleFind();$('search').value='opera';draw();"],
    ['Merchant Payment', 'Pay Merchant.html?vms=1', 'Merchant found', "switchTab('qr');simulateScan();", 1200],
    ['Add Money', 'Add Money - Visa Card.html', 'Visa Card · euro', "$('curSel').value='EUR';$('curSel').dispatchEvent(new Event('change',{bubbles:true}));"],
    ['Add Money', 'Add Money - Visa Card.html', 'Visa Card · pound', "$('curSel').value='GBP';$('curSel').dispatchEvent(new Event('change',{bubbles:true}));"],
    ['Credit', 'Term Loan - Enter PIN.html', 'Term Loan · Enter PIN from a saving', '', 0, { pendingPin: '{"kind":"sav-deposit","amount":100}', termLoanPin: '1' }],
    ['Credit', 'Term Loan - Activate.html', 'Term Loan · before activation', '', 0, { termLoanActive: '' }],
    ['Saving', 'Savings - Recurring.html', 'Recurring deposit · paused', "cur=accounts()[0];pauseOne();"],
    ['Add Money', 'PayPal.html', 'PayPal · linked', '', 0, { paypalLinked: '1' }],
    ['Add Money', 'PayPal - Withdraw.html', 'PayPal · Withdraw (linked)', '', 0, { paypalLinked: '1' }],
    ['Credit', 'Overdraft.html', 'Errif Overdraft · active', '', 0, { errifOdActive: '1' }],
    ['Web Portal', 'portal/index.html#/settings', 'Users & roles', "Array.from(document.querySelectorAll('button')).find(function(b){return /Users & roles/.test(b.textContent)}).click();", 300],
    ['Web Portal', 'portal/index.html#/dashboard', 'Signed in as', "document.querySelector('#whoBtn').click();", 300],
    ['Auth', 'FingerPrint Login Setup.html', 'FingerPrint Setup · done', "showSuccess();", 300],
    ['Web Portal', 'portal/index.html#/groups', 'New customer group', "document.querySelector('[data-act=\"groups.new\"]').click();", 400]
  ];
  [0, 1, 2, 3, 4].forEach(function (i) { ['Bank', 'Abroad'].forEach(function (g) { STATES.push(['Add Money', 'Add Money - Bank Guide.html' + (g === 'Bank' ? '' : '?type=abroad'), 'Guide · ' + (g === 'Bank' ? 'Transfer from Bank' : 'Receive from Abroad') + ' · step ' + (i + 1), 'if(' + i + '<G.steps.length)show(' + i + ');', 200]); }); });
  ['income', 'health', 'business', 'family'].forEach(function (c) { STATES.push(['Income Protection', IP, 'Plans · ' + c, "browseCategory('" + c + "');"]); });
  STATES.push(['Income Protection', IP, 'Help me choose', "openQuiz();", 300], ['Income Protection', IP, 'Help me choose · result', "openQuiz();quiz.a={who:'business',worry:'sick',kids:'yes'};quiz.step=QUIZ.length;drawQuiz();", 300], ['Income Protection', IP + '?member=1', 'Accident cover', "openCover('accident');", 400], ['Income Protection', IP, 'Verify with Fayda', "openPlan('steadyhands');state.sel=['sick'];faydaSheet('fan');", 400]);
  function screens() {
    return fetch('index.html', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
      var out = [], seen = {}, m, re = /group:\s*'([^']*)',\s*label:\s*'([^']*)',\s*file:\s*(['"])(.*?)\3/g;
      function add(service, label, url, run, wait, seed) {
        var k = url + '|' + (run || '') + JSON.stringify(seed || ''); if (seen[k]) return; seen[k] = 1;
        out.push({ service: service, label: label, url: url, run: run || '', wait: wait || 0, seed: seed });
      }
      while ((m = re.exec(t))) if (!/flow.export|Icon Library/i.test(m[4])) add(serviceOf(m[4], m[1]), m[2], m[4]);
      Object.keys(MORE).forEach(function (s) { MORE[s].forEach(function (f) { add(s, f.replace(/\/index\.html$|\.html$/, '').replace(/[_\/]/g, ' · '), f); }); });
      STATES.forEach(function (s) { add(s[0], s[2], s[1], s[3], s[4], s[5]); });
      return out;
    });
  }
  /* Icons that are in the code or the assets folder but that no screen shows: [name, file, a piece of the drawing]. Drawn in the app's usual red line style. */
  var UNUSED = 'Not on a Screen', LEFT = [
    ['house', 'Income Protection.html', 'm3 10 9-7 9 7v10'], ['car side', IP, 'M5 17H3v-5l2-5h10'], ['work briefcase', IP, 'M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18'],
    ['statement page', 'Fixed Deposit - Account.html', 'M6 3h9l4 4v14H6z'], ['early withdraw', 'Fixed Deposit - Account.html', 'M4 4l3 3'], ['piggy saver', 'Savings - Pocket.html', 'M15.5 10h.01'],
    ['double check', 'Term Loan - Details.html', 'M2 12.5l4.5 4.5L15 8.5'], ['download statement', 'Term Loan - Receipt.html', 'M4 4h16v9'], ['shopfront', 'p2-kit.js', 'M4 9v11h16V9'], ['bin', 'p2-kit.js', 'M3 6h18M8 6V4h8v2'],
    ['rating star', 'portal/assets/core.js', 'm12 3 2.8 5.7 6.3.9'], ['music note', 'tickets-data.js', 'M9 18V5l12-2v13'], ['film screen', 'tickets-data.js', 'M7 5v14M17 5v14'], ['football', 'tickets-data.js', 'm12 7 4 3-1.5 4.5h-5'],
    ['event calendar', 'tickets-data.js', 'M8 3v4M16 3v4M3 10h18'], ['bank building', 'Airtime_Buy.html', '5 6 12 3 19 6'],
    ['credit card plus', 'assets/Credit Card Plus.svg'], ['m-pesa money', 'assets/M-PESA-money-icon.svg'], ['water', 'assets/Water Logo.svg'], ['m-pesa remit', 'M-PESA Splash Animation/assets/M-PESA-Logo-Remit.svg'],
    ['gold coin', 'assets/vms/gold-coin.svg'], ['gift box', 'assets/vms/gift-box.svg'], ['promo ticket', 'assets/vms/promo-ticket.svg'], ['safaricom', 'assets/banks logo/safaricom-ke.jpg'],
    ['jimma university', 'assets/bill pay logos/jimma_university_logo.png'], ['gibson school', 'assets/bill pay logos/gibson_school_logo .png'], ['third party insurance', 'assets/bill pay logos/3rd Person Insurance_logo .png']
  ];
  function leftOver(l) {
    if (!l[2]) return fromFile(encodeURI(l[1])).then(function (r) { if (!r || !r.svg) throw new Error('file not copied: ' + l[1]); return r; });
    return source(l[1]).then(function (t) {
      var at = t.indexOf(l[2]); if (at < 0) throw new Error('no longer in ' + l[1]);
      var from = t.lastIndexOf('<svg', at), svg = from >= 0 && t.indexOf('</svg>', from) > at ? t.slice(from, t.indexOf('</svg>', at) + 6) : '<svg viewBox="0 0 24 24">' + t.slice(t.lastIndexOf("'", at) + 1, t.indexOf("'", at)) + '</svg>';
      var h = document.createElement('div'); h.innerHTML = svg; var el = h.querySelector('svg'); el.style.cssText = 'width:24px;height:24px;fill:none;stroke:#FE353D;stroke-width:2;stroke-linecap:round;stroke-linejoin:round';
      lab.appendChild(h); var out = vector(el, window, { width: 24, height: 24 }, { m: null, o: 1 }, false); lab.removeChild(h);
      if (!out) throw new Error('could not be drawn'); return { svg: out, image: false };
    });
  }
  function hash(s) { for (var a = 5381, b = 52711, i = 0; i < s.length; i++) { a = (a * 33 ^ s.charCodeAt(i)) >>> 0; b = (b * 31 + s.charCodeAt(i)) >>> 0; } return a.toString(36) + b.toString(36).slice(0, 4); }
  function fingerprint(list) {
    return fetch('icon-library-scan.js', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) { return hash(t.replace(/\r/g, '') + JSON.stringify(list)); });
  }

  /* ---------- A sealed frame for one screen ---------- */
  var SHIM = '<script>(function(){' +
    'function M(s){var d=Object.assign({},s);return new Proxy({getItem:function(k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[k]=String(v)},removeItem:function(k){delete d[k]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null}},' +
    '{get:function(t,k){return k==="length"?Object.keys(d).length:k in t?t[k]:d[k]},set:function(t,k,v){d[k]=String(v);return true},deleteProperty:function(t,k){delete d[k];return true},ownKeys:function(){return Object.keys(d)},getOwnPropertyDescriptor:function(t,k){return k in d?{value:d[k],enumerable:true,configurable:true,writable:true}:undefined}})}' +
    'Object.defineProperty(window,"localStorage",{value:M({"mpesa.annPopupSeen":"1"}),configurable:true});Object.defineProperty(window,"sessionStorage",{value:M(Object.assign({lehulumAuth:"1","mpesa.annPopupSeen":"1",termLoanActive:"1"},window.__seed)),configurable:true});' +
    'window.__sealed=1;if(window.navigation)navigation.addEventListener("navigate",function(e){if(!e.hashChange&&!e.destination.sameDocument)e.preventDefault()});' +
    'window.alert=window.print=function(){};window.confirm=function(){return true};window.prompt=function(){return null};window.open=function(){return null};' +
    'try{navigator.geolocation.getCurrentPosition=function(){};navigator.geolocation.watchPosition=function(){return 0}}catch(e){}' +
    'try{navigator.mediaDevices.getUserMedia=function(){return Promise.reject(new Error("off"))}}catch(e){}' +
    'try{navigator.share=navigator.clipboard.writeText=function(){return Promise.resolve()}}catch(e){}' +
    'HTMLAnchorElement.prototype.click=function(){};HTMLAnchorElement.prototype.dispatchEvent=function(){return true};window.onerror=function(){return true};window.addEventListener("unhandledrejection",function(e){e.preventDefault()});' +
    '})()<\/script>';
  var pages = {};
  function source(url) {
    var f = url.replace(/[?#].*/, '');
    return pages[f] || (pages[f] = get(encodeURI(f)).then(function (r) { if (!r.ok) throw new Error(f + ' ' + r.status); return r.text(); }).then(function (t) {
      return t.replace(/<script[^>]*src="[^"]*(test-scenarios|test-scenarios-data|figma-export|figma-capture)\.js[^"]*"[^>]*><\/script>/g, '');
    }));
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function open(frame, url, seed) {
    /* start from a real (blank) page: a browser does not let a frame's very first about:blank refuse to navigate */
    return Promise.all([source(url), new Promise(function (ok) { frame.onload = function () { frame.onload = null; ok(); }; frame.src = 'icon-library-frame.html'; })]).then(function (x) {
      var html = x[0];
      return new Promise(function (done) {
        var w, d, t = setTimeout(done, 9000);
        w = frame.contentWindow; d = w.document;
        d.open(); w.history.replaceState(null, '', new URL(url.replace(/^[^?#]+/, encodeURI), location.href).href);
        w.__seed = seed || {};
        d.write(/<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, function (h) { return h + SHIM; }) : SHIM + html); d.close();
        (function ready() { if (w.document.readyState === 'complete') { clearTimeout(t); done(); } else if (frame.isConnected) setTimeout(ready, 40); })();
      });
    });
  }
  /* Everything a screen can open: its own open…/show…/toggle… functions, and go('x') style calls written in its code */
  var OPENS = /^(open|show|toggle|switch|go|set\w*(Tab|State|Mode|View|Filter|Outcome|Acct)|select\w*(Tab|Cat|Type)|browse|render|view|help|filters)/;
  var SKIP = /^(goBack|goHome|goTo\w*Page|openFile|showTest|toggleTest|toggleFlash|openCamera|openWindow)/;
  function calls(w, html) {
    var out = [], seen = {}, m, re = /\b([A-Za-z_$][\w$]*)\(\s*((?:'[^'\\]*'|\d+|true|false)(?:\s*,\s*(?:'[^'\\]*'|\d+|true|false))*)?\s*\)/g;
    function add(c) { if (!seen[c]) { seen[c] = 1; out.push(c); } }
    while ((m = re.exec(html))) {
      if (!OPENS.test(m[1]) || SKIP.test(m[1])) continue;
      var fn; try { fn = w.eval('typeof ' + m[1] + '==="function"&&' + m[1]); } catch (e) { fn = null; }
      if (fn && !/\[native code\]/.test(String(fn)) && (m[2] || !fn.length)) add(m[1] + '(' + (m[2] || '') + ')');
    }
    return out.slice(0, MAX_CALLS);
  }

  /* ---------- Copying an icon out ---------- */
  var SHAPES = /^(path|circle|ellipse|rect|line|polyline|polygon|text|tspan|use|image)$/;
  var GEO = ['d', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'points', 'viewBox', 'preserveAspectRatio', 'offset', 'gradientUnits', 'gradientTransform', 'clipPathUnits', 'maskUnits', 'maskContentUnits', 'fx', 'fy', 'fr', 'spreadMethod', 'patternUnits', 'patternTransform', 'patternContentUnits', 'pathLength', 'dx', 'dy', 'text-anchor', 'dominant-baseline'];
  function n2(v) { return +(+v).toFixed(3); }
  function colour(c) {
    var m = /^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)$/.exec(c);
    if (!m) { var s = /^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/.exec(c); if (!s) return { c: c, a: 1 }; m = [0, s[1] * 255, s[2] * 255, s[3] * 255, s[4]]; }
    return { c: '#' + [m[1], m[2], m[3]].map(function (x) { return ('0' + Math.round(x).toString(16)).slice(-2); }).join('').toUpperCase(), a: m[4] === undefined ? 1 : +m[4] };
  }
  function local(el) {   /* the element's own movement, CSS transforms and their origin included */
    var p = el.parentNode; if (!p.getScreenCTM || !el.getScreenCTM) return null;
    var a = p.getScreenCTM(), b = el.getScreenCTM(); if (!a || !b) return null;
    try { var m = a.inverse().multiply(b); return 'matrix(' + [m.a, m.b, m.c, m.d, m.e, m.f].map(n2).join(' ') + ')'; } catch (e) { return null; }
  }
  function copy(el, w, defs, depth) {
    var tag = el.tagName, cs = w.getComputedStyle(el);
    if (/^(style|script|title|desc|metadata|animate|animateTransform|animateMotion|set|foreignObject)$/i.test(tag)) return null;
    var shape = SHAPES.test(tag), def = /^(defs|clipPath|mask|linearGradient|radialGradient|stop|pattern|symbol|filter|marker|fe\w+)$/.test(tag);
    if (!def && (cs.display === 'none' || (shape && cs.visibility === 'hidden') || +cs.opacity === 0)) return null;
    if (tag === 'defs' || tag === 'symbol') return null;   /* only what is used gets copied, below */
    var out = document.createElementNS(NS, tag);
    function put(k, v) { out.setAttribute(k, v); }
    GEO.forEach(function (k) { if (el.hasAttribute(k)) put(k, el.getAttribute(k)); });
    if (/^fe|filter/.test(tag)) Array.from(el.attributes).forEach(function (a) { if (a.name !== 'id') put(a.name, a.value); });
    function ref(v) {
      var m = /url\(["']?[^#"')]*#([^"')]+)["']?\)/.exec(v); if (!m) return null;
      if (!defs[m[1]]) { var t = el.ownerDocument.getElementById(m[1]); if (!t) return null; defs[m[1]] = true; defs[m[1]] = copy(t, w, defs, depth + 1); if (defs[m[1]]) defs[m[1]].setAttribute('id', m[1]); }
      return 'url(#' + m[1] + ')';
    }
    if (tag === 'stop') { var sc = colour(cs.stopColor); put('stop-color', sc.c); if (sc.a * cs.stopOpacity < 1) put('stop-opacity', n2(sc.a * cs.stopOpacity)); return out; }
    if (shape && tag !== 'image' && tag !== 'use') {
      var f = ref(cs.fill), fc = colour(cs.fill), s = ref(cs.stroke), sk = colour(cs.stroke);
      put('fill', f || (fc.a ? fc.c : 'none'));
      if (fc.c !== 'none' && fc.a * cs.fillOpacity < 1 && fc.a) put('fill-opacity', n2(fc.a * cs.fillOpacity));
      if (cs.fillRule !== 'nonzero') put('fill-rule', cs.fillRule);
      if (cs.clipRule !== 'nonzero' && depth) put('clip-rule', cs.clipRule);
      if ((s || (sk.c !== 'none' && sk.a)) && parseFloat(cs.strokeWidth)) {
        put('stroke', s || sk.c); put('stroke-width', n2(parseFloat(cs.strokeWidth)));
        if (sk.a * cs.strokeOpacity < 1) put('stroke-opacity', n2(sk.a * cs.strokeOpacity));
        if (cs.strokeLinecap !== 'butt') put('stroke-linecap', cs.strokeLinecap);
        if (cs.strokeLinejoin !== 'miter') put('stroke-linejoin', cs.strokeLinejoin);
        if (cs.strokeDasharray !== 'none') { put('stroke-dasharray', cs.strokeDasharray.replace(/px/g, '')); if (parseFloat(cs.strokeDashoffset)) put('stroke-dashoffset', parseFloat(cs.strokeDashoffset)); }
      }
      if (tag === 'text' || tag === 'tspan') { put('font-family', cs.fontFamily.replace(/"/g, "'")); put('font-size', parseFloat(cs.fontSize)); put('font-weight', cs.fontWeight); if (cs.textAnchor !== 'start') put('text-anchor', cs.textAnchor); if (cs.dominantBaseline !== 'auto') put('dominant-baseline', cs.dominantBaseline); if (parseFloat(cs.letterSpacing)) put('letter-spacing', parseFloat(cs.letterSpacing)); }
    }
    if (tag !== 'svg' && !def) {
      if (cs.transform !== 'none' || el.hasAttribute('transform')) { var mv = local(el) || el.getAttribute('transform'); if (mv && mv !== 'matrix(1 0 0 1 0 0)') put('transform', mv); }
    } else if (def && el.hasAttribute('transform')) put('transform', el.getAttribute('transform'));
    if (depth === 0 ? false : +cs.opacity < 1) put('opacity', n2(cs.opacity));
    ['clipPath:clip-path', 'mask:mask', 'maskImage:mask', 'filter:filter'].forEach(function (x) { x = x.split(':'); var r = cs[x[0]] && ref(cs[x[0]]); if (r) put(x[1], r); });
    if (tag === 'image') { put('href', el.getAttribute('href') || el.getAttributeNS(XL, 'href')); return out; }
    if (tag === 'use') {
      var t = el.ownerDocument.getElementById((el.getAttribute('href') || el.getAttributeNS(XL, 'href') || '').replace(/^.*#/, '')); if (!t) return null;
      var g = document.createElementNS(NS, t.tagName === 'symbol' ? 'svg' : 'g'); GEO.concat('opacity', 'transform').forEach(function (k) { if (out.hasAttribute(k) && !/^[xy]$/.test(k)) g.setAttribute(k, out.getAttribute(k)); });
      if (t.hasAttribute('viewBox')) g.setAttribute('viewBox', t.getAttribute('viewBox'));
      if (+el.getAttribute('x') || +el.getAttribute('y')) g.setAttribute('transform', (g.getAttribute('transform') || '') + ' translate(' + (el.getAttribute('x') || 0) + ' ' + (el.getAttribute('y') || 0) + ')');
      Array.from(t.tagName === 'symbol' ? t.children : [t]).forEach(function (c) { c = copy(c, w, defs, depth + 1); if (c) { ['fill', 'stroke'].forEach(function (k) { if (c.getAttribute && !c.hasAttribute(k) && cs[k] !== 'none') c.setAttribute(k, colour(cs[k]).c); }); g.appendChild(c); } });
      return g;
    }
    Array.from(el.childNodes).forEach(function (c) {
      if (c.nodeType === 3 && (tag === 'text' || tag === 'tspan')) out.appendChild(document.createTextNode(c.nodeValue));
      else if (c.nodeType === 1) { c = copy(c, w, defs, depth + 1); if (c) out.appendChild(c); }
    });
    if (tag === 'g' && !out.childNodes.length) return null;
    return out;
  }
  /* Rotation or mirroring put on the icon or on a wrapper that holds nothing else */
  function turn(el, w) {
    var a = 1, b = 0, c = 0, d = 1, o = 1, n = el, i = 0;
    while (n && n.nodeType === 1 && i < 4 && n !== el.ownerDocument.body) {
      if (i && (n.children.length > 1 || (n.textContent || '').trim())) break;
      var cs = w.getComputedStyle(n), m = /^matrix\(([^)]+)\)/.exec(cs.transform);
      if (m) { m = m[1].split(',').map(Number); var A = m[0] * a + m[2] * b, B = m[1] * a + m[3] * b, C = m[0] * c + m[2] * d, D = m[1] * c + m[3] * d; a = A; b = B; c = C; d = D; }
      if (cs.rotate && cs.rotate !== 'none') { var r = parseFloat(cs.rotate) * Math.PI / 180, x = Math.cos(r), y = Math.sin(r); m = [x * a - y * b, y * a + x * b, x * c - y * d, y * c + x * d]; a = m[0]; b = m[1]; c = m[2]; d = m[3]; }
      if (+cs.opacity) o *= +cs.opacity;
      n = n.parentNode; i++;
    }
    var k = Math.sqrt(Math.abs(a * d - b * c)) || 1; a /= k; b /= k; c /= k; d /= k;
    return { m: Math.abs(a - 1) + Math.abs(b) + Math.abs(c) + Math.abs(d - 1) > .05 ? [a, b, c, d].map(n2) : null, o: o };
  }
  var lab;
  function finish(svg, defs, t, white) {
    var vb = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    if (white) svg.querySelectorAll('[fill],[stroke]').forEach(function (e) { ['fill', 'stroke'].forEach(function (k) { if (e.hasAttribute(k) && e.getAttribute(k) !== 'none') e.setAttribute(k, '#FFFFFF'); }); });
    var list = Object.keys(defs).filter(function (k) { return defs[k] && defs[k] !== true; });
    if (t.m) { var g = document.createElementNS(NS, 'g'), cx = vb[0] + vb[2] / 2, cy = vb[1] + vb[3] / 2; g.setAttribute('transform', 'translate(' + n2(cx) + ' ' + n2(cy) + ') matrix(' + t.m.join(' ') + ' 0 0) translate(' + n2(-cx) + ' ' + n2(-cy) + ')'); while (svg.firstChild) g.appendChild(svg.firstChild); svg.appendChild(g); }
    if (t.o < 1) svg.setAttribute('opacity', n2(t.o));
    if (list.length) { var df = document.createElementNS(NS, 'defs'); list.forEach(function (k) { df.appendChild(defs[k]); }); svg.insertBefore(df, svg.firstChild); }
    /* nothing may stick out of the viewBox */
    if (!svg.querySelector('clipPath,mask')) {
      lab.appendChild(svg); svg.setAttribute('width', vb[2]); svg.setAttribute('height', vb[3]);
      var l = Infinity, tp = Infinity, r = -Infinity, bt = -Infinity, base = svg.getScreenCTM();
      svg.querySelectorAll('path,circle,ellipse,rect,line,polyline,polygon,text,image').forEach(function (e) {
        if (e.closest('defs')) return;
        var b = e.getBBox(), q = base.inverse().multiply(e.getScreenCTM()), h = e.hasAttribute('stroke') ? e.getAttribute('stroke-width') / 2 : 0;
        [[b.x - h, b.y - h], [b.x + b.width + h, b.y - h], [b.x - h, b.y + b.height + h], [b.x + b.width + h, b.y + b.height + h]].forEach(function (p) {
          var X = q.a * p[0] + q.c * p[1] + q.e + vb[0] * 0, Y = q.b * p[0] + q.d * p[1] + q.f; l = Math.min(l, X); r = Math.max(r, X); tp = Math.min(tp, Y); bt = Math.max(bt, Y);
        });
      });
      lab.removeChild(svg);
      if (r > l || bt > tp) {
        var slack = Math.max(vb[2], vb[3]) * .012, L = l < vb[0] - slack ? l : vb[0], T = tp < vb[1] - slack ? tp : vb[1], R = r > vb[0] + vb[2] + slack ? r : vb[0] + vb[2], B = bt > vb[1] + vb[3] + slack ? bt : vb[1] + vb[3];
        vb = [n2(L), n2(T), n2(R - L), n2(B - T)];
      }
    }
    svg.setAttribute('xmlns', NS); svg.setAttribute('viewBox', vb.join(' ')); svg.setAttribute('width', vb[2] < 16 || vb[2] > 256 ? n2(vb[2] * 48 / Math.max(vb[2], vb[3])) : vb[2]); svg.setAttribute('height', vb[2] < 16 || vb[2] > 256 ? n2(vb[3] * 48 / Math.max(vb[2], vb[3])) : vb[3]);
    ['x', 'y', 'preserveAspectRatio'].forEach(function (k) { svg.removeAttribute(k); });
    var str = new XMLSerializer().serializeToString(svg).replace(/ xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, '').replace(/^<svg/, '<svg xmlns="' + NS + '"').replace(/\s+\/>/g, '/>');
    list.forEach(function (k, i) { str = str.split('id="' + k + '"').join('id="i' + i + '"').split('url(#' + k + ')').join('url(#i' + i + ')'); });
    return str;
  }
  function vector(el, w, size, t, white) {
    var defs = {}, svg = copy(el, w, defs, 0); if (!svg) return null;
    if (!svg.querySelector('path,circle,ellipse,rect,line,polyline,polygon,text,image')) return null;
    if (!svg.hasAttribute('viewBox')) svg.setAttribute('viewBox', '0 0 ' + (parseFloat(el.getAttribute('width')) || size.width) + ' ' + (parseFloat(el.getAttribute('height')) || size.height));
    return finish(svg, defs, t, white);
  }
  /* An icon-font glyph, traced from the font the screen has loaded */
  var glyphs = {};
  function glyph(el, w) {
    var cs = w.getComputedStyle(el), name = el.textContent.trim(), c = colour(cs.color), key = cs.fontFamily + name + c.c;
    if (glyphs[key] !== undefined) return glyphs[key];
    var P = 480, pad = 40, N = P + pad * 2, cv = w.document.createElement('canvas'); cv.width = cv.height = N;
    var x = cv.getContext('2d', { willReadFrequently: true }); x.font = cs.fontWeight + ' ' + P + 'px ' + cs.fontFamily; x.textBaseline = 'alphabetic';
    var mt = x.measureText(name); if (Math.abs(mt.width - P) > 4) return null;   /* the font has not loaded */
    x.fillText(name, pad, pad + P / 2 + (mt.fontBoundingBoxAscent - mt.fontBoundingBoxDescent) / 2);
    var px = x.getImageData(0, 0, N, N).data; function A(i, j) { return i < 0 || j < 0 || i >= N || j >= N ? 0 : px[(j * N + i) * 4 + 3]; }
    var next = {}, H = 127.5; function mid(p, q) { return (H - p) / (q - p); }
    for (var j = -1; j < N; j++) for (var i = -1; i < N; i++) {
      var tl = A(i, j), tr = A(i + 1, j), br = A(i + 1, j + 1), bl = A(i, j + 1), k = (tl > H ? 8 : 0) | (tr > H ? 4 : 0) | (br > H ? 2 : 0) | (bl > H ? 1 : 0); if (!k || k === 15) continue;
      var e = { t: ['h' + i + ',' + j, i + mid(tl, tr), j], b: ['h' + i + ',' + (j + 1), i + mid(bl, br), j + 1], l: ['v' + i + ',' + j, i, j + mid(tl, bl)], r: ['v' + (i + 1) + ',' + j, i + 1, j + mid(tr, br)] };
      ({ 1: 'bl', 2: 'rb', 3: 'rl', 4: 'tr', 5: 'trbl', 6: 'tb', 7: 'tl', 8: 'lt', 9: 'bt', 10: 'ltrb', 11: 'rt', 12: 'lr', 13: 'br', 14: 'lb' })[k].match(/../g).forEach(function (s) { next[e[s[0]][0]] = [e[s[1]][0], e[s[0]][1], e[s[0]][2]]; });
    }
    function rdp(p) {
      if (p.length < 3) return p; var a = p[0], b = p[p.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), m = 0, at = 0;
      for (var q = 1; q < p.length - 1; q++) { var d = L ? Math.abs(dy * p[q][0] - dx * p[q][1] + b[0] * a[1] - b[1] * a[0]) / L : Math.hypot(p[q][0] - a[0], p[q][1] - a[1]); if (d > m) { m = d; at = q; } }
      return m > .35 ? rdp(p.slice(0, at + 1)).slice(0, -1).concat(rdp(p.slice(at))) : [a, b];
    }
    var d = ''; Object.keys(next).forEach(function (s) {
      var p = [], at = s; while (next[at]) { var z = next[at]; delete next[at]; p.push([z[1], z[2]]); at = z[0]; }
      if (p.length > 6) { p.push(p[0]); d += 'M' + rdp(p).slice(0, -1).map(function (q) { return n2(((q[0] - pad) * 24 / P).toFixed(2)) + ' ' + n2(((q[1] - pad) * 24 / P).toFixed(2)); }).join('L') + 'Z'; }
    });
    return (glyphs[key] = d ? '<svg xmlns="' + NS + '" viewBox="0 0 24 24" width="24" height="24"><path d="' + d + '" fill="' + c.c + '" fill-rule="evenodd"/></svg>' : null);
  }

  /* ---------- Icons kept in files ---------- */
  var PHOTO = /people\/|avatars?\/|stories\/|tickets\/|first-visit|banner|-hero|hero-|splash|Mudaye|Muday |mudaye|-bg\.|Cover\.|quesadilla|placeholder|pattern|split-bill\/|announcement-|popup ads|promo\.webp|income-protection\/(?!providers)|groups\/|data:image\/(png|jpe?g|webp)|maps?\.g|stamp|qr-code/i;
  var files = {};
  /* the little local server sometimes turns a request away when many arrive together: ask again */
  function get(url, left) {
    if (left == null) left = 4;
    return fetch(url).catch(function (e) { if (!left) throw e; return wait(250 * (5 - left)).then(function () { return get(url, left - 1); }); });
  }
  function fromFile(url) {
    return files[url] || (files[url] = get(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(function (b) {
      if (/svg/.test(b.type)) return b.text().then(function (t) {
        var h = document.createElement('div'); h.innerHTML = t.slice(t.indexOf('<svg')); var svg = h.querySelector('svg'); if (!svg) return null;
        lab.appendChild(h); var out = {};
        [false, true].forEach(function (white) { out[white] = vector(svg, window, { width: 24, height: 24 }, { m: null, o: 1 }, white); });
        lab.removeChild(h); return { svg: out[false], white: out[true], image: /<image/.test(t) };
      });
      return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = URL.createObjectURL(b); }).then(function (i) {
        var W = i.naturalWidth, H = i.naturalHeight, k = Math.min(1, 256 / Math.max(W, H)), cv = document.createElement('canvas'); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
        var x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, cv.width, cv.height); URL.revokeObjectURL(i.src);
        var s = '<svg xmlns="' + NS + '" viewBox="0 0 ' + cv.width + ' ' + cv.height + '" width="' + cv.width + '" height="' + cv.height + '"><image width="' + cv.width + '" height="' + cv.height + '" href="' + cv.toDataURL('image/png') + '"/></svg>';
        return { svg: s, white: s, image: true };
      });
    }).catch(function () { return null; }));
  }

  /* ---------- One screen ---------- */
  var TOOLS = '#figma-export-btn,#fpk,[class^="test-"],[class*=" test-"],[id^="test"],.gm-style,.gmnoprint,.ring,.gauge,[id*="gauge"]';
  function words(s) { s = (s || '').replace(/\s+/g, ' ').trim(); return s.length > 1 && s.length < 32 && /[a-z]/i.test(s) ? s : ''; }
  function labels(el) {
    var out = [], c = (el.getAttribute('class') || '') + '', m = /lucide-([a-z0-9-]+)/.exec(c), b = el.closest('button,a,label,[role=button],[onclick]'), t = el.querySelector && el.querySelector('title');
    if (t) out.push(['title', words(t.textContent)]);
    if (el.getAttribute('aria-label')) out.push(['title', words(el.getAttribute('aria-label'))]);
    if (el.alt) out.push(['title', words(el.alt)]);
    if (m) out.push(['lucide', m[1]]);
    if (b) out.push(['button', words(b.getAttribute('aria-label') || b.title)], ['text', words(b.innerText || b.textContent)]);
    for (var p = el.parentNode, i = 0; p && p.nodeType === 1 && i < 3; p = p.parentNode, i++) { var x = words(p.innerText || p.textContent); if (x) { out.push(['near', x]); break; } }
    for (p = el, i = 0; p && p.nodeType === 1 && i < 3; p = p.parentNode, i++) { var id = p.id || (p.getAttribute('class') || '').split(' ')[0]; if (id) { out.push(['id', id]); break; } }
    return out.filter(function (x) { return x[1]; });
  }
  function collect(w, screen, seen, put) {
    if (!w.__sealed) throw new Error('left the screen');
    var d = w.document, jobs = [], undo = [];
    try { d.getAnimations().forEach(function (a) { try { a.finish(); } catch (e) { a.cancel(); } }); } catch (e) {}
    function show(el) {   /* a closed menu or sheet: open it just long enough to copy its icons */
      for (var p = el; p && p.nodeType === 1; p = p.parentNode) { var cs = w.getComputedStyle(p); if (cs.display === 'none') { undo.push([p, p.style.getPropertyValue('display'), p.style.getPropertyPriority('display')]); p.style.setProperty('display', p.tagName.toLowerCase() === 'svg' || p.tagName === 'IMG' || p.tagName === 'SPAN' ? 'inline-block' : 'block', 'important'); } }
    }
    function sized(el) { var cs = w.getComputedStyle(el), r = el.getBoundingClientRect(), W = parseFloat(cs.width) || r.width, H = parseFloat(cs.height) || r.height; return { width: W, height: H }; }
    function key(el) { var cs = w.getComputedStyle(el), p = el.parentNode; return el.outerHTML + cs.color + cs.stroke + cs.fill + cs.transform + (p.getAttribute && p.getAttribute('class')) + (p.innerText || '').slice(0, 30); }
    function isWhite(cs) { return /brightness\(0\) invert\(1\)/.test(cs.filter); }

    d.querySelectorAll('svg').forEach(function (el) {
      if (el.parentNode.closest && el.parentNode.closest('svg')) return; if (el.closest(TOOLS)) return;
      var k = key(el); if (seen[k]) return; seen[k] = 1;
      show(el);
      var s = sized(el), big = Math.max(s.width, s.height), n = el.querySelectorAll('*').length, ratio = s.width / s.height;
      if (!big || big < 5 || big > MAX_SIMPLE || (big > MAX && n > 10) || n > 90 || ((ratio > 2.6 || ratio < .38) && !(s.height <= 40 && n > 3 && /logo/i.test(el.outerHTML)))) return;
      var svg; try { svg = vector(el, w, s, turn(el, w), isWhite(w.getComputedStyle(el))); } catch (e) { put.fail(screen, e); return; }
      if (svg) put({ svg: svg, image: /<image/.test(svg), labels: labels(el), px: Math.round(big) });
    });
    d.querySelectorAll('img').forEach(function (el) {
      if (el.closest(TOOLS) || !el.getAttribute('src') || PHOTO.test(decodeURI(el.src)) ) return; var k = 'i' + el.src + w.getComputedStyle(el).filter + (el.parentNode.innerText || '').slice(0, 30); if (seen[k]) return; seen[k] = 1;
      show(el); var s = sized(el); if (s.height > 80 || s.width > 200 || !s.height) return;
      var white = isWhite(w.getComputedStyle(el)), l = labels(el), f = decodeURI(el.src).split('/').pop().replace(/\.\w+(\?.*)?$/, '');
      jobs.push(fromFile(el.src).then(function (r) { if (r && r.svg) put({ svg: white ? r.white : r.svg, image: r.image, labels: [['file', f]].concat(l), file: f, px: Math.round(s.height) }); else put.fail(screen, 'file not copied: ' + f); }));
    });
    d.querySelectorAll('body *').forEach(function (el) {
      if (el.namespaceURI === NS) return;
      var cs = w.getComputedStyle(el);
      if (/symbols|icons|awesome/i.test(cs.fontFamily) && el.childElementCount === 0 && el.textContent.trim()) { var g = glyph(el, w); if (g) put({ svg: g, image: false, labels: [['file', el.textContent.trim()]].concat(labels(el)), font: true, px: parseFloat(cs.fontSize) }); else if (g === null) put.fail(screen, 'icon font not loaded: ' + el.textContent.trim()); return; }
      [cs, w.getComputedStyle(el, '::before'), w.getComputedStyle(el, '::after')].forEach(function (c, i) {
        if (i && c.content === 'none') return;
        [c.backgroundImage, c.maskImage].forEach(function (v, mask) {
          var m = v && /url\("?(.+?)"?\)/.exec(v); if (!m || (PHOTO.test(decodeURIComponent(m[1].replace(/%(?![0-9A-F]{2})/gi, '%25'))) && !/^data:image\/svg/.test(m[1]))) return;
          var W = parseFloat(c.width), H = parseFloat(c.height), bs = parseFloat(c.backgroundSize); if (!mask && bs && !/%|cover|contain/.test(c.backgroundSize)) W = H = bs; if (!(H <= MAX && W <= 200)) return;
          if (/^#/.test(m[1])) return; var k = 'b' + m[1] + (el.innerText || '').slice(0, 30); if (seen[k]) return; seen[k] = 1; var l = labels(el), tint = mask ? colour(c.backgroundColor).c : null;
          jobs.push(fromFile(m[1]).then(function (r) { if (r && r.svg) put({ svg: tint ? r.svg.replace(/(fill|stroke)="#[0-9A-F]{6}"/g, '$1="' + tint + '"') : r.svg, image: r.image, labels: l, px: H }); }));
        });
      });
    });
    undo.reverse().forEach(function (u) { if (u[1]) u[0].style.setProperty('display', u[1], u[2]); else u[0].style.removeProperty('display'); });
    return Promise.all(jobs);
  }
  function visit(frame, screen, put) {
    var seen = {}, w;
    return open(frame, screen.url, screen.seed).then(function () { return wait(260); }).then(function () {
      w = frame.contentWindow; var fonts = w.document.fonts; return fonts && Promise.race([fonts.ready, wait(1500)]);
    }).then(function () {
      if (screen.run) { try { w.eval(screen.run); } catch (e) { put.fail(screen, e); } return wait(screen.wait || 100); }
    }).then(function () { return collect(w, screen, seen, put); }).then(function () {
      if (screen.run) return;
      return source(screen.url).then(function (html) {
        return calls(w, html).reduce(function (p, c) {
          return p.then(function () { try { w.eval(c); } catch (e) { return; } return wait(45).then(function () { return collect(w, screen, seen, put); }); });
        }, Promise.resolve());
      }).then(function () {   /* taps with no function name of their own: show / hide balance, and the portal's tabs and menus */
        var portal = /^portal/.test(screen.url), taps = Array.from(w.document.querySelectorAll('[data-eye],#eyeBtn,[id*="eye" i],[aria-label*="balance" i],[title*="balance" i]' + (portal ? ',main [data-act]:not(a),main [data-tab],main summary' : ''))).slice(0, portal ? 16 : 3);
        return taps.reduce(function (p, b) {
          return p.then(function () { if (!b.isConnected) return; try { b.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); } catch (e) { return; } return wait(portal ? 70 : 45).then(function () { return collect(w, screen, seen, put); }); });
        }, Promise.resolve());
      });
    });
  }

  /* ---------- Same icon, once ---------- */
  function shapeKey(svg) {
    return svg.replace(/<image[^>]*href="([^"]*)"[^>]*>/g, function (_, h) { return hash(h); })
      .replace(/ (fill|stroke|stop-color)="(none|[^"]*)"/g, function (_, k, v) { return v === 'none' ? '' : ' ' + k; })
      .replace(/ (stroke-width|stroke-opacity|fill-opacity|stop-opacity|opacity|width|height|viewBox|stroke-linecap|stroke-linejoin|stroke-dashoffset|xmlns)="[^"]*"/g, '')
      .replace(/-?\d*\.\d+/g, function (n) { return (+n).toFixed(1); }).replace(/([a-zA-Z])\s+/g, '$1 ').replace(/[\s,]+/g, ' ');
  }
  function picture(svg, S) {   /* what it looks like: 32×32 trimmed outline, brightness, and whether anything shows at all */
    return new Promise(function (done) {
      var i = new Image(); i.onerror = function () { done(null); };
      i.onload = function () {
        S = S || 128; var cv = document.createElement('canvas'); cv.width = cv.height = S; var x = cv.getContext('2d', { willReadFrequently: true }), k = S / Math.max(i.width, i.height);
        x.drawImage(i, 0, 0, i.width * k, i.height * k); var p; try { p = x.getImageData(0, 0, S, S).data; } catch (e) { return done(null); }
        var l = S, t = S, r = -1, b = -1, sum = 0, lum = 0, r1 = 0, g1 = 0, b1 = 0, flat = true, first = null;
        for (var y = 0; y < S; y++) for (var c = 0; c < S; c++) { var o = (y * S + c) * 4, a = p[o + 3]; if (a < 12) continue; l = Math.min(l, c); r = Math.max(r, c); t = Math.min(t, y); b = Math.max(b, y); sum += a; lum += a * (.299 * p[o] + .587 * p[o + 1] + .114 * p[o + 2]); if (a > 200) { if (!first) first = [p[o], p[o + 1], p[o + 2]]; else if (Math.abs(first[0] - p[o]) + Math.abs(first[1] - p[o + 1]) + Math.abs(first[2] - p[o + 2]) > 60) flat = false; } }
        if (r < 0) return done({ blank: true });
        var s = Math.max(r - l + 1, b - t + 1), q = document.createElement('canvas'); q.width = q.height = 32; var z = q.getContext('2d', { willReadFrequently: true }); z.imageSmoothingQuality = 'high'; z.drawImage(cv, l, t, r - l + 1, b - t + 1, (32 - (r - l + 1) * 32 / s) / 2, (32 - (b - t + 1) * 32 / s) / 2, (r - l + 1) * 32 / s, (b - t + 1) * 32 / s);
        var d = z.getImageData(0, 0, 32, 32).data, sig = new Uint8Array(1024); for (y = 0; y < 1024; y++) sig[y] = d[y * 4 + 3];
        done({ sig: sig, flat: flat, light: Math.round(lum / sum), fillRate: sum / 255 / (S * S) });
      };
      i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }
  /* the same check over a long list, a few at a time so the page keeps moving */
  function pictures(list, S, tick) {
    var out = [], at = 0;
    function next() { if (at >= list.length) return; var i = at++; return picture(list[i], S).then(function (p) { out[i] = p; tick(); return next(); }); }
    return Promise.all(Array.from({ length: 24 }, next)).then(function () { return out; });
  }
  function near(a, b) { for (var i = 0, d = 0, m = 0; i < 1024; i++) { d += Math.abs(a[i] - b[i]); m += Math.max(a[i], b[i]); } return d / m; }

  function scan(onProgress, only) {
    lab = document.createElement('div'); lab.style.cssText = 'position:fixed;left:-9999px;top:0;width:600px'; document.body.appendChild(lab);
    var pool = document.createElement('div'); pool.style.cssText = 'position:fixed;left:-20000px;top:0;pointer-events:none'; pool.setAttribute('aria-hidden', 'true'); document.body.appendChild(pool);
    var icons = {}, problems = [], done = 0, list, print;
    return screens().then(function (l) { return fingerprint(l).then(function (f) { list = only ? l.filter(only) : l; return f; }); }).then(function (f) {
      print = f; var at = 0;
      function worker() {
        function next() {
          if (at >= list.length) return; var n = at++, sc = list[n], fr = document.createElement('iframe');   /* a fresh frame each time: nothing left over from the last screen */
          fr.tabIndex = -1; fr.setAttribute('sandbox', 'allow-same-origin allow-scripts'); fr.style.cssText = 'width:390px;height:844px;border:0'; pool.appendChild(fr);
          onProgress(done, list.length * 13 / 12, sc.service + ' · ' + sc.label);
          function put(ic) {
            var k = shapeKey(ic.svg), e = icons[k] || (icons[k] = { image: ic.image, font: ic.font, file: ic.file, px: 0, looks: {}, uses: {}, labels: {} });
            var v = e.looks[ic.svg] || (e.looks[ic.svg] = {}); v[n] = 1; e.uses[n] = 1; e.px = Math.max(e.px, ic.px || 0);
            ic.labels.forEach(function (x) { x = x.join(':'); e.labels[x] = (e.labels[x] || 0) + 1; });
          }
          put.fail = function (s, e) { var m = s.label + ': ' + (e && e.message || e); if (problems.indexOf(m) < 0) problems.push(m); };
          return Promise.race([visit(fr, sc, put).catch(function () { return wait(600).then(function () { return visit(fr, sc, put); }); }), wait(25000).then(function () { throw new Error('took too long'); })]).catch(function (e) { put.fail(sc, e); }).then(function () { fr.remove(); done++; onProgress(done, list.length * 13 / 12, sc.service + ' · ' + sc.label); return next(); });
        }
        return next();
      }
      return Promise.all(Array.from({ length: Math.min(FRAMES, navigator.hardwareConcurrency || 4) }, worker));
    }).then(function () {
      return Promise.all(LEFT.map(function (l) {
        return leftOver(l).then(function (r) {
          var k = shapeKey(r.svg); if (icons[k]) return;   /* a screen shows it after all */
          var n = list.push({ service: UNUSED, label: l[1].split('/').pop(), url: l[1] }) - 1, e = icons[k] = { image: r.image, px: 24, looks: {}, uses: {}, labels: {}, left: true };
          e.looks[r.svg] = {}; e.looks[r.svg][n] = 1; e.uses[n] = 1; e.labels['title:' + l[0]] = 1;
        }).catch(function (e) { problems.push(l[0] + ': ' + e.message); });
      }));
    }).then(function () {
      var arr = Object.keys(icons).sort().map(function (k) { var e = icons[k]; e.id = hash(k); e.ids = [e.id]; e.main = Object.keys(e.looks).sort(function (a, b) { return Object.keys(e.looks[b]).length - Object.keys(e.looks[a]).length || (a < b ? -1 : 1); })[0]; return e; });
      var left = arr.reduce(function (t, e) { return t + 1 + Object.keys(e.looks).length; }, 0), did = 0;
      function tick() { if (++did % 20 === 0) onProgress(list.length + did / left * list.length / 12, list.length * 13 / 12, 'Sorting the icons'); }
      return pictures(arr.map(function (e) { return e.main; }), 128, tick).then(function (ps) {
        ps.forEach(function (p, i) { arr[i].pic = p; });
        arr = arr.filter(function (e) { return e.pic && !e.pic.blank; }).sort(function (a, b) { return !!a.left - !!b.left || Object.keys(b.uses).length - Object.keys(a.uses).length || (a.id < b.id ? -1 : 1); });
        var out = [];
        arr.forEach(function (e) {
          var twin = e.pic.flat && !e.image && out.filter(function (o) { return o.pic.flat && !o.image && near(o.pic.sig, e.pic.sig) < .1; })[0];
          if (!twin) { out.push(e); return; }
          if (e.left) return;
          twin.ids.push(e.id); Object.assign(twin.uses, e.uses); twin.px = Math.max(twin.px, e.px);
          Object.keys(e.labels).forEach(function (k) { twin.labels[k] = (twin.labels[k] || 0) + e.labels[k]; });
          Object.keys(e.looks).forEach(function (k) { twin.looks[k] = Object.assign(twin.looks[k] || {}, e.looks[k]); });
        });
        return Promise.all(out.map(function (e) {
          var looks = Object.keys(e.looks).sort(function (a, b) { return Object.keys(e.looks[b]).length - Object.keys(e.looks[a]).length || (a < b ? -1 : 1); });
          return pictures(looks, 48, tick).then(function (ps) {
            return { ids: e.ids, image: !!e.image, font: !!e.font, file: e.file || '', px: e.px,
              labels: Object.keys(e.labels).sort(function (a, b) { return e.labels[b] - e.labels[a]; }).slice(0, 12).map(function (k) { return [k, e.labels[k]]; }),
              looks: looks.map(function (l, i) { return { svg: l, light: ps[i] && !ps[i].blank ? ps[i].light : 0, blank: !ps[i] || !!ps[i].blank, on: Object.keys(e.looks[l]).map(Number) }; }).filter(function (l) { return !l.blank; }).map(function (l) { delete l.blank; return l; }) };
          });
        }));
      });
    }).then(function (found) {
      lab.remove(); pool.remove();
      return { fingerprint: print, when: new Date().toISOString(), screens: list.map(function (s) { return [s.service, s.label, s.url]; }), icons: found, problems: problems };
    });
  }
  window.IconScan = { screens: screens, fingerprint: fingerprint, scan: scan };
})();
