const hosted=location.hostname==='127.0.0.1'&&location.protocol==='http:'
const hour=3600000, eat=3*hour
const dayKey=t=>new Date(t+eat).toISOString().slice(0,10)
const clock=t=>new Date(t+eat).toISOString().slice(11,16)
const dayName=t=>new Date(t+eat).toLocaleDateString('en-GB',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'})
const when=t=>dayName(t)+' · '+clock(t)+'–'+clock(t+hour/2)+' EAT'
const topicName=i=>i===-1?'General enquiry':docs[i].name
let preview=[],seq=0
function localCalendar(data,now=Date.now()){
 const first=Date.parse(dayKey(now)+'T00:00:00+03:00')
 let free=[]
 for(let d=0;d<14;d++){
  const start=first+24*d*hour
  if([0,6].includes(new Date(start+eat).getUTCDay()))continue
  for(const h of [9,10,11,14,15,16]){
   let t=start+h*hour
   if(t>=now+hour&&!preview.some(r=>r.slot===t&&['pending','confirmed'].includes(r.state)))free.push(t)
  }
 }
 preview.forEach(r=>{if(r.state==='pending'&&r.slot<=now)r.state='expired'})
 if(data.op==='request'){
  if(!free.includes(data.slot)||!Number.isInteger(data.topic)||data.topic< -1||data.topic>=docs.length)throw Error('Refresh and choose an available slot.')
  preview.push({id:'preview-'+(++seq),slot:data.slot,topic:data.topic,state:'pending'})
 }else if(data.op!=='list'){
  const r=preview.find(x=>x.id===data.id)
  if(!r||r.slot<=now||!(r.state==='pending'||r.state==='confirmed'&&data.op==='cancel')||!['confirm','cancel','decline'].includes(data.op))throw Error('Invalid appointment change.')
  r.state={confirm:'confirmed',cancel:'cancelled',decline:'declined'}[data.op]
 }
 if(data.op!=='list')return localCalendar({op:'list'},now)
 return {rows:preview.slice().sort((a,b)=>a.slot-b.slot),available:free,now}
}
function ics(r){
 if(r.state!=='confirmed')throw Error('Only confirmed appointments can be exported.')
 const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Pumba//Local demo//EN','BEGIN:VEVENT','UID:'+r.id+'@pumba.local','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(r.slot),'DTEND:'+stamp(r.slot+hour/2),'SUMMARY:Pumba demo - portfolio discussion','DESCRIPTION:Local demo only. No invitation was sent.','STATUS:CONFIRMED','END:VEVENT','END:VCALENDAR',''].join('\r\n')
}
let view='chat',day='',slot=0,busy=false,state={rows:[],available:[],now:0}
const counts={messages:0,clarifications:0,misses:0,handoffs:0}
function track(answer){
 counts.messages++
 if(answer[3])counts.misses++
 else if(answer[1]&&answer[1]['Draft email'])counts.handoffs++
 else if(answer[0].startsWith('Which project did you mean'))counts.clarifications++
}
function element(target,tag,label,cls=''){
 const el=document.createElement(tag);el.textContent=label;el.className=cls;target.append(el);return el
}
function action(target,label,fn,active){
 const el=element(target,'button',label);el.onclick=fn;el.disabled=busy
 if(active!==undefined)el.setAttribute('aria-pressed',String(active))
 return el
}
function render(){
 const days=$('#dayList'),times=$('#timeList'),records=$('#records'),cards=$('#cards')
 for(const el of [days,times,records,cards])el.textContent=''
 const seen=new Set()
 if(!state.available.some(t=>dayKey(t)===day))day=state.available.length?dayKey(state.available[0]):''
 for(const t of state.available){
  const k=dayKey(t)
  if(!seen.has(k))action(days,dayName(t),()=>{day=k;slot=0;render()},day===k)
  seen.add(k)
  if(day===k)action(times,clock(t),()=>{slot=t;render()},slot===t)
 }
 if(!seen.size&&!busy)days.textContent='No open slots in this window.'
 $('#review').textContent=slot?when(slot)+' · '+topicName(+$('#subject').value):'Select a time to review your request.'
 $('#request').disabled=busy||!slot
 $('#reload').disabled=busy
 $('#counts').textContent='This session · '+counts.messages+' messages · '+counts.clarifications+' clarification prompts · '+counts.misses+' unmatched · '+counts.handoffs+' draft offers'
 for(const [label,n] of [['Pending',state.rows.filter(r=>r.state==='pending').length],['Upcoming',state.rows.filter(r=>r.state==='confirmed'&&r.slot>state.now).length],['Cancelled',state.rows.filter(r=>r.state==='cancelled').length],['Open slots',state.available.length]]){
  const tile=element(cards,'div','','metric');element(tile,'small',label);element(tile,'b',n)
 }
 for(const r of state.rows){
  if(view==='manage'&&$('#filter').value&&$('#filter').value!==r.state)continue
  let row=element(records,'div','','record row'),title=element(row,'div','')
  element(title,'b',when(r.slot));element(title,'small',topicName(r.topic)+' · '+r.state+' · '+r.id)
  const change=(op,label)=>action(row,label,()=>{if(confirm(label+' · '+when(r.slot)+'? This changes only the local demo.'))syncCalendar({op,id:r.id})})
  if(view==='manage'&&r.state==='pending'){change('confirm','Confirm');change('decline','Decline')}
  if(r.state==='confirmed'&&r.slot>state.now)action(row,'Save .ics',()=>{
   const a=document.createElement('a');a.download='Pumba-'+r.id+'.ics';a.href=URL.createObjectURL(new Blob([ics(r)],{type:'text/calendar'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  })
  if((view==='book'&&r.state==='pending'||r.state==='confirmed')&&r.slot>state.now)change('cancel','Cancel')
 }
 if(!records.children.length)records.textContent='No appointments to show.'
}
async function syncCalendar(data={op:'list'}){
 if(busy)return
 busy=true;slot=0;render();$('#notice').textContent='Checking calendar…'
 try{
  if(hosted){
   const res=await fetch('/calendar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
   if(!res.ok)throw Error(res.status===409?(await res.json()).error:'Calendar unavailable. Run the included launcher.')
   state=await res.json()
  }else state=localCalendar(data)
  $('#notice').textContent={list:'',request:'Request held locally. Open Admin to review it.',confirm:'Confirmed locally. Save the calendar file below.',decline:'Declined. The slot has been released.',cancel:'Cancelled locally. Remove any imported event separately.'}[data.op]
 }catch(e){state={rows:[],available:[],now:0};$('#notice').textContent=e.message+' Use Refresh to retry.'}
 finally{busy=false;render()}
}
function navigate(next){
 if(typeof endCall==="function")endCall()
 stop();turn++;$('#status').textContent='Microphone off';view=next
 for(const btn of document.querySelectorAll('#tabs button'))btn.setAttribute('aria-pressed',String(btn.dataset.view===view))
 $('main').hidden=$('#lab').hidden=view!=='chat'
 $('#agenda').hidden=view==='chat';$('#dashboard').hidden=view!=='manage';$('#planner').hidden=view!=='book'
 $('#caption').textContent=view==='manage'?'Admin overview':'Appointments'
 $('#listLabel').textContent=view==='manage'?'Appointment history':'Local requests'
 if(view==='book')$('#subject').value=String(docs.indexOf(last))
 if(view!=='chat'){render();syncCalendar()}
}
for(const b of document.querySelectorAll('#tabs button'))b.onclick=()=>navigate(b.dataset.view)
docs.forEach((d,i)=>element($('#subject'),'option',d.name).value=String(i))
$('#subject').onchange=$('#filter').onchange=render
$('#reload').onclick=()=>syncCalendar()
$('#request').onclick=()=>syncCalendar({op:'request',slot,topic:Number($('#subject').value)})
$('#mode').textContent=(hosted?'Local SQLite calendar · Records persist on this computer.':'Temporary preview · Refreshing the page clears these requests.')+' Example schedule only. Both views are for one operator. No invitations are sent.'
$('#reset').addEventListener('click',()=>{
 for(const k in counts)counts[k]=0
 $('#filter').value='';day='';slot=0
 navigate('chat')
})
