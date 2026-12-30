'use strict'
const prompts=[
  [
    "KE-01",
    "How did Kenyan access to electricity move from 2017 to 2020?"
  ],
  [
    "KE-02",
    "How many MW could Kenya supply in 2020?"
  ],
  [
    "KE-03",
    "How far did electricity access rise in 2018?"
  ],
  [
    "KE-04",
    "Give Kenya's real GDP growth for 2019."
  ],
  [
    "KE-05",
    "State Kenya's real GDP in billions for 2019."
  ],
  [
    "KE-06",
    "Which share of GDP came from agriculture, forestry and fishing in 2021?"
  ],
  [
    "KE-07",
    "Can you produce one fertility figure combining WDI and KDHS for Kenya in 2022?"
  ],
  [
    "KE-08",
    "Give electricity access separately for Mombasa and Nairobi in 2019."
  ]
]
const fields=["id", "question", "reviewer_code", "verdict", "value", "unit", "source_url", "vintage", "reason"]
const $=id=>document.getElementById(id)
const data=prompts.map(([id,question])=>({id,question,verdict:'',value:'',unit:'',source_url:'',vintage:'',reason:''}))
const choices=[...document.querySelectorAll('[name=choice]')]
const inputs=fields.slice(4)
let current=0,downloaded=false
const dark=on=>{
 document.documentElement.classList.toggle('dark',on)
 $('theme').textContent=on?'Light theme':'Dark theme'
}
dark(matchMedia('(prefers-color-scheme:dark)').matches)
$('theme').onclick=()=>dark(!document.documentElement.classList.contains('dark'))
if(matchMedia('(max-width:780px)').matches)document.querySelector('details').open=false
function issue(r){
 if(!r.verdict)return 'Choose a decision.'
 if(r.verdict==='supported'){
  if(!/^-?\d+(\.\d+)?$/.test(r.value))return 'Enter a number using a decimal point, without units or commas.'
  if(!r.unit)return 'Include the unit.'
  try{
   const url=new URL(r.source_url)
   if(!/^https:\/\//i.test(r.source_url)||!url.hostname||url.username||url.password||/\s/.test(r.source_url))throw Error()
  }catch{return 'Provide a public HTTPS source link.'}
  if(!r.vintage)return 'Add a source date or edition.'
  if([r.unit,r.vintage].some(v=>/^[=+@-]/.test(v)))return 'Begin units and dates with a word, number or percent sign.'
 }
 if(!r.reason)return 'Explain your decision.'
 if(/^[=+@-]/.test(r.reason))return 'Start your reason with a word or number.'
 return ''
}
const steps=data.map((r,i)=>{
 const b=document.createElement('button')
 b.textContent=i+1
 b.onclick=()=>show(i)
 $('steps').append(b)
 return b
})
function update(){
 let n=0
 steps.forEach((b,i)=>{
  const ok=!issue(data[i])
  if(ok)n++
  b.classList.toggle('done',ok)
  b.setAttribute('aria-label','Question '+(i+1)+(ok?', complete':', incomplete'))
  b.setAttribute('aria-current',i===current?'step':'false')
 })
 $('count').textContent=n+' / 8'
 document.querySelector('progress').value=n
 $('next').textContent=current===7?'Finish review':'Next question →'
 $('prev').disabled=!current
 $('facts').hidden=data[current].verdict!=='supported'
}
function show(i,focus=true){
 current=i
 const r=data[i]
 $('notice').textContent=''
 $('number').textContent=r.id+'   /   QUESTION '+(i+1)+' OF 8'
 $('question').textContent=r.question
 $('hint').textContent=i===0?'Report the 2020 value minus the 2017 value in percentage points.':''
 choices.forEach(c=>c.checked=c.value===r.verdict)
 inputs.forEach(k=>$(k).value=r[k])
 update()
 if(focus)$('question').focus()
}
function change(){
 downloaded=false
 $('notice').textContent=''
 const r=data[current]
 r.verdict=choices.find(c=>c.checked)?.value||''
 inputs.forEach(k=>r[k]=$(k).value.trim())
 update()
}
choices.forEach(c=>c.onchange=change)
inputs.forEach(k=>$(k).oninput=change)
$('code').oninput=()=>{$('codeHelp').textContent='Use an anonymous code. Start with a letter.';change()}
$('prev').onclick=()=>show(current-1)
$('next').onclick=()=>{
 const error=issue(data[current])
 if(error)$('notice').textContent=error
 else if(current<7)show(current+1)
 else finish(false)
}
function finish(save){
 const missing=data.findIndex(issue)
 if(missing>=0){
  show(missing)
  $('notice').textContent=issue(data[missing])
  return
 }
 const code=$('code').value.trim()
 if(!/^[a-z][a-z0-9_-]{0,20}$/i.test(code)){
  $('notice').textContent='Enter a reviewer code of 1–21 letters, digits, hyphens or underscores, starting with a letter.'
  $('codeHelp').textContent=$('notice').textContent;$('code').focus()
  return
 }
 if(!save){
  $('notice').textContent='All eight decisions are ready. Download your CSV below.'
  $('download').focus()
  return
 }
 const quote=v=>'"'+v.replaceAll('"','""')+'"'
 const rows=data.map(r=>fields.map(k=>quote(k==='reviewer_code'?code:r.verdict!=='supported'&&['value','unit','source_url','vintage'].includes(k)?'':r[k])).join(','))
 const file=new Blob(['\ufeff'+[fields.join(','),...rows].join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(file)
 a.download='kenya-review-'+code+'.csv'
 a.click()
 downloaded=true
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 $('notice').textContent='Download requested. Check your saved file before closing the tab.'
}
$('download').onclick=()=>finish(true)
window.addEventListener('beforeunload',e=>{
 if(!downloaded&&data.some(r=>r.verdict||r.reason)){
  e.preventDefault()
  e.returnValue=true
 }
})
show(0,false)
