from pathlib import Path
import math
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF
import subprocess
from pypdf import PdfReader
from PIL import Image, ImageDraw
import struct
import json

OUT = Path(__file__).parent
pdfmetrics.registerFont(TTFont('Georgia', 'C:/Windows/Fonts/georgia.ttf'))
pdfmetrics.registerFont(TTFont('Arial', 'C:/Windows/Fonts/arial.ttf'))
BLUE='#1d343b'; WOOD='#30251d'; IVORY='#f2e5ce'; BRASS='#c39863'; MUTED='#c6b094'
MARGIN=19
OUTLINES={name:pdfmetrics.getFont(name).face for name in ['Georgia','Arial']}

def ink_bounds(text,font,size):
    f=OUTLINES[font]; cursor=0; bounds=[]
    for char in text:
        glyph=f.charToGlyph[ord(char)]
        if f.glyphPos[glyph+1]>f.glyphPos[glyph]:
            contours,xmin,ymin,xmax,ymax=struct.unpack_from('>hhhhh',f._ttf_data,f.table['glyf']['offset']+f.glyphPos[glyph])
            bounds.append((cursor+xmin,cursor+xmax))
        cursor+=f.hmetrics[glyph][0]
    scale=size/f.unitsPerEm
    return min(b[0] for b in bounds)*scale,max(b[1] for b in bounds)*scale

def aligned_text(c,edge,y,text,size=9,font='Arial',color=IVORY,right=False):
    left,bound_right=ink_bounds(text,font,size)
    txt(c,edge-(bound_right if right else left),y,text,size,font,color)

def fill(c, color): c.setFillColor(HexColor(color))
def stroke(c, color, width=.5):
    c.setStrokeColor(HexColor(color)); c.setLineWidth(width)
def txt(c,x,y,text,size=9,font='Arial',color=IVORY):
    fill(c,color); c.setFont(font,size); c.drawString(x,y,text)
def shape(c,pts,color,edge=None):
    p=c.beginPath(); p.moveTo(*pts[0])
    for pt in pts[1:]: p.lineTo(*pt)
    p.close(); fill(c,color)
    if edge: stroke(c,edge,.45)
    c.drawPath(p,fill=1,stroke=bool(edge))
def island(c,x,y,rx,ry,seed):
    points=[]
    for i in range(100):
        a=i*math.tau/100
        r=1+.13*math.sin(3*a+seed)+.07*math.cos(5*a-seed)
        points.append((rx*r*math.cos(a),ry*r*math.sin(a)))
    for scale,dy,col in [(1.16,-3,'#365960'),(1.09,-3,'#593c29'),(1.04,-1.6,'#805637'),(1,0,'#ad7d50')]:
        shape(c,[(x+u*scale,y+v*scale+dy) for u,v in points],col)
    for scale in [.98,.78,.55]:
        p=c.beginPath()
        for i,(u,v) in enumerate(points):
            (p.moveTo if i==0 else p.lineTo)(x+u*scale,y+v*scale)
        p.close(); stroke(c,'#bd935f',.35); c.drawPath(p)
def boat(c,x,y,s=1):
    c.saveState(); c.translate(x,y); c.scale(s,s)
    shape(c,[(-6,0),(6,0),(2,-3),(-3,-3)],BRASS)
    shape(c,[(0,2),(0,13),(6,2)],IVORY)
    stroke(c,MUTED,.6); c.line(-1,0,-1,14); c.restoreState()

