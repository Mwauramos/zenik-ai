import tempfile,threading,json,time,statistics
from http.client import HTTPConnection
from launch import Page,ThreadingHTTPServer
from pathlib import Path
with tempfile.TemporaryDirectory() as td,ThreadingHTTPServer(('127.0.0.1',0),Page) as server:
 server.db=Path(td)/'bench.sqlite3'
 threading.Thread(target=server.serve_forever,daemon=True).start()
 durations=[]
 try:
  for i in range(205):
   start=time.perf_counter_ns()
   c=HTTPConnection(*server.server_address,timeout=5)
   c.request('POST','/calendar','{"op":"list"}',{'Content-Type':'application/json','Origin':'http://127.0.0.1:'+str(server.server_port)})
   r=c.getresponse();body=json.loads(r.read());c.close()
   dt=(time.perf_counter_ns()-start)/1e6
   assert r.status==200 and body['available'] and not body['rows']
   if i>=5:durations.append(dt)
 finally:server.shutdown()
 print(json.dumps(dict(operation='empty local calendar list over loopback, serial, new connection per request',warmups=5,samples=len(durations),median_ms=round(statistics.median(durations),3),p95_ms=round(sorted(durations)[189],3)),indent=2))
