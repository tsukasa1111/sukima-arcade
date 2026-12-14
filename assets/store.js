'use strict';
const cards = [...document.querySelectorAll('#shelf a')];
const tabs = [...document.querySelectorAll('nav button')];
const selectShelf = () => {
 const selected = tabs.find(btn => '#' + btn.dataset.filter === location.hash) || tabs[0];
 tabs.forEach(btn => btn.setAttribute('aria-pressed', String(btn === selected)));
 cards.forEach(card => {card.hidden = selected !== tabs[0] && selected.dataset.filter !== card.dataset.kind;});
};
tabs.forEach((btn,index) => btn.addEventListener('click', () => {
 history.replaceState(null,'',location.pathname + (index ? '#'+btn.dataset.filter : ''));
 selectShelf();
}));
window.addEventListener('hashchange',selectShelf);
selectShelf();
document.querySelector('#random').addEventListener('click', () => {
 const options = cards.filter(card => !card.hidden);
 let pool = options;
 try {
   const prev = sessionStorage.getItem('sukima:last');
   if (pool.length > 1) pool = options.filter(item => item.href !== prev);
 } catch {}
 const target = pool[Math.floor(Math.random()*pool.length)];
 if (target) {
   try { sessionStorage.setItem('sukima:last',target.href); } catch {}
   location.assign(target.href);
 }
});
let timer;
document.querySelector('#share').addEventListener('click',async () => {
 const url = document.querySelector('link[rel="canonical"]').href;
 if (navigator.share) {
   try {await navigator.share({title: document.title, text:'すきま時間に、ひと遊び。すきま百貨店',url}); return;}
   catch (err) {if (err.name === 'AbortError') return;}
 }
 try {
   await navigator.clipboard.writeText(url);
   const info = document.querySelector('#toast');
   info.textContent = 'お店のリンクをコピーしました';
   clearTimeout(timer);
   timer = setTimeout(() => {info.textContent = ''},2800);
 } catch {
   const dialog = document.querySelector('#copy');
   const input = dialog.querySelector('input');
   input.value = url;
   dialog.showModal(); input.select();
 }
});
