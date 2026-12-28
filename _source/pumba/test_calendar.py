import unittest,tempfile,threading,json,http.client
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import schedule_db as cal
from launch import Page,ThreadingHTTPServer

class Calendar(unittest.TestCase):
 def setUp(self):
  tmp=tempfile.TemporaryDirectory()
  self.addCleanup(tmp.cleanup)
  self.path=Path(tmp.name)/'demo.sqlite3'
  self.now=int(cal.datetime(2026,12,28,8,0,tzinfo=cal.EAT).timestamp()*1000)
  self.t=self.go()['available'][0]
 def go(self,op='list',**kw):
  return cal.handle(self.path,dict(op=op,**kw),self.now)
 def reserve(self):
  return self.go('request',slot=self.t,topic=1)['rows'][0]['id']
 def test_hours(self):
  a=self.go()['available']
  self.assertEqual(len(a),60)
  self.assertEqual(self.t-self.now,3600000)
  self.assertTrue(all(cal.datetime.fromtimestamp(s/1000,cal.EAT).weekday()<5 for s in a))
 def test_invalid(self):
  for s,t in [(self.t-1,1),(self.t,True),(self.t,31),(self.t+14*86400000,1),(self.t,-2)]:
   with self.assertRaises(ValueError):self.go('request',slot=s,topic=t)
 def test_double(self):
  def try_slot(_):
   try:return self.reserve()
   except ValueError:return None
  with ThreadPoolExecutor(8) as pool:self.assertEqual(sum(bool(x) for x in pool.map(try_slot,range(8))),1)
  self.assertEqual(len(self.go()['rows']),1)
 def test_approve_cancel(self):
  ref=self.reserve()
  self.assertNotIn(self.t,self.go()['available'])
  self.assertEqual(self.go('confirm',id=ref)['rows'][0]['state'],'confirmed')
  for op in ['decline','confirm']:
   with self.assertRaises(ValueError):self.go(op,id=ref)
  self.assertIn(self.t,self.go('cancel',id=ref)['available'])
  self.assertNotEqual(ref,self.reserve())
 def test_decline(self):
  ref=self.reserve()
  self.assertIn(self.t,self.go('decline',id=ref)['available'])
  with self.assertRaises(ValueError):self.go('confirm',id=ref)
 def test_expiry(self):
  ref=self.reserve();self.now=self.t
  self.assertEqual(self.go()['rows'][0]['state'],'expired')
  with self.assertRaises(ValueError):self.go('cancel',id=ref)
 def test_api(self):
  with ThreadingHTTPServer(('127.0.0.1',0),Page) as server:
   server.db=self.path
   thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
   try:
    def post(op='list',origin='http://127.0.0.1:'+str(server.server_port),**kw):
     c=http.client.HTTPConnection(*server.server_address)
     c.request('POST','/calendar',json.dumps(dict(op=op,**kw)),{'Origin':origin,'Content-Type':'application/json'})
     r=c.getresponse();data=json.loads(r.read());c.close();return r.status,data
    self.assertEqual(post(origin='https://other.invalid')[0],403)
    t=post()[1]['available'][0]
    ref=post('request',slot=t,topic=-1)[1]['rows'][0]['id']
    self.assertEqual(post('request',slot=t,topic=-1)[0],409)
    self.assertEqual(post('confirm',id=ref)[1]['rows'][0]['state'],'confirmed')
    self.assertIn(t,post('cancel',id=ref)[1]['available'])
   finally:server.shutdown()
