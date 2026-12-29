"""Exercise Eli's helper offline with a deterministic local speech provider."""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1024,'height':680},has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(3000)
    page.goto('http://127.0.0.1:3000/')
    page.get_by_text('Ready offline',exact=False).wait_for(timeout=10000)
    page.context.set_offline(True)
    page.reload()
    js=page.evaluate
    print('Host voices',js('synth?.getVoices().map(v=>v.name)'))
    tap=lambda s:page.locator(s).first.tap()
    def shot(name):
        page.wait_for_timeout(550)
        page.screenshot(path='/tmp/'+name+'.png')
    shot('audio-menu')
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
    js('lastSpeech.onend()')
    tap('#verified')
    assert js('!!voice')
    js("start();game.t=1;game.hands[1]=['see','no','c1','tower','curse','c2','pot','bottom'];board();openHand(1)")
    shot('audio-hand')
    tap('aside .hear')
    assert js("lines.length===2 && lines[1].startsWith('See the Future.')")
    tap('.spread .slot:nth-child(2) button')
    assert js('playing===null && cancels===2')
    tap('.watch')
    shot('audio-movie')
    assert js('lines.length===2')
    tap('.helper .hear')
    assert js("lines[2].startsWith('Nope.')")
    tap('.corner')
    assert js('!playing')
    tap('aside .hear')
    tap('.rim .berry')
    assert js("phase==='board' && !playing")
    js("game.deck=['skip','mix','no','see','safe','attack'];look(1,'alter5')")
    assert not page.locator('.hear,.watch,.dialog [data-face]').count()
    tap('.dialog .gold')
    shot('audio-future')
    before=js('game.deck.slice()')
    tap('.lineup .readable:nth-child(2) .hear')
    assert js("lines.at(-1).startsWith('Shuffle.')")
    tap('.lineup .readable:nth-child(4) .watch')
    tap('.helper .gold')
    tap('.dialog .gold')
    assert js('game.deck')==before
    js("peek(1,'skip',board)")
    assert not page.locator('.hear,.watch').count()
    tap('.dialog .gold')
    tap('.dialog .hear')
    assert js("lines.at(-1).startsWith('Skip.')")
    js("window.dispatchEvent(new Event('blur'))")
    assert js('!playing&&!voice&&!show&&!helper')
    assert not page.locator('.hear,.watch').count()
    tap('.dialog .gold')
    tap('.dialog .hear')
    assert js('!playing&&!voice')
    tap('.corner')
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
    assert not errors,errors
    print('Private help checks passed for all 36 cards.')

