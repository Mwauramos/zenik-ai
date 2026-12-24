"use strict";
function quality(run){
  let preferred=run.task==="rag"?["recall","citation_correctness","answer_correctness","abstention_accuracy"]:["schema_validity","field_accuracy","numeric_tolerance","source_attribution"];
  const summary=run.task==="rag"
    ?"Different denominators measure retrieval coverage, citation relevance and answer completion."
    :"Review event schema validity and field agreement against the pinned USGS CSV references.";
  return header("Quality evaluation",summary)+
    `<div class="controls">${runSelect()}</div><div class="tiles">${preferred.map(k=>tile(label(k),p(run.metrics[k]?.value),run.metrics[k]?`${n(run.metrics[k].numerator)} / ${n(run.metrics[k].denominator)}`:"No observations")).join("")}</div>`+
    panel("Metric definitions and observations",table(["Metric","Result","Numerator","Denominator","Definition"],Object.entries(run.metrics).map(([k,v])=>
      [esc(label(k)),p(v.value),n(v.numerator),n(v.denominator),esc(definitions[k]?.description || "")])));
}
async function comparisons(run){
  const pool=latest.filter(x=>x.id!==run.id&&x.benchmark_sha256===run.benchmark_sha256);
  if(!pool.some(x=>x.id===reference)) reference=pool.find(x=>x.id==="hist-win")?.id||pool.find(x=>x.kind==="new")?.id||pool[0]?.id;
  const base=pool.find(x=>x.id===reference);
  const choices=Object.keys(run.metrics).filter(key=>base?.metrics?.[key]?.value!=null&&run.metrics[key].value!=null);
  if(!choices.includes(metric))metric=choices[0]||"recall";
  let comparison=null;
  if(base&&choices.length) comparison=await api(`/compare?left=${encodeURIComponent(base.id)}&right=${encodeURIComponent(run.id)}&metric=${encodeURIComponent(metric)}`);
  const summary=comparison?.pairs?
    `<p><strong>${comparison.pairs}</strong> paired cases. Delta ${(comparison.delta*100).toFixed(2)} percentage points${comparison.interval?`, descriptive 95% interval ${(comparison.interval[0]*100).toFixed(2)} to ${(comparison.interval[1]*100).toFixed(2)}`:""}. The comparison may share source documents.</p>`:
    "<p>Paired case data are unavailable for this comparison.</p>";
  return header("Experiment comparison","Compare results only when the benchmark checksum agrees.")+
    '<div class="controls">'+runSelect()+select("reference","Reference run",pool.map(x=>selectedOption(x.id,reference,runLabel(x))).join(""))+
      select("metric","Paired metric",choices.map(k=>selectedOption(k,metric,label(k))).join(""))+'</div>'+
    panel("Paired comparison",summary)+
    panel("Quality and coverage",table(["Metric","Reference","Selected","Delta, pp"],choices.map(k=>{
      const a=base.metrics[k],b=run.metrics[k];return [esc(label(k)),p(a.value),p(b.value),((b.value-a.value)*100).toFixed(2)];
    })))+panel("Execution timings",table(["Run","Requests","Median ms","P95 ms"],[base,run].filter(Boolean).map(r=>
      [esc(r.id),n(r.execution?.requests),n(r.execution?.median_ms),n(r.execution?.p95_ms)])))+panel("Configuration",table(["Run","Provenance","Coverage","Configuration"],[base,run].filter(Boolean).map(r=>
      [esc(r.id),badge(r),`${r.evaluated}/${r.expected}`,`<pre class="detail">${payload(r.config)}</pre>`])));
}
function failures(run,rows){
  const bad=rows.filter(r=>["error","timeout"].includes(r.status)||Object.entries(r.scores).some(([key,[num,den]])=>
    den&&["answer_correctness","abstention_accuracy","schema_validity","field_accuracy","citation_correctness","source_attribution"].includes(key)&&num<den));
  const cats=[...new Set(bad.map(x=>x.category))].sort();
  if(!cats.includes(category))category="";
  return header("Failure analysis","Inspect missing facts, invalid citations and execution errors using redacted case records.")+
    '<div class="controls">'+runSelect()+select("category","Failure category",selectedOption("","","All categories")+cats.map(x=>selectedOption(x,category,label(x))).join(""))+'</div>'+
    panel("Failed or incomplete cases",rows.length?bad.length?table(["Case","Category","Status","Evidence and checks"],
     bad.filter(x=>!category||x.category===category).map(r=>[esc(r.id),esc(label(r.category)),status(r.error||r.status,r.error?"bad":"neutral"),
       `<details><summary>Expected and observed</summary><pre class="detail">${payload(r.review)}</pre><pre class="detail">${payload(Object.fromEntries(Object.entries(r.scores).filter(([,v])=>v[1]&&v[0]<v[1])))}</pre></details>`])):
       "<p>No failing cases for the scored criteria.</p>":"<p>This run has no shareable case records.</p>");
}
async function traces(run,rows){
  const candidates=rows.filter(r=>r.trace?.length);
  if(!candidates.some(r=>r.id===picked))picked=candidates[0]?.id;
  const spans=picked?await api(`/runs/${run.id}/traces/${encodeURIComponent(picked)}`):[];
  const exe=run.execution||{};
  return header("Traces and monitoring","Per-case timings from recorded evaluation runs.")+
    '<div class="controls">'+runSelect()+(candidates.length?select("trace-case","Trace example",candidates.map(r=>selectedOption(r.id,picked,r.id)).join("")):"")+'</div>'+
    '<div class="tiles">'+tile("Requests",exe.requests??0)+tile("P95 latency",exe.p95_ms==null?"Unavailable":n(exe.p95_ms)+" ms")+
    tile("Median latency",exe.median_ms==null?"Unavailable":n(exe.median_ms)+" ms")+
    tile("P99 latency",exe.p99_ms==null?"Unavailable":n(exe.p99_ms)+" ms","Minimum 100 observations")+
    tile("Provider tokens",n(exe.tokens))+tile("External cost",exe.cost_usd==null?"Unavailable":"$"+exe.cost_usd.toFixed(2))+'</div>'+
    panel("Stage timings",table(["Operation","Observations","Median ms"],(exe.stages||[]).map(s=>[esc(s.operation),s.count,n(s.median_ms)])))+
    (run.preparation?.length?panel("Run preparation",table(["Operation","Input size","Output size","Duration (ms)"],
      run.preparation.map(s=>[esc(s.operation),n(s.input_size),n(s.output_size),n(s.ms)]))):"")+
    panel("Operation timeline",spans.length?table(["Operation","Parent operation","Start offset (ms)","Duration (ms)","Status","Retries"],
      spans.map(s=>[esc(s.operation),esc(spans.find(x=>x.id===s.parent)?.operation||"root"),n(s.offset_ms),n(s.ms),status(s.error||s.status,s.error?"bad":"neutral"),s.retries])):
      "<p>Original operation timings were not available for this run.</p>");
}
function gates(run){
  return header("Quality gates and reports","Thresholds, release status and aggregate exports.")+
    '<div class="controls">'+runSelect()+'</div>'+
    panel("Release checks",table(["Metric","Rule","Observed","Limit","Outcome"],(run.gates||[]).map(x=>[
      esc(label(x.metric)),esc(label(x.kind)),esc(typeof x.value==="number"?n(x.value):x.value??"Unavailable"),
      esc(typeof x.limit==="number"?n(x.limit):x.limit??"Published"),status(x.passed?"Passed":"Failed",x.passed?"":"bad")])))+
    panel("Current thresholds",table(["Metric","Minimum","Maximum","Allowed drop"],
      Object.entries(activeRules[run.task]||{}).map(([k,v])=>[esc(label(k)),n(v.min),n(v.max),n(v.max_drop)])))+
    panel("Report export",`<p>${esc(runLabel(run))}. Exported run metadata and aggregates exclude raw documents and prompts.</p><a href="${esc(reportUrl(run.id,"csv"))}">Download metrics CSV</a> · <a href="${esc(reportUrl(run.id,"json"))}">View run JSON</a>`);
}
async function render(){
  const round=++requestId;
  const name=location.hash.slice(1)||"overview";
  const view=screens.some(item=>item[0]===name)?name:"overview";
  byId("nav").innerHTML=screens.map(([id,caption,mark])=>`<a href="#${id}" ${id===view?'aria-current="page"':""}><span class="navmark" aria-hidden="true">${mark}</span>${caption}</a>`).join("");
  const run=latest.find(x=>x.id===selected)||latest[0];
  let html;
  if(view==="overview") html=overview();
  else if(view==="benchmarks") html=benchmarkView();
  else if(!run) html=header("No evaluations","Run a registered application or import the released artifacts.");
  else if(view==="quality") html=quality(run);
  else if(view==="gates") html=gates(run);
  else if(view==="compare") html=await comparisons(run);
  else{
    const rows=await api(`/runs/${run.id}/cases`);
    html=view==="failures"?failures(run,rows):await traces(run,rows);
  }
  if(round!==requestId)return;
  byId("content").innerHTML=html;
  const handlers={run:v=>{selected=v;picked="";category="";},reference:v=>reference=v,metric:v=>metric=v,category:v=>category=v,"trace-case":v=>picked=v};
  for(const [k,set] of Object.entries(handlers)){
    const element=byId(k);
    if(element)element.addEventListener("change",()=>{set(element.value);safeRender();});
  }
  for(const link of document.querySelectorAll("[data-run]")) link.addEventListener("click",()=>selected=link.dataset.run);
}
function safeRender(){
  render().catch(error=>byId("content").innerHTML=`<p role="alert">${esc(error.message)}</p>`);
}
(async()=>{
  [latest,benchmarks,applications,definitions,mode,activeRules]=await Promise.all(["/runs","/benchmarks","/applications","/metrics","/health","/gates"].map(api));
  selected=latest.find(x=>x.kind==="new")?.id||latest[0]?.id;
  byId("mode").textContent=mode.mode==="replay"?"Read-only aggregate replay":"Local evaluation store";
  byId("datasetState").textContent=`${mode.runs} recorded runs` + (mode.mode==="replay"?" · Read-only":"");
  window.addEventListener("hashchange",safeRender);
  safeRender();
})().catch(error=>byId("content").innerHTML=`<p role="alert">${esc(error.message)}</p>`);
