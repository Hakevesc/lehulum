/* Term Loan. One service of ../../Flow Export.html; how a step is written: ../README.md. */
FlowServices.push((function () {
  var W = 390, H = 844;
  /* ---------- Flows ----------
     A step: [label, page, actions run in the page, wait ms, opts]
     opts.via  — pages to walk through first: [[page, action, next page], …]; each action opens the next page, so the
                 PIN page and the receipt carry the real loan. With a page as well, that page opens after them.
     opts.s    — the customer's saved state for this screen (null = not set), on top of the usual one: Term Loan active, Fayda linked
     opts.tall — one tall frame with the whole page, nothing hidden behind the bottom buttons */
  var TLH = 'Term Loan.html', P = 'Term Loan - ', PIN = P + 'Enter PIN.html', RCPT = P + 'Receipt.html', QA = P + 'Quick Apply.html', SUB = P + 'Activation Submitted.html',
    HOME = 'Lehulum Home.html', CS = 'Credit & Saving.html', SCORE = 'Credit Score.html', UPL = 'Credit Score - Upload Statement.html', TX = 'Loan Transactions.html';
  var TALL = { tall: true };
  /* Fayda not linked: the Activate page asks for it, then the Fayda site in the browser */
  var ACT0 = P + 'Activate.html?first=1&fayda=0', FY = 'Fayda Steps.html?web=1&next=x', FAN = "document.getElementById('fanInput').value='123456789012';handleFanInput(document.getElementById('fanInput'));goToOtp();", FCODE = "lineBoxes.forEach(function(b,i){b.value='482915'[i]});checkOtp();";
  function apply(id) { return P + 'Apply.html?offer=' + id; }
  function loan(id) { return P + 'Details.html?id=' + id; }
  function repay(id, all) { return P + 'Repay.html?id=' + id + (all ? '&mode=all' : ''); }
  function keys(pin) { return pin.split('').map(function (k) { return "kp('" + k + "');"; }).join(''); }
  /* the message at the bottom hides itself: keep a copy on screen */
  var TOAST = "(function(){var t=document.getElementById('toast'),c=t.cloneNode(true);c.id='toastShown';c.classList.add('show');t.replaceWith(c)})();";
  var STOP = "for(var t=setTimeout(function(){},0);t>0;t--)clearTimeout(t);";
  /* go = the button on the confirmation; gives Enter PIN → PIN entered → what follows */
  function pin(page, go, code, end, opts) {
    var toPin = [[page, go, PIN]], done = toPin.concat([[null, keys(code) + "submitPin();", end[1]]]);
    return [['Enter PIN', null, '', 0, { via: toPin, s: opts && opts.s }], ['PIN entered', null, keys(code), 0, { via: toPin, s: opts && opts.s }], [end[0], null, '', 0, { via: done, s: opts && opts.s, tall: true }]];
  }
  function paid(page, go, code, next) { return [[page, go, PIN], [null, keys(code || '1234') + "submitPin();", next || RCPT]]; }
  function amount(v) { return "$('amount').value='" + v + "';update();"; }
  var AGREE = "$('agree').checked=true;update();", QAGREE = "$('agree').checked=true;ready();";
  function qa(v, days) { return "$('amt').value='" + v + "';typed();" + (days ? "document.querySelector('.term[data-d=\"" + days + "\"]').click();" : ''); }
  function pay(v) { return "$('amt').value='" + v + "';paint();"; }
  var OPEN = "openConfirm();", LOAN = "openConfirm();confirmLoan();";
  var NEW = { termLoanActive: null }, NOSCORE = { tlNoScore: '1' };
  var A30 = amount('3,000') + AGREE, A90 = amount('12,000') + AGREE, Q = qa('5,000', 30) + QAGREE;
  /* a statement upload that is done at once */
  var FILE = "Math.random=function(){return 50};setFile('Awash statement.pdf',1258291);";

  var FLOWS = [
    { title: 'Activate Term Loan', steps: [
      ['Activate', P + 'Activate.html?first=1', '', 0, { s: NEW }] ].concat(pin(P + 'Activate.html?first=1', "activate();", '1234', ['Request submitted', SUB], { s: NEW }), [
      ['Credit score · no score yet', 'Credit Score - No Score.html', '', 0, { s: NOSCORE, tall: true }], ['Term Loan · no limit yet', TLH, '', 0, { s: NOSCORE, tall: true }] ]) },
    { title: 'Activation declined', steps: [
      ['Activate', P + 'Activate.html?first=1', '', 0, { s: NEW }] ].concat(pin(P + 'Activate.html?first=1', "activate();", '0000', ['Activation declined', SUB + '?state=declined'], { s: NEW }), [
      ['Update Credit Score', UPL, '', 0, TALL] ]) },
    { title: 'Term Loan not eligible', empty: true, steps: [
      ['You are not eligible', SUB + '?state=ineligible', '', 0, TALL] ] },
    { title: 'Term Loan unavailable', empty: true, steps: [
      ['Activate', ACT0, "document.getElementById('tlAgree').click();", 0, { s: NEW }], ['Activate your Fayda ID', ACT0, "document.getElementById('tlAgree').click();activate();", 0, { s: NEW }],
      ['Fayda number', FY, ''], ['Fayda code', FY, FAN + FCODE], ['Fayda consent', FY, FAN + FCODE + "verifyOtp();"], ['Almost done', FY, FAN + FCODE + "verifyOtp();acceptConsent();"],
      ['Confirm your profile', 'Confirm Profile.html?next=x', '', 0, TALL] ] },
    { title: 'How to qualify', steps: [
      ['How to qualify', SUB + '?state=qualify', '', 0, TALL], ['Update Credit Score', UPL, '', 0, TALL] ] },
    { title: 'Update credit score', steps: [
      ['Credit score', SCORE, '', 0, TALL], ['What affects it · open', SCORE, "document.querySelectorAll('.qa').forEach(function(q){q.classList.add('open')});", 0, TALL],
      ['Link Fayda ID first', UPL, '', 900, { s: { faydaLinked: null } }], ['Update Credit Score', UPL, '', 0, TALL], ['Select bank', UPL, "openBanks();", 900],
      ['Search bank', UPL, "openBanks();$('bankQ').value='awash';renderBanks();", 900], ['Bank not found', UPL, "openBanks();$('bankQ').value='xyz';renderBanks();", 900],
      ['Uploading statement', UPL, "pickBank(1);setFile('Awash statement.pdf',1258291);" + STOP + "$('fBar').style.width='46%';", 0, TALL],
      ['Ready to send', UPL, "pickBank(1);" + FILE + "$('consent').classList.add('on');", 1800, TALL], ['Statement in review', UPL, "submit();", 900],
      ['Score updating', SCORE, '', 0, { tall: true, s: { scorePending: function () { return JSON.stringify({ points: 30, at: Date.now() + 9e8 }); } } }],
      ['Score updated', SCORE + '?updated=30', TOAST, 0, { s: { creditScore: '750' } }] ] },
    { title: 'Loan offers', steps: [
      ['Term Loan', TLH, ''], ['Term Loan · all offers', TLH, '', 0, TALL], ['Balances shown', TLH, "$('eyeBtn').click();"], ['Loan conditions', TLH, "document.querySelector('.of').classList.add('open');", 0, TALL],
      ['Choose bank', TLH, "openPick('bank');document.querySelector('.drops').scrollIntoView();"], ['Choose loan type', TLH, "openPick('type');document.querySelector('.drops').scrollIntoView();"],
      ['BNPL · no offers yet', TLH + '?type=bnpl', '', 0, TALL], ['No offers available', TLH + '?offers=none', '', 0, TALL],
      ['Bank offers', P + 'Offers.html', '', 0, TALL], ['Bank offers · conditions', P + 'Offers.html', "document.querySelector('.offer').classList.add('open');", 0, TALL], ['Menu', TLH, "openMenu();", 900] ] },
    { title: 'Apply · one repayment', steps: [
      ['Term Loan', TLH, ''], ['Apply', apply('awash30'), ''], ['Amount and terms', apply('awash30'), A30, 0, TALL], ['Confirmation', apply('awash30'), A30 + OPEN, 900] ].concat(pin(apply('awash30'), A30 + LOAN, '1234', ['Loan received', RCPT]), [
      ['Share receipt', null, "openShareSheet();", 900, { via: paid(apply('awash30'), A30 + LOAN) }], ['Loan sent', TLH + '?done=apply', TOAST, 0, { via: paid(apply('awash30'), A30 + LOAN) }] ]) },
    { title: 'Apply · instalments', steps: [
      ['Apply', apply('awash90'), ''], ['Three instalments', apply('awash90'), A90, 0, TALL], ['Confirmation', apply('awash90'), A90 + OPEN, 900] ].concat(pin(apply('awash90'), A90 + LOAN, '1234', ['Loan received', RCPT])) },
    { title: 'Apply · amount limits', steps: [
      ['Below the minimum', apply('awash30'), amount('200')], ['Above the limit', apply('awash30'), amount('20,000')], ['Terms not accepted', apply('awash30'), amount('3,000'), 0, TALL] ] },
    { title: 'Quick Apply', steps: [
      ['Quick Apply', QA, ''], ['Amount and period', QA, qa('5,000', 90)], ['Offer and terms', QA, Q, 0, TALL], ['Menu', QA, "openMenu();", 900], ['Confirmation', QA, Q + OPEN, 900] ].concat(pin(QA, Q + LOAN, '1234', ['Loan received', RCPT])) },
    { title: 'Quick Apply · amount limits', steps: [
      ['Below the minimum', QA + '?amount=50', ''], ['Above the limit', QA + '?amount=100000', ''], ['No offer for this period', QA, qa('20,000', 30)] ] },
    { title: 'Loan failed', steps: [
      ['Quick Apply', QA, Q, 0, TALL], ['Confirmation', QA, Q + OPEN, 900] ].concat(pin(QA, Q + LOAN, '0000', ['Loan failed', P + 'Failed.html'])) },
    { title: 'Loan still processing', steps: [
      ['Quick Apply', QA, Q, 0, TALL], ['Confirmation', QA, Q + OPEN, 900] ].concat(pin(QA, Q + LOAN, '9999', ['Still processing', P + 'Failed.html?state=timeout']), [
      ['Checking status', null, "$('mainBtn').click();" + STOP, 0, { via: paid(QA, Q + LOAN, '9999', P + 'Failed.html?state=timeout') }],
      ['Loan received', null, '', 0, { tall: true, via: paid(QA, Q + LOAN, '9999', P + 'Failed.html?state=timeout').concat([[null, "$('mainBtn').click();", RCPT]]) }] ]) },
    { title: 'Repay an instalment', steps: [
      ['Loans to repay', P + 'Repay Loan.html', '', 0, TALL], ['Loan details', loan('L1003'), '', 0, TALL], ['Repay', repay('L1003'), ''], ['Amount entered', repay('L1003'), pay('1,145')], ['Confirmation', repay('L1003'), pay('1,145') + "next();", 900] ].concat(
      pin(repay('L1003'), pay('1,145') + "next();confirmPay();", '1234', ['Repayment successful', RCPT]), [
      ['Repayment received', TLH + '?done=repay', TOAST, 0, { via: paid(repay('L1003'), pay('1,145') + "next();confirmPay();") }] ]) },
    { title: 'Repay part of an instalment', steps: [
      ['Loan details · partly paid', loan('L1004'), '', 0, TALL], ['Repay', repay('L1004'), ''], ['Part amount', repay('L1004'), pay('500')], ['More than the instalment', repay('L1004'), pay('2,000')], ['Confirmation', repay('L1004'), pay('500') + "next();", 900] ].concat(
      pin(repay('L1004'), pay('500') + "next();confirmPay();", '1234', ['Part payment successful', RCPT])) },
    { title: 'Settle the whole loan', steps: [
      ['Loan details', loan('L1004'), '', 0, TALL], ['Repay All', repay('L1004', 1), ''], ['Confirmation', repay('L1004', 1), "next();", 900] ].concat(
      pin(repay('L1004', 1), "next();confirmPay();", '1234', ['Repayment successful', RCPT]), [
      ['Loan paid off', loan('L1004'), '', 0, { tall: true, via: paid(repay('L1004', 1), "next();confirmPay();") }] ]) },
    { title: 'Repay an overdue loan', steps: [
      ['Loan details · overdue', loan('L1002'), '', 0, TALL], ['Confirmation', loan('L1002'), OPEN, 900] ].concat(pin(loan('L1002'), OPEN + "confirmPay();", '1234', ['Repayment successful', RCPT])) },
    { title: 'Loans & transactions', steps: [
      ['Loans to repay', P + 'Repay Loan.html', '', 0, TALL], ['No loans to repay', P + 'Repay Loan.html', '', 0, { s: { 'termLoans:awash': '[]', 'termLoans:awashV': '10' } }],
      ['Transactions', TX + '?type=loan', '', 0, TALL], ['Search', TX + '?type=loan', "$('q').value='repay';render();"], ['No match', TX + '?type=loan', "$('q').value='salary';render();"] ] },
    { title: 'Opt out', steps: [
      ['Menu', TLH, "openMenu();", 900], ['Opt-Out', P + 'Opt Out.html?owed=0', '', 0, TALL], ['Confirm', P + 'Opt Out.html?owed=0', "ask();", 900] ].concat(
      pin(P + 'Opt Out.html?owed=0', "ask();toPin();", '1234', ['Opted out', P + 'Activate.html?optedout=1'])) },
    { title: 'Opt out · repay first', steps: [
      ['Opt-Out', P + 'Opt Out.html?owed=1', '', 0, TALL], ['Repay to opt out', P + 'Opt Out.html?owed=1', "ask();", 900], ['Loans to repay', P + 'Repay Loan.html', '', 0, TALL] ] },
    { title: 'FAQ & terms', steps: [
      ['Menu', TLH, "openMenu();", 900], ['FAQ', P + 'Help.html?view=faq', '', 0, TALL], ['FAQ · all answers', P + 'Help.html?view=faq', "document.querySelectorAll('.qa').forEach(function(q){q.classList.add('open')});", 0, TALL], ['Terms & Conditions', P + 'Help.html?view=terms', '', 0, TALL] ] }
  ];
  /* the opted-out message shows on the last screen */
  FLOWS.forEach(function (f) { f.steps.forEach(function (s) { if (s[0] === 'Opted out') { s[2] = TOAST; s[4].tall = false; } }); });

  /* Every journey starts where the customer starts: Home → Credit & Saving. */
  FLOWS.forEach(function (flow) {
    flow.steps.unshift(['Credit & Saving', flow.empty ? 'Credit & Saving - Empty.html' : CS, '']);   /* empty = a customer with no loans or savings */
    flow.steps.unshift(['Home', HOME, '']);
  });

  /* Before each screen: signed in, sample loans only, nothing left over from the last step.
     Loans are the Awash ones (the app's default bank view); the App Hub's own choice is put back after each screen. */
  var bankWas = null;
  try { bankWas = localStorage.getItem('tlBank'); } catch (e) {}
  function bankBack() { try { bankWas == null ? localStorage.removeItem('tlBank') : localStorage.setItem('tlBank', bankWas); } catch (e) {} }
  window.addEventListener('pagehide', bankBack);
  function prepare(own) {
    try {
      localStorage.setItem('tlBank', 'awash');
      sessionStorage.setItem('lehulumAuth', '1'); sessionStorage.setItem('mpesa.annPopupSeen', '1');   /* Home without its pop-up */
      ['termLoanData', 'termLoans', 'termLoansV', 'termLoans:awash', 'termLoans:awashV', 'tlNoScore', 'tlOptOut', 'creditScore', 'scorePending', 'faydaLater', 'errif', 'pinAttempts'].forEach(function (k) { sessionStorage.removeItem(k); });
      var st = Object.assign({ termLoanActive: '1', faydaLinked: '1' }, own);
      Object.keys(st).forEach(function (k) { var v = typeof st[k] === 'function' ? st[k]() : st[k]; v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); });
    } catch (e) {}
  }
  /* tall: the page grows to its full content instead of scrolling under the bottom buttons */
  var TALLCSS = 'html,body{height:auto!important;overflow:visible!important}#phoneFrame,.phone-frame{height:auto!important;min-height:' + H + 'px!important}' +
    '.phone-frame .app-content,.phone-frame .scroll,.phone-frame .scrollable-content{height:auto!important;max-height:none!important;overflow:visible!important;flex:1 0 auto!important}';
  /* The pages are drawn as a phone mock-up on a backdrop: make each a flat 390×844 screen. */
  var FLAT = 'html,body{background:#fff!important}body{padding:0!important;margin:0!important;min-height:0!important;display:block!important}' +
    '#phoneFrame,.phone-frame{width:' + W + 'px!important;height:' + H + 'px!important;max-height:none!important;border-radius:0!important;box-shadow:none!important;margin:0!important}' +
    /* room for the phone's status bar: a real phone draws it, a Figma screen needs the space */
    '.status-bar{height:24px!important}' +
    '#figma-export-btn,.test-fab,#fpk,#toast,#annTip{display:none!important}.caret{animation:none!important}*{scroll-behavior:auto!important}';
  return { id: 'term-loan', name: 'Term Loan', file: 'Term-Loan', flows: FLOWS, prepare: prepare, after: bankBack, flat: FLAT, tall: TALLCSS };
})());
