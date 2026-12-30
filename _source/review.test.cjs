const {test}=require('node:test')
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const folder='projects/enterprise-document-intelligence-rag/'
const page=fs.readFileSync(folder+'review.html','utf8')
const script=fs.readFileSync(folder+'review.js','utf8')
test('the worksheet is linked, self-contained and has eight unique questions',()=>{
 assert.ok(fs.readFileSync(folder+'index.html','utf8').includes('href="review.html"'))
 assert.ok(page.includes("default-src 'none'"))
 for(const file of ['review.js','review.css'])assert.ok(page.includes('"'+file+'"')&&fs.existsSync(folder+file))
 const rows=JSON.parse(script.split('const prompts=')[1].split('const fields=')[0])
 assert.deepEqual(rows.map(r=>r[0]),Array.from({length:8},(_,i)=>'KE-0'+(i+1)))
 assert.equal(new Set(rows.map(r=>r[1])).size,8)
})
test('validation requires evidence, and guards against formula-like notes',()=>{
 const context=vm.createContext({URL})
 vm.runInContext(script.slice(script.indexOf('function issue('),script.indexOf('const steps=')),context)
 const row={verdict:'supported',value:'-0.3',unit:'test',source_url:'https://example.org',vintage:'test',reason:'fixture'}
 assert.equal(context.issue(row),'')
 for(const [key,value] of Object.entries({value:'NaN',unit:'',source_url:'http://example.org',vintage:'',reason:'=1+1'})){
  assert.ok(context.issue({...row,[key]:value}))
 }
 assert.equal(context.issue({verdict:'abstain',reason:'fixture'}),'')
})
