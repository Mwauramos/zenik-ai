const records=require('./dist/records'),R=require('./dist/research'),old=require('./evidence/phase1.cjs')
const qs=[
['Which research compared walking and optimistic vaccination scenarios?','Joseph childhood shots','immunising sites for children','one hour on foot to vaccine services'],
['Ogero county vaccine coverage','five-in-one vaccine in Kilifi','immunisations in the Kilifi surveillance system','pentavalent jab'],
['How large was the 2021 facility database?','Moturi sector coverage','comparing public with privately owned healthcare','private providers versus government facilities'],
['which clinics take insurance','Kazungu facilities','availability of contracted services','how much of the population lives near NHIF providers'],
['access to emergency departments nationally','the emergency department within sixty minutes','Surapaneni emergency reach','public ED services in Kenya'],
['What did traffic add to an urban journey?','Nairobi congestion at peak hours','Fraser emergency hospitals','road delays in the capital'],
['Moisi severe disease','Did hospital admissions decline with distance?','children admitted to hospital in Kilifi','severe disease surveillance by vehicle'],
['Malawi Tanzania Nigeria and Kenya','do poor families deliver at hospital','birth and poverty research','Where does wealth affect childbirth?'],
['cancer screening rates','private banking in Nairobi','NHIF monthly subscription price','walking to secondary school','vaccine side effects','nutrition among infants','hospital electricity consumption','latest stock prices','mortality from malaria','HIV treatment outcomes','public transport fares','congestion in Mombasa ports']]
const cases=qs.flatMap((arr,i)=>arr.map(q=>{let expected=records[i]?.pmid??null;let ranked=R.rank(records,q).map(x=>x.doc.pmid);return {q,expected,baseline:old.rank(records,q)[0]?.doc.pmid??null,actual:ranked[0]??null,rank:ranked.includes(expected)?ranked.indexOf(expected)+1:null}}))
let stats={}
for(let key of ['baseline','actual'])stats[key]={first:cases.filter(r=>r.expected&&r[key]===r.expected).length,declined:cases.filter(r=>!r.expected&&!r[key]).length}
stats.top3=cases.filter(r=>r.rank&&r.rank<=3).length
console.log(JSON.stringify({stats,cases},null,2))
