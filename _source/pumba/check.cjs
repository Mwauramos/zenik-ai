const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('Pumba-Receptionist.html','utf8').split('<script>')[1];
const lab=fs.readFileSync('lab.js','utf8');
vm.runInNewContext(s.slice(0,s.indexOf('const $='))+'let last=null;'+s.slice(s.indexOf('function tokens'),s.indexOf('function choices'))+lab.slice(0,lab.indexOf('function refresh'))+`
for(let d of docs)assert.equal(classify(d.name),d.name)
for(let [q,label] of prompts)assert.ok(classify(q).startsWith(label),q)
assert.equal(classify('invoice evaluation dashboard'),docs[1].name)
assert.equal(classify('RAG'),'clarify')
assert.equal(classify('unknown subject'),'unmatched')
assert.equal(distance([],['a']),1)
assert.equal(distance(['a'],[]),1)
assert.equal(distance(words('One TWO.'),words('one two')),0)
assert.equal(distance(words('one two three'),words('one two four five')),2)
console.log('Passed 31 titles, 12 prompts, 3 routing controls and 4 edit distance tests')
`,{assert,console,crypto:require('node:crypto').webcrypto})
