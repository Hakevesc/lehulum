/* About a place: the info icon beside cinema, hall, stadium, park, school and bus names opens one sheet with
   its picture, what it is, a map, opening hours and a contact number. Used by Buy Ticket.html and Tickets.html.
   Phone numbers and hours are samples until the partners send theirs. */
(function () {
  const IMG = 'assets/tickets/', AA = 'Addis Ababa';
  const P = (img, area, city, about, has, open, phone, map) => ({ img: IMG + img + '.webp', area, city, about, has, open, phone: '+251 11 000 0' + phone, map });
  const PLACES = {
    'Edna Mall Cinema': P('place-mall', 'Bole', AA, 'Cinema inside the mall, with a 2D hall and an IMAX hall.', ['IMAX', 'Parking', 'Snacks', 'Wheelchair access'], '10 AM – 11 PM', '101'),
    'Bole Cinema': P('place-screen', 'Bole Road', AA, 'Two halls showing new films in 2D and 3D.', ['3D', 'Parking', 'Snacks'], '11 AM – 11 PM', '102'),
    'Piassa Cinema': P('place-deco', 'Arada', AA, 'A classic one-hall cinema in the old city.', ['2D', 'Snacks', 'Near taxi stop'], '9 AM – 9 PM', '103'),
    'Millennium Hall': P('place-hall', 'Bole', AA, 'A large hall for concerts, expos and big shows.', ['Parking', 'Food stands', 'Wheelchair access'], 'Doors open 2 hours before', '110'),
    'African Union Hall': P('place-hall', 'Lideta', AA, 'An indoor hall with seating for evening concerts.', ['Parking', 'ID check at gate'], 'Doors open 1 hour before', '111'),
    'Ghion Garden': P('concert-hana', 'Kirkos', AA, 'An open garden stage in the city centre.', ['Outdoor', 'Food stands', 'Parking'], 'Doors open 1 hour before', '112'),
    'Bole Rooftop': P('concert-natty', 'Bole', AA, 'A rooftop stage with city views.', ['Outdoor', 'Lift', 'Drinks'], 'Doors open 1 hour before', '113'),
    'Lake Hawassa Park': P('concert-lake', 'Lakeside', 'Hawassa', 'An open park beside the lake.', ['Outdoor', 'Food stands', 'Family area'], 'Gates open 2 hours before', '114'),
    'Addis Ababa Stadium': P('sport-view', 'Kirkos', AA, 'The city stadium, with VIP, Lower and Upper stands.', ['Bag check', 'Food stands', 'Wheelchair access'], 'Gates open 2 hours before', '120'),
    'Adama Stadium': P('sport-view', 'City centre', 'Adama', 'Home ground for league matches in Adama.', ['Bag check', 'Food stands'], 'Gates open 2 hours before', '121'),
    'Hawassa Stadium': P('sport-view', 'City centre', 'Hawassa', 'Home ground for league matches in Hawassa.', ['Bag check', 'Parking'], 'Gates open 2 hours before', '122'),
    'National Theatre': P('place-theatre', 'Kirkos', AA, 'Plays, comedy and dance on a classic stage.', ['Balcony', 'Cloakroom', 'Parking'], 'Doors open 45 minutes before', '130'),
    'Piassa Stage': P('place-deco', 'Arada', AA, 'A small stage for comedy and new plays.', ['Café', 'Near taxi stop'], 'Doors open 30 minutes before', '131'),
    'Entoto Park': P('more-park', 'Entoto', AA, 'A forest park above the city, with walks and viewpoints.', ['Walking trails', 'Cafés', 'Parking', 'Playground'], '8 AM – 6 PM', '140'),
    'Lake Langano': P('more-lake', 'Rift Valley', 'Oromia', 'A lake beach for a day by the water.', ['Beach', 'Boat rides', 'Lunch spots'], '8 AM – 6 PM', '141'),
    'Awash National Park': P('more-awash', 'Awash', 'Afar', 'Grassland, a waterfall and wild oryx.', ['Guide', 'Game drive', 'Picnic area'], '6 AM – 6 PM', '142'),
    'Simien Mountains': P('more-simien', 'Debark', 'Amhara', 'High cliffs, long views and gelada monkeys.', ['Guide', 'Camp sites', 'Hiking trails'], '6 AM – 6 PM', '143'),
    'Lalibela': P('more-lalibela', 'Lalibela', 'Amhara', 'Churches carved down into the rock.', ['Guide', 'Walking tour', 'Near hotels'], '8 AM – 5 PM', '144'),
    'Danakil': P('more-danakil', 'Dallol', 'Afar', 'Salt flats and bright mineral pools, far below sea level.', ['Guide', 'Camping', 'Very hot'], 'Tours leave 5 AM', '145'),
    'Blue Nile Falls': P('more-falls', 'Near Bahir Dar', 'Amhara', 'A wide waterfall with a short walk to the viewpoint.', ['Guide', 'Boat', 'Viewpoint'], '7 AM – 5 PM', '146'),
    'Fasil Ghebbi': P('more-gondar', 'Gondar', 'Amhara', 'Old royal castles inside a walled garden.', ['Guide', 'Garden', 'Near hotels'], '8 AM – 5 PM', '147'),
    'Wenchi': P('more-wenchi', 'Near Ambo', 'Oromia', 'A deep blue crater lake with green slopes.', ['Horse rides', 'Boat', 'Walking trails'], '8 AM – 5 PM', '148'),
    'Adama Science University': P('more-skills', 'Main campus', 'Adama', 'Classrooms and computer labs on the main campus.', ['Computer lab', 'Wi-Fi', 'Canteen'], '8 AM – 5 PM', '150'),
    'Bole Skills Centre': P('more-barista', 'Bole', AA, 'Short hands-on courses in small groups.', ['Tools provided', 'Certificate', 'Wi-Fi'], '8 AM – 6 PM', '151'),
    'Meskel Square': P('more-bus', 'Kirkos', AA, 'The meeting point for long-distance buses. Come 30 minutes early.', ['Waiting area', 'Luggage help', 'Taxis'], '4 AM – 8 PM', '160'),
    'Sky Bus': P('more-bus', 'Meskel Square', AA, 'Long-distance coaches with one numbered seat per ticket.', ['Air conditioning', 'Luggage 20 kg', 'Phone charging'], 'Desk 4 AM – 8 PM', '161', 'Meskel Square'),
    'Rift Line': P('more-bus', 'Meskel Square', AA, 'Daily buses from Addis Ababa to the regions.', ['Luggage 15 kg', 'Rest stop', 'Water'], 'Desk 4 AM – 8 PM', '162', 'Meskel Square')
  };
  // Map pins [lat, lng, zoom]: close to each place, to be replaced with the partners' exact points
  const PIN = { 'Edna Mall Cinema': [8.9973, 38.7866], 'Bole Cinema': [9.0030, 38.7720], 'Piassa Cinema': [9.0360, 38.7530], 'Millennium Hall': [8.9898, 38.7880], 'African Union Hall': [9.0007, 38.7424], 'Ghion Garden': [9.0140, 38.7600], 'Bole Rooftop': [8.9960, 38.7830], 'Lake Hawassa Park': [7.0510, 38.4640],
    'Addis Ababa Stadium': [9.0133, 38.7563], 'Adama Stadium': [8.5410, 39.2700], 'Hawassa Stadium': [7.0500, 38.4760], 'National Theatre': [9.0162, 38.7520], 'Piassa Stage': [9.0350, 38.7520], 'Entoto Park': [9.0860, 38.7630, 13], 'Lake Langano': [7.6100, 38.7000, 10], 'Awash National Park': [8.8500, 40.0100, 9], 'Simien Mountains': [13.2300, 38.0700, 9],
    'Lalibela': [12.0320, 39.0410], 'Danakil': [14.2417, 40.3000, 9], 'Blue Nile Falls': [11.4910, 37.5870, 12], 'Fasil Ghebbi': [12.6080, 37.4700], 'Wenchi': [8.7900, 37.8900, 12],
    'Adama Science University': [8.5630, 39.2890], 'Bole Skills Centre': [8.9950, 38.7900], 'Meskel Square': [9.0105, 38.7613], 'Sky Bus': [9.0105, 38.7613], 'Rift Line': [9.0105, 38.7613] };
  const key = n => String(n).replace(/^Departs /, ''), get = n => PLACES[key(n)];
  const ic = d => `<svg viewBox="0 0 24 24">${d}</svg>`;
  const IC = { pin: '<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', call: '<path d="M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>', go: '<path d="M3 11 21 3l-8 18-2-8z"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>' };
  const css = document.createElement('style');
  css.textContent = `.i-btn { display: inline-grid; place-items: center; flex-shrink: 0; width: 32px; height: 32px; margin: -8px -4px -8px 0; padding: 0; border: none; background: none; vertical-align: middle; cursor: pointer; }
  .i-btn svg { width: 18px; height: 18px; stroke: #7C7C87; stroke-width: 2; fill: none; stroke-linecap: round; } .i-btn:active svg { stroke: #FE353D; }
  .place-veil { position: absolute; inset: 0; z-index: 300; background: rgba(13,13,16,.55); animation: plIn .2s; }
  .place { position: absolute; left: 0; right: 0; bottom: 0; max-height: 90%; overflow-y: auto; scrollbar-width: none; border-radius: 28px 28px 0 0; background: #FFF; color: #1C1C21; font-family: Switzer, sans-serif; text-align: left; animation: plUp .28s cubic-bezier(.2,.8,.2,1); }
  .place > img { display: block; width: 100%; height: 160px; object-fit: cover; object-position: 50% 40%; }
  .place .pl-x { position: sticky; z-index: 2; float: right; top: 14px; margin: 14px 14px -50px 0; width: 36px; height: 36px; border: none; border-radius: 50%; background: #FFF; display: grid; place-items: center; cursor: pointer; }
  .place svg { width: 19px; height: 19px; stroke: #1C1C21; stroke-width: 2; fill: none; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }
  .pl-in { padding: 16px 16px 18px; } .pl-in h2 { font-size: 20px; font-weight: 700; } .pl-in p { margin-top: 6px; font-size: 14px; line-height: 1.5; color: #55555E; }
  .pl-has { display: flex; flex-wrap: wrap; gap: 6px; margin: 12px 0 14px; } .pl-has span { padding: 6px 11px; border-radius: 999px; background: #F2F2F4; font-size: 12.5px; font-weight: 500; }
  .pl-map { position: relative; height: 124px; border-radius: 16px; overflow: hidden; background: #E9EEE9; } .pl-map iframe { position: absolute; left: 0; top: -60px; width: 100%; height: 258px; border: 0; pointer-events: none; } .pl-map a { position: absolute; inset: 0; }
  .pl-row { display: flex; align-items: center; gap: 12px; padding: 11px 2px; border-bottom: 1px solid #F1F1F4; font-size: 14px; font-weight: 500; color: inherit; text-decoration: none; }
  .pl-do { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 16px; } .pl-do a { display: flex; align-items: center; justify-content: center; gap: 8px; height: 50px; border-radius: 14px; background: #1C1C21; color: #FFF; font-size: 15px; font-weight: 600; text-decoration: none; } .pl-do a + a { background: #FE353D; } .pl-do svg { stroke: #FFF; }
  @keyframes plIn { from { opacity: 0; } } @keyframes plUp { from { transform: translateY(100%); } } @media (prefers-reduced-motion: reduce) { .place, .place-veil { animation: none; } }`;
  document.head.appendChild(css);
  let from = null;
  function close() { const v = document.querySelector('.place-veil'); if (v) v.remove(); if (from && from.isConnected) from.focus({ preventScroll: true }); from = null; }
  function open(name) {
    const p = get(name); if (!p) return; const old = document.querySelector('.place-veil'); if (old) old.remove();
    from = document.activeElement; const n = key(name), at = encodeURIComponent((p.map || n) + ', ' + p.city + ', Ethiopia'), to = 'https://www.google.com/maps/dir/?api=1&destination=' + at, v = document.createElement('div');
    v.className = 'place-veil'; v.onclick = e => { e.stopPropagation(); if (e.target === v) close(); };
    v.innerHTML = `<div class="place" role="dialog" aria-label="About ${n}"><button class="pl-x" aria-label="Close">${ic(IC.x)}</button><img src="${p.img}" alt=""><div class="pl-in"><h2>${n}</h2><p>${p.about}</p>
      <div class="pl-has">${p.has.map(x => `<span>${x}</span>`).join('')}</div>
      <div class="pl-map"><iframe src="https://maps.google.com/maps?q=${PIN[n][0]},${PIN[n][1]}&z=${PIN[n][2] || 15}&output=embed" title="Map" referrerpolicy="no-referrer" tabindex="-1"></iframe><a href="${to}" target="_blank" rel="noopener" aria-label="Open in Google Maps"></a></div>
      <div class="pl-row">${ic(IC.pin)}${p.area}, ${p.city}</div><div class="pl-row">${ic(IC.clock)}${p.open}</div><a class="pl-row" href="tel:${p.phone.replace(/ /g, '')}">${ic(IC.call)}${p.phone}</a>
      <div class="pl-do"><a href="tel:${p.phone.replace(/ /g, '')}">${ic(IC.call)}Call</a><a href="${to}" target="_blank" rel="noopener">${ic(IC.go)}Directions</a></div></div></div>`;
    document.querySelector('.phone-frame').appendChild(v); const x = v.querySelector('.pl-x'); x.onclick = close; x.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  const btn = name => get(name) ? `<button class="i-btn" type="button" onclick="event.stopPropagation();TKPlace.open('${key(name)}')" aria-label="About ${key(name)}">${ic('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.800h0"/>')}</button>` : '';
  window.TKPlace = { open, close, btn, get, key };
})();
