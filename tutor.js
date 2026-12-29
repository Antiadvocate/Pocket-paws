// An optional tutor for the challenges, only where the page is a Claude artifact and only
// after a grown-up switches it on. The game still picks every question and checks every
// answer. The tutor writes fresh questions a few at a time, adds a nudge when the built-in
// hints run out, and explains a miss.
const tutorModel={model:'claude-haiku-5-5',modelTier:'quick',effort:'low'}
const tutorDaily=60,tutorNudges=3
let askClaude=null,warmVoice=null,voiceOwned=false,voiceOn=false,tutorRest=0,tutorCall=null,slotShown=false
let tutor={on:false,day:'',used:0}
try{tutor={...tutor,...JSON.parse(localStorage.pawsTutor||'{}')}}catch{}
function saveTutor(){try{localStorage.pawsTutor=JSON.stringify(tutor)}catch{}}
function usedToday(){
 const now=new Date(),day=now.getFullYear()+'-'+(now.getMonth()+1)+'-'+now.getDate()
 if(tutor.day!==day){tutor.day=day;tutor.used=0}
 return tutor.used
}
const tutorReady=q=>!!askClaude&&tutor.on&&Date.now()>tutorRest&&usedToday()<tutorDaily&&(!q||q.topic!=='Missing letters')
async function findTutor(){
 const find=name=>window.claude?.use?.(name).catch(()=>null)
 askClaude=await find('sample')||null
 if(!askClaude)return
 warmVoice=await find('tts')||null
 warmVoice?.onSound?.(e=>{voiceOwned=e.drawn;voiceOn=e.on})
 if(phase==='menu')voiceSlot()
}
// Some viewers draw their own sound button, which a grown-up taps to allow the voice.
function voiceSlot(){
 const slot=phase==='menu'&&tutor.on?document.querySelector('#voiceSlot'):null
 slotShown=!!slot
 warmVoice?.soundButton?.(slot).then(owned=>{voiceOwned=owned},()=>{})
}
const warm=()=>tutor.on&&!!warmVoice&&phase==='challenge'&&(!voiceOwned||voiceOn)

