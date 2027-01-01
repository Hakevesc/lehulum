/* Figma pages "(P1) 05. Transfer Money - Wallet" and "(P1) 06. Transfer Money - Bank" */
(function () {
  var A = AppFlow, H = A.home, SM = ['Send money', '>Send Money Menu.html', "_tap('Transfer Money')"], W = '>Transfer to Wallet_Enter Recipient.html', T = '>Transfer_Select Bank.html';
  var WP = A.pin('Transfer to Wallet_Enter PIN.html', 'confirmTransfer()'), WR = A.receipt('Transfer to Wallet_Confirmation.html');
  var BP = A.pin('Transfer_Enter PIN.html', 'confirmTransfer()'), BR = A.receipt('Transaction Confirmation.html');
  var OK = ['Confirm', '', 'continueTransfer()'];
  function amt(v, l) { return [l || 'Amount', '', "_type('#amtInput','" + v + "')"]; }
  function phone(v, l) { return [l || 'Recipient found', '', "_type('#phoneInput','" + v + "')", 1800]; }
  function acct(v, l) { return [l || 'Account found', '', "_type('#acctInput','" + v + "')", 1800]; }
  var WS = [H, SM, ['Wallets', '', "selectType('wallet')"], ['Wallet', W, 'selectSheetOption(0)']];
  var BS = [H, SM, ['Banks', '', "selectType('bank')"], ['Bank', T, 'selectSheetOption(0)']];
  A.add('wallet', 'Transfer Money · Wallet', [
    ['Wallet', WS.concat([phone('911223344'), amt(500), OK, WP, WR])],
    ['Send to M-PESA', [H, SM, ['M-PESA', W, 'sendToMpesa()'], ['Contacts', '', 'openContacts(new Event("x"))'], ['Recipient found', '', "closeContacts();var d=dir()[0];pickNumber(d.number)", 1800], amt(500), OK, WP, WR]],
    ['Wallet favorite', [H, SM, ['Recipient', W, "selectFavorite('Mom')", 1800]]],
    ['Account not found', WS.concat([phone('900000001', 'Account not found')])],
    ['Insufficient amount', WS.concat([phone('911223344'), amt(30000, 'Insufficient balance')])],
    ['Minimum amount', WS.concat([phone('911223344'), amt(2, 'Minimum amount')])],
    ['Maximum amount', WS.concat([phone('911223344'), amt(80000, 'Maximum amount')])]
  ]);
  A.add('bank', 'Transfer Money · Bank', [
    ['Transfer', BS.concat([acct('1000688789045'), amt(500), OK, BP, BR])],
    ['Search by name', BS.concat([['Choose bank', '', 'openSheet()'], ['Search by name', '', "closeSheet();_type('#acctInput','Solomon')", 600], ['Account found', '', "pickAccount('1000688789045')", 1800], amt(500), OK, BP, BR])],
    ['Favorites transactions', [H, SM, ['Favorite', W, "selectFavorite('Mom')", 1800]]],
    ['Frequent transactions', [H, SM, ['Frequent', T, "_tap('Kidist Birhanu')", 1800], amt(300), OK, BP, BR]],
    ['Adding favorites after transaction', BS.concat([acct('1000688789045'), amt(500), OK, BP, BR, ['Add to favorites', '>Add Favourites.html', 'addToFavorite()']])],
    ['Account not found', BS.concat([acct('1111111111111', 'Account not found')])],
    ['Insufficient amount', BS.concat([acct('1000688789045'), amt(30000, 'Insufficient balance')])],
    ['Minimum amount', BS.concat([acct('1000688789045'), amt(2, 'Minimum amount')])],
    ['Maximum amount', BS.concat([acct('1000688789045'), amt(80000, 'Maximum amount')])],
    ['Transfer failed', [['Transfer failed', 'Transfer_Failed.html'], ['Timeout', 'Transfer_Timeout.html'], ['Service unavailable', 'Transfer_Service Unavailable.html']]]
  ]);
})();
