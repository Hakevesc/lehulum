/* Home follows the account picked in Switch account (switch-account.js on the
   Account tab): greeting, initials and main balance. The main account keeps the page as designed. */
(function () {
  let account = null;
  try { const active = sessionStorage.getItem('activeAccount'); const list = JSON.parse(sessionStorage.getItem('mpesaAccounts') || '[]'); account = list.find(x => x.id === active) || null; } catch (e) {}
  if (!account || account.id === 'main') return;
  const first = account.name.split(' ')[0], ini = account.name.split(' ').map(x => x[0]).slice(0, 2).join('');
  function apply() {
    const hello = document.querySelector('.welcome-app-bar .title span');
    if (hello) { const t = hello.textContent.replace(/,\s*[^\s👋]+/, ', ' + first); if (t !== hello.textContent) hello.textContent = t; }
    const avatar = document.querySelector('.welcome-app-bar .avatar span'); if (avatar && avatar.textContent !== ini) avatar.textContent = ini;
    const balance = document.getElementById('mainBalance');
    if (balance && balance.dataset.value !== account.balance) { const shown = balance.textContent.trim() === balance.dataset.value; balance.dataset.value = account.balance; if (shown) balance.textContent = account.balance; }
  }
  apply();
  // Home draws parts of its header after load; keep it on the active account
  new MutationObserver(apply).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
