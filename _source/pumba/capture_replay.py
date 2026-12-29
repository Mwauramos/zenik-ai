"""Offline browser integration test with prerecorded audio and a Chromium virtual input."""
from pathlib import Path
import argparse, hashlib, json, os, subprocess, tempfile, re
import pyarrow.parquet as pq
from playwright.sync_api import sync_playwright

SITE = Path(__file__).resolve().parents[2] / "projects/pumba"


def replay(cache, index):
    clip = pq.read_table(cache / 'speech.parquet').slice(index, 1).to_pylist()[0]
    def serve(route):
        for prefix, folder in [('http://localhost/',SITE),('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/',cache),('https://huggingface.co/Xenova/whisper-tiny.en/resolve/main/',cache/'whisper')]:
            if route.request.url.startswith(prefix):
                name=route.request.url[len(prefix):] or 'index.html'
                path=(folder/name).resolve()
                if path.is_relative_to(folder.resolve()) and path.is_file():
                    return route.fulfill(path=path,headers={'Access-Control-Allow-Origin':'*'})
        route.abort()
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        wav=Path(tmp)/'source.wav'
        subprocess.run(['ffmpeg','-loglevel','error','-i','pipe:0','-af','adelay=500,apad=pad_dur=3','-ar','48000','-ac','1',str(wav)],input=clip['audio']['bytes'],check=True)
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture='+str(wav)])
        ctx=b.new_context(permissions=['microphone'])
        ctx.route('**/*',serve)
        page=ctx.new_page()
        page.on('dialog',lambda d:d.accept())
        page.goto('http://localhost/')
        page.click('#localVoice')
        page.locator('#localNote').filter(has_text='Whisper ready').wait_for(timeout=90000)
        page.click('#mic')
        page.wait_for_selector('#level:visible',timeout=8000)
        page.wait_for_selector('#sendVoice:visible',timeout=60000)
        text=page.input_value('form input')
        assert text.strip() and not page.is_visible('#level')
        assert text not in page.inner_text('#log')
        page.click('#sendVoice')
        page.locator('#log').filter(has_text=text).wait_for(timeout=8000)
        norm=lambda x:re.sub('[^a-z0-9]','',x.lower())
        return dict(row=index,chromium=b.version,review_and_send=True,normalized_match=norm(clip['text'])==norm(text),
                    input_sha256=hashlib.sha256(clip['audio']['bytes']).hexdigest())


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('cache',type=Path)
    cache=parser.parse_args().cache.resolve()
    print(json.dumps([replay(cache,i) for i in (23,24,27)],indent=2))
