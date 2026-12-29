let callbacks=[]
function bind(fn){callbacks.push(fn);return 'callbacks['+(callbacks.length-1)+']()'}
const action=(caption,fn,cl='')=>btn(caption,bind(fn),cl)
const seat=p=>p?' flip':''
const artKeys=Object.keys(db).filter(k=>k!=='cats')
function art(k){
 let i=artKeys.indexOf(k)
 return '<span class="art" style="background-position:'+((i%6)*20)+'% '+(Math.floor(i/6)*20)+'%"></span>'
}
function card(k,click='',picked=false,match=false){
 let tag=click?'button':'div',idx=artKeys.indexOf(k),color=tint[k]||colors[(idx+1)%5]
 return `<${tag} class="card ${k?'':'back'} ${picked?'pick':match?'match':''}" style="--c:${color}" ${k?'data-face="'+k+'"':''} aria-label="${k?title(k):'Hidden card'}" ${click?'onclick="'+click+'"':''}>${k?'<b>'+title(k)+'</b>'+art(k):paw}</${tag}>`
}
function menu(){
 closeHelp()
 phase='menu';show=false;app.scrollTop=0
 app.innerHTML=`<div class="menu">
 <button id="effects" aria-pressed="${soundOn}" onclick="toggleEffects(this)">${soundLabel()}</button>
 <button id="audioSetup" onclick="setupAudio()">${icon('phones')} ${voice?'Audio on':'Eli’s audio'}</button>
 <div class="logo"><small>Two players &nbsp; ✦ &nbsp; One iPad</small><h1>Pocket Paws</h1></div>
 <div class="fan">${card('streak')+card('boom')+card('tower')}</div>
 <div class="options">
 <div class="row opts">${modes.map((m,i)=>btn(m,'mode='+i+';menu()',mode===i?'chosen':'')).join('')}</div>
 <p>${['24 in the pile · A shorter first game','35 in the pile · The original deck','35 in the pile · 12 expansion cards','83 in the pile · All three expansions'][mode]}</p>
 <div class="row">${btn(game?'Resume':'Deal cards',game?'board()':'start()','big gold')}${btn('Rules & counts','guide()','soft')}</div>
 ${game?btn('Redeal '+modes[mode],'if(confirm(&quot;End this round?&quot;))start()','soft'):''}
 </div>${scores()}<span id="offline">${offline}</span></div>`
}
function badge(p){
 return '<span class="avatar">'+art(p?'c2':'c1')+'</span>'
}
function cue(p,text){
 return '<div class="who" role="status">'+badge(p)+'<span>'+names[p]+' · '+text+'</span></div>'
}
function zone(p){
 const g=game,h=g.hands[p],on=g.t===p,n=Math.min(h.length,9)
 const tags=[g.take[p]?'Draw goes to rival':'',g.blind[p]?'Sleepy Spell':'',g.bark===p?'Barking Kitten':'',g.tower===p?'Tower · '+g.stash.length:'',...g.marks[p].map(i=>'★ '+title(h[i]))].filter(Boolean)
 const stack=Array.from({length:n},(_,i)=>'<span style="--a:'+((i-(n-1)/2)*5)+'deg">'+card(null)+'</span>').join('')
 const label=g.blind[p]?'Play blind':'My cards'
 const turns=g.left>1?'<div class="turns" aria-label="'+g.left+' turns">'+paw.repeat(Math.min(5,g.left))+(g.left>5?' ×'+g.left:'')+'</div>':''
 const profile='<div class="profile">'+badge(p)+'<div class="identity"><small>'+names[p]+'</small><strong>'+(on?'Your turn':'Waiting')+'</strong>'+(on?turns:'')+'</div></div>'
 const fan='<button class="handFan" aria-label="'+names[p]+' · '+label+'" onclick="openHand('+p+')">'+stack+'<em>'+icon('see')+' '+(on?label+' · ':'')+h.length+'</em></button>'
 return `<section class="zone${seat(p)} ${on?'active':'waiting'}" aria-label="${names[p]} ${on?'to play':'waiting'}">
 <div class="controls">${profile}${fan}
 <div class="controlsBtns">${on?'<span class="litPaw">'+paw+'</span>':'<span class="sleep" aria-hidden="true">z<sup>z</sup>ᶻ</span>'}</div>
 </div>${tags.length?'<div class="tags">'+tags.join(' &nbsp; • &nbsp; ')+'</div>':''}</section>`
}
function inspect(k){
 ask('detail',game.t,title(k),rule(k),()=>card(k),[['Back to table',board]])
}
function table(){
 const g=game
 return `<div class="board">${zone(1)}
 <div class="middle">
 <button class="tableMenu soft" aria-label="Menu" onclick="menu()">☰</button>
 <div class="piles${seat(g.t)}">
 ${deckButton()}
 <div class="pile">${g.last?card(g.last,'inspect(game.last)'):'<div class="empty">'+paw+'</div>'}<label>${g.last?'Played':'Discard'}</label></div>
 </div>
 <div class="event${seat(g.t)}"><small>${modes[g.mode]}</small><strong>${g.log}</strong></div>
 </div>${zone(0)}</div>`
}

