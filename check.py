import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1024,'height':720},has_touch=True)
 page.on('pageerror',lambda e:print(e))
 page.goto('http://127.0.0.1:3000/')
 page.wait_for_timeout(500)
 for name,js in [('menu',''),('board','start();game.t=0;board()'),('hand','openHand(0)'),('play',"reply(0,'share');game.last='share';render()")]:
  if js:page.evaluate(js)
  page.screenshot(path='/tmp/'+name+'.png')
