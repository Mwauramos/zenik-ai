"use strict";
const screens=[
  ["overview","Overview","◈"],["benchmarks","Benchmarks","▤"],["compare","Experiment comparison","⇄"],
  ["quality","Quality evaluation","◉"],["failures","Failure analysis","!"],
  ["traces","Traces and monitoring","⌁"],["gates","Quality gates and reports","✓"]
];
const metrics={
  recall:"Recall@5",precision:"Precision@5",mrr:"Mean reciprocal rank",ndcg:"nDCG@5",
  evidence_coverage:"Evidence coverage",fact_coverage:"Required fact coverage",
  citation_validity:"Citation validity",citation_correctness:"Citation correctness",citation_completeness:"Citation completeness",
  answer_correctness:"Fully correct answers",abstention_accuracy:"Correct abstentions",numerical_accuracy:"Numerical accuracy",
  schema_validity:"Schema validity",field_accuracy:"Field accuracy",required_completeness:"Required-field completeness",
  source_attribution:"Source attribution",date_accuracy:"Date accuracy",unit_consistency:"Unit consistency",
  numeric_tolerance:"Numeric tolerance",error_rate:"Error rate",timeout_rate:"Timeout rate",
  execution_success:"Successful executions",unsupported_claims:"Unverifiable claims",source_relevance:"Source-page relevance"
};
const label = key => metrics[key] || key.split("_").join(" ");
const apps={"document-rag":"Document RAG","usgs-quakeml":"USGS structured extraction"};
const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const p = v => Number.isFinite(v)?(v*100).toFixed(1)+"%":"Unavailable";
const n = v => Number.isFinite(v)?(Number.isInteger(v)?v.toLocaleString():v.toFixed(2)):"Unavailable";
const payload = x => esc(JSON.stringify(x,null,2));
let latest=[], benchmarks=[], applications=[], definitions={}, activeRules={}, mode, selected, reference, metric="recall", category="", picked="";
let requestId=0;
const byId = s=>document.getElementById(s);
const staticReplay = Boolean(document.querySelector('meta[name="static-replay"]'));
let replayData;
const reportUrl = (id, format) => staticReplay
  ? `./reports/${encodeURIComponent(id)}.${format}`
  : `/runs/${encodeURIComponent(id)}/report?format=${format}`;
const api = async path => {
  if (staticReplay) {
    if (!replayData) {
      replayData = fetch("./aggregate-replay.json").then(response => {
        if (!response.ok) throw Error("Reviewed aggregate snapshot unavailable");
        return response.json();
      });
    }
    const replay = await replayData;
    if (Object.prototype.hasOwnProperty.call(replay, path)) return replay[path];
    if (path.startsWith("/compare?")) return {pairs: 0};
    if (/^\/runs\/[a-z0-9-]+\/cases$/.test(path)) return [];
    throw Error("This operation is unavailable in static replay");
  }
  const res=await fetch(path);
  if (!res.ok) {const body=await res.json().catch(()=>({}));throw Error(typeof body.detail==="string"?body.detail:"Request failed");}
  return res.json();
};
const status = (value,cls="neutral")=>`<span class="chip ${cls}">${esc(value)}</span>`;
const badge = run => status(run.kind==="fault_injection"?"Fault injection":run.kind==="historical"?"Historical import":mode?.mode==="replay"?"Recorded evaluation":"New execution",run.kind==="fault_injection"?"bad":"neutral");
const header = (title,summary)=>`<div class="heading"><h1>${title}</h1><p>${summary}</p></div>`;
const tile = (name,value,note="")=>`<div class="tile"><span>${esc(name)}</span><strong>${esc(value)}</strong><small>${esc(note)}</small></div>`;
const panel = (title,content)=>`<section class="panel"><h2>${title}</h2>${content}</section>`;
const table = (headers,rows)=>`<div class="tableScroll"><table><thead><tr>${headers.map(x=>`<th scope="col">${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const selectedOption = (key,identifier,text)=>`<option value="${esc(key)}" ${key===identifier?"selected":""}>${esc(text)}</option>`;
const select = (id,title,html)=>`<label>${title}<select id="${id}">${html}</select></label>`;
const runLabel = r=>`${apps[r.application] || r.application} · ${r.kind==="fault_injection"?`fault injection · ${r.scenario}`:r.kind==="historical"?`historical import · ${r.config.platform}`:mode?.mode==="replay"?"recorded execution":"new execution"} · ${r.id}`;
const runSelect = ()=>select("run","Evaluation run",latest.map(r=>selectedOption(r.id,selected,runLabel(r))).join(""));
function passes(run){return run.gates?.length?status(run.gates.every(g=>g.passed)?"Passed":"Failed",run.gates.every(g=>g.passed)?"":"bad"):status("Unavailable")}
function overview(){
  const recent=latest.filter(r=>r.kind!=="historical").slice(0,7);
  const listing=recent.length?recent:latest.slice(0,7);
  return header("Overview","Run history, benchmark coverage and release gates.")+
    '<div class="tiles">'+tile("Applications",applications.length)+tile("Versioned benchmarks",benchmarks.length)+
      tile("Completed runs",latest.filter(r=>r.status==="complete").length)+tile("Run coverage",listing[0]?`${listing[0].evaluated}/${listing[0].expected}`:"Unavailable","Cases in the latest listed run")+'</div>'+
    panel("Evaluation runs",table(["Application","Origin","Cases","Status","Quality gates"],listing.map(r=>[
      `<a href="#quality" data-run="${esc(r.id)}">${esc(apps[r.application] || r.application)}</a><br><span class="key">${esc(r.id)}</span>`,
      badge(r),`${r.evaluated}/${r.expected}`,status(r.status,r.status==="failed"?"bad":"neutral"),passes(r)])))+
    panel("Application adapters",table(["Application","Evaluation type","Execution configuration"],applications.map(a=>[
      esc(apps[a.id]),esc(a.task==="rag"?"Source-grounded question answering":"Structured document extraction"),esc(a.model)
    ])));
}
function benchmarkView(){
  return header("Benchmarks","Versioned source manifests and locked evaluation partitions.")+
    benchmarks.map(b=>b.validated===false?panel(esc(b.source), `<p role="alert">${esc(b.validation_error)}</p>`):panel(esc(b.source),'<div class="tiles">'+tile("Cases",b.count)+tile("Answerable",b.answerable)+
      tile("Version",b.version)+tile("Content SHA-256",b.sha256.slice(0,10))+'</div>'+
      `<p>${esc(b.provenance)} ${esc(b.license)}</p><p class="caption">${Object.entries(b.partitions).map(([k,v])=>esc(k)+": "+v).join(" · ")}</p>`+
      table(["Category","Cases"],Object.entries(b.categories).map(([k,v])=>[esc(k.split("_").join(" ")),v])))).join("");
}