function openHand(p){
 if(game.blind[p]){
  let actions=[['Back',board]]
  if(game.t===p&&game.hands[p].length)actions.unshift(['Play blind',()=>play(p,[randomIndex(game.hands[p])],true)])
  return ask('blind',p,'Sleepy Spell','Your hand is hidden. Draw safely to wake up. A blind play uses a random card and loses it if it can’t be played.',()=>card('curse'),actions)
 }
 viewer=p;phase='hand';show=true;selected=[];task=null
 focusIndex=game.fresh[p]
 if(focusIndex<0)focusIndex=Math.max(0,game.hands[p].findIndex((_,i)=>optionsFor(i).length))
 render()
 game.fresh[p]=-1
}
function choose(p,heading,hint,onPick){
 if(game.blind[p])return ask('chooseBlind',p,heading,'Sleepy Spell · Choose without looking.',()=>card(null),
 [['Pick at random',()=>onPick(randomIndex(game.hands[p]))]])
 ask('choose',p,heading,hint,null,[],true)
 task.onPick=onPick
}
function focusCard(i,center=false){
 const belt=app.querySelector('.spread'),x=belt.scrollLeft
 focusIndex=i;render()
 const next=app.querySelector('.spread')
 next.scrollLeft=x
 const c=next.querySelector('.pick')
 if(center&&c)next.scrollLeft=c.parentElement.offsetLeft+(c.offsetWidth-next.clientWidth)/2
}
function optionsFor(i){
 const p=viewer,h=game.hands[p],k=h[i],out=[]
 if(!k)return out
 if(phase==='choose')return [{label:'Choose this card',run:()=>task.onPick(i)}]
 if(!legal(p,[k]))out.push({label:'Play card',run:()=>play(p,[i])})
 if(game.t!==p||k==='bark')return out
 const matches=h.map((_,n)=>n).filter(n=>n!==i&&!legal(p,[k,h[n]]))
  .sort((a,b)=>(h[a]==='wild')-(h[b]==='wild'))
 for(const count of [2,3]){
  const ix=[i,...matches.slice(0,count-1)]
  if(ix.length===count&&!legal(p,ix.map(n=>h[n])))
   out.push({label:count===2?'Pair · Steal':'Trio · Ask',run:()=>play(p,ix)})
 }
 return out
}
function deckButton(enabled=true){
 const up=game.up&&game.deck[0]==='impl'
 const face=card(up?'impl':null)
 const label=(up?'Face up':'Draw')+' · '+game.deck.length
 if(!enabled)return '<div class="drawStack inactive">'+face+'<span>'+game.deck.length+'</span></div>'
 return '<button class="drawStack" aria-label="'+(up?'Draw face-up Imploding Kitten':'Draw')+'" onclick="draw()">'+face+'<span>'+icon('draw')+label+'</span></button>'
}
function hand(){
 const g=game,h=g.hands[viewer],i=focusIndex,k=h[i],choice=phase==='choose',active=viewer===g.t
 const options=optionsFor(i),primary=options[0],other=1-viewer
 const text=choice?task.heading:active?'Your turn':'Waiting'
 const sub=choice?task.hint:!active?'Only NOW cards can be played.':k?rule(k):'Draw to finish your turn.'
 const stop=choice?'show=false;render()':'board()'
 const count=h.length
 const faces=h.map((x,n)=>{
  const pos=Math.max(-1,Math.min(1,(n-(count-1)/2)/Math.max(3,(count-1)/2)))
  const match=n!==i&&active&&!choice&&k!=='bark'&&!legal(viewer,[k,x])
  return '<div class="slot" style="--angle:'+pos*7+'deg;--fall:'+pos*pos*2.1+'vh">'+card(x,'focusCard('+n+',true)',i===n,match)+'</div>'
 }).join('')
 return `<section class="tableHand${seat(viewer)}">
  <div class="farSeat">${badge(other)}<div class="backs">${Array.from({length:Math.min(8,g.hands[other].length)},()=>card(null)).join('')}</div><strong>${g.hands[other].length}</strong></div>
  <div class="playSurface">
   ${deckButton(active&&!choice)}
   <div class="landing">
    <button class="drop" ${primary?'onclick="'+bind(primary.run)+'"':'disabled'} aria-label="${primary?.label||'Discard'}">
     ${g.last&&!choice?card(g.last):'<div class="empty">'+paw+'</div>'}
     <span>${primary?icon('play')+primary.label:'Discard'}</span>
    </button>
    ${options.length>1?'<div class="combos">'+options.slice(1).map(o=>action(o.label,o.run,'soft')).join('')+'</div>':''}
   </div>
   <aside class="inspector">${k?card(k):''}<div class="explain"><p>${sub}</p></div></aside>
  </div>
  <div class="felt ${active||choice?'':'offturn'}">
   <div class="rim">${cue(viewer,text)}<span class="handCount">${count} cards</span>${btn('Hide',stop,'berry')}</div>
   <div class="spread">${faces}</div>
  </div>
 </section>`
}
// The hand is mirrored by CSS. Pointer deltas stay in screen space for the ghost.
let drag=null
function cancelDrag(){
 if(!drag)return
 drag.copy?.remove()
 if(drag.label)drag.label.innerHTML=drag.original
 drag.source.classList.remove('lifting')
 drag.surface.classList.remove('accepting','over')
 drag=null
}
function wireFan(){
 const belt=app.querySelector('.spread'),surface=app.querySelector('.playSurface')
 const cells=[...belt.querySelectorAll('.card')]
 const pick=cells[focusIndex]
 if(pick)belt.scrollLeft=pick.parentElement.offsetLeft+(pick.offsetWidth-belt.clientWidth)/2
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
  const d=drag,dy=(e.clientY-d.y)*(viewer?1:-1)
  if(!d.copy){
   if(Math.abs(e.clientX-d.x)>12&&Math.abs(e.clientX-d.x)>dy){suppress=true;cancelDrag();return}
   if(dy<12)return
   suppress=true
   if(!d.option){cancelDrag();focusCard(d.index,true);return}
   belt.setPointerCapture(e.pointerId)
   const face=d.source.cloneNode(true)
   face.removeAttribute('onclick');face.setAttribute('aria-hidden','true')
   face.className='card carried'+seat(viewer)
   d.source.classList.add('lifting')
   d.label=surface.querySelector('.drop>span')
   d.original=d.label.innerHTML
   d.label.innerHTML=icon('play')+d.option.label
   d.copy=face;app.append(face);surface.classList.add('accepting')
  }
  d.copy.style.left=e.clientX+'px';d.copy.style.top=e.clientY+'px'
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

// Give both hands the same response window, regardless of who holds a Nope.
// Pause while the app is in the background or a child is using card help.
let responseFrame=0
function showResponse(){
 const current=task,bar=app.querySelector('.timeLeft')
 let last=performance.now(),remaining=4500
 function tick(now){
  if(task!==current||phase!=='reply')return
  if(!document.hidden&&!helper&&!playing){
   remaining-=Math.min(125,now-last)
   bar.style.transform='scaleX('+Math.max(0,remaining/4500)+')'
   if(remaining<=0)return current.actions[0][1]()
  }
  last=now
  responseFrame=requestAnimationFrame(tick)
 }
 responseFrame=requestAnimationFrame(tick)
}
function dialogActions(locked,reveal){
 if(locked)return action('Reveal',reveal,'gold')
 if(phase==='reply'){
  return action('<span aria-hidden="true">✋</span> Check Nope',task.actions[1][1],'berry interrupt')+
    '<div class="track"><div class="timeLeft"></div></div>'
 }
 let buttons=task.actions.map(([name,fn],i)=>action(name,fn,i?'':'gold')).join('')
 if(task.privateView&&!['peek','check'].includes(phase))buttons+=btn('Hide','show=false;render()','soft')
 return buttons
}
function promptLabel(locked){
 if(locked)return 'Peek here'
 return ({won:'Winner',reply:'Optional stop',saved:'Safe!',target:'Choose',request:'Choose',insert:'Hide the card',give:'Choose',check:'Your choice',future:'Your peek',shared:'Your peek',peek:'Your card'})[phase]||'Your move'
}
// The drawer keeps the turn until the picture is safely face down.
function revealDraw(p,k,next){
 phase='drawPeek';viewer=p;show=true
 let held=false,returning=false,remaining=3500,last=performance.now(),started=last
 const current=task={k,complete(){
  if(task!==current)return
  cancelAnimationFrame(responseFrame)
  closeHelp()
  task=null;show=false
  next()
 }}
 render()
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
 function tick(now){
  if(task!==current||returning)return
  if(!held&&!helper&&!playing&&!document.hidden){
   remaining-=Math.min(125,now-last)
   bar.style.transform='scaleX('+Math.max(0,remaining/3500)+')'
   if(remaining<=0)return tuck()
  }
  last=now
  responseFrame=requestAnimationFrame(tick)
 }
 responseFrame=requestAnimationFrame(tick)
}
function drawView(){
 // Keep the board visible but prevent taps from drawing a second card.
 const boardMarkup=table().replace('class="board"','class="board" inert')
 app.innerHTML=boardMarkup+`<div class="drawView${seat(viewer)}">
  <div class="who">${badge(viewer)}${viewer?'Eli’s card':'Your card'}</div>
  <div class="peekFace">${card(task.k,'void 0')}</div>
  <div class="track"><div class="timeLeft"></div></div>
 </div>`
 addCardHelp()
 const face=app.querySelector('.peekFace .card')
 face.setAttribute('aria-label','Hide '+title(task.k))
 face.parentElement.insertAdjacentHTML('beforeend','<div class="tucked">'+card(null)+'</div>')
}
function render(){
 cancelDrag()
 cancelAnimationFrame(responseFrame)
 closeHelp()
 callbacks=[];app.scrollTop=0
 if(phase==='board'){app.innerHTML=table();return}
 if(phase==='drawPeek')return drawView()
 if(phase==='hand'||(phase==='choose'&&show)){app.innerHTML=hand();addCardHelp();wireFan();return}
 const locked=task.privateView&&!show
 const reveal=()=>{show=true;focusIndex=0;render()}
 const actions=dialogActions(locked,reveal)
 app.innerHTML=`<div class="screen${seat(viewer)} ${phase==='reply'?'responding':''}"><div class="dialog ${phase} ${locked?'locked':'visible'}">
 ${cue(viewer,promptLabel(locked))}
 <h2>${locked?'Ready to peek?':task.heading}</h2>
 <div class="body">${locked?card(null):task.body()}</div>
 <p>${locked?'Ask the other player to look away.':task.hint}</p>
 <div class="row">${actions}</div></div></div>`
 if(!locked)addCardHelp()
 if(phase==='reply')showResponse()
 if(phase==='won')celebrate()
}
function hideSecrets(){
 resetVoice()
 if(phase==='drawPeek')return task.complete()
 if(phase==='hand')board()
 else if(task?.privateView&&show){show=false;render()}
}
window.addEventListener('blur',hideSecrets)
document.addEventListener('visibilitychange',()=>{if(document.hidden)hideSecrets()})
function motionOK(){
 return !matchMedia('(prefers-reduced-motion: reduce)').matches
}
function animateDeal(){
 if(!motionOK()||!Element.prototype.animate)return
 const pile=app.querySelector('.drawStack .card').getBoundingClientRect()
 for(const [side,zone] of [...app.querySelectorAll('.zone')].entries()){
  const sign=side?1:-1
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
function celebrate(){
 if(!motionOK())return
 const layer=document.createElement('div')
 layer.className='confetti'
 for(let i=0;i<42;i++){
  const s=document.createElement('i')
  s.style.cssText='left:'+Math.random()*100+'%;background:'+colors[i%5]+';animation-delay:'+Math.random()*.7+'s;--drift:'+(Math.random()*24-12)+'vw'
  layer.append(s)
 }
 app.querySelector('.screen').append(layer)
}

function depthChooser(max){
 const stops=[...new Set([0,Math.round(max/2),max])]
 return `<div class="depth">
  <output id="depthLabel" for="position">Top · 1 / ${max+1}</output>
  <input type="range" min="0" max="${max}" value="0" id="position" aria-label="Secret position" oninput="setDepth(this.value)">
  <div class="row">${stops.map(i=>btn(i===0?'Top':i===max?'Bottom':'Middle','setDepth('+i+')','soft')).join('')}</div>
 </div>`
}
function setDepth(value){
 const slider=app.querySelector('#position'),n=Number(value),max=Number(slider.max)
 slider.value=n
 const text=(n===0?'Top':n===max?'Bottom':'Card')+' · '+(n+1)+' / '+(max+1)
 slider.setAttribute('aria-valuetext',text)
 app.querySelector('#depthLabel').textContent=text
}
function requestFan(list){
 return '<input id="want" type="hidden" value="'+list[0]+'"><div class="requestFan">'+
  list.map((k,i)=>card(k,'pickRequest(this)',i===0)).join('')+'</div>'
}
function pickRequest(face){
 app.querySelector('#want').value=face.dataset.face
 app.querySelector('.requestFan .pick').classList.remove('pick')
 face.classList.add('pick')
}
