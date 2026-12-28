const notes=new Map()
let found=[],sourceName='med',liveTerm='',onlineStatus='',pages=[],pdfName='',docVersion=0,docStatus='',req=0
const safe=x=>esc(String(x??''))
function openSearch(){
 body.innerHTML=intro('External databases','Find more studies','Search PubMed records through Europe PMC or look up works in OpenAlex. The query is sent to your chosen provider. Uploaded documents stay local.')+'<div class="row search"><input id="term" maxlength="240" aria-label="Literature query" placeholder="Kenya immunisation travel time" value="'+safe(liveTerm||q)+'"><select id="db" aria-label="Provider"><option value="med">PubMed via Europe PMC</option><option value="oa">OpenAlex</option></select>'+btn('Search online','online','primary')+'</div><p class="muted">Up to 12 results per query. Check publication status and source text before adding evidence. Use public keywords only.</p><div id="online" aria-live="polite"></div>'
 $('#db').value=sourceName
 $('#term').onkeydown=e=>{if(e.key==='Enter')discover()}
 showLive()
}
function showLive(){
 if(!$('#online'))return
 const url=(sourceName==='med'?'https://pubmed.ncbi.nlm.nih.gov/?term=':'https://openalex.org/works?search=')+encodeURIComponent(liveTerm)
 $('#online').innerHTML='<p>'+safe(onlineStatus)+'</p>'+(liveTerm?link('Open search at provider',url):btn('Try a Kenyan access query','suggest'))+found.map((x,i)=>'<section class="panel item"><small>'+safe(x.source)+' · '+safe(x.year)+'</small><h3>'+safe(x.title)+'</h3><p>'+safe(x.author)+'</p>'+link('Source',x.url)+'<details><summary>Review abstract and select evidence</summary><p>'+safe(x.abstract||'No abstract supplied. Review the original record.')+'</p>'+candidates(x.abstract,'l',i)+'</details></section>').join('')
}
async function discover(){
 const t=$('#term').value.trim()
 if(!t){$('#term').focus();return}
 const seq=++req
 liveTerm=t;sourceName=$('#db').value;found=[];onlineStatus='Searching…';showLive()
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),14000)
 try{
 const res=await fetch(Research.endpoint(t,sourceName),{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'})
 if(!res.ok)throw Error('HTTP '+res.status)
 const data=await res.json()
 if(seq!==req)return
 found=Research.parse(data,sourceName);onlineStatus=found.length+' records for “'+t+'”'
 }catch(e){if(seq!==req)return;onlineStatus='Provider unavailable for “'+t+'”. '+(e.name==='AbortError'?'Request timed out.':'The provider, browser or network could not complete the request.')+' Use the direct link below or try the other database.'}
 finally{clearTimeout(timer);if(seq===req)showLive()}
}
function candidates(text,type,i){
 const rows=Atlas.extract(text)
 return rows.map((x,j)=>'<div class="item"><small>Sentence '+x.n+' · Candidate</small><p>'+safe(x.text)+'</p>'+btn('Include sentence','note:'+type+':'+i+':'+j)+'</div>').join('')||'<p>No numerical sentences detected.</p>'
}
function addNote(a,target){
 const [,type,i,j]=a.split(':'),d=type==='l'?found[i]:pages[i]
 if(!d)return
 const x=Atlas.extract(type==='l'?d.abstract:d.text)[j]
 if(!x)return
 const n=type==='l'?{title:d.title,source:d.url,locator:'Abstract, sentence '+x.n,text:x.text,area:d.source,year:d.year}:{title:d.title,source:'Local PDF',locator:'Page '+d.n+', sentence '+x.n,text:x.text,area:'Uploaded document',year:''}
 const k=JSON.stringify(n)
 if(!notes.has(k))notes.set(k,n)
 target.textContent='Included in brief';target.disabled=true;nav()
}
async function readPdf(file){
 if(!file)return
 const v=++docVersion
 pdfName=file.name;pages=[];docStatus='Reading locally…';showPages()
 let pdf,task
 try{
 if(file.size>20*1024*1024)throw Error('Choose a file under 20 MB.')
 const lib=await import('./pdfjs/pdf.min.mjs')
 lib.GlobalWorkerOptions.workerSrc=new URL('pdfjs/pdf.worker.min.mjs',document.baseURI).href
 task=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,stopAtErrors:true})
 pdf=await task.promise
 if(pdf.numPages>150)throw Error('Split the PDF into sections of 150 pages or fewer.')
 let size=0,empty=0,tmp=[]
 for(let i=1;i<=pdf.numPages;i++){
 if(v!==docVersion)return
 const pg=await pdf.getPage(i),content=await pg.getTextContent()
 let prev
 const text=content.items.filter(x=>x.str?.trim()).map(x=>{
  const gap=prev?Math.abs(x.transform[5]-prev.transform[5]):0
  const split=prev&&(gap>1.7*Math.max(prev.height,x.height)||gap>1&&Math.abs(prev.height-x.height)>1)
  prev=x
  return (split?'\n\n':' ')+x.str
 }).join('').trim()
 pg.cleanup();size+=text.length
 if(size>2000000)throw Error('Document exceeds two million characters.')
 if(!text)empty++
 tmp.push({n:i,text,title:file.name})
 }
 if(v!==docVersion)return
 pages=tmp;docStatus=pdfName+' · '+pages.length+' pages · '+empty+' without text. Check reading order against the PDF.'
 }catch(e){if(v!==docVersion)return;docStatus=/^(Choose|Split|Document exceeds)/.test(e.message)?e.message:'Could not read this PDF. Use a modern browser on HTTPS with an unlocked text PDF, or paste text instead.'}
 finally{if(task)await task.destroy().catch(()=>{});if(v===docVersion)showPages()}
}
function showPages(){
 if(!$('#pdfresult'))return
 const term=$('#filterPages').value.toLowerCase().trim()
 const list=pages.filter(d=>d.text.toLowerCase().includes(term))
 $('#pdfresult').innerHTML='<p role="status">'+safe(docStatus)+'</p>'+list.map(d=>'<details class="item"><summary>Page '+d.n+' · '+Atlas.extract(d.text).length+' candidate(s)</summary>'+candidates(d.text,'p',d.n-1)+'<details><summary>Page text</summary><p>'+safe(d.text)+'</p></details></details>').join('')
}
function pdfPanel(){
 body.insertAdjacentHTML('beforeend','<section class="panel wide item"><h2>Read a PDF</h2><a href="Atlas-Evidence-Brief.pdf" target="_blank" rel="noopener">View example brief ↗</a><p>Use a permitted text PDF up to 20 MB and 150 pages. No OCR. Your document stays in this tab. Selected excerpts and the filename appear in exports.</p><input id="pdf" type="file" aria-label="Choose PDF" accept="application/pdf"><div class="row search"><input id="filterPages" placeholder="Filter page text" aria-label="Filter PDF pages">'+btn('Read example PDF','readsample')+btn('Clear PDF','forget')+'</div><div id="pdfresult"></div></section>')
 $('#pdf').onchange=e=>readPdf(e.target.files[0]);$('#filterPages').oninput=showPages;showPages()
}
function matrix(){
 const ds=[...saved].map(id=>records.find(d=>d.pmid===id))
 return [...ds.map(d=>({title:d.title,source:pub(d),area:d.area,year:d.year,text:d.finding,locator:'Abstract · '+d.section,caution:d.caution})),...notes.values()]
}
function report(){
 const ds=[...saved].map(id=>records.find(d=>d.pmid===id))
 const other=[...notes.values()]
 return [(ds.length?Atlas.brief(ds):'# Evidence brief'),...(other.length?['## Reviewer-selected excerpts',...other.map((x,i)=>'['+(ds.length+i+1)+'] “'+x.text+'”\n'+x.title+' · '+x.locator+' · '+x.source)]:[])].join('\n\n')
}
function compareTable(){
 return '<div class="tablewrap"><table><thead><tr><th>Source</th><th>Setting</th><th>Finding or excerpt</th><th>Review note</th></tr></thead><tbody>'+matrix().map((n,i)=>'<tr><td>['+(i+1)+'] '+safe(n.year)+'<br>'+safe(n.locator)+'</td><td>'+safe(n.area)+'</td><td>'+safe(n.text)+'</td><td>'+safe(n.caution||'Check against original text')+'</td></tr>').join('')+'</tbody></table></div>'
}
function assessment(d){
 $('#match').insertAdjacentHTML('beforeend','<div class="item"><h3>Compare a claim with the indexed summary</h3><textarea id="claim" aria-label="Claim" placeholder="Paste a claim to check wording and numbers"></textarea><div role="status" id="verdict"></div><small>This check flags differences only. It does not establish whether a claim is true.</small></div>')
 $('#claim').oninput=e=>$('#verdict').textContent=Research.check(e.target.value,d.finding)
}
async function expandQuestion(b){
 const query=$('#q').value.trim()
 if(!query){$('#q').focus();return}
 const feedback=$('#plan')
 let model
 try{
 b.disabled=true
 if(!window.LanguageModel||await LanguageModel.availability()!=='available')throw Error()
 model=await LanguageModel.create()
 const raw=await model.prompt('Select up to six search words for the question. Use ONLY these words: '+[...new Set(records.flatMap(d=>Research.words(d.keywords+' '+d.name)))].join(' ')+'. Respond with only space-separated terms. Question: '+query.slice(0,450))
 const tokens=Research.words(raw).filter(t=>records.some(d=>Research.words(d.keywords+' '+d.name).includes(t))).slice(0,6)
 if(!tokens.length)throw Error()
 if(tab===0&&q===query){feedback.textContent='On-device search suggestion: '+tokens.join(' ');const use=document.createElement('button');use.textContent='Use terms';use.onclick=()=>{q=tokens.join(' ');selected=null;search()};feedback.append(use)}
 }catch{feedback.textContent='No ready browser language model. Local topic classification and keyword ranking remain active.'}
 finally{b.disabled=false;model?.destroy()}
}
async function samplePDF(){
 const el=$('#pdfresult')
 el.textContent='Loading sample…'
 try{
 const r=await fetch('./Atlas-Evidence-Brief.pdf')
 if(!r.ok)throw Error()
 if(el.isConnected)await readPdf(new File([await r.blob()],'Atlas-Evidence-Brief.pdf',{type:'application/pdf'}))
 }catch{el.textContent='Unable to load sample. Open Atlas over HTTPS or select a local PDF.'}
}
async function externalCheck(button){
 const key=cite.toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi\.org\/|^https?:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/|^pmid:\s*|^doi:\s*/,'').replace(/\/$/,'')
 const el=$('#match')
 const pm=/^\d{1,10}$/.test(key)
 if(!pm&&!/^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/.test(key)){el.textContent='Use a PMID or a DOI.';return}
 const id=pm?'EXT_ID:'+key:'DOI:"'+key+'"'
 button.disabled=true
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),14000)
 try{
 const response=await fetch(Research.endpoint(id,'med'),{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer'})
 if(!response.ok)throw Error()
 const rows=Research.parse(await response.json(),'med')
 if(!button.isConnected)return
 const paper=rows.find(x=>(pm?x.pmid:x.doi)===key)
 if(!paper){el.textContent='No exact match in the PubMed results returned by Europe PMC. This alone does not invalidate a citation.';return}
 el.innerHTML='<h3>Matched in PubMed via Europe PMC</h3><p>'+safe(paper.title)+'</p><small>'+safe(paper.author)+' · '+safe(paper.year)+'</small><p>'+link('Source',paper.url)+'</p>'
 if(paper.abstract){
 el.insertAdjacentHTML('beforeend','<details><summary>Read source abstract</summary><p>'+safe(paper.abstract)+'</p></details>')
 assessment({finding:paper.abstract})
 el.querySelector('.item h3').textContent='Compare a claim with the retrieved abstract'
 }
 }catch{if(button.isConnected){button.disabled=false;button.textContent='Provider unavailable · Retry'}}
 finally{clearTimeout(timer)}
}
async function auditLibrary(button){
 const el=$('#audit')
 el.textContent='Checking public identifiers…';button.disabled=true
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),15000)
 try{
 const url=Research.endpoint(records.map(d=>'EXT_ID:'+d.pmid).join(' OR '),'med')
 const response=await fetch(url,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer'})
 if(!response.ok)throw Error()
 const rows=Research.parse(await response.json(),'med')
 if(!button.isConnected)return
 const results=records.map(d=>Research.audit(d,rows))
 el.innerHTML='<h3>'+results.filter(x=>!x.length).length+' of 8 references matched</h3><p class="muted">Checks PMID, DOI, publication year and normalised title. A metadata match does not verify the findings.</p>'+records.map((d,i)=>'<div class="item">'+link(d.author+' · '+d.pmid,pub(d))+' '+(results[i].length?'Review '+results[i].join(', '):'Matched')+'</div>').join('')
 }catch{el.textContent='The online reference check was unavailable. Open each source separately.'}
 finally{button.disabled=false;clearTimeout(timer)}
}