def face(c,back=False):
    fill(c,BLUE if not back else WOOD); c.rect(-9,-9,270,162,fill=1,stroke=0)
    if not back:
        for x in range(166,260,12):
            for y in range(32,145,12):
                fill(c,'#365158'); c.circle(x,y,.35,stroke=0,fill=1)
        stroke(c,'#75674b',.4)
        c.line(182,123,217,88); c.line(217,88,265,60)
        island(c,184,126,16,11,1.2)
        island(c,219,88,24,19,2.3)
        island(c,200,40,13,10,4.1)
        island(c,249,135,7,5,2.8)
        island(c,255,47,10,7,4.8)
        stroke(c,IVORY,.55); c.circle(219,88,4,fill=0,stroke=1)
        fill(c,IVORY); c.circle(219,88,1.6,fill=1,stroke=0)
        boat(c,177,65,.7)
        # Optical vertical adjustment; horizontal alignment uses visible glyph outlines.
        ascent,descent=pdfmetrics.getAscentDescent('Georgia',26)
        name_y=(144+59)/2-(ascent+descent)/2-13
        aligned_text(c,MARGIN,name_y,'Andy Malik',26,'Georgia')
        fill(c,BLUE); c.rect(-9,28,270,31,fill=1,stroke=0)
        words=['Producer','Programmer','Designer','Educator']
        widths=[r-l for l,r in [ink_bounds(w,'Arial',8.7) for w in words]]
        gap=(252-2*MARGIN-sum(widths))/3
        x=MARGIN
        for i,(word,width) in enumerate(zip(words,widths)):
            aligned_text(c,x,41,word,8.7,color=MUTED)
            if i<3:
                sl,sr=ink_bounds('/','Arial',8.7)
                txt(c,x+width+gap/2-(sl+sr)/2,41,'/',8.7,color=MUTED)
            x+=width+gap
        fill(c,WOOD); c.rect(-9,-9,270,37,fill=1,stroke=0)
        stroke(c,'#70563b',.5); c.line(-9,28,261,28)
        aligned_text(c,MARGIN,11,'me@andymalik.com',9,'Arial',IVORY)
        phone='206-304-6909'
        aligned_text(c,252-MARGIN,11,phone,9,'Arial',IVORY,right=True)
    else:
        for center,label,url in [(68,'Portfolio','https://andymalik.com'),(184,'LinkedIn','https://www.linkedin.com/in/andy-malik')]:
            q=QrCodeWidget(url,barLevel='M',barFillColor=HexColor(IVORY),barBorder=4)
            b=q.getBounds(); sz=94; x=center-sz/2; y=37
            d=Drawing(sz,sz,transform=[sz/(b[2]-b[0]),0,0,sz/(b[3]-b[1]),0,0]); d.add(q)
            renderPDF.draw(d,c,x,y)
            txt(c,center-pdfmetrics.stringWidth(label,'Georgia',12)/2,23,label,12,'Georgia',BRASS)
            c.linkURL(url,(x,y,x+sz,y+sz),relative=1)

for bleed in (False,True):
    name='andy-malik-business-card'+('-bleed' if bleed else '')+'.pdf'
    c=canvas.Canvas(str(OUT/name),pagesize=(270,162) if bleed else (252,144))
    c.setTitle('Andy Malik | Winding Atlas business card')
    c.setAuthor('Andy Malik')
    for back in (False,True):
        if bleed:
            c.setTrimBox((9,9,261,153)); c.setBleedBox((0,0,270,162)); c.translate(9,9)
        face(c,back); c.showPage()
    c.save()

doc=PdfReader(OUT/'andy-malik-business-card.pdf')
subprocess.run(['pdftoppm','-scale-to-x','1008','-scale-to-y','576','-png',str(OUT/'andy-malik-business-card.pdf'),str(OUT/'card')],check=True)
imgs=[Image.open(OUT/f'card-{i+1}.png').convert('RGB') for i in range(2)]
preview=Image.new('RGB',(1128,1362),'#e7e1d7')
draw=ImageDraw.Draw(preview)
for i,img in enumerate(imgs):
    y=55+i*646
    draw.rectangle((64,y+6,1072,y+582),fill='#c8c0b5')
    preview.paste(img,(60,y))
preview.save(OUT/'business-card-preview.png')
for p in doc.pages:
    assert p.mediabox.width==252 and p.mediabox.height==144
    print(p.extract_text())
print('Created two PDFs and rendered both sides for inspection.')

