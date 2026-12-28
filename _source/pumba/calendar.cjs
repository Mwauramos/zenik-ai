const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
new vm.Script(fs.readFileSync('Pumba-Receptionist.html','utf8').split('<script>')[1].split('</script>')[0])
const script=fs.readFileSync('calendar.js','utf8')
vm.runInNewContext(script.slice(0,script.indexOf('let view='))+`
const now=Date.parse('2026-12-28T08:00:00+03:00')
const a=localCalendar({op:'list'},now).available
assert.equal(a.length,60)
assert.equal(clock(a[0]),'09:00')
const data={op:'request',slot:a[0],topic:1}
let r=localCalendar(data,now).rows[0]
assert.throws(()=>ics(r))
assert.throws(()=>localCalendar(data,now))
localCalendar({op:'confirm',id:r.id},now)
assert.ok(ics(r).includes('DTSTART:20261228T060000Z\\r\\nDTEND:20261228T063000Z'))
assert.ok(localCalendar({op:'cancel',id:r.id},now).available.includes(a[0]))
assert.throws(()=>localCalendar({op:'confirm',id:r.id},now))
console.log('Calendar preview and UTC export passed')
`,{assert,location:{hostname:''},docs:Array(31)})
