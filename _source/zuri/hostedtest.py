from launch import *
import tempfile,threading,subprocess
class Probe(Page):
 def do_GET(self):
  if self.path.startswith('/result/'):
   print(self.path,flush=True);self.server.outcome=self.path
   return self.reply()
  super().do_GET()
with tempfile.TemporaryDirectory() as tmp,ThreadingHTTPServer(('127.0.0.1',8135),Probe) as app:
 app.db=Path(tmp)/'db'
 app.outcome=''
 threading.Thread(target=app.serve_forever,daemon=True).start()
 subprocess.run(['bash','qt-host.sh'],timeout=30)
 app.shutdown()
 assert app.outcome=='/result/passed'
