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
 <div class="controlsBtns">${on?btn('Draw','draw()','drawAction'):'<span class="sleep" aria-hidden="true">z<sup>z</sup>ᶻ</span>'}</div>
 </div>${tags.length?'<div class="tags">'+tags.join(' &nbsp; • &nbsp; ')+'</div>':''}</section>`
}
function inspect(k){
 ask('detail',game.t,title(k),rule(k),()=>card(k),[['Back to table',board]])
}
function table(){
 const g=game,up=g.up&&g.deck[0]==='impl'
 return `<div class="board">${zone(1)}
 <div class="middle">
 <button class="tableMenu soft" aria-label="Menu" onclick="menu()">☰</button>
 <div class="piles${seat(g.t)}">
 <div class="pile">${card(up?'impl':null,up?"inspect('impl')":'')}<label>${up?'Face up':g.deck.length+' left'}</label></div>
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
 viewer=p;phase='hand';show=true;selected=[];focusIndex=Math.max(0,game.fresh[p]);task=null;render()
 const grid=app.querySelector('.grid'),picked=grid.querySelector('.pick')
 if(picked&&picked.offsetTop+picked.offsetHeight>grid.clientHeight)grid.scrollTop=picked.offsetTop-12
 game.fresh[p]=-1
}
function choose(p,heading,hint,onPick){
 if(game.blind[p])return ask('chooseBlind',p,heading,'Sleepy Spell · Choose without looking.',()=>card(null),
 [['Pick at random',()=>onPick(randomIndex(game.hands[p]))]])
 ask('choose',p,heading,hint,null,[],true)
 task.onPick=onPick
}
function focusCard(i){
 let grid=app.querySelector('.grid'),y=grid.scrollTop
 focusIndex=i;render();app.querySelector('.grid').scrollTop=y
}
function hand(){
 let h=game.hands[viewer],i=focusIndex,k=h[i],choice=phase==='choose',active=viewer===game.t
 let heading=choice?task.heading:active?'Your hand':'Waiting hand'
 let hint=choice?task.hint:active?'':'Only NOW cards can be played.'
 if(h.length>8&&!hint)hint='Scroll for more cards.'
 let buttons=''
 if(k){
  if(choice)buttons=action('Choose this card',()=>task.onPick(i),'gold')
  else{
   if(!legal(viewer,[k]))buttons=action(k==='bark'?'Play Barking Kitten':'Play card',()=>play(viewer,[i]),'gold')
   if(active&&k!=='bark'){
    let matches=h.map((_,n)=>n).filter(n=>n!==i&&(h[n]===k||(/^c[0-4]$/.test(k)&&h[n]==='wild'))).sort((a,b)=>(h[a]==='wild')-(h[b]==='wild'))
    for(let count of [2,3]){
     let ix=[i,...matches.slice(0,count-1)]
     if(ix.length===count&&!legal(viewer,ix.map(n=>h[n])))buttons+=action(count===2?'Pair · Steal':'Trio · Ask',()=>play(viewer,ix))
    }
   }
   if(!buttons)buttons='<strong class="passive">'+(active?(k==='no'?'Use when responding':k==='safe'||k==='streak'||k==='boom'?'Works automatically':/^c[0-4]$/.test(k)||k==='wild'?'Find a matching cat':legal(viewer,[k])):'Wait for your turn')+'</strong>'
  }
 }
 return `<section class="hand${seat(viewer)}"><div class="handtop">
 ${cue(viewer,choice?heading:active?'Your turn':'Waiting')}
 ${active&&!choice?btn('Draw','draw()','drawAction'):''}
 <p>${hint}</p>${btn('Hide',choice?'show=false;render()':'board()','berry')}</div>
 <div class="handbody"><div class="grid">${h.map((x,n)=>card(x,'focusCard('+n+')',i===n,n!==i&&active&&!choice&&k!=='bark'&&!legal(viewer,[k,x]))).join('')||'<p>No cards left. Hide your hand and draw.</p>'}</div>
 <aside>${k?card(k)+'<p>'+rule(k)+'</p><div class="row">'+buttons+'</div>':''}</aside></div></section>`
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
function animateDraw(p){
 const pile=app.querySelector('.pile .card'),fan=app.querySelectorAll('.handFan')[1-p]
 if(!pile||!fan||!motionOK()||!Element.prototype.animate)return
 const from=pile.getBoundingClientRect(),to=fan.getBoundingClientRect()
 const fly=document.createElement('div')
 fly.className='flying'
 fly.innerHTML=card(null)
 fly.style.cssText='left:'+from.left+'px;top:'+from.top+'px;--width:'+from.width+'px'
 app.append(fly)
 const x=to.left+to.width/2-from.left-from.width/2,y=to.top+to.height/2-from.top-from.height/2
 const anim=fly.animate([{transform:'scale(1)'},{transform:'translate('+x+'px,'+y+'px) rotate('+(p?-16:16)+'deg) scale(.55)',opacity:0}],{duration:530,easing:'ease-in-out'})
 anim.onfinish=()=>fly.remove()
}

function render(){
 cancelAnimationFrame(responseFrame)
 closeHelp()
 callbacks=[];app.scrollTop=0
 if(phase==='board'){app.innerHTML=table();return}
 if(phase==='hand'||(phase==='choose'&&show)){app.innerHTML=hand();addCardHelp();return}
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
 const pile=app.querySelector('.pile .card').getBoundingClientRect()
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
