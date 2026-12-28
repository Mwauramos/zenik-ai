// A separate inbound Twilio Function. Deploy only with Protected visibility.
exports.handler=function(context,event,callback){
 const response=new Twilio.twiml.VoiceResponse()
 const finish=text=>{response.say(text);response.hangup();return callback(null,response)}
 const valid=n=>/^\+[1-9][0-9]{7,14}$/.test(n||'')
 const enabled=context.ENABLE_TRANSFER==='yes'&&valid(context.AGENT_NUMBER)&&context.AGENT_NUMBER!==event.To&&context.AGENT_NUMBER!==event.From
 if(!valid(context.INBOUND_NUMBER)||context.INBOUND_NUMBER!==event.To||event.Direction!=='inbound')return finish('This line is unavailable.')
 const n=Number(event.step||0)
 if(!Number.isInteger(n)||n<0||n>=12)return finish('Thank you for calling. Goodbye.')
 if(event.mode==='outcome')return finish(event.DialCallStatus==='completed'?'Thank you. Goodbye.':'No one was available. Please use the portfolio contact page.')
 function prompt(words,mode='main',ids=''){
  const action='/voice?step='+(n+1)+'&mode='+mode+'&ids='+ids
  const opts={action,method:'POST',input:['confirm','consent','keys'].includes(mode)?'dtmf':'dtmf speech',numDigits:1,timeout:5,actionOnEmptyResult:true}
  if(opts.input.includes('speech')){opts.language='en-KE';opts.speechTimeout='2'}
  response.gather(opts).say(words)
  return callback(null,response)
 }
 const d=String(event.Digits||''),q=String(event.SpeechResult||'').toLowerCase().slice(0,400).trim()
 const menu='Press 1 for invoice processing, 2 for document search, 3 for evaluation, 0 for contact, or 9 to end.'
 if(n===0)return prompt('Karibu. This is Poom-bah, an automated assistant. Press 1 to allow speech processing by the voice provider, or 2 for keypad only. Avoid sharing personal details.','consent')
 if(d==='9'||/^(stop|goodbye|hang up|end call)[.!?]*$/.test(q))return finish('Goodbye.')
 if(event.mode==='consent'){
  if(d==='1')return prompt('Say a portfolio project or use the keypad. '+menu)
  if(d==='2')return prompt(menu,'keys')
  return finish('No selection received. Goodbye.')
 }
 if(q&&intentBoundary(q))return prompt('No action taken. '+menu,'keys')
 if(event.mode==='confirm'){
  if(d!=='1'||!enabled)return prompt('No transfer made. '+menu,'keys')
  response.dial({timeout:18,timeLimit:300,action:'/voice?step='+(n+1)+'&mode=outcome',method:'POST'}).number(context.AGENT_NUMBER)
  return callback(null,response)
 }
 if(event.mode==='keys'&&d!=='0'){
  const item={'1':1,'2':0,'3':2}[d]
  if(!d)return finish('Goodbye.')
  return prompt((item===undefined?'Please try again.':docs[item].name+'. '+docs[item].info)+' '+menu,'keys')
 }
 if(!q&&!d)return event.mode==='retry'?finish('No input received. Goodbye.'):prompt('Please try again or use the keypad.','retry')
 if(d==='0'||/^agent[.!?]*$/.test(q)||/\b(human|representative|live agent|speak to an agent|contact|person|transfer|appointment|meeting|booking)\b/.test(q)){
  if(enabled)return prompt('Press 1 to request a transfer to the configured representative, or 2 to return.','confirm')
  return prompt('Telephone transfer is unavailable. Please use Contact Amos on the ZENIK portfolio. Nothing has been booked.',event.mode==='keys'?'keys':'main')
 }
 const options=String(event.ids||'').split('-').filter(x=>/^\d+$/.test(x)&&docs[Number(x)]).slice(0,4).map(Number)
 if(options.length&&event.mode==='options')pending=options.map(i=>docs[i])
 if(options.length===1&&event.mode==='topic')last=docs[options[0]]
 const key={'1':'invoice OCR','2':'enterprise document intelligence','3':'AI evaluation'}
 const query=d?(pending.length?d:key[d]||''):q
 if(!query)return prompt('Please choose 1, 2 or 3. Press 0 for contact.')
 let [text,links,choices,miss]=converse(query)
 if(miss)return prompt('I could not identify that project. Try retail sales, invoice processing or customer churn.')
 if(links&&links['Draft email']||choices&&choices.includes('Contact Amos'))return prompt('I cannot arrange that by phone. Press 0 for contact options.')
 if(pending.length)return prompt('Which project? '+pending.map((p,i)=>'Press '+(i+1)+' for '+p.name).join('. '),'options',pending.map(p=>docs.indexOf(p)).join('-'))
 if(last)return prompt(last.name+'. '+last.info+' Say another project, or press 9 to finish.','topic',String(docs.indexOf(last)))
 return prompt(text)
}
