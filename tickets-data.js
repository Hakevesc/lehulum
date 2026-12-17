/* Events & tickets demo data, shared by Buy Ticket.html (browse) and Tickets.html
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
    { name: 'Cinema', bg: '#6C5CE7', kind: 'cinema' }, { name: 'Tour & Park', bg: '#1FC83B', kind: 'park' },
    { name: 'Training', bg: '#0E9F9A', kind: 'training' }, { name: 'Theatre', bg: '#C2185B', kind: 'theatre' },
    { name: 'Transport', bg: '#F5901E', kind: 'bus' }, { name: 'All', bg: '#1C1C21', kind: 'all' }
  ];
  const at = (days, h) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + days); d.setHours(h); return d.getTime(); };
  // seats: sections with a price each (seated). types: ticket types with a price (general admission).
  const EVENTS = [
    { id: 'ev1', t: 'Big Live Music Festival', cat: 'Concerts', kind: 'music', bg: '#C41520', venue: 'Millennium Hall', city: 'Addis Ababa', when: at(3, 22),
      seats: [{ name: 'VVIP', price: 1500, rows: 3 }, { name: 'VIP', price: 800, rows: 4 }, { name: 'East', price: 400, rows: 5 }, { name: 'West', price: 250, rows: 5 }] },
    { id: 'ev2', t: 'Cinema: Mission Galore', cat: 'Cinema', kind: 'cinema', bg: '#6C5CE7', venue: 'Edna Mall · Screen 2', city: 'Addis Ababa', when: at(2, 20),
      seats: [{ name: 'Premium', price: 350, rows: 3 }, { name: 'Standard', price: 180, rows: 6 }] },
    { id: 'ev3', t: 'Addis Jazz Night', cat: 'Concerts', kind: 'music', bg: '#1FC83B', venue: 'African Union Hall', city: 'Addis Ababa', when: at(4, 19),
      types: [{ name: 'Regular', price: 300 }, { name: 'VIP', price: 650 }] },
    { id: 'ev4', t: 'Ethiopia vs Kenya', cat: 'Sports', kind: 'sport', bg: '#0F62FE', venue: 'Addis Ababa Stadium', city: 'Addis Ababa', when: at(9, 16),
      seats: [{ name: 'VIP', price: 600, rows: 3 }, { name: 'East', price: 200, rows: 6 }, { name: 'West', price: 200, rows: 6 }] },
    { id: 'ev5', t: 'Sky Bus: Addis → Hawassa', cat: 'Transport', kind: 'bus', bg: '#F5901E', venue: 'Departs Meskel Square', city: 'Addis Ababa', when: at(1, 6),
      types: [{ name: 'Seat', price: 95 }] },
    { id: 'ev6', t: 'Entoto Park Day Pass', cat: 'Tour & Park', kind: 'park', bg: '#2E7D32', venue: 'Entoto Park', city: 'Addis Ababa', when: at(6, 9),
      types: [{ name: 'Adult', price: 150 }, { name: 'Child', price: 75 }] },
    { id: 'ev7', t: 'Digital Skills Workshop', cat: 'Training', kind: 'training', bg: '#0E9F9A', venue: 'Adama Science University', city: 'Adama', when: at(12, 9),
      types: [{ name: 'Regular', price: 500 }] },
    { id: 'ev8', t: 'Hawassa Lake Festival', cat: 'Concerts', kind: 'music', bg: '#9B5B10', venue: 'Lake Hawassa Park', city: 'Hawassa', when: at(20, 17),
      types: [{ name: 'Regular', price: 250 }, { name: 'VIP', price: 500 }] }
  ];
  const COMING = [
    { t: 'ET Airlines Expo', venue: 'Millennium Hall', d: 'Next month', bg: '#0F62FE', kind: 'event' },
    { t: 'Safaricom Tamasha', venue: 'Bole, Addis', d: 'Next month', bg: '#388E3C', kind: 'event' }
  ];
  const fromPrice = e => Math.min(...(e.seats || e.types).map(x => x.price));
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const hr = t => { const h = new Date(t).getHours(); return (h % 12 || 12) + (h < 12 ? ' AM' : ' PM'); };
  const short = t => DAYS[new Date(t).getDay()] + ' · ' + hr(t);
  const long = t => new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + hr(t);
  window.TK = { ICON, CATS, EVENTS, COMING, fromPrice, short, long, hr, find: id => EVENTS.find(e => e.id === id) };
})();
