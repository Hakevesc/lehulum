/* Events & tickets demo data (concert, cinema, sport + the rest), shared by Buy Ticket.html (browse) and Tickets.html
   (details, seats, checkout, my tickets). Dates are relative to today. */
(function () {
  const ICON = {
    music: '<svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    cinema: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M7 5v14M17 5v14"/></svg>',
    sport: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m12 7 4 3-1.5 4.5h-5L8 10z"/><path d="M12 3v4M21 10l-5 0M18 19l-3.5-4.5M6 19l3.5-4.5M3 10h5"/></svg>',
    park: '<svg viewBox="0 0 24 24"><path d="M12 3 6 12h3l-4 6h14l-4-6h3z"/><path d="M12 18v3"/></svg>',
    training: '<svg viewBox="0 0 24 24"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c2 2 10 2 12 0v-5"/></svg>',
    theatre: '<svg viewBox="0 0 24 24"><path d="M3 21V10M21 21V10M5 21h14M12 10V3"/><path d="M8 7l4-4 4 4"/></svg>',
    bus: '<svg viewBox="0 0 24 24"><path d="M6 3h12l1 8H5l1-8z"/><path d="M6 11v7M18 11v7M4 18h16l1 3H3l1-3z"/></svg>',
    event: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
    all: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>'
  };
  const CATS = [
    { name: 'Concerts', bg: '#FE353D', kind: 'music' }, { name: 'Sports', bg: '#0F62FE', kind: 'sport' },
    { name: 'Cinema', bg: '#1C1C21', kind: 'cinema' }, { name: 'Tour & Park', bg: '#1FC83B', kind: 'park' },
    { name: 'Training', bg: '#0E9F9A', kind: 'training' }, { name: 'Theatre', bg: '#C2185B', kind: 'theatre' },
    { name: 'Transport', bg: '#F5901E', kind: 'bus' }, { name: 'All', bg: '#1C1C21', kind: 'all' }
  ];
  const at = (days, h) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + days); d.setHours(h); return d.getTime(); };
  const IMG = 'assets/tickets/';
  /* Three designed types (type: concert | cinema | sport); the rest use the plain event page.
     seats: sections, each with a price, map colour and its blocks on the arena map.
     types: ticket types with a price (no seats; every concert). Concerts list VIP first. */
  const EVENTS = [
    { id: 'ev1', tint: '#2B0709', type: 'concert', t: 'Big Live Music Festival', cat: 'Concerts', kind: 'music', bg: '#C41520', img: IMG + 'concert-live.webp', top: 1, venue: 'Millennium Hall', city: 'Addis Ababa', when: at(3, 22),
      lineup: [['Selam Tesfa', 1], ['DJ Natty', 2], ['Abebe Sax', 3], ['Hana Gold', 4]],
      types: [{ name: 'VVIP', price: 1500, perk: 'Front of stage, free drinks', color: '#FE353D' }, { name: 'VIP', price: 800, perk: 'Near the stage, own entrance', color: '#F5A524' }, { name: 'Regular', price: 400, perk: 'Standing area', color: '#2F80ED' }, { name: 'Balcony', price: 250, perk: 'Upper level', color: '#8B7CF6' }] },
    { id: 'ev3', tint: '#0B1730', type: 'concert', t: 'Addis Jazz Night', cat: 'Concerts', kind: 'music', bg: '#1B2A4A', img: IMG + 'concert-jazz.webp', venue: 'African Union Hall', city: 'Addis Ababa', when: at(4, 19),
      lineup: [['Abebe Sax', 3], ['Hana Gold', 4]],
      types: [{ name: 'VIP', price: 650, perk: 'Front tables, own entrance', color: '#F5A524' }, { name: 'Regular', price: 300, perk: 'Main hall', color: '#2F80ED' }] },
    { id: 'ev8', tint: '#2B1320', type: 'concert', t: 'Hawassa Lake Festival', cat: 'Concerts', kind: 'music', bg: '#9B5B10', img: IMG + 'concert-lake.webp', top: 1, venue: 'Lake Hawassa Park', city: 'Hawassa', when: at(20, 17),
      lineup: [['Hana Gold', 4], ['DJ Natty', 2], ['Selam Tesfa', 1]],
      types: [{ name: 'VIP', price: 500, perk: 'Near the stage, own entrance', color: '#F5A524' }, { name: 'Regular', price: 250, perk: 'Lakeside lawn', color: '#2F80ED' }] },
    { id: 'ev15', tint: '#23104A', type: 'concert', t: 'Hana Gold Live', cat: 'Concerts', kind: 'music', bg: '#5B2FB0', img: IMG + 'concert-hana.webp', venue: 'Ghion Garden', city: 'Addis Ababa', when: at(8, 20),
      lineup: [['Hana Gold', 4]],
      types: [{ name: 'VIP', price: 700, perk: 'Near the stage, own entrance', color: '#F5A524' }, { name: 'Regular', price: 350, perk: 'Garden area', color: '#2F80ED' }] },
    { id: 'ev16', tint: '#0A2148', type: 'concert', t: 'DJ Natty Open Air', cat: 'Concerts', kind: 'music', bg: '#1456B8', img: IMG + 'concert-natty.webp', venue: 'Bole Rooftop', city: 'Addis Ababa', when: at(14, 21),
      lineup: [['DJ Natty', 2]],
      types: [{ name: 'Regular', price: 200, perk: 'Rooftop area', color: '#2F80ED' }] },

    { id: 'ev2', tint: '#0D0D10', glow: ['#FF4A2E', '#FFB03A'], type: 'cinema', t: 'Mission Galore', cat: 'Cinema', kind: 'cinema', bg: '#1C1C21', img: IMG + 'film-mission.webp', genre: ['Action', 'Thriller'], mins: 124, age: '13+', rate: 8.4, venue: 'Edna Mall Cinema', city: 'Addis Ababa', when: at(0, 20), price: 180,
      story: 'One agent, one night, and a city that wants her gone.' },
    { id: 'ev9', tint: '#0D0D10', glow: ['#FF9A2E', '#1FB6B0'], type: 'cinema', t: 'The Last Caravan', cat: 'Cinema', kind: 'cinema', bg: '#1C1C21', img: IMG + 'film-caravan.webp', genre: ['Adventure', 'Drama'], mins: 138, age: 'All', rate: 8.9, venue: 'Edna Mall Cinema', city: 'Addis Ababa', when: at(0, 20), price: 180,
      story: 'A salt trader crosses the Danakil one last time.' },
    { id: 'ev10', tint: '#0D0D10', glow: ['#E23BFF', '#2F7BFF'], type: 'cinema', t: 'Merkato Nights', cat: 'Cinema', kind: 'cinema', bg: '#1C1C21', img: IMG + 'film-merkato.webp', genre: ['Romance', 'Drama'], mins: 109, age: '16+', rate: 7.8, venue: 'Bole Cinema', city: 'Addis Ababa', when: at(0, 21), price: 180,
      story: 'Two strangers share one umbrella in the rainy season.' },
    { id: 'ev11', tint: '#0D0D10', glow: ['#FFD23F', '#35B6FF'], type: 'cinema', t: 'Walia', cat: 'Cinema', kind: 'cinema', bg: '#1C1C21', img: IMG + 'film-walia.webp', genre: ['Animation', 'Family'], mins: 96, age: 'All', rate: 8.1, venue: 'Bole Cinema', city: 'Addis Ababa', when: at(0, 16), price: 180,
      story: 'A young ibex and a gelada race to save their mountain.' },

    { id: 'ev4', tint: '#0A2417', type: 'sport', league: 'National', home: 'ETH', away: 'KEN', t: 'Ethiopia vs Kenya', cat: 'Sports', kind: 'sport', bg: '#12241B', img: IMG + 'sport-hero.webp', venue: 'Addis Ababa Stadium', city: 'Addis Ababa', when: at(9, 16), seats: stadium(600, 300, 100) },
    { id: 'ev12', tint: '#0A2417', type: 'sport', league: 'League', home: 'ADC', away: 'HWC', t: 'Addis City vs Lake City', cat: 'Sports', kind: 'sport', bg: '#12241B', img: IMG + 'sport-hero.webp', venue: 'Addis Ababa Stadium', city: 'Addis Ababa', when: at(2, 15), seats: stadium(400, 200, 80) },
    { id: 'ev13', tint: '#0A2417', type: 'sport', league: 'League', home: 'ADM', away: 'NIL', t: 'Rift Valley vs Blue Nile', cat: 'Sports', kind: 'sport', bg: '#12241B', img: IMG + 'sport-hero.webp', venue: 'Adama Stadium', city: 'Adama', when: at(5, 16), seats: stadium(350, 180, 60) },
    { id: 'ev14', tint: '#0A2417', type: 'sport', league: 'Cup', home: 'HWC', away: 'NIL', t: 'Lake City vs Blue Nile', cat: 'Sports', kind: 'sport', bg: '#12241B', img: IMG + 'sport-hero.webp', venue: 'Hawassa Stadium', city: 'Hawassa', when: at(12, 18), seats: stadium(400, 200, 80) },

    { id: 'ev5', tint: '#2A1606', img: IMG + 'more-bus.webp', t: 'Sky Bus: Addis → Hawassa', cat: 'Transport', kind: 'bus', bg: '#F5901E', venue: 'Departs Meskel Square', city: 'Addis Ababa', when: at(1, 6), trip: { to: 'Hawassa', h: 4, dep: 6, op: 'Sky Bus' },
      types: [{ name: 'Seat', price: 95 }] },
    { id: 'ev6', tint: '#0C2414', img: IMG + 'more-park.webp', t: 'Entoto Park Day Pass', cat: 'Tour & Park', kind: 'park', bg: '#2E7D32', venue: 'Entoto Park', city: 'Addis Ababa', when: at(6, 9), note: 'Forest walks and views', days: 1, star: 4.5,
      types: [{ name: 'Adult', price: 150 }, { name: 'Child', price: 75 }] },
    { id: 'ev7', tint: '#06282A', img: IMG + 'more-skills.webp', t: 'Digital Skills Workshop', cat: 'Training', kind: 'training', bg: '#0E9F9A', venue: 'Adama Science University', city: 'Adama', when: at(12, 9), note: '3 days', room: 20,
      types: [{ name: 'Regular', price: 500 }] }
  ];
  // More of the same services. extra: only in its own list and search, not on the front page
  const more = (id, cat, kind, img, tint, t, venue, city, when, note, types, o) => EVENTS.push(Object.assign({ id, cat, kind, img: IMG + img + '.webp', tint, bg: tint, t, venue, city, when, note, types: types.map(([name, price]) => ({ name, price })) }, o));
  const X = { extra: 1 }, AA = 'Addis Ababa';
  more('th1', 'Theatre', 'theatre', 'play-queen', '#2B0A0C', 'The Gold Crown', 'National Theatre', AA, at(5, 19), 'Drama', [['Stalls', 300], ['Balcony', 200]]);
  more('th2', 'Theatre', 'theatre', 'play-coffee', '#33220A', 'Whose Coffee?', 'Piassa Stage', AA, at(7, 18), 'Comedy', [['Regular', 180]], X);
  more('th3', 'Theatre', 'theatre', 'play-dance', '#120E3A', 'Eskista Nights', 'National Theatre', AA, at(9, 19), 'Dance', [['Stalls', 350], ['Balcony', 220]], X);
  more('th4', 'Theatre', 'theatre', 'play-laugh', '#0C2420', 'Laugh Out Addis', 'Piassa Stage', AA, at(11, 20), 'Stand-up', [['Regular', 200], ['Front row', 320]], X);
  more('pk2', 'Tour & Park', 'park', 'more-lake', '#2A1710', 'Langano Beach Day', 'Lake Langano', 'Oromia', at(4, 6), 'Beach and boat ride', [['Adult', 900], ['Child', 450]], { extra: 1, days: 1, star: 4.6, pop: 5 });
  more('pk3', 'Tour & Park', 'park', 'more-awash', '#1F2A10', 'Awash Falls Safari', 'Awash National Park', 'Afar', at(10, 6), 'Game drive with a guide', [['Adult', 1800], ['Child', 900]], { extra: 1, days: 1, star: 4.5 });
  more('pk4', 'Tour & Park', 'park', 'more-simien', '#0F2616', 'Simien Mountains', 'Simien Mountains', 'Amhara', at(17, 6), 'Hike with a guide', [['Adult', 6500]], { extra: 1, days: 3, star: 4.9, pop: 2 });
  more('pk5', 'Tour & Park', 'park', 'more-lalibela', '#2E120A', 'Lalibela Churches', 'Lalibela', 'Amhara', at(9, 6), 'Rock churches with a guide', [['Adult', 7800], ['Child', 5200]], { extra: 1, days: 2, star: 4.9, pop: 1 });
  more('pk6', 'Tour & Park', 'park', 'more-danakil', '#2B1408', 'Danakil Depression', 'Danakil', 'Afar', at(21, 6), 'Salt, colour and lava', [['Adult', 14500]], { extra: 1, days: 3, star: 4.8, pop: 3 });
  more('pk7', 'Tour & Park', 'park', 'more-falls', '#14280F', 'Blue Nile Falls', 'Blue Nile Falls', 'Amhara', at(11, 6), 'Falls walk and boat', [['Adult', 5400], ['Child', 3600]], { extra: 1, days: 2, star: 4.7, pop: 4 });
  more('pk8', 'Tour & Park', 'park', 'more-gondar', '#24200E', 'Gondar Castles', 'Fasil Ghebbi', 'Amhara', at(13, 6), 'Castle tour', [['Adult', 5900], ['Child', 3900]], { extra: 1, days: 2, star: 4.7 });
  more('pk9', 'Tour & Park', 'park', 'more-wenchi', '#0C2030', 'Wenchi Crater Lake', 'Wenchi', 'Oromia', at(7, 6), 'Horse ride and lake', [['Adult', 1600], ['Child', 800]], { extra: 1, days: 1, star: 4.6 });
  more('tr2', 'Training', 'training', 'more-barista', '#24160E', 'Barista Basics', 'Bole Skills Centre', AA, at(5, 9), '2 days', [['Regular', 750]], { extra: 1, room: 12 });
  more('tr3', 'Training', 'training', 'more-repair', '#0B1D3E', 'Phone Repair', 'Bole Skills Centre', AA, at(8, 9), '5 days', [['Regular', 1200]], { extra: 1, room: 15 });
  more('tr4', 'Training', 'training', 'more-baking', '#3A1614', 'Baking for Business', 'Bole Skills Centre', AA, at(15, 9), '4 days', [['Regular', 950]], { extra: 1, room: 16 });
  // Buses leave every day: [to, hours on the road, [[departure, company, price]]]
  [['Hawassa', 4, [[9, 'Rift Line', 85], [13, 'Sky Bus', 95]]], ['Adama', 2, [[7, 'Rift Line', 40], [10, 'Sky Bus', 50], [14, 'Rift Line', 40], [18, 'Sky Bus', 50]]], ['Bahir Dar', 9, [[5, 'Sky Bus', 260], [6, 'Rift Line', 230]]], ['Dire Dawa', 8, [[5, 'Rift Line', 220], [7, 'Sky Bus', 250]]], ['Jimma', 6, [[6, 'Sky Bus', 170], [11, 'Rift Line', 150]]]]
    .forEach(([to, h, runs]) => runs.forEach(([dep, op, price]) => more('bus-' + to.replace(' ', '') + dep, 'Transport', 'bus', 'more-bus', '#2A1606', op + ': Addis → ' + to, 'Departs Meskel Square', AA, at(1, dep), '', [['Seat', price]], { extra: 1, trip: { to, h, dep, op } })));
  // Three rings of blocks, from the pitch outwards
  function stadium(vip, lower, upper) {
    return [{ name: 'VIP', price: vip, rows: 4, color: '#FE353D' }, { name: 'Lower', price: lower, rows: 6, color: '#F5A524' }, { name: 'Upper', price: upper, rows: 6, color: '#1FA971' }];
  }

  /* Teams: invented crests (shield with two colours), no real club badges */
  const TEAMS = {
    ETH: { name: 'Ethiopia', c: ['#0B8F3C', '#FFD23F', '#E5252C'], ink: '#FFF' }, KEN: { name: 'Kenya', c: ['#1C1C21', '#C8202B', '#0B7A3B'], ink: '#FFF' },
    ADC: { name: 'Addis City', c: ['#C41520', '#8E0E16', '#C41520'], ink: '#FFF' }, HWC: { name: 'Lake City', c: ['#1E63D6', '#4E8DF5', '#1E63D6'], ink: '#FFF' },
    ADM: { name: 'Rift Valley', c: ['#E98A15', '#1C1C21', '#E98A15'], ink: '#FFF' }, NIL: { name: 'Blue Nile', c: ['#0E7C86', '#FFFFFF', '#0E7C86'], ink: '#0B5A62' }
  };
  const crest = (code, px) => { const c = TEAMS[code].c, id = 'cr' + code + Math.random().toString(36).slice(2, 7);
    return `<svg class="crest" width="${px}" height="${px}" viewBox="0 0 48 48"><defs><clipPath id="${id}"><path d="M24 3 42 8v16c0 11-8 17.500-18 21C14 41.500 6 35 6 24V8z"/></clipPath></defs><g clip-path="url(#${id})"><rect width="16" height="48" x="4" fill="${c[0]}"/><rect width="10" height="48" x="19" fill="${c[1]}"/><rect width="16" height="48" x="28" fill="${c[2]}"/><rect y="16" width="48" height="14" fill="${TEAMS[code].ink === '#FFF' ? '#1C1C21' : '#FFF'}"/></g><text x="24" y="26.500" text-anchor="middle" font-family="Switzer, sans-serif" font-size="10" font-weight="800" fill="${TEAMS[code].ink}">${code}</text><path d="M24 3 42 8v16c0 11-8 17.500-18 21C14 41.500 6 35 6 24V8z" fill="none" stroke="#FFF" stroke-width="2"/></svg>`; };

  /* Cinemas and halls; the price depends on the format */
  const FORMATS = { '2D': 0, '3D': 70, 'IMAX': 170 }, VIP_EXTRA = 120;
  const CINEMAS = [
    { id: 'edna', name: 'Edna Mall Cinema', area: 'Bole', shows: [['2D', 'Hall 1', [11, 14, 17, 20]], ['IMAX', 'Hall 2', [13, 16, 19, 22]]] },
    { id: 'bole', name: 'Bole Cinema', area: 'Bole Road', shows: [['2D', 'Hall 3', [12, 15, 18, 21]], ['3D', 'Hall 1', [14, 17, 20]]] },
    { id: 'piassa', name: 'Piassa Cinema', area: 'Arada', shows: [['2D', 'Hall 1', [10, 13, 16, 19]]] }
  ];
  // Steady pseudo-random number per key: which seats, blocks and shows are taken
  const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
  // Every showing of a film on a day (0 = today)
  function showsOn(ev, day) {
    const out = [];
    CINEMAS.forEach(c => c.shows.forEach(([m, hall, hours]) => hours.forEach(h => {
      const when = at(day, h), key = ev.id + '|' + c.id + '|' + hall + '|' + new Date(when).toDateString() + h, full = hash(key) % 100;
      out.push({ cid: c.id, place: c.name, m, hall, when, key, full, off: when < Date.now() || full > 92 });
    })));
    return out;
  }
  const COMING = [
    { t: 'ET Airlines Expo', venue: 'Millennium Hall', d: 'Next month', bg: '#0F62FE', kind: 'event' },
    { t: 'Safaricom Tamasha', venue: 'Bole, Addis', d: 'Next month', bg: '#388E3C', kind: 'event' }
  ];
  const fromPrice = e => e.price || Math.min(...(e.seats || e.types).map(x => x.price));
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const hr = t => { const h = new Date(t).getHours(); return (h % 12 || 12) + (h < 12 ? ' AM' : ' PM'); };
  const short = t => DAYS[new Date(t).getDay()] + ' · ' + hr(t);
  const long = t => new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + hr(t);
  const dayOf = t => { const d = new Date(t); return { dow: DAYS[d.getDay()], d: d.getDate(), mon: d.toLocaleDateString('en-GB', { month: 'short' }) }; };
  window.TK = { ICON, CATS, EVENTS, COMING, TEAMS, crest, CINEMAS, FORMATS, VIP_EXTRA, hash, showsOn, dayOf, at, fromPrice, short, long, hr, find: id => EVENTS.find(e => e.id === id) };
})();
