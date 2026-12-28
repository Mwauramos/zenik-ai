import subprocess,sys,json
from pathlib import Path
def run(*cmd):
    subprocess.run(cmd,check=True)
targets=['Pumba-Receptionist.html','pumba-phone.js','public/index.html','public/case-study.html','Pumba-Case-Study.html']
before=[Path(p).read_bytes() for p in targets]
run(sys.executable,'build.py')
run(sys.executable,'case_study.py')
assert before==[Path(p).read_bytes() for p in targets]
run(sys.executable,'-m','unittest')
for file in ['check','calendar','dialogue','integration','phone','voice','microphone','local-voice']:run('node',file+'.cjs')
for cases,ref in [('cases','p7-cases'),('challenge','p7-challenge'),('review','p7-review')]:
    report=json.loads(subprocess.check_output(['node','evaluate.cjs','.',cases+'.json']))
    assert report['results']==json.loads(Path('evidence/'+ref+'.json').read_text(encoding='utf-8'))['results']
    print(cases,report['passed'],report['total'])
