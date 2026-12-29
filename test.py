from playwright.sync_api import sync_playwright
from pathlib import Path
import os, re

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1024,'height':740},has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('http://127.0.0.1:3000/')
    page.get_by_text('Ready offline',exact=False).wait_for(timeout=10000)
    page.context.set_offline(True)
    page.reload()
    # Idle sways never settle, so play each looping animation once.
    page.add_style_tag(content='*,*::before,*::after{animation-iteration-count:1!important}')
    page.set_default_timeout(8000)
    page.evaluate("""async()=>{for(let src of ['friends.webp','icon.png']){
        let img=new Image();img.src=src;await img.decode()
    }}""")
    assert page.evaluate("document.fonts.check('20px Lilita')&&document.fonts.check('600 20px Fredoka')")
    page.get_by_text('How to play').tap()
    assert page.locator('.step').count()==4
    page.get_by_text('Cards',exact=True).tap()
    assert page.evaluate("new Set([...document.querySelectorAll('.suit [data-face]')].map(c=>c.dataset.face)).size===ids.length")
    page.get_by_text('Grown-ups').tap()
    assert page.locator('#rows tr').count()==32
    page.locator('#box').select_option('2')
    assert page.locator('#rows tr').count()==10
    page.get_by_label('Back').tap()
    page.locator('.deckBox').nth(1).tap()
    assert page.evaluate("mode===1&&localStorage.pawsMode==='1'")
    page.locator('.deckBox').nth(3).tap()
    page.locator('button',has_text=re.compile(r'^\s*Play\s*$')).tap()
    assert page.locator('.banner').count()==1
    assert page.locator('.zone .back').count()==16
    assert page.evaluate("game.deck.length===83")
    page.locator('.active .handFan').first.tap()
    assert page.locator('.spread .card').count()==8
    page.locator('.spread .card').nth(2).tap()
    assert page.evaluate("focusIndex===2")
    page.locator('button',has_text=re.compile(r'^\s*Hide\s*$')).tap()
    assert not page.locator('.spread').count()
    page.evaluate("game.t=1;game.deck.unshift('tower');board()")
    page.locator('button.drawStack').tap()
    assert page.evaluate("phase==='drawPeek'&&game.t===1&&viewer===1")
    assert page.locator('.drawView.flip .peekFace [data-face=tower]').is_visible()
    page.screenshot(path='/tmp/child-draw.png')
    # The child is never timed, so the card waits for a tap.
    page.wait_for_timeout(4800)
    assert page.evaluate("phase==='drawPeek'") and not page.locator('.timed').count()
    page.locator('button',has_text=re.compile(r'^\s*OK\s*$')).tap()
    page.wait_for_function("phase==='board'",timeout=2000)
    assert page.evaluate("phase==='board'&&game.t===0&&game.hands[1].at(-1)==='tower'")
    assert page.locator('.board [data-face]').count()==0
    page.locator('.waiting .handFan').tap()
    assert page.evaluate("viewer===1&&focusIndex===8")
    assert not page.locator('button.drawStack').count()
    page.locator('button',has_text=re.compile(r'^\s*Hide\s*$')).tap()
    page.locator('.active .handFan').tap()
    page.evaluate("game.deck.unshift('see')")
    page.locator('button.drawStack').tap()
    assert page.locator('.drawView:not(.flip) .peekFace [data-face=see]').is_visible()
    page.locator('.drawView .watch').tap()
    page.wait_for_timeout(3800)
    assert page.evaluate("phase==='drawPeek'&&game.t===0")
    page.locator('.helper .go').tap()
    page.locator('.peekFace button.card').tap()
    page.wait_for_function("phase==='board'",timeout=2000)
    assert page.evaluate("phase==='board'&&game.t===1")
    page.evaluate("game.deck.unshift('skip');draw();window.dispatchEvent(new Event('blur'))")
    assert page.evaluate("phase==='board'&&game.t===0&&game.hands[1].at(-1)==='skip'")
    assert not page.locator('.drawView').count()
    page.evaluate("""()=>{start();game.t=1;game.hands=[['no'],['alter5','attack']];board()}""")
    for name in ['Show hand','Play','Look']:
        page.locator('.active .handFan').first.tap() if name=='Show hand' else page.get_by_text(name,exact=True).tap()
    assert page.locator('.lineup .card').count()==5
    assert page.evaluate("document.body.dataset.mood==='child'")
    top=page.evaluate('game.deck[4]')
    page.locator('.lineup .card').last.tap()
    page.locator('button',has_text=re.compile(r'^\s*Done\s*$')).tap()
    assert page.evaluate('game.deck[0]')==top
    page.evaluate("game.hands=[['no'],['attack']];game.t=1;board();play(1,[0])")
    page.locator('.interrupt').tap()
    assert page.evaluate("viewer===0&&phase==='check'&&show")
    page.get_by_text('Nope!',exact=True).tap()
    assert page.evaluate("viewer===1&&phase==='reply'")
    page.wait_for_timeout(6500)
    assert page.evaluate("phase==='reply'") and not page.locator('.timed').count()
    page.locator('button',has_text=re.compile(r'^\s*OK\s*$')).tap()
    page.wait_for_function("phase==='board'",timeout=2000)
    assert page.evaluate("game.t===1&&game.left===1")
    # The adult's side still answers for itself after a few seconds.
    page.evaluate("game.hands=[['no'],['attack']];game.t=1;game.left=1;board();play(1,[0])")
    page.wait_for_function("phase==='board'",timeout=9000)
    assert page.evaluate("game.t===0&&game.left===2")
    page.evaluate(Path('tests.js').read_text())
    page.set_default_timeout(4000)
    js=page.evaluate
    # Check sound enabled from an actual screen tap, and render the embedded clips.
    assert js("ctx?.state==='running' && Object.keys(clips).length===13")
    assert js("""async()=>{
        silence()
        const real=ctx, results=[]
        try{
          for(const name of Object.keys(clips)){
            ctx=new OfflineAudioContext(1,64000,32000)
            fx(name)
            const frames=(await ctx.startRendering()).getChannelData(0)
            results.push(frames.some(n=>Math.abs(n)>.08))
          }
        } finally {ctx=real}
        return results.every(Boolean)
    }""")
    js("menu()")
    page.locator('#gear').tap()
    page.locator('#effects').tap()
    assert js("!soundOn && !sources.size && localStorage.pawsEffects==='off'")
    page.locator('#effects').tap()
    assert js("soundOn && localStorage.pawsEffects==='on'")
    # Restarting a round takes two taps, and pausing keeps it.
    js("start()")
    page.locator('.pause').tap()
    js("game.log='same round'")
    page.locator('#again').tap()
    assert js("game.log==='same round'")
    page.locator('#again').tap()
    assert js("game.log==='First turn'&&!helper&&phase==='board'")
    page.locator('.pause').tap()
    page.get_by_text('Continue',exact=True).tap()
    assert js("!helper&&phase==='board'")
    page.emulate_media(reduced_motion='reduce')
    for w,h in [(1024,660),(1180,820),(1366,1024),(1024,768),(820,1180)]:
        page.set_viewport_size({'width':w,'height':h})
        for seat in (0,1):
            visible=js("""p=>{
              mode=3;start();game.t=p;game.hands[p]=['bottom','garbage','now','target','swap','impl','personal','share'];openHand(p)
              return [...document.querySelectorAll('.spread .card,button.drawStack,.bar button')].filter(c=>{
                let b=c.getBoundingClientRect()
                return c.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
              }).length
            }""",seat)
            assert visible==12,(w,h,seat,visible)
            js("game.hands[game.t]=Array(21).fill('see');game.fresh[game.t]=20;openHand(game.t)")
            assert js("""()=>{
              const belt=document.querySelector('.spread')
              const c=belt.querySelector('.pick'),b=c.getBoundingClientRect()
              return c.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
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
        target=center('.playSurface .pile')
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
        page.locator('.bar .go').tap()
        assert js("phase==='reply'&&game.last==='see'")
        js("game.deck=['safe','see','mark','boom'];insert(game.t,'mix','Choose',board)")
        assert not page.locator('#position').count()
        page.locator('button',has_text=re.compile(r'^\s*Look\s*$')).tap()
        page.get_by_text('Middle',exact=True).tap()
        page.get_by_text('Put it back',exact=True).tap()
        assert js("game.deck[2]==='mix'&&phase==='board'")
        js("steal(game.t,'trio')")
        page.locator('.requestFan [data-face=safe]').tap()
        assert js("document.querySelector('#want').value==='safe'")
    # A round survives Safari reloading the tab, and a finished one does not.
    js("start()")
    before=js("JSON.stringify(game)")
    page.reload()
    page.add_style_tag(content='*,*::before,*::after{animation-iteration-count:1!important}')
    assert js("JSON.stringify(game)")==before
    page.get_by_text('Continue',exact=True).tap()
    assert js("phase==='board'")
    js("win(0,'boom')")
    assert js("!localStorage.pawsRound")
    # Matching cards lift together and one button plays the pair.
    js("start();game.t=0;game.hands=[['c1','skip','c1'],['safe']];board();openHand(0);focusCard(0)")
    assert page.locator('.slot .match').count()==1 and page.locator('.slot .pick').count()==1
    page.get_by_text('Steal',exact=True).tap()
    assert js("phase==='reply'&&game.hands[0].join()==='skip'")
    # OK lets a card happen without waiting for the clock.
    page.locator('button',has_text=re.compile(r'^\s*OK\s*$')).tap()
    assert js("phase==='peek'&&!show")
    page.locator('button',has_text=re.compile(r'^\s*Look\s*$')).tap()
    page.locator('button',has_text=re.compile(r'^\s*OK\s*$')).tap()
    assert js("phase==='board'&&game.hands[0].includes('safe')")
    # Only cards that can be played offer a way to play them.
    js("game.hands[0]=['safe','c1'];board();openHand(0)")
    assert page.locator('.bar .rest').is_disabled() and not page.locator('.bar .go').count()
    # An explosion is loud, unless a Streaking Kitten is keeping it secret.
    for hand,loud in [("['safe']",True),("['safe','streak']",False)]:
        js("game.t=0;game.left=1;game.hands[0]="+hand+";game.deck.unshift('boom');board();draw()")
        assert js("document.body.dataset.mood==='boom'")==loud and page.locator('.bang').count()==loud
        js("task.complete()")
        assert js("phase")==('insert' if loud else 'board')
    # Prompts and long lists must fit the screen from either seat.
    for w,h in [(1180,820),(1024,768),(1366,1024),(820,1180)]:
        page.set_viewport_size({'width':w,'height':h})
        for seat in (0,1):
            for name,setup in [('request',"steal(p,'trio')"),('insert',"insert(p,'boom','Defused!',board);show=true;render()"),('future',"look(p,'alter5');show=true;render()"),('won',"win(1-p,'boom')"),('reply',"game.last='share';reply(1-p,'share',p)")]:
                bad=js("(p)=>{mode=3;start();game.t=p;"+setup+";const r=[...app.querySelectorAll('.dialog button,.dialog h2')].map(e=>e.getBoundingClientRect());const f=app.querySelector('.requestFan');return r.filter(b=>b.left<0||b.top<0||b.right>innerWidth+1||b.bottom>innerHeight+1).length+(f&&f.scrollHeight>f.clientHeight+2?100:0)}",seat)
                assert not bad,(name,w,h,seat,bad)
    assert not errors,errors
    print('Offline assets, effects, drag, cancel, tap, deck and expansion tests passed')
