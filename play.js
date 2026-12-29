// The table is always public. All private interactions start behind a curtain.
let phase='',viewer=0,show=false,selected=[],focusIndex=-1,task=null
const extras=['wild','wild','rev','super','target','bottom','five','alter','swap','bomb','share','bury']
const ids=Object.keys(db).filter(k=>k!=='cats')
const title=k=>db[k][0], rule=k=>db[k][2]
const randomIndex=a=>Math.floor(Math.random()*a.length)
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function start(){
 let deck=[],stash=[],all=mode===3
 for(let k of ids){
  if(k==='boom'||k==='impl'||k==='tower')continue
  let c=db[k][1],count=k==='safe'?2:!c.length?4:c.slice(0,all?4:1).reduce((a,b)=>a+b)
  deck.push(...Array(count).fill(k))
 }
 if(mode===2){
  let plain=shuffle(deck.filter(k=>k!=='safe'))
  deck=[...plain.slice(12),...extras,'safe','safe']
 }
 if(all){
  // Keep at least one of every effect in play, and both Barking Kittens.
  shuffle(deck)
  for(let i=deck.length-1;i>=0&&stash.length<6;i--){
   if(deck[i]!=='bark'&&deck.indexOf(deck[i])<i)stash.push(deck.splice(i,1)[0])
  }
  deck.push('tower')
 }
 shuffle(deck)
 const hands=[0,1].map(()=>['safe',...deck.splice(0,7)])
 if(mode===0)deck.splice(0,11)
 deck.push('boom')
 if(all)deck.push('impl')
 shuffle(deck)
 game={deck,hands,mode,stash,t:randomIndex(hands),left:1,attacked:false,last:null,
  fresh:[-1,-1],log:'First turn',up:false,tower:-1,bark:-1,blind:[false,false],take:[false,false],marks:[[],[]]}
 board()
 animateDeal()
}
function board(){
 phase='board';show=false;task=null;viewer=game.t;selected=[];focusIndex=-1;render()
}
function finish(all=false){
 if(all||--game.left===0){game.left=1;game.attacked=false;game.t=1-game.t}
 board()
}
function win(loser,k){
 let p=1-loser;score[p]++
 try{localStorage.pawsScore=JSON.stringify(score)}catch{}
 ask('won',p,names[p]+(p?' wins!':' win!'),title(k)+' ended the round.',()=>card(k)+scores(),
  [['Rematch',start],['Menu',()=>{game=null;menu()}]])
}
function takeCard(p,i){
 let g=game
 if(g.fresh[p]===i)g.fresh[p]=-1
 else if(g.fresh[p]>i)g.fresh[p]--
 g.marks[p]=g.marks[p].filter(n=>n!==i).map(n=>n>i?n-1:n)
 return g.hands[p].splice(i,1)[0]
}
function discard(p,i){return game.last=takeCard(p,i)}
function ask(type,p,heading,hint,body,actions,privateView=false,opened=false){
 phase=type;viewer=p;show=opened||!privateView;task={heading,hint,body,actions,privateView}
 selected=[];focusIndex=-1;render()
}
function peek(p,k,next,heading='Your new card'){
 ask('peek',p,heading,rule(k),()=>card(k),[['Continue',next]],true)
}
function insert(p,k,heading,next){
 let d=game.deck
 ask('insert',p,heading,'Pick a secret position. The top is drawn first.',()=>card(k)+
 '<select id="position" aria-label="Secret position">'+Array.from({length:d.length+1},(_,i)=>
 '<option value="'+i+'">'+(i===0?'Top':i===d.length?'Bottom':'Position '+(i+1))+'</option>').join('')+'</select>',
 [['Put it back',()=>{d.splice(+document.querySelector('#position').value,0,k);next()}]],true)
}
function explode(p,k,next){
 const g=game,h=g.hands[p]
 if(k==='impl')return win(p,k)
 // Random blind discards stop at the first Defuse. If protection is lost,
 // a second explosion must be resolved before returning to the table.
 let more=false,lost=0
 while(g.blind[p]&&h.length){
  let i=randomIndex(h)
  if(h[i]==='safe')break
  let x=discard(p,i);lost++
  if(x==='boom')more=true
  if(x==='streak'&&h.includes('boom')){takeCard(p,h.indexOf('boom'));more=true}
 }
 if(!h.includes('safe'))return win(p,k)
 discard(p,h.indexOf('safe'));g.blind[p]=false
 g.log=title(k)+' defused'+(lost?' · '+lost+' lost blind':'')
 let done=more?()=>explode(p,'boom',next):next
 if(k==='bark')return ask('saved',p,'Bark defused!',g.log,()=>card('safe'),[['Continue',done]])
 insert(p,'boom',lost?'Defused after losing '+lost+' cards':'Defused!',done)
}
function checkProtection(p,next){
 let h=game.hands[p]
 if(h.includes('boom')&&!h.includes('streak')){
  takeCard(p,h.indexOf('boom'));return explode(p,'boom',next)
 }
 next()
}
function receive(p,k,next,heading,autoDraw=false){
 let g=game,h=g.hands[p]
 if(k==='impl'){
  if(g.up)return explode(p,k,next)
  g.up=true;g.log='Imploding Kitten flipped'
  return insert(p,k,'Put it back face up',next)
 }
 if(k==='boom'&&!h.includes('streak'))return explode(p,k,next)
 h.push(k)
 if(autoDraw){
  g.fresh[p]=h.length-1
  next()
  return animateDraw(p)
 }
 peek(p,k,next,heading)
}
function draw(bottom=false){
 let g=game,p=g.t,k=bottom?g.deck.pop():g.deck.shift()
 g.log=bottom?'Drew from bottom':'Drew a card'
 if(g.take[p]){
  g.take[p]=false;g.blind[p]=false;g.log='Draw redirected'
  return peek(p,k,()=>receive(1-p,k,()=>finish(),'Your intercepted card'),'Pass this draw to '+names[1-p])
 }
 if(k!=='boom'||g.hands[p].includes('streak'))g.blind[p]=false
 receive(p,k,()=>finish(),'Your draw',true)
}
function transfer(p,i){
 let k=takeCard(1-p,i)
 checkProtection(1-p,()=>receive(p,k,board,'Card received'))
}
function steal(p,kind){
 let g=game,r=1-p,h=g.hands[r]
 if(g.tower===r&&g.stash.length){
  g.log='Tower protected the hand'
  return receive(p,g.stash.pop(),board,'From the Tower')
 }
 if(!h.length){g.log='No cards to take';return board()}
 if(kind==='favor')return choose(r,'Choose a gift','Give one card to '+names[p]+'.',i=>transfer(p,i))
 if(kind==='pair')return transfer(p,randomIndex(h))
 let list=ids.filter(k=>!['impl'].includes(k)&&(g.mode===3||!db[k][1].length||db[k][1][0]||g.mode===2&&extras.includes(k)))
 list.sort((a,b)=>title(a).localeCompare(title(b)))
 ask('request',p,'Ask for a card','You only get it if your rival has it.',()=>'<select id="want">'+list.map(k=>'<option value="'+k+'">'+title(k)+'</option>').join('')+'</select>',
 [['Ask',()=>{let k=document.querySelector('#want').value,i=h.indexOf(k);g.log='Asked for '+title(k)
 if(i<0){g.log='No match';board()}else transfer(p,i)}]])
}
function contribute(p,k,step=0){
 let g=game,v=step?1-p:p
 if(step===2){if(k==='garbage')shuffle(g.deck);return board()}
 const next=()=>contribute(p,k,step+1)
 if(!g.hands[v].length)return next()
 choose(v,title(k),k==='pot'?'Put one card on top.':'Choose a card to shuffle in.',i=>{
  let x=takeCard(v,i);g.deck.unshift(x)
  let done=()=>checkProtection(v,next)
  if(g.blind[v])peek(v,x,done,'Your contribution')
  else done()
 })
}
function bark(p){
 let g=game,r=1-p,h=g.hands
 g.last='bark'
 if(g.bark!==-1){let target=g.bark===p?r:g.bark;g.bark=-1;return explode(target,'bark',board)}
 for(let q of [p,r])if(h[q].includes('bark')){
  takeCard(q,h[q].indexOf('bark'));return explode(r,'bark',board)
 }
 g.bark=p;g.log='Barking Kitten waiting';board()
}
function attack(target,n){
 let g=game;g.left=n+(g.attacked?g.left:0);g.attacked=true;g.t=target;board()
}
function look(p,k){
 let d=game.deck,order=d.slice(0,['five','alter5'].includes(k)?5:3)
 let edit=!['see','five'].includes(k)
 const display=()=>'<div class="lineup">'+order.map((x,i)=>card(x,edit?bind(()=>{order.unshift(order.splice(i,1)[0]);render()}):'')).join('')+'</div>'
 ask('future',p,title(k),'Top card on the left.'+(edit?' Tap a card to move it to the front.':''),display,
 [[k==='share'?'Pass to rival':'Done',()=>{
  d.splice(0,order.length,...order)
  if(k!=='share')return board()
  edit=false;ask('shared',1-p,'Shared future','Top card on the left.',display,[['Done',board]],true)
 }]],true)
}
function resolve(p,k){
 let g=game,d=g.deck,r=1-p,h=g.hands[r]
 g.log=({pair:'Matching pair',trio:'Three of a kind'})[k]||title(k)
 switch(k){
 case 'attack':return attack(r,2)
 case 'personal':return attack(p,3)
 case 'target':return ask('target',p,'Who takes the turns?','Choose a player for this attack.',()=>card(k),[[names[r],()=>attack(r,2)],['Myself',()=>attack(p,2)]])
 case 'rev':case 'skip':return finish()
 case 'super':return finish(true)
 case 'mix':shuffle(d);break
 case 'bottom':return draw(true)
 case 'favor':case 'pair':case 'trio':return steal(p,k)
 case 'swap':[d[0],d[d.length-1]]=[d[d.length-1],d[0]];break
 case 'bomb':{
  let i=d.indexOf('boom');if(i!==-1)d.splice(i,1)
  shuffle(d);if(i!==-1)d.unshift('boom');return finish()
 }
 case 'bury':return insert(p,d.shift(),'Bury this card',()=>finish())
 case 'see':case 'five':case 'alter':case 'alter5':case 'share':case 'now':return look(p,k)
 case 'mark':{
  let avail=h.map((_,i)=>i).filter(i=>!g.marks[r].includes(i))
  if(avail.length)g.marks[r].push(avail[randomIndex(avail)])
  break
 }
 case 'curse':g.blind[r]=true;break
 case 'pot':case 'garbage':return contribute(p,k)
 case 'take':g.take[r]=true;break
 case 'tower':g.tower=p;break
 case 'bark':return bark(p)
 default:throw Error('Unsupported action '+k)
 }
 board()
}
function reply(p,k,actor=1-p,blocked=false){
 let g=game,h=g.hands[actor],label=k==='pair'?'Matching pair':k==='trio'?'Three of a kind':title(k)
 let confirm=()=>{if(blocked){g.log='Play canceled';board()}else resolve(p,k)}
 let counter=()=>{
  let i=g.blind[actor]?randomIndex(h):h.indexOf('no')
  if(i===-1||!h.length)return
  let x=discard(actor,i)
  if(x==='no')return reply(p,k,1-actor,!blocked)
  if(x==='boom')return explode(actor,'boom',confirm)
  checkProtection(actor,confirm)
 }
 let response=()=>{
  if(g.blind[actor])return ask('blindReply',actor,'Sleepy Spell','Try one random card. Anything except Nope is lost.',()=>card(null),
   h.length?[['Try blind',counter],['Pass',confirm]]:[['Pass',confirm]])
  ask('check',actor,h.includes('no')?'Play a Nope?':'No Nope in hand',label,()=>card(h.includes('no')?'no':null),
   h.includes('no')?[['Nope!',counter],['Pass',confirm]]:[['Continue',confirm]],true,true)
 }
 ask('reply',actor,blocked?'Blocked by Nope':label,blocked?'Another Nope restores '+label+'.':k==='pair'?'Steal one random card.':k==='trio'?'Ask for a specific card.':rule(k),
 ()=>card(g.last),[[blocked?'Let it stop':'Allow',confirm],['Check Nope',response]])
}
function legal(p,keys){
 let g=game,r=1-p,k=keys[0],n=keys.length
 if(!n)return 'Pick a card.'
 if(p!==g.t&&(n!==1||k!=='now'))return 'Only Alter the Future NOW can be played here.'
 if(n>1){
  let plain=keys.filter(x=>x!=='wild')
  if(!keys.every(x=>x===k)&&!plain.every(x=>x===plain[0]&&/^c[0-4]$/.test(x)))return 'Match titles. Feral Cats only match other cats.'
  if(keys.includes('boom')||keys.includes('streak'))return 'Keep these kittens in your hand.'
 }else if(['no','safe','streak','boom','wild'].includes(k)||/^c[0-4]$/.test(k))return 'Keep this card or use a matching set.'
 if(n===1&&k==='bury'&&g.take[p])return 'You can’t Bury a redirected draw.'
 if(n===1&&k==='take'&&g.take[r])return 'Already waiting for a draw.'
 if((n>1||k==='favor')&&k!=='bark'&&!g.hands[r].length&&!(g.tower===r&&g.stash.length))return 'No cards to take.'
 return ''
}
function play(p,indices,blind=false){
 let g=game,keys=indices.map(i=>g.hands[p][i]),k=keys[0],invalid=legal(p,keys)
 if(invalid&&!blind)return
 indices.slice().sort((a,b)=>b-a).forEach(i=>discard(p,i))
 if(invalid){
  g.log='Lost blind · '+title(k)
  if(k==='boom')return explode(p,k,board)
  return checkProtection(p,board)
 }
 if(k==='bark')return resolve(p,k)
 reply(p,keys.length===3?'trio':keys.length===2?'pair':k)
}
