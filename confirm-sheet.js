/* Confirmation before the PIN: the same sheet as Merchant Payment and Transfer.
   confirmSheet({ title, badge, art, logo, name, sub, rows: [[label, value, isTotal]], go: fn })
   art = avatar/picture HTML, or logo = image path. Styles: styles/confirm-sheet.css */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let box = null, onGo = null;
  function closeConfirm() { if (box) box.classList.remove('show'); }
  function confirmSheet(o) {
    if (!box) {
      box = document.createElement('div'); box.className = 'cf'; box.id = 'confirm';
      box.innerHTML = '<div class="cf-sheet" role="dialog" aria-label="Confirmation"></div>';
      box.addEventListener('click', e => { if (e.target === box || e.target.closest('.no')) closeConfirm(); else if (e.target.closest('.go')) onGo(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') closeConfirm(); });
      document.querySelector('.phone-frame').appendChild(box); box.offsetHeight;
    }
    onGo = o.go;
    box.firstElementChild.innerHTML = `<div class="cf-grip"></div><h2>${esc(o.title || 'Confirmation')}</h2>
      <div class="cf-card"><em>${esc(o.badge)}</em><i class="${o.logo ? 'logo' : ''}">${o.logo ? `<img src="${esc(o.logo)}" alt="">` : o.art || ''}</i><span><b>${esc(o.name)}</b><small>${esc(o.sub)}</small></span></div>
      ${o.rows.map(([k, v, total]) => `<div class="cf-row${total ? ' total' : ''}"><span>${esc(k)}:</span><b>${esc(v)}</b></div>`).join('')}
      <div class="cf-btns"><button type="button" class="no">Cancel</button><button type="button" class="go">Confirm</button></div>`;
    box.classList.add('show');
  }
  window.confirmSheet = confirmSheet; window.closeConfirm = closeConfirm;
})();
