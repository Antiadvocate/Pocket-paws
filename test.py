from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1024,'height':740},has_touch=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:3000/')
 page.get_by_text('Ready offline',exact=False).wait_for(timeout=6000)
 page.context.set_offline(True)
 page.reload()
 page.get_by_text('Rules & counts').tap()
 assert page.locator('#rows tr').count()==32
 page.locator('#box').select_option('2')
 assert page.locator('#rows tr').count()==10
 page.get_by_text('Back',exact=True).first.tap()
 page.get_by_text('Deal cards').tap()
 assert page.locator('.zone .back').count()==16
 page.get_by_text('Show hand').tap()
 assert page.locator('.zone .back').count()==8
 page.get_by_text('Hide',exact=True).tap()
 page.get_by_text('Draw',exact=True).tap()
 assert page.evaluate("phase in {insert:1,reveal:1}")
 page.evaluate('''()=>{
 const ok=x=>{if(!x)throw Error('failed at '+phase+' '+JSON.stringify(game))}
 for (mode of [0,1,2]){
 start();ok(game.deck.length===(mode?35:24));ok(game.deck.filter(k=>k==='boom').length===1)
 ok(game.hands.every(h=>h.length===8&&h.includes('safe')))
 let i=0
 while(phase!=='won'&&i++<80){
 if(phase==='board')draw(false)
 else if(phase==='reveal')afterPeek()
 else if(phase==='insert'){show=true;render();insert()}
 else throw Error(phase)
 }
 ok(phase==='won')
 }
 function set(a,b){start();game.t=0;game.hands=[a,b];board()}
 function use(){selected=[0];play()}
 set(['attack','no'],['attack','no']);use();nope();nope();accept();ok(game.left===2);use();accept();ok(game.left===4&&game.t===0)
 set(['c0','wild'],['safe']);selected=[0,1];play();accept();ok(secret==='safe'&&game.hands[0][0]==='safe')
 set(['favor'],['c0']);use();accept();ok(phase==='give');transfer(0);ok(secret==='c0')
 set(['skip','skip','skip'],['safe']);selected=[0,1,2];play();accept();requestCard();ok(secret==='safe')
 for (let k of [...extras.filter(x=>x!=='wild'),'mix','see','skip']){
 set([k],['no']);use();accept();if(phase==='future'){moveFront(1);doneFuture();if(phase==='shared')doneFuture()}
 if(phase==='insert'){show=true;render();insert()}
 if(phase==='reveal')afterPeek()
 ok(phase==='board')
 }
 }''')
 assert not errors,errors
 print('Offline reload, guide, privacy, draw, all decks, scoring, actions and combos passed')
