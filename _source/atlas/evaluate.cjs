const d=require('./dist/records'),A=require('./dist/engine'),assert=require('node:assert/strict')
const tests=[
['walking to vaccination',32933501],['childhood immunization',32933501],['pentavalent uptake',35468754],['Kilifi vaccination',35468754],
['public and private sector',36407994],['facility inventory',36407994],['insurance network',38637821],['NHIF',38637821],
['public emergency department',41807020],['golden hour',41807020],['road congestion',32161711],['traffic in Nairobi',32161711],
['Kilifi admissions',21346921],['pediatric surveillance',21346921],['wealth and childbirth',31992319],['hospital delivery',31992319],
['cancer treatment',null],['diabetes',null],['malaria in Kenya',null],['private schools',null]]
const cases=tests.map(([q,expected])=>{const actual=A.rank(d,q)[0]?.doc.pmid??null;return {q,expected,actual,pass:actual===expected}})
for(let x of d)for(let k of [x.doi,x.pmid+'','https://doi.org/'+x.doi,'https://pubmed.ncbi.nlm.nih.gov/'+x.pmid+'/'])assert.equal(A.verify(d,k),x)
for(let k of ['','12345678','doi:10.1111/not-a-paper','329335010'])assert.equal(A.verify(d,k),undefined)
assert.equal(A.extract('Participants walked.').length,0)
assert.equal(A.extract(d[1].finding).length,2)
assert.ok(A.brief(d.slice(0,2)).includes('[1, 2]'))
for(const x of d)assert.ok(A.brief(d).includes(x.doi))
const results={method:'Author-written text checks against eight curated records. No independent review.',top1:cases.slice(0,16).filter(x=>x.pass).length,unmatched:cases.slice(16).filter(x=>x.pass).length,cases}
console.log(JSON.stringify(results,null,2))
