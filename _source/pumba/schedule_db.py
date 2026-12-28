"""Single-operator demonstration calendar. Values are Unix milliseconds."""
import sqlite3, time, secrets
from datetime import datetime,timedelta,timezone
from contextlib import closing

EAT=timezone(timedelta(hours=3))
HOURS=(9,10,11,14,15,16)
def slots(now):
    day=datetime.fromtimestamp(now/1000,EAT).replace(hour=0,minute=0,second=0,microsecond=0)
    for offset in range(14):
        d=day+timedelta(days=offset)
        if d.weekday()>=5:continue
        for h in HOURS:
            slot=int(d.replace(hour=h).timestamp()*1000)
            if slot>=now+3600000:yield slot

def handle(path,data,now=None):
    if type(data)!=dict:raise ValueError('Invalid request')
    with closing(sqlite3.connect(path,timeout=5)) as db,db:
        db.execute('BEGIN IMMEDIATE')
        db.execute('CREATE TABLE IF NOT EXISTS appointments(id TEXT PRIMARY KEY,slot INTEGER,topic INTEGER,state TEXT)')
        db.execute("CREATE UNIQUE INDEX IF NOT EXISTS busy ON appointments(slot) WHERE state IN ('pending','confirmed')")
        if now is None:now=time.time_ns()//1000000
        db.execute("UPDATE appointments SET state='expired' WHERE slot<=? AND state='pending'",(now,))
        op=data.get('op')
        if op=='request':
            slot=data.get('slot')
            topic=data.get('topic')
            if type(topic)!=int or not -1<=topic<31:raise ValueError('Invalid topic')
            if type(slot)!=int or slot not in slots(now):raise ValueError('Choose a current slot')
            try:
                db.execute("INSERT INTO appointments VALUES(?,?,?,'pending')",(secrets.token_hex(8),slot,topic))
            except sqlite3.IntegrityError:raise ValueError('This time was taken. Refresh and choose another.')
        elif op in ('confirm','decline','cancel'):
            target={'confirm':'confirmed','decline':'declined','cancel':'cancelled'}[op]
            ref=data.get('id')
            if type(ref)!=str:raise ValueError('Invalid reference')
            states=('pending','confirmed' if op=='cancel' else 'pending')
            if not db.execute("UPDATE appointments SET state=? WHERE id=? AND state IN (?,?) AND slot>?",(target,ref,*states,now)).rowcount:
                raise ValueError('Status changed or appointment has started. Refresh the calendar.')
        elif op!='list':raise ValueError('Unknown operation')
        db.row_factory=sqlite3.Row
        rows=[dict(r) for r in db.execute('SELECT * FROM appointments ORDER BY slot,rowid DESC')]
        busy={r['slot'] for r in rows if r['state'] in ('pending','confirmed')}
        return dict(rows=rows,available=[s for s in slots(now) if s not in busy],now=now)
