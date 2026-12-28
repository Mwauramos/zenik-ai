const $=s=>document.querySelector(s), body=$('#body'), saved=new Set()
let tab=0,q='',topic='',selected=null,paste='',cite=''
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const btn=(s,a,c='')=>'<button class="'+c+'" data-act="'+a+'">'+s+'</button>'
const link=(s,u)=>'<a class="link" href="'+u+'" target="_blank" rel="noopener noreferrer">'+s+' ↗</a>'
const pub=d=>'https://pubmed.ncbi.nlm.nih.gov/'+d.pmid+'/'
const intro=(k,t,p)=>'<div class="intro"><div class="eyebrow">'+k+'</div><h1>'+t+'</h1><p>'+p+'</p></div>'
function nav(){$('nav').innerHTML=['Search','Extract','Verify','Brief ('+(saved.size+notes.size)+')','Online'].map((s,i)=>'<button data-act="tab'+i+'" aria-current="'+(tab===i)+'">'+s+'</button>').join('')}
function detail(d){
 return '<div class="row"><span class="tag">'+d.topic+'</span><small>'+d.area+' · '+d.year+'</small></div><h2 style="margin-top:17px">'+d.name+'</h2><div class="metric"><b>'+d.value+'</b>'+d.metric+'</div><div class="eyebrow">Abstract · '+d.section+'</div><p style="margin-top:7px">'+d.finding+'</p><div class="warning"><b>Interpretation</b><br>'+d.caution+'</div><div class="row">'+btn(saved.has(d.pmid)?'Remove from brief':'+ Add to brief','add'+d.pmid,'primary')+link('PubMed',pub(d))+link('DOI','https://doi.org/'+d.doi)+'</div><div class="separate muted">'+d.author+' et al. ('+d.year+'). '+d.title+'<br>PMID '+d.pmid+' · '+d.doi+'</div>'
}
function search(){
 body.innerHTML=intro('Evidence library  /  Kenya','Access to healthcare in Kenya','Explore eight studies, inspect the evidence and build a cited brief.')+'<div class="search row"><input id="q" type="search" aria-label="Search studies" placeholder="Search by topic, author, county or PMID" value="'+esc(q)+'"><select aria-label="Filter by topic" id="topic"><option value="">All topics</option>'+[...new Set(records.map(d=>d.topic))].map(t=>'<option>'+t+'</option>').join('')+'</select>'+btn('Reset','reset')+'</div><div class="row">'+btn('Suggest terms on device','expand')+'<small id="plan">Optional browser AI · No download</small></div><div id="count" class="muted" aria-live="polite"></div><div class="grid"><div class="list"></div><div class="panel details" id="focus"></div></div>'
 $('#topic').value=topic
 $('#q').oninput=e=>{$('#plan').textContent='';q=e.target.value;selected=null;results()}
 $('#topic').onchange=e=>{topic=e.target.value;selected=null;results()}
 results()
}
function results(){
 const hits=Atlas.rank(records,q).filter(x=>!topic||x.doc.topic===topic)
 const item=hits.find(x=>x.doc.pmid===selected)||hits[0]
 selected=item?.doc.pmid
 const label=q.trim()&&hits.length?Research.classify(records,q):'';$('#count').textContent=(label?'Suggested topic · '+label+' / ':'')+hits.length+' of 8 studies · '+(q.trim()?'Keyword matches only. Check that the paper addresses your question.':'Newest first')
 $('.list').innerHTML=hits.map(({doc:d})=>'<button class="study '+(d.pmid===selected?'active':'')+'" data-act="pick'+d.pmid+'" aria-pressed="'+(d.pmid===selected)+'"><span class="row"><span class="tag">'+d.topic+'</span><small class="end">'+d.year+'</small></span><b>'+d.name+'</b><small>'+d.author+' et al. · '+d.area+(saved.has(d.pmid)?' · Saved':'')+'</small></button>').join('')||'No matches in this collection.'
 $('#focus').innerHTML=(item?detail(item.doc):'<h2>No supporting record</h2><p>Try a broader term or remove the topic filter.</p>')+'<div class="separate">'+link('Search PubMed beyond Atlas','https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent(q||topic||'Kenya healthcare access'))+'</div>'
}
function extraction(){
 body.innerHTML=intro('Local analysis','Extract candidate findings','Paste a public abstract. Atlas selects sentences with numbers and outcome terms. Check each sentence in context.')+'<div class="panel wide"><textarea aria-label="Public abstract" maxlength="30000" rows="6" placeholder="Paste public text only. It stays in this tab.">'+esc(paste)+'</textarea><div class="row">'+btn('Extract sentences','run','primary')+btn('Try a study summary','sample')+btn('Clear','clear')+'</div><div id="extracted" aria-live="polite"></div></div>'
 pdfPanel()
 $('textarea').oninput=e=>{paste=e.target.value;$('#extracted').textContent=''}
}
function verify(){
 body.innerHTML=intro('Citation lookup','Check a reference','Match a DOI or PMID against the eight indexed records. Open the publisher page to check the claim.')+'<div class="wide panel"><form class="row search"><input required aria-label="DOI or PMID" placeholder="Try 32933501" value="'+esc(cite)+'"><button class="primary">Check citation</button></form><p class="muted">Starts with a local identifier match. A match cannot verify the wording of a claim.</p><div id="match" aria-live="polite"></div></div>'
 body.insertAdjacentHTML('beforeend','<section class="wide panel item"><h3>Audit all eight references</h3><p>Compare this collection with current PubMed metadata through Europe PMC. Only the eight public PMIDs are sent.</p>'+btn('Audit library','audit')+'<div class="item" id="audit" aria-live="polite"></div></section>')
 $('form').onsubmit=e=>{e.preventDefault();cite=$('form input').value;const d=Atlas.verify(records,cite);$('#match').innerHTML=d?'<h3>Identifier matched</h3>'+detail(d):'No exact match in this library. The citation may exist elsewhere.';if(d)assessment(d)
 else if(cite.length<=220)$('#match').insertAdjacentHTML('beforeend','<p class="muted">Optional online check sends the identifier to Europe PMC.</p>'+btn('Look up in PubMed','lookup'))}
 $('form input').oninput=()=>{$('#match').textContent=''}
}
function brief(){
 const ds=[...saved].map(id=>records.find(d=>d.pmid===id))
 body.innerHTML=intro('Synthesis','Evidence brief','Compare selected studies with numbered references. Review the source abstracts before sharing.')+'<div class="panel">'+(matrix().length?'<div class="row">'+btn('Download Markdown','md','primary')+btn('Export evidence CSV','csv')+btn('Print / Save PDF','print')+'</div>'+compareTable()+ds.map((d,i)=>'<div class="item row">['+(i+1)+'] '+d.name+btn('Remove','add'+d.pmid,'end')+'</div>').join('')+[...notes.values()].map((n,i)=>'<div class="item row">['+(ds.length+i+1)+'] '+safe(n.title)+' · '+safe(n.locator)+btn('Remove','drop'+i,'end')+'</div>').join('')+'<pre>'+esc(report())+'</pre>':'<p>Your brief is empty. Add studies from Search or start with two vaccination studies.</p>'+btn('Compare vaccination studies','pair','primary'))+'</div>'
}
function download(kind){
 const ds=[...saved].map(id=>records.find(d=>d.pmid===id))
 const cols=['title','source','area','year','text','locator','caution']
 const csv=Research.csv([cols,...matrix().map(n=>cols.map(k=>n[k]))])
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([kind==='md'?report():csv],{type:kind==='md'?'text/markdown':'text/csv'}));a.download='Atlas-Kenya.'+kind;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function render(){nav();[search,extraction,verify,brief,openSearch][tab]()}
document.onclick=e=>{
 const a=e.target.closest('button')?.dataset.act;if(!a)return
 if(a.startsWith('tab')){tab=+a.slice(3);render()}
 if(a==='audit')auditLibrary(e.target)
 if(a==='lookup')externalCheck(e.target)
 if(a==='readsample')samplePDF()
 if(a==='online')discover()
 if(a==='suggest'){$('#term').value='Kenya immunisation travel time';$('#term').focus()}
 if(a==='forget'){docVersion++;pages=[];docStatus='PDF cleared. Remove any saved excerpts separately from Brief.';$('#pdf').value='';showPages()}
 if(a==='expand')expandQuestion(e.target)
 if(a.startsWith('note:'))addNote(a,e.target)
 if(a.startsWith('drop')){notes.delete([...notes.keys()][+a.slice(4)]);render()}
 if(a==='print')window.print()
 if(a==='reset'){q=topic='';selected=null;search()}
 if(a.startsWith('pick')){selected=+a.slice(4);results();if(innerWidth<=760)$('#focus').scrollIntoView()}
 if(a.startsWith('add')){let id=+a.slice(3);saved.has(id)?saved.delete(id):saved.add(id);nav();if(tab===3)brief();else if(tab===0)results();else e.target.textContent=saved.has(id)?'Remove from brief':'+ Add to brief'}
 if(a==='pair'){saved.add(32933501);saved.add(35468754);render()}
 if(a==='md'||a==='csv')download(a)
 if(a==='clear'){paste='';extraction()}
 if(a==='run'||a==='sample'){
 if(a==='sample')$('textarea').value=paste=records[1].finding
 $('#extracted').innerHTML=Atlas.extract(paste).map(x=>'<div class="item"><small>Sentence '+x.n+' · Check source</small><br>'+esc(x.text)+'</div>').join('')||'<p>No candidate numeric findings detected.</p>'
 }
}
function theme(d){document.body.classList.toggle('dark',d);$('#theme').textContent=d?'Light mode':'Dark mode'}
$('#theme').onclick=()=>theme(!document.body.classList.contains('dark'))
theme(matchMedia('(prefers-color-scheme:dark)').matches);render()
