(() => {
  const $ = selector => document.querySelector(selector);
  const menu = $('#menu');
  function toggleMenu(open) { menu.setAttribute('aria-expanded',String(open)); }
  menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click',e => {if(!menu.contains(e.target)) toggleMenu(false)});
  document.addEventListener('keydown',e => {if(e.key === 'Escape') toggleMenu(false)});

  const toast = $('.toast'), wechat = $('.wechat');
  let hideToast;
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    const box = document.createElement('textarea');
    box.value = text; box.style.cssText = 'position:fixed;opacity:0';
    document.body.append(box); box.select();
    const ok = document.execCommand('copy'); box.remove();
    return ok ? Promise.resolve() : Promise.reject();
  }
  function notify(message) {
    toast.textContent = message; toast.classList.add('show');
    clearTimeout(hideToast); hideToast = setTimeout(() => toast.classList.remove('show'), 2200);
  }
  document.querySelectorAll('[data-copy]').forEach(button => button.onclick = () => {
    copy(button.dataset.copy)
      .then(() => notify(`已复制${button.dataset.name}：${button.dataset.copy}`))
      .catch(() => notify(`复制没成功，请手动记下：${button.dataset.copy}`));
  });
  // Touch screens have no hover: a tap opens the QR code, a tap elsewhere closes it.
  wechat.addEventListener('click', () => wechat.classList.add('open'));
  document.addEventListener('click', e => {if(!wechat.contains(e.target)) wechat.classList.remove('open')});
  wechat.addEventListener('mouseleave', () => wechat.classList.remove('open'));
})();
