/* Buy Ticket. One service of ../../Flow Export.html; how a step is written: ../README.md. */
FlowServices.push((function () {
  var W = 390, H = 844;
  /* ---------- Flows ----------
     A step: [label, page, actions run in the page, wait ms, opts]
     opts.via — pages to walk through first: [[page, action], …]; each action opens the next page, so the
                PIN page and the ticket carry the real order (seats, total, reference) */
  var BT = 'Buy Ticket.html', TK = 'Tickets.html', HOME = 'Lehulum Home.html', MORE = 'More Services.html';
  function tab(t) { return BT + '?tab=' + t; }
  function ev(id) { return TK + '?event=' + id; }
  function down(px) { return "$('app').scrollTop=" + px + ";"; }
  function sheetDown(px) { return "$('sheet').scrollTop=" + px + ";"; }
  var UP = "document.querySelector('.list-up').scrollIntoView();";
  var KEYS = "['1','2','3','4'].forEach(function(k){kp(k)});";
  var FAMILY = "sel.n=[1,1];paint();";
  /* the pages up to a paid ticket */
  function paid(page, fill) { return [[page, fill + "confirmPay();"], [null, KEYS + "submitPin();"]]; }
  /* order = [page, action that fills it in]; gives Confirmation → PIN → PIN entered → Ticket */
  function buy(page, fill, checkout) {
    var toTicket = paid(page, fill), toPin = toTicket.slice(0, 1);
    return (checkout || [['Confirmation', page, fill + "pay();", 900]]).concat([['Enter PIN', null, '', 0, { via: toPin }], ['PIN entered', null, KEYS, 0, { via: toPin }], ['Your ticket', null, '', 0, { via: toTicket }]]);
  }
  /* concerts: quantity per ticket type, then a checkout page in place of the confirmation */
  var AGREE = "$('agree').click();";
  function concert(id, fill) {
    var open = fill + "pay();";
    return buy(ev(id), fill, [['Checkout', ev(id), open], ['Checkout · terms', ev(id), open + down(9999)], ['All terms and conditions', ev(id), open + "terms();", 900], ['Terms accepted', ev(id), open + AGREE + down(9999)]]);
  }
  var VIP2 = "sel.n=[0,2,0,0];paint();", MIX = "sel.n=[1,2];paint();";
  var ZONE = "pickSection(ev.seats[1].name);centreMap();", PICK = ZONE + "bestSeats(2);";
  var FILM = "sel.day=1;pickShow(showsOn(1).find(function(x){return !x.off&&x.full<60}).key);", FILM2 = FILM + "bestSeats(2);";
  function place(n) { return "TKPlace.open('" + n + "');"; }

  var FLOWS = [
    { title: 'Buy Ticket · browse & search', steps: [
      ['All tickets', tab('all'), ''], ['Dates and tickets', tab('all'), UP], ['Concerts', tab('concert'), ''], ['Cinema', tab('cinema'), ''],
      ['Sport', tab('sport'), ''], ['More', tab('more'), ''], ['More · dates and tickets', tab('more'), UP], ['Search', tab('all'), "toggleFind();"],
      ['Search results', tab('all'), "toggleFind();$('search').value='addis';draw();"], ['No results', tab('all'), "toggleFind();$('search').value='opera';draw();"],
      ['All events', TK + '?list=1', ''], ['Filters', TK + '?list=1', "filters();", 900],
      ['Filtered list', TK + '?list=1', "f.when='week';f.city='Addis Ababa';paint();"], ['No events found', TK + '?list=1', "f.q='opera';paint();"] ] },
    { title: 'Concert ticket', steps: [
      ['Concerts', tab('concert'), ''], ['All concerts', TK + '?cat=Concerts', ''], ['Event', ev('ev1'), ''], ['About the place', ev('ev1'), place('Millennium Hall'), 900], ['Ticket types', ev('ev1'), down(9999)],
      ['Two VIP tickets', ev('ev1'), VIP2 + down(9999)] ].concat(concert('ev1', VIP2)) },
    { title: 'Concert ticket · VIP and Regular', steps: [
      ['Event', ev('ev3'), ''], ['VIP and Regular tickets', ev('ev3'), MIX + down(9999)] ].concat(concert('ev3', MIX)) },
    { title: 'Cinema ticket', steps: [
      ['Cinema', tab('cinema'), ''], ['Showtimes', tab('cinema'), UP], ['Film', ev('ev2'), ''], ['Film · cinemas and times', ev('ev2'), "sel.day=1;paint();" + down(9999)], ['IMAX only', ev('ev2'), "sel.day=1;setFmt('IMAX');" + down(9999)],
      ['About the cinema', ev('ev2'), place('Edna Mall Cinema'), 900], ['Pick seats', ev('ev2'), FILM, 900], ['Seats picked', ev('ev2'), FILM2, 900] ].concat(buy(ev('ev2'), FILM2)) },
    { title: 'Match ticket', steps: [
      ['Sport', tab('sport'), ''], ['Stadium map', ev('ev4'), ''], ['Whole stadium', ev('ev4'), "sizeMap(1);"], ['Areas and prices', ev('ev4'), down(9999)],
      ['Pick seats', ev('ev4'), ZONE, 900], ['Seats picked', ev('ev4'), PICK, 900], ['Seats picked · pay', ev('ev4'), PICK + sheetDown(9999), 900] ].concat(buy(ev('ev4'), PICK)) },
    { title: 'League match ticket', steps: [
      ['All matches', TK + '?cat=Sports', ''], ['Stadium map', ev('ev12'), ''], ['Seats picked', ev('ev12'), PICK, 900] ].concat(buy(ev('ev12'), PICK)) },
    { title: 'Bus ticket', steps: [
      ['More', tab('more'), UP], ['Buses', TK + '?cat=Transport', "busDay=1;paint();"], ['Another city', TK + '?cat=Transport', "busTo='Bahir Dar';busDay=1;paint();"], ['Bus and tickets', ev('ev5'), ''], ['About the bus company', ev('ev5'), place('Sky Bus'), 900], ['Two tickets', ev('ev5'), "sel.n=[2];paint();"] ].concat(buy(ev('ev5'), "sel.n=[2];paint();")) },
    { title: 'Tour & park ticket', steps: [
      ['Trips', TK + '?cat=Tour%20%26%20Park', ''], ['More trips', TK + '?cat=Tour%20%26%20Park', down(340)], ['Trip', ev('pk5'), ''], ['About the place', ev('pk5'), place('Lalibela'), 900], ['Day and tickets', ev('pk5'), down(9999)],
      ['Adult and child', ev('pk5'), FAMILY + down(9999)] ].concat(buy(ev('pk5'), FAMILY), [['Child ticket', null, "openI=1;paint();", 700, { via: paid(ev('pk5'), FAMILY) }]]) },
    { title: 'Theatre ticket', steps: [
      ['Plays', TK + '?cat=Theatre', ''], ['Play', ev('th1'), ''], ['Stalls and balcony', ev('th1'), FAMILY] ].concat(buy(ev('th1'), FAMILY)) },
    { title: 'Training ticket', steps: [
      ['Courses', TK + '?cat=Training', ''], ['Course', ev('tr2'), ''], ['Two places', ev('tr2'), "sel.n=[2];paint();"] ].concat(buy(ev('tr2'), "sel.n=[2];paint();")) },
    { title: 'My tickets', steps: [
      ['Upcoming', TK + '?view=mine', ''], ['Past', TK + '?view=mine', "mineTab='past';paint();"], ['Ticket', TK + '?view=ticket&event=ev4', ''],
      ['Second ticket', TK + '?view=ticket&event=ev4', "openI=1;paint();"],
      ['QR code', TK + '?view=ticket&event=ev4', "showQR(0);var o=document.querySelector('.qrz-overlay');o.style.position='absolute';o.style.zIndex=400;document.querySelector('.phone-frame').appendChild(o);", 1200], ['Reminder off', TK + '?view=ticket&event=ev4', "toggleRemind('TK-40388');"], ['Used ticket', TK + '?view=ticket&event=ev2', ''],
      ['No upcoming tickets', TK + '?view=mine', "mine=[];paint();"],
      ['No past tickets', TK + '?view=mine', "mine=[];mineTab='past';paint();"] ] },
    { title: 'Help & time up', steps: [
      ['Help & FAQ', ev('ev1'), "help();", 900], ['Question open', ev('ev1'), "help();document.querySelector('.faq').open=true;", 900],
      ['Seats released', ev('ev4'), "go('timeout');"] ] }
  ];

  /* Every journey starts where the customer starts: Home → More Services → Buy Ticket. */
  FLOWS.forEach(function (flow) {
    flow.steps.unshift(['More Services', MORE, '']);
    flow.steps.unshift(['Home', HOME, '']);
  });

  /* Before each screen: signed in, sample tickets only, nothing left over from the last step. */
  function prepare() {
    try {
      sessionStorage.setItem('lehulumAuth', '1'); sessionStorage.setItem('mpesa.annPopupSeen', '1');   /* Home without its pop-up */
      ['tktMine', 'tktSold', 'tktHold', 'tktTab', 'tktLikes', 'termLoanData', 'pinAttempts'].forEach(function (k) { sessionStorage.removeItem(k); });
    } catch (e) {}
  }
  /* The live Google map can't be read by the exporter: a drawn street map takes its place. */
  var MAP = '<svg viewBox="0 0 358 124" width="100%" height="100%" style="position:absolute;inset:0;margin:0"><rect width="358" height="124" fill="#E9EEE9" stroke="none"/><path d="M236 0h70v46h-70z" fill="#CFE6CF" stroke="none"/><path d="M-6 84 364 40M64-6l34 136M210-6l24 136M-6 24l372 76M300-6l-20 136" stroke="#FFF" stroke-width="9" fill="none"/><path d="M-6 84 364 40" stroke="#FBD98A" stroke-width="6" fill="none"/><path d="M179 76s13-12 13-22a13 13 0 0 0-26 0c0 10 13 22 13 22z" fill="#FE353D" stroke="#FFF" stroke-width="2"/><circle cx="179" cy="54" r="4.500" fill="#FFF" stroke="none"/></svg>';
  /* The pages are drawn as a phone mock-up on a backdrop: make each a flat 390×844 screen. */
  var FLAT = 'html,body{background:#fff!important}body{padding:0!important;margin:0!important;min-height:0!important;display:block!important}' +
    '#phoneFrame,.phone-frame{width:' + W + 'px!important;height:' + H + 'px!important;max-height:none!important;border-radius:0!important;box-shadow:none!important;margin:0!important}' +
    /* room for the phone's status bar: a real phone draws it, a Figma screen needs the space */
    '.status-bar{height:24px!important}.phone-frame.hero .header-nav{top:34px!important}' +
    '#figma-export-btn,.test-fab,#fpk,#toast,#annTip{display:none!important}.caret{animation:none!important}*{scroll-behavior:auto!important}';
  return { id: 'tickets', name: 'Buy Ticket', file: 'Tickets', flows: FLOWS, prepare: prepare, flat: FLAT,
    goal: function (js) { return /submitPin/.test(js) ? 'Tickets.html?paid=1' : 'Term Loan - Enter PIN.html'; },
    fix: function (doc) { var map = doc.querySelector('.pl-map iframe'); if (map) map.outerHTML = MAP; } };
})());
