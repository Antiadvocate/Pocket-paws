// Reading and number practice as a side quest. On each of their turns the child can tap
// the gold Challenge button to win a card. It is never required, timed or scored.
let practice={words:true,sums:true}
// How hard the questions are, and the current run of first-try hits or misses.
let skill={words:0,sums:0,run:{words:0,sums:0}}
try{
 practice={...practice,...JSON.parse(localStorage.pawsPractice||'{}')}
 const saved=JSON.parse(localStorage.pawsSkill||'null')
 if(saved?.run)skill=saved
}catch{}
const hardest={words:2,sums:3}
const plainName=k=>title(k).replace(/ ×\d/,'').replace(' (Curse)','')
const some=(n,thing)=>(n||'no')+' '+thing+(n===1?'':'s')
// Each word is its own element, so it can light up as it is read or be tapped alone.
const wordy=text=>!text?'':text.split(' ').map(w=>'<span class="w">'+w+'</span>').join(' ')
const namePlate=k=>wordy(plainName(k))+(title(k).match(/ ×\d/)?.[0]||'')

// Sums that explain what just happened.
function turnSum(more){
 const owed=game.attacked?game.left:0,total=owed+more
 return {total,sum:owed?owed+' + '+more+' = '+total+'. ':''}
}
function lostOne(){
 const n=game.hands[0].length
 return (n+1)+' − 1 = '+n+'. You have '+some(n,'card')+' left.'
}
function ahead(order){
 const at=order.findIndex(k=>k==='boom'||k==='impl'&&game.up)
 return at<0?'All '+order.length+' are safe!':at?some(at,'safe card')+', then boom!':'Boom is next!'
}
// The number of kittens still in play is public. Where they are is not.
function odds(){
 const n=[...game.deck,...game.hands.flat()].filter(k=>k==='boom'||k==='impl').length
 return '<span class="odds"><span>'+art('boom').repeat(Math.min(4,n))+'</span>'+some(n,'kitten')+' hiding</span>'
}

