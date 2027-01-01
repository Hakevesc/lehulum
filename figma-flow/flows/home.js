/* Figma pages "III. Home", "V. App Walkthrough", "VII. Announcement", "VIII. App Update", and the Safaricom app pop-up */
(function () {
  var A = AppFlow, H = A.home, NC = '>Notification Center.html', BELL = "location.href='Notification Center.html'";
  A.add('home', 'Home', [
    ['Balance', [H, ['Balance shown', '', "document.getElementById('eyeBtn').click()"], ['See more services', '', "_tap('See more')"]]],
    ['QR actions', [H, ['QR menu', '', "_tap('Open QR actions')"]]],
    ['Notification center · transactions', [H, ['Transactions', NC, BELL]]],
    ['Notification center · alert', [H, ['Transactions', NC, BELL], ['Alert', '', "_tap('Alert')"]]],
    ['Notification center · rewards', [H, ['Transactions', NC, BELL], ['Rewards', '', "_tap('Rewards')"]]],
    ['Notification center · empty', [['No notifications', 'Notification Center Empty.html']]],
    ['Empty favorites', [['Send money', 'Send Money Menu.html'], ['No favorites', 'Manage Favorite Empty.html']]],
    ['Something went wrong', [['Transfer failed', 'Transfer_Failed.html'], ['Service unavailable', 'Transfer_Service Unavailable.html'], ['Timeout', 'Transfer_Timeout.html']]]
  ]);
  A.add('walkthrough', 'App Walkthrough', [
    ['App walkthrough', [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) {
      return ['Step ' + (i + 1), i ? '' : 'App Walkthrough.html', (i ? '' : 'startWalkthrough();') + 'goToStep(' + i + ');stopAutoAdvance()', 900];
    })]
  ]);
  var ALL = '>Announcement.html', ONE = '>Announcement Detail.html';
  function story(key, n) { return [H].concat([0, 1, 2].slice(0, n).map(function (i) { return ['Story ' + (i + 1), '', (i ? '' : "openStory('" + key + "');") + 'showStorySlide(' + i + ');tickStory=function(){}', 900]; })); }
  A.add('announcement', 'Announcement', [
    ['Announcement banner story', story('all', 3)],
    ['Announcement banner story · send money', story('send', 2)],
    ['Announcement banner story · bills', story('bills', 3)],
    ['Announcement pop-up', [['Pop-up', 'Lehulum Home.html', 'showAnnouncementModal()', 900]]],
    ['All announcements', [['Announcements', 'Announcement.html'], ['Promotions', '', "setFilter('promo')"], ['Notices', '', "setFilter('notice')"]]],
    ['Announcement detail · airtime', [['Announcements', 'Announcement.html'], ['10% bonus airtime', ONE, "openDetail('airtime-bonus')", 900, { tall: true }], ['Buy airtime', '>Airtime_Buy.html', "location.href='Airtime_Buy.html'"]]],
    ['Announcement detail · notice', [['Announcements', 'Announcement.html'], ['Scheduled maintenance', ONE, "openDetail('sys-maintenance')", 900, { tall: true }]]],
    ['No announcements', [['Empty', 'Announcement Empty.html']]]
  ]);
  /* Pop-up in the Safaricom app that invites people to explore M-PESA; the floating icons stand still for the capture */
  var SAF = 'Safaricom App - Explore M-PESA Popup.html', STILL = "document.querySelectorAll('.orb').forEach(function(o){o.style.animation='none'})";
  A.add('safaricom-app', 'Safaricom App Pop-up', [
    ['Explore M-PESA pop-up', [['Pop-up', SAF, STILL, 900], ['All services', '>All Services.html', "_tap('Explore M-PESA')", 900, { tall: true }]]],
    ['Explore M-PESA pop-up · not now', [['Pop-up', SAF, STILL, 900], ['Closed', '', "_tap('Not Now')", 600]]]
  ]);
  A.add('app-update', 'App Update', [
    ['Automatic update notice', [['Update notice', 'Update Notice PopUp.html', '', 900]]],
    ['Update popup notice', [['Update request', 'Update Request_Optional.html', '', 900]]],
    ['Update info on homepage', [['Update available', 'Update Notice ToolTip.html', '', 900]]]
  ]);
})();
