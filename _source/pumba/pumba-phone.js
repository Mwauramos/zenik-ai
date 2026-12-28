// A separate inbound Twilio Function. Deploy only with Protected visibility.
exports.handler=function(context,event,callback){

const docs=[{"name": "Enterprise Document Intelligence & RAG", "info": "The experimental Kenyan extension offers cited year comparisons and indicator charts. Live Demo opens the American public-domain archive.", "links": {"Live Demo": "https://zenik-document-intelligence.streamlit.app/", "Case Study": "https://mwauramos.github.io/zenik-ai/projects/enterprise-document-intelligence-rag/", "GitHub": "https://github.com/Mwauramos/enterprise-document-intelligence-rag"}}, {"name": "Invoice Document Intelligence & OCR Evaluation Platform", "info": "Benchmarks local OCR on photographed documents. The selected method recovered 105 of 109 expected values and matched 54 after field selection. All 28 final documents required review.", "links": {"Interactive Demo": "https://mwauramos.github.io/invoice-document-intelligence/", "Case Study": "https://mwauramos.github.io/zenik-ai/projects/invoice-document-intelligence/", "GitHub": "https://github.com/Mwauramos/invoice-document-intelligence"}}, {"name": "AI Evaluation & Observability Platform", "info": "Evaluates document RAG and USGS extraction against locked references. The frozen RAG adapter retrieved the correct source page in the top five for 47 of 51 answerable questions.", "links": {"Read-only Demo": "https://mwauramos.github.io/zenik-ai/projects/ai-evaluation-observability-platform/demo/", "Case Study": "https://mwauramos.github.io/zenik-ai/projects/ai-evaluation-observability-platform/", "GitHub": "https://github.com/Mwauramos/ai-evaluation-observability-platform"}}, {"name": "Kenya Health Data Lake", "info": "End-to-end ETL pipeline extracting, validating, transforming, and loading Kenya county health data. Orchestrated with Apache Airflow. Includes an interactive dashboard with county risk classification and disease burden scores.", "links": {"Live Demo": "https://kenya-health-datalake-hk3ymlytfnf9nmsypsasww.streamlit.app", "GitHub": "https://github.com/Mwauramos/kenya-health-datalake"}}, {"name": "Kenya Health Surveillance RAG", "info": "Deployed RAG prototype that answers natural language questions about Kenya health indicators and disease surveillance data. Every answer is grounded in source documents with citations and relevance scores via GPT-4o and Pinecone.", "links": {"Live Demo": "https://health-rag-data-pipeline-gjjxxgchk3pn3rjshropqd.streamlit.app", "GitHub": "https://github.com/Mwauramos/health-rag-data-pipeline"}}, {"name": "Outbreak Forecasting", "info": "Disease surveillance dashboard combining CUSUM anomaly detection, SEIR compartmental modelling, and Prophet and XGBoost forecasting. Built for Kenya MOH contexts with early outbreak warning and scenario planning.", "links": {"Live Demo": "https://outbreak-forecasting-tash4mpblkma4bmibxrevo.streamlit.app", "GitHub": "https://github.com/Mwauramos/outbreak-forecasting"}}, {"name": "AI Study Design Agent", "info": "Multi-agent LangGraph system that turns a research question into a complete epidemiological study protocol including study design, sample size, confounders, and a grant-ready protocol document.", "links": {"Live Demo": "https://study-design-agent-nxw7lx8xzv4yhjkm9mannj.streamlit.app", "GitHub": "https://github.com/Mwauramos/study-design-agent"}}, {"name": "Retail Sales Performance & Customer Analytics", "info": "A six-page Power BI report and reproducible analysis of real transactions from the UCI Online Retail dataset. The analysis reconciled \u00a310.64M in positive sales across 19,960 invoices and measured 23.65% weighted month-one retention among eligible cohorts.", "links": {"Interactive Report": "https://mwauramos.github.io/zenik-ai/projects/retail-sales/companion.html", "Project & Gallery": "https://mwauramos.github.io/zenik-ai/projects/retail-sales/", "GitHub": "https://github.com/Mwauramos/retail-sales-performance-real-data"}}, {"name": "Olist E-commerce Customer Analytics", "info": "Analysis of about 100,000 orders from the Olist Brazilian marketplace. Covers documented data quality and cleaning, RFM segmentation, monthly cohort retention with an observation cutoff, SQL checks on a SQLite database, and the link between late delivery and reviews. Finds that 96.9% of customers buy only once, and late orders average a 2.57 review score against 4.29.", "links": {"GitHub": "https://github.com/Mwauramos/ecommerce-customer-analytics"}}, {"name": "Finance Business Intelligence Dashboard", "info": "Three page Power BI report comparing Amazon, Apple, Coca-Cola, Microsoft, PepsiCo and Walmart on size, profitability and leverage, built from SEC annual filings (10-K). Covers Power Query cleaning and a CIK based merge, a data model, and DAX measures including a SUMX fix for combined totals. Finds Microsoft pairs the highest net margin (40.31%) with the lowest leverage (41.67%).", "links": {"Download .pbix": "https://github.com/Mwauramos/finance-bi-dashboard/releases/latest", "GitHub": "https://github.com/Mwauramos/finance-bi-dashboard"}}, {"name": "Olist E-commerce Data Engineering Pipeline", "info": "A reproducible pipeline that validates and ingests the Olist snapshot into PostgreSQL, transforms it with dbt, checks data quality, and orchestrates runs with Airflow. Its Power BI report presents monthly product revenue, state delivery performance, and the relationship between delivery timing and review scores. The source is a historical snapshot, not a live transaction feed.", "links": {"Report PDF": "https://github.com/Mwauramos/olist-data-engineering-pipeline/blob/main/powerbi/olist_ecommerce_analytics.pdf", "Power BI file": "https://github.com/Mwauramos/olist-data-engineering-pipeline/blob/main/powerbi/olist_ecommerce_analytics.pbix", "GitHub": "https://github.com/Mwauramos/olist-data-engineering-pipeline"}}, {"name": "Real-Time Health Metrics Dashboard", "info": "Live-streaming patient vitals dashboard simulating real-time data from 10 Kenya county hospitals. Auto-detects critical conditions including tachycardia, hypertensive crisis, and low SpO2 with a county-level alert feed.", "links": {"Live Demo": "https://zenik-realtime-dashboard.onrender.com", "GitHub": "https://github.com/Mwauramos/realtime-health-dashboard"}}, {"name": "Customer Churn Prediction & Revenue Risk Analytics", "info": "End-to-end analysis of the UCI Iranian Churn dataset, using customer information from the first nine months to predict churn recorded at month 12. Compares baseline and tree-based models, evaluates calibration and age-group performance, and explains risk scores with permutation importance and SHAP. A retention scenario uses customer-value proxies and explicit assumptions, not observed revenue or causal campaign effects.", "links": {"Live demo": "https://mwauramos-customer-churn.streamlit.app", "GitHub": "https://github.com/Mwauramos/customer-churn-prediction"}}, {"name": "Credit Default Risk Prediction & Portfolio Risk Analytics", "info": "End-to-end analysis of historical Taiwanese credit-card data, with data validation, repayment feature engineering, model comparison, calibration, SHAP explainability and subgroup diagnostics. The Streamlit demo includes hypothetical portfolio scenarios and profile scoring; it is educational and not a real lending decision tool.", "links": {"Live demo": "https://mwauramos-credit-default-risk.streamlit.app", "GitHub": "https://github.com/Mwauramos/credit-default-risk-prediction"}}, {"name": "NYC Flight Delay Statistical Analysis", "info": "Analysis of 336,776 flights departing New York City airports in 2013. Uses date-clustered logistic regression, paired date-cluster bootstrap intervals, and date-held-out validation to study departure delays. Findings apply to the three NYC airports and this year of data.", "links": {"GitHub": "https://github.com/Mwauramos/airline-delay-statistics"}}, {"name": "Malaria and TB Outcome Predictor", "info": "XGBoost clinical prediction prototype for severe malaria and TB treatment failure risk. Includes SHAP explainability for individual predictions and a demographic fairness audit identifying performance gaps across sex and age subgroups.", "links": {"Live Demo": "https://malaria-tb-prediction-kfor9qd9ucayu2zqvg7saj.streamlit.app", "GitHub": "https://github.com/Mwauramos/malaria-tb-prediction"}}, {"name": "Hospital Readmission Predictor", "info": "Predicts 30-day hospital readmission risk for chronic disease patients using structured clinical features with SHAP explainability to identify the patient-level factors driving each prediction.", "links": {"Live Demo": "https://hospital-readmission-ra8ibuwbegtmxypv76leik.streamlit.app/", "GitHub": "https://github.com/Mwauramos/hospital-readmission"}}, {"name": "Chest X-Ray Diagnostics", "info": "ResNet18 transfer learning prototype classifying chest X-rays as Normal, Pneumonia, or TB. Generates Grad-CAM heatmaps showing which lung regions drove the prediction, making the model auditable and reviewable.", "links": {"Live Demo": "https://chest-xray-diagnostics-flwaluxacc6sy5dygguaca.streamlit.app", "GitHub": "https://github.com/Mwauramos/chest-xray-diagnostics"}}, {"name": "LLMOps Pipeline", "info": "Production-oriented monitoring dashboard for the Kenya Health RAG system. Runs automated evaluation with GPT-4o-mini as judge, tracks faithfulness and relevancy, enforces deployment quality gates, and logs all runs to MLflow.", "links": {"Live Demo": "https://llmops-pipeline-kogiqm8rpednrxgwjciu7t.streamlit.app", "GitHub": "https://github.com/Mwauramos/llmops-pipeline"}}, {"name": "Model Drift Detection", "info": "Monitoring prototype detecting data drift in the Kenya malaria prediction model across seasonal shifts, bed net distribution campaigns, and outbreak events using Evidently AI with interactive distribution comparisons.", "links": {"Live Demo": "https://model-monitoring-ez8ldvctczi67gypzrj48n.streamlit.app", "GitHub": "https://github.com/Mwauramos/model-monitoring"}}, {"name": "Clinical NER Pipeline", "info": "Hybrid NER system combining rule-based matching and a biomedical transformer to extract diseases, study designs, populations, risk factors, locations, interventions, and statistics from East African epidemiology abstracts.", "links": {"Live Demo": "https://clinical-ner-pipeline-pua7w9ovmxrflqtcuungsn.streamlit.app", "GitHub": "https://github.com/Mwauramos/clinical-ner-pipeline"}}, {"name": "Clinical Workflow Agent", "info": "Four-agent LangGraph prototype for clinical decision support in East African health contexts. Agents handle retrieval from WHO protocols, differential diagnosis generation, safety validation, and clinical handover document production.", "links": {"Live Demo": "https://clinical-workflow-agent-rxzywwzktk23ebkbpnjscc.streamlit.app", "GitHub": "https://github.com/Mwauramos/clinical-workflow-agent"}}, {"name": "African Health LLM", "info": "LLaMA-3.2 3B fine-tuned on East African epidemiology and public health literature using QLoRA on Google Colab. Trained to improve response quality on African health system contexts where base models underperform.", "links": {"Hugging Face": "https://huggingface.co/mwauramos/african-health-llm"}}, {"name": "Kenya County Health Analytics Platform", "info": "Multi-tab Streamlit dashboard covering disease burden, epidemic trends, county comparison, and health system capacity across all 47 Kenyan counties (2015 to 2024). Includes a one-click PDF report generated with ReportLab covering KPIs, disease rankings, trend charts, and health system capacity gaps.", "links": {"Live Demo": "https://kenya-health-analytics-cwvysdra5syldcntwbnyry.streamlit.app", "GitHub": "https://github.com/Mwauramos/kenya-health-analytics"}}, {"name": "Africa Health Systems Comparative Analysis", "info": "Multi-tab Streamlit dashboard comparing health spending, outcomes, and system capacity across Kenya, Nigeria, and South Africa (2010 to 2024). Pulls real data live from the World Bank API across 15 indicators, with linear interpolation for data gaps, a normalised radar chart, WHO-threshold gauges, and a one-click ReportLab PDF report.", "links": {"Live Demo": "https://health-and-population-analysis-for-kenya-nigeria-and-south-afr.streamlit.app/", "GitHub": "https://github.com/Mwauramos/Health-and-Population-Analysis-for-Kenya-Nigeria-and-South-Africa"}}, {"name": "ART Survival Analysis", "info": "Retrospective cohort study estimating time-to-virological-failure among HIV patients on antiretroviral therapy in Nairobi. Kaplan-Meier survival curves by regimen, log-rank tests, and Cox proportional hazards regression with adherence, WHO stage, and baseline CD4 as predictors.", "links": {"GitHub": "https://github.com/Mwauramos/art-survival-analysis-kenya"}}, {"name": "Hypertension Risk Factors", "info": "Unmatched case-control study (400 cases / 400 controls) identifying modifiable and non-modifiable risk factors for hypertension in Kenyan adults. Multivariable logistic regression with bootstrap 95% CI, unadjusted vs adjusted OR comparison, PAF estimation, ROC/AUC, and Hosmer-Lemeshow calibration.", "links": {"GitHub": "https://github.com/Mwauramos/hypertension-risk-factors-kenya"}}, {"name": "Malaria Incidence by Region", "info": "Ecological panel study modelling malaria incidence across all 47 Kenyan counties over six years (2017 to 2022). Poisson GLM with log-population offset, incidence rate ratios by ecological zone, overdispersion testing, and Negative Binomial comparison. Lake Victoria basin IRR 80 to 120 times higher than highlands baseline.", "links": {"GitHub": "https://github.com/Mwauramos/malaria-incidence-kenya"}}, {"name": "TB and Anaemia Prevalence", "info": "KDHS-style cross-sectional survey (N=5,400, 47 counties) estimating TB and anaemia prevalence in Kenyan adults. Dual logistic regression identifies independent determinants for each outcome, with co-occurrence analysis, HIV stratification, and county-level ranked prevalence charts.", "links": {"GitHub": "https://github.com/Mwauramos/tb-anaemia-prevalence-kenya"}}, {"name": "HIV Oral Microbiome 16S rRNA", "info": "16S rRNA amplicon sequencing analysis (V3-V4) profiling the oral microbiome of HIV-positive and HIV-negative Kenyan adults across three groups: HIV-negative controls, HIV-positive on ART, and ART-naive. Alpha and beta diversity analysis, differential abundance testing with Benjamini-Hochberg FDR, and Spearman correlations with CD4 count and viral load.", "links": {"GitHub": "https://github.com/Mwauramos/hiv-oral-microbiome-16s"}}, {"name": "Geospatial Disease Burden", "info": "Interactive choropleth dashboard mapping disease burden across all 47 Kenya counties. Uses Global Moran's I and LISA cluster detection to identify spatial hotspots and cold spots for malaria, cholera, dengue, and measles.", "links": {"Live Demo": "https://geospatial-disease-burden-38x4qkos76gggyzhwza4zc.streamlit.app", "GitHub": "https://github.com/Mwauramos/geospatial-disease-burden"}}];
let last=null;
function tokens(s){return [...new Set(s.toLowerCase().replace(/invoices/g,'invoice').replace(/\bevals?\b/g,'evaluation').replace(/\bflights\b/g,'flight').replace(/\bkenyan\b/g,'kenya').match(/[a-z0-9]+/g)||[])]}
const index=docs.map(d=>tokens(d.name))
function route(q){
 const w=tokens(q),has=r=>w.some(t=>r.test(t))
 if(has(/^(contact|email|human|person|call|hire|meeting|book|appointment|talk|callback)$/)){
 return ['You can email Amos directly. The button opens a draft for you to review. Nothing has been sent or booked.',{'Draft email':'mailto:mwauramos.n@gmail.com?subject='+encodeURIComponent('Portfolio enquiry'+(last?' — '+last.name:''))}]}
 if(has(/^(cost|rate|pricing|prices?|fees?|charge|hours|availability|schedule|available)$/))return ['I don’t have verified rates or availability. Choose Contact Amos to ask directly.']
 if(has(/^rag$/)&&!has(/^(kenya|health|surveillance|enterprise|document|intelligence)$/))return ['Which one would you like?',null,['Kenya Health Surveillance RAG','Enterprise Document Intelligence']]
 if(last&&w.every(x=>'its the this show me that link demo github repo case study source code please open live'.split(' ').includes(x))&&has(/^(demo|repo|github|case|link|code)$/))return [last.name+' · Available links',last.links]
 if(w.includes("evaluation")&&w.includes("dashboard")&&!w.includes("invoice")&&!w.includes("ocr"))w.push("observability")
 let ranked=index.map((title,i)=>({i,s:w.reduce((s,t)=>s+(title.includes(t)?Math.log(32/index.filter(a=>a.includes(t)).length):0),0)})).sort((a,b)=>b.s-a.s)
 if(!ranked[0].s){last=null;return ['I couldn’t match that to a project. Try a title like “retail sales” or choose Contact Amos.']}
 let top=ranked.filter(a=>a.s===ranked[0].s)
 if(top.length>1){last=null;return ['Several projects match. Pick one or add a keyword.',null,top.slice(0,4).map(a=>docs[a.i].name)]}
 last=docs[top[0].i];return [last.name+'. '+last.info,last.links]
}
let pending=[],recent=[],turn=0
function resetChat(){last=null;pending=[];recent=[];turn++}
function present(d,request=''){
 pending=[];last=d;recent=[d,...recent.filter(x=>x!==d)].slice(0,3)
 const test=/github|repo|code/i.test(request)?/github/i:/demo|live app/i.test(request)?/demo|interactive/i:/case study/i.test(request)?/case study|gallery/i:null
 if(test){
  const found=Object.entries(d.links).filter(([k])=>test.test(k))
  if(found.length)return [d.name+' · '+found[0][0],Object.fromEntries(found)]
  return ['That link isn’t listed for '+d.name+'. Here’s what I have.',d.links]
 }
 return [d.name+'. '+d.info,d.links]
}
function ask(ds){
 last=null;pending=ds.slice(0,4)
 return ['Which project did you mean? Choose a title or say its number.',null,pending.map(d=>d.name)]
}
function compare(a,b){
 pending=[a,b];last=a;recent=[a,b,...recent.filter(x=>x!==a&&x!==b)].slice(0,3)
 return ['1. '+a.name+' — '+a.info+'\n\n2. '+b.name+' — '+b.info,null,[a.name,b.name]]
}
function draft(d){
 const subject='Portfolio enquiry'+(d?' — '+d.name:'')
 const body='Hello Amos,\n\nI’d like to discuss '+(d?d.name:'your work')+'.\n\nMy question is '
 return ['Review the draft in your email app. Nothing has been sent or booked.'+(d?' Topic: '+d.name+'.':''),{'Draft email':'mailto:mwauramos.n@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)}]
}
function lookup(q){
 let prior=last;last=null
 try{
  let [text,links,opts]=route(expandIntent(q))
  return last?[last]:(opts||[]).map(t=>docs.find(d=>d.name===t||d.name.startsWith(t))).filter(Boolean)
 }finally{last=prior}
}
// Channels share these intent boundaries. A refusal never triggers a model call.
function intentBoundary(text){
 const q=text.toLowerCase().replace(/[’]/g,"'")
 if(/\b(?:don'?t|do not|never|no|avoid|stop|without|not|cancel|decline)\b.{0,38}\b(?:contact|email|call|book|booking|schedule|scheduling|reschedule|transfer|send|dial|meeting|appointment|connect|forward|text|message|speak|talk)\b/.test(q))
  return 'refuse'
 // Requests for a transaction or current information are outside the catalogue.
 if(/\b(?:buy|purchase|place an order|order (?:some |new |more )?(?:stock|products|goods)|model (?:airplanes?|planes?|cars?|trains?|kits?)|weather|traffic|opening hours|in stock|live scores|current prices|today.s prices)\b/.test(q)
   || /\b(?:cost|price|rate)s? (?:of|for) (?!your\b|the project\b|a consultation\b|consulting\b|this\b|the demo\b)/.test(q)
   || /\bmy (?:\w+ ){0,2}(?:bill|invoice|balance|order|ticket|prescription|credit card|account)\b/.test(q)
   || /\b(?:current|latest|today.s) .{0,36}\b(?:figures|count|numbers|cases|statistics)\b/.test(q))return 'outside'
 if(/\b(?:job[s]?|vacanc(?:y|ies)|hiring openings|sales tax|tax rate|balance|my account|performance review|prescription|password|my bank|my invoice|my credit score|track my|my order)\b/.test(q))
  return 'outside'
 return ''
}
function expandIntent(s){
 return s.toLowerCase()
 .replace(/\boptical character recognition\b/g,'ocr')
 .replace(/\b(?:medical|clinical|healthcare) (?:named )?entit(?:y|ies)(?: recognition| extraction)?\b/g,'clinical ner')
 .replace(/\bnamed entity recognition\b/g,'ner')
 .replace(/\bdocument (?:retrieval|search|question answering)\b/g,'enterprise document')
 .replace(/\bcustomer retention (?:model(?:ling|ing)?|prediction|risk)\b/g,'customer churn')
 .replace(/\bnew york(?: city)?\b/g,'nyc')
 .replace(/\b(delays|airports|readmissions|defaults|outbreaks)\b/g,m=>m.slice(0,-1))
 .replace(/\b(?:airport|airline) delay\b/g,'flight delay')
 .replace(/\b(?:receipt|invoice|bill) (?:scanning|scanner|reader|processing)\b/g,'invoice ocr')
 .replace(/\b(?:customers?|clients?|subscribers?) (?:leaving|quitting|cancell?ing|attrition)\b/g,'customer churn')
 .replace(/\b(?:photographed|scanned|paper) (?:bills?|receipts?)\b/g,'invoice ocr')
 .replace(/\b(?:churn|attrition) prediction\b/g,'customer churn prediction')
}
function converse(input){
 const boundary=intentBoundary(input)
 if(boundary==='refuse')return ['No action taken.']
 if(boundary==='outside'){last=null;pending=[];return ['I couldn’t match this to a portfolio enquiry. I can help you find a project.',null,null,'outside']}
 let q=input.trim(),l=q.toLowerCase().replace(/[?.!]+$/,'')
 const exact=docs.find(d=>d.name.toLowerCase()===l)
 if(exact)return present(exact)
 if(/^(cancel|never mind|nevermind|forget it|clear topic)$/.test(l)){resetChat();return ['Topic cleared. What would you like to explore?']}
 if(/^(hi|hello|hey|jambo|habari|help)$/.test(l))return ['Karibu! Try “Show me RAG”, pick a project, then ask “Where’s the demo?”']
 if(/^(thanks|thank you)$/.test(l))return ['You’re welcome.']
 if(/\b(don.t|do not|no) (contact|email|call|book|send)\b/.test(l))return ['No action taken.']
 if(/\b(rates?|costs?|pricing|prices?|fees?|availability|hours|how much)\b/.test(l)){
  const matches=lookup(l.replace(/\b(rates?|costs?|pricing|prices?|fees?|availability|hours|how much)\b/g,''))
  if(matches.length===1)present(matches[0])
  return ['I don’t have verified rates or availability. You can ask Amos directly.',null,['Contact Amos']]
 }
 if(/\b(contact|email|human|person|call|hire|meeting|book|appointment|callback|speak to|talk to)\b/.test(l)){
  const topic=l.split(/\b(?:about|regarding|for)\b/).pop()
  if(topic!==l){
   const hits=lookup(topic)
   if(hits.length===1){present(hits[0]);return draft(hits[0])}
   if(hits.length>1)return ask(hits)
   return draft(null)
  }
  return draft(last)
 }
 const ordinal=l.match(/^(?:the |option |number )?(first|second|third|fourth|one|two|three|four|[1-4])(?: one| please)?$/)
 if(ordinal){
  const i=['first','second','third','fourth','one','two','three','four'].indexOf(ordinal[1])
  const d=pending[i<0?Number(ordinal[1])-1:i%4]
  return d?present(d):pending.length?ask(pending):['Please name the project first.']
 }
 if(/^(go back|previous project|the previous one)$/.test(l))return recent.length>1?present(recent[1]):['There isn’t an earlier project in this session.']
 if(/^compare | vs | versus /.test(l)){
  let pair=l.replace(/^compare /,'').split(/ and | with | vs | versus /)
  if(pair.length===2){
   let [a,b]=pair.map(x=>/^(it|this|that)$/.test(x)&&last?[last]:lookup(x))
   if(a.length===1&&b.length===1&&a[0]!==b[0])return compare(a[0],b[0])
  }else if(recent.length>=2&&/^(compare them|compare both|compare the two)$/.test(l))return compare(recent[0],recent[1])
  return ['Please name two projects, for example “Compare retail sales and invoice OCR”.']
 }
 if(/^(tell me more|explain it|more|what does it do|how does it work|summari[sz]e it|what were the results|show results)$/.test(l))return last?present(last):pending.length?ask(pending):['Which project should I explain?']
 let clean=expandIntent(l).replace(/\b(can|could|i|see|you|please|send|show|give|me|the|a|an|its|it|that|this|one|open|find|where|is|for|s|to|of|link|live|app|demo|github|repo|source|code|case study|project|about|tell|more)\b/g,' ').replace(/[^a-z0-9]+/g,' ').trim()
 if(!clean&&/demo|link|code|github|repo|case study|live app/.test(l))return last?present(last,l):pending.length?ask(pending):['Which project do you want a link for?']
 if(pending.length&&clean){
  let options=pending.filter(d=>tokens(clean).every(t=>tokens(d.name).includes(t)))
  if(options.length===1)return present(options[0],l)
 }
 let hits=lookup(clean||l)
 if(hits.length===1)return present(hits[0],l)
 if(hits.length>1)return ask(hits)
 return ['I couldn’t match that confidently. Try a project title or choose Contact Amos.',null,['Contact Amos'],true]
}
function modelReply(ids){
 if(!Array.isArray(ids)||!ids.length||ids.length>3||new Set(ids).size!==ids.length||!ids.every(i=>Number.isInteger(i)&&docs[i]))return null
 return ids.length===1?present(docs[ids[0]]):ask(ids.map(i=>docs[i]))
}


 const response=new Twilio.twiml.VoiceResponse()
 const finish=text=>{response.say(text);response.hangup();return callback(null,response)}
 const valid=n=>/^\+[1-9][0-9]{7,14}$/.test(n||'')
 const enabled=context.ENABLE_TRANSFER==='yes'&&valid(context.AGENT_NUMBER)&&context.AGENT_NUMBER!==event.To&&context.AGENT_NUMBER!==event.From
 if(!valid(context.INBOUND_NUMBER)||context.INBOUND_NUMBER!==event.To||event.Direction!=='inbound')return finish('This line is unavailable.')
 const n=Number(event.step||0)
 if(!Number.isInteger(n)||n<0||n>=12)return finish('Thank you for calling. Goodbye.')
 if(event.mode==='outcome')return finish(event.DialCallStatus==='completed'?'Thank you. Goodbye.':'No one was available. Please use the portfolio contact page.')
 function prompt(words,mode='main',ids=''){
  const action='/voice?step='+(n+1)+'&mode='+mode+'&ids='+ids
  const opts={action,method:'POST',input:['confirm','consent','keys'].includes(mode)?'dtmf':'dtmf speech',numDigits:1,timeout:5,actionOnEmptyResult:true}
  if(opts.input.includes('speech')){opts.language='en-KE';opts.speechTimeout='2'}
  response.gather(opts).say(words)
  return callback(null,response)
 }
 const d=String(event.Digits||''),q=String(event.SpeechResult||'').toLowerCase().slice(0,400).trim()
 const menu='Press 1 for invoice processing, 2 for document search, 3 for evaluation, 0 for contact, or 9 to end.'
 if(n===0)return prompt('Karibu. This is Poom-bah, an automated assistant. Press 1 to allow speech processing by the voice provider, or 2 for keypad only. Avoid sharing personal details.','consent')
 if(d==='9'||/^(stop|goodbye|hang up|end call)[.!?]*$/.test(q))return finish('Goodbye.')
 if(event.mode==='consent'){
  if(d==='1')return prompt('Say a portfolio project or use the keypad. '+menu)
  if(d==='2')return prompt(menu,'keys')
  return finish('No selection received. Goodbye.')
 }
 if(q&&intentBoundary(q))return prompt('No action taken. '+menu,'keys')
 if(event.mode==='confirm'){
  if(d!=='1'||!enabled)return prompt('No transfer made. '+menu,'keys')
  response.dial({timeout:18,timeLimit:300,action:'/voice?step='+(n+1)+'&mode=outcome',method:'POST'}).number(context.AGENT_NUMBER)
  return callback(null,response)
 }
 if(event.mode==='keys'&&d!=='0'){
  const item={'1':1,'2':0,'3':2}[d]
  if(!d)return finish('Goodbye.')
  return prompt((item===undefined?'Please try again.':docs[item].name+'. '+docs[item].info)+' '+menu,'keys')
 }
 if(!q&&!d)return event.mode==='retry'?finish('No input received. Goodbye.'):prompt('Please try again or use the keypad.','retry')
 if(d==='0'||/^agent[.!?]*$/.test(q)||/\b(human|representative|live agent|speak to an agent|contact|person|transfer|appointment|meeting|booking)\b/.test(q)){
  if(enabled)return prompt('Press 1 to request a transfer to the configured representative, or 2 to return.','confirm')
  return prompt('Telephone transfer is unavailable. Please use Contact Amos on the ZENIK portfolio. Nothing has been booked.',event.mode==='keys'?'keys':'main')
 }
 const options=String(event.ids||'').split('-').filter(x=>/^\d+$/.test(x)&&docs[Number(x)]).slice(0,4).map(Number)
 if(options.length&&event.mode==='options')pending=options.map(i=>docs[i])
 if(options.length===1&&event.mode==='topic')last=docs[options[0]]
 const key={'1':'invoice OCR','2':'enterprise document intelligence','3':'AI evaluation'}
 const query=d?(pending.length?d:key[d]||''):q
 if(!query)return prompt('Please choose 1, 2 or 3. Press 0 for contact.')
 let [text,links,choices,miss]=converse(query)
 if(miss)return prompt('I could not identify that project. Try retail sales, invoice processing or customer churn.')
 if(links&&links['Draft email']||choices&&choices.includes('Contact Amos'))return prompt('I cannot arrange that by phone. Press 0 for contact options.')
 if(pending.length)return prompt('Which project? '+pending.map((p,i)=>'Press '+(i+1)+' for '+p.name).join('. '),'options',pending.map(p=>docs.indexOf(p)).join('-'))
 if(last)return prompt(last.name+'. '+last.info+' Say another project, or press 9 to finish.','topic',String(docs.indexOf(last)))
 return prompt(text)
}
