// In-memory TwiML interface fixture. No credentials, network or real numbers.
const assert=require('node:assert/strict'),{handler}=require('./pumba-phone.js')
global.Twilio={twiml:{VoiceResponse:class{
 say(s){this.text=s}
 gather(opts){this.opts=opts;return this}
 hangup(){this.done=true}
 dial(opts){this.dialOpts=opts;return this}
 number(n){this.target=n}
}}}
const context={INBOUND_NUMBER:'+12025550101',AGENT_NUMBER:'+12025550102'}
const call=(input={},cfg={})=>{
 let result
 handler({...context,...cfg},{To:context.INBOUND_NUMBER,Direction:'inbound',...input},(err,r)=>{assert.ifError(err);result=r})
 return result
}
const advance=(r,fields,opts)=>call({...Object.fromEntries(new URL(r.opts.action,'https://example.invalid').searchParams),...fields},opts)
const key=(r,Digits,opts)=>advance(r,{Digits},opts)
const say=(r,SpeechResult)=>advance(r,{SpeechResult})
const start=call(),main=key(start,'1'),keys=key(start,'2')
assert.equal(start.opts.input,'dtmf')
assert.ok(advance(start,{}).done)
assert.equal(main.opts.input,'dtmf speech')
assert.equal(keys.opts.input,'dtmf')
for(const [i,name] of [['1','Invoice'],['2','Enterprise'],['3','Observability']]){
 assert.ok(key(keys,i).text.includes(name))
 assert.ok(key(main,i).text.includes(name))
 assert.equal(key(keys,i).opts.input,'dtmf')
}
assert.equal(key(keys,'0').opts.input,'dtmf')
assert.ok(key(main,'9').done)
assert.ok(say(main,'goodbye').done)
assert.ok(advance(advance(main,{}),{}).done)
assert.match(say(main,'retail sales').text,/Retail/)
assert.match(say(say(main,'retail sales'),'tell me more').text,/Retail/)
assert.match(say(main,'tell me more').text,/Which project/)
assert.match(key(say(main,'RAG'),'1').text,/Surveillance/)
assert.match(key(say(main,'RAG'),'2').text,/Enterprise/)
assert.ok(!say(main,'human').target)
assert.match(say(main,'book a meeting').text,/unavailable/)
const enabled={ENABLE_TRANSFER:'yes'}
const offer=key(main,'0',enabled)
assert.equal(offer.opts.input,'dtmf')
assert.equal(key(offer,'1',enabled).target,context.AGENT_NUMBER)
assert.ok(!key(offer,'2',enabled).target)
assert.ok(!advance(offer,{SpeechResult:'one'},enabled).target)
assert.ok(!key(offer,'1').target)
assert.ok(!advance(offer,{Digits:'1',From:context.AGENT_NUMBER},enabled).target)
assert.ok(call({To:''}).done)
assert.ok(call({Direction:'outbound-api'}).done)
assert.ok(call({step:12}).done)
assert.match(call({step:3,mode:'outcome',DialCallStatus:'busy'}).text,/available/)
console.log('Phone menu, consent, context, isolation, timeouts and transfer fixture checks passed')
const catalog=require('./catalog.json')
for(const project of catalog)assert.ok(say(main,project.name).text.includes(project.name),project.name)
console.log('31 exact-title telephone routes passed')
assert.equal(say(main,'Please do not transfer me').opts.input,'dtmf')
assert.match(say(main,'Please do not transfer me').text,/No action/)
