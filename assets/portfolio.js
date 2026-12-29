(()=>{
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
 const cards=all('.project-card'),filters=all('.filters button'),search=$('#find-project');
 let active='0';
 const norm=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const index=cards.map(c=>norm(c.textContent+' '+c.dataset.key));
 const demos=cards.map(c=>!!c.querySelector('.go')&&/^Live (demo|report)/.test(c.querySelector('.go').textContent));
 function render(){
  const q=norm(search.value),words=q.split(' ');
  let count=0;
  cards.forEach((card,i)=>{
   const within=active==='demos'?demos[i]:card.dataset.groups.split(' ').includes(active);
   card.hidden=!(within&&words.every(word=>index[i].includes(word)));
   if(!card.hidden)count++;
  });
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===active)));
  $('#heading').textContent=q?'Search results':active==='demos'?'Interactive demos':active==='0'?'Featured projects':filters[+active].firstChild.textContent.trim();
  $('#total').textContent=count+' of '+cards.length+' projects';
  $('#reset').hidden=active==='0'&&!search.value;
  $('#empty').hidden=count>0;
  $('#view-all').hidden=active!=='0'||!!q;
 }
 function choose(group){active=group;search.value='';render()}
 filters.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.id)));
 search.addEventListener('input',()=>{active=search.value?'1':'0';render()});
 $('#reset').onclick=()=>{choose('0');search.focus({preventScroll:true})};
 $('#view-all').onclick=()=>{choose('1');$('#projects').scrollIntoView();filters[1].focus({preventScroll:true})};
 all('[data-open]').forEach(a=>a.onclick=()=>choose(a.dataset.open));
 $('#menu-toggle').addEventListener('keydown',e=>{if(e.key==='Escape')e.target.setAttribute('aria-expanded','false')});
 render();
})();
