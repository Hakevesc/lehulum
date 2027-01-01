/* Figma page "10. Add Money", and the Withdraw rows of "09. More Services" */
(function () {
  var A = AppFlow, H = A.home, AM = ['Add money', '>Add Money.html', "_tap('Add Money')"];
  var CI = ['My QR', '>Cash In.html', "_tap('Deposit at Agent')", 900], AG = ['Agent', '>Cash In - Agent Short Code Locate.html', 'cashInAtAgent()'];
  function amt(v) { return ['Amount', '', "_type('#amount','" + v + "')"]; }
  var OK = ['Confirm', '', 'openConfirm()'], CPAY = [OK, A.pin('Cash In - Enter PIN.html', 'confirmWithdraw()'), A.receipt('Cash In - Receipt.html')];
  var NEAR = ['Near by', '', "showTab('nearby')", 1500];
  var VISA = ['Visa card', '>Add Money - Visa Card.html', "_tap('Visa Card')", 900];
  var V1 = [H, AM, VISA, ['Amount', '', "_type('#amount','100')"], ['Your details', '', "next();_type('#pfEmail','name@example.com');_type('#pfCity','Addis Ababa');_type('#pfAddr','Bole Road, House 12')"]];
  var CARD = ['Card details', '', "next();_type('#cardNum','4242 4242 4242 4242');_type('#cardExp','12/29');_type('#cardCvv','123')", 900];
  var PP = ['PayPal', '>PayPal.html', "_tap('PayPal')"], LINK = ['Log in to PayPal', '>PayPal - Link.html', 'mainAction()'];
  var ALLOW = [['Allow M-PESA', '', null, 1600], ['Linked', '', 'connect()', 3200]];
  function allow(act, ms) { return [['Allow M-PESA', '', act, ms || 1600], ALLOW[1]]; }
  var ON = { paypalLinked: '1', paypalEmail: 'n***@example.com' }, PPH = ['PayPal home', 'PayPal.html'], MENU = ['Menu', '', "openSheet('menu')"];
  A.add('add-money', 'Add Money', [
    ['Cash-in at agent by generated QR', [H, AM, CI, ['QR with amount', '', "_type('#amountInput','500')"]]],
    ['Cash-in at agent by short code', [H, AM, CI, AG, ['Agent found', '', "_type('#code','323217');setMerchant('323217')", 900], amt(500)].concat(CPAY)],
    ['Cash-in at near by agent', [H, AM, CI, AG, NEAR, ['Agent chosen', '', "fmSelect(Object.keys(AGENTS)[0])", 900], ['Agent', '', 'fmContinue()'], amt(500)].concat(CPAY)],
    ['Cash-in near by · selecting from top 3', [H, AM, CI, AG, ['Frequent agent', '', "_tap('Kebede Retails')", 900], amt(500)].concat(CPAY)],
    ['Cash-in near by · agent search', [H, AM, CI, AG, NEAR, ['Search area', '', 'toggleAreaSearch()'], ['Area chosen', '', "setArea('Bole')", 900]]],
    ['Sign up & link PayPal', [H, AM, PP, LINK, ['Sign up', '', "_tap('Sign Up')"], ['Details', '', "document.querySelectorAll('#pSignup input').forEach(function(i){var v={suFirst:'Aster',suLast:'Mequanent',suEmail:'name@example.com',suDob:'12/04/1995',suPhone:'0911223344',suAddr:'Bole Road, House 12',suCity:'Addis Ababa',suPost:'1000'}[i.id];if(i.type!=='checkbox')i.value=v||(i.type==='password'?'demo-only':'1000')})", 700, { tall: true }], ['Verify email', '', 'signup()', 2000], ['Allow M-PESA', '', "show('pConsent')"], ALLOW[1]]],
    ['Sign in & link PayPal', [H, AM, PP, LINK, ['Details', '', "_type('#lgEmail','name@example.com');_type('#lgPass','demo-only')"]].concat(allow('login()'))],
    ['Top-up from PayPal', [PPH, ['Withdraw', '>PayPal - Withdraw.html', 'mainAction()'], ['Amount', '', "var i=document.querySelector('#amount')||document.querySelector('input[inputmode=decimal]');_type('#'+i.id,'50')"], ['Confirm', '', 'openConfirm()'], A.pin('Add Money - Enter PIN.html', 'confirmWithdraw()'), A.receipt('Add Money - Receipt.html')], ON],
    ['PayPal unlink', [PPH, MENU, ['Unlink?', '', 'openUnlink()'], ['Unlinked', '', 'unlink()']], ON],
    ['PayPal FAQ', [PPH, MENU, ['FAQ', '>PayPal - Help.html', "_tap('FAQ')", 700, { tall: true }]], ON],
    ['PayPal help', [PPH, MENU, ['Help', '>PayPal - Help.html', "_tap('Help')", 700, { tall: true }]], ON],
    ['PayPal transaction history', [PPH, MENU, ['Transactions', '>PayPal - Transactions.html', "_tap('Transactions')"], ['Detail', '', "openDetail('UDT4BYB7SI')"]], ON],
    ['PayPal terms & conditions', [PPH, ['Terms & conditions', '', "openSheet('terms')"]]],
    ['Abyssinia bank Visa card', V1.concat([CARD, ['Confirm', '', 'next()'], ['Bank code', '', 'next()'], ['Code entered', '', "boxes.forEach(function(b){b.value='5'});document.getElementById('verifyBtn').disabled=false"], ['Receipt', '>Add Money - Receipt.html', 'verify()', 1000, { tall: true }]])],
    ['Visa card · switch currency', [H, AM, VISA, ['Euro', '', "document.getElementById('curSel').value='EUR';setCurrency('EUR')"], ['Pound', '', "document.getElementById('curSel').value='GBP';setCurrency('GBP')"]]],
    ['Visa card · wrong card number', V1.concat([['Wrong card number', '', "next();_type('#cardNum','4242 4242 4242 4241');document.getElementById('cardNum').dispatchEvent(new Event('blur'))", 700]])],
    ['Visa card · wrong bank code', V1.concat([CARD, ['Confirm', '', 'next()'], ['Bank code', '', 'next()'], ['Wrong code', '', "boxes.forEach(function(b){b.value='0'});verify()"]])],
    ['Transfer from bank guide', [H, AM, ['Guide', '>Add Money - Bank Guide.html', "location.href='Add Money - Bank Guide.html'", 900, { tall: true }]]],
    ['Receive from abroad guide', [H, AM, ['Guide', '>Add Money - Abroad Guide.html', "location.href='Add Money - Abroad Guide.html'", 900, { tall: true }]]],
    ['Cash-in by voucher', [['Amount', 'Cash In - Amount First.html'], ['Voucher', 'Cash In - Voucher.html', '', 700], ['Invalid voucher', 'Cash In - Invalid Voucher.html'], ['Already used', 'Cash In - Voucher Already Used.html'], ['Expired', 'Cash In - Voucher Expired.html']]],
    ['Cash-in errors', [['Invalid agent', 'Cash In - Invalid Agent.html'], ['Agent unavailable', 'Cash In - Agent Unavailable.html'], ['No agents found', 'Cash In - No Agents Found.html'], ['Location denied', 'Cash In - Location Denied.html'], ['Service unavailable', 'Cash In - Service Unavailable.html']]]
  ]);
  var MS = ['More services', '>More Services.html', "_tap('More Services')"], WD = ['Withdraw', '>Withdraw Cash - Option 2.html', "_tap('Withdraw')", 900], WA = '>Withdraw Cash - Agent Short Code Locate.html';
  var WPIN = A.pin('Withdraw Cash - Enter PIN.html', 'confirmWithdraw()'), WPAY = [OK, WPIN, A.receipt('Withdraw Cash - Receipt.html')];
  A.add('withdraw', 'Withdraw Cash', [
    ['Withdraw scan QR', [H, MS, WD, ['Agent found', WA, 'scanQr()', 900], amt(500)].concat(WPAY)],
    ['Withdraw at agent', [H, MS, WD, ['Enter code', WA, 'goAgent()'], ['Agent found', '', "_type('#code','323217');setMerchant('323217')", 900], amt(500)].concat(WPAY)],
    ['Withdraw at near by agent', [H, MS, WD, ['Enter code', WA, 'goAgent()'], NEAR, ['Agent chosen', '', 'fmSelect(Object.keys(AGENTS)[0])', 900], ['Agent', '', 'fmContinue()'], amt(500)].concat(WPAY)],
    ['Withdraw at ATM', [H, MS, WD, ['Amount', '>Withdraw Cash - At ATM.html', 'goAtm()'], amt(1000), OK, WPIN, A.receipt('Withdraw Cash - Receipt (ATM).html'), ['How to use the ATM', 'Withdraw Cash - ATM Instructions.html', '', 700, { tall: true }]]],
    ['Insufficient balance', [['Insufficient balance', 'Withdraw Cash - Insufficient Balance.html']]],
    ['ATM minimum', [H, MS, WD, ['Amount', '>Withdraw Cash - At ATM.html', 'goAtm()'], ['Below the minimum', '', "_type('#amount','5')"]]],
    ['Invalid merchant short code', [H, MS, WD, ['Enter code', WA, 'goAgent()'], ['Invalid short code', '', "_type('#code','999999')", 1800]]]
  ]);
})();
