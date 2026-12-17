(() => {
  const $ = selector => document.querySelector(selector);
  const menu = $('#menu');
  function toggleMenu(open) { menu.setAttribute('aria-expanded',String(open)); }
  menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click',e => {if(!menu.contains(e.target)) toggleMenu(false)});
  document.addEventListener('keydown',e => {if(e.key === 'Escape') toggleMenu(false)});
})();
