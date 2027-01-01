/* Income Protection. One service of ../../Flow Export.html; how a step is written: ../README.md. */
FlowServices.push((function () {
  var W = 390, H = 844;
  /* ---------- Flows ----------
     A step: [label, query string for index.html, actions run in the page, wait ms].
     Actions are JavaScript run inside the screen (it's one app with state). */
  var NEW = '', MEMBER = 'member=1', GRACE = 'member=1&streak=grace';
  /* helpers: a fresh screen, a banner slide, the plan page with terms ticked, the Fayda sheets */
  function F(js) { return 'closeCover();' + (js || ''); }
  function slide(i) { return F("window.__slide=1;var t=$('heroTrack');t.style.scrollSnapType='none';t.scrollLeft=t.clientWidth*" + i); }
  var PLAN = "browseCategory('all');openPlan('steadyhands');";
  var TICK = "var c=document.querySelector('#bottomArea input[type=checkbox]');if(c){c.checked=true;c.dispatchEvent(new Event('change'));}";
  var SEL = "state.sel=planOf('steadyhands').covers.slice();INSURER=provFor(planOf('steadyhands')).full;";
  var FAN = "faydaSheet('fan');var f=$('fanIn');f.value='1234 5678 9012';f.dispatchEvent(new Event('input'));";
  var OTP = "faydaSheet('otp');[].forEach.call($('otp').children,function(x,i){x.value=String(i+1);x.classList.add('ok')});";
  var PAY = "openPlan('steadyhands');state.kyc='fayda';choosePlan('steadyhands');";
  var QUIZ = "openQuiz();";
  var CLAIM_FILLED = "go('claim');$('cType').value='Illness';$('cDate').value='2026-12-12';setUpload('clinic-note.pdf');";
  var FLOWS = [
    { title: 'Offer page & welcome offer', steps: [
      ['Offer page', NEW, F()],
      ['Welcome offer pop-up', NEW, F("try{localStorage.removeItem('ipWelcomeSeen')}catch(e){};welcomePop()"), 900] ] },
    { title: 'Offer banner slides', steps: [
      ['Slide 1 — Protect your income', NEW, slide(0)], ['Slide 2 — Keep earning', NEW, slide(1)],
      ['Slide 3 — Covered from day one', NEW, slide(2)], ['Slide 4 — Register reward', NEW, slide(3)] ] },
    { title: 'Select cover type', steps: [
      ['Offer page', NEW, F()], ['Income cover plans', NEW, F("browseCategory('income')")], ['Health cover plans', NEW, F("browseCategory('health')")],
      ['Business cover plans', NEW, F("browseCategory('business')")], ['Family cover plans', NEW, F("browseCategory('family')")] ] },
    { title: 'Choose plan & provider filter', steps: [
      ['All plans', NEW, F("browseCategory('all')")], ['Insurance provider picker', NEW, F("browseCategory('all');openProvPick()"), 900],
      ['Filtered — Nib Insurance', NEW, F("browseCategory('all');pickProv('nib')")] ] },
    { title: 'Insurance providers', steps: [
      ['Offer page', NEW, F()], ['Nyala Insurance', NEW, F("openProvider('nyala')")], ['Nib Insurance', NEW, F("openProvider('nib')")],
      ['Oromia Insurance', NEW, F("openProvider('oromia')")], ['Awash Insurance', NEW, F("openProvider('awash')")],
      ['Plan details', NEW, F("openProvider('nyala');openPlan('steadyhands')")] ] },
    { title: 'Plan details', steps: [
      ['Income Plus', NEW, F(PLAN)], ['Income Plus — key terms', NEW, F(PLAN + "$('screen').scrollTop=9999")],
      ['Health plan', NEW, F("browseCategory('all');openPlan('firstcare')")], ['Business plan', NEW, F("browseCategory('all');openPlan('marketstall')")],
      ['Family plan', NEW, F("browseCategory('all');openPlan('familycare')")], ['Terms accepted', NEW, F(PLAN + "$('screen').scrollTop=9999;" + TICK)] ] },
    { title: 'Help me choose (mascot)', steps: [
      ['Who to protect', NEW, F(QUIZ), 900], ['Children', NEW, F(QUIZ + "quizPick('me')"), 900], ['Kind of work', NEW, F(QUIZ + "quizPick('me');quizPick('no')"), 900],
      ['Biggest worry', NEW, F(QUIZ + "quizPick('me');quizPick('no');quizPick('driver')"), 900],
      ['Recommended plan', NEW, F(QUIZ + "quizPick('me');quizPick('no');quizPick('driver');quizPick('sick')"), 900] ] },
    { title: 'Fayda & enrol', steps: [
      ['Plan details', NEW, F(PLAN)], ['Terms accepted', NEW, F(PLAN + TICK)],
      ['Verify with Fayda', NEW, F(PLAN + SEL + "faydaSheet('fan')"), 900], ['Fayda number entered', NEW, F(PLAN + SEL + FAN), 900],
      ['Fayda code', NEW, F(PLAN + SEL + "faydaSheet('otp')"), 900], ['Fayda code entered', NEW, F(PLAN + SEL + OTP), 900],
      ['Confirm your profile', '../Confirm Profile.html?next=x', ''],
      ['Enter PIN', NEW, F(PAY)], ['PIN entered', NEW, F(PAY + "state.pin='1234';render()")], ['Enrolled — My protection', NEW, F(PAY + "pay();clearTimeout(tt)")] ] },
    { title: 'Single cover', steps: [
      ['Sick days', NEW, F("openCover('sick')")], ['Hospital stay', NEW, F("openCover('hospital')")],
      ['Accident', NEW, F("openCover('accident')")], ['Family', NEW, F("openCover('family')")] ] },
    { title: 'My protection', steps: [
      ['My protection', MEMBER, F()], ['Second cover card', MEMBER, F("var t=$('dshTrack');t.style.scrollSnapType='none';t.scrollLeft=t.clientWidth")],
      ['Bottom of page', MEMBER, F("$('screen').scrollTop=9999")] ] },
    { title: 'My covers', steps: [
      ['My covers', MEMBER, F("go('mycovers')")], ['Sick days — open', MEMBER, F("go('mycovers');mcvToggle('sick')")],
      ['Hospital stay — open', MEMBER, F("go('mycovers');mcvToggle('hospital')")],
      ['Cover details — Sick days', MEMBER, F("openCover('sick')")], ['Cover details — Hospital stay', MEMBER, F("openCover('hospital')")] ] },
    { title: 'My policy', steps: [
      ['My policy', MEMBER, F("go('policy')")], ['My policy — insurer', MEMBER, F("go('policy');$('screen').scrollTop=9999")] ] },
    { title: 'Auto recurring payment', steps: [
      ['Recurring payments', MEMBER, F("go('autopay')")], ['Edit pay day', MEMBER, F("go('autopay');editAuto()"), 900],
      ['Stop auto-pay', MEMBER, F("go('autopay');stopAuto()"), 900], ['Auto-pay off', MEMBER, F("state.autopay.on=false;go('autopay')")] ] },
    { title: 'Tracker', steps: [
      ['Tracker', MEMBER, F("go('tracker')")], ['Tracker — see more', MEMBER, F("state.tuAll=true;go('tracker')")],
      ['Tracker — spending', MEMBER, F("go('tracker');$('screen').scrollTop=9999")] ] },
    { title: 'Payment history', steps: [
      ['Payment history', MEMBER, F("go('history')")] ] },
    { title: 'Rewards', steps: [
      ['Rewards', MEMBER, F("go('rewards')")], ['Reward pop-up', MEMBER, F("go('rewards');state.rwSkipped=false;rewardPop()"), 900],
      ['Reward claimed', MEMBER, F("go('rewards');claimReward()")], ['Rewards — new customer', NEW, F("go('rewards')")] ] },
    { title: 'Claims', steps: [
      ['My claims', MEMBER, F("go('claims')")], ['Make a claim', MEMBER, F("go('claim')")], ['Make a claim — filled', MEMBER, F(CLAIM_FILLED)],
      ['Claim submitted', MEMBER, F(CLAIM_FILLED + "sendClaim()")],
      ['Claim tracking — action needed', MEMBER, F("state.claimId='IP-CLM-408219';go('claimView')")],
      ['Document attached', MEMBER, F("state.claimId='IP-CLM-408219';go('claimView');setUpload('discharge-summary.pdf')")],
      ['Document sent — under review', MEMBER, F("state.claimId='IP-CLM-408219';go('claimView');setUpload('discharge-summary.pdf');sendDocs()")],
      ['Claim tracking — weekly payout', MEMBER, F("state.claimId='IP-CLM-408151';go('claimView')")] ] },
    { title: 'Help & support', steps: [
      ['Help & support', MEMBER, F("go('help')")], ['Raise a complaint', MEMBER, F("go('help');state.helpForm=true;render()")],
      ['Complaint sent', MEMBER, F("go('help');openCase('My claim')")] ] },
    { title: 'Grace period', steps: [
      ['My protection — payment due', GRACE, F()], ['Tracker — grace', GRACE, F("go('tracker')")], ['My policy — grace', GRACE, F("go('policy')")] ] }
  ];

  /* Include the real app entry context in every exported journey. */
  FLOWS.forEach(function (flow) {
    if (flow.only) return;
    flow.steps.unshift(['More Services', '../More Services.html', '']);
    flow.steps.unshift(['Home', '../Lehulum Home.html', "try{sessionStorage.setItem('lehulumAuth','1')}catch(e){}"]);
  });

  /* Before each screen: English, Fayda not yet linked, no leftovers from the last step. */
  function prepare() {
    try { sessionStorage.setItem('lehulumAuth', '1'); sessionStorage.setItem('ipmLang', 'en'); localStorage.setItem('ipWelcomeSeen', '1'); sessionStorage.removeItem('faydaLinked'); sessionStorage.removeItem('ipResume'); } catch (e) {}
  }
  /* The app is drawn as a 360px phone mock-up on a backdrop: make it a flat 390×844 screen. */
  var FLAT = 'html,body{background:#fff!important}body{padding:0!important;margin:0!important;min-height:0!important;display:block!important}' +
    '#phoneFrame,.phone-frame{width:' + W + 'px!important;height:' + H + 'px!important;max-height:none!important;border-radius:0!important;box-shadow:none!important;margin:0!important}' +
    '#figma-export-btn,.test-fab,#fpk{display:none!important}*{scroll-behavior:auto!important}';
  FLOWS.forEach(function (flow) {
    flow.steps.forEach(function (s) { s[1] = 'Manage Income Protection/' + (/\.html/.test(s[1]) ? s[1] : 'index.html' + (s[1] ? '?' + s[1] : '')); s[1] = s[1].replace('Manage Income Protection/../', ''); });
  });
  return { id: 'income-protection', name: 'Income Protection', file: 'Income-Protection', flows: FLOWS, prepare: prepare, flat: FLAT, csv: true,
    before: 'try{clearInterval(heroTimer)}catch(e){}',
    fix: function (doc, win) { try { win.eval('try{clearInterval(heroTimer)}catch(e){}'); var t = doc.getElementById('heroTrack'); if (t && !win.__slide) t.scrollLeft = 0; } catch (e) {} } };
})());
