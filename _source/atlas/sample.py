from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
from pathlib import Path
import json
d=json.loads(Path('dist/records.js').read_text().split('=',1)[1].split(';')[0])
c=Canvas('dist/Atlas-Evidence-Brief.pdf',pagesize=(595,842),invariant=1)
c.setTitle('Atlas | Access and uptake of vaccination in Kenya')
c.setAuthor('Atlas research assistant')
def p(y,text,font='Helvetica',size=12,color='#183536'):
 c.setFillColor(HexColor(color));c.setFont(font,size)
 for line in simpleSplit(text,font,size,490):
  c.drawString(51,842-y,line);y+=size*1.38
 return y
for i,x in enumerate(d[:2]):
 a='#00675B'
 p(62,'ATLAS    /    KENYA HEALTH ACCESS                                      EVIDENCE BRIEF     0'+str(i+1), 'Helvetica-Bold',11,a)
 p(119,'Access and uptake of vaccination','Times-Bold',30)
 p(151,'How do estimates of travel time relate to vaccination coverage in Kenya?')
 c.setFillColor(HexColor('#E2F3EB'));c.roundRect(51,842-295,492,102,10,fill=1,stroke=0)
 p(234,x['value'],'Helvetica-Bold',27,a);p(267,x['metric'],'Helvetica-Bold',13)
 p(345,x['name'],'Times-Bold',22)
 p(382,x['finding']+' ['+str(i+1)+']')
 p(465,'INTERPRETATION','Helvetica-Bold',11,a)
 p(492,x['caution']+' The two studies measure different endpoints. Their percentages cannot be subtracted to estimate unmet demand.')
 p(583,'SOURCE  /  ABSTRACT RESULTS','Helvetica-Bold',11,a)
 y=p(610,'['+str(i+1)+'] '+x['author']+' et al. ('+str(x['year'])+'). '+x['title'])
 for u in ['https://doi.org/'+x['doi'],'https://pubmed.ncbi.nlm.nih.gov/'+str(x['pmid'])+'/']:
  y+=7;p(y,u,'Helvetica',11,a);c.linkURL(u,(51,842-y-5,410,842-y+12));y+=15
 p(780,'Selected abstracts only. Check the full papers before reuse. No pooled estimate.','Helvetica',10)
 c.showPage()
c.save()
