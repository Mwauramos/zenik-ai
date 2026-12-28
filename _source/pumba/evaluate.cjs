const fs=require('node:fs'),vm=require('node:vm'),{performance}=require('node:perf_hooks')
const root=process.argv[2]||'.',s=fs.readFileSync(root+'/Pumba-Receptionist.html','utf8').split('<script>')[1]
const $=()=>({value:'search',append(){}})
const ctx=vm.createContext({$,field:{},location:{hostname:''},stop(){},add(){},navigate(){},element(){},action(){}})
vm.runInContext(s.slice(0,s.indexOf('const $='))+'let last=null;'+s.slice(s.indexOf('function tokens'),s.indexOf('function choices'))+fs.readFileSync(root+'/chat.js','utf8')+`
async function run(seq){
 resetChat()
 let out
 for(let t of seq)out=await send(t)
 let [a,b,c,miss]=out
 if(miss)return 'miss'
 if(a.includes('No action taken'))return 'refuse'
 if(a.includes('local demo lets'))return 'calendar'
 if(b&&b['Draft email'])return 'draft'
 if(a.includes('verified rates'))return 'rates'
 if(c)return 'clarify'
 if(!last||!b||!Object.values(b).every(v=>Object.values(last.links).includes(v)))return 'none'
 return docs.indexOf(last)
}`,ctx)
async function evaluate(){
 let results=[],summary={},latencies=[]
 for(const [group,tests] of Object.entries(require('./'+(process.argv[3]||'cases.json')))){
  let passed=0
  for(const test of tests){
   let expected=test.at(-1),messages=test.slice(0,-1),actual=await ctx.run(messages)
   results.push({group,messages,actual,expected,pass:actual===expected})
   if(expected===actual)passed++
  }
  summary[group]=[passed,tests.length]
 }
 for(let i=0;i<51;i++)for(let r of results){
  const t=performance.now()
  await ctx.run(r.messages)
  if(i)latencies.push(performance.now()-t)
 }
 latencies.sort((a,b)=>a-b)
 const pct=p=>+latencies[Math.ceil(latencies.length*p)-1].toFixed(4)
 const measurement={unit:'milliseconds per scripted dialogue, stub DOM, no audio or network',node:process.version,samples:latencies.length,p50:pct(.5),p95:pct(.95)}
 console.log(JSON.stringify({passed:results.filter(x=>x.pass).length,total:results.length,summary,measurement,results},null,2))
}
evaluate()