const kindsOn=()=>['sums','words'].filter(x=>practice[x])
const kidSeat=()=>game.solo?0:1
const canTry=()=>game.t===kidSeat()&&viewer===game.t&&!game.challenged&&kindsOn().length>0
function challengeButton(){
 return canTry()?'<button class="tryIt" onclick="challenge()">'+icon('star')+'<b>Challenge!</b><span>Win a card</span></button>':''
}
// Leaving and coming back finds the same question, so there is no fishing for an easy one.
function challenge(){
 const g=game
 if(!canTry())return
 if(!g.quiz){
  const kinds=kindsOn();g.asked=(g.asked||0)+1
  g.quiz={...(kinds[(g.asked-1)%kinds.length]==='sums'?sumQuestion():wordQuestion()),missed:[],hinted:false,done:''}
 }
 const q=g.quiz
 ask('challenge',kidSeat(),'Challenge!','',()=>quizView(q),[['Not now',board]])
 task.quiz=q
}
const between=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
const pickOne=a=>a[randomIndex(a)]
const sumStories={
 '+':[(a,b)=>`Toast has ${a} fish. Mint gives Toast ${b} more. How many fish now?`,(a,b)=>`Cloud found ${a} toys. Then Cloud found ${b} more. How many toys now?`,(a,b)=>`Mint ate ${a} treats. Then Mint ate ${b} more. How many treats in all?`],
 '−':[(a,b)=>`Cloud had ${a} balls of yarn. Then ${b} rolled away. How many are left?`,(a,b)=>`Mint had ${a} treats and ate ${b}. How many are left?`,(a,b)=>`Toast saw ${a} birds. Then ${b} flew away. How many are left?`],
 '×':[(a,b)=>`There are ${a} cats. Each cat has ${b} toys. How many toys in all?`,(a,b)=>`Mint has ${a} bowls. Each bowl has ${b} fish. How many fish in all?`]
}
const sayOp={'+':'plus','−':'minus','×':'times'}
function sumQuestion(){
 const hard=skill.sums,p=kidSeat(),mine=game.hands[p].length,r=rivals(p)[0],theirs=game.hands[r].length
 let op=pickOne([['+','+','−'],['+','−'],['+','−'],['×','×','−']][hard]),a,b,ask
 if(hard===1&&mine>1&&theirs>1&&mine+theirs<=30&&Math.random()<.35){
  op='+';a=mine;b=theirs;ask='You have '+a+' cards. '+(game.solo?names[r]:'The other player')+' has '+b+' cards. How many together?'
 }else if(op==='×'){a=between(2,5);b=between(2,hard>2?6:4)}
 else if(op==='+'){[a,b]=[[between(2,8),between(1,3)],[between(5,12),between(3,8)],[between(14,60),between(5,19)]][Math.min(2,hard)]}
 else [a,b]=[[between(4,10),between(1,3)],[between(9,20),between(2,8)],[between(24,80),between(5,19)]][Math.min(2,hard)]
 ask||=pickOne(sumStories[op])(a,b)
 const answer=op==='+'?a+b:op==='−'?a-b:a*b
 const near=shuffle([1,-1,2,-2,...(answer>20?[10,-10]:[]),...(op==='×'?[b,-b]:[])].map(d=>answer+d).filter(n=>n>=0))
 const options=[answer,...[...new Set(near)].slice(0,2)].sort((x,y)=>x-y)
 const paws=(op==='−'?a:answer)<=20||op==='×'
 const hint=op==='×'?'Count by '+b+'. Do it '+a+' times.'
  :b>10?'First '+(op==='+'?'add':'take away')+' 10. That makes '+(op==='+'?a+10:a-10)+'. Then '+(op==='+'?'add ':'take away ')+(b-10)+' more.'
  :'Start at '+a+'. Count '+(op==='+'?'up ':'back ')+b+'.'
 return {kind:'sums',ask,sum:a+' '+op+' '+b,said:'What is '+a+' '+sayOp[op]+' '+b+'?',options,answer,hint,paws,plain:hard<2}
}
function wordQuestion(){
 const hard=skill.words,riddle=hard===2
 const k=pickOne(ids.filter(k=>!riddle||!/^c\d$/.test(k))),answer=plainName(k)
 let options
 if(riddle){
  // One card from each of three kinds, so only one of them can fit the clue.
  const used=new Set([family(k).id]);options=[answer]
  for(const x of shuffle(ids.filter(x=>!/^c\d$/.test(x))))if(options.length<3&&!used.has(family(x).id)){used.add(family(x).id);options.push(plainName(x))}
 }else{
  // Different first letters to begin with. Later the words start alike.
  const twin=n=>n[0]===answer[0],others=shuffle([...new Set(ids.map(plainName))].filter(n=>!n.startsWith(answer)&&!answer.startsWith(n)))
  options=[answer,...(hard?[...others.filter(twin),...others.filter(n=>!twin(n))]:others.filter(n=>!twin(n))).slice(0,2)]
 }
 let i=1
 while(i<answer.length&&options.some(o=>o!==answer&&o.startsWith(answer.slice(0,i))))i++
 return {kind:'words',ask:riddle?'Which card does this? '+tip(k):'Which words match the picture?',card:riddle?'':k,options:shuffle(options),answer,hint:'It starts with '+answer.slice(0,i).trim()+'.'}
}
// Paws to count: two colours to add, faded ones to take away, and rows for groups.
function pawCount(q){
 const [a,op,b]=q.sum.split(' '),row=(n,cl='')=>'<span class="'+cl+'">'+paw.repeat(n)+'</span>'
 return '<div class="pips '+(op==='×'?'rows':'')+'">'+(op==='+'?row(+a)+row(+b,'more'):op==='−'?row(a-b)+row(+b,'less'):row(+b).repeat(+a))+'</div>'
}
const readButton=part=>'<button class="hear round" aria-label="Read the '+part+' aloud" onclick="readQuiz(\''+part+'\',this)">'+icon('hear')+'</button>'
function quizView(q){
 const over=q.done==='over',help=q.hinted||q.missed.length>0
 const face=q.card?'<div class="'+(q.done?'':'mystery')+'">'+card(q.card).replace(/aria-label="[^"]*"/,'aria-label="Which card is this?"')+'</div>':''
 const sum=q.sum&&(q.plain||help||q.done)?'<div class="sum">'+q.sum+' = <b>'+(q.done?q.answer:'?')+'</b></div>':''
 const note=over?'<p class="nudge">'+wordy('It’s '+q.answer+'. Good thinking! Try a new one next turn.')+'</p>'
  :q.done?'<p class="nudge">'+wordy(q.missed.length?'You got it!':'Right the first time!')+'</p>'
  :help?'<div class="nudge">'+readButton('hint')+'<p>'+wordy(q.hint)+'</p></div>'+(q.paws?pawCount(q):'')
  :'<button class="plain hintButton" onclick="showHint()">'+icon('bulb')+'Hint</button>'
 return face+'<div class="question">'+readButton('question')+'<p>'+wordy(q.ask)+'</p></div>'+sum+note+
  '<div class="bar">'+q.options.map(o=>{
   const right=o===q.answer,off=q.done||q.missed.includes(o)
   return '<button class="'+(q.done&&right?'go right':'plain')+' choice '+q.kind+'" data-value="'+o+'"'+(off?' disabled':'')+' onclick="answer(this)">'+o+'</button>'
  }).join('')+'</div>'
}
// The words on screen come first, then the sum said in words.
function readQuiz(part,button){
 if(playing?.button===button)return stopTalking()
 const q=task?.quiz
 if(!q)return
 const text=part==='hint'?q.hint:q.ask+(q.said?' '+q.said:'')
 say(text,canRead(),button,null,()=>{button.outerHTML='<span class="silentNote">No voice played</span>'},button.parentElement.querySelectorAll('.w'))
}
function showHint(){
 task.quiz.hinted=true;render()
 const button=app.querySelector('.nudge .hear')
 if(button)readQuiz('hint',button)
}
function answer(button){
 const g=game,q=g.quiz,current=task
 if(!q||q.done)return
 if(button.dataset.value===String(q.answer)){
  q.done='won';g.challenged=true;grade(q.kind,!q.missed.length);current.actions=[];render();fx('saved',0,1,.7)
  setTimeout(()=>{if(task===current&&game===g){g.quiz=null;prize(!q.missed.length)}},1100)
  return
 }
 q.missed.push(q.options.find(o=>String(o)===button.dataset.value))
 if(q.missed.length>1){
  q.done='over';g.challenged=true;g.quiz=null;grade(q.kind,false);current.actions=[['OK',board]]
 }
 render()
}
// Strong cards from the chosen deck. A Defuse turns up now and then, not every time.
function prizes(n){
 const list=['no','attack','skip','see',...(game.mode>1?['super','target','alter']:[]),...(game.mode>2?['five','alter5','take']:[])]
 const won=shuffle(list).slice(0,n)
 if(Math.random()<n*.05)won[randomIndex(won)]='safe'
 return won
}
// With two people at the iPad the prize waits behind the usual curtain.
function prize(choice){
 const won=prizes(choice?3:1),p=kidSeat()
 if(choice)ask('prize',p,'Pick your prize!','Tap the card you want to keep.',()=>'<div class="lineup">'+won.map(k=>'<div class="next">'+card(k,bind(()=>keep(k)))+'</div>').join('')+'</div>',[],true)
 else ask('prize',p,'You won a card!',tip(won[0]),()=>card(won[0]),[['Keep it',()=>keep(won[0])]],true)
}
function keep(k){
 const g=game,p=kidSeat(),h=g.hands[p]
 h.push(k);g.fresh[p]=h.length-1;g.log=g.solo?'You won '+plainName(k)+'!':'Child won a card!';fx('grab')
 board()
 // Show it straight away, ready to play now or save for later.
 if(g.solo&&!g.blind[0])openHand(0)
}
// Three right in a row makes the next ones a little harder, two misses a little easier.
function grade(kind,right){
 const run=skill.run
 run[kind]=right?Math.max(0,run[kind])+1:Math.min(0,run[kind])-1
 if(run[kind]>=3||run[kind]<=-2){
  skill[kind]=Math.max(0,Math.min(hardest[kind],skill[kind]+(right?1:-1)));run[kind]=0
 }
 try{localStorage.pawsSkill=JSON.stringify(skill)}catch{}
}
function togglePractice(kind,button){
 practice[kind]=!practice[kind]
 try{localStorage.pawsPractice=JSON.stringify(practice)}catch{}
 button.setAttribute('aria-checked',String(practice[kind]))
}

