"""Offline checks for the public site. Run from a complete portfolio checkout."""
import csv
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from math import isclose
import json

root = Path(__file__).resolve().parents[1]
class Homepage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.targets = set(), set()
        self.cards = self.featured = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids, a['id']
            self.ids.add(a['id'])
        if tag == 'article':
            self.cards += 1
            self.featured += '0' in a['data-groups'].split()
        for attr in ['href','src']:
            if attr not in a:
                continue
            url = urlsplit(a[attr])
            if url.scheme:
                assert url.scheme in {'https','mailto'}, url
            elif url.path:
                dest = root / url.path
                if dest.is_dir():
                    dest /= 'index.html'
                assert dest.is_file() and dest.stat().st_size, dest
            elif url.fragment:
                self.targets.add(url.fragment)

home = Homepage()
home.feed((root/'index.html').read_text(encoding='utf8'))
assert home.targets <= home.ids, home.targets - home.ids
assert home.cards == 27 and home.featured == 6
print('Homepage targets, card counts and local assets verified')

def rows(rel):
    with (root/rel).open(encoding='utf8') as f:
        return list(csv.DictReader(f))

atlas = rows('projects/kenya-facilities/counties.csv')
assert atlas == rows('_source/weekend-study/counties.csv')
assert len(atlas) == 47 and sum(int(r['entries']) for r in atlas)==12394
assert sum(int(r['weekend']) for r in atlas)==3744
graph = {r['county']:set() for r in atlas}
for edge in rows('_source/weekend-study/edges.csv'):
    if edge['dim']=='1':
        a,b = edge['first'],edge['second']
        assert a!=b and b not in graph[a]
        graph[a].add(b)
        graph[b].add(a)
assert sum(map(len,graph.values()))==226
rates = {r['county']:int(r['weekend'])/int(r['entries']) for r in atlas}
local = rows('projects/weekend-study/local.csv')
assert len(local)==47 and set(r['county'] for r in local)==set(graph)
m = sum(rates.values())/len(rates)
num = den = 0
for row in local:
    county=row['county']
    x=rates[county]
    neighbours=graph[county]
    y=sum(rates[n] for n in neighbours)/len(neighbours)
    assert len(neighbours)==int(row['degree'])
    assert isclose(x,float(row['rate'])) and isclose(y,float(row['neighbour']))
    num += (x-m)*(y-m)
    den += (x-m)**2
assert isclose(num/den,float(rows('projects/weekend-study/global.csv')[0]['I']))
print('Reproduced 47 county rates, 47 neighbour means and shared-border Moran I',num/den)
