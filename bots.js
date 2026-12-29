// Cats that play when a child is alone. They follow the same rules as everyone
// and only use what a player in their seat could know: their own hand, the public
// table, and cards they have peeked at. The level changes skill, never the rules.
const levels=['Easy','Medium','Hard']
const cast=['You','Toast','Mint','Cloud']
let pace=1,thinking=0
const bot=p=>!!game?.solo&&p>0
// The player who gets extra help and is never timed.
const kid=p=>game?.solo?p===0:p===1
// Wait a moment so the child can follow. Help, speech, the background and an open
// hand all pause it, and leaving the table cancels it.
function think(fn,ms){
 const id=++thinking,g=game,at=phase
 let left=ms*pace,last=performance.now()
 function tick(){
  if(id!==thinking||game!==g||phase!==at)return
  const now=performance.now()
  if(!document.hidden&&!helper&&!playing)left-=Math.min(125,now-last)
  last=now
  if(left<=0)return fn()
  setTimeout(tick,Math.min(50,left))
 }
 setTimeout(tick,0)
}
function waiting(fn,ms){
 phase='wait';viewer=0;show=false;task=null;render();think(fn,ms)
}
const notice=(type,heading,hint,k,next)=>ask(type,0,heading,hint,()=>card(k),[['OK',next]])

function chance(...odds){return Math.random()<odds[game.level]}
// What a cat would miss least comes first.
const worth=k=>k==='boom'?99:k==='safe'?50:k==='streak'?40:k==='no'?30:/^c\d$/.test(k)?1:['mark','pot','garbage','personal','swap'].includes(k)?3:['skip','attack','super','rev','target'].includes(k)?12:6
function spare(p){
 const h=game.hands[p],any=h.map((_,i)=>i).filter(i=>h[i]!=='boom')
 // An Easy cat gives away anything, even a Defuse.
 if(bot(p)&&game.level===0&&any.length)return any[randomIndex(any)]
 return h.reduce((best,k,i)=>worth(k)<worth(h[best])?i:best,0)
}
function botTurn(p){
 const move=plan(p)
 if(move)play(p,move.ix,false,move.target)
 else draw()
}
function plan(p){
 const g=game,h=g.hands[p],top=g.mind[p][0]
 if(g.blind[p]||!h.length)return null
 const find=(...kinds)=>{
  for(const k of kinds)if(h.includes(k)&&!legal(p,[k]))return {ix:[h.indexOf(k)]}
  return null
 }
 const trouble=g.up&&g.deck[0]==='impl'||top==='boom'&&!guarded(p)
 if(trouble)return chance(.12,.75,1)?g.left>1&&find('super')||find('attack','target','skip','rev','bury','super','alter','alter5','now','share','mix','bottom','swap','garbage','bomb'):null
 const risk=guarded(p)?0:(alive().length-1)/g.deck.length
 if(!top&&risk>[.3,.14,.08][g.level]&&chance(.15,.5,1)){
  const peek=find('see','five','alter','alter5','share','now')
  if(peek)return peek
 }
 if(!top&&risk>[.6,.4,.28][g.level]&&chance(0,.35,.95)){
  const dodge=find('attack','target','skip','rev','super')
  if(dodge)return dodge
 }
 if(g.plays>=g.level+1||!chance(.3,.45,.75))return null
 // Easy cats leave the cruel cards alone.
 const ideas=(g.level?['tower','bark','favor','mark','curse','take','pot','garbage']:['tower','favor','mark','pot','garbage','mix','see']).map(k=>find(k)).filter(Boolean)
 h.forEach((k,i)=>{
  if(!/^c\d$/.test(k)&&k!=='wild')return
  const twin=h.findIndex((x,n)=>n>i&&!legal(p,[k,x]))
  if(twin<0)return
  const third=h.findIndex((x,n)=>n>twin&&!legal(p,[k,h[twin],x]))
  ideas.push({ix:third>0&&g.level===2?[i,twin,third]:[i,twin]})
 })
 return ideas.length?ideas[randomIndex(ideas)]:null
}
function botTarget(p,list){
 const g=game,others=list.filter(q=>q!==p),cats=others.filter(q=>q>0)
 // Easy cats mostly bother each other. Hard cats go for the biggest hand.
 if(g.level===0&&cats.length&&Math.random()<.75)return cats[randomIndex(cats)]
 if(g.level===2)return others.reduce((a,b)=>g.hands[b].length>g.hands[a].length?b:a)
 return others[randomIndex(others)]
}
function wantsNope(actor,p,k,target,blocked){
 const g=game
 if(g.blind[actor]||!g.hands[actor].includes('no'))return false
 if(blocked)return actor===p&&chance(0,.35,.9)
 if(target!==actor||!['attack','target','favor','pair','trio','curse','take'].includes(k))return false
 if(g.tower===actor&&['favor','pair','trio'].includes(k))return false
 return chance(0,.45,.95)
}
function botOrder(p,order){
 const bad=k=>k==='boom'||k==='impl'&&game.up
 const good=order.filter(k=>!bad(k)),rest=order.filter(bad)
 // Hard cats leave trouble for whoever plays next.
 const at=game.level===2?Math.min(good.length,game.left):good.length
 return [...good.slice(0,at),...rest,...good.slice(at)]
}
function botSpot(k){
 const max=game.deck.length,g=game
 if(k!=='boom'&&k!=='impl')return Math.floor(Math.random()*(max+1))
 const low=Math.min(max,g.left)
 if(g.level===0){const half=Math.max(low,Math.ceil(max/2));return half+Math.floor(Math.random()*(max-half+1))}
 if(g.level===2&&Math.random()<.5)return Math.min(max,g.left-1+Math.floor(Math.random()*3))
 return low+Math.floor(Math.random()*(max-low+1))
}
// What just happened, told to the child.
function news(p,k,target){
 const you=target===0,them=names[target],next=after(p)
 switch(k){
 case 'attack':case 'target':{
  const {sum,total}=turnSum(2)
  return sum+(target===p?'They take ':you?'You take ':them+' takes ')+total+' turns'+(you?'!':'.')
 }
 case 'favor':return you?'You pick a card to give away.':them+' has to give them a card.'
 case 'pair':return you?'They steal a surprise card from you!':'They steal a card from '+them+'.'
 case 'trio':return you?'They ask you for any card!':'They ask '+them+' for a card.'
 case 'mark':return you?'They see one of your cards.':'They see one of '+them+'’s cards.'
 case 'curse':return you?'You have to play without looking!':them+' has to play without looking.'
 case 'take':return you?'Your next draw goes to them.':them+'’s next draw goes to them.'
 case 'rev':return alive().length>2?'Now we go the other way!':tip(k,true)
 case 'share':return 'They change the next 3. Then '+(next===0?'you look.':names[next]+' looks.')
 case 'pot':return 'Everyone puts a card on top.'
 case 'garbage':return 'Everyone puts a card back, then mix.'
 }
 return tip(k,true)
}
