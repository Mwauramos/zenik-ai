'use strict';
const $=id=>document.getElementById(id), out=$('result'), controls=$('controls');
const num=x=>x==null?'Unavailable':x.toLocaleString('en-US',{maximumFractionDigits:2});
const stats=items=>'<div class="stats">'+items.map(([a,b])=>'<div>'+a+'<strong>'+b+'</strong></div>').join('')+'</div>';
const select=(id,label,items,value)=>'<label>'+label+' <select id="'+id+'">'+items.map(k=>'<option '+(k===value?'selected':'')+'>'+k+'</option>').join('')+'</select></label>';
const key=(a,b)=>'<div class="legend"><span><i class="dot"></i>'+a+'</span><span><i class="dot orange"></i>'+b+'</span></div>';
const panel=(a,b)=>'<div class="grid"><section>'+a+'</section><section>'+b+'</section></div>';
function line(series,labels,max,focus,fmt=String){
 const x=i=>65+510*i/Math.max(1,labels.length-1), y=v=>238-207*v/max;
 let svg='<svg viewBox="0 0 620 287" aria-hidden="true">';
 for(const v of [0,max/2,max]) svg+='<path class="guide" d="M65 '+y(v)+'h510"/><text text-anchor="end" x="58" y="'+(y(v)+5)+'">'+fmt(v)+'</text>';
 for(const i of new Set([0,Math.floor(labels.length/2),labels.length-1]))svg+='<text x="'+x(i)+'" y="272" text-anchor="middle">'+labels[i]+'</text>';
 if(focus!=null)svg+='<path stroke="currentColor" opacity=".5" stroke-dasharray="4 5" d="M'+x(focus)+' 25V238"/>';
 series.forEach((a,j)=>{
  const color=j?'var(--accent)':'var(--tone)';
  let path='',move=true;
  a.forEach((v,i)=>{if(v==null){move=true;return}path+=(move?'M':'L')+x(i)+' '+y(v)+' ';move=false});
  svg+='<path fill="none" stroke="'+color+'" stroke-width="4" stroke-linejoin="round" d="'+path+'"/>';
  const i=focus??a.length-1;
  if(a[i]!=null)svg+='<circle r="7" fill="'+color+'" stroke="var(--card)" stroke-width="2" cx="'+x(i)+'" cy="'+y(a[i])+'"/>';
 });
 return '<div class="chart">'+svg+'</svg></div>';
}
function replay(d){
 controls.innerHTML='<button class="primary" id="play">Play reports</button><button id="next">Next report</button><button id="reset">Restart</button>'+select('speed','Reports per second',[1,2,5],2)+'<input aria-label="Report number" type="range" min="1" max="'+d.length+'" value="235" id="pos">';
 let timer=null;
 const pos=$('pos');
 function stop(){clearInterval(timer);timer=null;$('play').textContent='Play reports'}
 function draw(){
  const i=Number(pos.value)-1,r=d[i],a=d.slice(0,i+1);
  if(i===d.length-1)stop();
  $('next').disabled=i===d.length-1;
  out.innerHTML=stats([['Cumulative doses',num(r.doses)],['Since previous report',num(r.change)],['Days since report',r.days??'—']])+
    panel('<h2>Doses reported · millions</h2>'+line([d.map((p,k)=>k<=i?p.doses/1e6:null)],d.map(p=>p.date.slice(2,7)),24,i)+'<small>Labels show YY-MM. Points are evenly spaced by report, not elapsed time.</small>',
    '<p class="eyebrow">Report '+(i+1)+' of '+d.length+'</p><h2>'+r.date+'</h2><p>People with at least one dose</p><strong class="number">'+num(r.people)+'</strong><div class="flag">'+(i===0?'First observation. No interval is available.':r.days===1?'One day between reports.':'This change covers '+r.days+' days. It is not a daily count.')+'</div>')+
    '<section><h2>Recent reports</h2><div class="scroller"><table><tr><th>Date</th><th>Doses</th><th>Change</th><th>Days</th></tr>'+a.slice(-5).reverse().map(t=>'<tr><td>'+t.date+'</td><td>'+num(t.doses)+'</td><td>'+num(t.change)+'</td><td>'+(t.days??'—')+'</td></tr>').join('')+'</table></div></section>'
 }
 const advance=()=>{pos.value=+pos.value+1;draw()};
 function start(){if(+pos.value===d.length){pos.value=1;draw()}timer=setInterval(advance,1000/+$('speed').value);$('play').textContent='Pause'}
 $('play').onclick=()=>timer?stop():start();$('speed').onchange=()=>{if(timer){stop();start()}};
 $('next').onclick=()=>{stop();advance()};$('reset').onclick=()=>{stop();pos.value=1;draw()};pos.oninput=()=>{stop();draw()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});draw()
}
async function spatial(d){
 const geo=await fetch('map.json').then(r=>r.json());
 controls.innerHTML=select('group','Survey group',Object.keys(d),'Women')+select('county','County',Object.keys(d.Women.Border.areas),'Mombasa')+select('mode','Adjacency',['Border','Border or point'],'Border');
 const paths=geo.features.map(({properties,geometry:g})=>{
  const poly=g.type==='Polygon'?[g.coordinates]:g.coordinates;
  const path=poly.flatMap(p=>p.map(r=>'M'+r.map(([x,y])=>((x-33.5)*40).toFixed(1)+' '+((5.7-y)*40).toFixed(1)).join('L')+'Z')).join('');
  return [properties.COUNTY,path];
 });
 function draw(){
  const m=d[$('group').value][$('mode').value],c=$('county').value,a=m.areas[c];
  const colors=['#d5efdf','#92d4bb','#4db696','#207b6d','#0b4845'];
  const svg=paths.slice().sort(([u],[v])=>(u===c)-(v===c)).map(([name,path])=>{
   const val=m.areas[name].rate;
   return '<path data-name="'+name+'" d="'+path+'" fill-rule="evenodd" fill="'+colors[Math.min(4,Math.floor(val/4))]+'" '+(name===c?'style="stroke:#f58828;stroke-width:4"':'')+'><title>'+name+' · '+val+'%</title></path>'
  }).join('');
  out.innerHTML=stats([[c,a.rate+'%'],['Neighbour mean',num(a.avg)+'%'],['Global Moran’s I',m.I.toFixed(3)]])+
  panel('<h2>Reported high blood pressure</h2><svg class="map" viewBox="0 0 350 410" role="img" aria-label="County map. Choose a county from the menu for details.">'+svg+'</svg><div class="legend">'+colors.map((x,i)=>'<span><i class="dot" style="background:'+x+'"></i>'+i*4+(i===4?'%+':'–&lt;'+(i+1)*4+'%')+'</span>').join('')+'</div>',
  '<h2>'+c+'</h2><p id="neighbors">'+a.neighbors.length+' neighbours · '+a.neighbors.join(', ')+'</p><div class="flag">The selected county is '+Math.abs(a.rate-a.avg).toFixed(2)+' percentage points '+(a.rate>=a.avg?'above':'below')+' its neighbour mean.</div><h3 style="margin-top:24px">Across all counties</h3><p>One-sided permutation p = '+m.p.toFixed(4)+' for positive spatial association. This test refers to the whole map, not the selected county.</p><small>Orange outlines the selection. The national statistic treats counties equally, regardless of population.</small>');
  out.querySelectorAll('[data-name]').forEach(node=>node.onclick=()=>{$('county').value=node.dataset.name;draw()})
 }
 controls.onchange=draw;draw()
}
function malaria(d){
 const rows=d.records.filter(r=>r.prior!=null);
 controls.innerHTML=select('year','Inspect a prediction',rows.map(r=>r.year),2020)+select('model','Compare with estimates',['Previous year','Log-linear trend'],'Previous year');
 function draw(){
  const i=rows.findIndex(r=>r.year===+$('year').value),r=rows[i],k=$('model').selectedIndex?'trend':'prior';
  out.innerHTML=stats([['Previous year · MAE',d.prior.toFixed(2)],['Trend · MAE',d.trend.toFixed(2)],['Years evaluated',rows.length]])+
  panel('<h2>Cases per 1,000 people at risk</h2>'+key('Published estimate',$('model').value)+line([rows.map(t=>t.rate),rows.map(t=>t[k])],rows.map(t=>t.year),120,i)+'<small>Each prediction uses data through the preceding year only. Both error summaries are mean absolute errors.</small>',
    '<h2>'+r.year+' backtest</h2><p>Training period · 2000–'+(r.year-1)+'</p><div class="row">Published estimate <b>'+r.rate.toFixed(2)+'</b></div><div class="row">Prediction <b>'+r[k].toFixed(2)+'</b></div><div class="flag">Absolute error<br><b class="number">'+Math.abs(r[k]-r.rate).toFixed(2)+'</b> per 1,000</div><p style="margin-top:20px">Across all ten years, carrying the previous value forward had lower average error than fitting a single trend.</p>')
 }
 controls.onchange=draw;draw()
}
function trends(d){
 controls.innerHTML=select('year','Inspect year',d.map(r=>r.year),2023);
 function draw(){
  const i=$('year').selectedIndex,r=d[i],years=d.map(p=>p.year);
  out.innerHTML='<div class="pair">'+['tb','anaemia'].map((k,j)=>{
   const item=r[k],change=item===null||!i?null:item-d[i-1][k];
   return '<section><h2>'+(j?'Anaemia prevalence':'Tuberculosis incidence')+'</h2><p>'+(j?'Women aged 15–49 · percent':'Population · cases per 100,000')+'</p><div class="row"><b>'+r.year+'</b><strong class="number">'+(item===null?'Unavailable':num(item)+(j?'%':''))+'</strong></div>'+line([d.map(t=>t[k])],years,j?50:700,i,v=>v+(j?'%':''))+'<div class="flag">'+(item===null?'No estimate in this release. The line ends in 2023.':!i?'First year in this series.':(change>0?'+':'')+change.toFixed(j?1:0)+(j?' percentage points':' cases per 100,000')+' since '+(r.year-1))+'</div></section>'
  }).join('')+'</div><p>Read the scales separately. The two indicators use different denominators and cannot be added or subtracted.</p>'
 }
 controls.onchange=draw;draw()
}
function studies(d){
 const notes=['The ten participants living with HIV were followed over time. Repeat visits do not create a second group of people.','The authors report two groups of 37 people. Multiple specimen types do not increase the number of participants.','Two groups of 15 participants living with HIV are combined for this display. The comparison group had 15 participants.','The abstract describes 79 specimens across several sites from 17 people. These are study-wide counts, not confirmed counts for an oral-only analysis.'];
 controls.innerHTML=select('study','Publication',d.map(r=>r.study),d[3].study)+select('units','Display',['Participants','Group shares'],'Participants');
 function draw(){
  const i=$('study').selectedIndex,r=d[i],share=$('units').selectedIndex===1;
  out.innerHTML=stats([['Study participants',r.total],['Living with HIV',r.hiv],['Comparison group',r.comparison]])+
  panel('<h2>Group sizes by publication</h2>'+key('Living with HIV','Comparison group')+d.map(p=>{const size=share?p.total:74,show=n=>share?(n*100/size).toFixed(1)+'%':n;return '<div class="study"><div class="row"><b>'+p.study+'</b><span>'+show(p.hiv)+' / '+show(p.comparison)+'</span></div><div class="stack"><span style="background:var(--tone);width:'+p.hiv*100/size+'%"></span><span style="background:var(--accent);width:'+p.comparison*100/size+'%"></span></div></div>'}).join('')+'<small style="margin-top:18px">'+(share?'Each row adds to 100% before rounding.':'Each full track represents 74 participants.')+'</small>',
    '<h2>'+r.study+'</h2><p>'+r.scope+'</p><div class="note">'+notes[i]+'</div><a href="https://pubmed.ncbi.nlm.nih.gov/'+r.pmid+'/">Read the abstract ↗</a>')
 }
 controls.onchange=draw;draw()
}
fetch('results.json').then(r=>r.json()).then(d=>[replay,spatial,malaria,trends,studies][+document.body.dataset.study](d)).catch(()=>{out.textContent='Unable to load the study. Use the GitHub link for the original results.'});