// Light up each word as the voice reaches it. A voice that doesn't report words
// still reads, just without the light.
function follow(u,words){
 const spots=[...words]
 u.onboundary=e=>{
  if(e.name&&e.name!=='word')return
  const at=u.text.slice(0,e.charIndex).split(/\s+/).length-1
  spots.forEach((w,i)=>w.classList.toggle('now',i===at))
 }
}
// A challenge gives nothing away, so it can be read aloud with two people there.
const canRead=()=>alone()||phase==='challenge'?localEnglish():viewer===1&&phase!=='menu'&&voice
document.addEventListener('click',e=>{
 const word=e.target.closest?.('.w'),chosen=word&&canRead()
 if(!chosen||word.closest('button,[inert]'))return
 const text=word.textContent.replace(/[^\p{L}\p{N}’'-]/gu,'')
 if(!text||!window.SpeechSynthesisUtterance)return
 silence();stopTalking()
 const u=new SpeechSynthesisUtterance(text),current={u}
 u.voice=chosen;u.lang=chosen.lang;u.rate=.8
 playing=current;word.classList.add('now')
 u.onend=u.onerror=()=>{if(playing===current)stopTalking()}
 audioTimer=setTimeout(u.onend,4000)
 try{synth.speak(u)}catch{stopTalking()}
})
