let callbacks=[]
function bind(fn){callbacks.push(fn);return 'callbacks['+(callbacks.length-1)+']()'}
const action=(caption,fn,cl='')=>btn(caption,bind(fn),cl)
// Two people face each other. A child alone sees everything the right way up.
const seat=p=>p&&!game?.solo?' flip':''
const artKeys=Object.keys(db).filter(k=>k!=='cats')
function art(k){
 let i=artKeys.indexOf(k)
 return '<span class="art" style="background-position:'+((i%6)*20)+'% '+(Math.floor(i/6)*20)+'%"></span>'
}
const portrait=p=>(game?.solo?['c2','c0','c3','c4']:['c1','c2'])[p]
function face(p,k=portrait(p)){
 return '<span class="avatar" data-cat="'+k+'">'+art(k)+'</span>'
}
// Like a playing card, the corner holds a number and a suit. The number says how
// many turns or cards, and the suit says what kind of card it is.
const suitMark=k=>family(k).id==='cat'?paw:icon(family(k).mark)
function card(k,click='',picked=false,match=false){
 let tag=click?'button':'div'
 const name=k&&title(k).replace(' (Curse)',''),times=k&&name.match(/×(\d)/)?.[1]
 const words=k&&name.replace(/ ×\d/,'')
 return `<${tag} class="card ${k?family(k).id:'back'} ${picked?'pick':match?'match':''}" ${k?'style="--c:'+family(k).tone+'" data-face="'+k+'"':''} aria-label="${k?name:'Hidden card'}" ${click?'onclick="'+click+'"':''}>${k?'<span class="paint"><i class="index">'+(times||'')+suitMark(k)+'</i>'+art(k)+'<b class="'+(words.length>17?'long':'')+'">'+words+'</b></span>':paw}</${tag}>`
}
const deckNames=['Quick','Classic','Mix','All In']
const deckFaces=['skip','boom','mix','tower']
const deckNotes=['A shorter first game','The original deck','Classic plus a few surprises','Every kind of card']
function pickDeck(i){
 mode=i
 try{localStorage.pawsMode=i}catch{}
 menu()
}
function pickFoes(n){
 foes=n
 try{localStorage.pawsFoes=n}catch{}
 menu()
}
function pickLevel(n){
 level=n
 try{localStorage.pawsLevel=n}catch{}
 menu()
}
// Go back to the saved round, and show its players on the menu from then on.
function resume(){
 foes=game.solo?game.hands.length-1:0
 board()
}
const levelNotes=['Gentle cats','Cats that plan ahead','Very clever cats']
function menu(){
 closeHelp()
 phase='menu';show=false;app.scrollTop=0
 setMood('menu');document.body.dataset.deck=mode
 const letters=word=>[...word].map(c=>'<i>'+c+'</i>').join('')
 app.innerHTML=`<div class="menu ${foes?'alone':''}">
 <button class="corner" id="gear" aria-label="Settings" onclick="settings()">${icon('gear')}</button>
 <h1 aria-label="Pocket Paws"><span>${letters('Pocket')}</span> <span>${letters('Paws')}</span></h1>
 <div class="decks" role="radiogroup" aria-label="Choose a deck">${deckNames.map((n,i)=>`<button role="radio" aria-checked="${mode===i}" class="deckBox ${mode===i?'chosen':''}" data-deck="${i}" onclick="pickDeck(${i})"><span class="lid">${art(deckFaces[i])}</span><b>${n}</b></button>`).join('')}</div>
 <p class="note">${deckNotes[mode]}</p>
 <div class="setup">
 <div class="choices" role="radiogroup" aria-label="Who is playing?">${['Together','1 cat','2 cats','3 cats'].map((n,i)=>`<button role="radio" aria-checked="${foes===i}" aria-label="${i?'Play alone against '+n:'Two people together'}" onclick="pickFoes(${i})"><span class="faces">${(i?['c0','c3','c4'].slice(0,i):['c1','c2']).map(k=>face(0,k)).join('')}</span>${n}</button>`).join('')}</div>
 ${foes?`<div class="choices" role="radiogroup" aria-label="How clever are the cats?">${levels.map((n,i)=>`<button role="radio" aria-checked="${level===i}" aria-label="${n}. ${levelNotes[i]}" onclick="pickLevel(${i})"><span class="paws">${paw.repeat(i+1)}</span>${n}</button>`).join('')}</div>`:''}
 </div>
 <div class="row">${game?btn('Continue','resume()','go huge')+btn('New game','start()','plain huge'):btn('Play','start()','go huge')}</div>
 <footer>${scores()}<button class="plain" onclick="guide()">${icon('ask')}How to play</button><button class="plain" onclick="nap()">${icon('moon')}Cat nap</button></footer>
 <span id="offline">${offline}</span><i id="voiceSlot"></i></div>`
 voiceSlot()
}
function cue(p){
 return '<div class="who" role="status">'+face(p)+'<span>'+names[p]+'</span></div>'
}
// Lasting effects sit beside their owner as little pictures. Tap one to see what it does.
function charms(p){
 const g=game,h=g.hands[p]
 const list=[g.tower===p&&['tower',g.stash.length],g.bark===p&&['bark'],g.blind[p]&&['curse'],g.take[p]&&['take'],...g.marks[p].map(i=>[h[i],icon('see')])].filter(Boolean)
 return '<div class="charms">'+list.map(([k,n])=>'<button aria-label="'+title(k)+'" style="--c:'+family(k).tone+'" onclick="movie(\''+k+'\','+p+')">'+art(k)+(n!==undefined?'<em>'+n+'</em>':'')+'</button>').join('')+'</div>'
}
function zone(p){
 const g=game,h=g.hands[p],on=g.t===p,n=Math.min(h.length,9)
 const stack=Array.from({length:n},(_,i)=>'<span style="--a:'+((i-(n-1)/2)*5)+'deg;--i:'+i+'">'+card(null)+'</span>').join('')
 const label=g.blind[p]?'Play blind':'My cards'
 const turns=on&&g.left>1?'<div class="turns" aria-label="'+g.left+' turns">'+paw.repeat(Math.min(5,g.left))+'<b>'+g.left+' turns</b></div>':''
 return `<section class="zone${seat(p)} ${on?'active':'waiting'}" aria-label="${names[p]} ${on?'to play':'waiting'}">
 <div class="profile"><span data-key="p${p}">${face(p)}</span><div class="identity"><strong>${names[p]}</strong>${turns}</div></div>
 <button class="handFan" aria-label="${names[p]} · ${label}" onclick="openHand(${p})">${stack}<em>${on?icon('see')+label:h.length}</em></button>
 ${charms(p)}</section>`
}
// A cat across the table: who it is, how many cards it holds, and what is in effect.
function rival(p){
 const g=game,n=g.hands[p].length,on=g.t===p,gone=g.out[p]
 return `<section class="rival ${gone?'gone':on?'active':'waiting'}" aria-label="${names[p]} ${gone?'is out':on?'to play':'waiting'}, ${n} cards">
 <span data-key="p${p}">${face(p)}</span><div class="identity"><strong>${names[p]}</strong>${gone?'<b class="outTag">Out</b>':on&&g.left>1?'<div class="turns" aria-label="'+g.left+' turns">'+paw.repeat(Math.min(5,g.left))+'<b>'+g.left+'</b></div>':`<div class="backs">${Array.from({length:Math.min(6,n)},()=>card(null)).join('')}<b>${n}</b></div>`}</div>
 ${gone?'':charms(p)}</section>`
}
const rivalRow=()=>'<div class="rivals" aria-label="Turns go '+(game.dir<0?'right to left':'left to right')+'">'+game.hands.slice(1).map((_,i)=>rival(i+1)).join(wayRound())+'</div>'
// Arrows between the cats show which way the turns go.
function wayRound(){
 return alive().length>2?'<span class="way'+(game.dir<0?' back':'')+'">'+icon('next')+'</span>':''
}
function deckButton(enabled=true){
 const up=game.up&&game.deck[0]==='impl',n=game.deck.length
 const inside='<span class="stack" data-key="deck">'+card(up?'impl':null)+'<em>'+n+'</em></span>'
 if(!enabled)return '<div class="drawStack inactive">'+inside+'</div>'
 return '<button class="drawStack" aria-label="'+(up?'Draw face-up Imploding Kitten':'Draw a card. '+n+' left')+'" onclick="draw()">'+inside+'<span class="label">'+(up?'Watch out!':'Draw')+'</span></button>'
}
function playedPile(tap=true){
 const k=game.last
 return '<div class="pile"><span class="stack" data-key="pile">'+(k?card(k,tap?'movie(game.last,'+(game.solo?0:game.t)+')':''):'<div class="empty">'+paw+'</div>')+'</span></div>'
}
function pauseButton(){
 return '<button class="corner pause" aria-label="Pause" onclick="settings()">'+icon('pause')+'</button>'
}
function table(){
 const g=game
 if(g.solo)return `<div class="board solo ${phase==='wait'?'busy':''}">${rivalRow()}
 <div class="middle">${pauseButton()}
 <div class="piles">${deckButton(!g.t&&phase!=='wait')}${playedPile()}<p class="log" role="status">${g.log}${odds()}</p>${phase==='board'?challengeButton():''}</div>
 </div>${zone(0)}</div>`
 return `<div class="board">${zone(1)}
 <div class="middle">${pauseButton()}
 <div class="piles${seat(g.t)}">${deckButton()}${playedPile()}<p class="log" role="status">${g.log}</p>${phase==='board'?challengeButton():''}</div>
 </div>${zone(0)}</div>`
}

