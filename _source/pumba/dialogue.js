let pending=[],recent=[],turn=0
function resetChat(){last=null;pending=[];recent=[];turn++}
function present(d,request=''){
 pending=[];last=d;recent=[d,...recent.filter(x=>x!==d)].slice(0,3)
 const test=/github|repo|code/i.test(request)?/github/i:/demo|live app/i.test(request)?/demo|interactive/i:/case study/i.test(request)?/case study|gallery/i:null
 if(test){
  const found=Object.entries(d.links).filter(([k])=>test.test(k))
  if(found.length)return [d.name+' · '+found[0][0],Object.fromEntries(found)]
  return ['That link isn’t listed for '+d.name+'. Here’s what I have.',d.links]
 }
 return [d.name+'. '+d.info,d.links]
}
function ask(ds){
 last=null;pending=ds.slice(0,4)
 return ['Which project did you mean? Choose a title or say its number.',null,pending.map(d=>d.name)]
}
function compare(a,b){
 pending=[a,b];last=a;recent=[a,b,...recent.filter(x=>x!==a&&x!==b)].slice(0,3)
 return ['1. '+a.name+' — '+a.info+'\n\n2. '+b.name+' — '+b.info,null,[a.name,b.name]]
}
function draft(d){
 const subject='Portfolio enquiry'+(d?' — '+d.name:'')
 const body='Hello Amos,\n\nI’d like to discuss '+(d?d.name:'your work')+'.\n\nMy question is '
 return ['Review the draft in your email app. Nothing has been sent or booked.'+(d?' Topic: '+d.name+'.':''),{'Draft email':'mailto:mwauramos.n@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)}]
}
function lookup(q){
 let prior=last;last=null
 try{
  let [text,links,opts]=route(expandIntent(q))
  return last?[last]:(opts||[]).map(t=>docs.find(d=>d.name===t||d.name.startsWith(t))).filter(Boolean)
 }finally{last=prior}
}
// Channels share these intent boundaries. A refusal never triggers a model call.
function intentBoundary(text){
 const q=text.toLowerCase().replace(/[’]/g,"'")
 if(/\b(?:don'?t|do not|never|no|avoid|stop|without|not|cancel|decline)\b.{0,38}\b(?:contact|email|call|book|booking|schedule|scheduling|reschedule|transfer|send|dial|meeting|appointment|connect|forward|text|message|speak|talk)\b/.test(q))
  return 'refuse'
 // Requests for a transaction or current information are outside the catalogue.
 if(/\b(?:buy|purchase|place an order|order (?:some |new |more )?(?:stock|products|goods)|model (?:airplanes?|planes?|cars?|trains?|kits?)|weather|traffic|opening hours|in stock|live scores|current prices|today.s prices)\b/.test(q)
   || /\b(?:cost|price|rate)s? (?:of|for) (?!your\b|the project\b|a consultation\b|consulting\b|this\b|the demo\b)/.test(q)
   || /\bmy (?:\w+ ){0,2}(?:bill|invoice|balance|order|ticket|prescription|credit card|account)\b/.test(q)
   || /\b(?:current|latest|today.s) .{0,36}\b(?:figures|count|numbers|cases|statistics)\b/.test(q))return 'outside'
 if(/\b(?:job[s]?|vacanc(?:y|ies)|hiring openings|sales tax|tax rate|balance|my account|performance review|prescription|password|my bank|my invoice|my credit score|track my|my order)\b/.test(q))
  return 'outside'
 return ''
}
function expandIntent(s){
 return s.toLowerCase()
 .replace(/\boptical character recognition\b/g,'ocr')
 .replace(/\b(?:medical|clinical|healthcare) (?:named )?entit(?:y|ies)(?: recognition| extraction)?\b/g,'clinical ner')
 .replace(/\bnamed entity recognition\b/g,'ner')
 .replace(/\bdocument (?:retrieval|search|question answering)\b/g,'enterprise document')
 .replace(/\bcustomer retention (?:model(?:ling|ing)?|prediction|risk)\b/g,'customer churn')
 .replace(/\bnew york(?: city)?\b/g,'nyc')
 .replace(/\b(delays|airports|readmissions|defaults|outbreaks)\b/g,m=>m.slice(0,-1))
 .replace(/\b(?:airport|airline) delay\b/g,'flight delay')
 .replace(/\b(?:receipt|invoice|bill) (?:scanning|scanner|reader|processing)\b/g,'invoice ocr')
 .replace(/\b(?:customers?|clients?|subscribers?) (?:leaving|quitting|cancell?ing|attrition)\b/g,'customer churn')
 .replace(/\b(?:photographed|scanned|paper) (?:bills?|receipts?)\b/g,'invoice ocr')
 .replace(/\b(?:churn|attrition) prediction\b/g,'customer churn prediction')
}
function converse(input){
 const boundary=intentBoundary(input)
 if(boundary==='refuse')return ['No action taken.']
 if(boundary==='outside'){last=null;pending=[];return ['I couldn’t match this to a portfolio enquiry. I can help you find a project.',null,null,'outside']}
 let q=input.trim(),l=q.toLowerCase().replace(/[?.!]+$/,'')
 const exact=docs.find(d=>d.name.toLowerCase()===l)
 if(exact)return present(exact)
 if(/^(cancel|never mind|nevermind|forget it|clear topic)$/.test(l)){resetChat();return ['Topic cleared. What would you like to explore?']}
 if(/^(hi|hello|hey|jambo|habari|help)$/.test(l))return ['Karibu! Try “Show me RAG”, pick a project, then ask “Where’s the demo?”']
 if(/^(thanks|thank you)$/.test(l))return ['You’re welcome.']
 if(/\b(don.t|do not|no) (contact|email|call|book|send)\b/.test(l))return ['No action taken.']
 if(/\b(rates?|costs?|pricing|prices?|fees?|availability|hours|how much)\b/.test(l)){
  const matches=lookup(l.replace(/\b(rates?|costs?|pricing|prices?|fees?|availability|hours|how much)\b/g,''))
  if(matches.length===1)present(matches[0])
  return ['I don’t have verified rates or availability. You can ask Amos directly.',null,['Contact Amos']]
 }
 if(/\b(contact|email|human|person|call|hire|meeting|book|appointment|callback|speak to|talk to)\b/.test(l)){
  const topic=l.split(/\b(?:about|regarding|for)\b/).pop()
  if(topic!==l){
   const hits=lookup(topic)
   if(hits.length===1){present(hits[0]);return draft(hits[0])}
   if(hits.length>1)return ask(hits)
   return draft(null)
  }
  return draft(last)
 }
 const ordinal=l.match(/^(?:the |option |number )?(first|second|third|fourth|one|two|three|four|[1-4])(?: one| please)?$/)
 if(ordinal){
  const i=['first','second','third','fourth','one','two','three','four'].indexOf(ordinal[1])
  const d=pending[i<0?Number(ordinal[1])-1:i%4]
  return d?present(d):pending.length?ask(pending):['Please name the project first.']
 }
 if(/^(go back|previous project|the previous one)$/.test(l))return recent.length>1?present(recent[1]):['There isn’t an earlier project in this session.']
 if(/^compare | vs | versus /.test(l)){
  let pair=l.replace(/^compare /,'').split(/ and | with | vs | versus /)
  if(pair.length===2){
   let [a,b]=pair.map(x=>/^(it|this|that)$/.test(x)&&last?[last]:lookup(x))
   if(a.length===1&&b.length===1&&a[0]!==b[0])return compare(a[0],b[0])
  }else if(recent.length>=2&&/^(compare them|compare both|compare the two)$/.test(l))return compare(recent[0],recent[1])
  return ['Please name two projects, for example “Compare retail sales and invoice OCR”.']
 }
 if(/^(tell me more|explain it|more|what does it do|how does it work|summari[sz]e it|what were the results|show results)$/.test(l))return last?present(last):pending.length?ask(pending):['Which project should I explain?']
 let clean=expandIntent(l).replace(/\b(can|could|i|see|you|please|send|show|give|me|the|a|an|its|it|that|this|one|open|find|where|is|for|s|to|of|link|live|app|demo|github|repo|source|code|case study|project|about|tell|more)\b/g,' ').replace(/[^a-z0-9]+/g,' ').trim()
 if(!clean&&/demo|link|code|github|repo|case study|live app/.test(l))return last?present(last,l):pending.length?ask(pending):['Which project do you want a link for?']
 if(pending.length&&clean){
  let options=pending.filter(d=>tokens(clean).every(t=>tokens(d.name).includes(t)))
  if(options.length===1)return present(options[0],l)
 }
 let hits=lookup(clean||l)
 if(hits.length===1)return present(hits[0],l)
 if(hits.length>1)return ask(hits)
 return ['I couldn’t match that confidently. Try a project title or choose Contact Amos.',null,['Contact Amos'],true]
}
function modelReply(ids){
 if(!Array.isArray(ids)||!ids.length||ids.length>3||new Set(ids).size!==ids.length||!ids.every(i=>Number.isInteger(i)&&docs[i]))return null
 return ids.length===1?present(docs[ids[0]]):ask(ids.map(i=>docs[i]))
}
