import qt,slicer
w=slicer.qSlicerWebWidget()
w.resize(1280,850)
w.show()
w.setUrl('http://127.0.0.1:8135/')
def start():
 w.evalJS("""(async function(){
 try{
 const ready=async()=>{for(let i=0;i<50&&busy;i++)await new Promise(done=>setTimeout(done,30));if(busy)throw Error('busy')}
 window.confirm=()=>true
 await send('invoice OCR')
 await send('book a meeting')
 $('#log').lastChild.querySelector('button').click()
 await ready()
 if($('#subject').value!='1')throw Error('context')
 $('#timeList button').click();$('#request').click();await ready()
 if(state.rows[0].state!=='pending')throw Error('request')
 navigate('manage');await ready()
 $('#records button').click();await ready()
 if(state.rows[0].state!=='confirmed')throw Error('confirm')
 if(!ics(state.rows[0]).includes('BEGIN:VEVENT'))throw Error('ics')
 $('#records').querySelectorAll('button')[1].click();await ready()
 if(state.rows[0].state!=='cancelled')throw Error('cancel')
 fetch('/result/passed')
 }catch(e){fetch('/result/'+e)}})()""")
 qt.QTimer.singleShot(3000,done)
def done():
 w.grab().save('/tmp/hostcal.png')
 slicer.app.exit()
qt.QTimer.singleShot(2400,start)
