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
// Seats run clockwise. A Reverse flips the direction, and players who are out are skipped.
const alive=()=>game.hands.map((_,i)=>i).filter(i=>!game.out[i])
function rivals(p){
 const g=game,n=g.hands.length
 return Array.from({length:n-1},(_,i)=>(p+g.dir*(i+1)+n)%n).filter(q=>!g.out[q])
}
const after=p=>rivals(p)[0]
// One Streaking Kitten hides one Exploding Kitten.
const guarded=p=>game.hands[p].includes('streak')&&!game.hands[p].includes('boom')
// Forget what cats have seen of the pile, except for one who still knows.
function forget(keep=-1){game.mind=game.mind.map((m,i)=>i===keep?m:[])}
function start(){
 warmUp();restock()
 const seats=foes?foes+1:2,solo=foes>0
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
 const hands=Array.from({length:seats},()=>['safe',...deck.splice(0,7)])
 if(mode===0)deck.splice(0,[11,8,4][seats-2])
 deck.push(...Array(seats-1).fill('boom'))
 if(all)deck.push('impl')
 shuffle(deck)
 const each=v=>hands.map(()=>v)
 game={deck,hands,mode,stash,t:solo?0:randomIndex(hands),left:1,attacked:false,last:null,
  fresh:each(-1),log:'First turn',up:false,tower:-1,bark:-1,blind:each(false),take:each(false),marks:hands.map(()=>[]),
  solo,level,out:each(false),dir:1,mind:hands.map(()=>[]),plays:0}
 bannerFor=-1
 board()
 animateDeal();shuffleSound();turnCue(.8)
}
function board(){
 const g=game
 if(g.out[g.t])passTurn()
 seatNames()
 phase='board';if(slotShown)voiceSlot()
 show=false;task=null;viewer=g.solo?0:g.t;selected=[];focusIndex=-1;render();turnBanner();saveRound()
 if(bot(g.t))think(()=>botTurn(g.t),1100)
}
function passTurn(){
 const g=game
 g.left=1;g.attacked=false;g.plays=0;g.t=after(g.t)
}
function finish(all=false){
 game.plays=0;game.challenged=false;game.quiz=null
 if(all||game.out[game.t]||--game.left===0)passTurn()
 turnCue()
 board()
}
// With cats still at the table, one of them going boom is not the end.
function lose(p,k,next){
 const g=game
 g.out[p]=true
 if(!bot(p)||alive().length===1)return win(p,k)
 g.hands[p]=[];g.marks[p]=[];g.fresh[p]=-1;g.blind[p]=g.take[p]=false
 g.take=g.take.map(t=>t===p+1?false:t)
 if(g.tower===p)g.tower=-1
 if(g.bark===p)g.bark=-1
 if(k==='impl')g.up=false
 const left=alive().length-1
 g.log=names[p]+' is out'
 notice('out',names[p]+' is out!',left===1?'Just one cat left!':left+' cats left!',k,next)
}
function win(loser,k){
 if(game.solo){
  const won=!game.out[0],left=alive()
  fx(won?'win':'yours',.15)
  if(won)soloWins++
  try{localStorage.pawsSolo=soloWins;localStorage.removeItem('pawsRound')}catch{}
  return ask('won',0,won?'You win!':left.length>1?'The cats win!':names[left[0]]+' wins!',won?'You outsmarted all the cats!':'Good try! Want another go?',()=>winner(won?[0]:left,k),
   [['Play again',start],['Home',()=>{game=null;menu()}]])
 }
 fx('win',.15)
 let p=1-loser;score[p]++
 try{localStorage.pawsScore=JSON.stringify(score);localStorage.removeItem('pawsRound')}catch{}
 ask('won',p,names[p]+(p?' wins!':' win!'),'Good game, both of you!',()=>winner([p],k),
  [['Play again',start],['Home',()=>{game=null;menu()}]])
}
function takeCard(p,i){
 let g=game
 if(g.fresh[p]===i)g.fresh[p]=-1
 else if(g.fresh[p]>i)g.fresh[p]--
 g.marks[p]=g.marks[p].filter(n=>n!==i).map(n=>n>i?n-1:n)
 return g.hands[p].splice(i,1)[0]
}
function discard(p,i){return game.last=takeCard(p,i)}
function ask(type,p,heading,hint,body,actions,privateView=false,opened=false,who=p){
 // Nobody else can see the screen when a child plays alone, so nothing needs a curtain.
 phase=type;viewer=p;show=opened||!privateView||game.solo&&!heading.startsWith('Defused');task={heading,hint,body,actions,privateView,who}
 selected=[];focusIndex=-1;render()
}
function peek(p,k,next,heading='Your new card'){
 if(bot(p))return next()
 ask('peek',p,heading,tip(k),()=>card(k),[['OK',next]],true)
}
function insert(p,k,heading,next){
 let d=game.deck
 const put=i=>{
  d.splice(i,0,k);forget(p)
  const known=game.mind[p]
  while(known.length<i)known.push(null)
  known.splice(i,0,k)
 }
 if(bot(p)){
  put(botSpot(k))
  if(k==='impl')return notice('notice','Watch out!',names[p]+' put it back face up. Don’t draw it!',k,next)
  return next()
 }
 ask('insert',p,heading,'Pick a secret spot in the pile.',()=>card(k)+depthChooser(d.length),
 [['Put it back',()=>{put(+document.querySelector('#position').value);next()}]],true)
}
function explode(p,k,next,told=false){
 const g=game,h=g.hands[p]
 if(bot(p)&&!told){
  notice('bang','Boom!',names[p]+(k==='impl'?' drew the Imploding Kitten!':g.blind[p]?' has to find a Defuse asleep!':h.includes('safe')?' has a Defuse!':' has no Defuse!'),k,()=>explode(p,k,next,true))
  fx('boom');shake();return
 }
 if(k==='impl')return lose(p,k,next)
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
 if(!h.includes('safe'))return lose(p,k,next)
 fx('saved',.1);discard(p,h.indexOf('safe'));g.blind[p]=false
 g.log=(bot(p)?names[p]+' · ':'')+title(k)+' defused'+(lost?' · '+lost+' lost blind':'')
 let done=more?()=>explode(p,'boom',next):next
 if(k==='bark'&&bot(p))return done()
 if(k==='bark')return ask('saved',p,'Bark defused!',g.log,()=>card('safe'),[['OK',done]])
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
 if(k==='boom'&&!guarded(p))return explode(p,k,next)
 h.push(k)
 if(autoDraw){
  g.fresh[p]=h.length-1
  return next()
 }
 peek(p,k,next,heading)
}
function draw(bottom=false){
 fx('draw')
 let g=game,p=g.t,k=bottom?g.deck.pop():g.deck.shift()
 for(const m of g.mind)if(bottom)m.splice(g.deck.length);else m.shift()
 g.log=bot(p)?names[p]+(bottom?' drew from the bottom':' drew a card'):bottom?'Drew from bottom':'Drew a card'
 if(g.take[p]){
  const taker=g.take[p]-1
  g.take[p]=false;g.blind[p]=false;g.log='Draw redirected'
  return peek(p,k,()=>receive(taker,k,()=>finish(),'Your intercepted card'),'Pass this draw to '+names[taker])
 }
 if(k!=='boom'||guarded(p))g.blind[p]=false
 if(bot(p))return waiting(()=>receive(p,k,()=>finish(),'',true),600)
 revealDraw(p,k,()=>receive(p,k,()=>finish(),'Your draw',true))
}
function transfer(p,i,r=after(p),chosen=false){
 fx('grab',.1)
 let k=takeCard(r,i)
 const pass=()=>checkProtection(r,()=>receive(p,k,board,'Card received'))
 if(bot(p)&&bot(r))game.log=names[p]+' took a card from '+names[r]
 if(bot(p)&&!r&&!chosen)return notice('notice',names[p]+' took a card!',lostOne(),k,pass)
 pass()
}
function steal(p,kind,r=after(p)){
 let g=game,h=g.hands[r]
 if(g.tower===r&&g.stash.length){
  g.log='Tower protected the hand'
  return receive(p,g.stash.pop(),board,'From the Tower')
 }
 if(!h.length){g.log='No cards to take';return board()}
 if(kind==='favor')return choose(r,'Choose a gift','Pick a card to give away.',i=>transfer(p,i,r,true))
 if(kind==='pair')return transfer(p,randomIndex(h),r)
 if(bot(p)){
  const i=h.indexOf('safe')
  if(i>=0)return transfer(p,i,r)
  g.log=names[r]+(r?' has':' have')+' no Defuse';return board()
 }
 let list=ids.filter(k=>!['impl'].includes(k)&&(g.mode===3||!db[k][1].length||db[k][1][0]||g.mode===2&&extras.includes(k)))
 list.sort((a,b)=>title(a).localeCompare(title(b)))
 ask('request',p,'Ask for a card','Tap the one you want.',()=>requestFan(list),
 [['Ask for it',()=>{let k=document.querySelector('#want').value,i=h.indexOf(k);g.log='Asked for '+title(k)
 if(i<0){g.log='No match';if(g.solo)notice('notice','Not this time!',names[r]+' doesn’t have that card.',k,board);else board()}else transfer(p,i,r)}]])
}
function contribute(p,k,queue=[p,...rivals(p)]){
 let g=game
 if(!queue.length){if(k==='garbage')shuffle(g.deck);return board()}
 const [v,...rest]=queue,next=()=>contribute(p,k,rest)
 if(g.out[v]||!g.hands[v].length)return next()
 choose(v,title(k),k==='pot'?'Pick a card for the top.':'Pick a card to mix in.',i=>{
  let x=takeCard(v,i);g.deck.unshift(x);forget()
  let done=()=>checkProtection(v,next)
  if(g.blind[v])peek(v,x,done,'Your contribution')
  else done()
 })
}
function bark(p){
 let g=game,r=after(p),h=g.hands
 g.last='bark'
 if(g.bark!==-1){let target=g.bark===p?r:g.bark;g.bark=-1;return explode(target,'bark',board)}
 for(let q of [p,...rivals(p)])if(h[q].includes('bark')){
  takeCard(q,h[q].indexOf('bark'));return explode(q===p?r:q,'bark',board)
 }
 g.bark=p;g.log='Barking Kitten waiting';board()
}
function attack(target,n){
 let g=game;g.left=n+(g.attacked?g.left:0);g.attacked=true
 if(target!==g.t){g.challenged=false;g.quiz=null}
 g.t=target;g.plays=0;board();turnCue(.12)
}
const lineup=order=>'<div class="lineup">'+order.map((x,i)=>'<div class="next"><em>'+(i+1)+'</em>'+card(x)+'</div>').join('')+'</div>'+tally(order)
const tally=order=>kid(viewer)?'<p class="ahead">'+wordy(ahead(order))+'</p>':''
function look(p,k){
 fx('peek',.1)
 let g=game,d=g.deck,order=d.slice(0,['five','alter5'].includes(k)?5:3)
 const next=after(p)
 if(bot(p)){
  if(!['see','five'].includes(k)){order=botOrder(p,order);d.splice(0,order.length,...order);forget()}
  g.mind[p]=[...order]
  if(k==='share'){
   g.mind[next]=[...order]
   if(!bot(next))return ask('shared',next,'Shared future','These cards come next.',()=>lineup(order),[['Done',board]],true)
  }
  return board()
 }
 let edit=!['see','five'].includes(k),tags=order.map((_,i)=>i)
 const front=i=>{for(const a of [order,tags])a.unshift(a.splice(i,1)[0]);render()}
 const display=()=>'<div class="lineup">'+order.map((x,i)=>'<div class="next" data-key="f'+tags[i]+'"><em>'+(i+1)+'</em>'+card(x,edit?bind(()=>front(i)):'')+'</div>').join('')+'</div>'+tally(order)
 ask('future',p,title(k),edit?'Tap a card to make it first.':'These cards come next.',display,
 [[k==='share'?'Now share':'Done',()=>{
  d.splice(0,order.length,...order)
  if(edit)forget()
  if(k!=='share')return board()
  if(bot(next)){g.mind[next]=[...order];return board()}
  edit=false;ask('shared',next,'Shared future','These cards come next.',display,[['Done',board]],true)
 }]],true)
}
function resolve(p,k,r=after(p)){
 let g=game,d=g.deck,h=g.hands[r]
 // Someone can go boom while the others decide whether to Nope.
 if(g.out[p]||g.out[r]&&questions[k])return board()
 if(g.out[r]){r=after(p);h=g.hands[r]}
 g.log=(bot(p)?names[p]+' · ':'')+(({pair:'Matching pair',trio:'Three of a kind'})[k]||title(k))
 switch(k){
 case 'attack':return attack(r,2)
 case 'personal':return attack(p,3)
 case 'target':if(g.solo)return attack(r,2)
  return ask('target',p,'Who takes 2 turns?','',()=>card(k),[[names[r],()=>attack(r,2)],['Myself',()=>attack(p,2)]])
 case 'rev':if(alive().length>2)g.dir*=-1
  return finish()
 case 'skip':return finish()
 case 'super':return finish(true)
 case 'mix':shuffleSound();shuffle(d);forget();break
 case 'bottom':return draw(true)
 case 'favor':case 'pair':case 'trio':return steal(p,k,r)
 case 'swap':
  for(const m of g.mind){if(m.length)m[0]=null}
  ;[d[0],d[d.length-1]]=[d[d.length-1],d[0]];break
 case 'bomb':{
  const calm=shuffle(d.filter(x=>x!=='boom')),booms=Array(d.length-calm.length).fill('boom')
  d.splice(0,d.length,...booms,...calm);g.mind=g.mind.map(()=>[...booms]);return finish()
 }
 case 'bury':for(const m of g.mind)m.shift()
  return insert(p,d.shift(),'Bury this card',()=>finish())
 case 'see':case 'five':case 'alter':case 'alter5':case 'share':case 'now':return look(p,k)
 case 'mark':{
  let avail=h.map((_,i)=>i).filter(i=>!g.marks[r].includes(i))
  if(avail.length)g.marks[r].push(avail[randomIndex(avail)])
  break
 }
 case 'curse':g.blind[r]=true;break
 case 'pot':case 'garbage':return contribute(p,k)
 case 'take':g.take[r]=p+1;break
 case 'tower':g.tower=p;break
 case 'bark':return bark(p)
 default:throw Error('Unsupported action '+k)
 }
 board()
}
// Everyone else gets a chance to say Nope, one at a time. A Nope starts a new round of asking.
function reply(p,k,target=after(p),queue=rivals(p),blocked=false,by=p){
 let g=game,actor=queue[0]
 if(actor===undefined){
  if(blocked){g.log='Play canceled';return board()}
  return resolve(p,k,target)
 }
 if(g.out[actor])return reply(p,k,target,queue.slice(1),blocked,by)
 let h=g.hands[actor],label=k==='pair'?'Matching pair':k==='trio'?'Three of a kind':title(k)
 let confirm=()=>reply(p,k,target,queue.slice(1),blocked,by)
 let counter=()=>{
  let i=g.blind[actor]?randomIndex(h):h.indexOf('no')
  if(i===-1||!h.length)return
  let x=discard(actor,i)
  if(x==='no'){fx('nope');return reply(p,k,target,rivals(actor),!blocked,actor)}
  if(x==='boom')return explode(actor,'boom',confirm)
  checkProtection(actor,confirm)
 }
 if(bot(actor))return waiting(()=>wantsNope(actor,p,k,target,blocked)?counter():confirm(),350)
 let response=()=>{
  if(g.blind[actor])return ask('blindReply',actor,'Sleepy Spell','Try a mystery card? If it’s not a Nope, it’s gone.',()=>card(null),
   h.length?[['Try blind',counter],['Pass',confirm]]:[['Pass',confirm]])
  ask('check',actor,h.includes('no')?'Say Nope?':'No Nope card',h.includes('no')?'Stop '+label+'.':'You don’t have one.',()=>card(h.includes('no')?'no':null),
   h.includes('no')?[['Nope!',counter],['Pass',confirm]]:[['OK',confirm]],true,true)
 }
 // Alone, a child sees who played, who it lands on, and a Nope button only when it would work.
 if(g.solo)return ask('reply',0,blocked||by!==p?names[by]+' says Nope!':label,blocked?label+' is stopped.':by!==p?label+' is back on!':news(p,k,target),()=>card(g.last),
  [['OK',confirm],...(g.blind[0]&&h.length?[['Nope?',response]]:h.includes('no')?[['Nope!',counter]]:[])],false,false,by)
 ask('reply',actor,blocked?'Nope!':label,blocked?label+' is stopped.':k==='pair'?(actor===p?'You steal a surprise card.':'They steal a surprise card!'):k==='trio'?(actor===p?'You ask for any card.':'They ask for any card!'):tip(k,actor!==p),
 ()=>card(g.last),[['OK',confirm],['Nope?',response]])
}
const canRob=r=>game.hands[r].length>0||game.tower===r&&game.stash.length>0
// With several rivals, some cards need someone to land on.
const questions={favor:'Who gives you a card?',pair:'Who do you steal from?',trio:'Who do you ask?',mark:'Whose card do you want to see?',curse:'Who falls asleep?',take:'Whose next card do you want?',target:'Who takes 2 turns?'}
function targets(p,k){
 const others=rivals(p),some=test=>{const list=others.filter(test);return list.length?list:others}
 if(!questions[k])return [after(p)]
 if(k==='target')return [...others,p]
 return some(k==='curse'?r=>!game.blind[r]:k==='take'?r=>!game.take[r]:k==='mark'?r=>game.hands[r].length>game.marks[r].length:canRob)
}
function legal(p,keys){
 let g=game,others=rivals(p),k=keys[0],n=keys.length
 if(!n)return 'Pick a card.'
 if(p!==g.t&&(n!==1||k!=='now'))return 'Only Alter the Future NOW can be played here.'
 if(n>1){
  let plain=keys.filter(x=>x!=='wild')
  if(!keys.every(x=>x===k)&&!plain.every(x=>x===plain[0]&&/^c[0-4]$/.test(x)))return 'Match titles. Feral Cats only match other cats.'
  if(keys.includes('boom')||keys.includes('streak'))return 'Keep these kittens in your hand.'
 }else if(['no','safe','streak','boom','wild'].includes(k)||/^c[0-4]$/.test(k))return 'Keep this card or use a matching set.'
 if(n===1&&k==='bury'&&g.take[p])return 'You can’t Bury a redirected draw.'
 if(n===1&&k==='take'&&others.every(r=>g.take[r]))return 'Already waiting for a draw.'
 if((n>1||k==='favor')&&k!=='bark'&&!others.some(r=>canRob(r)))return 'No cards to take.'
 return ''
}
function play(p,indices,blind=false,target){
 let g=game,keys=indices.map(i=>g.hands[p][i]),k=keys[0],invalid=legal(p,keys)
 if(invalid&&!blind)return
 const kind=keys.length===3?'trio':keys.length===2?'pair':k
 if(target===undefined&&!invalid){
  const list=g.solo?targets(p,kind):[after(p)]
  if(bot(p))target=list.length>1?botTarget(p,list):list[0]
  else if(list.length===1)target=list[0]
  else return ask('victim',p,questions[kind],'',()=>'<div class="victims">'+list.map(q=>'<button onclick="'+bind(()=>play(p,indices,blind,q))+'">'+face(q)+'<b>'+(q===p?'Me!':names[q])+'</b></button>').join('')+'</div>',
   [['Back',()=>{if(blind)return board();g.fresh[p]=indices[0];openHand(p)}]])
 }
 g.plays++
 fx('place')
 indices.slice().sort((a,b)=>b-a).forEach(i=>discard(p,i))
 if(invalid){
  g.log='Lost blind · '+title(k)
  if(k==='boom')return explode(p,k,board)
  return checkProtection(p,board)
 }
 if(k==='bark')return resolve(p,k)
 reply(p,kind,target)
}
