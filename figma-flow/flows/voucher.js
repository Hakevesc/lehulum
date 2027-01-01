/* Merchant Payment with promo codes. One service of ../../Flow Export.html; how a step is written: ../README.md. */
FlowServices.push((function () {
  var W = 390, H = 844;
  /* ---------- Flows ----------
     A step: [label, page, actions run in the page, wait ms, opts]
     opts.pre  — runs here before the page loads (sets sessionStorage the page reads)
     opts.freeze — pause animations mid-way instead of finishing them (confetti stays in the air)
     opts.tall — one tall frame with the whole page (the receipt), nothing hidden behind the bottom buttons */
  var PM = 'Pay Merchant.html', PIN = 'Merchant Payment_Enter PIN.html', RCPT = 'Merchant Payment Confirmation.html', HOME = 'Lehulum Home.html';
  var STOP = "clearTimeout(scanTimer);";
  var QR = STOP + "setMerchant(find('4529292178'));";                       // London Cafe — PROMO15%, PROMO30%, SAVE600
  function amt(v, which) { return "$('" + (which || 'qr') + "AmtInput').value='" + v + "';onAmountInput();"; }
  function code(c, after) { return STOP + "switchTab('code');$('codeInput').value='" + c + "';onCodeInput();" + (after ? "setTimeout(function(){" + after + "},1300);" : ''); }
  function typed(c) { return "var i=document.querySelector('#qrVoucherBox input');i.value='" + c + "';onVoucherInput(i.value);"; }
  function list(id) { return "toggleVoucherMenu('" + id + "');$('" + id + "').scrollIntoView({block:'center'});"; }
  var LIST_QR = list('qrVoucherBoxMenu'), LIST_CODE = list('codeVoucherBoxMenu');
  function pick(c) { return "selectVoucher('" + c + "');"; }
  var CONFIRM = "continuePayment();";
  var KEYS = "['1','2','3','4'].forEach(function(k){pressKey(k)});";
  var POP = "PromoCelebration.show(JSON.parse(sessionStorage.getItem('merchantData')));";

  /* what the PIN page and the receipt read — same fields Pay Merchant writes */
  var MERCH = {
    london: { name: 'London Cafe', abbr: 'LC', code: '4529292178', category: 'F&B' },
    shoa:   { name: 'Shoa Supermarket', abbr: 'SH', code: '247810', category: 'Retail' },
    kaldi:  { name: "Kaldi's Coffee", abbr: 'KC', code: '183920', category: 'F&B' }
  };
  function odSplit(amt) {
    var mp = Math.min(amt, 30), od = Math.max(0, amt - mp), fee = od > 0 ? +Math.max(5, od * 0.05).toFixed(2) : 0, due = new Date(); due.setDate(due.getDate() + 30);
    return { mpesaBal: mp, odBal: od, serviceFee: fee, totalAdvance: +(od + fee).toFixed(2), dailyFee: od > 0 ? +Math.max(0.10, od * 0.001).toFixed(2) : 0, penalty: od > 0 ? +Math.max(0.13, od * 0.0011).toFixed(2) : 0,
      dueFmt: ('0' + due.getDate()).slice(-2) + '/' + ('0' + (due.getMonth() + 1)).slice(-2) + '/' + due.getFullYear() };
  }
  function paid(m, gross, vc, label, disc, od) {
    return function () {
      var net = gross - (disc || 0), d = MERCH[m];
      sessionStorage.setItem('merchantData', JSON.stringify({
        name: d.name, abbr: d.abbr, code: d.code, category: d.category, sub: d.category + ' • Merchant No. ' + d.code,
        originalAmount: gross.toFixed(2), discountCode: vc || '', discountLabel: label || '', discountAmount: (disc || 0).toFixed(2),
        payAmount: net.toFixed(2), fee: '0.00', total: net.toFixed(2), account: od ? 'overdraft' : 'main', overdraft: !!od, odBreakdown: od ? odSplit(net) : null }));
    };
  }
  var LON = paid('london', 2000, 'PROMO15%', '15% off', 300), SHOA = paid('shoa', 1200, 'PROMO20%', '20% off', 240),
      KALDI = paid('kaldi', 450), LON_OD = paid('london', 15000, 'PROMO15%', '15% off', 2250, true);
  function pay(pre) {   // Enter PIN → PIN entered → Payment successful → Promo pop-up
    var out = [['Enter PIN', PIN, '', 0, { pre: pre }], ['PIN entered', PIN, KEYS, 0, { pre: pre }], ['Payment successful', RCPT, '', 0, { pre: pre, tall: true }]];
    if (pre !== KALDI) out.push(['Promo pop-up', RCPT, POP, 950, { pre: pre, freeze: true }]);
    return out;
  }
  var ERRIF = QR + amt('15000') + pick('PROMO15%');

  var FLOWS = [
    { title: 'Scan QR · choose a promo code', steps: [
      ['Merchant Payment · scan QR', PM, STOP],
      ['Merchant found', PM, STOP + "simulateScan();", 900],
      ['Merchant confirmed', PM, QR],
      ['Amount entered · offers hint', PM, QR + amt('2000')],
      ['Promo codes list', PM, QR + amt('2000') + LIST_QR],
      ['Promo code applied', PM, QR + amt('2000') + pick('PROMO15%')],
      ['Confirm payment', PM, QR + amt('2000') + pick('PROMO15%') + CONFIRM, 900] ].concat(pay(LON)) },
    { title: 'Short code · frequent merchant', steps: [
      ['Merchant Payment · short code', PM, STOP + "switchTab('code');"],
      ['Finding merchant', PM, code('247810'), 400],
      ['Merchant found · offers hint', PM, code('247810'), 1700],
      ['Amount entered', PM, code('247810', amt('1200', 'code')), 1800],
      ['Promo codes list', PM, code('247810', amt('1200', 'code') + LIST_CODE), 1800],
      ['Promo code applied', PM, code('247810', amt('1200', 'code') + pick('PROMO20%')), 1800],
      ['Confirm payment', PM, code('247810', amt('1200', 'code') + pick('PROMO20%') + CONFIRM), 2000] ].concat(pay(SHOA)) },
    { title: 'Paste a promo code', steps: [
      ['Merchant confirmed', PM, QR],
      ['Amount entered · offers hint', PM, QR + amt('2000')],
      ['Valid code pasted', PM, QR + amt('2000') + typed('PROMO30%')],
      ['Invalid code', PM, QR + amt('2000') + typed('PROMO99')],
      ['Code from another merchant', PM, QR + amt('2000') + typed('PROMO20%')] ] },
    { title: 'Merchant without promo codes', steps: [
      ['Merchant Payment · short code', PM, STOP + "switchTab('code');"],
      ['Merchant found · no discount field', PM, code('183920'), 1700],
      ['Amount entered', PM, code('183920', amt('450', 'code')), 1800],
      ['Confirm payment', PM, code('183920', amt('450', 'code') + CONFIRM), 2000] ].concat(pay(KALDI)) },
    { title: 'Wrong PIN with a promo code', steps: [
      ['Confirm payment', PM, code('247810', amt('1200', 'code') + pick('PROMO20%') + CONFIRM), 2000],
      ['Enter PIN', PIN, '', 0, { pre: SHOA }],
      ['Incorrect PIN', PIN, "['1','1','1','1'].forEach(function(k){pressKey(k)});showPinError('Incorrect PIN. 2 attempts left.');", 0, { pre: SHOA }],
      ['PIN locked', 'PIN-Locked.html', ''],
      ['Correct PIN · payment successful', RCPT, '', 0, { pre: SHOA, tall: true }],
      ['Promo pop-up', RCPT, POP, 950, { pre: SHOA, freeze: true }] ] },
    { title: 'Promo code with Errif overdraft', steps: [
      ['Amount above balance · promo applied', PM, ERRIF],
      ['Confirm payment', PM, ERRIF + CONFIRM, 900],
      ['Activate Errif', PM, ERRIF + CONFIRM + "confirmPayment();", 900],
      ['Errif terms', PM, ERRIF + CONFIRM + "confirmPayment();showErrifTerms();", 900],
      ['Activation PIN', PM, ERRIF + CONFIRM + "confirmPayment();showErrifActivationPin();['1','2','3','4'].forEach(function(k){pressActPin(k)});", 900],
      ['Errif activated', PM, ERRIF + CONFIRM + "confirmPayment();showErrifActivationPin();['1','2','3','4'].forEach(function(k){pressActPin(k)});confirmErrifActivation();", 900],
      ['Pay with Errif Overdraft', PM, ERRIF + CONFIRM + "confirmPayment();completeErrifActivation();", 900] ].concat(pay(LON_OD)) }
  ];

  /* Every journey starts where the customer starts: Lehulum Home → Merchant Payment. */
  FLOWS.forEach(function (flow) {
    flow.steps.unshift(['Home', HOME, '']);
  });

  /* Before each screen: signed in, Errif not active, nothing left over from the last step. */
  function prepare() {
    try {
      sessionStorage.setItem('lehulumAuth', '1');
      ['errifOdActive', 'promoCelebrate', 'pinAttempts', 'merchantData', 'merchantResolved', 'repeatMerchant'].forEach(function (k) { sessionStorage.removeItem(k); });
    } catch (e) {}
  }
  /* The pages are drawn as a phone mock-up on a backdrop: make each a flat 390×844 screen. */
  var FLAT = 'html,body{background:#fff!important}body{padding:0!important;margin:0!important;min-height:0!important;display:block!important}' +
    '#phoneFrame,.phone-frame{width:' + W + 'px!important;height:' + H + 'px!important;max-height:none!important;border-radius:0!important;box-shadow:none!important;margin:0!important}' +
    '#figma-export-btn,.test-fab,#fpk{display:none!important}*{scroll-behavior:auto!important}';

  /* tall: the page grows to its full content instead of scrolling under the bottom buttons */
  var TALL = 'html body .phone-frame,html body #phoneFrame{height:auto!important;min-height:' + H + 'px!important}' +
    '.scrollable-content{flex:none!important;height:auto!important;max-height:none!important;overflow:visible!important}';
  return { id: 'voucher', name: 'Voucher Promo', file: 'Voucher-Promo', flows: FLOWS, prepare: prepare, flat: FLAT, tall: TALL };
})());
