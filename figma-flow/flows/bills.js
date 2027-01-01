/* Figma page "(P1) 02. Bill Payment" */
(function () {
  var A = AppFlow, H = A.home, B = 'Bill Payment_', MENU = ['Pay bill', '>Pay Bill.html', "_tap('Bill Payment')"];
  var OD = { errifOdActive: '1' };
  function go(page, biller, label) { return [H, MENU, [label, '>' + B + page + '.html', "pickBiller('" + biller + "')"]]; }
  function type(sel, v, label, wait) { return [label, '', "_type('" + sel + "','" + v + "')", wait || 1700]; }
  var NEXT = ['Review', '>' + B + 'Review.html', 'continuePayment()'];
  var PAY = [A.pin(B + 'Enter PIN.html', 'confirmPay()'), A.receipt('Bill Payment Confirmation.html')], DONE = [NEXT].concat(PAY);
  var EEU = go('EEU', 'eeu', 'EEU'), POST = ['Post paid', '', "toggle('post')"], PRE = ['Prepaid', '', "toggle('pre')"];
  var SCH = go('School', 'school', 'School'), CODE = ['School code', '', "toggle('code')"];
  function student(code, id) { return [type('#codeInput', code, 'School code entered', 500), type('#studentInput', id, 'Student found')]; }
  var FEE = ['Choose a fee', '', "var f=document.querySelectorAll('[onclick*=\"pickFee\"],[onclick*=\"selectFee\"],.fee-row,.fee-item');f[f.length-1].click()"];
  var TOWN = go('Water Town', 'water', 'Choose a town');
  function water(ref, label) { return TOWN.concat([['Addis Ababa Water', '>' + B + 'Water.html', "pickTown('addis')"], type('#keyInput', ref, label || 'Customer found')]); }
  var TV = go('DSTV Card', 'dstv', 'DSTV').concat([type('#cardInput', '7043928115', 'Smart card found'), ['DSTV services', '>' + B + 'DSTV.html', 'continueToServices()']]);
  var AIR = go('Airlines', 'airlines', 'ET Airlines');
  var INS = go('Insurance Company', 'insurance', 'Choose a company').concat([['Awash Insurance', '>' + B + 'Insurance.html', "pickCompany('awash')"]]);
  var TAX = [H, MENU, ['Government payment', '>' + B + 'Government.html', "pickBiller('government')"], ['Amhara Revenue Bureau', '>' + B + 'Amhara Revenue Bureau.html', "_tap('Amhara Revenue')"]];
  A.add('bills', 'Bill Payment', [
    ['Favorites', [H, MENU, ['Mom · EEU', '>' + B + 'EEU.html', 'pickFavorite(0)'], POST, type('#contractInput', '11727112', 'Contract found')].concat(DONE)],
    ['EEU post paid', EEU.concat([POST, type('#contractInput', '45292921', 'Contract found')], DONE)],
    ['EEU post paid · recent', [H, MENU, ['EEU', '>' + B + 'EEU.html', 'pickFrequent(0)'], POST, ['Recent contract', '', "var r=document.querySelector('.saved-item');if(r)r.click();else _type('#contractInput','71121245')", 1900]].concat(DONE)],
    ['EEU prepaid with serial no.', EEU.concat([PRE, type('#serialInput', '45292921', 'Meter found'), type('#amtInput', '300', 'Amount', 500)], DONE)],
    ['EEU prepaid with kilowatt', EEU.concat([PRE, type('#serialInput', '45292922', 'Meter found'), type('#amtInput', '50', 'Kilowatt', 500)], DONE)],
    ['School fee · short code, one student', SCH.concat([CODE], student('452929', 'SMU-01214'), [FEE], DONE)],
    ['School fee · partial payment', SCH.concat([CODE], student('452930', 'SMU-01214'), [FEE, NEXT, ['Partial payment', '>' + B + 'Partial.html', 'editPartial()'], type('#amtInput', '1500', 'Amount', 500), ['Review', '>' + B + 'Review.html', 'update()']], PAY)],
    ['School fee · phone no., multiple students', SCH.concat([['Phone number', '', "if(open!=='phone')toggle('phone')"], type('#phoneInput', '715965322', 'Students found'), FEE], DONE)],
    ['Addis Ababa Water', water('ECB/12343/2021').concat(DONE)],
    ['DSTV · pay a current package', TV.concat([['Review', '>' + B + 'Review.html', "openService('current')"]], PAY)],
    ['DSTV · custom amount', TV.concat([['Custom amount', '>' + B + 'DSTV Amount.html', "openService('custom')"], type('#amtInput', '450', 'Amount', 500)], DONE)],
    ['DSTV · change package & add-on', TV.concat([['Change package', '>' + B + 'DSTV Package.html', "openService('change')"], ['Package chosen', '', "pickPackage('beteseb')"], ['Add-ons?', '', 'confirmPackage()'],
      ['Add-ons', '>' + B + 'DSTV Addons.html', 'goToAddons()'], ['Add-on chosen', '', "toggleAddon('french')"], ['Review', '>' + B + 'Review.html', 'confirmAddons()']], PAY)],
    ['ET Airlines', AIR.concat([type('#prnInput', '23455', 'Booking found')], DONE)],
    ['Insurance', INS.concat([type('#policyInput', 'EJW246', 'Policy found'), type('#amtInput', '1000', 'Amount', 500)], DONE)],
    ['Tax', TAX.concat([type('#tinInput', '99802000339', 'Tax number', 500), ['Review', '>' + B + 'Review.html', 'lookupBills()']], PAY)],
    ['EEU post paid · invalid contract no.', EEU.concat([POST, type('#contractInput', '11111111', 'Invalid contract')])],
    ['EEU post paid · no due payment', EEU.concat([POST, type('#contractInput', '45292922', 'No due payment')])],
    ['EEU prepaid · minimum', EEU.concat([PRE, type('#serialInput', '45292921', 'Meter found'), type('#amtInput', '2', 'Minimum amount', 500)])],
    ['EEU prepaid · maximum', EEU.concat([PRE, type('#serialInput', '45292921', 'Meter found'), type('#amtInput', '80000', 'Maximum amount', 500)])],
    ['School fee · errors', SCH.concat([CODE, type('#codeInput', '111111', 'Invalid school code', 600)], [['Invalid student ID', '', "_type('#codeInput','452929');_type('#studentInput','SMU-09999')", 1800], ['No due payment', '', "_type('#studentInput','SMU-01215')", 1800]])],
    ['Water · invalid customer key', water('ECB/00000/0000', 'Invalid key')],
    ['Water · no due payment', water('ECB/12343/2022', 'No due payment')],
    ['DSTV · insufficient balance', go('DSTV Card', 'dstv', 'DSTV').concat([type('#cardInput', '7043928118', 'Smart card found'), ['DSTV services', '>' + B + 'DSTV.html', 'continueToServices()'], ['Custom amount', '>' + B + 'DSTV Amount.html', "openService('custom')"], type('#amtInput', '5000', 'Insufficient balance', 500)])],
    ['DSTV · invalid smart card', go('DSTV Card', 'dstv', 'DSTV').concat([type('#cardInput', '1111111111', 'Invalid smart card')])],
    ['ET Airlines · invalid PNR', AIR.concat([type('#prnInput', '99999', 'Invalid PNR')], [type('#prnInput', '23456', 'Booking expired'), type('#prnInput', '23454', 'Already paid')])],
    ['Insurance · invalid policy', INS.concat([type('#policyInput', 'XXX999', 'Invalid policy')])],
    ['Payment failed', [['Payment failed', B + 'Failed.html'], ['Timeout', B + 'Timeout.html'], ['Service unavailable', B + 'Service Unavailable.html']]],
    ['Maximum amount', [['Limit exceeded', B + 'Limit Exceeded.html']]],
    ['First time Errif activation while paying a bill', [['Activate Errif', B + 'Overdraft Activate.html'], ['Terms & fees', B + 'Overdraft Terms.html', '', 500, { tall: true }], ['Errif activated', B + 'Overdraft Activated.html'], ['Use Errif', B + 'Overdraft Offer.html']], OD],
    ['EEU post paid with Errif OD', EEU.concat([POST, type('#contractInput', '11727112', 'Contract found')], DONE), OD],
    ['EEU prepaid with Errif OD', EEU.concat([PRE, type('#serialInput', '45292921', 'Meter found'), type('#amtInput', '300', 'Amount', 500)], DONE), OD],
    ['School fee · short code with Errif OD', SCH.concat([CODE], student('452929', 'SMU-01214'), [FEE], DONE), OD],
    ['School fee · phone no. with Errif OD', SCH.concat([['Phone number', '', "if(open!=='phone')toggle('phone')"], type('#phoneInput', '715965322', 'Students found'), FEE], DONE), OD],
    ['Addis Ababa Water with Errif OD', water('ECB/12343/2021').concat(DONE), OD],
    ['DSTV · current package with Errif OD', TV.concat([['Review', '>' + B + 'Review.html', "openService('current')"]], PAY), OD],
    ['ET Airlines with Errif OD', AIR.concat([type('#prnInput', '23455', 'Booking found')], DONE), OD],
    ['Insurance with Errif OD', INS.concat([type('#policyInput', 'EJW246', 'Policy found'), type('#amtInput', '1000', 'Amount', 500)], DONE), OD]
  ]);
})();
