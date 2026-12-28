import qt,slicer
w=slicer.qSlicerWebWidget()
w.show()
w.setUrl('http://127.0.0.1:8134/index.html')
i=0
def run():
 global i
 w.resize([320,390,1280][i//2],850)
 w.evalJS("""(function(){hostedOverride=true;document.querySelector('#theme').value='%s';paint();})()"""%['Light','Dark'][i%2])
 qt.QTimer.singleShot(250,check)
def check():
 global i
 w.evalJS("""(function(){try{
 preview=[];navigate('chat');let ok=docs.filter(d=>route(d.name)[1]!==d.links).map(d=>d.name);
 for(let [q,m] of [['Kenya health RAG','Surveillance'],['invoice OCR','Invoice'],['AI evaluation','Observability'],['retail sales','Retail'],['RAG','Which'],['what is the price','verified'],['book a meeting','draft'],['pizza','couldn’t']]){
 send(q);if(!$('#log').lastChild.textContent.includes(m))ok.push(q)}
 $('#reset').click();$('#quick button').click();if(document.querySelectorAll('.msg a').length!==3)ok.push('links');
 window.confirm=()=>true;
 window.SpeechRecognition=class {start(){this.onresult({results:[[{transcript:'retail sales'}]]});this.onend()} abort(){}};
 $('#mic').click(); if(field.value!=='retail sales'||$('#log').children.length!==3)ok.push('mic');
 window.SpeechRecognition=class {start(){this.onerror();this.onend()}};
 $('#mic').click();if(!$('#status').innerText.includes('typing'))ok.push('error');
 $('#reset').click();$('#quick button').click();
 $('#lab').open=true
if(distance(words('one two three'),words('one two four five'))!==2)ok.push('distance')
window.SpeechRecognition=class {start(){this.onerror({error:'not-allowed'})} abort(){}}
$('#capture').click()
if(total().attempts!==1||total().completed!==0)ok.push('denied')
for(const [ref,expected] of prompts){
 window.SpeechRecognition=class {start(){this.onresult({results:[[{transcript:ref}]]});this.onend()} abort(){}}
 $('#capture').click()
 if(!classify(ref).startsWith(expected))ok.push(expected)
}
if(exportData().version!==4||exportData().attempts.length!==13||JSON.stringify(exportData()).includes('Show me the invoice demo'))ok.push('export')
const prev=trial
if(total().correct_routes!==12||total().word_error_rate!==0||total().attempts!==13)ok.push('summary')
$('#clear').click()
if(prev===trial)ok.push('trial-reuse')
if(total().attempts!==0)ok.push('clear')

 
if(!classify('invoice evaluation dashboard').startsWith('Invoice'))ok.push('invoice')
window.SpeechRecognition=class {start(){this.onresult({results:[[{transcript:'retail sales'}]]})} abort(){}}
$('#capture').click()
if(total().correct_routes!==0||total().word_error_rate!==1)ok.push('mismatch')
$('#clear').click()

 $('#lab').open=false;$('#reset').click()
 send('RAG');send('second');send('demo')
 if(!$('#log').lastChild.innerText.includes('Enterprise'))ok.push('rag')
 send('invoice OCR');send('Can I see the code?')
 if(!$('#log').lastChild.innerText.includes('GitHub'))ok.push('github')
 send('contact Amos')
 if(!$('#log').lastChild.querySelector('a').href.includes('Invoice'))ok.push('draft')
 $('#reset').click()
 if(last||recent.length||pending.length)ok.push('reset')
 window.scrollTo(0,0)
 send('book a meeting')
 if(!$('#log').lastChild.querySelector('button'))ok.push('calendar-link')
 navigate('book')
 if(!$('#timeList').children.length)ok.push('no-time')
 $('#timeList button').click();$('#request').click()
 if(!state.rows.length||state.rows[0].state!=='pending')ok.push('request')
 navigate('manage')
 $('#records button').click()
 if(state.rows[0].state!=='confirmed')ok.push('confirm')
 if(!ics(state.rows[0]).includes('BEGIN:VEVENT'))ok.push('export')
 $('#records').querySelectorAll('button')[1].click()
 if(state.rows[0].state!=='cancelled')ok.push('cancel')
 navigate('chat');$('#reset').click();window.scrollTo(0,0)
 
 document.getElementById("lab").open=true;refresh();window.scrollTo(0,0)
 console.error('QA_RESULT '+[innerWidth,document.documentElement.scrollWidth,$('#theme').value,ok.length,ok].join('-'))
 }catch(e){console.error('QA_ERROR '+e)}})()""")
 qt.QTimer.singleShot(250,save)
def save():
 global i
 w.grab().save('/tmp/pumba%d.png'%i)
 i+=1
 if i==6:slicer.app.exit();return
 run()
qt.QTimer.singleShot(2200,run)
