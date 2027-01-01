/* Figma pages "I. Login" and "II. SignUp" */
(function () {
  var A = AppFlow, LOGIN = 'M-PESA No. Login.html', LL = 'Lehulum Login.html', HOME = '>Lehulum Home.html';
  A.add('login', 'Login', [
    ['M-PESA no. signing in', [['Login', LOGIN], ['PIN entered', '', "_keys('123')"], ['Home', HOME, "_keys('4')"]]],
    ['PIN page', [['Sign in', LL, 'closeBio()', 600], ['PIN entered', '', "_keys('123')"], ['Home', HOME, "_keys('4')"]]],
    ['Fingerprint & Face ID', [['Fingerprint', LL, '', 800], ['Face ID', '', "setBioMode('face')"], ['Home', HOME, 'scanBio()']]],
    ['Wrong PIN', [['Sign in', LL, 'closeBio()', 600], ['Wrong PIN', '', "_keys('9999')", 900]]],
    ['Language', [['Login', LOGIN], ['Choose language', '', 'toggleLangDropdown()']]]
  ]);
  var PHONE = "_type('#phoneInput','711223344')";
  A.add('signup', 'Sign Up', [
    ['First visit', [['First visit', 'first-visit-1.html'], ['Enter phone number', '>Signup.html', "_tap('Get Started')"], ['Phone number entered', '', PHONE]]],
    ['Onboarding', [['Enter phone number', 'Signup.html'], ['Phone number entered', '', PHONE],
      ['Fayda number', '>Fayda Steps.html', "_tap('Continue')"], ['Fayda number entered', '', "_type('#fanInput','123456789012')"],
      ['Fayda code', '', 'goToOtp()'], ['Fayda code entered', '', "document.querySelectorAll('.otp-line-box').forEach(function(b){b.value='5';b.dispatchEvent(new Event('input',{bubbles:true}))})"],
      ['Confirm profile', 'Confirm Profile.html'],
      ['Verify phone number', 'OTP Verification.html', '_hold()'], ['Code entered', '', 'autoFill()', 1600],
      ['Terms', 'SignUp Confirmation.html'], ['Create PIN', '>Create PIN.html', "_tap('Continue')", 500, { then: '_keys()' }],
      ['Re-enter PIN', '>Re-enter PIN.html', '_go()', 500, { then: '_keys()' }], ['Link Fayda', '>Link Fayda_SignUp.html', '_go()'],
      ['Home · set your PIN', 'Signup-Home.html', '', 900]], { faydaLinked: null }],
    ['PINs do not match', [['Create PIN', 'Create PIN.html', '_keys()'], ['Re-enter PIN', '>Re-enter PIN.html', '_go()'], ['PINs do not match', '', "_keys('9999');_go()", 300]]],
    ['Fingerprint set up', [['Enable fingerprint', 'FingerPrint Login Setup.html'], ['Ready', '', 'showSuccess()', 900]]]
  ]);
})();
