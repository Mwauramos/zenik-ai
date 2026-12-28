"""Pool user-exported Voice Lab results without retaining filenames or text."""
import json,sys
from pathlib import Path
from collections import Counter

def combine(sessions):
    totals=Counter()
    failures=Counter()
    for s in sessions:
        if s.get('version')!=3 or s.get('locale_requested')!='en-KE':raise ValueError('Expected Voice Lab v3 en-KE session')
        runs=s['runs'];attempts=s['attempts']
        if len(runs)>12:raise ValueError('Too many prompts')
        recognized=0
        for a in attempts:
            if a['prompt']!=recognized+1 or a['prompt']>12:raise ValueError('Invalid attempt order')
            if a['kind']=='recognized':recognized+=1
            elif a['kind'] in ('cancelled','empty','not-allowed','no-speech','network','audio-capture','language-not-supported','error','timeout','no-result','start-error'):failures[a['kind']]+=1
            else:raise ValueError('Unexpected outcome')
        if recognized!=len(runs):raise ValueError('Recognition count mismatch')
        for i,r in enumerate(runs,1):
            if r['prompt']!=i or any(type(r[k]) is not int for k in ('errors','correct','count')) or r['count']<1 or r['errors']<0 or r['correct'] not in (0,1):
                raise ValueError('Invalid result')
            totals.update(words=r['count'],errors=r['errors'],correct=r['correct'])
        totals.update(sessions=1,completed=int(recognized==12),recognized=recognized,attempts=len(attempts))
    def ratio(a,b):return totals[a]/totals[b] if totals[b] else None
    return dict(totals=totals,unrecognized=failures,wer=ratio('errors','words'),routing=ratio('correct','recognized'),correct_per_attempt=ratio('correct','attempts'))
if __name__=='__main__':
    files=[Path(f).resolve() for f in sys.argv[1:]]
    if not files or len(set(files))!=len(files):raise SystemExit('Supply distinct session JSON paths')
    print(json.dumps(combine([json.loads(p.read_text(encoding='utf8')) for p in files]),indent=2))
