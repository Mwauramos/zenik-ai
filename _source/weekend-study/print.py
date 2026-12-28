"""PDF edition from the Quarto HTML. Requires lxml, Pillow and reportlab."""
import io,base64
from pathlib import Path
from lxml import html
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.utils import ImageReader
from reportlab.lib.pagesizes import A4
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
root=Path(__file__).resolve().parent
doc=html.fromstring((root/'report.html').read_bytes().decode())
pdf=Canvas(str(root/'../../projects/weekend-study/report.pdf'),pagesize=A4)
pdf.setAuthor('Amos Mwaura');pdf.setTitle(doc.xpath('//title')[0].text_content())
ink='#21213d';violet='#5636ad'
def page(n):
 global y
 pdf.setFillColor(HexColor(violet));pdf.setFont('Helvetica-Bold',10)
 pdf.drawString(47,794,'ZENIK.AI    /    RESEARCH NOTES')
 pdf.drawRightString(548,794,'KENYA     /     MAY 2020')
 pdf.setStrokeColor(HexColor(violet));pdf.line(47,783,548,783)
 pdf.setFont('Helvetica',9);pdf.drawString(47,30,'Amos Mwaura     /     County-level spatial analysis')
 pdf.drawRightString(548,30,str(n)+'    /    2')
 y=764
def write(text,font='Times-Roman',size=11.7,color=ink,space=9):
 global y
 p=Paragraph(text,ParagraphStyle('note',fontName=font,fontSize=size,leading=size*1.3,textColor=HexColor(color)))
 y-=p.wrap(500,800)[1];p.drawOn(pdf,47,y);y-=space
def rich(el):
 return (el.text or '')+''.join(('<a href="'+c.get('href')+'" color="'+violet+'"><u>'+c.text_content()+'</u></a>' if c.tag=='a' else c.text_content())+(c.tail or '') for c in el)
page(1)
write(doc.xpath('//title')[0].text_content(),'Times-Bold',23)
write('Amos Mwaura   /   County-level spatial analysis','Helvetica',11,violet,17)
for el in doc.xpath('//h2|//p[not(@class)]|//table|//li'):
 if el.tag=='h2':
  if el.text_content().startswith('Spatial weights'):
   assert y>32,y
   pdf.showPage();page(2)
  write(el.text_content(),'Helvetica-Bold',14,violet)
 elif el.tag=='table':
  for i,row in enumerate(el.xpath('.//tr')):
   pdf.setFillColor(HexColor('#ede9fa' if not i else '#f6f5fa'));pdf.rect(47,y-21,500,20,fill=1,stroke=0)
   pdf.setFillColor(HexColor(ink));pdf.setFont('Helvetica-Bold' if not i else 'Helvetica',10)
   for x,cell in zip([54,208,289,370,463],row.xpath('./th|./td')):pdf.drawString(x,y-14,cell.text_content().strip())
   y-=22
  y-=12
 elif el.xpath('img'):
  img=ImageReader(io.BytesIO(base64.b64decode(el.xpath('img')[0].get('src').split(',')[1])))
  pdf.drawImage(img,72,y-235,450,235,preserveAspectRatio=True);y-=244
 elif el.tag=='li':write(rich(el),'Helvetica',10)
 elif el.text_content().strip():write(rich(el))
assert y>32,y
pdf.save()
