if(typeof module!=="undefined")globalThis.Research=require("./research")
const Atlas=(()=>{
 function verify(docs,key){
 const k=key.trim().toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi\.org\//,'').replace(/^https?:\/\/pubmed\.ncbi\.nlm\.nih\.gov\//,'').replace(/^pmid:\s*|^doi:\s*/,'').replace(/\/$/,'')
 return docs.find(d=>d.doi.toLowerCase()===k||String(d.pmid)===k)
 }
 function extract(s){
 const lines=s.split(/\n\s*\n/).flatMap(t=>t.replace(/\s+/g,' ').trim().split(/(?<=[.!?])\s+(?=[A-Z\[])/)).filter(Boolean)
 return lines.map((text,i)=>({text,n:i+1})).filter(x=>{
  const numeric=x.text.replace(/https?:\/\/\S+|\[\d+\]|\b(?:doi|pmid)\s*:?\s*\S+/ig,'')
  return /\d/.test(numeric)&&/(?:\d\s*%|\d\s*(?:minutes?|hours?|years?|participants?|facilities|children|patients|admissions|km)\b|(?:ratio|confidence interval|median|mean|coverage|percent|proportion)\b.{0,80}\d)/i.test(numeric)&&numeric.split(/\s+/).length>=4
 }).slice(0,12)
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
 return {rank:Research.rank,verify,extract,brief}
})()
if(typeof module!=='undefined')module.exports=Atlas
