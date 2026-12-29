"""Aggregate Phase 8 browser exports locally. No third-party dependencies."""
import ast,json,re,sys
from collections import Counter
from pathlib import Path
from statistics import median
ROOT=Path(__file__).resolve().parent
PROMPTS=ast.literal_eval((ROOT/'lab.js').read_text(encoding='utf8').split('const prompts=',1)[1].split('function classify')[0].strip())
ROUTES={x['name'] for x in json.loads((ROOT/'catalog.json').read_text(encoding='utf8'))}|{'unmatched','handoff','unknown rates','clarify'}
FAIL={'unsupported','cancelled','empty','not-allowed','no-speech','network','audio-capture','language-not-supported','error','timeout','no-result','start-error'}
def check(ok):
    if not ok: raise ValueError('Invalid or incompatible Voice Lab export')
def fields(row,names):
    check(isinstance(row,dict) and set(row)==set(names.split()))
def combine(sessions,manifest=None):
    if manifest is None and sessions and isinstance(sessions[0],dict) and sessions[0].get('build')!='pumba-8':
        manifest=json.loads((ROOT/'current-trial.json').read_text(encoding='utf8'))
    prompts=manifest['prompts'] if manifest else PROMPTS
    routes=set(manifest['titles'])|{'unmatched','handoff','unknown rates','clarify'} if manifest else ROUTES
    build=manifest['build'] if manifest else 'pumba-8'

    seen=set()
    methods=set()
    totals=Counter(dict.fromkeys('sessions completed recognized correct attempts words errors'.split(),0))
    failures=Counter()
    durations=[]
    by_prompt=[dict(prompt=i+1,attempts=0,recognized=0,correct=0) for i in range(len(prompts))]
    for s in sessions:
        check(isinstance(s,dict))
        modern=s.get('version')==5
        fields(s,'version build session locale_requested runs attempts'+(' engine' if modern else ''))
        method=s.get('engine','browser')
        check(method in ('browser','whisper-tiny.en'))
        methods.add(method)
        if len(methods)>1:raise ValueError('Analyse browser and Whisper sessions separately.')
        check(s['version'] in (4,5) and s['build']==build and s['locale_requested']==('en' if method=='whisper-tiny.en' else 'en-KE'))
        check(isinstance(s['session'],str) and re.fullmatch('[0-9a-f]{32}',s['session']))
        if s['session'] in seen:raise ValueError('Repeated session. Keep only its most complete export.')
        seen.add(s['session'])
        runs,attempts=s['runs'],s['attempts']
        check(isinstance(runs,list) and isinstance(attempts,list) and attempts)
        i=0
        for a in attempts:
            fields(a,'prompt kind elapsed_ms')
            check(i<len(prompts) and type(a['prompt']) is int and a['prompt']==i+1)
            check(type(a['elapsed_ms']) is int and a['elapsed_ms']>=0 and isinstance(a['kind'],str))
            item=by_prompt[i]
            item['attempts']+=1
            if a['kind']!='recognized':
                check(a['kind'] in FAIL)
                failures[a['kind']]+=1
                continue
            check(i<len(runs))
            r=runs[i]
            fields(r,'prompt expected actual correct count errors')
            text,target=prompts[i]
            check(all(type(r[k]) is int for k in ('prompt','count','errors','correct')))
            check(r['prompt']==i+1 and r['expected']==target and isinstance(r['actual'],str) and r['actual'] in routes)
            check(r['count']==len(text.split()) and r['errors']>=0 and r['correct']==int(r['actual'].startswith(target)))
            item['recognized']+=1
            item['correct']+=r['correct']
            totals.update(words=r['count'],errors=r['errors'],correct=r['correct'])
            durations.append(a['elapsed_ms'])
            i+=1
        check(i==len(runs))
        totals.update(sessions=1,completed=int(i==len(prompts)),recognized=i,attempts=len(attempts))
    check(seen)
    def ratio(a,b):return totals[a]/totals[b] if totals[b] else None
    return dict(engine=next(iter(methods)),totals=totals,unrecognized=failures,wer=ratio('errors','words'),routing=ratio('correct','recognized'),
                correct_per_attempt=ratio('correct','attempts'),median_recognized_capture_ms=median(durations) if durations else None,by_prompt=by_prompt)
if __name__=='__main__':
    try:print(json.dumps(combine([json.loads(Path(p).read_text(encoding='utf-8-sig')) for p in sys.argv[1:]]),indent=2))
    except (ValueError,OSError) as e:raise SystemExit(str(e) if type(e) is ValueError else 'Cannot read session JSON')
