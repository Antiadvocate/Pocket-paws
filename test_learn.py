"""Challenges: right answers, prizes, gentle mistakes, switches, read-along and layout."""
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
    page=b.new_page(viewport={'width':1180,'height':820},has_touch=True,reduced_motion='reduce',service_workers='block')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(4000)
    page.goto('http://127.0.0.1:3000/')
    js=page.evaluate
    # Every generated question has one right answer among three different choices.
    print(js("""()=>{
      const need=(x,l)=>{if(!x)throw Error(JSON.stringify(l))}
      let sums=0,names=0
      for(foes of [0,1,2,3])for(let i=0;i<300;i++){
        mode=i%4;start();thinking++
        game.hands=game.hands.map(()=>Array(Math.floor(Math.random()*24)).fill('c0'))
        for(const level of [0,1,2,3]){
          skill.sums=level;const l=sumQuestion(),[a,op,b]=l.sum.split(' ');sums++
          need((op==='+'?+a+ +b:op==='−'?a-b:a*b)===l.answer&&l.answer>=0,l)
          need(l.options.length===3&&new Set(l.options).size===3&&l.options.includes(l.answer)&&l.options.every(n=>n>=0),l)
          need(!/undefined|NaN/.test(l.ask+l.hint+l.said)&&l.hint&&l.ask.includes(a)&&l.ask.includes(b),l)
          if(level===0)need(l.answer<=11&&a<=10,l)
          if(l.paws){const d=document.createElement('div');d.innerHTML=pawCount(l);need(d.querySelectorAll('svg').length===(op==='−'?+a:l.answer),l)}
        }
      }
      for(let i=0;i<2400;i++){
        skill.words=i%3;const l=wordQuestion();names++
        need(l.options.length===3&&new Set(l.options).size===3&&l.options.includes(l.answer),l)
        const start=l.hint.slice(15,-1);need(l.options.filter(o=>o.startsWith(start)).length===1,l)
        if(!skill.words)need(l.options.every(o=>o===l.answer||o[0]!==l.answer[0]),l)
        // A clue fits just one of the choices.
        if(skill.words===2){const clue=l.ask.slice(22);need(!l.card&&l.options.every(o=>ids.some(k=>plainName(k)===o&&tip(k)===clue)===(o===l.answer)),l)}
      }
      for(const m of [0,1,2,3]){mode=m;foes=1;start();const deck=new Set([...game.deck,...game.hands.flat(),'safe'])
        for(let i=0;i<300;i++){const w=prizes(3);need(new Set(w).size===3&&w.every(k=>deck.has(k)),[m,w,[...deck]])}}
      for(const k of ids){
        // The lit word is counted from the spoken text, so the two must line up.
        const count=t=>t.trim().split(/\\s+/).length,holder=document.createElement('div')
        holder.innerHTML=namePlate(k)+stories[k].map(s=>wordy(s[1])).join('')
        need(holder.querySelectorAll('.w').length===count(spoken(k)),k)
      }
      skill={words:0,sums:0,run:{words:0,sums:0}}
      return sums+' sums and '+names+' word questions checked'
    }""".replace('\\\\','\\')))
    setup="g=>{closeHelp();foes=1;level=0;mode=3;start();thinking++;botTurn=()=>{};Object.assign(game,{hands:[['c0','c1'],['c2']],deck:['skip','c3','c4','boom','impl']},g);board()}"
    choice=lambda right:page.locator('.choice:not(:disabled)[data-value="%s"]'%js("right=>game.quiz.options.find(o=>(o===game.quiz.answer)===right&&!game.quiz.missed.includes(o))",right))
    button=page.locator('.board:not([inert]) .tryIt, .playSurface .tryIt')
    # It is optional: drawing works as always and never asks anything.
    js(setup,{})
    assert button.count()==1
    page.locator('button.drawStack').tap()
    assert page.locator('.drawView').count() and not page.locator('.choice').count()
    # Right the first time: pick one of three, and it lands in the open hand, ready to play.
    js(setup,{})
    button.tap()
    assert js("phase==='challenge'&&game.quiz.kind==='sums'") and page.locator('.choice').count()==3
    first=js("game.quiz.ask")
    page.get_by_role('button',name='Not now').tap()
    button.tap()
    assert js("game.quiz.ask")==first
    page.get_by_role('button',name='Hint').tap()
    assert page.locator('.nudge p').inner_text().startswith('Start at') and page.locator('.pips svg').count()
    choice(True).tap()
    page.wait_for_function("phase==='prize'")
    assert page.locator('.lineup .card').count()==3
    won=page.locator('.lineup .card').nth(1).get_attribute('data-face')
    page.locator('.lineup .card').nth(1).tap()
    assert js("k=>phase==='hand'&&game.t===0&&game.hands[0].length===3&&game.hands[0][focusIndex]===k",won)
    assert not button.count() and js("skill.run.sums===1&&JSON.parse(localStorage.pawsSkill).run.sums===1")
    # One go a turn, then a new one next turn, of the other kind.
    js("board()")
    assert not button.count()
    js("finish();game.t=0;board()")
    button.tap()
    assert js("game.quiz.kind==='words'") and page.locator('.mystery').count()==1
    # One miss fades, hints and still wins a card.
    choice(False).tap()
    assert page.locator('.choice:disabled').count()==1 and page.locator('.nudge p').inner_text().startswith('It starts with')
    choice(True).tap()
    page.wait_for_function("phase==='prize'")
    page.get_by_role('button',name='Keep it').tap()
    assert js("game.hands[0].length===4&&skill.run.words===-1")
    # Two misses show the answer and cost nothing.
    js(setup,{})
    button.tap()
    choice(False).tap();choice(False).tap()
    assert page.locator('.choice.right').inner_text()==js("document.querySelector('.sum b').textContent")
    page.get_by_role('button',name='OK').tap()
    assert js("phase==='board'&&game.t===0&&game.left===1&&game.hands[0].length===2") and not button.count()
    # It is also there with the cards open.
    js(setup,{})
    js("openHand(0)")
    button.tap()
    assert js("phase==='challenge'")
    # Three first-try answers make it harder, two misses easier, and it stays in range.
    assert js("(()=>{skill={words:0,sums:0,run:{words:0,sums:0}};grade('sums',true);grade('sums',true);grade('sums',true);const up=skill.sums;grade('sums',false);grade('sums',false);const down=skill.sums;for(let i=0;i<20;i++)grade('words',true);return up===1&&down===0&&skill.words===2})()")
    # Either kind can be switched off, and both together hide the button.
    js("menu()")
    page.locator('#gear').tap()
    page.get_by_role('switch',name='Number challenges').tap()
    page.reload()
    js("botTurn=()=>{}")
    js(setup,{})
    button.tap()
    assert js("game.quiz.kind==='words'")
    js("practice.words=false")
    js(setup,{})
    assert not button.count()
    # With two people only the child gets it, and the prize waits behind the curtain.
    js("practice={words:true,sums:true};foes=0;start();game.hands[0]=['c0'];game.hands[1]=['c0','c1'];game.t=0;board()")
    assert not button.count()
    js("openHand(0)")
    assert not button.count()
    js("game.t=1;board()")
    button.tap()
    assert page.locator('.screen.flip.challenge').count()==1
    choice(True).tap()
    page.wait_for_function("phase==='prize'")
    assert not page.locator('.dialog [data-face]').count()
    page.get_by_role('button',name='Look').tap()
    page.locator('.lineup .card').first.tap()
    assert js("phase==='board'&&game.hands[1].length===3&&game.hands[0].length===1&&game.log==='Child won a card!'")
    # The table explains itself in sums.
    js(setup,{'left':3,'attacked':True})
    assert js("news(1,'attack',0)")=='3 + 2 = 5. You take 5 turns!'
    assert js("[ahead(['c0','boom']),ahead(['c0','c1','boom']),ahead(['boom']),ahead(['c0','c1','c2'])].join('|')")=='1 safe card, then boom!|2 safe cards, then boom!|Boom is next!|All 3 are safe!'
    assert js("lostOne()")=='3 − 1 = 2. You have 2 cards left.'
    assert '2 kittens hiding' in page.locator('.log').inner_text()
    # Words light up as they are read, and one tapped word is read alone.
    js("""()=>{window.lines=[];synth.getVoices=()=>[{lang:'en-US',localService:true,voiceURI:'test'}]
        synth.speak=u=>{lines.push(u.text);window.last=u};window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}}}""")
    js(setup,{'hands':[['attack'],['c2']]})
    page.locator('.zone .handFan').tap()
    page.locator('.tip .hear').tap()
    assert js("lines[0]==='Attack. Stop now. They take 2 turns!'")
    js("last.onboundary({name:'word',charIndex:last.text.indexOf('take')})")
    assert page.locator('.w.now').all_inner_texts()==['take']
    js("last.onend()")
    assert not page.locator('.w.now').count()
    page.locator('.tip .w',has_text='turns!').tap()
    assert js("lines.at(-1)==='turns'") and page.locator('.w.now').count()==1
    js("last.onend()")
    assert js("!playing")
    js("foes=0;start();game.t=0;board();openHand(0)")
    page.locator('.tip .w').first.tap()
    assert js("lines.length===2")
    # The question and the hint are read in words, the sum included, even with two people.
    js("practice.words=false;foes=0;start();game.t=1;board();challenge()")
    page.locator('.question .hear').tap()
    assert js("lines.at(-1)===game.quiz.ask+' '+game.quiz.said&&/plus|minus/.test(lines.at(-1))")
    page.get_by_role('button',name='Hint').tap()
    assert js("lines.at(-1)===game.quiz.hint")
    # It still reads after the answer is in, right or wrong.
    for finish in ["game.quiz.options.filter(o=>o!==game.quiz.answer).slice(0,2)","[game.quiz.answer]"]:
        js("practice.words=false;foes=0;start();game.t=1;board();challenge();for(const o of "+finish+")answer(app.querySelector(`.choice[data-value=\"${o}\"]`))")
        said=js("lines.length")
        page.locator('.question .hear').tap()
        assert js("lines.length")==said+1 and js("lines.at(-1)===task.quiz.ask+' '+task.quiz.said")
    js("foes=0;start();game.t=1;board();challenge();showHint()")
    # With no voice the speaker says so and leaves the question alone.
    js("last.onerror()")
    assert page.locator('.silentNote').count()==1 and page.locator('.choice').count()==3
    problems=[]
    # Everything fits every screen, for both seats.
    for w,h in [(1180,820),(1024,768),(1366,1024),(1024,660),(820,1180)]:
        page.set_viewport_size({'width':w,'height':h})
        for f in [0,1,3]:
            for name,change in [('table',"board()"),('open hand',"openHand(kidSeat())"),
             ('names',"skill.words=1;wordQuestion=()=>({kind:'words',ask:'Which words match the picture?',card:'swap',options:['Swap Top and Bottom','Draw from the Bottom','Garbage Collection'],answer:'Swap Top and Bottom',hint:'It starts with S.'});practice.sums=false;challenge();showHint()"),
             ('rows',"practice.words=false;sumQuestion=()=>({kind:'sums',ask:sumStories['×'][0](5,6),sum:'5 × 6',said:'',options:[29,30,31],answer:30,hint:'Count by 6. Do it 5 times.',paws:true});challenge();showHint()"),
             ('paws',"practice.words=false;sumQuestion=()=>({kind:'sums',ask:'You have 12 cards. The other player has 8 cards. How many together?',sum:'12 + 8',said:'',options:[19,20,21],answer:20,hint:'Start at 12. Count up 8.',paws:true});challenge();showHint()"),
             ('prizes',"prize(true);show=true;render()"),('settings',"menu();settings()"),('paused',"settings()")]:
                bad=js("""([change,f])=>{closeHelp();const keep=[wordQuestion,sumQuestion];skill={words:0,sums:0,run:{words:0,sums:0}};practice={words:true,sums:true};foes=f;mode=3;start();thinking++;game.t=kidSeat();game.last='skip';board();eval(change);[wordQuestion,sumQuestion]=keep
                    const hits=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1
                    const box=e=>e.getBoundingClientRect(),seen=[...(helper||app).querySelectorAll(helper?'button':'.tryIt,.dialog button,.dialog h2,.dialog .card,.question,.pips svg')].filter(e=>box(e).width&&!e.closest('[inert]'))
                    const off=seen.filter(e=>{const b=box(e);return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1}).map(e=>e.className.baseVal??e.className)
                    const it=helper?null:app.querySelector('.board:not([inert]) .tryIt,.playSurface .tryIt')
                    if(it)for(const e of app.querySelectorAll('.pause,.drawStack,.pile .card,.log,.tip,.tableHand .card,.handFan .card,.rival,.bar button'))if(box(e).width&&hits(box(it),box(e)))off.push('challenge over '+e.className)
                    const rows=[...app.querySelectorAll('.dialog h2,.dialog .body>*:not(:has(>.bar)),.dialog>.bar')].map(box).filter(b=>b.width)
                    if(!helper)rows.forEach((r,i)=>rows.slice(i+1).forEach(q=>{if(hits(r,q))off.push('overlap '+i+' '+Math.round(Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)))}))
                    return off.join()}""",[change,f])
                if bad:problems.append((name,w,h,f,bad))
    assert not problems,problems
    assert not errors,errors
    print('Challenges passed')
