import unittest, threading,json,http.client
from launch import Page,ThreadingHTTPServer,PAGE
class Fake(Page):
 def do_POST(self):
  obj=json.loads(self.rfile.read(int(self.headers['Content-Length'])))
  assert self.path=='/api/chat' and obj['stream']==False
  req=json.loads(obj['messages'][1]['content'])
  assert len(req['catalog'])==31 and req['recent']==[0]
  output={'good':{'ids':[1]},'invalid':{'ids':[31]},'extra':{'ids':[0],'text':'invented'},'bool':{'ids':[False]},'dup':{'ids':[0,0]},'empty':{'ids':[]}}.get(req['query'])
  if output is None:return self.reply(500)
  self.reply(body=json.dumps(dict(message=dict(content=json.dumps(output)))).encode())
class Checks(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.fake=ThreadingHTTPServer(('127.0.0.1',0),Fake)
  cls.app=ThreadingHTTPServer(('127.0.0.1',0),Page)
  cls.app.model='fixture'
  cls.app.ollama_port=cls.fake.server_port
  for s in (cls.fake,cls.app):threading.Thread(target=s.serve_forever,daemon=True).start()
 @classmethod
 def tearDownClass(cls):
  for s in (cls.fake,cls.app):s.shutdown();s.server_close()
 def exchange(self,q='good',recent=[0],origin=None):
  c=http.client.HTTPConnection(*self.app.server_address)
  c.request('POST','/match',json.dumps(dict(query=q,context=recent)),{'Content-Type':'application/json','Origin':origin or 'http://127.0.0.1:'+str(self.app.server_port)})
  r=c.getresponse();body=json.loads(r.read());c.close();return r.status,body
 def test_page(self):
  c=http.client.HTTPConnection(*self.app.server_address);c.request('GET','/');self.assertEqual(c.getresponse().read(),PAGE);c.close()
 def test_match(self):self.assertEqual(self.exchange(),(200,{'ids':[1]}))
 def test_abstain(self):self.assertEqual(self.exchange('empty'),(200,{'ids':[]}))
 def test_bad_outputs(self):
  for q in ['invalid','extra','bool','dup','provider-error']:self.assertEqual(self.exchange(q),(503,{}))
 def test_origin(self):self.assertEqual(self.exchange(origin='http://example.org')[0],403)
 def test_limits(self):
  for q,ctx in [('x'*401,[]),(' ',[]),('a',[-1]),('a',[0,1,2,3])]:self.assertEqual(self.exchange(q,ctx)[0],400)
if __name__=='__main__':unittest.main()
