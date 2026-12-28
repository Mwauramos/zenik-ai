const Atlas=(()=>{
 const stop=new Set('a an is it by the and or of at under to where who what how when why which are in do did can on for with from much was took about me show among during has within have studies kenya kenyan access health healthcare care time travel hospital facility hour year nearest estimate population study analysis spatial distance'.split(' '))
 function words(s){return [...new Set(s.toLowerCase().replace(/immuni[sz]\w*|vaccin\w*/g,'vaccine').replace(/facilities/g,'facility').replace(/hospitals/g,'hospital').replace(/hours/g,'hour').match(/[a-z0-9]+/g)?.map(w=>w.replace(/s$/,'')).filter(w=>!stop.has(w)&&w.length>2)||[])]}
 function rank(docs,q){
 const fields=docs.map(d=>words([d.title,d.keywords,d.author,d.topic,d.area,d.year,d.pmid,d.doi].join(' ')))
 const query=words(q),freq=new Map()
 fields.forEach(row=>row.forEach(w=>freq.set(w,1+(freq.get(w)||0))))
 const weight=w=>(1+Math.log((docs.length+1)/(1+(freq.get(w)||0))))**2
 const norm=a=>Math.sqrt(a.reduce((s,w)=>s+weight(w),0))
 const bare=q.trim().toLowerCase()
 return docs.map((doc,i)=>{
 let match=query.filter(t=>fields[i].includes(t))
 let score=match.reduce((s,w)=>s+weight(w),0)/(norm(query)*norm(fields[i])||1)
 if(bare===doc.doi.toLowerCase()||bare===String(doc.pmid))score=1
 else if(/^(?:10\.|[0-9]{7,})/.test(bare))score=0
 if(!bare||/^(kenya|healthcare access|health care|travel time|health facilities|access|health)$/i.test(bare))score=1
 return {doc,score,match}
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||b.doc.year-a.doc.year)
 }
 function verify(docs,key){
 const k=key.trim().toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi\.org\//,'').replace(/^https?:\/\/pubmed\.ncbi\.nlm\.nih\.gov\//,'').replace(/^pmid:\s*|^doi:\s*/,'').replace(/\/$/,'')
 return docs.find(d=>d.doi.toLowerCase()===k||String(d.pmid)===k)
 }
 function extract(s){
 const lines=s.replace(/\s+/g,' ').split(/(?<=[.!?])\s+(?=[A-Z])/)
 return lines.map((text,i)=>({text,n:i+1})).filter(x=>/\d/.test(x.text)&&/(?:%|minutes?|hours?|years?|participants?|facilities|children|patients|admissions|ratio|confidence interval|km\b)/i.test(x.text)).slice(0,12)
 }
 function brief(ds){
 if(!ds.length)return ''
 let topics=[...new Set(ds.map(d=>d.topic))],places=[...new Set(ds.map(d=>d.area))]
 let intro=ds.length+' publication'+(ds.length===1?'':'s')+' covering '+topics.join(', ')+'. Settings: '+places.join('; ')+'.'
 const notes=[]
 function pair(a,b,t){let i=ds.findIndex(d=>d.pmid===a),j=ds.findIndex(d=>d.pmid===b);if(i>=0&&j>=0)notes.push(t+' ['+(i+1)+', '+(j+1)+']')}
 pair(32933501,35468754,'One study models proximity to vaccination sites while the Kilifi study estimates uptake. Their percentages answer different questions.')
 pair(41807020,32161711,'The national emergency department estimate describes geographic reach. The Nairobi analysis shows why congestion matters for urban journeys.')
 pair(36407994,38637821,'A facility inventory and an insurance network use different eligibility rules. Their coverage estimates cannot establish a trend.')
 pair(21346921,35468754,'Both studies concern Kilifi. Hospital admissions and childhood vaccination have different denominators, so compare the travel assumptions first.')
 return ['# Healthcare access in Kenya',intro,...notes,'## Evidence',...ds.map((d,i)=>d.finding+' ['+(i+1)+']\nReview note: '+d.caution),'## References',...ds.map((d,i)=>'['+(i+1)+'] '+d.author+' et al. ('+d.year+'). '+d.title+' https://doi.org/'+d.doi+' | https://pubmed.ncbi.nlm.nih.gov/'+d.pmid+'/ | Abstract, '+d.section),'Selected abstracts only. No pooled estimate. Verify against full texts before reuse.'].join('\n\n')
 }
 return {rank,verify,extract,brief}
})()
if(typeof module!=='undefined')module.exports=Atlas
