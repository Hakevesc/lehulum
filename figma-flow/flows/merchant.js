/* Figma pages "IV. QR Code Payment" and "(P1) 01. Merchant Payment" */
(function () {
  var A = AppFlow, H = A.home, PM = '>Pay Merchant.html', PIN = 'Merchant Payment_Enter PIN.html', RC = 'Merchant Payment Confirmation.html';
  var OPEN = ['Scan QR', PM, "_tap('Merchant Payment')", 700, { then: 'clearTimeout(scanTimer)' }];
  var FOUND = ['Merchant found', '', "clearTimeout(scanTimer);setMerchant(find('4529292178'))"];
  function qrAmt(v) { return ['Amount', '', "_type('#qrAmtInput','" + v + "')"]; }
  function codeAmt(v) { return ['Amount', '', "_type('#codeAmtInput','" + v + "')"]; }
  var CODE = ['Enter code', '', "clearTimeout(scanTimer);switchTab('code')"];
  function typed(c, l) { return [l || 'Merchant found', '', "_type('#codeInput','" + c + "')", 1700]; }
  var OK = ['Confirm', '', 'continuePayment()'], PAY = [OK, A.pin(PIN, 'confirmPayment()'), A.receipt(RC)];
  var ERRIF = [['Errif activation', '', 'confirmPayment()'], ['Errif terms', '', 'showErrifTerms()'], ['Agreed', '', 'closeErrifTerms();toggleAgreeBuy()'],
    ['Activation PIN', '', 'showErrifActivationPin();[1,2,3,4].forEach(function(k){pressActPin(String(k))})', 700, { pin: true }], ['Errif activated', '', 'confirmErrifActivation()', 900], ['Confirm with Errif', '', 'closeErrifSuccess();completeErrifActivation()', 900]];
  A.add('qr', 'QR Code Payment', [
    ['Scan QR main account', [H, ['QR menu', '', "_tap('Open QR actions')"], ['Scan QR', '>Scan QR.html', "location.href='Scan QR.html'", 700, { then: '_hold()' }], ['Merchant found', PM, 'payScannedMerchant()', 900], qrAmt(500)].concat(PAY)],
    ['Enter code main account', [H, OPEN, CODE, typed('452929'), codeAmt(500)].concat(PAY)],
    ['Scan QR not supported', [['Scan QR', 'Scan QR.html', '_hold()'], ['QR not supported', 'Verify Receipt.html?qr=unsupported', '', 2600]]],
    ['My QR code', [H, ['My code', '>My QR Code.html', "location.href='My QR Code.html'"], ['Request amount', '', "setTab('receive')"], ['Amount entered', '', "_type('#amountInput','250')"]]],
    ['Verify receipt', [['Scan receipt', 'Verify Receipt.html', '_hold()'], ['Enter transaction ID', '', 'openManual()'], ['ID entered', '', "_type('#codeInput','UH82LQNP5T')"], ['Receipt verified', '', "closeManual();showResult('UH82LQNP5T')", 900]]]
  ]);
  A.add('merchant', 'Merchant Payment', [
    ['Scan QR main account', [H, OPEN, FOUND, qrAmt(500)].concat(PAY)],
    ['Enter code main account', [H, OPEN, CODE, typed('452929'), codeAmt(500)].concat(PAY)],
    ['Frequent merchant', [H, OPEN, CODE, ['Frequent merchant', '', "useFrequent('247810')", 1700], codeAmt(1200)].concat(PAY)],
    ['First time Errif activation while paying a merchant', [H, OPEN, FOUND, qrAmt(13000), OK].concat(ERRIF, [A.pin(PIN, 'confirmPayment()'), A.receipt(RC)])],
    ['Merchant payment by Errif OD', [H, OPEN, FOUND, qrAmt(13000)].concat(PAY), { errifOdActive: '1' }],
    ['QR code not supported', [['Scan QR', 'Scan QR.html', '_hold()'], ['Not supported', 'Merchant Payment_Service Unavailable.html']], { merchantError: 'invalid_qr' }],
    ['Insufficient balance', [H, OPEN, FOUND, ['Insufficient balance', '', "_type('#qrAmtInput','40000')"]], { errifOdActive: '1' }],
    ['Invalid merchant short code', [H, OPEN, CODE, typed('999999', 'Invalid short code')]],
    ['Max amount', [H, OPEN, FOUND, ['Maximum amount', '', "_type('#qrAmtInput','60000')"]]],
    ['Transaction failed', [['Payment failed', 'Merchant Payment_Failed.html']]],
    ['Transaction failed retry', [['Timeout', 'Merchant Payment_Timeout.html'], ['Service unavailable', 'Merchant Payment_Service Unavailable.html']]]
  ]);
})();
