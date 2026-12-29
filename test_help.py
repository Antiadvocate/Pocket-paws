"""Exercise the child's helper offline with a deterministic local speech provider."""
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1024,'height':680},has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(3000)
    page.goto('http://127.0.0.1:3000/')
    page.get_by_text('Ready offline',exact=False).wait_for(timeout=10000)
    page.context.set_offline(True)
    page.reload()
    # Idle sways never settle, so play each looping animation once.
    page.add_style_tag(content='*,*::before,*::after{animation-iteration-count:1!important}')
    page.set_default_timeout(5000)
    js=page.evaluate
    print('Host voices',js('synth?.getVoices().map(v=>v.name)'))
    tap=lambda s:page.locator(s).first.tap()
    def shot(name):
        page.wait_for_timeout(550)
        page.screenshot(path='/tmp/'+name+'.png')
    shot('audio-menu')
    tap('#gear')
    tap('#audioSetup')
    shot('audio-test')
    js("""()=>{
        window.lines=[];window.cancels=0
        synth.getVoices=()=>[{lang:'en-US',localService:false,voiceURI:'cloud'}]
        synth.cancel=()=>cancels++
        synth.speak=u=>{lines.push(u.text);window.lastSpeech=u}
        window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
    }""")
    tap('#tryVoice')
    assert not js('lines.length') and not page.locator('#verified').is_visible()
    js("synth.getVoices=()=>[{lang:'en-US',localService:true,voiceURI:'test'}]")
    tap('#tryVoice')
    assert js("lines.length===1 && lines[0].startsWith('Hello') && !voice")
    assert js("lines[0].includes('tap the big green check mark')")
    assert page.locator('#verified').is_visible()
    shot('audio-confirm')
    js('lastSpeech.onend()')
    tap('#verified')
    assert js('!!voice')
    assert page.locator('#audioSetup em').inner_text()=='On'
    js("closeHelp();start();game.t=1;game.hands[1]=['see','no','c1','tower','curse','c2','pot','bottom'];board();openHand(1)")
    shot('audio-hand')
    tap('.tip .hear')
    assert js("lines.length===2 && lines[1].startsWith('See the Future.')")
    tap('.spread .slot:nth-child(2) button')
    assert js('playing===null && cancels===2')
    tap('.watch')
    shot('audio-movie')
    assert js('lines.length===2')
    tap('.helper .hear')
    assert js("lines[2].startsWith('Nope.')")
    tap('.helper .corner')
    assert js('!playing')
    tap('.tip .hear')
    tap('.bar .hide')
    assert js("phase==='board' && !playing")
    js("game.deck=['skip','mix','no','see','safe','attack'];look(1,'alter5')")
    assert not page.locator('.hear,.watch,.dialog [data-face]').count()
    tap('.dialog .bar .go')
    shot('audio-future')
    before=js('game.deck.slice()')
    tap('.lineup .next:nth-child(2) .hear')
    assert js("lines.at(-1).startsWith('Shuffle.')")
    tap('.lineup .next:nth-child(4) .watch')
    tap('.helper .go')
    tap('.dialog .bar .go')
    assert js('game.deck')==before
    js("peek(1,'skip',board)")
    assert not page.locator('.hear,.watch').count()
    tap('.dialog .bar .go')
    tap('.dialog .hear')
    assert js("lines.at(-1).startsWith('Skip.')")
    js("window.dispatchEvent(new Event('blur'))")
    assert js('!playing&&!voice&&!show&&!helper')
    assert not page.locator('.hear,.watch').count()
    tap('.dialog .bar .go')
    # With the headphones forgotten, cards stay silent and the movie says why.
    assert not page.locator('.dialog .hear').count()
    tap('.dialog .watch')
    tap('.helper .hear')
    assert js('!playing&&!voice')
    assert page.locator('.silentNote').is_visible()
    tap('.helper .corner')
    js("board();openHand(0)")
    assert not page.locator('.hear').count()
    js("""()=>{
      for(let k of ids){
       if(!spoken(k)||stories[k].length!==3)throw Error(k)
       movie(k)
       if(helper.querySelectorAll('.beat').length!==3)throw Error('Missing frames for '+k)
       closeHelp()
      }
      board();game.blind[1]=true;openHand(1)
      if(document.querySelector('.spread'))throw Error('blind')
    }""")
    page.emulate_media(reduced_motion='reduce')
    js('start();movie("safe")')
    assert js('document.getAnimations().length===0')
    js('menu()')
    tap('#gear')
    tap('#audioSetup')
    tap('#tryVoice')
    js('lastSpeech.onerror()')
    assert not page.locator('#verified').is_visible() and not js('voice')
    tap('#tryVoice')
    tap('#tryVoice')
    assert not page.locator('#verified').is_visible() and not js('voice')
    tap('#tryVoice')
    # Confirm while the greeting is playing, without any speech end event.
    tap('#verified')
    assert js('!!voice && !playing')
    assert page.locator('#audioSetup em').inner_text()=='On'
    js('lastSpeech.onend()')
    assert js('!!voice')
    assert not errors,errors
    print('Private help checks passed for all 36 cards.')

