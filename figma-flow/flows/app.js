/* Shared by the services whose flows are walked in the app (walk: true in ../../Flow Export.html).
   A step: [label, page, action, wait ms, { then, tall, freeze }]
     page 'X.html'  opens X, then runs the action
     page '>X.html' runs the action on the screen before, which leads to X
     page ''        stays on the same screen
   Actions: _tap('Button'), _type('#field', 'text'), _keys('1234'), _go() = the PIN button, _hold() = stop the timers. */
var AppFlow = (function () {
  /* every flow starts from a clean, signed-in app; flow.s adds its own state */
  function prepare(own) {
    try {
      localStorage.setItem('tlBank', 'awash');
      sessionStorage.clear();
      var st = Object.assign({ lehulumAuth: '1', 'mpesa.annPopupSeen': '1', faydaLinked: '1' }, own);
      Object.keys(st).forEach(function (k) { if (st[k] != null) sessionStorage.setItem(k, st[k]); });
    } catch (e) {}
  }
  return {
    add: function (id, name, flows) {
      FlowServices.push({ id: id, name: name, file: name.replace(/[^\w]+/g, '-'), walk: true, prepare: prepare,
        flows: flows.map(function (f) { return { title: f[0], steps: f[1], s: f[2] }; }) });
    },
    home: ['Home', 'Lehulum Home.html'],
    pin: function (page, act, label) { return [label || 'Enter PIN', '>' + page, act, 500, { then: '_keys()' }]; },
    receipt: function (page, label) { return [label || 'Receipt', '>' + page, '_go()', 1000, { tall: true }]; }
  };
})();
