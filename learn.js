// Reading and number practice as a side quest. On each of their turns the child can tap
// the gold Challenge button to win a card. It is never required, timed or scored.
let practice={words:true,sums:true,ideas:true}
// Where the child is on each ladder in lessons.js, the run of right or wrong answers
// answers, the sorts of question just seen, the ideas already introduced, and the last questions, so none comes straight back.
// It starts a little way up. One miss steps back, so a guess that is too high costs little.
const startAt=8
let skill={words:startAt,sums:startAt,streak:0,played:false,last:{words:[],sums:[]},met:[],recent:[]}
try{
 practice={...practice,...JSON.parse(localStorage.pawsPractice||'{}')}
 const saved=JSON.parse(localStorage.pawsLevels||'null'),old=JSON.parse(localStorage.pawsSkill||'null')
 if(saved){
  skill={...skill,...saved}
  // Earlier versions climbed too slowly and left strong players near the bottom.
  if(!saved.last){skill.played=false;for(const kind of ['sums','words'])skill[kind]=Math.max(startAt,skill[kind]|0)}
 }
 // Carry on from about the same place as the older, shorter scale.
 else if(old?.run)skill.sums=Math.max(startAt,[0,4,8,12][old.sums]||0)
 for(const kind of ['sums','words'])skill[kind]=Math.max(0,Math.min(topStep(kind),skill[kind]|0))
}catch{}
function saveSkill(){try{localStorage.pawsLevels=JSON.stringify(skill)}catch{}}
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

