"""Build the public receptionist from portfolio cards, preserving the frozen evaluation."""
from html import unescape
from pathlib import Path
import ast, hashlib, json, re, shutil, subprocess, sys, tempfile
from urllib.parse import urljoin, urlsplit

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
BASE = 'https://mwauramos.github.io/zenik-ai/'
OUT = ROOT / 'projects/pumba'
def catalogue():
    cards = re.findall(r'<article class="project-card .*?</article>', (ROOT/'index.html').read_text(encoding='utf8'), re.S)
    docs = []
    for card in cards:
        name, info = re.search(r'<h3>(.*?)</h3><p>(.*?)</p>', card, re.S).groups()
        pairs = re.findall(r'href="([^"]+)"[^>]*>([^<>]+)<span',card)
        links = {unescape(label.strip()):urljoin(BASE,unescape(url)) for url,label in pairs}
        if 'GitHub' not in links or len(links)!=len(pairs):
            raise ValueError(name)
        for url in links.values():
            loc = urlsplit(url)
            if loc.scheme!='https' or not (loc.hostname in ('mwauramos.github.io','github.com') or loc.hostname.endswith('.streamlit.app')):
                raise ValueError(url)
        docs.append(dict(name=unescape(name),info=unescape(info),links=links))
    if not docs or len(docs)!=len(set(d['name'] for d in docs)) or len(docs)!=(ROOT/'index.html').read_text(encoding='utf8').count('<article'):
        raise ValueError('Missing or duplicated project cards')
    return docs

def replace(path, *pairs):
    src=path.read_text(encoding='utf8')
    for old,new in pairs:
        if old not in src: raise ValueError(old)
        src=src.replace(old,new)
    path.write_text(src,encoding='utf8')

