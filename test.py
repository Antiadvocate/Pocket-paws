from playwright.sync_api import sync_playwright
from pathlib import Path

with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1024,'height':740},has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:3000/')
    page.get_by_text('Ready offline',exact=False).wait_for(timeout=10000)
    page.context.set_offline(True)
    page.reload()
    page.evaluate("""async()=>{for(let src of ['table.png','friends.png']){
        let img=new Image();img.src=src;await img.decode()
    }}""")
    page.get_by_text('Rules & counts').tap()
    assert page.locator('#rows tr').count()==32
    page.locator('#box').select_option('2')
    assert page.locator('#rows tr').count()==10
    page.get_by_text('Back',exact=True).first.tap()
    page.get_by_text('Deal cards').tap()
    assert page.locator('.zone .back').count()==16
    assert page.evaluate("game.deck.length===83")
    page.locator('.active .handFan').first.tap()
    assert page.locator('.grid .card').count()==8
    page.locator('.grid .card').nth(2).tap()
    assert page.evaluate("focusIndex===2")
    page.get_by_text('Hide',exact=True).tap()
    assert not page.locator('.grid').count()
    page.evaluate("game.t=1;game.deck.unshift('tower');board()")
    page.locator('.active .drawAction').tap()
    assert page.evaluate("phase==='board'&&game.t===0&&game.hands[1].at(-1)==='tower'")
    assert page.locator('.board [data-face]').count()==0
    page.locator('.waiting .handFan').tap()
    assert page.evaluate("viewer===1&&focusIndex===8")
    assert not page.locator('.hand .drawAction').count()
    page.get_by_text('Hide',exact=True).tap()
    page.locator('.active .handFan').tap()
    page.evaluate("game.deck.unshift('see')")
    page.locator('.hand .drawAction').tap()
    assert page.evaluate("phase==='board'&&game.t===1")
    page.evaluate("""()=>{start();game.t=1;game.hands=[['no'],['alter5','attack']];board()}""")
    for name in ['Show hand','Play card','Reveal']:
        page.locator('.active .handFan').first.tap() if name=='Show hand' else page.get_by_text(name,exact=True).tap()
    assert page.locator('.lineup .card').count()==5
    top=page.evaluate('game.deck[4]')
    page.locator('.lineup .card').last.tap()
    page.get_by_text('Done',exact=True).tap()
    assert page.evaluate('game.deck[0]')==top
    page.evaluate("game.hands=[['no'],['attack']];game.t=1;board();play(1,[0])")
    page.locator('.interrupt').tap()
    assert page.evaluate("viewer===0&&phase==='check'&&show")
    page.get_by_text('Nope!',exact=True).tap()
    assert page.evaluate("viewer===1&&phase==='reply'")
    page.wait_for_function("phase==='board'",timeout=9000)
    assert page.evaluate("game.t===1&&game.left===1")
    page.evaluate(Path('tests.js').read_text())
    for w,h in [(1024,660),(1180,820),(1366,1024),(1024,768),(820,1180)]:
        page.set_viewport_size({'width':w,'height':h})
        print(w,h,page.evaluate("""()=>{
          mode=3;start();game.t=0;game.hands[0]=['bottom','garbage','now','target','swap','impl','personal','share'];openHand(0)
          const grid=document.querySelector('.grid')
          return {overflow:grid.scrollHeight-grid.clientHeight,clips:[...grid.querySelectorAll('button')].filter(x=>x.scrollHeight>x.clientHeight+2).map(x=>x.innerText)}
        }"""))
    assert not errors,errors
    print('Offline assets, touch UI, deck and expansion tests passed')
