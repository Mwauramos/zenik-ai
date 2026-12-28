import unittest,json,csv,subprocess
import pipeline as p

class Atlas(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  with p.source('registry.csv').open(encoding='utf-8-sig') as f:cls.raw=list(csv.DictReader(f))
  with (p.OUT/'counties.csv').open() as f:cls.rows=list(csv.DictReader(f))
 def test_invalid(self):
  for col,val in [('Open_weekends',''),('Code',self.raw[1]['Code']),('County','')]:
   with self.assertRaises(ValueError):p.validate([{**self.raw[0],col:val}]+self.raw[1:])
 def test_totals(self):
  self.assertEqual(len(self.rows),47)
  self.assertEqual(sum(int(x['uncoded']) for x in self.rows),46)
  for r in self.rows:
   a=[x for x in self.raw if x['County']==r['county']]
   self.assertEqual(len(a),int(r['entries']))
   for k,src,value in [('weekend','Open_weekends','Yes'),('allday','Open_whole_day','Yes'),('ministry','Owner type','Ministry of Health')]:
    self.assertEqual(int(r[k]),sum(x[src]==value for x in a))
 def test_map(self):
  geo=json.loads((p.OUT/'counties.geojson').read_text())
  self.assertEqual([{k:str(v) for k,v in f['properties'].items()} for f in geo['features']],self.rows)
  self.assertEqual(len(set(x['county'] for x in self.rows)),47)
  sql='SELECT count(*) AS bad FROM counties WHERE geometry IS NULL OR NOT ST_IsValid(geometry)'
  output=subprocess.check_output(['ogrinfo','-q',str(p.OUT/'counties.geojson'),'-dialect','SQLite','-sql',sql],text=True)
  self.assertRegex(output,r'bad \(Integer\w*\) = 0')
 def test_holdouts(self):
  d=json.loads((p.OUT/'validation.json').read_text())
  self.assertEqual(len(d['folds']),5)
  self.assertEqual(sum(x['rows'] for x in d['folds']),len(self.raw))
  for b in d['folds']:
   self.assertEqual(b['rows'],sum(int(x['entries']) for x in self.rows if int(x['block'])==b['block']))
   self.assertLess(b['model'],b['baseline'])
 def test_rebuild(self):
  files=[p.OUT/n for n in ['validation.json','counties.csv','counties.geojson','index.html']]
  before=[f.read_bytes() for f in files]
  p.build()
  self.assertEqual(before,[f.read_bytes() for f in files])
