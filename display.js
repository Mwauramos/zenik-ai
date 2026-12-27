(()=>{
const root=document.documentElement, os=matchMedia('(prefers-color-scheme: dark)'), key='zenik-display';
let mode='system';
try {const saved=localStorage.getItem(key);if(['dark','light'].includes(saved)) mode=saved;} catch {}
function paint(){root.dataset.theme=mode==='system'?(os.matches?'dark':'light'):mode;}
paint();
os.addEventListener('change',paint);
addEventListener('DOMContentLoaded',()=>{
 const select=document.querySelector('#display-mode');
 select.value=mode;
 select.onchange=()=>{mode=select.value;paint();try{localStorage.setItem(key,mode)}catch{}};
 const menu=document.querySelector('#menu-toggle');
 if(menu){
 const links=document.querySelector('#site-links');
 function close(){menu.setAttribute('aria-expanded','false');}
 menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true');
 links.addEventListener('click',close);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){close();menu.focus()}});
 document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!links.contains(e.target))close()});
 document.querySelectorAll('.filter-btn').forEach(btn=>{
 btn.setAttribute('aria-pressed',btn.classList.contains('active'));
 btn.addEventListener('click',()=>document.querySelectorAll('.filter-btn').forEach(b=>b.setAttribute('aria-pressed',b===btn)));
 });
 }
});
})();