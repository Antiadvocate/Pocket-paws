from build import cards,totals
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.utils import simpleSplit
from reportlab.lib.colors import HexColor
c=Canvas('Pocket-Paws-guide.pdf',pagesize=(612,792))
c.setTitle('Pocket Paws | Box counts and two-player rules')
ink='#103e3b';mint='#e8f4ee';gold='#ffd066'
def box(x,y,w,h,col):
 c.setFillColor(HexColor(col));c.rect(x,y,w,h,fill=1,stroke=0)
def label(x,y,s,size=10,b=False,col=ink,center=False):
 c.setFont('Helvetica-Bold' if b else 'Helvetica',size);c.setFillColor(HexColor(col))
 (c.drawCentredString if center else c.drawString)(x,y,str(s))
def head(t,s,i):
 box(0,694,612,98,ink);label(32,764,'POCKET PAWS     /     FAMILY TABLE GUIDE',10,True,gold)
 label(32,730,t,25,True,'#ffffff');label(32,709,s,10,False,'#ffffff')
 label(32,21,'Independent summary  /  Exploding Kittens publisher instructions and field guides',9)
 label(551,21,f'{i} / 3',9,True)
def para(y,s,x=32,w=548,size=10,step=13):
 for line in simpleSplit(s,'Helvetica',size,w):
  label(x,y,line,size);y-=step
 return y
head('How many of each card?','Each column represents one box. Base means either Original or NSFW. Recipes is a separate collection.',1)
for i,(n,counts) in enumerate([('Card',['Base','Imploding','Streaking','Barking','Recipes'])]+[(n,v) for n,v,_ in cards.values()]+[('Full box',totals)]):
 y=664-16*i
 box(30,y-4,552,16,gold if i in (0,33) else mint if i%2==0 else '#ffffff')
 label(37,y,n,10,True if i in (0,33) else False)
 for j,v in enumerate(counts):label(268+j*69,y,v or '–',10,True if v else False,ink if v else '#94adaa',True)
para(108,'Matching cats come in sets of four. Either base box has five families. Recipes for Disaster has four. The number after a card name is part of its effect. Count cards with different pictures but the same title together.')
label(32,69,'Sources   /   Tap a box for the official instructions online',10,True)
for i,(title,page) in enumerate(zip(['Original','NSFW (adult art)','Imploding','Streaking','Barking','Recipes'],['rules-kittens','how-to-play-exploding-kittens-nsfw-edition','rules-imploding-kittens','rules-streaking-kittens','rules-barking-kittens','rules-recipes-for-disaster'])):
 x=32+92*i;label(x,48,title,9,True,'#147868');c.linkURL('https://www.explodingkittens.com/pages/'+page,(x,40,x+88,61))
c.showPage()
for page in [2,3]:
 head('Two players, one deck' if page==2 else 'Expansion effects','All In combines one base deck with Imploding, Streaking and Barking Kittens.',page)
 y=670
 if page==2:
  for name,s in [('Classic deal','Set aside the four Exploding Kittens and six Defuses. Give each player a Defuse. Shuffle two more into the 46 other cards and deal seven each. Return one kitten to the pile and shuffle. You each hold eight cards and the pile has 35. For a quick game remove 11 random cards before returning the kitten.'),
  ('All In deal','The game deals eight cards each, sets aside six duplicate cards for the Tower, and shuffles one Exploding and one Imploding Kitten into the pile. That leaves 83 cards to draw. A meow means Eli goes. Two knocks mean you go. The table turns blue for you and pink for Eli. Tap your fan to look, and tap Hide for privacy.'),
  ('Play','Tap a card and then Play, or drag it onto the table. Tap Draw to finish. Two matching titles steal a random card. Three let you ask for a specific card, which you only get if your rival has it. The last player standing wins.')]:
   label(32,y,name,12,True);y=para(y-15,s)-10
 else:
  label(32,y,'Adjust the kittens before playing',12,True)
  y=para(y-15,'For two with Streaking, use two Exploding Kittens. With both Streaking and Imploding, use one Exploding and one Imploding. The two-player Imploding variant also uses one of each. For Recipes, follow your chosen recipe booklet.')-12
  label(32,y,'At the iPad',12,True)
  y=para(y-15,'Curse is called Sleepy Spell. Blind plays and blind Defuses use random picks. To use Alter the Future NOW, open your hand between actions. The player who receives a redirected draw takes its consequences. A pair steals randomly, even when a card is marked.')-10
 for i,(n,v,r) in enumerate(list(cards.values())[:15] if page==2 else list(cards.values())[15:]):
  lines=simpleSplit(r,'Helvetica',9.6,378);h=max(27,12*len(lines)+10)
  if i%2==0:box(30,y-h+11,552,h,mint)
  label(36,y-5,n,9.6,True)
  para(y-5,r,197,378,9.6,12);y-=h
 print(page,y);assert y>27
 c.showPage()
c.save()