const kindsOn=()=>['sums','words','ideas'].filter(x=>practice[x])
const kidSeat=()=>game.solo?0:1
const canTry=()=>game.t===kidSeat()&&viewer===game.t&&!game.challenged&&kindsOn().length>0
function challengeButton(){
 return canTry()?'<button class="tryIt" onclick="challenge()">'+icon('star')+'<b>Challenge!</b><span>Win a card</span></button>':''
}
// Leaving and coming back finds the same question, so there is no fishing for an easy one.
function challenge(){
 const g=game
 if(!canTry())return
 if(!g.quiz?.topic){
  const kinds=kindsOn();g.asked=(g.asked||0)+1
  // Every fourth is an idea to imagine. The rest take turns.
  const asked=kinds.filter(k=>k!=='ideas'),idea=kinds.length>asked.length&&(!asked.length||g.asked%4===0)
  g.turns=(g.turns||0)+!idea
  const kind=idea?'ideas':asked[(g.turns-1)%asked.length]
  g.quiz=freshQuestion(kind)||(kind==='ideas'?nextIdea():nextQuestion(kind))
  if(kind==='ideas'||g.quiz.fresh)skill.recent=[...skill.recent,g.quiz.ask].slice(-120)
  saveSkill()
 }
 const q=g.quiz,lesson=ladder[q.kind]?.find(t=>t.name===q.topic)?.lesson
 if(lesson&&!skill.met.includes(q.topic)){
  // The first question after a new idea comes with its hint already open.
  const begin=()=>{skill.met.push(q.topic);q.help=2;saveSkill();challenge()}
  ask('challenge',kidSeat(),'New idea: '+q.topic,'',()=>lessonView(lesson),[['Let’s try it!',begin],['Not now',board]])
  task.lesson=lesson
  return
 }
 ask('challenge',kidSeat(),'Challenge: '+q.topic,'',()=>q.kind==='ideas'?ideaView(q):quizView(q),[['Not now',board]])
 task.quiz=q
}
// Paws to count. Colours mark the parts, and faded ones are taken away.
const pawRows=rows=>rows?'<div class="pips '+(rows.length>1?'rows':'')+'">'+rows.map(row=>'<div>'+row.map(([n,cl=''])=>'<span class="'+cl+'">'+paw.repeat(n)+'</span>').join('')+'</div>').join('')+'</div>':''
function lessonView(l){
 return '<div class="question">'+readButton('lesson')+'<p>'+wordy(l.text)+'</p></div>'+pawRows(l.pic)+(l.show?'<div class="sum">'+l.show+'</div>':'')
}
const readButton=part=>'<button class="hear round" aria-label="Read the '+part+' aloud" onclick="readQuiz(\''+part+'\',this)">'+icon('hear')+'</button>'
function quizView(q){
 const help=q.help
 const face=q.card?'<div class="'+(q.done?'':'mystery')+'">'+card(q.card).replace(/aria-label="[^"]*"/,'aria-label="Which card is this?"')+'</div>':''
 const sum=q.show&&(q.plain||help||q.done)?'<div class="sum">'+q.show.replace('?','<b>'+(q.done?q.answer:q.blank||'?')+'</b>')+'</div>':''
 const note=q.done==='over'?'<div class="nudge"><p>'+wordy('The answer is '+q.answer+'. Try a new one next turn!')+'</p></div>'+(q.why?'<div class="nudge why">'+readButton('why')+'<p>'+wordy(q.why)+'</p></div>':'')+(q.why&&q.pic?.length>3?'':pawRows(q.pic))
  :q.done?'<div class="nudge"><p>'+wordy('You got it!')+'</p></div>'
  :help?'<div class="nudge">'+readButton('hint')+'<p>'+wordy(q.nudges?.at(-1)||q.hint)+'</p>'+(hasPicture(q)&&help<2?'<button class="plain hintButton" onclick="showHint()">'+icon('bulb')+'Show me</button>':moreButton(q))+'</div>'+(help>1?helpPicture(q):'')
  :'<button class="plain hintButton" onclick="showHint()">'+icon('bulb')+'Hint</button>'
 return face+'<div class="question">'+readButton('question')+'<p>'+wordy(q.ask)+'</p></div>'+sum+note+
  '<div class="bar">'+q.options.map(o=>{
   const right=o===q.answer,off=q.done
   return '<button class="'+(q.done&&right?'go right':'plain')+' choice '+q.kind+'" data-value="'+o+'"'+(off?' disabled':'')+' onclick="answer(this)">'+o+'</button>'
  }).join('')+'</div>'
}
// The words on screen come first, then the sum said in words.
function readQuiz(part,button){
 if(playing?.button===button)return stopTalking()
 const q=task?.quiz||task?.lesson
 if(!q)return
 const text=(part==='hint'?q.nudges?.at(-1)||q.hint:part==='nudge'?q.nudges.at(-1):part==='why'?q.why:(q.ask||q.text)+(q.said?' '+q.said:'')).replace('___','blank')
 say(text,canRead(),button,null,()=>{button.outerHTML='<span class="silentNote">No voice played</span>'},button.parentElement.querySelectorAll('.w'))
}
// Hints come one at a time: words first, then a picture to think with. None gives the answer.
function showHint(){
 const q=task.quiz
 q.hinted=true;q.help++;render()
 if(q.help>1)return
 const button=app.querySelector('.nudge .hear')
 if(button)readQuiz('hint',button)
}
// One answer each time. Right wins a card. Wrong shows the answer and leaves only the draw.
function answer(button){
 const g=game,q=g.quiz,current=task
 if(!q||q.done)return
 tutorCall?.abort()
 const right=button.dataset.value===String(q.answer)
 q.done=right?'won':'over';g.challenged=true;g.quiz=null
 grade(q.kind,right?q.hinted?'helped':'first':'missed');record(q,button.dataset.value)
 current.actions=right?[]:[['Draw',()=>{board();draw()}]]
 render()
 if(!right){explainMiss(q,button.dataset.value);return}
 fx('saved',0,1,.7)
 setTimeout(()=>{if(task===current&&game===g)prize()},1100)
}
// Strong cards from the chosen deck. A Defuse turns up now and then, not every time.
function prizes(){
 const list=['no','attack','skip','see',...(game.mode>1?['super','target','alter']:[]),...(game.mode>2?['five','alter5','take']:[])]
 const won=shuffle(list).slice(0,3)
 if(Math.random()<.15)won[randomIndex(won)]='safe'
 return won
}
// With two people at the iPad the prize waits behind the usual curtain.
function prize(){
 const won=prizes()
 ask('prize',kidSeat(),'Pick your prize!','Tap the card you want to keep.',()=>'<div class="lineup">'+won.map(k=>'<div class="next">'+card(k,bind(()=>keep(k)))+'</div>').join('')+'</div>',[],true)
}
function keep(k){
 const g=game,p=kidSeat(),h=g.hands[p]
 h.push(k);g.fresh[p]=h.length-1;g.log=g.solo?'You won '+plainName(k)+'!':'Child won a card!';fx('grab')
 board()
 // Show it straight away, ready to play now or save for later.
 if(g.solo&&!g.blind[0])openHand(0)
}
// The level moves on every turn. It follows the answers, not the cards: a big hand can be
// luck. A right answer lifts numbers and words together, by more each time in a row. A miss
// drops the kind that was missed, and the climb back is gentler. A hint holds steady.
function lift(kind,by){
 const now=skill[kind],last=ladder[kind].length*2-1
 skill[kind]=Math.max(0,Math.min(topStep(kind),by>0?now>=last?now+2:Math.min(last,((now>>1)+by)*2+1):now>last?now-4:((now>>1)+by)*2+1))
}
function grade(kind,how){
 skill.streak=how==='first'?skill.streak+1:how==='missed'?-1:Math.min(0,skill.streak)
 if(how==='first')for(const k of ['sums','words'])lift(k,Math.max(1,Math.min(4,skill.streak+1)))
 if(how==='missed')lift(kind,-2)
 skill.played=true;saveSkill();restock()
}
// A new game opens a little below where the last one ended, so there is room to climb.
function warmUp(){
 if(skill.played)for(const kind of ['sums','words']){
  const now=Math.min(skill[kind],ladder[kind].length*2-1)
  skill[kind]=Math.min(now,Math.max(startAt,now-6))
 }
 skill.streak=0;skill.played=false;saveSkill()
}
function setLevel(kind,topic){
 skill[kind]=topic*2;skill.streak=0;skill.played=false;skill.last[kind]=[];saveSkill()
}
const levelPicker=kind=>'<label>'+icon(kind)+'<span>'+(kind==='sums'?'Number':'Word')+' level</span><select onchange="setLevel(\''+kind+'\',+this.value)">'+
 ladder[kind].map((t,i)=>'<option value="'+i+'"'+(i===Math.min(ladder[kind].length-1,skill[kind]>>1)?' selected':'')+'>'+(i+1)+'. '+t.name+'</option>').join('')+'</select></label>'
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
