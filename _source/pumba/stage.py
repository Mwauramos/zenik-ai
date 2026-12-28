"""Build a verified two-page static upload. Never include session files."""
from pathlib import Path
import subprocess,sys,zipfile
root=Path(__file__).resolve().parent
subprocess.run([sys.executable,'verify.py'],cwd=root,check=True)
with zipfile.ZipFile(root/'Pumba-Static-Phase8.zip','w',zipfile.ZIP_DEFLATED) as z:
    for name in ('index.html','case-study.html','transcribe.js'):
        z.write(root/'public'/name,name)
