"""From the full cached boundaries, extract edges before any display simplification."""
import csv,json,re,subprocess,hashlib,pathlib
p=pathlib.Path('../kenya-facilities/raw/counties.gpkg')
assert hashlib.sha256(p.read_bytes()).hexdigest()=='866a06b2c544dc2fb8e5c11fe77b56736e24f44bda5b577461c309a5b611dfed'
def key(s):return re.sub('[^a-z]','',s.lower())
names={key(r['county']):r['county'] for r in csv.DictReader(open('counties.csv'))}
names['tharaka']='Tharaka Nithi'
sql="""SELECT a.county AS first,b.county AS second,ST_Dimension(ST_Intersection(a.geom,b.geom)) AS dim
FROM kenya_counties a JOIN kenya_counties b ON a.fid<b.fid
WHERE ST_Intersects(a.geom,b.geom) ORDER BY a.fid,b.fid"""
edges=json.loads(subprocess.check_output(['ogr2ogr','-f','GeoJSON','/vsistdout/',str(p),'-dialect','SQLite','-sql',sql]))['features']
with open('edges.csv','w') as f:
 w=csv.writer(f,lineterminator='\n')
 w.writerow(['first','second','dim'])
 for e in edges:
  a,b,d=[e['properties'][k] for k in ['first','second','dim']]
  assert d in (0,1)
  w.writerow([names[key(a)],names[key(b)],d])