def build():
    docs=catalogue()
    with tempfile.TemporaryDirectory() as tmp:
        d=Path(tmp)
        for f in HERE.iterdir():
            if f.suffix in ('.html','.js','.css') or f.name=='build.py':
                shutil.copy(f,d/f.name)
        (d/'catalog.json').write_text(json.dumps(docs),encoding='utf8')
        desk=d/'desk.html'
        old=next(line for line in desk.read_text(encoding='utf8').splitlines() if 'if(has(/^rag$/' in line)
        replace(desk,('31 projects',f'{len(docs)} projects'),('Kenya health RAG','Document RAG'),
                (old,''),('Math.log(32/', 'Math.log((docs.length+1)/'))
        replace(d/'dialogue.js',("return s.toLowerCase()",r"""return s.toLowerCase()
 .replace(/\b(?:kenya health surveillance|surveillance rag|clinical ner|chest x[ -]?ray)\b/g,'archivedproject')
 .replace(/\b(?:health facility map|facility atlas|facility map)\b/g,'kenya health facility atlas')
 .replace(/\b(?:atlas|research assistant)\b(?!.*facility)/g,(m,offset,line)=>/facility/i.test(line)?m:'health research assistant')
 .replace(/\b(?:weekend hours|r shiny|weekend study)\b/g,'weekend opening')
 .replace(/\b(?:document retrieval|document search|document rag)\b/g,'document intelligence rag')
 .replace(/\b(?:hypertension map|diagnosis map)\b/g,'kenya diagnosis map')
 .replace(/\b(?:airline delays|airport delays)\b/g,'flight delay')
 .replace(/\b(?:power bi sales|retail performance)\b/g,'retail sales')"""),
        ("let prior=last;last=null","if(expandIntent(q).includes('archivedproject'))return []\n let prior=last;last=null"),
        ("/demo|interactive/i","/demo|interactive|live report|report pdf|read report/i"),
        ('pick a project, then ask','then ask'))
        replace(desk, ('<details id="fallback">', '<button hidden id="retryLocal">Try on-device recognition</button><details id="fallback">'),
                ('function stop(){stopProbe();', "function stop(){$('#retryLocal').hidden=true;stopProbe();"))
        replace(d/'input.js', ('function issue(e){', """const retryLocal=$('#retryLocal')
retryLocal.onclick=()=>{if(!decoder)localButton.click()}
function issue(e){
 const key=e&&(e.error||e.name)||e
 retryLocal.hidden=!!decoder||!['no-result','network','service-not-allowed','unsupported','language-not-supported','timeout','no-speech'].includes(key)"""),
                ("$('#status').textContent=speechIssue(e)", """$('#status').textContent=retryLocal.hidden?speechIssue(e):'No transcript from the browser. Try on-device recognition or use device dictation below.'"""))
        replace(d/'local-voice.js', ("localNote.textContent='Loading Whisper… No microphone access yet.'", """$('#fallback').open=false
 $('#status').textContent='Preparing on-device recognition…'
 localNote.textContent='Loading Whisper… No microphone access yet.'"""),
                ("localNote.textContent=note", "localNote.textContent=note;$('#status').textContent=note"),
                ("$('#status').textContent='Local voice ready.'", "$('#status').textContent='Ready. Choose Dictate one message or Start voice conversation.'"))
        shutil.copyfile(d/'catalogue-lab.js',d/'lab.js')
        replace(d/'panel.html', ('<div id="support"', '<div class="row"><button id="trialLocal">Use on-device Whisper</button><button id="trialLoad" hidden>Load Whisper on this device</button></div><div id="support"'),
            ('Your browser may send audio to its speech provider.', 'Browser recognition may send speech to a provider. Whisper processes speech locally after download. Save and clear the test before switching methods.'))
        replace(d/'local-voice.js',("resetDecoder('Browser recognition selected.');return","resetDecoder('Browser recognition selected.');refresh();return"),
            ("localNote.textContent=note;","localNote.textContent=note;refresh();"),
            ("w.postMessage({})","w.postMessage({});refresh()"),
            ("localReady=true","localReady=true;if(!attempts.length&&!listening)labLocal=true;refresh()"))
        replace(d/'lab.js',('Invoice Document','Invoice Intelligence'),
                ('Find Kenya health surveillance','Show me the facility map'),
                ('Kenya Health Surveillance','Kenya Health Facility Atlas'),
                ('Enterprise Document','Document Intelligence'),('Olist E-commerce Data','Olist Data'))
        lab=d/'lab.js'
        prompts=ast.literal_eval(lab.read_text(encoding='utf8').split("const prompts=",1)[1].split("function classify")[0].strip())
        manifest=dict(prompts=prompts, titles=[doc["name"] for doc in docs])
        manifest["build"]="catalogue-"+hashlib.sha256(json.dumps(manifest).encode()).hexdigest()[:12]
        replace(lab,("pumba-8",manifest["build"]))
        subprocess.run([sys.executable,'build.py'],cwd=d,check=True)
        subprocess.run(['node',str(HERE/'current.cjs'),str(d)],check=True)
        from speech_report import combine
        session = json.loads(subprocess.check_output(['node',str(HERE/'lab_fixture.cjs')],cwd=d))
        if combine([session], manifest)['routing'] != 1:
            raise ValueError('Speech export failed fixture replay')
        (HERE/'current-trial.json').write_text(json.dumps(manifest, indent=2)+'\n', encoding='utf8')
        OUT.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(d/'public/index.html',OUT/'index.html')
        study=OUT/'case-study.html'
        shutil.copyfile(HERE/'public/case-study.html',study)
        replace(study,('Real speech accuracy remains unmeasured.', 'A separate replay through the browser transcription worker recorded 149 word edits across 1,150 words (13.0% word error rate). Twenty of 73 clips matched exactly. These LibriSpeech clips feature one reader. In a separate virtual microphone check, all three clips reached review and send. Two transcripts matched after normalization. Physical devices, accents and project names still need live testing. <a href="https://github.com/Mwauramos/zenik-ai/tree/main/_source/pumba#speech-replay">Replay method</a>'),('for 31 portfolio projects',f'for {len(docs)} portfolio projects'),
                ('Scripted conversations reached','On the earlier 31-project catalogue, scripted conversations reached'),
                ('Where context helped','How to try it'),
                ('Ask for “RAG” and Pumba offers two projects. Choose “the second one”, then ask for its demo.', 'Ask for “document RAG”, then ask “Where is the demo?”'),
                ('What the tests showed','What the earlier catalogue tests showed'))

if __name__=='__main__': build()
