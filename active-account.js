(function(){
  let account=null;
  try { const active=sessionStorage.getItem('activeAccount'); const list=JSON.parse(sessionStorage.getItem('mpesaAccounts')||'[]'); account=list.find(x=>x.id===active)||list[0]||null; } catch(e) {}
  if(!account)return;
  const hello=document.querySelector('.welcome-app-bar .title span');
  if(hello)hello.textContent='Good Morning, '+account.name.split(' ')[0]+' 👋';
  const avatar=document.querySelector('.welcome-app-bar .avatar span');
  if(avatar)avatar.textContent=account.avatar||account.name.split(' ').map(x=>x[0]).slice(0,2).join('');
  const balance=document.getElementById('mainBalance');
  if(balance){balance.dataset.value=account.balance;balance.textContent=balance.closest('.balance-card')?.classList.contains('balance-visible')?account.balance:'* * * * * *';}
  const name=document.querySelector('.profile-info .name'); if(name)name.textContent=account.name;
  const phone=document.querySelector('.profile-info .phone'); if(phone)phone.textContent='251'+account.phone;
})();