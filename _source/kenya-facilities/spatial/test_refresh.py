"""Integration test against the disposable CI database."""
import os, psycopg
from pipeline import load, publish
def snapshot():
    with psycopg.connect(os.environ['DATABASE_URL']) as db:
        return db.execute("SELECT county,entries,weekend,geom::text FROM public.kenya_register_2020 ORDER BY county").fetchall()
before=snapshot()
assert len(before)==47
try:
    publish(load().iloc[:-1])
except ValueError as err:
    assert 'partial refresh' in str(err)
else:
    raise AssertionError('Accepted incomplete refresh')
assert snapshot()==before
