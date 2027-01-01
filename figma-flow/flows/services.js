/* Figma page "09. More Services" (Tickets and Income Protection have their own files) */
(function () {
  var A = AppFlow, H = A.home, MS = ['More services', '>More Services.html', "_tap('More Services')"], TP = 'Term Loan - Enter PIN.html';
  A.add('more-services', 'More Services', [
    ['All services', [H, MS, ['See more', '', "_tap('See more')"], ['All services', 'All Services.html', '', 700, { tall: true }]]],
    ['BeU Delivery', [H, MS, ['Allow BeU', '>BeU Consent.html', "location.href='BeU Consent.html'"], ['BeU', '>BeU Delivery.html', "_tap('Allow')", 1200], ['Order', '', 'showScreen(2)'], ['Pay with M-PESA', 'BeU Payment.html', "['scrim','sheet'].forEach(function(i){document.getElementById(i).classList.remove('show')})", 600], ['Confirm', '', 'openConfirm()'],
      A.pin('Merchant Payment_Enter PIN.html', 'continueToPin()'), A.receipt('Merchant Payment Confirmation.html')]],
    ['Pay For Me', [H, MS, ['Pay For Me', '>Pay For Me.html', "_tap('Pay For Me')"], ['New request', '', "startDraft('tomoca')"], ['Details', '', "_type('#pfPhone','713456789');_type('#amt','320')", 900], ['Request sent', '', 'sendReq()', 900]]],
    ['Pay For Me · pay a request', [['Requests', 'Pay For Me.html'], ['Confirm', '', "payReq('PF-7710')"], A.pin(TP, "_tap('Confirm')"), A.receipt('Pay For Me.html', 'Paid')]],
    ['Split Bill', [['Split Bill', 'Split Bill.html'], ['Amount', '', 'newDraft()'], ['Details', '', "_type('#amt','1200');_type('#ttl','Lunch')"], ['Choose people', '', 'pickP()', 900], ['People chosen', '', "['c1','c3','c4'].forEach(function(i){document.querySelector('#memberSheet [data-id='+i+']').click()})", 600], ['People added', '', "document.getElementById('mpDone').click()", 900], ['Requests sent', '', 'send()', 900]]],
    ['Split Bill · pay my share', [['Split Bill', 'Split Bill.html'], ['Confirm', '', "payReq('SB-26120')"], A.pin(TP, "_tap('Confirm')"), A.receipt('Split Bill.html', 'Paid')]],
    ['Scheduled Payments', [['Scheduled payments', 'Scheduled Payments.html'], ['What to pay', '', "go('type')"], ['Detail', '', "go('detail','SP-1041')"]]]
  ]);
})();
