"""Exercise simulated browser recognition failures without requesting an actual microphone."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

page_file=Path(__file__).resolve().parents[2]/'projects/pumba/index.html'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'))
    for width,error in [(320,'network'),(390,'no-result'),(1440,'not-allowed')]:
        p=browser.new_page(viewport={'width':width,'height':780})
        p.route('**/*',lambda r:r.fulfill(path=page_file,content_type='text/html') if r.request.url=='http://localhost/' else r.abort())
        p.add_init_script("""window.SpeechRecognition=class{
          start(){this.onerror({error:'"""+error+"""'})}
          abort(){}
        }""")
        p.on('dialog',lambda d:d.dismiss() if 'Download' in d.message else d.accept())
        p.goto('http://localhost/')
        assert not p.is_visible('#retryLocal')
        p.click('#mic',timeout=4000)
        assert p.is_visible('#retryLocal') == (error!='not-allowed'),p.inner_text('#status')
        if error!='not-allowed':
            p.click('#retryLocal',timeout=4000)
            assert not p.is_visible('#level') and p.is_visible('#retryLocal')
        else:
            assert 'Allow microphone' in p.inner_text('#status')
        assert p.evaluate('document.documentElement.scrollWidth')<=width
        p.click('#reset',timeout=4000)
        assert not p.is_visible('#retryLocal')
        p.close()
        print(width,error,'passed')
