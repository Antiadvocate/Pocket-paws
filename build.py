from pathlib import Path
import csv,json,base64,wave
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
for token,source in [('GAME_LOGIC','play.js'),('GAME_BOTS','bots.js'),('GAME_UI','ui.js'),('GAME_TABLE','table.js'),('GAME_LESSONS','lessons.js'),('GAME_LEARN','learn.js'),('GAME_TRACK','track.js'),('GAME_PICTURES','pictures.js'),('GAME_IDEAS','ideas.js'),('GAME_TUTOR','tutor.js'),('GAME_SOUND','sound.js'),('GAME_HELP','help.js'),('GAME_STYLE','style.css')]:
 page=page.replace(token,Path(source).read_text())
for name in ['pixelify','andika']:
 page=page.replace('FONT_'+name.upper(),base64.b64encode(Path('fonts/'+name+'.woff2').read_bytes()).decode())
effects={}
for path in sorted(Path('effects').glob('*.wav')):
 with wave.open(str(path)) as sample:
  assert (sample.getframerate(),sample.getsampwidth(),sample.getnchannels())==(32000,2,1)
  effects[path.stem]=base64.b64encode(sample.readframes(sample.getnframes())).decode()
assert set(effects)=={'tick','lift','draw','place','shuffle','yours','child','nope','grab','peek','boom','saved','win'}
Path('public/index.html').write_text(page.replace('SOUND_DATA',json.dumps(effects)))
