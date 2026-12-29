"""Reading and number practice: right answers, gentle mistakes, switches, read-along and layout."""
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
      for(foes of [1,2,3])for(let i=0;i<400;i++){
        mode=i%4;start();thinking++
        game.hands=game.hands.map(()=>Array(Math.floor(Math.random()*24)).fill('c0'));game.deck.length=1+Math.floor(Math.random()*game.deck.length)
        for(const level of [0,1,2]){
          skill.sums=level;const l=sumLesson(),[a,op,b]=l.sum.split(' ');sums++
          need((op==='+'?+a+ +b:a-b)===l.answer&&l.answer>=0,l)
          need(l.options.length===3&&new Set(l.options).size===3&&l.options.includes(l.answer)&&l.options.every(n=>n>=0),l)
          need(!/undefined|NaN/.test(l.ask+l.hint)&&l.hint&&!/ 1 cards/.test(l.ask),l)
        }
      }
      for(const k of ids)for(let i=0;i<40;i++){
        skill.words=i%2;const l=wordLesson(k);names++
        need(l.options.length===3&&new Set(l.options).size===3&&l.options.includes(plainName(k)),l)
        const start=l.hint.slice(15,-1);need(l.options.filter(o=>o.startsWith(start)).length===1,l)
        if(!skill.words)need(l.options.every(o=>o===l.answer||o[0]!==l.answer[0]),l)
      }
      for(const k of ids){
        // The lit word is counted from the spoken text, so the two must line up.
        const count=t=>t.trim().split(/\\s+/).length,holder=document.createElement('div')
        holder.innerHTML=namePlate(k)+stories[k].map(s=>wordy(s[1])).join('')
        need(holder.querySelectorAll('.w').length===count(spoken(k)),k)
      }
      skill={words:0,sums:0,run:{words:0,sums:0}}
      return sums+' sums and '+names+' word questions checked'
    }"""))
    setup="g=>{closeHelp();foes=1;level=0;mode=3;start();thinking++;botTurn=()=>{};Object.assign(game,{hands:[['c0','c1'],['c2']],deck:['skip','c3','c4','boom','impl'],drawn:1},g);board()}"
    # Questions arrive on every other draw and never on an explosion.
    js(setup,{'drawn':0})
    page.locator('button.drawStack').tap()
    assert not page.locator('.choice').count()
    js(setup,{'deck':['boom','c1','impl']})
    page.locator('button.drawStack').tap()
    assert page.locator('.bang').count() and not page.locator('.choice').count()
    # The name is hidden until the matching words are tapped. A wrong tap only fades and helps.
    js(setup,{})
    page.locator('button.drawStack').tap()
    assert page.locator('.mystery').count()==1 and page.locator('.choice').count()==3
    wrong=js("task.lesson.options.find(o=>o!=='Skip')")
    page.locator('.choice',has_text=wrong).tap()
    assert js("phase==='drawPeek'") and page.locator('.nudge').inner_text().startswith('It starts with S')
    assert page.locator('.choice:disabled').count()==1
    page.locator('.choice',has_text='Skip').tap()
    assert not page.locator('.mystery').count()
    page.wait_for_function("phase==='board'")
    assert js("game.hands[0].at(-1)==='skip'&&game.t===1&&skill.run.words===-1")
    # The next question is a sum about the hand, answered in one tap.
    js(setup,{'drawn':3})
    page.locator('button.drawStack').tap()
    assert page.locator('.sum').inner_text()=='2 + 1 = ?'
    page.locator('.choice',has_text='3').tap()
    assert page.locator('.sum').inner_text()=='2 + 1 = 3'
    page.wait_for_function("phase==='board'")
    assert js("skill.run.sums===1&&JSON.parse(localStorage.pawsSkill).run.sums===1")
    # Tapping the card skips a question without marking it.
    js(setup,{'drawn':3})
    page.locator('button.drawStack').tap()
    page.locator('.peekFace button.card').tap()
    page.wait_for_function("phase==='board'")
    assert js("skill.run.sums===1")
    # Three first-try answers make it harder, two misses easier, and it stays in range.
    assert js("(()=>{grade('sums',true);grade('sums',true);const up=skill.sums;grade('sums',false);grade('sums',false);const down=skill.sums;for(let i=0;i<20;i++)grade('words',true);return up===1&&down===0&&skill.words===1})()")
    # Either kind can be switched off, and two people never get questions.
    js("menu()")
    page.locator('#gear').tap()
    page.get_by_role('switch',name='Word practice').tap()
    page.reload()
    js("botTurn=()=>{}")
    js(setup,{})
    page.locator('button.drawStack').tap()
    assert page.locator('.sum').count()==1
    js("practice.sums=false")
    js(setup,{})
    page.locator('button.drawStack').tap()
    assert not page.locator('.choice').count()
    js("practice={words:true,sums:true};foes=0;start();game.drawn=1;game.t=1;game.deck.unshift('skip');draw()")
    assert not page.locator('.choice').count()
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
    # Questions with their longest hints fit every screen.
    for w,h in [(1180,820),(1024,768),(1366,1024),(1024,660),(820,1180)]:
        page.set_viewport_size({'width':w,'height':h})
        for name,change in [('long names',"wordLesson=()=>({kind:'words',ask:'Which words match the picture?',options:['Swap Top and Bottom','Draw from the Bottom','Garbage Collection'],answer:'Garbage Collection',hint:'It starts with G.'})"),('paws',"skill.sums=1;practice.words=false;game.hands[0]=Array(9).fill('c0');game.hands[1]=Array(10).fill('c0')"),('peek',"look(0,'five')"),('settings',"menu();settings()"),('paused',"settings()")]:
            bad=js("""([change,draws])=>{closeHelp();skill={words:0,sums:0,run:{words:0,sums:0}};practice={words:true,sums:true};foes=1;mode=3;start();thinking++;game.drawn=1;game.deck.unshift('skip');eval(change)
                if(draws){draw();answer([...app.querySelectorAll('.choice')].find(c=>c.dataset.value!==String(task.lesson.answer)))}
                const seen=[...(helper||app).querySelectorAll(helper?'button':'.drawView>*,.peekFace .card,.choice,.pips svg,.dialog .ahead,.dialog button,.dialog h2')].filter(e=>e.offsetWidth||e.getBoundingClientRect().width).map(e=>[e.className.baseVal??e.className,e.getBoundingClientRect()])
                const off=seen.filter(([,b])=>b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1).map(([n])=>n)
                const [face,ask]=['.asking .peekFace .card','.asking>p'].map(s=>app.querySelector(s)?.getBoundingClientRect())
                return off.concat(face&&ask&&face.bottom>ask.top+2?['card covers the question']:[]).join()}""",[change,name in ('long names','paws')])
            assert not bad,(name,w,h,bad)
    assert not errors,errors
    print('Reading and number practice passed')
