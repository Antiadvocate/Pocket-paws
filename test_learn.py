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
    print(js(r"""()=>{
      const variety={}
      const need=(x,l)=>{if(!x)throw Error(JSON.stringify(l))}
      const count=t=>t.trim().split(/\s+/).length
      const lit=(html,text)=>{const d=document.createElement('div');d.innerHTML=html;return d.querySelectorAll('.w').length===count(text)}
      let sums=0,words=0
      for(const kind of ['sums','words'])ladder[kind].forEach((topic,n)=>{
        need(n<2||topic.name.startsWith('Bigger')||topic.lesson,topic.name)
        if(topic.lesson)need(lit(wordy(topic.lesson.text),topic.lesson.text)&&topic.lesson.text.length<130,topic.name)
        for(foes of [0,2]){start();thinking++
        for(let i=0;i<(kind==='sums'?300:240);i++){
          skill[kind]=n*2+i%2;skill.last[kind]=[];if(i%40===0)skill.recent=[]
          const l=i>239?{kind,said:'',...topic.make(i%11+1)}:skill[kind]>=ladder[kind].length*2-1?{kind,said:'',...topic.make(1)}:nextQuestion(kind);kind==='sums'?sums++:words++
          (variety[topic.name+i%2]||=new Set).add(l.ask+(l.show||l.answer)+l.options)
          need(l.options.length===3&&new Set(l.options).size===3&&l.options.filter(o=>o===l.answer).length===1,l)
          need(!/undefined|NaN|null|false/.test(l.ask+l.hint+l.said+(l.show||''))&&l.hint&&l.ask.length<(topic.name==='Detective'?175:135),l)
          need(!l.show||l.show.split('?').length===2,l)
          need(kind!=='sums'||l.options.every(o=>typeof o!=='number'||(o>0||topic.name==='Leftovers'&&!o)&&Number.isInteger(o)),l)
          // Hints never say the answer outright.
          if(typeof l.answer==='number')need(!new RegExp('(is|makes) '+l.answer+'\\b').test(l.hint),l)
          else if(l.answer.length>1&&!['The same'].includes(l.answer))need(!new RegExp('\\b'+l.answer+'\\b','i').test(l.hint),l)
          // Help pictures never show the answer, as a number or as things to count.
          if(kind==='sums'&&!countable.includes(topic.name)){
            const holder=document.createElement('div');holder.innerHTML=helpPicture(l)
            const seen=[...holder.querySelectorAll('text')].map(t=>t.textContent),asked=(l.ask+' '+(l.show||'')).match(/\d+/g)||[]
            need(!seen.includes(String(l.answer))||asked.includes(String(l.answer)),l)
            for(const shape of ['circle[r="5"],circle[r="6"]','rect[stroke-width="2"]','.pips svg'])need(holder.querySelectorAll(shape).length!==l.answer||l.aid.type==='bags'&&l.aid.each===l.answer&&asked.includes(String(l.answer)),l)
            need(l.aid||['Secret prices','Which part first?','Bigger times'].includes(topic.name),l)
            if(l.aid?.type==='line'&&!l.aid.hops.includes('?')&&/^\d+ [+−]/.test(l.show))need(l.aid.from+l.aid.hops.reduce((a,b)=>a+b)===l.answer,l)
          }
          // Work the sum out again from what is on screen.
          if(typeof l.answer==='number'&&l.show){
            const full=l.show.replace('?',l.answer)
            if(full.includes('of')){const share={Half:1/2,Quarter:1/4,'A quarter':1/4,'Three quarters':3/4,'Two thirds':2/3,'Two fifths':2/5,'Three fifths':3/5}[full.split(' of ')[0]];need(Math.abs(+full.match(/of (\d+)/)[1]*share-l.answer)<1e-9,l)}
            else if(full.includes('=')){const [x,y]=full.split('=').map(e=>eval(e.replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/')));need(x===y,l)}
            else{const v=full.split(', ').map(Number);need(v.length===4&&v.every((x,i)=>!i||x-v[i-1]===v[1]-v[0]),l)}
          }
          if(topic.name==='Secret prices'){const [m,one]=[l.ask.match(/cost (\d+)/)[1],l.ask.match(/One .* cost (\d+)/)[1]];need(one-m/(l.ask.startsWith('Three')?3:2)===l.answer,l)}
          if(topic.name==='Leftovers'){const [x,y]=l.ask.match(/\d+/g);need(x%y===l.answer,l)}
          if(topic.name==='Detective'){
            // Try every way to deal the three things out. All that fit must agree.
            const [,a,b,c,x,y,z]=l.ask.match(/^(\w+), (\w+) and (\w+) share a (\w+), a (\w+) and a (\w+)\./),who=[a,b,c],fits=[[x,y,z],[x,z,y],[y,x,z],[y,z,x],[z,x,y],[z,y,x]].filter(d=>l.ask.split(/[.?] ?/).slice(1).every(t=>{const m=t.match(/^(\w+) (has|does not have) the (\w+)(?: or the (\w+))?$/);return !m||(m[2]==='has')===[m[3],m[4]].includes(d[who.indexOf(m[1])])}))
            const m=l.ask.match(/What does (\w+) have/),t=l.ask.match(/Who has the (\w+)/),found=new Set(fits.map(d=>m?d[who.indexOf(m[1])]:who[d.indexOf(t[1])]))
            need(found.size===1&&[...found][0].toLowerCase()===String(l.answer).toLowerCase(),l)}
          if(topic.name==='Chance'){const m=[...l.ask.matchAll(/has (\d+) cards,? and (\d+)/g)].map(x=>x[2]/x[1]);
            need(m.length===1?l.answer.split(' in ').reduce((a,b)=>a/b)===m[0]:l.answer===(Math.abs(m[0]-m[1])<1e-9?'The same':m[0]<m[1]?'Pile A':'Pile B'),l)
            if(l.pic)need(l.pic.flat().filter(x=>x[1]==='bad').reduce((a,x)=>a+x[0],0)===[...l.ask.matchAll(/cards,? and (\d+)/g)].reduce((a,x)=>a+ +x[1],0),l)}
          if(topic.name==='Clues'){const clue=l.ask.slice(22);need(l.options.every(o=>ids.some(k=>plainName(k)===o&&tip(k)===clue)===(o===l.answer)),l)}
          if(topic.name==='Missing letters')need(l.card&&l.show.replace('?',l.answer)===plainName(l.card),l)
          if(topic.name==='Card names')need(l.options.every(o=>o===l.answer||o[0]!==l.answer[0]),l)
        }}
      })
      // Few repeats among 240 of each step, so answers can't be learned by heart.
      for(const [name,seen] of Object.entries(variety))need(seen.size>(/Look|Chance1|patterns0|builders/.test(name)?25:120),[name,seen.size])
      for(const m of [0,1,2,3]){mode=m;foes=1;start();const deck=new Set([...game.deck,...game.hands.flat(),'safe'])
        for(let i=0;i<300;i++){const w=prizes();need(new Set(w).size===3&&w.every(k=>deck.has(k)),[m,w,[...deck]])}}
      for(const k of ids){
        // The lit word is counted from the spoken text, so the two must line up.
        const holder=document.createElement('div')
        holder.innerHTML=namePlate(k)+stories[k].map(s=>wordy(s[1])).join('')
        need(holder.querySelectorAll('.w').length===count(spoken(k)),k)
      }
      skill={words:0,sums:0,streak:0,played:false,last:{words:[],sums:[]},met:[...sumTopics,...wordTopics].map(t=>t.name),recent:[]}
      return sums+' sums and '+words+' word questions checked'
    }""".replace('\\\\','\\')))
    setup="g=>{closeHelp();foes=1;level=0;mode=3;start();thinking++;botTurn=()=>{};Object.assign(game,{hands:[['c0','c1'],['c2']],deck:['skip','c3','c4','boom','impl']},g);board()}"
    choice=lambda right:page.locator('.choice:not(:disabled)[data-value="%s"]'%js("right=>game.quiz.options.find(o=>(o===game.quiz.answer)===right)",right))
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
    assert page.locator('.nudge p').inner_text().startswith('Start at') and not page.locator('.pips svg').count()
    page.get_by_role('button',name='Show me').tap()
    assert page.locator('.sketch').count() and not page.locator('.pips').count() and not page.locator('.hintButton').count()
    choice(True).tap()
    page.wait_for_function("phase==='prize'")
    assert page.locator('.lineup .card').count()==3
    won=page.locator('.lineup .card').nth(1).get_attribute('data-face')
    page.locator('.lineup .card').nth(1).tap()
    assert js("k=>phase==='hand'&&game.t===0&&game.hands[0].length===3&&game.hands[0][focusIndex]===k",won)
    assert not button.count() and js("skill.sums===0&&JSON.parse(localStorage.pawsLevels).last.sums[0]==='adding'")
    # One go a turn, then a new one next turn, of the other kind.
    js("board()")
    assert not button.count()
    js("skill.words=0;finish();game.t=0;board()")
    button.tap()
    assert js("game.quiz.kind==='words'") and page.locator('.mystery').count()==1
    # There is one answer only. A wrong one shows what was right and leaves just the draw.
    choice(False).tap()
    assert page.locator('.choice:not(:disabled)').count()==0,page.locator('#app').inner_text()
    assert page.locator('.nudge').inner_text().startswith('The answer is'),page.locator('.nudge').inner_text()
    assert page.locator('.choice.right').count()==1 and page.locator('.dialog>.bar button').all_inner_texts()==['Draw']
    before=js("game.hands[0].length")
    page.locator('.choice.right').tap(force=True)
    assert js("phase==='challenge'")
    page.get_by_role('button',name='Draw',exact=True).tap()
    assert js("phase==='drawPeek'&&game.t===0&&!game.quiz")
    page.get_by_role('button',name='OK').tap()
    page.wait_for_function("game.t===1")
    assert js("game.hands[0].length")==before+1
    js(setup,{'deck':['boom','c3','impl']})
    button.tap()
    choice(False).tap()
    page.get_by_role('button',name='Draw',exact=True).tap()
    assert page.locator('.bang').count()
    # It is also there with the cards open.
    js(setup,{})
    js("openHand(0)")
    button.tap()
    assert js("phase==='challenge'")
    # The level moves every turn: up for both kinds by more each time in a row, down for the
    # kind that was missed, then up more gently. A hint holds steady. It stays on the ladder.
    climb="(kind,hows)=>{skill.sums=skill.words=0;skill.streak=0;return hows.map(h=>{grade(kind,h);return skill.sums+'/'+skill.words}).join(' ')}"
    assert js("("+climb+")('sums',['first','first','helped','missed','missed','first','first','first'])")=='5/5 11/11 11/11 7/11 3/11 5/13 9/17 15/23',js("("+climb+")('sums',['first','first','helped','missed','missed','first','first','first'])")
    assert js("(()=>{for(let i=0;i<60;i++)grade('sums','first');const top=skill.sums;for(let i=0;i<120;i++)grade('sums','missed');return top===topStep('sums')&&skill.sums===0})()")
    # A new game opens a little lower than the last one ended, but only if any were answered.
    assert js("(()=>{skill.sums=53;skill.words=9;skill.played=true;start();const one=[skill.sums,skill.words];start();return [...one,skill.sums].join()})()")=='37,8,37'
    # Within one game, a child who gets them all right meets a harder topic every time.
    assert js("""()=>{for(let n=0;n<40;n++){skill={words:startAt,sums:startAt,streak:0,played:false,last:{words:[],sums:[]},met:[],recent:[]};start();const at=[]
        for(let i=0;i<6;i++){const q=nextQuestion(i%2?'words':'sums');if(i%2===0)at.push(ladder.sums.findIndex(t=>t.name===q.topic));grade(q.kind,'first')}
        if(!(at[1]>=at[0]+4&&at[2]>=at[1]+6))throw Error(at)}return true}""")
    # However it goes, the same sort of question never comes twice running, not even across games.
    walk=js("""()=>{const out={};for(const [name,how] of [['all right',()=>'first'],['all wrong',()=>'missed'],['help',()=>'helped'],['mixed',i=>['first','first','missed','helped'][i%4]]])for(const kind of ['sums','words']){
        skill={words:startAt,sums:startAt,streak:0,played:false,last:{words:[],sums:[]},met:[],recent:[]};let past='',seen=new Set()
        for(let i=0;i<60;i++){if(i%6===0)start();const q=nextQuestion(kind),sort=sortOf(q.topic);if(sort===past)throw Error([name,kind,i,q.topic]);past=sort;if(i<8)seen.add(q.topic);skill.met.push(q.topic);grade(kind,how(i))
          if(name==='all right'&&i===5)out[kind]=skill[kind]>>1}
        if(name==='all right')out[kind+'Seen']=seen.size}
      return out}""")
    assert walk['sums']>=20 and walk['words']==11 and walk['sumsSeen']>=7 and walk['wordsSeen']>=5,walk
    js("skill={words:0,sums:0,streak:0,played:false,last:{words:[],sums:[]},met:[...sumTopics,...wordTopics].map(t=>t.name),recent:[]}")
    # A new idea opens with an example, then a question with its help already showing.
    js(setup,{})
    js("skill.sums=14;skill.last.sums=[];skill.met=[]")
    button.tap()
    assert page.locator('.dialog h2').inner_text()=='New idea: Sharing' and not page.locator('.choice').count() and page.locator('.pips svg').count()==6
    page.get_by_role('button',name='Not now').tap()
    button.tap()
    page.get_by_role('button',name='Let’s try it!').tap()
    assert page.locator('.dialog h2').inner_text()=='Challenge: Sharing' and page.locator('.sketch').count() and page.locator('.choice').count()==3
    choice(True).tap()
    page.wait_for_function("phase==='prize'")
    assert js("skill.sums===19&&skill.met.includes('Sharing')&&document.querySelectorAll('.lineup .card').length===3")
    js("finish();game.t=0;game.asked=0;board()")
    button.tap()
    assert 'Sharing' not in page.locator('.dialog h2').inner_text() and 'Halves' not in page.locator('.dialog h2').inner_text()
    # A grown-up can set the level, and the next game starts exactly there.
    js("menu()")
    page.locator('#gear').tap()
    page.get_by_label('Number level').select_option('10')
    page.get_by_label('Word level').select_option('2')
    page.reload()
    js("botTurn=()=>{}")
    assert js("(()=>{foes=1;start();return skill.sums===20&&skill.words===4})()")
    # The older, shorter scale and its half-asked question carry over.
    js("localStorage.removeItem('pawsLevels');localStorage.pawsSkill=JSON.stringify({words:1,sums:2,run:{words:0,sums:0}})")
    page.reload()
    js("botTurn=()=>{}")
    assert js("skill.sums===8&&skill.words===8")
    js(setup,{'quiz':{'kind':'sums','ask':'Old','options':[1,2,3],'answer':1,'missed':[]}})
    js("skill.sums=0;skill.last.sums=[];challenge()")
    assert js("game.quiz.topic==='Adding'")
    # Either kind can be switched off, and both together hide the button.
    js("menu()")
    page.locator('#gear').tap()
    page.get_by_role('switch',name='Number challenges').tap()
    page.reload()
    js("botTurn=()=>{}")
    js(setup,{})
    button.tap()
    assert js("game.quiz.kind==='words'")
    js("practice.words=practice.ideas=false")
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
    js("practice.words=false;skill.sums=0;skill.last.sums=[];foes=0;start();game.t=1;board();challenge()")
    page.locator('.question .hear').tap()
    assert js("lines.at(-1)===game.quiz.ask+' '+game.quiz.said&&/plus|minus/.test(lines.at(-1))")
    page.get_by_role('button',name='Hint').tap()
    assert js("lines.at(-1)===game.quiz.hint")
    # It still reads after the answer is in, right or wrong.
    js("skill.met=[...sumTopics,...wordTopics].map(t=>t.name)")
    for finish in ["[game.quiz.options.find(o=>o!==game.quiz.answer)]","[game.quiz.answer]"]:
        js("practice.words=false;foes=0;start();game.t=1;board();challenge();for(const o of "+finish+")answer(app.querySelector(`.choice[data-value=\"${o}\"]`))")
        said=js("lines.length")
        page.locator('.question .hear').tap()
        assert js("lines.length")==said+1 and js("lines.at(-1)===task.quiz.ask+' '+task.quiz.said")
    js("foes=0;start();game.t=1;board();challenge();showHint()")
    # With no voice the speaker says so and leaves the question alone.
    js("last.onerror()")
    assert page.locator('.silentNote').count()==1 and page.locator('.choice').count()==3
    # The tutor is a small extra: off at first, Haiku only, a few short calls and no more.
    js("""()=>{window.asks=[];window.nudge=(say,draw)=>JSON.stringify({say,draw});window.reply=nudge('Try counting on your fingers.',null);window.tier='quick';window.spoke=[];practice={words:false,sums:true}
        askClaude=async(q,o)=>{asks.push([q,o]);if(typeof reply==='object')throw reply;return {text:reply,truncated:false,modelTierApplied:tier}}
        skill.met=ladder.sums.map(t=>t.name);skill.sums=30;tutor.used=0;foes=1;stocked=1e15;menu()}""")
    ready="g=>{closeHelp();skill.sums=30;skill.last.sums=[];foes=1;start();thinking++;botTurn=()=>{};game.t=0;board();challenge()}"
    js(ready)
    js("showHint();showHint()")
    assert not page.get_by_text('More help').count() and not js("asks.length")
    js("menu()")
    page.locator('#gear').tap()
    page.get_by_role('switch',name='Claude tutor').tap()
    page.wait_for_function("tutor.on")
    assert '1 of 60 today' in page.locator('#tutor').inner_text()
    js(ready)
    js("showHint();showHint()")
    page.get_by_text('More help').tap()
    page.wait_for_function("task.quiz.nudges?.length===1&&!task.quiz.asking")
    assert page.locator('.nudge p').inner_text()=='Try counting on your fingers.'
    assert js("asks.every(a=>a[1].model==='claude-haiku-5-5'&&a[1].modelTier==='quick'&&a[1].effort==='low'&&a[0].length<1800)")
    assert js("asks.at(-1)[0].includes(task.quiz.ask)&&!/Child|You:/.test(asks.at(-1)[0])")
    # A nudge that gives the answer away, or has a wrong sum in it, is never shown.
    js("reply=nudge('So it is '+task.quiz.answer+'!',null)")
    page.get_by_text('More help').tap()
    page.wait_for_function("task.quiz.quiet")
    assert page.locator('.nudge p').inner_text()=='Try counting on your fingers.' and not page.get_by_text('More help').count()
    assert js("tidy('You know 3 + 4 = 8.')===''&&tidy('3 + 4 = 7, then 7 + 1 = 8.')!==''&&!tidy('x'.repeat(200))&&givesAway('That makes seven.',7)&&givesAway('One in ten? 1 in 10!','1 in 10')&&!givesAway('Count to 17.',7)")
    # The tutor can set up a drawing, but only one of ours, about this question, that keeps the secret.
    assert js("""()=>{const q={kind:'sums',topic:'Times tables',ask:'8 cats have 7 fish each.',show:'8 × 7 = ?',answer:56},ok=d=>!!safeSketch(d,q),d={kind:'sums',topic:'Sharing',ask:'12 fish for 3 cats.',show:'12 ÷ 3 = ?',answer:4}
        return [ok({type:'bags',n:4,each:7}),ok({type:'split',rows:7,cols:[5,3]}),ok({type:'line',from:0,hops:[7,7,7]}),safeSketch({type:'bowls',all:12,n:3},d)!==null,
          !ok({type:'bags',n:8,each:9}),!ok({type:'split',rows:7,cols:[56,1]}),!ok({type:'line',from:0,hops:[56]}),!ok({type:'cake'}),!ok(null),!ok({type:'split',rows:'<b>',cols:[5,3]}),!ok({type:'bar',all:7,parts:2,take:1}),
          !safeSketch({type:'bags',n:3,each:4},d),!safeSketch({type:'bags',n:2,each:4},d),!!safeSketch({type:'bowls',all:10,n:2},{kind:'sums',topic:'Secret prices',ask:'Two kites cost 10 coins. One kite and one book cost 9 coins.',answer:4})].every(Boolean)}""")
    js(ready)
    js("()=>{game.quiz={...game.quiz,topic:'Times tables',ask:'There are 8 cats. Each cat has 7 fish. How many fish?',show:'8 × 7 = ?',...choices(56,[49],1),hint:'Use one you know.',aid:{type:'split',rows:7,cols:[5,3]},help:2};challenge();reply=nudge('Start with 4 bags. Then double it.',{type:'bags',n:4,each:7})}")
    assert page.locator('.sketch rect').count()==2
    page.get_by_text('More help').tap()
    page.wait_for_function("task.quiz.nudges?.length===1&&!task.quiz.asking")
    assert page.locator('.sketch path').count()==4 and page.locator('.sketch').get_attribute('aria-label').startswith('4 bags')
    # A miss is explained in plain text, and the draw is still right there.
    js("reply='Count <b>slowly</b> next time.'")
    choice(False).tap()
    page.wait_for_function("task.quiz.why")
    assert page.locator('.why p').inner_text()=='Count bslowly/b next time.' and page.locator('.dialog>.bar button').all_inner_texts()==['Draw']
    # A right answer costs nothing.
    n=js("asks.length")
    js(ready)
    choice(True).tap()
    page.wait_for_function("phase==='prize'")
    assert js("asks.length")==n
    # It rests after a limit, stops for the day, and switches off if a bigger model answers.
    js("reply={code:'rate_limited'}")
    js(ready)
    choice(False).tap()
    page.wait_for_function("tutorRest>Date.now()")
    js(ready)
    choice(False).tap()
    assert js("asks.length")==n+1
    js("tutorRest=0;tutor.used=60;reply='Hi.'")
    js(ready)
    choice(False).tap()
    assert js("asks.length")==n+1
    js("tutor.used=0;tier='default'")
    js(ready)
    choice(False).tap()
    page.wait_for_function("!tutor.on")
    assert not js("task.quiz.why")
    # Claude's voice reads when there is one, and this device's voice steps in when it fails.
    js("""()=>{tutor.on=true;tier='quick';warmVoice={speak:t=>{spoke.push(t);return window.bad?Promise.reject({code:'upstream_error'}):new Promise(r=>window.done=r)},stop:async()=>{}}}""")
    js(ready)
    said=js("lines.length")
    page.locator('.question .hear').tap()
    assert js("spoke.length===1&&!!playing") and js("lines.length")==said
    js("done()")
    page.wait_for_function("!playing")
    js("window.bad=true")
    page.locator('.question .hear').tap()
    page.wait_for_function("n=>lines.length===n",arg=said+1)
    js("last.onend();warmVoice=null;tutor.on=false;practice={words:true,sums:true}")
    # Fresh questions keep the game's own numbers, and a second look has to agree with every one.
    js("""()=>{closeHelp();window.asks=[];tutor.used=0;tutor.on=true;stocked=0;stocking=false;fresh={sums:[],words:[],ideas:[]};practice={words:true,sums:true,ideas:true};skill.sums=4;skill.words=12;skill.last={words:[],sums:[]};skill.recent=[]
        askClaude=async(q,o)=>{asks.push([q,o]);let text
          if(asks.length===1){const lines=[...q.matchAll(/^\\d+\\. (.*) \\(.*\\)$/gm)].map(m=>m[1]);window.sent=lines
            text='Here: '+JSON.stringify({stories:lines.map((l,i)=>i===1?'A story with 999 dragons in it. How many?':'Under the sea! '+l),puzzles:[{ask:'I have hands but cannot clap. What am I?',answer:'clock',others:['shoe','cloud'],hint:'What tells you the time?'},{ask:'I have hands but cannot clap. What am I?',answer:'clock',others:['Clock','cloud'],hint:'Hm?'},{ask:'What <img src=x> could this be, do you think?',answer:'a rat',others:['a dog','a cow'],hint:'It squeaks.'}],ideas:['How could a snail win a race?','http://x.example/idea']})}
          else text=JSON.stringify([...q.matchAll(/^\\d+\\. (.*)$/gm)].map(m=>m[1].includes('clap')?'Clock.':m[1].includes('img')?'unsure':m[1].includes(sent[2])?'12345':String(window.known[m[1]])))
          return {text,truncated:false,modelTierApplied:'quick'}}
        window.known={};const old=storyFrom;storyFrom=(q,t)=>{const x=old(q,t);if(x)known[x.ask]=x.answer;return x}
        return restock()}""")
    kept=js("fresh")
    assert js("asks.length")==2 and len(kept['words'])==1 and len(kept['ideas'])==1,kept
    assert len(kept['sums'])==js("sent.length")-2 and all(q['ask'].startswith('Under the sea!') for q in kept['sums']),kept
    js("restock()")
    assert js("asks.length")==2
    assert js("asks[1][0].includes('Choices: ')&&!/answer \\d|= \\d/.test(asks[1][0])")
    # They turn up at the right step, once each, and count like any other.
    js("g=>{foes=1;start();thinking++;botTurn=()=>{};game.t=0;skill.sums=4;skill.words=12;skill.last={words:[],sums:[]};board();challenge()}")
    assert js("game.quiz.fresh&&game.quiz.ask.startsWith('Under the sea!')&&!fresh.sums.some(q=>q.ask===game.quiz.ask)")
    choice(True).tap()
    page.wait_for_function("phase==='prize'")
    js("game.challenged=false;game.quiz=null;game.asked=game.turns=1;board();challenge()")
    assert page.locator('.dialog h2').inner_text()=='Challenge: Puzzle' and page.locator('.choice').count()==3
    # Imagine has no wrong answer: three ideas, a paw for each, with time to think between them.
    for own in [False,True]:
        js("own=>{tutor.on=!own;game.challenged=false;game.quiz=null;game.asked=3;board();challenge()}",own)
        assert page.locator('.dialog h2').inner_text()=='Challenge: Imagine' and not page.locator('.choice').count()
        assert (js("game.quiz.ask")=='How could a snail win a race?')!=own
        page.get_by_role('button',name='Spark').tap()
        js("playing&&last.onend()")
        for i in range(3):
            assert page.locator('.ideaPaw:not(:disabled)').count()==1
            page.locator('.ideaPaw:not(:disabled)').tap()
            if i<2:
                assert not page.locator('.ideaPaw:not(:disabled)').count()
                page.wait_for_selector('.ideaPaw:not(:disabled)')
        page.wait_for_function("phase==='prize'")
    # Every built-in idea reads cleanly, and there are plenty.
    assert js("(()=>{const seen=new Set();for(let i=0;i<2000;i++){skill.recent=[];const q=nextIdea();if(q.ask.length>125||/undefined|null/.test(q.ask))throw Error(q.ask);seen.add(q.ask)}return seen.size})()")>900
    # Cat nap opens from home and from pause, and leaves the game where it was.
    js(setup,{})
    page.locator('.pause').tap()
    page.get_by_role('button',name='Cat nap').tap()
    assert page.locator('.nap').count()
    page.get_by_role('button',name='I feel ready').tap()
    assert js("phase==='board'&&!helper&&game.t===0")
    js("menu()")
    page.get_by_role('button',name='Cat nap').tap()
    page.get_by_role('button',name='Close').tap()
    js("tutor.on=false;askClaude=null;practice={words:true,sums:true}")
    # Every answer is kept, once, with what was picked and whether help was used.
    kept=js('''()=>{games=[];foes=1;start();thinking++;game.t=kidSeat();board()
      const go=(right,help)=>{game.challenged=false;game.asked=0;challenge();if(help)showHint();const q=game.quiz,el=[...app.querySelectorAll('.choice')].find(c=>(c.dataset.value===String(q.answer))===right);answer(el);answer(el);game.t=kidSeat();return [q.ask,el.dataset.value]}
      skill.met=[...sumTopics,...wordTopics].map(t=>t.name)
      const asked=[go(true,false),go(true,true),go(false,false)]
      record({kind:'ideas',topic:'Imagine',ask:'Three hats?'})
      const rows=JSON.parse(localStorage.pawsGames)[0].rows
      return {n:games.length,asked:asked.map(a=>a.join()),got:rows.slice(0,3).map(r=>[r.a,r.p].join()),out:rows.slice(0,3).map(outcome),kinds:rows.at(-1).k,size:rows.length}}''')
    assert kept['n']==1 and kept['size']==4 and kept['asked']==kept['got'] and kept['out']==['alone','helped','missed'] and kept['kinds']=='ideas',kept
    js("menu();settings()");page.get_by_role('button',name='Progress').tap()
    text=page.locator('.progress').inner_text()
    assert '33%' in text and '1 Imagine too' in text and 'Saved on this device only' in text,text
    page.get_by_role('button',name='Missed only').tap();assert page.locator('.progress li').count()==1
    page.locator('.topics button').first.tap();assert page.locator('.detail li').count()>0
    # Written text is shown as text, broken saves are ignored, and long histories are trimmed.
    assert js('''()=>{game=null;games=[];start();record({kind:'sums',topic:'<img src=x>',ask:'<img src=x onerror=1>',answer:'1',nudges:[]},'<b>2</b>');menu();progress();return !helper.querySelector('.progress img,.progress li b')&&asGame({id:'x'})===null&&asGame(null)===null}''')
    assert js('''()=>{games=Array.from({length:400},(_,i)=>({id:'gtest-'+i,at:i,level:{sums:1,words:1},rows:[]}));saveGames();return games.length===gamesKept&&games.at(-1).at===399}''')
    # The owner's copy: older games come back, new answers go up, and a cleared browser finds its level.
    cloudy='''async([owner])=>{localStorage.clear();games=[];cloud=null;saved=false;unsent.clear();game=null;skill={words:8,sums:8,streak:0,played:false,last:{words:[],sums:[]},met:[],recent:[]}
      const old={id:'gold-12345',at:5,level:{sums:21,words:13},rows:[{t:5,k:'sums',n:'Leftovers',a:'Old one',s:'',r:'1',p:'1',ok:true,h:0}]},store=owner?{'gold-12345':old}:{}
      window.claude={use:async n=>n==='db'?{collection:()=>({orderBy:()=>({limit:()=>({get:async()=>({docs:Object.values(store).map(d=>({data:()=>d}))})})})}),doc:p=>({set:async v=>{if(!owner)throw {code:'invalid_argument'};store[p.slice(6)]=v}})}:null}
      await findCloud();const level=skill.sums;start();record({kind:'sums',topic:'Leftovers',ask:'New',answer:'1',nudges:[]},'1');await new Promise(r=>setTimeout(r,50))
      menu();progress();const text=helper.innerText;delete window.claude;return [level,Object.keys(store).length,games.length,/Claude account/.test(text),/device only/.test(text)]}'''
    assert js(cloudy,[True])==[21,2,2,True,False],js(cloudy,[True])
    assert js(cloudy,[False])==[8,0,1,False,True],js(cloudy,[False])
    js('''()=>{foes=1;games=[];for(let g=0;g<6;g++){start();thinking++;for(let i=0;i<8;i++){const q=nextQuestion(i%2?'words':'sums');record(q,i%3?q.answer:q.options.find(o=>o!==q.answer))}}openTopic='';onlyMissed=false}''')
    problems=[]
    for w,h in [(390,844),(820,1180),(1180,820)]:
        page.set_viewport_size({'width':w,'height':h});js("menu();progress()")
        if js("helper.scrollWidth>helper.clientWidth+1||[...helper.querySelectorAll('.progress *')].some(e=>e.getBoundingClientRect().right>helper.getBoundingClientRect().right+1)"):problems.append(('progress wide',w))
    # Everything fits every screen, for both seats.
    # SIZES=0,1 checks only those screens, so the sizes can run side by side.
    sizes=[(1180,820),(1024,768),(1366,1024),(1024,660),(820,1180)]
    for w,h in [sizes[int(i)] for i in os.environ.get('SIZES','0,1,2,3,4').split(',')]:
        page.set_viewport_size({'width':w,'height':h})
        for f in [0,1,3]:
            for name,change in [('table',"board()"),('open hand',"openHand(kidSeat())"),
             *[(kind+str(i),"practice.%s=false;skill.%s=%d;nextQuestion=(old=>k=>{let best;for(let i=0;i<12;i++){skill.recent=[];skill.last[k]=[];skill[k]=%d;const q=old(k),z=q.ask.length+q.options.join('').length*2+(q.pic?q.pic.length*20:0);if(!best||z>best.z)best={...q,z}}return best})(keep[0]);challenge();task.quiz.help=2;render()"%('words' if kind=='sums' else 'sums',kind,i*2+1,i*2+1)) for kind,n in (('sums',22),('words',12)) for i in range(n-1)],
             *[('missed'+str(i),"practice.words=false;skill.sums=%d;challenge();answer([...app.querySelectorAll('.choice')].find(c=>c.dataset.value!==String(game.quiz.answer)))"%i) for i in (13,15,21,27)],
             *[(kind+'Lesson'+str(i),"practice.%s=false;skill.%s=%d;skill.met=[];challenge()"%('words' if kind=='sums' else 'sums',kind,i*2)) for kind,r in (('sums',range(4,22)),('words',range(2,12))) for i in r],
             *[('tutor'+str(i),"practice.words=false;skill.sums=%d;challenge();askClaude=1;tutor.on=true;task.quiz.help=2;task.quiz.nudges=['w'.repeat(4).concat(' ').repeat(32).trim()];render();askClaude=null;tutor.on=false"%i) for i in (9,31,33,37,53)],
             *[('why'+str(i),"practice.words=false;skill.sums=%d;challenge();answer([...app.querySelectorAll('.choice')].find(c=>c.dataset.value!==String(game.quiz.answer)));task.quiz.why='w'.repeat(4).concat(' ').repeat(32).trim();render()"%i) for i in (9,31,33,37,53)],
             ('idea',"practice={ideas:true};nextIdea=(old=>()=>{let best;for(let i=0;i<40;i++){const q=old();if(!best||q.ask.length>best.ask.length)best=q}return best})(keep[1]);challenge();task.quiz.help=1;render()"),
             ('nap',"nap()"),('nap at home',"menu();nap()"),
             ('tutor settings',"menu();askClaude=1;settings();askClaude=null"),
             ('prizes',"prize();show=true;render()"),('settings',"menu();settings()"),('progress',"menu();progress()"),('paused',"settings()")]:
                bad=js("""([change,f])=>{closeHelp();const keep=[nextQuestion,nextIdea];skill={words:0,sums:0,streak:0,played:false,last:{words:[],sums:[]},met:[...sumTopics,...wordTopics].map(t=>t.name),recent:[]};practice={words:true,sums:true};foes=f;mode=3;start();thinking++;game.t=kidSeat();game.last='skip';board();eval(change);nextQuestion=keep[0];nextIdea=keep[1]
                    const hits=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1
                    const box=e=>e.getBoundingClientRect(),seen=[...(helper||app).querySelectorAll(helper?helper.querySelector('.progress')?'header button,.spans[aria-label] button':'button,select':'.tryIt,.dialog button,.dialog h2,.dialog .card,.question,.pips svg')].filter(e=>box(e).width&&!e.closest('[inert]'))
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
