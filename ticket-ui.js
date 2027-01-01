/* Shared by Buy Ticket.html and Tickets.html: the date rail with picture tickets, the Popular row and the match picture.
   Each page sets TKUI.pick(id) = what a tap on a ticket does. */
(function () {
  // League matches have no photo: the two shirts meet, with both crests
  const art = (e, px) => e.type === 'sport' && e.league !== 'National'
    ? `<span class="duel"><i style="background:${TK.TEAMS[e.home].c[0]}"></i><i style="background:${TK.TEAMS[e.away].c[0]}"></i>${TK.crest(e.home, px)}${TK.crest(e.away, px)}</span>` : `<img${e.type === 'cinema' ? ' class="film"' : ''} src="${e.img}" alt="" draggable="false">`;
  const from = e => `${TK.fromPrice(e).toLocaleString('en-US')} ETB`;
  const popular = L => `<div class="pops small">${L.map(e => `<button class="pop" onclick="TKUI.pick('${e.id}')"><i class="pop-pic">${art(e, 60)}<span><b>${e.t}</b><small>${e.city}</small></span></i><strong><small>From</small>${from(e)}</strong></button>`).join('')}</div>`;

  /* Dates down the left, tickets on the right. Tap a date to jump to it; the rail follows the scroll. */
  const key = t => new Date(t).toDateString();
  function agenda(L) {
    L = L.slice().sort((a, b) => a.when - b.when); let mon = '';
    const days = [...new Set(L.map(e => key(e.when)))].map(k => { const d = TK.dayOf(k), m = d.mon !== mon ? `<em>${mon = d.mon}</em>` : ''; return `${m}<button data-day="${k}" onclick="TKUI.jump('${k}')" aria-label="${d.dow} ${d.d} ${d.mon}"><b>${d.d}</b><small>${d.dow}</small></button>`; });
    return `<div class="ag"><div class="ag-rail">${days.join('')}</div><div class="ag-list">${L.map(e => `<button class="ag-card" data-day="${key(e.when)}" onclick="TKUI.pick('${e.id}')"><i class="ag-pic">${art(e, 46)}</i><span><em>${e.type === 'cinema' ? '★ ' + e.rate : TK.hr(e.when)}</em><b>${e.t}</b><small>${e.venue}</small><strong><small>From</small> ${from(e)}</strong></span></button>`).join('')}</div></div>`;
  }
  let box = null, held = '', gliding = 0;
  const top = () => { const h = box.querySelector('.header-nav'); return (h && getComputedStyle(h).position === 'sticky' ? h.offsetHeight : 0) + 12; };
  function mark(k) {
    const rail = box.querySelector('.ag-rail');
    rail.querySelectorAll('button').forEach(b => { const on = b.dataset.day === k; if (on && !b.classList.contains('on')) rail.scrollTo({ top: b.offsetTop - rail.clientHeight / 2 + 28, behavior: 'smooth' }); b.classList.toggle('on', on); });
  }
  function sync() {
    const ag = box.querySelector('.ag'); if (!ag) return;
    if (held) return mark(held);
    // The reading line moves from the top to the bottom of the screen, so the last dates get their turn too
    const r = box.getBoundingClientRect(), k = r.height / box.clientHeight || 1, s0 = box.scrollTop + (ag.getBoundingClientRect().top - r.top) / k - top(), end = box.scrollHeight - box.clientHeight;
    const t = Math.min(1, Math.max(0, (box.scrollTop - s0) / Math.max(1, end - s0))), y = r.top + (top() + 4 + t * (box.clientHeight - top() - 20)) * k;
    const cards = [...ag.querySelectorAll('.ag-card')], now = cards.filter(c => c.getBoundingClientRect().top <= y).pop() || cards[0];
    if (now) mark(now.dataset.day);
  }
  function jump(k) {
    const c = box.querySelector(`.ag-card[data-day="${k}"]`), r = box.getBoundingClientRect(), z = r.height / box.clientHeight || 1;
    held = k; mark(k);
    const a = box.scrollTop, d = Math.min(box.scrollHeight - box.clientHeight, a + (c.getBoundingClientRect().top - r.top) / z - top()) - a, t0 = performance.now();
    cancelAnimationFrame(gliding); if (matchMedia('(prefers-reduced-motion: reduce)').matches) { box.scrollTop = a + d; return; }
    const step = now => { if (!held) return; const t = Math.min(1, Math.max(0, (now - t0) / 360)); box.scrollTop = a + d * (1 - (1 - t) ** 3); if (t < 1) gliding = requestAnimationFrame(step); }; gliding = requestAnimationFrame(step);
  }
  // Call after every draw that may hold an agenda
  function wire(scroller) {
    if (box !== scroller) {
      box = scroller; box.addEventListener('scroll', sync, { passive: true });
      ['wheel', 'touchmove', 'keydown'].forEach(n => box.addEventListener(n, e => { if (!e.target.closest('.ag-rail')) held = ''; }, { passive: true }));
    }
    held = ''; const rail = box.querySelector('.ag-rail'); if (!rail) return;
    rail.style.top = top() + 'px'; rail.style.maxHeight = box.clientHeight - top() - 12 + 'px'; sync();
  }

  // Mouse drag for swipe rows (touch scrolls by itself)
  let pull = null;
  document.addEventListener('pointerdown', e => { const p = e.pointerType === 'mouse' && e.target.closest('.pops, .passes'); pull = p ? { p, x: e.clientX, l: p.scrollLeft, m: false } : null; });
  document.addEventListener('pointermove', e => { if (!pull || !e.buttons) return; const d = e.clientX - pull.x; if (Math.abs(d) > 6) { pull.m = true; pull.p.style.scrollSnapType = 'none'; } if (pull.m) pull.p.scrollLeft = pull.l - d; });
  document.addEventListener('pointerup', () => { if (pull) pull.p.style.scrollSnapType = ''; });
  document.addEventListener('click', e => { if (pull && pull.m) { e.stopPropagation(); e.preventDefault(); } pull = null; }, true);

  /* Code 39, the bars a gate scanner reads */
  const C39 = { 0: '000110100', 1: '100100001', 2: '001100001', 3: '101100000', 4: '000110001', 5: '100110000', 6: '001110000', 7: '000100101', 8: '100100100', 9: '001100100', A: '100001001', B: '001001001', C: '101001000', D: '000011001', E: '100011000', F: '001011000', G: '000001101', H: '100001100', I: '001001100', J: '000011100', K: '100000011', L: '001000011', M: '101000010', N: '000010011', O: '100010010', P: '001010010', Q: '000000111', R: '100000110', S: '001000110', T: '000010110', U: '110000001', V: '011000001', W: '111000000', X: '010010001', Y: '110010000', Z: '011010000', '-': '010000101', '*': '010010100' };
  function bars(text) {
    let x = 0, o = '';
    for (const ch of '*' + text.toUpperCase().replace(/[^0-9A-Z-]/g, '') + '*') { [...C39[ch]].forEach((w, i) => { const n = w === '1' ? 3 : 1; if (i % 2 === 0) o += `M${x} 0h${n}v60h-${n}z`; x += n; }); x++; }
    return `<svg viewBox="0 0 ${x - 1} 60" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true"><path d="${o}" fill="#1C1C21"/></svg>`;
  }
  window.TKUI = { art, popular, agenda, wire, jump, bars, pick: () => {} };
})();
