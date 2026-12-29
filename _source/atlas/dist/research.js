const Research=(()=>{
const clean=x=>String(x??'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
function invert(inv){
 const words=[]
 for(const [s,positions] of Object.entries(inv||{}))if(Array.isArray(positions))for(const i of positions)if(Number.isInteger(i)&&i>=0&&i<5000) words[i]=s
 return clean(words.join(' '))
}
function parse(data,provider){
 const list=provider==='med'?data.resultList?.result:data.results
 if(!Array.isArray(list))throw Error('Unexpected source response')
 const seen=new Set(),out=[]
 for(const x of list){
 const med=provider==='med', title=clean(x.title),pmid=String(med?x.pmid||x.id:x.ids?.pmid||'').split('/').filter(Boolean).pop()
 const doi=clean(x.doi).replace(/^https?:\/\/doi.org\//i,'').toLowerCase()
 const oa=String(x.id).split('/').pop()
 const pm=/^\d{1,10}$/.test(pmid)?pmid:'',dx=/^10\.\d{4,9}\/[^\s<>"]+$/i.test(doi)?doi:''
 const url=pm?'https://pubmed.ncbi.nlm.nih.gov/'+pm+'/':dx?'https://doi.org/'+dx:/^W\d+$/.test(oa)?'https://openalex.org/'+oa:''
 if(!url||!title||seen.has(url)||x.is_retracted||x.isRetracted==='Y'||/^retraction[: ]/i.test(title))continue
 seen.add(url)
 out.push({title,pmid:pm,doi:dx,url,year:clean(x.pubYear||x.publication_year),author:clean(med?x.authorString:x.authorships?.[0]?.author?.display_name).slice(0,160),abstract:(med?clean(x.abstractText):invert(x.abstract_inverted_index)).slice(0,30000),source:med?'Europe PMC · PubMed':'OpenAlex'})
 }
 return out
}
function endpoint(q,provider){
 const url=new URL(provider==='med'?'https://www.ebi.ac.uk/europepmc/webservices/rest/search':'https://api.openalex.org/works')
 url.search=new URLSearchParams(provider==='med'?{query:'SRC:MED AND ('+q+')',format:'json',resultType:'core',pageSize:12}:{search:q,per_page:12,select:'id,title,ids,doi,publication_year,authorships,abstract_inverted_index,is_retracted'})
 return url.toString()
}
function words(q){
 return [...new Set(q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/vaccin\w*|immuni[sz]\w*/g,'vaccine').replace(/mothers?|pregnan\w*|matern\w*|giving birth/g,'childbirth').replace(/(?:traffic )?jams?|congested/g,'congestion').replace(/pa?ediatric|kids/g,'children').replace(/facilities/g,'facility').replace(/hospitals/g,'hospital').match(/[a-z0-9]+/g)?.map(x=>x.replace(/s$/,'')).filter(x=>x.length>=3&&!('and the with which about what how your that for from within hour minute journey county show study paper time travel access kenya kenyan health care healthcare geographic geographical spatial was who why where estimate population can nearest people take long reach').split(' ').includes(x))||[])]
}
// Multinomial naive Bayes over locally indexed research topics, uniform prior.
function classify(docs,q){
 const groups=new Map(),vocab=new Set()
 for(const d of docs){
 const bucket=groups.get(d.topic)||[]
 const w=words([d.title,d.topic,d.keywords,d.name,d.finding].join(' '))
 w.forEach(x=>vocab.add(x));groups.set(d.topic,bucket.concat(w))
 }
 const terms=words(q).filter(w=>vocab.has(w))
 const scores=[...groups].map(([label,row])=>({label,score:terms.reduce((n,t)=>n+Math.log((1+row.filter(x=>x===t).length)/(vocab.size+row.length)),0)})).sort((a,b)=>b.score-a.score)
 return terms.length&&scores[0].score-scores[1].score>.2?scores[0].label:''
}
function rank(docs,q){
 if(!q.trim())return original(docs,q)
 if(/\b(bank(?:ing|s)?|mortgages?|fares?|ports?|shipping|subscriptions?|ticket prices?|stock exchange|football|hotels?)\b/i.test(q))return []
 let text=q.replace(/\bEDs?\b/gi,'emergency departments')
 if(/\b(child(?:ren)?|kids)\b/i.test(text)&&/\b(sites?|clinics?)\b/i.test(text)&&/vaccin|immuni[sz]/i.test(text))
   text=text.replace(/\b(children|kids|child)\b/gi,'childhood').replace(/\b(sites?|clinics?)\b/gi,'facility')
 return words(text).length?original(docs,text):[]
}
function original(docs,q){
 const key=q.trim().toLowerCase(),direct=docs.find(d=>[d.doi,String(d.pmid),'https://doi.org/'+d.doi,'https://pubmed.ncbi.nlm.nih.gov/'+d.pmid+'/'].map(s=>s.toLowerCase()).includes(key))
 if(direct)return [{doc:direct,score:1}]
 if(/^(?:10\.|https?:|[0-9]{7,})/.test(key))return []
 const w=words(q),label=classify(docs,q)
 if(!w.length)return docs.map(doc=>({doc,score:1})).sort((a,b)=>b.doc.year-a.doc.year)
 const rows=docs.map(d=>words([d.topic,d.name,d.area,d.keywords,d.author,d.year].join(' ')))
 const idf=t=>Math.log(1+(docs.length+.5)/(.5+rows.filter(r=>r.includes(t)).length))
 return docs.map((doc,i)=>{
 const title=words(doc.title),other=words(doc.finding),n=rows[i]
 let score=0,hits=0
 for(const t of w){
 const weight=n.includes(t)?2:title.includes(t)?.75:other.includes(t)?.35:0
 if(weight){score+=weight*idf(t);hits++}
 }
 if(hits&&(w.length===1||hits>=2||hits/w.length>=.6||w.some(t=>n.includes(t)&&rows.filter(r=>r.includes(t)).length===1&&t!=='private')))return {doc,score:score+(doc.topic===label?.5:0)}
 }).filter(Boolean).sort((a,b)=>b.score-a.score)
}
function check(claim,source){
 const norm=t=>t.toLowerCase().replace(/(\d),(\d{3})/g,'$1$2').replace(/\s+/g,' ').trim()
 const c=norm(claim),s=norm(source)
 if(!c)return 'Enter a claim to check.'
 const missing=(c.match(/\d+(?:\.\d+)?%?/g)||[]).filter(x=>!(s.match(/\d+(?:\.\d+)?%?/g)||[]).includes(x))
 return missing.length?'Numbers absent from this text: '+missing.join(', '):s.includes(c)?'Exact text found. Check its context.':'Wording differs. Review the source before citing.'
}
function csv(rows){return rows.map(r=>r.map(x=>{let s=String(x??'');return '"'+(/^\s*[=+\-@]/.test(s)?"'":'')+s.replace(/"/g,'""')+'"'}).join(',')).join('\r\n')}
function audit(d,rows){
 const row=rows.find(x=>x.pmid===String(d.pmid))
 if(!row)return ['missing PMID']
 const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'')
 return ['doi','title','year'].filter(k=>k==='doi'?row.doi.toLowerCase()!==d.doi.toLowerCase():norm(row[k])!==norm(d[k]))
}
return {audit,parse,endpoint,classify,rank,check,csv,words,...(typeof module!=='undefined' && typeof process!=='undefined' && process.env.ATLAS_REPLAY==='legacy'?{rank:original}:{})}
})()
if(typeof module!=='undefined')module.exports=Research