function openHand(p){
 if(phase==='wait')return
 if(game.blind[p]){
  let actions=[['Back',board]]
  if(game.t===p&&game.hands[p].length)actions.unshift(['Try a mystery card',()=>play(p,[randomIndex(game.hands[p])],true)])
  return ask('blind',p,'Sleepy Spell','You can’t look at your cards. A safe draw wakes you up!',()=>card('curse'),actions)
 }
 viewer=p;phase='hand';show=true;selected=[];task=null
 focusIndex=game.fresh[p]
 if(focusIndex<0)focusIndex=Math.max(0,game.hands[p].findIndex((_,i)=>optionsFor(i).length))
 render()
 game.fresh[p]=-1
 app.querySelector('.tableHand').classList.add('opening')
}
function choose(p,heading,hint,onPick){
 if(bot(p))return onPick(game.blind[p]?randomIndex(game.hands[p]):spare(p))
 if(game.blind[p])return ask('chooseBlind',p,heading,'You’re asleep, so it’s a surprise.',()=>card(null),
 [['Pick one',()=>onPick(randomIndex(game.hands[p]))]])
 ask('choose',p,heading,hint,null,[],true)
 task.onPick=onPick
}
function focusCard(i,center=false){
 const belt=app.querySelector('.spread'),x=belt.scrollLeft
 if(focusIndex!==i)fx('lift')
 focusIndex=i;render()
 const next=app.querySelector('.spread')
 next.scrollLeft=x
 const c=next.querySelector('.pick')
 if(center&&c)next.scrollLeft=c.parentElement.offsetLeft+(c.offsetWidth-next.clientWidth)/2
 placeTip()
}
function optionsFor(i){
 const p=viewer,h=game.hands[p],k=h[i],out=[]
 if(!k)return out
 if(phase==='choose')return [{label:'Give',run:()=>task.onPick(i),ix:[i]}]
 if(!legal(p,[k]))out.push({label:'Play',run:()=>play(p,[i]),ix:[i]})
 if(game.t!==p||k==='bark')return out
 const matches=h.map((_,n)=>n).filter(n=>n!==i&&!legal(p,[k,h[n]]))
  .sort((a,b)=>(h[a]==='wild')-(h[b]==='wild'))
 for(const count of [2,3]){
  const ix=[i,...matches.slice(0,count-1)]
  if(ix.length===count&&!legal(p,ix.map(n=>h[n])))
   out.push({label:count===2?'Steal':'Ask for a card',run:()=>play(p,ix),ix})
 }
 return out
}
// Why the big button is asleep, in as few words as possible.
function restLabel(k){
 if(viewer!==game.t)return 'Not your turn'
 if(k==='wild'||/^c\d$/.test(k))return 'Find a match'
 return ['safe','no','streak','boom'].includes(k)?'Keep it':'Not now'
}
function hand(){
 const g=game,h=g.hands[viewer],i=focusIndex,k=h[i],choice=phase==='choose',active=viewer===g.t
 const options=optionsFor(i),primary=options[0],other=1-viewer,count=h.length
 const faces=h.map((x,n)=>{
  const pos=Math.max(-1,Math.min(1,(n-(count-1)/2)/Math.max(3,(count-1)/2)))
  const set=primary&&primary.ix.includes(n)
  return '<div class="slot" style="--i:'+n+';--angle:'+pos*6+'deg;--fall:'+(pos*pos*2).toFixed(2)+'">'+
   card(x,'focusCard('+n+',true)',i===n,n!==i&&set).replace('<button','<button data-key="h'+n+'"')+'</div>'
 }).join('')
 const leave=choice?'show=false;render()':'board()'
 const buttons=options.map((o,n)=>action(o.label,o.run,n?'extra':'go')).join('')||(k?'<button class="rest" disabled>'+restLabel(k)+'</button>':'')
 return `<section class="tableHand${seat(viewer)} ${active||choice?'':'offturn'}" style="--n:${Math.max(2,count)}">
  ${g.solo?'<div class="farSeat upright">'+rivals(0).sort().map(q=>'<span data-key="p'+q+'">'+face(q)+'</span><b>'+g.hands[q].length+'</b>').join('')+'</div>':`<div class="farSeat"><span data-key="p${other}">${face(other)}</span><div class="backs">${Array.from({length:Math.min(8,g.hands[other].length)},()=>card(null)).join('')}</div><b>${g.hands[other].length}</b></div>`}
  <div class="playSurface" data-label="Drop to play">${deckButton(active&&!choice)}${playedPile(false)}${choice?'':challengeButton()}</div>
  <div class="tipRow">${choice?'<h2>'+task.heading+'</h2>':''}<aside class="tip">${k?'<div><b>'+namePlate(k)+'</b><p>'+wordy(choice?task.hint:tip(k))+'</p></div>'+helpButtons(k):'<div><b>No cards</b><p>Draw one!</p></div>'}</aside></div>
  <div class="spread">${faces}</div>
  <div class="bar">${btn('Hide',leave,'hide plain')}${buttons}${active&&!choice?btn('Draw','draw()','draw'):''}</div>
 </section>`
}
// Keep the speech bubble pointing at the lifted card.
function placeTip(){
 const belt=app.querySelector('.spread'),bubble=app.querySelector('.tip'),pick=belt?.querySelector('.pick')
 if(!pick)return
 const row=bubble.parentElement,w=bubble.offsetWidth,room=row.clientWidth
 const at=belt.offsetLeft-row.offsetLeft+pick.parentElement.offsetLeft+pick.offsetWidth/2-belt.scrollLeft
 const left=Math.max(0,Math.min(room-w,at-w/2))
 bubble.style.marginLeft=left+'px'
 bubble.style.setProperty('--at',Math.max(28,Math.min(w-28,at-left))+'px')
}
// The hand is mirrored by CSS. Pointer deltas stay in screen space for the ghost.
let drag=null
function cancelDrag(){
 if(!drag)return
 drag.copy?.remove()
 drag.source.classList.remove('lifting')
 drag.surface.classList.remove('accepting','over')
 drag=null
}
function wireFan(){
 const belt=app.querySelector('.spread'),surface=app.querySelector('.playSurface')
 const cells=[...belt.querySelectorAll('.card')]
 const pick=cells[focusIndex]
 if(pick)belt.scrollLeft=pick.parentElement.offsetLeft+(pick.offsetWidth-belt.clientWidth)/2
 placeTip();belt.onscroll=placeTip
 // A hand that fits has nothing to scroll, so cards can lift in any direction.
 const fits=belt.scrollWidth<=belt.clientWidth+2
 belt.classList.toggle('fits',fits)
 let suppress=false
 belt.addEventListener('click',e=>{
  if(suppress&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation()}
 },true)
 belt.onpointerdown=e=>{
  const source=e.target.closest('.card')
  if(!source||!e.isPrimary||e.button!==0)return
  suppress=false
  const index=cells.indexOf(source)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,source,index,surface,option:optionsFor(index)[0]}
 }
 belt.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const d=drag,dy=(e.clientY-d.y)*(seat(viewer)?1:-1)
  if(!d.copy){
   const dx=Math.abs(e.clientX-d.x)
   if(!fits&&dx>12&&dx>dy*1.6){suppress=true;cancelDrag();return}
   if((fits?Math.hypot(dx,dy):dy)<12)return
   suppress=true
   if(!d.option){cancelDrag();focusCard(d.index,true);return}
   belt.setPointerCapture(e.pointerId)
   const face=d.source.cloneNode(true)
   face.removeAttribute('onclick');face.removeAttribute('data-key');face.setAttribute('aria-hidden','true')
   face.className='card carried'+seat(viewer)
   d.source.classList.add('lifting')
   surface.dataset.label=d.option.label
   d.copy=face;d.lastX=e.clientX;d.swing=0;app.append(face);surface.classList.add('accepting')
  }
  d.copy.style.left=e.clientX+'px';d.copy.style.top=e.clientY+'px'
  // The card swings behind the finger.
  d.swing=d.swing*.8+Math.max(-22,Math.min(22,(e.clientX-d.lastX)*1.6))*.2;d.lastX=e.clientX
  d.copy.style.rotate=(motionOK()?d.swing:0).toFixed(1)+'deg'
  const box=surface.getBoundingClientRect(),deck=surface.querySelector('.drawStack').getBoundingClientRect()
  const onDeck=e.clientX>=deck.left&&e.clientX<=deck.right&&e.clientY>=deck.top&&e.clientY<=deck.bottom
  d.hot=!onDeck&&e.clientY>=box.top&&e.clientY<=box.bottom&&e.clientX>=box.left&&e.clientX<=box.right
  surface.classList.toggle('over',d.hot)
 }
 belt.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const d=drag
  cancelDrag()
  if(d.hot)d.option.run()
 }
 belt.onpointercancel=belt.onlostpointercapture=cancelDrag
}

