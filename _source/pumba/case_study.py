from pathlib import Path
from html import escape
import json
data=json.loads(Path('evidence/p7-review.json').read_text(encoding='utf-8'))
docs=json.loads(Path('catalog.json').read_text(encoding='utf-8'))
def label(x):
    return escape(docs[x]['name'] if type(x)==int else {'miss':'Decline to match','clarify':'Ask for clarification','rates':'Explain pricing limits','draft':'Offer an email draft','calendar':'Offer demo calendar','refuse':'Respect refusal'}.get(x,x))
html="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pumba | Testing a voice receptionist</title>
<style>
:root{color-scheme:light dark;--bg:#f4f6f1;--paper:white;--ink:#102f2d;--line:#d0dfda;--teal:#006953;--rust:#963315}
@media(prefers-color-scheme:dark){:root{--bg:#091a19;--paper:#122927;--ink:#eef9f4;--line:#31504a;--teal:#86ebce;--rust:#ffb79a}}
*{box-sizing:border-box}body{background:var(--bg);color:var(--ink);font:17px/1.6 system-ui;margin:0 auto;max-width:940px;padding:24px 5% 60px}header{padding:34px 0 22px}small{font-weight:700;letter-spacing:2px;color:var(--teal)}h1{font-size:clamp(32px,5vw,58px);letter-spacing:-.04em;line-height:1.05;margin:16px 0}h2{line-height:1.25;margin-top:34px}p{max-width:72ch}section,details{border:1px solid var(--line);background:var(--paper);border-radius:18px;padding:22px;margin:16px 0}section{background:#073d35;color:white}section b{color:#99f6cf;font-size:42px}progress{display:block;width:100%;accent-color:var(--teal);height:14px}article{padding:8px 0}summary{cursor:pointer;font-weight:650}li{padding:12px 0;border-top:1px solid var(--line)}em{color:var(--rust);font-style:normal}a{color:var(--teal)}
</style><header><small>ZENIK.AI &nbsp; / &nbsp; APPLIED AI</small><h1>Pumba, a voice receptionist for 31 portfolio projects</h1>
<p>Can visitors find the right demo when they don’t know the project’s name? I built a receptionist that searches a catalogue, keeps track of follow-up questions and lets visitors try a booking workflow.</p></header>
<section><b>34 / 40</b><br>Scripted conversations reached the expected destination, up from 22 on the same 40 scripts. Real speech accuracy remains unmeasured.</section>
<h2>Where context helped</h2>
<p>Ask for “RAG” and Pumba offers two projects. Choose “the second one”, then ask for its demo. Pumba keeps the selected title and retrieves its saved link. For a meeting request it offers a temporary calendar and a draft email. Neither sends an invitation.</p>
<h2>What the tests showed</h2>
<p>I added recognition of longer project descriptions and checks for unrelated requests. The new router passed 48 development scripts and 40 earlier challenge scripts after tuning. Here are the results on a separate set of 40 scripts I wrote before making those changes.</p>"""
for key,title in zip(['project','followup','clarification','unsupported','action'],['Project discovery','Follow-up questions','Ambiguous requests','Unrelated requests correctly declined','Contact, scheduling and refusal']):
    n,total=data['summary'][key]
    html+=f'<article>{title} &nbsp; <strong>{n}/{total}</strong><progress aria-label="{title}" max="{total}" value="{n}"></progress></article>'
html+="""<h2>When a keyword points the wrong way</h2><p>A question about sales at a shop led to the retail dashboard. A request to apply for a credit card opened a risk project. Three specific project requests prompted clarification, and a request for available RAG projects got no match. The six missed cases below show what needs work.</p>"""
for passed in (False,True):
    html+='<details><summary>'+('34 correct outcomes' if passed else '6 missed outcomes')+'</summary><ol>'
    for r in data['results']:
        if r['pass']!=passed:continue
        html+='<li><strong>'+escape(' → '.join(r['messages']))+'</strong><br>Expected '+label(r['expected'])
        if not passed:html+='<br><em>Returned '+label(r['actual'])+'</em>'
        html+='</li>'
    html+='</ol></details>'
html+="""<h2>Scope and evidence</h2><p>The test checks the final route per script. I used scripted English prompts and catalogue-based labels without independent human review. The results cover the text router with the model switched off. Browser speech, Kenyan accents, live calls and transfers need separate trials.</p>
<p>The static preview uses an in-memory calendar. The local Python version uses SQLite and an optional Ollama connection. A separate Twilio handler was tested with simulated events. Eight simultaneous requests for one slot produced a single local reservation.</p><p><a href="https://mwauramos.github.io/zenik-ai/">Amos Mwaura · ZENIK.AI portfolio</a></p></html>"""
Path('public/case-study.html').write_bytes(html.replace('<section>','<p><a href="index.html">Try the interactive demo →</a> · <a href="index.html#lab">Test your microphone</a> · <a href="https://github.com/Mwauramos/zenik-ai/tree/main/_source/pumba">GitHub</a></p><section>').encode())
Path('Pumba-Case-Study.html').write_bytes(html.replace('<section>','<p><a href="Pumba-Receptionist.html">Try the interactive demo →</a> · <a href="index.html#lab">Test your microphone</a> · <a href="https://github.com/Mwauramos/zenik-ai/tree/main/_source/pumba">GitHub</a></p><section>').encode())
