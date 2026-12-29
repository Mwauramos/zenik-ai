"""Replay public LibriSpeech clips through the real web worker, offline. No microphone."""
import argparse, hashlib, io, json, re, base64, os
from pathlib import Path
import pyarrow.parquet as pq
import soundfile as sf
from playwright.sync_api import sync_playwright

def words(text):
    return re.findall("[a-z0-9]+",text.lower().replace("'",""))
def distance(a,b):
    prev=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        row=[i]
        for j,y in enumerate(b,1):
            row.append(min(prev[j]+1,row[-1]+1,prev[j-1]+(x!=y)))
        prev=row
    return prev[-1]

def run(cache):
    worker=Path(__file__).parent/'public/transcribe.js'
    clips=cache/'speech.parquet'
    rows=pq.read_table(clips).to_pylist()
    counts={'clips':len(rows),'speakers':len({r['speaker_id'] for r in rows}),'words':0,'errors':0,'exact':0}
    used=set()
    def serve(route):
        url=route.request.url
        if url=='http://localhost/':
            return route.fulfill(body='<title>Offline replay</title>',content_type='text/html')
        if url=='http://localhost/transcribe.js':
            return route.fulfill(path=worker,content_type='text/javascript')
        for prefix,folder in [('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/',cache),('https://huggingface.co/Xenova/whisper-tiny.en/resolve/main/',cache/'whisper')]:
            if url.startswith(prefix):
                path=(folder/url[len(prefix):]).resolve()
                if path.is_relative_to(folder.resolve()) and path.is_file():
                    used.add(path)
                    return route.fulfill(path=path,headers={'Access-Control-Allow-Origin':'*'})
        route.abort()
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'))
        counts['chromium']=b.version
        ctx=b.new_context()
        ctx.route('**/*',serve)
        page=ctx.new_page()
        page.goto('http://localhost/')
        page.evaluate("""async()=>{
          const w=new Worker('/transcribe.js')
          window.ask=data=>new Promise((resolve,reject)=>{
            const timer=setTimeout(()=>reject(Error('worker timeout')),90000)
            w.onerror=e=>reject(Error(e.message))
            w.onmessage=({data:d})=>{if('progress' in d)return;clearTimeout(timer);d.error?reject(Error('worker failed')):resolve(d)}
            w.postMessage(data)
          })
          await ask({id:0})
        }""")
        for i,r in enumerate(rows,1):
            audio,rate=sf.read(io.BytesIO(r['audio']['bytes']),dtype='float32')
            assert rate==16000 and audio.ndim==1
            result=page.evaluate("async ([id,s])=>ask({id,audio:new Float32Array(Uint8Array.from(atob(s),v=>v.charCodeAt(0)).buffer)})",[i,base64.b64encode(audio.tobytes()).decode()])
            ref=words(r['text'])
            err=distance(ref,words(result['text']))
            counts['words']+=len(ref)
            counts['errors']+=err
            counts['exact']+=int(not err)
        b.close()
    counts['wer']=counts['errors']/counts['words']
    counts['input_sha256']={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(used|{clips,worker})}
    return counts

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('cache',type=Path)
    print(json.dumps(run(parser.parse_args().cache),indent=2))
