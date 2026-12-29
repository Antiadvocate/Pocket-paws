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
    assert page.locator('.spread .card').count()==8
    page.locator('.spread .card').nth(2).tap()
    assert page.evaluate("focusIndex===2")
    page.get_by_text('Hide',exact=True).tap()
    assert not page.locator('.spread').count()
    page.evaluate("game.t=1;game.deck.unshift('tower');board()")
    page.locator('button.drawStack').tap()
    assert page.evaluate("phase==='drawPeek'&&game.t===1&&viewer===1")
    assert page.locator('.drawView.flip .peekFace [data-face=tower]').is_visible()
    page.screenshot(path='/tmp/eli-draw.png')
    page.wait_for_function("phase==='board'",timeout=7000)
    assert page.evaluate("phase==='board'&&game.t===0&&game.hands[1].at(-1)==='tower'")
    assert page.locator('.board [data-face]').count()==0
    page.locator('.waiting .handFan').tap()
    assert page.evaluate("viewer===1&&focusIndex===8")
    assert not page.locator('button.drawStack').count()
    page.get_by_text('Hide',exact=True).tap()
    page.locator('.active .handFan').tap()
    page.evaluate("game.deck.unshift('see')")
    page.locator('button.drawStack').tap()
    assert page.locator('.drawView:not(.flip) .peekFace [data-face=see]').is_visible()
    page.locator('.drawView .watch').tap()
    page.wait_for_timeout(3800)
    assert page.evaluate("phase==='drawPeek'&&game.t===0")
    page.locator('.helper .gold').tap()
    page.locator('.peekFace button.card').tap()
    page.wait_for_function("phase==='board'",timeout=2000)
    assert page.evaluate("phase==='board'&&game.t===1")
    page.evaluate("game.deck.unshift('skip');draw();window.dispatchEvent(new Event('blur'))")
    assert page.evaluate("phase==='board'&&game.t===0&&game.hands[1].at(-1)==='skip'")
    assert not page.locator('.drawView').count()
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
    page.set_default_timeout(4000)
    js=page.evaluate
    # Check sound enabled from an actual screen tap, and render the embedded clips.
    assert js("ctx?.state==='running' && Object.keys(clips).length===5")
    assert js("""async()=>{
        silence()
        const real=ctx, results=[]
        try{
          for(const name of Object.keys(clips)){
            ctx=new OfflineAudioContext(1,48000,24000)
            fx(name)
            const frames=(await ctx.startRendering()).getChannelData(0)
            results.push(frames.some(n=>Math.abs(n)>.08))
          }
        } finally {ctx=real}
        return results.every(Boolean)
    }""")
    js("menu()")
    page.locator('#effects').tap()
    assert js("!soundOn && !sources.size && localStorage.pawsEffects==='off'")
    page.locator('#effects').tap()
    assert js("soundOn && localStorage.pawsEffects==='on'")
    page.emulate_media(reduced_motion='reduce')
    for w,h in [(1024,660),(1180,820),(1366,1024),(1024,768),(820,1180)]:
        page.set_viewport_size({'width':w,'height':h})
        for seat in (0,1):
            visible=js("""p=>{
              mode=3;start();game.t=p;game.hands[p]=['bottom','garbage','now','target','swap','impl','personal','share'];openHand(p)
              return [...document.querySelectorAll('.spread .card,button.drawStack,.rim .berry')].filter(c=>{
                let b=c.getBoundingClientRect()
                return c.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
              }).length
            }""",seat)
            assert visible>=(10 if w>h else 6),(w,h,seat,visible)
            js("game.hands[game.t]=Array(21).fill('see');game.fresh[game.t]=20;openHand(game.t)")
            assert js("""()=>{
              const belt=document.querySelector('.spread')
              const c=belt.querySelector('.pick'),b=c.getBoundingClientRect()
              return belt.scrollLeft>0 && c.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
                && app.scrollWidth<=app.clientWidth+2
            }"""),(w,h,seat)
        print(w,h,'both hands accessible')
    page.set_viewport_size({'width':1024,'height':720})
    def center(selector):
        box=page.locator(selector).bounding_box()
        return box['x']+box['width']/2,box['y']+box['height']/2
    for seat in (0,1):
        js("""p=>{start();game.t=p;game.hands[p]=['safe','skip','see','c0','c1','mix','no','streak'];board();openHand(p)}""",seat)
        assert js("focusIndex===1")
        page.locator('.spread .slot:first-child button').tap()
        assert js("focusIndex===0")
        card='.spread .slot:nth-child(2) button'
        origin=center(card)
        target=center('.drop')
        page.mouse.move(*origin)
        page.mouse.down()
        page.mouse.move(*target,steps=8)
        assert page.locator('.carried').count()
        page.mouse.move(*origin,steps=6)
        page.mouse.up()
        assert js("phase==='hand'&&game.hands[viewer].length===8&&!drag")
        page.mouse.move(*origin)
        page.mouse.down()
        page.mouse.move(*target,steps=8)
        page.mouse.up()
        assert js("phase==='reply'&&game.last==='skip'&&game.hands[game.t].length===7")
        js("board();openHand(game.t)")
        page.locator('.spread .slot:nth-child(2) button').tap()
        page.locator('.drop').tap()
        assert js("phase==='reply'&&game.last==='see'")
        js("game.deck=['safe','see','mark','boom'];insert(game.t,'mix','Choose',board)")
        assert not page.locator('#position').count()
        page.get_by_text('Reveal',exact=True).tap()
        page.get_by_text('Middle',exact=True).tap()
        page.get_by_text('Put it back',exact=True).tap()
        assert js("game.deck[2]==='mix'&&phase==='board'")
        js("steal(game.t,'trio')")
        page.locator('.requestFan [data-face=safe]').tap()
        assert js("document.querySelector('#want').value==='safe'")
    assert not errors,errors
    print('Offline assets, effects, drag, cancel, tap, deck and expansion tests passed')