// One short question to the smallest model. Anything bigger switches the tutor off.
async function consult(prompt,quietly=false){
 if(!quietly)tutorCall?.abort()
 const call=new AbortController(),timer=setTimeout(()=>call.abort(),quietly?90000:20000)
 if(!quietly)tutorCall=call
 usedToday();tutor.used++;saveTutor()
 try{
  const {text,truncated,modelTierApplied}=await askClaude(prompt,{...tutorModel,signal:call.signal})
  if(modelTierApplied!=='quick'){tutor.on=false;saveTutor();return ''}
  return truncated?'':text
 }catch(e){
  if(['not_granted','sampling_disabled','not_declared','capability_disabled','capability_removed'].includes(e?.code))askClaude=null
  else if(e?.code!=='cancelled')tutorRest=Date.now()+(e?.code==='rate_limited'?600000:60000)
  return ''
 }finally{clearTimeout(timer);if(tutorCall===call)tutorCall=null}
}
const numberWords='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ')
const plainWords=t=>String(t).toLowerCase().replace(/[^\p{L}\p{N}’' ]/gu,' ').replace(/\s+/g,' ').trim()
function givesAway(text,answer){
 const said=' '+plainWords(text)+' '
 return [answer,numberWords[answer]].some(a=>a!==undefined&&said.includes(' '+plainWords(a)+' '))
}
// Short plain text only, with every sum in it checked.
function tidy(text){
 const t=String(text).replace(/[*_#`<>&"“”]/g,'').replace(/\p{Extended_Pictographic}|\uFE0F/gu,'').replace(/\s+/g,' ').trim()
 if(!t||t.length>170||/https?:|www\./i.test(t))return ''
 for(const [,a,op,b,c] of t.matchAll(/(\d+) ?([+−–\-×x*÷/]) ?(\d+) ?(?:=|is|makes) ?(\d+)/g)){
  const right=op==='+'?+a+ +b:/[−–-]/.test(op)?a-b:/[×x*]/.test(op)?a*b:a/b
  if(right!==+c)return ''
 }
 return t
}
const tutorFacts=q=>`You are a warm, playful coach inside a children's cat card game. A young child who is learning to read is answering this question.
Topic: ${q.topic}
Question: ${q.ask}${q.show?'\nOn screen: '+q.show:''}
Choices: ${q.options.join(' | ')}
Right answer: ${q.answer}
How to work it out: ${q.hint}
`
const tutorStyle='Use easy words and one or two short sentences, 22 words at most. Talk to the child as "you". Do not use names for the child, emoji, quotation marks or markdown. Do not ask about the child or their life. Reply with only the words to show.'
// The tutor picks and fills in a drawing, and pictures.js checks it before it is shown.
const drawStyle=`Also set up one picture that makes the child think and cannot be counted to get the answer. The game draws it with the answer parts hidden behind question marks. Use only numbers from the question, or parts that add up to one of them. Never use the answer. Your words should fit the picture. Choose the most useful:
{"type":"bags","n":4,"each":6} equal groups, one bag open; try fewer groups than asked, to build up from
{"type":"split","rows":7,"cols":[5,3]} times, one side cut into easier parts that add up to a number in the question
{"type":"line","from":46,"hops":[4,20]} jumps on a number line, negative to go back; or from 0 in equal jumps
{"type":"bowls","all":24,"n":4} sharing into empty bowls
{"type":"bar","all":20,"parts":5,"take":2} a whole cut into equal parts
Reply with only JSON: {"say":"the words to show","draw":{...}}. Use "draw":null if none of them helps.`
const nudgePrompt=q=>tutorFacts(q)+(q.nudges.length?'You already said: '+q.nudges.join(' / ')+'\n':'')+
 `The child has seen "How to work it out" and is still stuck. Give the next small step, different from what they have seen. The answer is a secret: never say it, spell it, count up to it or rule out choices. The word or number ${q.answer} must not appear. `+(q.kind==='sums'?tutorStyle.replace('Reply with only the words to show.',drawStyle):tutorStyle)
const missPrompt=(q,picked)=>tutorFacts(q)+
 `The child chose ${picked}. The right answer is now on screen. ${q.kind==='sums'?`If one clear slip leads to ${picked}, kindly name it. Then give`:'Do not guess why they chose it. Only give'} the quickest way to see that it is ${q.answer}. Be exact. Do not say wrong, no, or sorry. `+tutorStyle

async function moreHelp(){
 const current=task,q=current.quiz
 if(!q||q.done||q.asking||!tutorReady(q)||q.nudges?.length>=tutorNudges)return
 stopTalking()
 q.nudges||=[];q.hinted=true;q.asking=true;render()
 const reply=await consult(nudgePrompt(q)),got=q.kind==='sums'?parsed(reply):null,text=tidy(got?got.say||'':q.kind==='sums'?'':reply)
 q.asking=false
 if(task!==current||q.done)return
 if(text&&!givesAway(text,q.answer)&&!q.nudges.includes(text)){
  q.nudges.push(text);const mine=safeSketch(got?.draw,q)
  // Words written for a drawing that can't be used stand alone, not beside a different one.
  q.bare=!!got?.draw&&!mine;if(mine)q.sketch=mine
  if(mine)q.help=2
  render()
  const button=app.querySelector('.nudge .hear')
  if(button)readQuiz('nudge',button)
 }else{q.quiet=true;render()}
}
async function explainMiss(q,picked){
 const current=task
 if(!tutorReady(q))return
 const text=tidy(await consult(missPrompt(q,picked)))
 if(task!==current||!text)return
 q.why=text;render()
}
const moreButton=q=>!q.done&&!q.quiet&&tutorReady(q)&&(q.nudges?.length||0)<tutorNudges?
 '<button class="plain hintButton" onclick="moreHelp()"'+(q.asking?' disabled':'')+'>'+icon('bulb')+(q.asking?'Thinking…':'More help')+'</button>':''

// Fresh questions, a handful per call and saved until used. The game makes each sum and
// knows its answer; Claude only writes a new story around it. Then a second look, without
// being told the answers, has to solve every one the same way or it is thrown out.
const themes=['a pirate ship','dinosaurs','a bakery','outer space','a snowy mountain','robots','the deep sea','a magic school','a jungle','a train station','a circus','bugs and beetles','a castle','a soccer game','a farm','a spooky house','a band','a treasure island','a zoo at night','a fire station','a candy factory','a volcano','a library','a race track','a garden','wizards','a camping trip','an ice rink','a toy shop','a submarine']
const puzzleKinds=['a riddle about an everyday thing','what will most likely happen next','how someone feels, shown by what they do','why someone did something','which one does not belong with the others','what a harder word means from how it is used','what someone should do first','where someone is, from clues']
const ownWords=['Number patterns','Chance','Which part first?','Mystery numbers']
let fresh={sums:[],words:[],ideas:[]},stocking=false,stocked=0
try{fresh={...fresh,...JSON.parse(localStorage.pawsFresh||'{}')}}catch{}
function saveFresh(){try{localStorage.pawsFresh=JSON.stringify(fresh)}catch{}}
// The number topics that could come up in the next few questions.
function upcoming(){
 const list=ladder.sums,last=list.length*2-1,step=skill.sums
 if(step>=last)return shuffle(list.slice(-7)).slice(0,4).map(t=>[t,1+step-last])
 return list.slice(step>>1,(step>>1)+9).filter(t=>!ownWords.includes(t.name)).slice(0,6).map((t,i)=>[t,i||isNew(t)?0:step&1])
}
const take=(kind,at)=>{const q=fresh[kind].splice(at,1)[0];saveFresh();return {...q,fresh:true,hinted:false,help:0,ideas:0,done:''}}
// A Claude story for one of these number topics, if there is one.
function storyFor(kind,names){
 const at=tutor.on&&kind==='sums'?fresh.sums.findIndex(q=>names.includes(q.topic)&&q.step>=skill.sums-8):-1
 return at<0?null:take(kind,at)
}
// Ideas come from Claude whenever there are any, and so does every other word question.
function freshQuestion(kind){
 if(kind==='sums'||!tutor.on)return null
 if(kind==='words'){
  game.wordTurns=(game.wordTurns||0)+1
  if(skill.words<6||game.wordTurns%2===0)return null
 }
 return fresh[kind].length?take(kind,0):null
}
const digits=t=>(String(t).match(/\d+/g)||[]).sort().join()
const parsed=text=>{try{return JSON.parse(text.slice(text.search(/[[{]/),Math.max(text.lastIndexOf(']'),text.lastIndexOf('}'))+1))}catch{return null}}
const cleanAsk=(t,max=150)=>{const s=String(t||'').replace(/[*_#`<>&"“”]/g,'').replace(/\s+/g,' ').trim();return s.length>12&&s.length<=max&&!/https?:|www\./i.test(s)?s:''}
const writePrompt=(sums,kinds,ideas,level)=>`You write questions for a cat card game played by a bright young child who is learning to read. Make each one surprising, funny or curious, and unlike a school worksheet. Use short, clear sentences and ${level} words. Keep it gentle: nothing scary, sad or violent, no brands, no real people. Use these settings, a different one each time: ${shuffle(themes).slice(0,6).join(', ')}.
${sums.length?`"stories": rewrite each numbered problem below as a brand new story with the same math and the same answer. Use the same numbers, written as digits, and no other numbers, not even as words. Keep fraction words such as three quarters. Say everything needed to solve it, end with the question, and do not give the answer. Keep each under 130 characters.
${sums.map((q,i)=>`${i+1}. ${q.ask} (${q.show?q.show.replace('?',q.answer):'answer '+q.answer})`).join('\n')}
`:''}${kinds.length?`"puzzles": write ${kinds.length} reading puzzles, one of each kind: ${kinds.join('; ')}. Each has exactly one right choice and two choices that sound possible at first but are clearly wrong once you think. Choices are 1 to 3 words of similar length. "ask" is under 130 characters and holds all the clues. "hint" is one short question that helps without saying any choice.
`:''}${ideas?`"ideas": write ${ideas} open questions with no wrong answer that ask the child to invent, combine or solve something in many ways. The child answers out loud, so do not ask for drawing or writing. Not about card games. Under 100 characters each.
`:''}Reply with only JSON: {${[sums.length&&'"stories":["..."]',kinds.length&&'"puzzles":[{"ask":"...","answer":"...","others":["...","..."],"hint":"..."}]',ideas&&'"ideas":["..."]'].filter(Boolean).join(',')}}`
const checkPrompt=list=>`Answer each question on its own. For a number question reply with the number. For a question with choices reply with the exact choice. If a question is unclear, is missing something, or has more than one good answer, reply with "unsure".
${list.map((q,i)=>`${i+1}. ${q.ask}${q.kind==='words'?' Choices: '+q.options.join(' | '):''}`).join('\n')}
Reply with only a JSON array of ${list.length} strings, in order.`
function storyFrom(q,text){
 const ask=cleanAsk(text),part=q.show?.match(/^(.*) of \d/)?.[1].toLowerCase()
 if(!ask||!ask.endsWith('?')||digits(ask)!==digits(q.ask)||part&&!ask.toLowerCase().includes(part.replace('a quarter','quarter')))return null
 return {...q,ask}
}
function puzzleFrom(x){
 const ask=cleanAsk(x?.ask),options=[x?.answer,...(Array.isArray(x?.others)?x.others:[])].map(o=>String(o||'').replace(/[*_#`<>&"“”.]/g,'').trim()).map(o=>o&&o[0].toUpperCase()+o.slice(1)),hint=tidy(x?.hint||'')
 if(!ask||!hint||options.length!==3||new Set(options.map(plainWords)).size!==3||options.some(o=>!o||o.length>20)||givesAway(ask,options[0])||options.some(o=>givesAway(hint,o)))return null
 return {kind:'words',topic:'Puzzle',ask,said:'',answer:options[0],options:shuffle([...options]),hint}
}
async function restock(){
 if(stocking||!tutorReady()||usedToday()>tutorDaily-2||Date.now()-stocked<30000)return
 const next=practice.sums?upcoming().filter(([t])=>!ownWords.includes(t.name)):[]
 const ready=next.filter(([t])=>fresh.sums.some(q=>q.topic===t.name)).length
 const low=next.length&&ready<Math.min(2,next.length)||practice.words&&skill.words>5&&!fresh.words.length||practice.ideas&&!fresh.ideas.length
 if(!low)return
 stocking=true;stocked=Date.now()
 try{
  // Unused stories wait for the next game's climb.
  fresh.sums=fresh.sums.slice(-12)
  const sums=next.filter(([t])=>!fresh.sums.some(q=>q.topic===t.name)).map(([t,s])=>({kind:'sums',topic:t.name,step:ladder.sums.indexOf(t)*2+s,said:'',...t.make(s)}))
  const kinds=practice.words&&skill.words>5&&fresh.words.length<2?shuffle([...puzzleKinds]).slice(0,4):[],ideas=practice.ideas&&fresh.ideas.length<2?3:0
  const got=parsed(await consult(writePrompt(sums,kinds,ideas,skill.words>13?'some interesting':'easy'),true))
  if(!got)return
  const list=[...sums.map((q,i)=>storyFrom(q,got.stories?.[i])),...(Array.isArray(got.puzzles)?got.puzzles:[]).slice(0,4).map(puzzleFrom)].filter(Boolean).filter(q=>!skill.recent.includes(q.ask))
  for(const t of (Array.isArray(got.ideas)?got.ideas:[]).slice(0,3)){const ask=cleanAsk(t,120);if(ask&&!skill.recent.includes(ask))fresh.ideas.push({kind:'ideas',topic:'Imagine',ask,said:'',hint:pickOne(sparks)})}
  if(list.length){
   const seen=parsed(await consult(checkPrompt(list),true))
   if(Array.isArray(seen)&&seen.length===list.length)list.forEach((q,i)=>{if(plainWords(seen[i])===plainWords(q.answer))fresh[q.kind].push(q)})
  }
  saveFresh()
 }finally{stocking=false}
}

const tutorRow=()=>askClaude?'<button role="switch" id="tutor" aria-checked="'+tutor.on+'" onclick="toggleTutor(this)">'+icon('star')+'<span>Claude tutor</span><em>'+(tutor.on?usedToday()+' of '+tutorDaily+' today':'Uses Haiku')+'</em><i class="switch"></i></button>':''
// Switching it on asks Claude one word, so any permission question comes to the grown-up now.
async function toggleTutor(button){
 const note=button.querySelector('em')
 if(tutor.on){tutor.on=false;saveTutor();voiceSlot();button.outerHTML=tutorRow();return}
 if(button.disabled)return
 button.disabled=true;note.textContent='Checking…';tutorRest=0
 let ok=false
 try{
  const r=await askClaude('Reply with only the word ready.',{...tutorModel,cache:false})
  ok=r.modelTierApplied==='quick'
 }catch{}
 tutor.on=ok;if(ok){usedToday();tutor.used++}
 saveTutor();voiceSlot();if(ok)restock()
 if(!button.isConnected)return
 button.outerHTML=tutorRow()
 if(!ok)helper?.querySelector('#tutor em')?.replaceChildren('Not available now')
}
