/* Term Loan prototype store — shared by Term Loan, Apply, Details, PIN and Receipt.
   Loans live in sessionStorage ('termLoans'); the in-flight apply/repay payload in
   'termLoanData'. Seeded with the two loans from the product mockups. */
(function () {
  const LIMIT = 92000;            // credit limit; available = limit − outstanding
  // Credit score (300–900); an uploaded bank statement can raise it (sessionStorage 'creditScore')
  const bandOf = v => v < 580 ? 'Poor' : v < 670 ? 'Fair' : v < 740 ? 'Good' : v < 800 ? 'Very Good' : 'Excellent';
  const SCORE = { value: 720, label: 'Good' };
  try { const v = +sessionStorage.getItem('creditScore'); if (v) { SCORE.value = v; SCORE.label = bandOf(v); } } catch (e) {}
  function setScore(v) { SCORE.value = v; SCORE.label = bandOf(v); try { sessionStorage.setItem('creditScore', v); } catch (e) {} }
  // A statement upload is reviewed in the background: the new score lands a little later
  // (sessionStorage 'scorePending' = { points, at }). watchScore(cb) applies it when due.
  const SCORE_DELAY = 15000;   // "a few minutes" in the prototype
  function queueScore(points) { try { sessionStorage.setItem('scorePending', JSON.stringify({ points, at: Date.now() + SCORE_DELAY })); } catch (e) {} }
  // Fayda (National ID) link: asked once; after linking it is never asked again (sessionStorage 'faydaLinked')
  function faydaLinked() { try { return sessionStorage.getItem('faydaLinked') === '1'; } catch (e) { return false; } }
  function linkFayda(on) { try { on === false ? sessionStorage.removeItem('faydaLinked') : sessionStorage.setItem('faydaLinked', '1'); } catch (e) {} }
  function scorePending() { try { return JSON.parse(sessionStorage.getItem('scorePending') || 'null'); } catch (e) { return null; } }
  function watchScore(cb) {
    const p = scorePending(); if (!p) return;
    setTimeout(() => {
      if (!scorePending()) return;   // another page already applied it
      const old = SCORE.value; setScore(Math.min(900, old + p.points));
      try { sessionStorage.removeItem('scorePending'); } catch (e) {}
      cb(SCORE.value - old);
    }, Math.max(0, p.at - Date.now()));
  }
  const BANKS = 'assets/banks logo/';

  // The customer's net salary (sample): salary advances lend a share of it
  const SALARY = 25000;
  const AWASH = { lender: 'Awash Bank', key: 'awash', logo: BANKS + 'awass-bank.png', product: 'salary', productLabel: 'Salary Advance', min: 500 };

  // Loan offers by lender and product. daily = interest per day, penalty = late charge per day.
  // Awash: the Salary Advance product sheet (tenor, limit as a share of salary, access fee, interest, penalty).
  const ALL_OFFERS = [
    { id: 'boa10', lender: 'Bank of Abyssinia', key: 'abyssinia', logo: BANKS + 'abyssinya-bank.png', product: 'cash', productLabel: 'Cash Loan',
      name: '10-Day Term Loan', min: 100, max: 4000, days: [10], inst: 1, access: 0.04, daily: 0.0015, penalty: 0.005 },
    { ...AWASH, id: 'awash30', name: '30 Days - Salary Advance', tenor: '1 Month', days: [30], inst: 1,
      max: SALARY * 0.35, access: 0.02, daily: 0.002, penalty: 0.005, note: 'Up to 35% of your salary' },
    { ...AWASH, id: 'awash60', name: '60 Days - Salary Advance', tenor: '2 Months', days: [60], inst: 2,
      max: SALARY * 0.75, access: 0.04, daily: 0.002, penalty: 0.005, note: 'Up to 75% of your salary' },
    { ...AWASH, id: 'awash90', name: '90 Days - Salary Advance', tenor: '3 Months', days: [90], inst: 3,
      max: SALARY, access: 0.05, daily: 0.001, penalty: 0.002, note: 'Up to 100% of your salary' },
    { ...AWASH, id: 'awash9m', name: '9 Months - Salary Advance', tenor: '9 Months', days: [270], inst: 9,
      max: SALARY * 3, access: 0.05, daily: 0.02 / 30, monthly: 0.02, penalty: 0.002, note: 'Up to 3 months’ salary' },
    { id: 'boa60', lender: 'Bank of Abyssinia', key: 'abyssinia', logo: BANKS + 'abyssinya-bank.png', product: 'salary', productLabel: 'Salary Advance',
      name: '60-Day Salary Advance', min: 1000, max: 35000, days: [60], inst: 2, access: 0.04, daily: 0.0015, penalty: 0.005, note: 'Up to 35% of your net salary' }
  ];

  // Bank view (prototype switch, App Hub bank button): 'all' or one lender key, kept in
  // localStorage 'tlBank'; Awash by default. Only that bank's offers and loans show on the Term Loan screens.
  const LENDERS = [];
  ALL_OFFERS.forEach(o => { if (!LENDERS.some(l => l.key === o.key)) LENDERS.push({ key: o.key, name: o.lender, logo: o.logo }); });
  const DEFAULT_BANK = 'awash';
  let BANK = DEFAULT_BANK;
  try { const b = localStorage.getItem('tlBank'); if (b === 'all' || LENDERS.some(l => l.key === b)) BANK = b; } catch (e) {}
  function setBank(key) { try { localStorage.setItem('tlBank', key || DEFAULT_BANK); } catch (e) {} }
  const OFFERS = ALL_OFFERS.filter(o => BANK === 'all' || o.key === BANK);
  // Interest as the product sheet says it: "0.2% daily", or "2% monthly (0.07% daily)"
  const pctS = v => String(+(v * 100).toFixed(2)) + '%';
  const interestTxt = o => o.monthly ? `${pctS(o.monthly)} monthly (${pctS(o.daily)} daily)` : `${pctS(o.daily)} daily`;
  // Repay period: the tenor when the offer has one ("9 Months"), else the days ("10 / 14 / 30 days")
  const repayTxt = o => o.tenor || o.days.join(' / ') + ' days';

  const DAY = 86400000;
  const iso = days => new Date(Date.now() + days * DAY).toISOString();
  const fmt = n => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const dateStr = s => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const dueIn = s => { const d = Math.ceil((new Date(s) - Date.now()) / DAY); return d > 1 ? d + ' days' : d === 1 ? '1 day' : d === 0 ? 'Today' : 'Overdue'; };

  // Sample loans: amount + access fee + interest (daily × days) + 0.5% disbursement fee = total; rate = that product's late charge per day
  const SEED_VERSION = 10;
  function seed() {
    const B = 'abyssinia', A = 'awash';
    return [
      { id: 'L1001', key: B, offer: 'boa60', lender: 'Bank of Abyssinia', logo: BANKS + 'abyssinya-bank.png', product: '60-Day Salary Advance',
        amount: 4424.78, total: 5000, days: 60, disbursed: iso(-10), instalments: [
          { n: 1, amount: 2500, due: iso(20), paid: false, rate: 0.005 },
          { n: 2, amount: 2500, due: iso(50), paid: false, rate: 0.005 }] },
      // 60 Days, 2 instalments, the first partly paid: 4,000 + 4% access (160) + 0.2% × 60 days (480) + 0.5% (20) = 4,660
      { id: 'L1004', key: A, offer: 'awash60', lender: 'Awash Bank', logo: BANKS + 'awass-bank.png', product: '60 Days - Salary Advance',
        amount: 4000, total: 4660, days: 60, disbursed: iso(-10), instalments: [
          { n: 1, amount: 2330, due: iso(20), paid: false, paidAmt: 800, rate: 0.005 },
          { n: 2, amount: 2330, due: iso(50), paid: false, rate: 0.005 }] },
      // 90 Days, 3 instalments, the first paid: 3,000 + 5% access (150) + 0.1% × 90 days (270) + 0.5% (15) = 3,435
      { id: 'L1003', key: A, offer: 'awash90', lender: 'Awash Bank', logo: BANKS + 'awass-bank.png', product: '90 Days - Salary Advance',
        amount: 3000, total: 3435, days: 90, disbursed: iso(-25), instalments: [
          { n: 1, amount: 1145, due: iso(5), paid: true, rate: 0.002 },
          { n: 2, amount: 1145, due: iso(35), paid: false, rate: 0.002 },
          { n: 3, amount: 1145, due: iso(65), paid: false, rate: 0.002 }] },
      // 30 Days, overdue: 6,000 + 2% access (120) + 0.2% × 30 days (360) + 0.5% (30) = 6,510
      { id: 'L1002', key: A, offer: 'awash30', lender: 'Awash Bank', logo: BANKS + 'awass-bank.png', product: '30 Days - Salary Advance',
        amount: 6000, total: 6510, days: 30, disbursed: iso(-33), instalments: [
          { n: 1, amount: 6510, due: iso(-3), paid: false, rate: 0.005 }] },
    ].filter(l => BANK === 'all' || l.key === BANK);
  }
  // Each bank view keeps its own loans ('termLoans', 'termLoans:awash', ...)
  const LOANS_KEY = BANK === 'all' ? 'termLoans' : 'termLoans:' + BANK;
  function load() {
    // Loans saved by an older version of the samples are replaced with the current ones
    try {
      const s = JSON.parse(sessionStorage.getItem(LOANS_KEY) || 'null');
      if (Array.isArray(s) && +sessionStorage.getItem(LOANS_KEY + 'V') === SEED_VERSION) return s;
    } catch (e) {}
    const s = seed(); save(s); return s;
  }
  function save(list) { try { sessionStorage.setItem(LOANS_KEY, JSON.stringify(list)); sessionStorage.setItem(LOANS_KEY + 'V', SEED_VERSION); } catch (e) {} }
  // An instalment can be part-paid: paidAmt holds what has gone in so far
  const instPaid = i => i.paid ? i.amount : (i.paidAmt || 0);
  const r2 = v => Math.round(v * 100) / 100;
  // Late charge: the product's penalty (i.rate, default 0.5%) of the instalment for every day
  // past its due date. A payment clears the late charge first (penPaid), then the instalment.
  const LATE_RATE = 0.005;
  const rateOf = i => i.rate || LATE_RATE;
  const daysLate = i => i.paid || new Date(i.due) >= Date.now() ? 0 : Math.max(1, Math.floor((Date.now() - new Date(i.due)) / DAY));
  const penaltyOf = i => i.paid ? 0 : Math.max(0, r2(i.amount * rateOf(i) * daysLate(i) - (i.penPaid || 0)));
  const instLeft = i => i.paid ? 0 : Math.max(0, r2(i.amount - instPaid(i) + penaltyOf(i)));   // includes any late charge
  const loanPenalty = l => r2(l.instalments.reduce((a, i) => a + penaltyOf(i), 0));
  const paidOf = l => l.instalments.reduce((a, i) => a + instPaid(i), 0);
  const remainingOf = l => l.total - paidOf(l) + loanPenalty(l);
  const nextDue = l => l.instalments.find(i => !i.paid);
  const active = list => list.filter(l => remainingOf(l) > 0.004);
  const outstanding = list => active(list).reduce((a, l) => a + remainingOf(l), 0);

  // Repayment quote for an offer, amount and tenure
  // Disbursement fee: 0.5% of the loan, charged once when it is paid out
  const DISB_FEE = 0.005;
  function quote(offer, amount, days) {
    const access = amount * offer.access;
    const dailyFee = amount * offer.daily * days;
    const disb = amount * DISB_FEE;
    const total = amount + access + dailyFee + disb;
    const n = offer.inst;
    const each = Math.round(total / n * 100) / 100;
    const instalments = Array.from({ length: n }, (_, k) => ({
      n: k + 1, amount: k === n - 1 ? Math.round((total - each * (n - 1)) * 100) / 100 : each,
      due: iso(Math.round(days * (k + 1) / n)), paid: false, rate: offer.penalty }));
    return { amount, access, dailyFee, disb, total, instalments, due: instalments[n - 1].due };
  }

  // Errif overdraft (sessionStorage 'errif'): covers payments when the balance is
  // short and auto-repays from incoming money. Fees follow the Tariffs & Fees row.
  const ERRIF_FEES = { access: 0.03, dailyMax: 5, penalty: 0.005, days: 30, maxLimit: 3000 };   // limit is set from activity, up to maxLimit
  // Limit levels: the limit set from activity places the customer on one of these
  const ERRIF_LEVELS = [
    { name: 'Starter', limit: 500 }, { name: 'Bronze', limit: 1000 }, { name: 'Silver', limit: 1500 },
    { name: 'Gold', limit: 2000 }, { name: 'Platinum', limit: 3000 }];
  const errifLevel = limit => Math.max(0, ERRIF_LEVELS.reduce((k, l, i) => limit >= l.limit ? i : k, 0));
  function errifSeed() {
    return { active: true, limit: 3000, used: 1850, since: iso(-40), history: [
      { kind: 'use', what: 'Bill payment · EEU', amount: 1200, at: iso(-6) },
      { kind: 'repay', what: 'Auto-repaid from salary', amount: 650, at: iso(-3) },
      { kind: 'use', what: 'Airtime top up', amount: 500, at: iso(-2) },
      { kind: 'use', what: 'Merchant payment · Tomoca', amount: 800, at: iso(-1) }] };
  }
  function errifLoad() {
    // Saved state from before the 3,000 cap (or broken) is replaced with a fresh one
    try { const e = JSON.parse(sessionStorage.getItem('errif') || 'null'); if (e && typeof e === 'object' && e.limit > 0 && e.limit <= ERRIF_FEES.maxLimit) return e; } catch (e) {}
    const e = errifSeed(); errifSave(e); return e;
  }
  function errifSave(e) { try { sessionStorage.setItem('errif', JSON.stringify(e)); } catch (x) {} }

  // Every movement on term loans and Errif, newest first: { name, sub, amt (+ in / − out), when, link, ref }
  function transactions() {
    const at = (iso, h, m) => { const d = new Date(iso); d.setHours(h, m, 0, 0); return d; };
    const ref = (p, s) => p + String(Math.abs(s.split('').reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7))).slice(0, 8);
    const TX = [];
    load().forEach(l => {
      const sub = 'Term Loan · ' + l.lender, link = `Term Loan - Details.html?id=${l.id}`;
      TX.push({ name: 'Term Loan Disbursed', sub, amt: l.amount, when: at(l.disbursed, 13, 23), link, ref: ref('TL', l.id + 'd') });
      l.instalments.forEach(i => {
        const got = instPaid(i); if (!got) return;
        const when = new Date(Math.min(new Date(i.due), Date.now() - DAY));   // paid on or before its due date
        TX.push({ name: i.paid ? 'Term Loan Repayment' : 'Term Loan Part Payment', sub, amt: -got, when: at(when, 9, 41), link, ref: ref('TR', l.id + i.n) });
      });
    });
    errifLoad().history.forEach((h, k) => {
      TX.push({ errif: true, name: h.kind === 'use' ? 'Errif Disbursed' : 'Errif Repayment', sub: 'Over Draft · ' + h.what, amt: h.kind === 'use' ? h.amount : -h.amount,
        when: at(h.at, 11 + k, 5 + k * 7), link: 'Overdraft.html', ref: ref('EF', h.at + k) });
    });
    return TX.sort((a, b) => b.when - a.when);
  }

  // The name follows the chosen period: a 10 / 14 / 30-day offer taken for 14 days is a "14-Day Term Loan"
  const nameFor = (o, d) => o.days.length > 1 ? o.name.replace(/^\d+/, d) : o.name;

  window.TL = { DISB_FEE, nameFor, LIMIT, SALARY, BANK, LENDERS, ALL_OFFERS, setBank, interestTxt, repayTxt, rateOf, SCORE, setScore, queueScore, scorePending, watchScore, faydaLinked, linkFayda, OFFERS, ERRIF_FEES, ERRIF_LEVELS, errifLevel, errifLoad, errifSave, fmt, dateStr, dueIn, load, save, instPaid, instLeft, LATE_RATE, daysLate, penaltyOf, loanPenalty, paidOf, remainingOf, nextDue, active, outstanding, quote,
    transactions, offer: id => ALL_OFFERS.find(o => o.id === id) };
})();
