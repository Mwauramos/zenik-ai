import unittest,base64,hashlib
from pathlib import Path
from legacy_v3 import combine

class Release(unittest.TestCase):
 def test_static(self):
  s=Path('public/index.html').read_text(encoding='utf-8')
  for text in ['fetch(',"'/calendar'",'/match','localStorage','sessionStorage','AGENT_NUMBER','TWILIO_AUTH_TOKEN']:self.assertNotIn(text,s)
  self.assertIn("connect-src 'none'",s)
  self.assertIn('const hosted=false',s)
  self.assertNotIn('Brave',s)
  self.assertIn('Karibu, I’m Pumba.</h1>',s)
  self.assertNotIn('Poom-bah',s.split('<script>')[0])
  code=s.split('<script>')[1].split('</script>')[0]
  self.assertIn('sha256-'+base64.b64encode(hashlib.sha256(code.encode()).digest()).decode(),s)
 def test_speech(self):
  a=dict(version=3,locale_requested='en-KE',attempts=[dict(prompt=1,kind='timeout')],runs=[])
  self.assertIsNone(combine([a])['wer'])
  b=dict(a,attempts=[dict(prompt=1,kind='recognized')],runs=[dict(prompt=1,count=5,errors=1,correct=1)])
  c=combine([a,b]);self.assertEqual((c['wer'],c['routing'],c['correct_per_attempt']),(.2,1,.5))
  with self.assertRaises(ValueError):combine([dict(b,runs=[])])
