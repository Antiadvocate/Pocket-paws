from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1024,'height':720});page.on('pageerror',lambda e:print(e));page.goto('http://127.0.0.1:3000/');page.screenshot(path='/tmp/menu.png');page.evaluate('start();toggle()');page.screenshot(path='/tmp/game.png');page.set_content('<body style="margin:0;background:#ffcd54;padding:30px">'+page.evaluate("cat('safe')")+'</body>');page.set_viewport_size({'width':512,'height':512});page.screenshot(path='public/icon.png')
