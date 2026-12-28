from pathlib import Path
import json
s=Path('desk.html').read_text(encoding='utf-8').replace('CATALOG_DATA',json.dumps(json.loads(Path('catalog.json').read_text(encoding='utf-8'))).replace('<',r'\u003c'))
s=s.replace('LOCAL_JS',Path('local-voice.js').read_text(encoding='utf-8'))
s=s.replace('INPUT_JS',Path('input.js').read_text(encoding='utf-8'))
s=s.replace('DIALOGUE_JS',Path('dialogue.js').read_text(encoding='utf-8')).replace('CHAT_JS',Path('chat.js').read_text(encoding='utf-8'))
s=s.replace('</header>', '</header>'+Path('panel.html').read_text(encoding='utf-8'))
s=s.replace('function stop(){','function stop(){if(listening)finish("cancelled");').replace("$('#reset').click()","").replace('</script>',Path('lab.js').read_text(encoding='utf-8')+"\n$('#reset').click()\n</script>")
s=s.replace("$('#reset').onclick=()=>{stop();","$('#reset').onclick=()=>{$('#clear').click();stop();")
s=s.replace('</style>',Path('calendar.css').read_text(encoding='utf-8')+'</style>').replace('</header>','</header>'+Path('calendar.html').read_text(encoding='utf-8')).replace("</script>",Path('calendar.js').read_text(encoding='utf-8')+Path('voice-mode.js').read_text(encoding='utf-8')+"</script>")
Path('Pumba-Receptionist.html').write_bytes(s.encode())
# Each invocation gets independent dialogue state.
phone=Path('phone.js').read_text(encoding='utf-8')
engine=s.split('<script>')[1].split('const $=')[0]+'let last=null;\n'+s[s.index('function tokens'):s.index('function choices')]
Path('pumba-phone.js').write_bytes(phone.replace(' const response=',engine+'\n const response=',1).encode())
# Static deployment has no API, even when a web server uses 127.0.0.1.
import re,base64,hashlib
from urllib.parse import urlsplit
for doc in json.loads(Path('catalog.json').read_text(encoding='utf-8')):
    for url in doc['links'].values():
        parsed=urlsplit(url)
        if parsed.scheme!='https' or not parsed.hostname or parsed.username or parsed.password:
            raise ValueError('Unexpected link')
preview=s.replace("const hosted=location.hostname==='127.0.0.1'&&location.protocol==='http:'","const hosted=false").replace("engine.disabled=location.hostname!=='127.0.0.1'","engine.disabled=true")
preview=preview.replace('Open with launch.py to enable Ollama.','Public preview · Session-only calendar · Catalogue routing.').replace('Local scheduling demo','Temporary demo')
preview=preview.replace('Admin</button>','Demo admin</button>')
preview=preview.replace("if(out[3]===true&&engine.value==='model'){","if(false){")
preview=re.sub(r' if\(false\)\{.*?\n \}\n if\(out\[3\]\)',r' if(out[3])',preview,flags=re.S)
preview=re.sub(r'  if\(hosted\)\{.*?\}else state=localCalendar',r'  state=localCalendar',preview,flags=re.S)
assert "fetch(" not in preview and "const hosted=false" in preview
script=preview.split('<script>')[1].split('</script>')[0].replace('\r\n','\n')
digest=base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
policy=f"default-src 'none'; script-src 'sha256-{digest}'; img-src data:; style-src 'unsafe-inline'; connect-src 'none'; worker-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'"
preview=preview.replace('<title>',f'<link rel="icon" href="data:,"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="{policy}"><title>')
Path('public').mkdir(exist_ok=True)
Path('public/index.html').write_bytes(preview.encode())
