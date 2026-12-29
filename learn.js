// Reading and number practice that lives inside the game. Nothing pops up, nothing
// is timed or scored, and a question only ever takes the place of an OK button.
let practice={words:true,sums:true}
// How hard the questions are, and the current run of first-try hits or misses.
let skill={words:0,sums:0,run:{words:0,sums:0}}
try{
 practice={...practice,...JSON.parse(localStorage.pawsPractice||'{}')}
 const saved=JSON.parse(localStorage.pawsSkill||'null')
 if(saved?.run)skill=saved
}catch{}
const hardest={words:1,sums:2}
const plainName=k=>title(k).replace(/ ×\d/,'').replace(' (Curse)','')
const some=(n,thing)=>(n||'no')+' '+thing+(n===1?'':'s')
// Each word is its own element, so it can light up as it is read or be tapped alone.
const wordy=text=>text.split(' ').map(w=>'<span class="w">'+w+'</span>').join(' ')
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

// Every other card drawn brings one question, words and numbers in turn.
function lessonFor(k){
 const g=game,n=g.drawn=(g.drawn||0)+1
 if(!g.solo||n%2||danger())return null
 const kinds=['words','sums'].filter(x=>practice[x])
 if(!kinds.length)return null
 return kinds[(n/2-1)%kinds.length]==='words'?wordLesson(k):sumLesson()
}
function wordLesson(k){
 const answer=plainName(k),names=shuffle([...new Set(ids.map(plainName))].filter(n=>!n.startsWith(answer)&&!answer.startsWith(n)))
 const twin=n=>n[0]===answer[0]
 // Different first letters to begin with. Later the words start alike.
 const pool=skill.words?[...names.filter(twin),...names.filter(n=>!twin(n))]:names.filter(n=>!twin(n))
 const options=shuffle([answer,...pool.slice(0,2)])
 let i=1
 while(i<answer.length&&options.some(o=>o!==answer&&o.startsWith(answer.slice(0,i))))i++
 return {kind:'words',ask:'Which words match the picture?',options,answer,hint:'It starts with '+answer.slice(0,i).trim()+'.'}
}
function sumLesson(){
 const g=game,mine=g.hands[0].length,players=alive().length,pile=g.deck.length
 let a=mine,b=1,op='+',ask='You had '+some(mine,'card')+'. You drew 1 more.'
 if(skill.sums===1){
  const r=rivals(0)[0]
  a=mine+1;b=g.hands[r].length;ask='You have '+a+'. '+names[r]+' has '+b+'. How many together?'
 }else if(skill.sums===2&&pile>=players){
  a=pile;b=players;op='−';ask='The pile has '+pile+' cards. '+players+' players each draw one.'
 }
 const answer=op==='+'?a+b:a-b,near=shuffle([1,-1,2,-2,...(answer>20?[10,-10]:[])].map(d=>answer+d).filter(n=>n>=0))
 const options=[answer,...near.slice(0,2)].sort((x,y)=>x-y)
 const count=Array.from({length:b},(_,i)=>op==='+'?a+i+1:a-i-1)
 const hint=op==='+'&&answer<=20&&b?'<span class="pips"><span>'+paw.repeat(a)+'</span><span>'+paw.repeat(b)+'</span></span>'
  :b<=5?'Count '+(op==='+'?'on':'back')+' from '+a+': '+count.join(', ')+'.'
  :b>=10?a+' + 10 = '+(a+10)+'. Then '+(b-10)+' more.'
  :'Count on '+b+' more from '+a+'.'
 return {kind:'sums',ask,sum:a+' '+op+' '+b,options,answer,hint}
}
function lessonView(l){
 return '<p>'+wordy(l.ask)+'</p>'+(l.sum?'<div class="sum">'+l.sum+' = <b>?</b></div>':'')+'<p class="nudge"></p>'+
  '<div class="bar">'+l.options.map(o=>'<button class="plain choice" data-value="'+o+'" onclick="answer(this)">'+o+'</button>').join('')+'</div>'
}
function answer(button){
 const current=task,l=current?.lesson,view=button.closest('.drawView')
 if(!l||l.done)return
 if(button.dataset.value!==String(l.answer)){
  l.missed=true;button.disabled=true
  view.querySelector('.nudge').innerHTML=l.hint
  return
 }
 l.done=true;grade(l.kind,!l.missed)
 for(const b of view.querySelectorAll('.choice'))if(b!==button)b.disabled=true
 button.classList.replace('plain','go')
 view.classList.remove('mystery')
 if(l.sum)view.querySelector('.sum b').textContent=l.answer
 fx('peek',0,1,.6)
 setTimeout(()=>{if(task===current)current.tuck()},1000)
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
const canRead=()=>alone()?localEnglish():viewer===1&&phase!=='menu'&&voice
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
