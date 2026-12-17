(function (root) {
  const KEY = 'repeatTx';
  const clean = n => String(n || '').replace(/[^\d.]/g, '');
  const claim = () => { const last=Number(sessionStorage.getItem('repeatStartedAt')||0); if(Date.now()-last<2500)return false; sessionStorage.setItem('repeatStartedAt',String(Date.now())); return true; };
  // Short note at the bottom of the phone frame (no browser alert)
  const note = m => { const f=document.querySelector('.phone-frame')||document.body, t=document.createElement('div'); t.textContent=m; t.style.cssText='position:absolute;left:50%;bottom:92px;transform:translateX(-50%);z-index:999;background:#1C1C21;color:#FFF;padding:11px 18px;border-radius:12px;font:500 13px Switzer,sans-serif;white-space:nowrap'; f.appendChild(t); setTimeout(()=>t.remove(),2400); };
  const save = tx => sessionStorage.setItem(KEY, JSON.stringify({ ...tx, id: 'repeat-' + Date.now(), createdAt: Date.now() }));
  function bill(tx) {
    if(!claim())return;
    const name = tx.name || tx.billerName || 'Utility';
    const biller = tx.biller || { name, fullName:name, category:tx.category || 'Utility', abbr:name.slice(0,2).toUpperCase(), bg:'#FFF3E0', color:'#F57C00' };
    const amount = clean(tx.amount);
    const data = { biller, account:tx.account || '', ref:tx.ref || '', billAmount:amount || '0', customerName:tx.customer || 'Verified', period:tx.period || '', repeat:true };
    sessionStorage.setItem('selectedBiller', JSON.stringify(biller));
    sessionStorage.setItem('billPaymentData', JSON.stringify(data));
    save({ kind:'bill', ...data, lastAmount:amount, lastRef:tx.ref || '' });
    location.href='Bill Payment_Enter Amount.html';
  }
  function merchant(tx) {
    if(!claim())return;
    const m={name:tx.name || 'Merchant',code:String(tx.code || '').replace(/\D/g,''),amount:clean(tx.amount)};
    sessionStorage.setItem('repeatMerchant',JSON.stringify(m));
    save({kind:'merchant',...m,lastAmount:m.amount,lastRef:tx.ref || ''});
    location.href='Pay Merchant.html?repeat=1';
  }
  function wallet(tx) {
    if(!claim())return;
    const target=tx.target||{};
    const number=String(target.fullNumber||target.phone||'').replace(/\D/g,'').slice(-9);
    if(!number){sessionStorage.removeItem('repeatStartedAt');note('Recipient details are unavailable');return}
    sessionStorage.setItem('sendTarget',JSON.stringify({...target,type:'wallet',fullNumber:number,phone:number}));
    sessionStorage.setItem('repeatAmount',clean(tx.amount));
    save({kind:'wallet',...target,lastAmount:clean(tx.amount),lastRef:tx.ref||''});
    location.href='Transfer to Wallet_Enter Recipient.html?repeat=1';
  }
  function bank(tx) {
    if(!claim())return;
    const target=tx.target||{},account=target.fullAccount||'';
    if(!account){sessionStorage.removeItem('repeatStartedAt');note('Bank details are unavailable');return}
    sessionStorage.setItem('sendTarget',JSON.stringify({...target,type:'bank'}));
    sessionStorage.setItem('repeatAmount',clean(tx.amount));
    save({kind:'bank',...target,lastAmount:clean(tx.amount),lastRef:tx.ref||''});
    location.href='Transfer_Select Bank.html?repeat=1';
  }
  function schedule(tx) {
    if(!claim())return;
    const name=tx.name||tx.biller||tx.merchant||'Payment';
    sessionStorage.setItem('scheduleDraft',JSON.stringify({type:tx.type||'Bill',name,account:tx.account||tx.ref||'',amount:clean(tx.amount),frequency:'Monthly',start:new Date().toISOString().slice(0,10),end:'',reminder:'1'}));
    location.href='Scheduled Payments.html?new=1';
  }
  function receipt() {
    let tx=null;try{tx=JSON.parse(sessionStorage.getItem(KEY)||'null')}catch(e){}
    if(!tx)return;
    const ref='MP'+Date.now().toString().slice(-8)+Math.floor(Math.random()*90+10);
    ['transactionId','receiptNumber'].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=ref});
    try{if(typeof transactionData!=='undefined'){transactionData.transactionId=ref;transactionData.receiptNumber=ref}if(typeof generateQRCode==='function')generateQRCode()}catch(e){}
    tx.newRef=ref;sessionStorage.setItem('lastRepeatedTx',JSON.stringify(tx));sessionStorage.removeItem(KEY);sessionStorage.removeItem('repeatAmount');sessionStorage.removeItem('repeatStartedAt');
  }
  root.RepeatTx={save,bill,merchant,wallet,bank,schedule,receipt,take(){let tx=null;try{tx=JSON.parse(sessionStorage.getItem(KEY)||'null')}catch(e){}sessionStorage.removeItem(KEY);return tx;}};
})(window);
