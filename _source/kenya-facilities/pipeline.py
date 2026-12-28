"""Build a county register atlas and a geographically held-out benchmark."""
import csv, hashlib, io, json, os, re, subprocess, tempfile, urllib.request
from pathlib import Path
os.environ['OPENBLAS_NUM_THREADS']=os.environ['OMP_NUM_THREADS']='1'
import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, roc_auc_score
from sklearn.model_selection import LeaveOneGroupOut
from sklearn.pipeline import make_pipeline

ROOT=Path(__file__).resolve().parent
OUT=ROOT.parents[1]/'projects'/'kenya-facilities'
SOURCES={
 'registry.csv':('MrLoU1s/afya-atlas/132e2b76c9a107fd2568fcd06e7b0031087a18b0/data/raw/kmhfl-facilities-2020.csv','85497f2cba2ed7e629d6e3751d20390a72ab507271be78b655a8a57769cdee70'),
 'counties.gpkg':('Mwauramos/geospatial-disease-burden/f578dff9b9a4324b7591bd05742e9d47a4646097/data/kenya_counties.gpkg','866a06b2c544dc2fb8e5c11fe77b56736e24f44bda5b577461c309a5b611dfed')}
def source(name):
 path=ROOT/'raw'/name
 url,digest=SOURCES[name]
 data=path.read_bytes() if path.exists() else urllib.request.urlopen('https://raw.githubusercontent.com/'+url,timeout=90).read()
 if hashlib.sha256(data).hexdigest()!=digest:raise ValueError('Unexpected source bytes: '+name)
 if not path.exists():
  path.parent.mkdir(exist_ok=True)
  path.write_bytes(data)
 return path

def key(s):
 k=re.sub('[^a-z]','',s.lower())
 return 'tharakanithi' if k=='tharaka' else k

def boundaries():
 sql="""SELECT county,ST_SimplifyPreserveTopology(geom,0.012) AS geom,
 ST_X(ST_Centroid(geom)) AS x, ST_Y(ST_Centroid(geom)) AS y FROM kenya_counties ORDER BY county"""
 with tempfile.TemporaryDirectory() as tmp:
  dest=Path(tmp)/'map.json'
  subprocess.run(['ogr2ogr','-f','GeoJSON',str(dest),str(source('counties.gpkg')),'-dialect','SQLite','-sql',sql,'-lco','COORDINATE_PRECISION=4'],check=True)
  features=json.loads(dest.read_text())['features']
 shapes={key(f['properties']['county']):f for f in features}
 if len(features)!=47 or len(shapes)!=47:raise ValueError('Invalid county keys')
 return shapes

def validate(rows):
 if len(rows)!=12394:raise ValueError('Unexpected row count')
 if len({tuple(r.values()) for r in rows})!=len(rows):raise ValueError('Duplicate rows')
 codes=[r['Code'] for r in rows if r['Code']!='None']
 if len(codes)!=12348 or len(set(codes))!=len(codes):raise ValueError('Identifier check')
 for r in rows:
  if not r['County'] or r['Open_weekends'] not in ('Yes','No') or r['Open_whole_day'] not in ('Yes','No'):raise ValueError('Invalid registry fields')

def benchmark(rows,names,shapes):
 # Build folds before accessing weekend labels. No coordinates in the classifier.
 xy=np.array([[shapes[key(n)]['properties'][axis] for axis in ('x','y')] for n in names])
 labels=KMeans(n_clusters=5,random_state=42,n_init=30).fit_predict(xy)
 groups=dict(zip(names,map(int,labels)))
 g=np.array([groups[r['County']] for r in rows])
 X=np.array([[r[k] or 'Unknown' for k in ('Owner type','Facility_type_category','Keph level')] for r in rows])
 y=np.array([r['Open_weekends']=='Yes' for r in rows],int)
 pred=np.full(len(rows),np.nan);base=pred.copy();folds=[]
 for tr,te in LeaveOneGroupOut().split(X,y,g):
  if set(g[tr])&set(g[te]):raise ValueError('Block leakage')
  clf=make_pipeline(OneHotEncoder(handle_unknown='ignore'),LogisticRegression(max_iter=500,tol=1e-8))
  pred[te]=clf.fit(X[tr],y[tr]).predict_proba(X[te])[:,1]
  base[te]=y[tr].mean()
  folds.append(dict(block=int(g[te[0]])+1,rows=len(te),baseline=round(brier_score_loss(y[te],base[te]),5),model=round(brier_score_loss(y[te],pred[te]),5)))
 def metrics(p):return dict(brier=round(brier_score_loss(y,p),5),auc=round(roc_auc_score(y,p),4))
 return groups,dict(folds=folds,baseline=metrics(base),model=metrics(pred))

def build():
 with source('registry.csv').open(encoding='utf-8-sig',newline='') as f:rows=list(csv.DictReader(f))
 validate(rows)
 shapes=boundaries()
 names=sorted({r['County'] for r in rows})
 if len(names)!=47 or set(map(key,names))!=set(shapes):raise ValueError('Incomplete boundary join')
 groups,report=benchmark(rows,names,shapes)
 data=[]
 for n in names:
  rs=[r for r in rows if r['County']==n]
  props=dict(county=n,entries=len(rs),weekend=sum(r['Open_weekends']=='Yes' for r in rs),
   allday=sum(r['Open_whole_day']=='Yes' for r in rs),ministry=sum(r['Owner type']=='Ministry of Health' for r in rs),
   uncoded=sum(r['Code']=='None' for r in rs),block=groups[n]+1)
  data.append(props);shapes[key(n)]['properties']=props
 geo=dict(type='FeatureCollection',features=[shapes[key(n)] for n in names])
 if [sum(d[k] for d in data) for k in ('entries','weekend','allday','ministry','uncoded')]!=[12394,3744,2233,5878,46]:raise ValueError('Reconciliation failed')
 csvfile=io.StringIO()
 w=csv.DictWriter(csvfile,fieldnames=list(data[0]),lineterminator='\n');w.writeheader();w.writerows(data)
 mapping=json.dumps(geo,separators=(',',':'))
 html=(ROOT/'map.html').read_text().replace('@@MAP@@',mapping.replace('<',r'\u003c')).replace('@@REPORT@@',json.dumps(report))
 files={'counties.csv':csvfile.getvalue(),'counties.geojson':mapping,'validation.json':json.dumps(report,indent=2),'index.html':html}
 OUT.mkdir(parents=True,exist_ok=True)
 for name,body in files.items():
  tmp=OUT/(name+'.tmp');tmp.write_bytes(body.encode());tmp.replace(OUT/name)
 print(report)
if __name__=='__main__':build()
