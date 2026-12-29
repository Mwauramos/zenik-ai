const test=require('node:test'),assert=require('node:assert/strict'),R=require('./dist/research'),A=require('./dist/engine'),d=require('./dist/records')
const {execFileSync}=require('node:child_process')
const run=f=>JSON.parse(execFileSync(process.execPath,[f],{env:{...process.env,ATLAS_REPLAY:'legacy'}}))
test('original regression cases and all identifier formats',()=>assert.deepEqual(run('evaluate.cjs'),require('./results.json')))
test('44-query replay',()=>assert.deepEqual(run('challenge.cjs'),require('./evidence/challenge.json')))
test('online records skip duplicates and withdrawn items',()=>{
 const r=d[1],row={title:r.title,doi:r.doi,pubYear:r.year,pmid:r.pmid}
 const rows=R.parse({resultList:{result:[row,row,{...row,isRetracted:'Y',pmid:123456}]}},'med')
 assert.equal(rows.length,1);assert.deepEqual(R.audit(r,rows),[])
 for(const k of ['title','doi','year'])assert.deepEqual(R.audit({...r,[k]:'incorrect'},rows),[k])
 assert.deepEqual(R.audit(d[0],rows),['missing PMID'])
})
test('OpenAlex position ordering',()=>{
 const mock={id:'https://openalex.org/W1234',title:'Reader test',abstract_inverted_index:{sentence:[1],First:[0]}}
 assert.equal(R.parse({results:[mock]},'oa')[0].abstract,'First sentence')
})
test('numeric mismatch and exact excerpt',()=>{
 for(const r of d){assert.match(R.check(r.finding,r.finding),/Exact/);assert.match(R.check('999999%',r.finding),/absent/)}
 assert.match(R.check('77%',d[1].finding),/absent/)
})
test('no invented synthesis or duplicate references',()=>{
 assert.equal(A.brief([]),'')
 for(const x of d)assert.equal(A.brief(d).split(x.doi).length,2)
})
test('extract numeric findings without reference URLs',()=>{
 assert.deepEqual(A.extract('Health facilities. https://pubmed.ncbi.nlm.nih.gov/35468754/'),[])
 assert.equal(A.extract(d[1].finding).length,2)
})
test('bound provider endpoints',()=>{for(const p of ['oa','med'])assert.equal(new URL(R.endpoint('Query &pageSize=900',p)).searchParams.get('pageSize'),p==='oa'?null:'12')})
test('spreadsheet-active text and quote escaping',()=>assert.equal(R.csv([['=4+2','"']]),'"\'=4+2",""""'))
test('classification is local and can abstain',()=>{assert.equal(R.classify(d,'congestion in Nairobi'),'Emergency care');assert.equal(R.classify(d,'unrelated'), '')})
test('current search replays all prior targets and abstentions',()=>{
 for(const f of ['challenge.cjs','evaluate.cjs']){
  const result=JSON.parse(execFileSync(process.execPath,[f]))
  for(const row of result.cases)assert.equal(row.actual,row.expected,row.q)
  if(f==='challenge.cjs')assert.deepEqual(result,require('./evidence/replay.json'))
 }
})
test('empty browse, generic, unrelated and abbreviated queries',()=>{
 assert.equal(R.rank(d,'').length,d.length)
 for(const q of ['the and how','Nairobi hotel prices','Kenya football','shipping congestion','Nairobi mortgage'])assert.deepEqual(R.rank(d,q),[])
 assert.equal(R.rank(d,'EDs in Kenya')[0]?.doc.pmid,41807020)
})