// The clock never says who holds a Nope. The child gets all the time they need.
// Pause while the app is in the background or a child is using card help.
let responseFrame=0
function showResponse(){
 if(kid(viewer))return
 const current=task,bar=app.querySelector('.timeLeft')
 let last=performance.now(),remaining=6000
 function tick(now){
  if(task!==current||phase!=='reply')return
  if(!document.hidden&&!helper&&!playing){
   remaining-=Math.min(125,now-last)
   bar.style.transform='scaleX('+Math.max(0,remaining/6000)+')'
   if(remaining<=0)return current.actions[0][1]()
  }
  last=now
  responseFrame=requestAnimationFrame(tick)
 }
 responseFrame=requestAnimationFrame(tick)
}
const timed=(label,fn)=>'<button class="go timed" onclick="'+bind(fn)+'"><i class="timeLeft"></i><span>'+controlIcon(label)+label+'</span></button>'
function dialogActions(locked,reveal,saved){
 if(locked)return action(saved?'Hide it':'Look',reveal,'go')
 if(phase==='reply')return (kid(viewer)?action('OK',task.actions[0][1],'go'):timed('OK',task.actions[0][1]))+task.actions.slice(1).map(([name,fn])=>action(name,fn,'stop interrupt')).join('')
 if(phase==='challenge')return task.actions.map(([name,fn])=>action(name,fn,name==='Not now'?'plain':'go')).join('')
 if(phase==='victim')return task.actions.map(([name,fn])=>action(name,fn,'plain')).join('')
 return task.actions.map(([name,fn],i)=>action(name,fn,name==='Nope!'?'stop':i?'plain':'go')).join('')
}
// The drawer keeps the turn until the picture is safely face down.
function revealDraw(p,k,next){
 phase='drawPeek';viewer=p;show=true
 let held=false,returning=false,remaining=4000,last=performance.now(),started=last
 const current=task={k,complete(){
  if(task!==current)return
  cancelAnimationFrame(responseFrame)
  closeHelp()
  task=null;show=false
  next()
 }}
 render()
 if(danger()){fx('boom');shake()}
 const face=app.querySelector('.peekFace .card'),bar=app.querySelector('.drawView .timeLeft')
 function tuck(){
  if(returning||task!==current)return
  returning=true
  if(!motionOK())return current.complete()
  app.querySelector('.drawView').classList.add('returning')
  setTimeout(current.complete,420)
 }
 face.onpointerdown=e=>{
  if(!e.isPrimary||returning)return
  held=true;started=performance.now()
  face.setPointerCapture(e.pointerId)
 }
 face.onpointerup=e=>{
  if(!held)return
  held=false
  if(performance.now()-started<350)tuck()
 }
 face.onpointercancel=face.onlostpointercapture=()=>{held=false}
 face.onclick=e=>{if(e.detail===0)tuck()}
 app.querySelector('.drawView .bar button').onclick=tuck
 if(kid(p))return
 function tick(now){
  if(task!==current||returning)return
  if(!held&&!helper&&!playing&&!document.hidden){
   remaining-=Math.min(125,now-last)
   bar.style.transform='scaleX('+Math.max(0,remaining/4000)+')'
   if(remaining<=0)return tuck()
  }
  last=now
  responseFrame=requestAnimationFrame(tick)
 }
 responseFrame=requestAnimationFrame(tick)
}
// Everyone hears about an explosion, but a Streaking Kitten keeps it secret.
function danger(){
 if(phase==='bang')return true
 if(phase!=='drawPeek')return false
 return task.k==='impl'&&game.up||task.k==='boom'&&!guarded(viewer)
}
// The table stays in view behind every prompt, but can't be tapped.
const backdrop=()=>table().replace('class="board','inert class="board')
function drawView(){
 const bang=danger()
 app.innerHTML=backdrop()+`<div class="screen drawView${seat(viewer)} ${bang?'bang':''}">
  <h2>${bang?'Boom!':'New card!'}</h2>
  <div class="peekFace">${card(task.k,'void 0')}</div>
  <p>${wordy(!bang?tip(task.k):task.k==='impl'?'Nothing can stop it!':game.hands[viewer].includes('safe')?'Use your Defuse!':'Oh no! No Defuse!')}</p>
  <div class="bar">${kid(viewer)?action('OK',()=>{},'go'):timed('OK',()=>{})}</div>
 </div>`
 addCardHelp()
 const face=app.querySelector('.peekFace .card')
 face.setAttribute('aria-label','Hide '+title(task.k))
 face.parentElement.insertAdjacentHTML('beforeend','<div class="tucked">'+card(null)+'</div>')
}
let shownTask=null
function render(){
 cancelDrag()
 cancelAnimationFrame(responseFrame)
 closeHelp()
 const spots=whereabouts()
 if(phase!=='board')document.querySelector('.banner')?.remove()
 callbacks=[];app.scrollTop=0
 document.body.dataset.deck=game.mode
 const mine=game.solo?!(bot(game.t)&&['board','wait'].includes(phase)):viewer
 setMood(phase==='won'&&!(game.solo&&game.out[0])||['challenge','prize'].includes(phase)?'win':danger()?'boom':mine?'child':'you')
 if(phase==='board'||phase==='wait')app.innerHTML=table()
 else if(phase==='drawPeek')drawView()
 else if(phase==='hand'||(phase==='choose'&&show)){app.innerHTML=hand();wireFan()}
 else prompt()
 glide(spots)
}
function prompt(){
 const locked=task.privateView&&!show
 const saved=locked&&phase==='insert'&&task.heading.startsWith('Defused')
 const reveal=()=>{show=true;focusIndex=0;render()}
 const actions=dialogActions(locked,reveal,saved),fresh=shownTask!==task
 shownTask=task
 app.innerHTML=(phase==='won'?'':backdrop())+`<div class="screen${seat(viewer)} ${phase} ${fresh?'fresh':''}"><div class="dialog ${phase} ${locked?'locked':'visible'} ${saved?'rescued':''}">
 ${locked||['reply','check','target','blind','blindReply','peek'].includes(phase)?cue(task.who):''}
 <h2>${task.heading}</h2>
 <div class="body">${saved?card('safe'):locked?card(null):task.body()}</div>
 <p>${saved?game.solo?'Now hide the kitten!':'Now hide the kitten. No peeking!':locked?'Only you can look!':wordy(task.hint)}</p>
 <div class="bar">${actions}</div></div></div>`
 if(!locked&&phase!=='challenge')addCardHelp()
 if(phase==='reply')showResponse()
 if(fresh&&phase==='won'&&!(game.solo&&game.out[0]))confetti(['#ffd23f','#ff5d8f','#3ecf8e','#4aa8ff','#fff'],70)
 if(fresh&&phase==='prize')confetti(['#ffd23f','#fff','#ff9d3f'],30)
 if(fresh&&saved)confetti(['#3ecf8e','#bdf7d4','#ffd23f'],30)
}
function winner(list,k){
 return '<div class="winner'+(list.length>1?' many':'')+'"><svg class="crown" viewBox="0 0 60 42" aria-hidden="true"><path d="M6 37 3 11l14 10L30 4l13 17 14-10-3 26z" fill="#ffcf2e" stroke="#241531" stroke-width="4" stroke-linejoin="round"/></svg>'+list.map(p=>face(p)).join('')+'<div class="fallen">'+card(k)+'</div></div>'+scores(!!game.solo)
}
function hideSecrets(){
 if(game?.solo&&phase!=='menu')return stopTalking()
 resetVoice()
 if(phase==='drawPeek')return task.complete()
 if(phase==='hand')board()
 else if(task?.privateView&&show){show=false;render()}
}
window.addEventListener('blur',hideSecrets)
document.addEventListener('visibilitychange',()=>{if(document.hidden)hideSecrets()})
function animateDeal(){
 if(!motionOK()||!Element.prototype.animate)return
 const pile=app.querySelector('.drawStack .card').getBoundingClientRect()
 for(const [side,zone] of [...app.querySelectorAll('.zone')].entries()){
  const sign=zone.classList.contains('flip')?-1:1
  for(const [i,face] of [...zone.querySelectorAll('.handFan .card')].entries()){
   const end=face.getBoundingClientRect()
   const angle=parseFloat(face.parentElement.style.getPropertyValue('--a'))*Math.PI/180
   const dx=(pile.left+pile.width/2-end.left-end.width/2)*sign
   const dy=(pile.top+pile.height/2-end.top-end.height/2)*sign
   const x=dx*Math.cos(angle)+dy*Math.sin(angle),y=dy*Math.cos(angle)-dx*Math.sin(angle)
   face.animate([{transform:'translate('+x+'px,'+y+'px) rotate('+(-angle)+'rad) scale(1.2)',opacity:0},
    {opacity:1,offset:.18},{transform:'translate(0,0) rotate(0) scale(1)',opacity:1}],
    {delay:(i*2+side)*42,duration:360,fill:'backwards',easing:'cubic-bezier(.2,.78,.32,1)'})
  }
 }
}
// The thumb is the kitten itself, sliding along the pile.
function depthChooser(max){
 const stops=[...new Set([0,Math.round(max/2),max])]
 return `<div class="depth">
  <output id="depthLabel" for="position">Next card!</output>
  <input type="range" min="0" max="${max}" value="0" id="position" aria-label="Secret position" oninput="setDepth(this.value)">
  <div class="row">${stops.map(i=>btn(i===0?'Top':i===max?'Bottom':'Middle','setDepth('+i+')','plain')).join('')}</div>
 </div>`
}
function setDepth(value){
 const slider=app.querySelector('#position'),n=Number(value),max=Number(slider.max)
 slider.value=n
 const text=n===0?'Next card!':n===max?'Very last card':n+(n===1?' card':' cards')+' before it'
 slider.setAttribute('aria-valuetext',text)
 app.querySelector('#depthLabel').textContent=text
}
function requestFan(list){
 return '<input id="want" type="hidden" value="'+list[0]+'"><div class="requestFan '+(list.length>20?'many':'')+'">'+
  list.map((k,i)=>card(k,'pickRequest(this)',i===0)).join('')+'</div>'
}
function pickRequest(face){
 app.querySelector('#want').value=face.dataset.face
 app.querySelector('.requestFan .pick').classList.remove('pick')
 face.classList.add('pick')
}
