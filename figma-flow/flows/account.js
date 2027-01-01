/* Figma pages "11. Transactions", "12. Account", "13. Receipt", "14. Statement" */
(function () {
  var A = AppFlow, H = A.home, TH = ['Transactions', '>Transaction History.html', "location.href='Transaction History.html'"];
  A.add('transactions', 'Transactions', [
    ['Transaction history · add to favorites', [H, TH, ['Receipt', '>Send Money Receipt.html', "openReceipt('main',3)", 900, { tall: true }], ['Add to favorites', 'Add Favourites.html']]],
    ['Transaction history · send again', [H, TH, ['Send again', '>Transfer to Wallet_Enter Recipient.html', "again('main',3)", 1800]]],
    ['Transaction history · filter', [H, TH, ['Filter', '', 'openFilters()'], ['Reward account', '', "closeFilters();setAcct('reward')"]]],
    ['Favorites see all', [H, ['Send money', '>Send Money Menu.html', "_tap('Transfer Money')"], ['Favorites', '>Manage Favourites.html', 'manageFavorites()'], ['Options', '', "onMenuClick(document.querySelector('[onclick^=\"onMenuClick\"]'))"]]]
  ]);
  var AC = ['Account', 'Account.html'];
  A.add('account', 'Account', [
    ['User profile', [H, ['Account detail', '>Account Detail.html', "location.href='Account Detail.html'"]]],
    ['Edit profile', [['Account detail', 'Account Detail.html'], ['Edit email', '', "editField('Email')"], ['Email entered', '', "_type('#editFieldInput','name@example.com')"]]],
    ['Account menu', [Object.assign([], AC, { 4: { tall: true } }), ['Switch account', '', 'SwitchAccount.open()', 900]]],
    ['App walkthrough', [AC, ['Walkthrough', '>App Walkthrough.html', "_tap('App Walkthrough')", 900]]],
    ['Tariff & fee', [AC, ['Tariffs & fees', '>Tariffs & Fees.html', "_tap('Tariffs & Fees')", 700, { tall: true }], ['Fee detail', '', "document.querySelector('[onclick^=\"toggleFee\"]').click()"]]],
    ['Account status', [['Active', 'Account Status.html'], ['Frozen', '', "_tap('Frozen')"], ['Suspended', '', "_tap('Suspended')"], ['Capped', '', "_tap('Capped')"]]],
    ['Feedback', [AC, ['Feedback', '>Feedback Tool.html', "_tap('Feedback Tool')"], ['Rated', '', 'setRating(5)']]]
  ]);
  A.add('statement', 'Receipt & Statement', [
    ['Receipt', [['Receipt PDF', 'Send Money Recipet PDF.html', '', 900, { tall: true }]]],
    ['Statement', [['Statement', 'Manage Statement.html'], ['Send email', '', "_tap('Send Email')"], ['Schedule', '', "_tap('Schedule')"], ['Statement PDF', 'Statement PDF.html', '', 900, { tall: true }]]],
    ['Transaction statement', [['Transaction statement PDF', 'Transaction Statment PDF.html', '', 900, { tall: true }]]],
    ['No statements', [['Empty', 'Manage Statement Empty.html']]]
  ]);
  A.add('trackers', 'My Spend & Trackers', [
    ['My Spend', [['Overview', 'My Spend.html', '', 900, { tall: true }], ['Budgets', '', "setView('budgets')"], ['History', '', "setView('history')"], ['Add expense', '', 'openAddSheet()']]],
    ['Trackers', [['Monthly commitments', 'Trackers.html?view=expense'], ['Bills due', 'Trackers.html?view=bills'], ['Recurring', 'Trackers.html?view=recurring'], ['Goals', 'Trackers.html?view=goals'], ['Reminders', 'Trackers.html?view=reminders']]]
  ]);
})();
