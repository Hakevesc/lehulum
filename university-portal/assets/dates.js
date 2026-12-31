/* Date filter: the Income Protection date button and calendar, shared by the dashboard, lists and reports.
   U.dates(key)            a range, starting on "All dates"
   U.dates(key, 'semester') a range, starting on this semester
   U.dates(key, 'asof')    one day: balances as they stood at the end of it */
(function () {
  'use strict';
  const P = window.Portal, U = window.Uni, fmt = P.fmt, D = P.data, T = D.TODAY;
  const shift = U.shiftDay = (day, n) => { const d = new Date(day + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const lastEnd = shift(T.slice(0, 7) + '-01', -1), ALL = ['All dates', '', ''];
  const RANGE = { today: ['Today', T, T], last7: ['Last 7 days', shift(T, -6), T], month: ['This month', T.slice(0, 7) + '-01', T], lastMonth: ['Last month', lastEnd.slice(0, 7) + '-01', lastEnd], semester: ['This semester', D.periods[0].start, T] };
  const DAY = { today: ['Today', T, T], week: ['A week ago', shift(T, -7), shift(T, -7)], lastMonth: ['End of last month', lastEnd, lastEnd] };
  const pop = { key: null, first: null, month: '' };
  const modes = {};
  const quicks = key => modes[key] === 'asof' ? DAY : modes[key] === 'semester' ? RANGE : Object.assign({ all: ALL }, RANGE);
  const state = key => { const s = P.filters('date.' + key); if (s.from === undefined) { const q = modes[key] === 'asof' ? DAY.today : modes[key] === 'semester' ? RANGE.semester : ALL; s.from = q[1]; s.to = q[2]; } return s; };

  U.dates = function (key, mode) {
    modes[key] = mode || 'range';
    const s = state(key), q = Object.keys(quicks(key)).find(k => quicks(key)[k][1] === s.from && quicks(key)[k][2] === s.to);
    const asof = mode === 'asof';
    return {
      from: s.from, to: s.to, quick: q,
      has: at => !s.to || (!!at && at.slice(0, 10) >= s.from && at.slice(0, 10) <= s.to),
      /* dots: dates that have records */
      html(dots) {
        const open = pop.key === key, label = asof ? 'Up to ' + fmt.date(s.to) : q ? quicks(key)[q][0] : s.from === s.to ? fmt.date(s.from) : fmt.date(s.from) + ' – ' + fmt.date(s.to);
        return '<div class="dash-date"><button type="button" class="dash-datepill" data-act="date.open" data-key="' + key + '" aria-haspopup="dialog" aria-expanded="' + open + '">' + P.icon('calendar') + '<span>' + label + '</span>' + P.icon('chevronDown') + '</button>' + (open ? calendar(key, s, q, dots || []) : '') + '</div>';
      }
    };
  };
  function calendar(key, s, q, dots) {
    const [y, m] = pop.month.split('-').map(Number), days = new Date(Date.UTC(y, m, 0)).getUTCDate(), has = new Set(dots.filter(Boolean).map(d => d.slice(0, 10)));
    let cells = '<span class="cal-d out"></span>'.repeat(new Date(Date.UTC(y, m - 1, 1)).getUTCDay());
    for (let d = 1; d <= days; d++) {
      const k = pop.month + '-' + String(d).padStart(2, '0'), end = k === s.from || k === s.to;
      cells += '<button type="button" class="cal-d' + (end ? ' end' : k > s.from && k < s.to ? ' in' : '') + '" data-act="date.day" data-key="' + key + '" data-date="' + k + '" aria-label="' + fmt.date(k) + '" aria-pressed="' + end + '"' + (k > T ? ' disabled' : '') + '><span>' + d + '</span><i class="cal-dots">' + (has.has(k) ? '<em class="premium"></em>' : '') + '</i></button>';
    }
    const name = new Date(Date.UTC(y, m - 1, 1)).toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' }), all = quicks(key);
    const step = (n, label, flip) => '<button type="button" class="icon-btn sm" data-act="date.month" data-n="' + n + '" aria-label="' + label + '">' + (flip ? '<span class="flip-x">' + P.icon('chevron') + '</span>' : P.icon('chevron')) + '</button>';
    return '<div class="dash-datemenu u-dates" role="dialog" aria-label="Choose dates"><div class="u-quick">' + Object.keys(all).map(x => '<button type="button" class="' + (x === q ? 'on' : '') + '" data-act="date.quick" data-key="' + key + '" data-q="' + x + '">' + all[x][0] + '</button>').join('') + '</div>' +
      '<div class="cal-top">' + step(-1, 'Previous month', true) + '<b>' + name + ' ' + y + '</b>' + step(1, 'Next month') + '</div>' +
      '<div class="cal-grid">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(w => '<span class="cal-w">' + w + '</span>').join('') + cells + '</div></div>';
  }
  const close = () => { pop.key = pop.first = null; };
  function set(key, from, to) { const s = state(key); s.from = from; s.to = to; Object.values(P.state.filters).forEach(f => { f.page = 1; }); }
  P.action('date.open', d => { if (pop.key === d.key) close(); else { pop.key = d.key; pop.first = null; pop.month = (state(d.key).to || T).slice(0, 7); } P.render(); });
  P.action('date.quick', d => { const q = quicks(d.key)[d.q]; set(d.key, q[1], q[2]); close(); P.render(); });
  P.action('date.month', d => { const [y, m] = pop.month.split('-').map(Number); pop.month = new Date(Date.UTC(y, m - 1 + Number(d.n), 1)).toISOString().slice(0, 7); P.render(); });
  /* In a range the first tap starts it and the second ends it */
  P.action('date.day', function (d) {
    const a = pop.first, b = d.date;
    if (modes[d.key] === 'asof') { set(d.key, b, b); close(); }
    else if (!a) { set(d.key, b, b); pop.first = b; }
    else { set(d.key, a < b ? a : b, a < b ? b : a); close(); }
    P.render();
  });
  const shut = () => { if (pop.key) { close(); if (P.state.user) P.render(); } };
  document.addEventListener('click', e => { if (!e.target.closest('.dash-date')) { if (e.target.closest('[data-go]')) close(); else shut(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });

  /* Balances and clearance as they stood at the end of a day */
  U.paidBy = (o, day) => U.sum(D.payments.filter(p => p.obligationId === o.id && p.status === 'Successful' && p.confirmedAt.slice(0, 10) <= day), p => p.amount);
  U.leftBy = (o, day) => Math.max(0, o.amount - U.paidBy(o, day));
  U.owedBy = (s, day) => U.sum(U.obs(s), o => U.leftBy(o, day));
  U.clearedBy = (s, day) => U.clearItems(s).length > 0 && U.clearItems(s).every(o => !U.leftBy(o, day));
})();
