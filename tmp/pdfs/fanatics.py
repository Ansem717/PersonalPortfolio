from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import letter

pdfmetrics.registerFont(TTFont('Georgia','C:/Windows/Fonts/georgia.ttf'))
pdfmetrics.registerFont(TTFont('GeorgiaBold','C:/Windows/Fonts/georgiab.ttf'))
pdfmetrics.registerFont(TTFont('Calibri','C:/Windows/Fonts/calibri.ttf'))
pdfmetrics.registerFont(TTFont('CalibriBold','C:/Windows/Fonts/calibrib.ttf'))
source=Path('work/fanatics-letter/Andy-Malik-Fanatics-Cover-Letter.md').read_text(encoding='utf-8-sig').strip().split('\n\n')
out='output/pdf/Andy-Malik-Fanatics-Cover-Letter.pdf'
navy=colors.HexColor('#152c3a'); gold=colors.HexColor('#daa75b'); cream=colors.HexColor('#fbf8f2'); ink=colors.HexColor('#202d34')
def background(c, doc):
    w,h=letter
    c.setFillColor(cream); c.rect(0,0,w,h,fill=1,stroke=0)
    c.setFillColor(navy); c.rect(0,h-175,w,175,fill=1,stroke=0)
    c.setFillColor(gold); c.rect(0,h-179,w,4,fill=1,stroke=0)
    c.setFillColor(gold); c.setFont('CalibriBold',9); c.drawString(49,h-37,'PRODUCTION  /  GAME DESIGN')
    c.setFillColor(colors.white); c.setFont('GeorgiaBold',32); c.drawString(48,h-80,'Andy Malik')
    c.setFillColor(colors.HexColor('#dae5e6')); c.setFont('Calibri',11); c.drawString(49,h-117,'206-304-6909   |   me@andymalik.com   |   andymalik.com')
    c.linkURL('https://andymalik.com',(390,h-120,470,h-107),relative=0)
    c.setStrokeColor(colors.HexColor('#56707c')); c.setLineWidth(1)
    c.roundRect(506,h-110,40,54,4,fill=0,stroke=1); c.roundRect(517,h-100,40,54,4,fill=0,stroke=1)
    c.setFillColor(gold); c.circle(537,h-74,3,fill=1,stroke=0)




doc=SimpleDocTemplate(out,pagesize=letter,leftMargin=49,rightMargin=49,topMargin=199,bottomMargin=28,title='Andy Malik - Fanatics Collectibles Cover Letter',author='Andy Malik')
body=ParagraphStyle('Body',fontName='Georgia',fontSize=11,leading=17.2,spaceAfter=13,textColor=ink)
date=ParagraphStyle('Date',parent=body,fontName='CalibriBold',fontSize=9.5,leading=12,spaceAfter=12,textColor=colors.HexColor('#87663b'))
story=[]
for i,p in enumerate(source[2:]):
    story.append(Paragraph(escape(p.replace('\n',' ')),date if i==0 else body))
doc.build(story,onFirstPage=background,onLaterPages=background)
print(out)

