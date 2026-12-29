"""Play alone against the cats: choices, turns, targets, Nopes, knock-outs and layout."""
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
    tap=lambda t:page.get_by_text(t,exact=True).tap()
    until=lambda s:page.wait_for_function(s,timeout=5000)
    # Difficulty only appears when there are cats to play, and choices are remembered.
    assert page.get_by_role('radio',name='Easy').count()==0
    page.get_by_role('radio',name='Play alone against 3 cats').tap()
    page.get_by_role('radio',name='Hard').tap()
    page.reload()
    assert js("foes===3&&level===2")
    page.get_by_role('radio',name='Play alone against 2 cats').tap()
    page.get_by_role('radio',name='Easy').tap()
    tap('Play')
    assert js("game.solo&&game.hands.length===3&&game.level===0&&game.t===0&&names.join()==='You,Toast,Mint,Cloud'")
    assert page.locator('.rival').count()==2 and not page.locator('.flip').count()
    # Cats take their turns by themselves, and the child's draw waits for a tap.
    js("game.hands=[['safe'],['safe'],['safe']];game.deck=['c0','c1','c2','c3','c4','boom','boom'];board()")
    page.locator('button.drawStack').tap()
    page.wait_for_timeout(1500)
    assert js("phase==='drawPeek'&&viewer===0") and not page.locator('.timed').count()
    tap('OK')
    until("game.t===1&&phase==='board'")
    assert js("document.body.dataset.mood==='you'") and not page.locator('button.drawStack').count()
    # Looking at a hand or pausing holds the cats still.
    page.locator('.zone .handFan').tap()
    page.wait_for_timeout(1500)
    assert js("phase==='hand'&&game.t===1")
    assert page.locator('.bar .rest').inner_text()=='Not your turn'
    tap('Hide')
    page.locator('.pause').tap()
    page.wait_for_timeout(1500)
    assert js("game.t===1") and not page.locator('#audioSetup').count()
    tap('Continue')
    until("game.t===0&&phase==='board'")
    assert js("game.hands.map(h=>h.length).join()==='2,2,2'&&document.body.dataset.mood==='child'")
    # A stand-in for chance keeps the rest predictable.
    js("pace=0")
    fresh="g=>{foes=3;level=1;mode=3;start();thinking++;Object.assign(game,{deck:['c0','c1','c2','boom','boom','boom','impl']},g);board()}"
    # The child picks who a card lands on, and can back out.
    js(fresh,{'hands':[['favor'],['c1'],['c2'],['c3']]})
    page.locator('.zone .handFan').tap()
    tap('Play')
    assert page.locator('.victims button').count()==3
    tap('Back')
    assert js("phase==='hand'&&game.hands[0].join()==='favor'")
    tap('Play')
    page.locator('.victims button',has_text='Mint').tap()
    until("phase==='peek'")
    assert js("game.hands[0].join()==='c2'&&game.hands[2].length===0&&task.body().includes('c2')")
    tap('OK')
    assert js("game.hands[0].join()==='c2'&&phase==='board'")
    # Targeted Attack can also land on the child.
    js(fresh,{'hands':[['target'],['c1'],['c2'],['c3']]})
    js("play(0,[0])")
    assert page.locator('.victims button').count()==4
    page.locator('.victims button',has_text='Me!').tap()
    until("phase==='board'")
    assert js("game.t===0&&game.left===2")
    # Cats say Nope for themselves. The child can answer with another.
    js(fresh,{'hands':[['favor','no'],['no','c1'],['c2'],['c3']],'level':2})
    js("chance=()=>true;play(0,[0],false,1)")
    until("phase==='reply'")
    assert page.locator('h2').inner_text()=='Toast says Nope!'
    tap('Nope!')
    until("phase==='peek'")
    # Without a Nope there is only one button, and a Nope works on a cat's play.
    js(fresh,{'hands':[['c0'],['attack','c4'],['c2'],['c3']]})
    js("game.t=1;play(1,[0],false,2)")
    until("phase==='reply'")
    assert page.locator('.dialog .bar button').count()==1
    assert 'Mint takes 2 turns.' in page.locator('.dialog').inner_text()
    js(fresh,{'hands':[['no'],['attack','c4'],['c2'],['c3']]})
    js("wantsNope=()=>false;game.t=1;play(1,[0],false,2)")
    until("phase==='reply'")
    tap('Nope!')
    js("botTurn=()=>{}")
    until("phase==='board'")
    assert js("game.t===1&&game.left===1&&game.log==='Play canceled'")
    # Reverse changes direction with three or more, and is a Skip with two.
    js(fresh,{'hands':[['rev'],['c1'],['c2'],['c3']]})
    js("play(0,[0])")
    until("phase==='board'")
    assert js("game.t===3&&game.dir===-1") and page.locator('.way.back').count()==2
    js(fresh,{'hands':[['rev'],['c1'],[],[]],'out':[False,False,True,True]})
    js("play(0,[0])")
    until("phase==='board'")
    assert js("game.t===1&&game.dir===1") and not page.locator('.way').count()
    # A cat that goes boom is out, and the others play on in order.
    js(fresh,{'hands':[['c0'],['c1'],['c2'],['c3']],'deck':['boom','c1','boom','boom','impl'],'t':1})
    js("draw()")
    until("phase==='bang'")
    assert 'Toast has no Defuse!' in page.locator('.dialog').inner_text()
    tap('OK')
    assert page.locator('h2').inner_text()=='Toast is out!'
    tap('OK')
    until("phase==='board'")
    assert js("game.t===2&&game.out[1]&&game.left===1&&rivals(0).join()==='2,3'")
    assert page.locator('.rival.gone').count()==1
    # Beating the last cat counts as a win. Losing never takes one away.
    js(fresh,{'hands':[['c0'],['c1'],[],[]],'deck':['boom','c1','impl'],'t':1,'out':[False,False,True,True]})
    js("draw()")
    until("phase==='bang'")
    tap('OK')
    assert page.locator('h2').inner_text()=='You win!' and js("localStorage.pawsSolo==='1'&&!localStorage.pawsRound")
    js(fresh,{'hands':[['c0'],['c1'],['c2'],['c3']],'deck':['boom','c1','boom','boom','impl']})
    page.locator('button.drawStack').tap()
    tap('OK')
    assert page.locator('h2').inner_text()=='The cats win!' and js("soloWins===1&&score.join()==='0,0'")
    # Cats see only what they looked at, and forget it when the pile is mixed.
    js(fresh,{'hands':[['mix'],['see'],['c2'],['c3']],'deck':['c4','boom','c1','boom','boom','impl'],'t':1})
    js("look(1,'see')")
    assert js("game.mind[1].join()==='c4,boom,c1'&&!game.mind[2].length&&plan(1)===null||game.mind[1][0]==='c4'")
    js("game.t=0;resolve(0,'mix')")
    assert js("game.mind.every(m=>!m.length)")
    # Reading aloud needs no headphone check when nobody else is playing.
    js("""()=>{window.lines=[];synth.getVoices=()=>[{lang:'en-US',localService:true,voiceURI:'test'}]
        synth.speak=u=>lines.push(u.text);window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}}}""")
    js(fresh,{'hands':[['skip'],['c1'],['c2'],['c3']]})
    page.locator('.zone .handFan').tap()
    page.locator('.tip .hear').tap()
    assert js("lines.length===1&&lines[0].startsWith('Skip.')")
    js("stopTalking();synth.speak=()=>{throw 1};0")
    page.locator('.tip .hear').tap()
    assert 'No voice played' in page.locator('.silentNote').inner_text() and not page.locator('.helper .hear').count()
    js("closeHelp();foes=0;start()")
    page.locator('.active .handFan').first.tap()
    assert not page.locator('.hear').count()
    # A round with cats survives a reload, and Continue brings back its players.
    js(fresh,{'hands':[['skip'],['c1'],['c2'],['c3']]})
    page.reload()
    assert js("game.solo&&game.hands.length===4")
    page.get_by_role('radio',name='Two people together').tap()
    tap('Continue')
    assert js("foes===3&&game.t===0") and page.locator('.rival').count()==3
    # Two-player rounds saved by earlier versions still open.
    js("""()=>{foes=0;start();for(const k of ['solo','level','out','dir','mind','plays'])delete game[k];game.take=[false,true];saveRound()}""")
    page.reload()
    tap('Continue')
    assert js("!game.solo&&game.take.join()==='false,1'&&names.join()==='You,Child'&&phase==='board'")
    # Every solo screen fits.
    js("botTurn=()=>{}")
    for w,h in [(1180,820),(1024,768),(1366,1024),(1024,660),(820,1180)]:
        page.set_viewport_size({'width':w,'height':h})
        for n in (1,2,3):
            for name,setup in [('menu',"game=null;menu()"),('menu with a round',"menu()"),('table',"game.tower=1;game.take=game.take.map(()=>1);game.blind.fill(true,1);game.marks[1]=[0,1];game.left=3;board()"),
                ('cat to play',"game.t=1;game.left=5;board()"),('hand',"openHand(0)"),('victim',"play(0,[0])"),('reply',"game.last='share';reply(1,'share',0,[0])"),('out',"notice('out','Toast is out!','2 cats left!','boom',board)"),('lost',"game.out[0]=true;win(0,'boom')")]:
                bad=js("""([n,setup])=>{foes=n;level=2;mode=3;start();game.hands[0]=['target','no','favor','c1'];eval(setup)
                    const seen=[...app.querySelectorAll('.menu>*,.menu button,.rival,.rival .avatar,.rival .charms button,.victims button,.dialog button,.dialog h2,.farSeat .avatar,.bar button')].filter(e=>e.id!=='offline'&&e.offsetWidth)
                    const off=seen.filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.top<-1||b.right>innerWidth+1||b.bottom>innerHeight+1})
                    const rows=[...app.querySelectorAll('.rival')].map(e=>e.getBoundingClientRect()),piles=app.querySelector('.board:not([inert]) .piles')?.getBoundingClientRect()
                    const hit=piles?rows.filter(r=>r.bottom>piles.top).length:0
                    return off.map(e=>e.className||e.tagName).concat(hit?['cats cover the pile']:[]).join()}""",[n,setup])
                assert not bad,(name,w,h,n,bad)
    assert not errors,errors
    print('Playing alone passed')
