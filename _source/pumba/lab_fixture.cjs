const vm=require('node:vm'), fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync('public/index.html','utf8').split('<script>')[1]
const nodes={},$=id=>nodes[id]??={append(){}}
const ctx={crypto:require('node:crypto').webcrypto,document:{createElement:()=>({append(){},style:{}})},window:{},location:{hash:''},$,assert,performance,clearTimeout,setTimeout,confirm:()=>true,stop(){},endCall(){}}
const report=vm.runInNewContext(src.slice(0,src.indexOf('const $='))+'let last=null;'+src.slice(src.indexOf('function tokens'),src.indexOf('function choices'))+fs.readFileSync('lab.js','utf8')+`
$('#capture').onclick()
assert.equal(attempts[0].kind,'unsupported')
window.SpeechRecognition=class {start(){this.onerror({error:'not-allowed'})}abort(){}}
$('#capture').onclick()
assert.equal(attempts[1].kind,'not-allowed')
window.SpeechRecognition=class {start(){this.onresult({results:[]})}abort(){}}
$('#capture').onclick()
assert.equal(attempts[2].kind,'empty')
for(let [ref] of prompts){
 window.SpeechRecognition=class {start(){this.onresult({results:[[{transcript:ref}]]})}abort(){}}
 $('#capture').onclick()
}
assert.equal(total().correct_routes,12)
assert.equal(total().attempts,15)
const snap=exportData()
$('#clear').onclick()
assert.notEqual(snap.session,trial)
assert.equal(total().attempts,0)
snap`,ctx)
process.stdout.write(JSON.stringify(report))
