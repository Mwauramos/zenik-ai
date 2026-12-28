"""Opt-in live Ollama probes. Uses only scripted queries and the public catalogue."""
import json,sys
from launch import infer
model=sys.argv[1] if len(sys.argv)>1 else 'qwen2.5:3b'
if 'cloud' in model.lower(): raise SystemExit('Use a local model.')
cases=[('read photographed bills',[1]),('who might stop subscribing',[12]),('weather tomorrow',[])]
results=[]
for query,expected in cases:
    try:
        ids=infer(query,[],model)['ids']
        results.append(dict(query=query,expected=expected,returned=ids,passed=ids==expected))
    except Exception as e:
        results.append(dict(query=query,error=type(e).__name__,passed=False))
print(json.dumps(dict(model=model,probes=results),indent=2))
sys.exit(int(not all(r['passed'] for r in results)))
