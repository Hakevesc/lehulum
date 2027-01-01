/* Figma page "04. Saving Service" */
(function () {
  var A = AppFlow, H = A.home, CS = ['Credit & Saving', '>Credit & Saving.html', "_tap('Credit & Saving')"], SV = 'Savings.html?demo=1&menu=20261119d';
  var HOME = ['Savings', SV, '', 1200], PIN = 'Term Loan - Enter PIN.html', DONE = 'Savings - Done.html';
  var PAY = function (act) { return [A.pin(PIN, act), A.receipt(DONE)]; };
  var IND = ['Individual saving', '>Savings - Pocket.html', "location.href='Savings - Pocket.html?id=IS90212501'"], TGT = ['Target saving', '>Savings - Pocket.html', "location.href='Savings - Pocket.html?id=IS90212410'"];
  var AM = '>Savings - Amount.html';
  function amt(v, l) { return [l || 'Amount', '', "_type('#amt','" + v + "')"]; }
  function fd(id) { return ['Fixed deposit', 'Fixed Deposit - Account.html?id=' + id + '&menu=20261119c&done=1', '', 900]; }
  var LOCKED = fd('FD20417731'), MATURED = fd('FD20398105');
  var FDH = ['Fixed deposits', '>Fixed Deposit.html', "location.href='Fixed Deposit.html?menu=20261119c'"], PLANS = ['Plans', '>Fixed Deposit - Plans.html', "location.href='Fixed Deposit - Plans.html'"];
  /* a new customer has nothing saved yet */
  var NEW = "var s=SV.load();s.pockets=[];s.parked=[];s.deposits=[];s.groups=[];s.optedIn=true;SV.save(s);";
  function create(type, page) { return ['New ' + type + ' saving', '>' + 'Savings - Create.html', NEW + "location.href='Savings - Create.html?type=" + type + (type === 'individual' ? '&form=1' : '') + "'"]; }
  var MADE = [A.pin(PIN, 'create()'), ['Saving created', '>Savings - Pocket.html', '_go()', 2600]];
  A.add('savings', 'Saving Service', [
    ['Opt-in', [H, CS, ['Opt-in', '>Savings.html', "_tap('M-PESA Savings')", 900], ['Agreed', '', "document.getElementById('oiAgree').click()"]].concat([A.pin(PIN, 'activateSavings()'), ['Opted in', '>Savings.html', '_go()', 2600]])],
    ['Opt-in · terms & conditions', [['Opt-in', 'Savings.html?menu=20261119d', '', 900], ['Terms & conditions', 'Savings - Terms & Conditions.html', '', 900, { tall: true }]]],
    ['Active home', [H, CS, HOME, ['Individual', '', "setFilter('individual')"], ['Target', '', "setFilter('target')"], ['Fixed', '', "setFilter('fixed')"]]],
    ['No savings yet', [HOME, ['Empty savings', 'Savings.html?empty=1&menu=20261119d', '', 1000], ['Choose a saving', '', 'depositNow()']]],
    ['Deposit from the banner', [HOME, ['Choose a saving', AM, 'depositNow()', 1000], ['Chosen', AM, "_tap('Rainy Day')", 900], amt(500)].concat(PAY('next()'))],
    ['New individual · auto deduction', [HOME, create('individual'), ['Details', '', "_type('#name','My Saving')"], ['Auto deduction', '', "toggleAuto();_type('#autoAmt','250')"]].concat(MADE)],
    ['Individual · deposit', [HOME, IND, ['Deposit', AM, "move('deposit')"], amt(500)].concat(PAY('next()'))],
    ['Individual · account detail', [HOME, IND, ['Menu', '', "openSheet('menu')"], ['Account detail', '>Savings - Account Details.html', "_tap('Account details')", 900, { tall: true }]]],
    ['Individual · withdraw', [HOME, IND, ['Withdraw', AM, "move('withdraw')"], amt(500)].concat(PAY('next()'))],
    ['Individual · closing account', [HOME, IND, ['Menu', '', "openSheet('menu')"], ['Close saving?', '', 'askClose()']].concat(PAY('confirmClose()'))],
    ['New target', [HOME, create('target'), ['Target set', '', "_type('#name','New Laptop');_type('#goal','40000');document.getElementById('by').value=new Date(Date.now()+180*864e5).toISOString().slice(0,10);check()"]].concat(MADE)],
    ['New target · auto deduction', [HOME, create('target'), ['Target set', '', "_type('#name','New Laptop');_type('#goal','40000');document.getElementById('by').value=new Date(Date.now()+180*864e5).toISOString().slice(0,10);check()"], ['Auto deduction', '', "toggleAuto();_type('#autoAmt','6500')"]].concat(MADE)],
    ['Target · deposit', [HOME, TGT, ['Deposit', AM, "move('deposit')"], amt(2000)].concat(PAY('next()'))],
    ['Target · upgrade', [HOME, TGT, ['Upgrade target', '>Savings - Target.html', "_tap('Roll Over')"], ['New target', '', "_type('#goal','45000')"]].concat([A.pin(PIN, 'upgradeTarget()'), ['Target upgraded', '>Savings - Pocket.html', '_go()', 2600]])],
    ['Target · withdraw before target date', [HOME, TGT, ['Withdraw', AM, "move('withdraw')"], amt(3000), ['Confirm', '', 'next()']].concat(PAY('toPinNow()'))],
    ['Target · account detail', [HOME, TGT, ['Menu', '', "openSheet('menu')"], ['Account detail', '>Savings - Account Details.html', "_tap('Account details')", 900, { tall: true }]]],
    ['Target · closing', [HOME, TGT, ['Menu', '', "openSheet('menu')"], ['Close saving?', '', 'askClose()'], ['Agreed', '', "document.getElementById('clAckIn').click()"]].concat(PAY('confirmClose()'))],
    ['Recurring deposit management', [HOME, ['Recurring deposits', 'Savings - Recurring.html'], ['Recurring deposit', 'Savings - Auto Save.html?id=IS90212410'], ['Delete?', '', "openSheet('stopSheet')"]]],
    ['New fixed deposit', [HOME, FDH, PLANS, ['Amount', '>Fixed Deposit - Amount.html', 'choose(3)'], amt(5000, 'Amount entered'), ['Confirm', '', 'review()']].concat(PAY('confirmDeposit()'))],
    ['Fixed deposit · ongoing', [HOME, FDH, LOCKED]],
    ['Fixed deposit · matured', [HOME, FDH, MATURED, ['Ready to collect', 'Fixed Deposit - Account.html?id=FD20398105&menu=20261119c', '', 1200]]],
    ['Fixed deposit · close before maturity', [HOME, LOCKED, ['Close before maturity?', '', 'askClose()'], ['Agreed', '', "document.getElementById('clAckIn').click()"]].concat(PAY("document.getElementById('clGo').click()"))],
    ['Fixed deposit · close after maturity', [HOME, MATURED, ['Close this deposit?', '', 'askClose()']].concat(PAY('withdrawMatured()'))],
    ['Roll over fixed deposit', [HOME, MATURED, ['Choose a new term', '>Fixed Deposit - Plans.html', 'rollOver()'], ['New term', '>Fixed Deposit - Amount.html', 'choose(3)'], ['Confirm', '', 'review()']].concat(PAY('confirmDeposit()'))],
    ['Fixed deposit · FAQ', [['FAQ', 'Savings - Help.html?tab=fixed', '', 900]]],
    ['Account detail', [HOME, ['Account detail', 'Savings - Account Details.html?scope=all', '', 900, { tall: true }]]],
    ['Mini statement', [HOME, ['Mini statement', 'Savings - Mini Statement.html?id=IS90212410', '', 900, { tall: true }]]],
    ['Savings FAQ', [['FAQ', 'Savings - Help.html', '', 900]]],
    ['Group saving', [HOME, ['Group savings', 'Group Saving.html', '', 900], ['New group', 'Group Saving - Create.html'], ['Group', 'Group Saving - Group.html', '', 900, { tall: true }], ['Invitation', 'Group Saving - Invitation.html']]],
    ['Minimum deposit', [HOME, FDH, PLANS, ['Amount', '>Fixed Deposit - Amount.html', 'choose(3)'], amt(10, 'Minimum deposit')]]
  ]);
  /* Figma page "03. Credit Service", the Errif Overdraft rows (Term Loan has its own service) */
  var OFF = "var e=TL.errifLoad();e.active=false;e.used=0;TL.errifSave(e);", FREE = "var e=TL.errifLoad();e.active=true;e.used=0;TL.errifSave(e);";
  var OD = ['Errif overdraft', 'Overdraft.html', '', 900], MENU = ['Menu', '', "openSheet('menu')"];
  A.add('errif', 'Errif Overdraft', [
    ['Errif opt-in from balance card', [['Errif overdraft', 'Overdraft.html', OFF + 'location.reload()', 1800], ['Opt-in', 'Overdraft - Activate.html'], ['Agreed', '', "_tap('I have read')"], A.pin(PIN, 'activate()'), ['Opted in', '>Overdraft - Activated.html', '_go()', 1200]]],
    ['Errif overdraft active', [H, CS, ['Errif overdraft', '>Overdraft.html', "_tap('Over Draft')", 900], ['Levels', '', "openSheet('levels')"]]],
    ['Repay Errif', [OD, ['Repay', '', "openSheet('repay')"], ['Other amount', '', "pick('custom');_type('#customAmt','200')"], A.pin(PIN, 'confirmRepay()'), A.receipt('Term Loan - Receipt.html')]],
    ['Errif OD how it works', [OD, MENU, ['How it works', '>Overdraft - Help.html', "_tap('How Errif works')", 900, { tall: true }]]],
    ['Errif OD terms & conditions', [OD, MENU, ['Terms & conditions', '>Overdraft - Activate.html', "_tap('Terms & Conditions')", 900, { tall: true }]]],
    ['Errif OD opt-out with active loan', [OD, MENU, ['Repay to opt-out', '', 'deactivate()'], A.pin(PIN, "_tap('Pay Now')"), A.receipt('Term Loan - Receipt.html')]],
    ['Errif OD opt-out', [['Errif overdraft', 'Overdraft.html', FREE + 'location.reload()', 1800], MENU, ['Opt-out?', '', 'deactivate()'], ['Opted out', '>Overdraft.html', "document.getElementById('offGo').click()", 1200]]]
  ]);
})();
