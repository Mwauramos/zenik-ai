import unittest,json,subprocess
from copy import deepcopy
from speech_report import combine
class Trial(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
    cls.data=json.loads(subprocess.check_output(['node','lab_fixture.cjs']))
 def test_end_to_end(self):
    s=combine([self.data])
    self.assertEqual((s['routing'],s['wer'],s['correct_per_attempt']),(1,0,.8))
    self.assertEqual(s['unrecognized'],{'unsupported':1,'not-allowed':1,'empty':1})
    self.assertNotIn(self.data['session'],json.dumps(s))
 def test_repeated_session(self):
    with self.assertRaises(ValueError):combine([self.data,deepcopy(self.data)])
 def test_partial(self):
    d=dict(self.data,runs=[],attempts=self.data['attempts'][:2])
    s=combine([d])
    self.assertEqual((s['wer'],s['routing'],s['correct_per_attempt']),(None,None,0))
 def test_inconsistent(self):
    for field,value in [('actual','unmatched'),('count',-1),('correct',False),('errors',-2),('expected',''),('prompt',2)]:
        d=deepcopy(self.data)
        d['runs'][0][field]=value
        with self.assertRaises(ValueError):combine([d])
 def test_unwanted_data(self):
    with self.assertRaises(ValueError):combine([dict(self.data,transcript='unexpected')])
 def test_wrong_build(self):
    with self.assertRaises(ValueError):combine([dict(self.data,build='other')])

 def test_new_engines(self):
    w=dict(self.data,version=5,engine="whisper-tiny.en",locale_requested="en")
    self.assertEqual(combine([w])['engine'],"whisper-tiny.en")
    self.assertEqual(combine([self.data])['engine'],"browser")
    with self.assertRaises(ValueError): combine([w,dict(self.data,session='1'*32)])
    with self.assertRaises(ValueError): combine([dict(w,locale_requested="en-KE")])
    with self.assertRaises(ValueError): combine([dict(w,engine="unknown")])
