/* Figma pages "(P1) 07. Airtime Topup" and "08. Package Purchase" */
(function () {
  var A = AppFlow, H = A.home, BUY = ['Buy airtime', '>Airtime_Buy.html', "_tap('Airtime/ Package')"], PIN = 'Airtime_Enter PIN.html', RC = 'Airtime Confirmation.html';
  var ET = ['Ethiotele', '', 'selectProvider(1)'], OTHER = ['For others', '', "setRecipientType('others')"];
  function num(v) { return ['Number entered', '', "_type('#numberInput','" + v + "')", 1600]; }
  function amt(i) { return ['Amount', '', 'selectAmount(' + i + ')']; }
  function other(v, l) { return [l || 'Other amount', '', "_type('#customAmountInput','" + v + "')"]; }
  var OK = ['Confirm', '', 'proceed()'], PAY = [OK, A.pin(PIN, "_tap('Confirm')"), A.receipt(RC)];
  var ON = { errifOdActive: '1' };
  var ACT = [['Use Errif?', '', 'proceed()'], ['Errif activation', '', 'onConfirmActivateOverdraft()'], ['Agreed', '', 'toggleAgreeBuy()'],
    ['Activation PIN', '', 'showErrifActivationPin();[1,2,3,4].forEach(function(k){pressActPin(String(k))})', 700, { pin: true }], ['Errif activated', '', 'confirmErrifActivation()', 900], ['Confirm with Errif', '', 'closeErrifSuccess();completeErrifActivation()', 900]];
  /* paying with Errif: its PIN screen opens inside the same page */
  var ODPAY = [['Enter PIN', '', "showOdActivationPin();['1','2','3','4'].forEach(odPinKey)", 700, { pin: true }], ['Receipt', '>' + RC, 'confirmOdActivationPin()', 1000, { tall: true }]];
  A.add('airtime', 'Airtime Topup', [
    ['Safaricom · self', [H, BUY, amt(2)].concat(PAY)],
    ['Ethiotele · self', [H, BUY, ET, amt(2)].concat(PAY)],
    ['Ethiotele · contacts', [H, BUY, ET, OTHER, ['Allow contacts', '', 'openContacts()'], ['Contacts', '', 'allowContacts()', 900], ['Contact chosen', '', 'pickContactByIndex(0)', 1600], amt(2)].concat(PAY)],
    ['Safaricom · others', [H, BUY, OTHER, num('711223344'), amt(3)].concat(PAY)],
    ['Ethiotele · self, other amount', [H, BUY, ET, other(20)].concat(PAY)],
    ['Ethiotele · others', [H, BUY, ET, OTHER, num('911223344'), amt(3)].concat(PAY)],
    ['Special offer', [H, BUY, ['+15% bonus', '', 'selectAmount(4)']].concat([['Use Errif?', '', 'proceed()']])],
    ['Insufficient balance', [H, BUY, other(25000, 'Insufficient balance')]],
    ['Maximum amount', [['Limit exceeded', 'Airtime_Limit Exceeded.html']]],
    ['Invalid number', [H, BUY, OTHER, num('711223000'), amt(2), ['Invalid number', '>Airtime_Invalid Number.html', 'proceed()']]],
    ['Transaction failed', [['Purchase failed', 'Airtime_Failed.html']]],
    ['Transaction failed retry', [['Timeout', 'Airtime_Timeout.html'], ['Service unavailable', 'Airtime_Service Unavailable.html']]],
    ['First time Errif activation while topping up', [H, BUY, amt(5)].concat(ACT, ODPAY)],
    ['Safaricom · self with Errif activated', [H, BUY, amt(5), ['Use Errif?', '', 'toggleOverdraft(true);proceed()'], ['Confirm with Errif', '', 'onConfirmOdPrompt()']].concat(ODPAY), ON],
    ['Errif terms & conditions', [H, BUY, amt(5)].concat(ACT.slice(0, 2), [['Errif terms', '', 'showErrifTerms()']])]
  ]);
  var PK = ['Buy package', 'Package_Buy.html'], PICK = [['Packages', '>Package_Select.html', "_tap('Continue')"], ['Review', '>Package_Review.html', 'selectPackage(0)'], A.pin('Package_Enter PIN.html', 'confirmPay()'), A.receipt('Package Confirmation.html')];
  A.add('package', 'Package Purchase', [
    ['Safaricom · self', [PK].concat(PICK)],
    ['Safaricom · others', [PK, ['For others', '', "setType('others')"], ['Number entered', '', "_keys('0711223344')", 1600]].concat(PICK)],
    ['First time Errif activation while buying a package', [['Activate Errif', 'Package_Overdraft Activate.html'], ['Terms & fees', 'Package_Overdraft Terms.html', '', 500, { tall: true }], ['Activation PIN', 'Package_Overdraft PIN.html', '', 500, { pin: true }], ['Errif activated', 'Package_Overdraft Activated.html'], ['Use Errif', 'Package_Overdraft Offer.html']], { errifOdActive: '1' }],
    ['Invalid number', [['Invalid number', 'Package_Invalid Number.html']]],
    ['Package failed', [['Purchase failed', 'Package_Failed.html'], ['Timeout', 'Package_Timeout.html'], ['Service unavailable', 'Package_Service Unavailable.html'], ['Insufficient balance', 'Package_Insufficient Balance.html']]]
  ]);
})();
