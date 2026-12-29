from pathlib import Path
import csv,json
cards={}
for line in Path('cards.txt').read_text().splitlines():
 k,n,c,r=line.split('|')
 cards[k]=[n,[int(d,36) for d in c],r]
totals=[sum(row[1][i] for row in cards.values()) for i in range(5)]
assert totals==[56,20,15,20,121],totals
with open('public/counts.csv','w',encoding='utf-8-sig') as f:
 w=csv.writer(f)
 w.writerow(['Card','Original','NSFW','Imploding','Streaking','Barking','Recipes for Disaster','Effect in brief'])
 for n,c,r in cards.values():w.writerow([n,c[0],*c,r])
 w.writerow(['Total',56,*totals])
page=Path('game.html').read_text().replace('CARD_DATA',json.dumps(cards,ensure_ascii=False))
for token,source in [('GAME_LOGIC','play.js'),('GAME_UI','ui.js'),('GAME_HELP','help.js'),('GAME_STYLE','style.css')]:
 page=page.replace(token,Path(source).read_text())
Path('public/index.html').write_text(page)
