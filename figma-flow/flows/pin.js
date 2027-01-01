/* Figma page "IV. PIN Management" */
(function () {
  var A = AppFlow, LL = 'Lehulum Login.html', LOCK = ['PIN locked', 'PIN-Locked.html'], YEAR = ['Birth year', '>PIN-Verify-BirthYear.html', "_tap('Unlock My PIN')"];
  var SQ = ['Security question', '>Forgot-PIN-SQ.html', "_tap('Verify another way')"];
  var NEW = [['Create PIN', '>Create PIN.html', null, 500, { then: '_keys()' }], ['Re-enter PIN', '>Re-enter PIN.html', '_go()', 500, { then: '_keys()' }]];
  function fresh(act) { var a = NEW[0].slice(); a[2] = act; return [a, NEW[1].slice()]; }
  A.add('pin', 'PIN Management', [
    ['Wrong PIN locked', [['Sign in', LL, 'closeBio()', 600], ['Wrong PIN', '', "_keys('9999')", 900], ['PIN locked', 'PIN-Locked.html']]],
    ['Unlock my PIN with birth year', [LOCK, YEAR, ['Birth year entered', '', '_keys(DEMO_YEAR)']].concat(fresh('verify()'))],
    ['Wrong birth year', [LOCK, YEAR, ['Wrong year', '', "_keys('1900');verify()", 400]]],
    ['Forgot PIN with security question', [LOCK, YEAR, SQ, ['Answer entered', '', "_type('#answerInput',DEMO_ANSWER)"]].concat(fresh('verify()'))],
    ['Forgot PIN · wrong answer', [LOCK, YEAR, SQ, ['Wrong answer', '', "_type('#answerInput','Adama');verify()"]]],
    ['Forgot PIN · WiFi on', [['Turn mobile data on', 'Forgot-PIN-MobileData.html']]],
    ['Forgot PIN · other SIM data on', [['Wrong SIM card', 'Forgot-PIN-WrongSIM.html']]],
    ['Forgot PIN · no security question', [['Login', 'M-PESA No. Login.html'], ['Call support', '>Forgot-PIN.html', "_tap('Forgot PIN?')"]]],
    ['Account status · frozen, suspended & dormant', [['Frozen', 'Login_Frozen.html'], ['Suspended', 'Login_Suspended.html'], ['Capped', 'Login_Capped.html'], ['Dormant', 'Login_Dormant.html']]],
    ['New account status', [['New account', 'Login_New Account.html']]]
  ]);
  /* Figma page "VI. Fayda Activation" */
  A.add('fayda', 'Fayda Activation', [
    ['Fayda activation', [['Link Fayda', 'Fayda-Activation-PopUp.html', '', 900], ['Fayda number', 'Fayda Steps.html'], ['Fayda number entered', '', "_type('#fanInput','123456789012')"],
      ['Fayda code', '', 'goToOtp()'], ['Confirm profile', 'Confirm Profile.html']], { faydaLinked: null }],
    ['Fayda activation · must link', [['Link Fayda to go on', 'Fayda-Activation-PopUp_forced.html', '', 900]], { faydaLinked: null }],
    ['What is FAN / FCN', [['Fayda number', 'Fayda Steps.html'], ['Help', '', 'showHelp()']], { faydaLinked: null }]
  ]);
})();
