// One short line per card. The second version is for the player it lands on.
const tips={
 boom:['Defuse it or you lose!'],
 safe:['Saves you from one explosion.'],
 attack:['Stop now. They take 2 turns!','You have to take 2 turns!'],
 skip:['End one turn. No drawing!','They skip drawing.'],
 favor:['They pick a card to give you.','You pick a card to give away.'],
 no:['Stops what they just played.'],
 mix:['Mix up the draw pile.'],
 see:['Peek at the next 3 cards.','They peek at the next 3 cards.'],
 impl:['Goes back face up. Next time, you lose!'],
 wild:['Pairs with any ordinary cat.'],
 rev:['End one turn. No drawing!','They skip drawing.'],
 target:['Pick who takes 2 turns.','They pick who takes 2 turns.'],
 bottom:['Draw from the bottom instead.','They draw from the bottom.'],
 alter:['Peek at the next 3. Change the order!','They change the next 3 cards.'],
 streak:['Lets you hold one Exploding Kitten.'],
 super:['Skip all of your turns!','They skip all their turns.'],
 five:['Peek at the next 5 cards.','They peek at the next 5 cards.'],
 alter5:['Peek at the next 5. Change the order!','They change the next 5 cards.'],
 swap:['Swap the top and bottom cards.'],
 garbage:['You each put a card back, then mix.'],
 bomb:['Exploding Kitten goes on top! End one turn.','Exploding Kitten goes on top!'],
 mark:['See one of their cards.','They see one of your cards.'],
 curse:['They have to play without looking.','You have to play without looking!'],
 bark:['Its twin means trouble!'],
 now:['Change the next 3 cards. Any time!','They change the next 3 cards.'],
 tower:['Guards your cards from stealing.','Guards their cards from stealing.'],
 take:['Their next draw comes to you.','Your next draw goes to them.'],
 pot:['You each put a card on top.'],
 bury:['Hide the top card. End one turn.','They hide the top card.'],
 personal:['Take 3 turns yourself.','They take 3 turns.'],
 share:['Change the next 3. Then they look too.','They change the next 3. Then you look.']
}
families.forEach((_,i)=>tips['c'+i]=['Match two to steal a card!'])
const tip=(k,theirs=false)=>k==='rev'&&game?.solo&&alive().length>2?'End one turn. Go the other way!':tips[k][theirs?1:0]||tips[k][0]
// Each scene uses sample cards only. "me" and "them" are the two table avatars.
const stories={
 boom:[['boom 💥','Oh no! An exploding kitten!'],['safe 🛡️','A Defuse saves you.'],['boom ↘ pile','Hide the kitten back in the pile.']],
 safe:[['me 🛡️','Keep this card.'],['boom ✂️','It stops one explosion for you.'],['boom ↘ pile','Pick where to hide the kitten.']],
 attack:[['me ⏭️','Finish without drawing.'],['them 1️⃣ 2️⃣','The other player takes two turns.'],['them ➕ 2️⃣','If you were attacked, pass your turns to them, plus two more.']],
 skip:[['me ⏭️','Skip one turn.'],['🚫 back','No need to draw.'],['2️⃣ ➡️ 1️⃣','If you had two turns, you still have one.']],
 favor:[['them 🎁','The other player picks a card.'],['back ➡️ me','They give it to you.'],['me ⭐','Keep playing.']],
 no:[['them attack','Did they play something tricky?'],['no ✋','Play this to stop it.'],['no no ✅','Another Nope starts it again.']],
 mix:[['pile','Mix up the pile.'],['back 🔀 back','Nobody knows what comes next.'],['me ⭐','It’s still your turn.']],
 see:[['me 🔍','Take a secret peek.'],['c0 boom c3','Look at the next three cards.'],['back back back','Keep them in the same order.']],
 impl:[['impl ↘ pile','The first time, put it back.'],['👀 impl','Leave the picture showing.'],['impl 💥 🚫','Draw it picture up and you lose. Nothing can stop it.']],
 wild:[['wild ✨','I can match any ordinary cat.'],['wild c2','Pick the other cat to make a pair.'],['back ➡️ me','Steal a surprise card.']],
 rev:[['me 🔄 them','With just two players, this is a Skip.'],['🚫 back','Don’t draw.'],['me ⏭️','Finish one turn.']],
 target:[['me 👈 👉 them','Pick a player.'],['1️⃣ 2️⃣','They take two turns.'],['➕ 2️⃣','Add those to any attack turns left.']],
 bottom:[['pile','Leave the top card alone.'],['⬇️ back','Take the very bottom one.'],['me 🏁','That finishes one turn.']],
 alter:[['👀 3️⃣','Peek at the next three.'],['c0 boom c2','Tap a card to move it to the front.'],['c2 c0 boom','Put them back in your new order.']],
 streak:[['me streak','Keep this speedy cat.'],['streak 🛡️ boom','It lets you hold one Exploding Kitten.'],['streak ➡️ them 💥','If you lose this cat, the kitten goes boom!']],
 super:[['me 1️⃣ 2️⃣ 3️⃣','Lots of turns?'],['⏭️ ⏭️ ⏭️','Skip them all.'],['them ⭐','Now it’s their turn.']],
 five:[['me 🔍','Peek at the next five.'],['c0 c3 boom c2 c1','Look carefully.'],['back back back back back','Put them back in the same order.']],
 alter5:[['👀 5️⃣','Look at the next five.'],['boom c1 c3 c4 c0','Tap a card to move it to the front.'],['c0 c4 c3 c1 boom','Choose the order you like.']],
 swap:[['c1 back c3','The top and bottom cards...'],['⬆️ 🔄 ⬇️','...switch places.'],['c3 back c1','No peeking!']],
 garbage:[['me back','Choose a card to give up.'],['back pile back','You both put one in the pile.'],['pile 🔀','Mix them all up.']],
 bomb:[['pile 🔀','Mix the pile.'],['boom ⬆️ pile','Any Exploding Kittens in there go on top.'],['me ⏭️','Finish one turn without drawing.']],
 mark:[['them back back','One of their cards...'],['🔍 c4','...turns picture up.'],['them c4 back','You can see it until it leaves their hand.']],
 curse:[['them 💤','Make their cards go to sleep.'],['back back back','They have to pick without peeking.'],['them ☀️','A safe draw wakes them up.']],
 bark:[['bark 🔍 bark','Find the other barking kitten.'],['them bark 💥','If they have it, they need a Defuse.'],['me bark ⚠️','If nobody has it yet, you could get caught later!']],
 now:[['them ⭐','Even on their turn, between plays...'],['🔍 3️⃣','...peek at the next three.'],['c4 🔄 c2','Put them in any order.']],
 tower:[['me tower','Guard your hand with the tower.'],['them ⬅️ tower','They steal from the tower instead.'],['6️⃣ back','It has six cards to protect you.']],
 take:[['them ⬅️ pile','When they draw their next card...'],['them ➡️ me','...it comes to you.'],['boom ⚠️','Watch out! It could explode.']],
 pot:[['me c0 ➡️ pile','Put a card on top.'],['them c2 ➡️ pile','They put one on top of yours.'],['c2 c0','Their card comes up first.']],
 bury:[['👀 back','Peek at the top card.'],['back ↘ pile','Hide it anywhere in the pile.'],['me 🏁','That ends one turn.']],
 personal:[['me ⭐','You take three turns yourself.'],['1️⃣ 2️⃣ 3️⃣','This turn counts as the first.'],['me ❗','Watch out! Attacks can add up.']],
 share:[['👀 3️⃣','Peek at the next three.'],['c3 🔄 c0','Put them in any order.'],['them 👀','The other player gets to see them too.']]
}
families.forEach((_,i)=>{
 const k='c'+i
 stories[k]=[[k+' 🔍','Find another cat like me.'],[k+' '+k,'Play two together.'],['them ➡️ me','Steal a surprise card.']]
})
function spoken(k){
 return plainName(k)+'. '+stories[k].map(s=>s[1].replaceAll('...','')).join(' ')
}
const symbols={
 quiet:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
 play:'<path d="m6 4 13 8-13 8z" fill="currentColor"/>',
 done:'<path d="M3 12l6 6L21 5" stroke-width="3.5"/>',
 draw:'<rect x="4" y="3" width="12" height="16" rx="2"/><path d="M13 10h8m-4-4 4 4-4 4M7 22h12"/>',
 hear:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8M19 4q8 8 0 16"/>',
 phones:'<path d="M3 15v-4a9 9 0 0 1 18 0v4"/><rect x="3" y="12" width="5" height="9" rx="2" fill="currentColor"/><rect x="16" y="12" width="5" height="9" rx="2" fill="currentColor"/>',
 movie:'<rect x="2" y="3" width="20" height="18" rx="4"/><path d="m10 8 6 4-6 4z" fill="currentColor"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
 hide:'<path d="M2 12q10 14 20 0M5 15l-2 3m8-1v4m7-6 3 3"/>',
 see:'<path d="M1 12q11-15 22 0-11 15-22 0z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 repeat:'<path d="M20 9a8 8 0 1 0 0 6M20 3v6h-6"/>',
 shield:'<path d="M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5z" fill="currentColor"/>',
 bolt:'<path d="M14 2 5 13h6l-2 9 10-12h-6z" fill="currentColor"/>',
 jump:'<path d="m4 5 7 7-7 7M12 5l7 7-7 7" stroke-width="4"/>',
 swirl:'<path d="M4 8h12M12 4l4 4-4 4M20 16H8m4-4-4 4 4 4" stroke-width="3.200"/>',
 alert:'<path d="M12 4v9M12 19v.1" stroke-width="5"/>',
 star:'<path d="m12 2 3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z" fill="currentColor"/>',
 bulb:'<path d="M8.500 16.500C8.500 14 5.500 13 5.500 9a6.500 6.500 0 0 1 13 0c0 4-3 5-3 7.500zM9.500 21h5"/>',
 words:'<path d="M2 19 7 5l5 14M4 14h6M21 10v9M21 14.500a3.300 4 0 1 1-6.600 0 3.300 4 0 1 1 6.600 0" stroke-width="2.600"/>',
 sums:'<path d="M12 4v16M4 12h16" stroke-width="4"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4.5"/>',
 gear:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l2.800 2.800m8.400 8.400L19 19M19 5l-2.800 2.800M7.800 16.200 5 19" stroke-width="3"/>',
 ask:'<path d="M8 8a4.500 4.500 0 1 1 6 4.200q-2 .8-2 3" stroke-width="3.200"/><path d="M12 20v.1" stroke-width="4"/>',
 home:'<path d="M3 11.500 12 4l9 7.500M6 10v10h12V10" /><path d="M10 20v-5h4v5"/>',
 grab:'<path d="M12 21V8M6 13l6-6 6 6M4 3h16"/>',
 hand:'<path d="M7 12V6a1.600 1.600 0 0 1 3.200 0V4a1.600 1.600 0 0 1 3.200 0v2a1.600 1.600 0 0 1 3.200 0v3a1.500 1.500 0 0 1 3 0v5.500C19.600 19 17 22 13 22c-3.500 0-5-1.500-6.500-4L3.300 13.200a1.600 1.600 0 0 1 2.700-1.700z" fill="currentColor" stroke-width="1"/>',
 chart:'<path d="M5 20v-7M12 20V4M19 20v-11" stroke-width="4"/>',
 moon:'<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z" fill="currentColor"/>',
 next:'<path d="m9 5 7 7-7 7" stroke-width="3"/>'
}
function controlIcon(text){
 const key=({Look:'see',Hide:'hide',Play:'play',OK:'done',Done:'done',Give:'done',Draw:'draw','Nope!':'hand','Nope?':'hand',Steal:'grab','Ask for a card':'ask',Home:'home','Play again':'repeat','New game':'repeat',Continue:'play'})[text]
 return key?'<span class="cue">'+icon(key)+'</span>':''
}
function icon(s){
 return '<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+symbols[s]+'</svg>'
}
let helper=null,voice=null,playing=null,audioTimer=0
const synth=window.speechSynthesis
function localEnglish(){
 const list=synth?.getVoices().filter(v=>v.localService&&/^en(-|_|$)/i.test(v.lang))||[]
 return list.find(v=>v.default)||list[0]
}
localEnglish()
function stopTalking(){
 clearTimeout(audioTimer)
 const old=playing
 playing=null
 for(const w of document.querySelectorAll('.w.now'))w.classList.remove('now')
 if(old){
  if(old.warm)warmVoice.stop().catch(()=>{})
  else synth?.cancel()
  if(!old.button)return
  old.button.classList.remove('talking')
  old.button.innerHTML=old.label
  old.button.setAttribute('aria-label',old.aria)
 }
}
function closeHelp(){
 stopTalking()
 if(helper){helper.close();helper.remove();helper=null}
}
function resetVoice(){
 voice=null;closeHelp()
}
function panel(p,markup){
 closeHelp()
 helper=document.createElement('dialog')
 helper.className='helper'+seat(p)
 helper.addEventListener('click',e=>{if(e.target===helper)closeHelp()})
 helper.innerHTML=markup
 helper.tabIndex=-1
 helper.addEventListener('cancel',e=>{e.preventDefault();closeHelp()})
 document.body.append(helper)
 helper.showModal();helper.focus()
}
// Claude's own voice, where the viewer offers it. If it can't speak, this device's voice does,
// unless the grown-up turned reading aloud off.
function sayWarmly(text,chosen,button,done,failed,words){
 const current={warm:true,button,label:button.innerHTML,aria:button.getAttribute('aria-label')||button.innerText}
 playing=current;button.classList.add('talking');button.innerHTML=icon('stop')
 button.setAttribute('aria-label','Stop reading')
 warmVoice.speak(text,{language:'en',rate:.95}).then(()=>{if(playing===current){stopTalking();done?.()}},e=>{
  if(playing!==current)return
  playing=null;current.warm=false;playing=current;stopTalking()
  if(e?.code==='stopped')return
  warmVoice=null
  if(e?.code!=='not_granted')say(text,chosen,button,done,failed,words)
 })
}
function say(text,chosen,button,done,failed,words=[]){
 silence()
 stopTalking()
 if(warm())return sayWarmly(text,chosen,button,done,failed,words)
 if(!chosen||!synth||!window.SpeechSynthesisUtterance)return failed()
 const u=new SpeechSynthesisUtterance(text)
 u.voice=chosen;u.lang=chosen.lang;u.rate=.89
 const current={u,button,label:button.innerHTML,aria:button.getAttribute('aria-label')||button.innerText}
 playing=current;button.classList.add('talking');button.innerHTML=icon('stop')
 button.setAttribute('aria-label','Stop reading')
 function end(ok){
  if(playing!==current)return
  stopTalking()
  if(ok)done?.()
  else failed()
 }
 follow(u,words)
 u.onend=()=>end(true)
 u.onerror=()=>end(false)
 audioTimer=setTimeout(()=>end(false),30000)
 try{synth.speak(u)}catch{end(false)}
}
// Settings and pause are the same sheet, so there is only one place to look.
function settings(){
 const playingNow=game&&phase!=='menu'
 panel(playingNow?viewer:0,`<div class="sheet">
 <header><h2>${playingNow?'Paused':'Settings'}</h2>${closeButton()}</header>
 ${playingNow?`<div class="stack">${btn('Continue','closeHelp()','go big')}
 <div class="row"><button id="again" class="plain" onclick="newGame(this)">${controlIcon('New game')}New game</button>${btn('Home','menu()','plain')}</div></div>`:''}
 <div class="list">
 <button id="effects" role="switch" aria-checked="${soundOn}" onclick="toggleEffects(this)">${icon('hear')}<span>Sounds</span><i class="switch"></i></button>
 ${playingNow&&game.solo?'':`<button id="audioSetup" onclick="setupAudio()">${icon('phones')}<span>Headphones</span><em>${voice?'On':'Off'}</em>${icon('next')}</button>`}
 ${playingNow?`<button onclick="nap()">${icon('moon')}<span>Cat nap</span>${icon('next')}</button>`:''}
 ${['words','sums','ideas'].map(x=>`<button role="switch" aria-checked="${practice[x]}" onclick="togglePractice('${x}',this)">${icon(x==='ideas'?'bulb':x)}<span>${{words:'Word',sums:'Number',ideas:'Idea'}[x]} challenges</span><i class="switch"></i></button>`).join('')}
 ${playingNow?'':levelPicker('sums')+levelPicker('words')+tutorRow()}
 ${playingNow?'':`<button onclick="progress()">${icon('chart')}<span>Progress</span>${icon('next')}</button><button onclick="closeHelp();guide()">${icon('ask')}<span>How to play</span>${icon('next')}</button>`}
 </div></div>`)
}
// Two taps to throw away a round. No system pop-up in the middle of the table.
function newGame(button){
 if(button.dataset.sure)return start()
 button.dataset.sure='1'
 button.className='stop'
 button.textContent='Tap again to restart'
}
function closeButton(){
 return `<button class="corner" aria-label="Close" onclick="closeHelp()">${icon('close')}</button>`
}
function setupAudio(){
 const p=game&&phase!=='menu'?viewer:0
 resetVoice()
 panel(p,`<div class="sheet soundSettings"><header><h2>Headphones</h2>${closeButton()}</header>
 <p>The child can hear what a card does. Connect headphones first so the iPad speaker doesn’t give it away.</p>
 <button id="tryVoice" class="draw big">${icon('hear')} Play greeting</button>
 <p id="testResult" role="status">Then tap the green check if only the child heard it.</p>
 <button id="verified" class="go big" hidden>${icon('done')} Only the child heard it</button></div>`)
 const test=helper.querySelector('#tryVoice'),yes=helper.querySelector('#verified'),note=helper.querySelector('#testResult')
 test.onclick=()=>{
  yes.hidden=true;yes.onclick=null
  if(playing){stopTalking();note.textContent='Tap Play greeting to try again.';return}
  const v=localEnglish()
  // Some iPads play speech without firing the end event. Confirm by touch.
  note.textContent='Did it play in the headphones and nowhere else?'
  yes.hidden=false
  yes.onclick=()=>{voice=v;settings()}
  say('Hello! If only you can hear me, tap the big green check mark.',v,test,null,()=>{
   yes.hidden=true;yes.onclick=null
   note.textContent='Couldn’t finish the greeting. Try again, or use the movie button for silent help.'
  })
 }
}
// With another person at the table, speech waits for the headphone check. A child
// playing alone has nobody to hide cards from, so it plays straight away.
const alone=()=>!!game?.solo&&phase!=='menu'
function listen(k,button){
 if(playing?.button===button){stopTalking();return}
 const silent=note=>{
  voice=null;movie(k)
  helper.querySelector('.hear')?.remove()
  helper.querySelector('footer .go').insertAdjacentHTML('beforebegin','<span class="silentNote">'+icon('phones')+' '+note+'</span>')
 }
 const chosen=voice||alone()&&localEnglish()
 // A tap during a shared round cannot enable speech or play audio through speakers.
 if(!chosen)return silent(alone()?'No voice on this iPad':'Turn on Headphones in Settings')
 const v=synth?.getVoices().find(x=>x.localService&&x.voiceURI===chosen.voiceURI&&x.lang===chosen.lang)
 // Read exactly the words on screen, so eyes and ears stay together.
 const bubble=button.closest('.tip')
 say(bubble&&phase==='hand'?plainName(k)+'. '+tip(k):spoken(k),v,button,null,()=>silent(alone()?'No voice played':'No voice played. Try the headphone test again.'),
  (bubble||button.closest('.theater'))?.querySelectorAll('.w'))
}
function tile(token,p){
 if(token==='me'||token==='them'){
  const who=token==='me'?p:game?.solo?(p?0:rivals(0)[0]??1):1-p
  return '<span class="actor '+(token==='me'?'self':'')+'">'+face(who)+'<b>'+names[who]+'</b></span>'
 }
 if(token==='back'||token==='pile')return '<span class="prop '+token+'Tile">'+paw+'</span>'
 if(artKeys.includes(token))return '<span class="prop prop-'+token+'">'+art(token)+'</span>'
 const count=token.match(/^(\d)\uFE0F?\u20E3$/)
 return '<span class="'+(count?'count':'sign')+'">'+(count?count[1]:token)+'</span>'
}
function movie(k,p=phase==='menu'?0:viewer){
 const beats=k==='rev'&&alone()&&alive().length>2?[['me 🔄 them','Now the turns go the other way.'],...stories.rev.slice(1)]:stories[k]
 panel(p,`<div class="theater"><header>${card(k)}<h2>${namePlate(k)}</h2>${closeButton()}</header>
 <div class="story">${beats.map(([tokens,line],i)=>'<div class="beat" style="--step:'+i+'"><div class="scene">'+tokens.split(' ').map(x=>tile(x,p)).join('')+'</div><p>'+wordy(line)+'</p></div>').join('')}</div>
 <footer><button class="plain round" aria-label="Replay" onclick="movie('${k}',${p})">${icon('repeat')}</button>
 ${p===1||alone()&&localEnglish()?soundButton(k):''}
 <button class="go big" onclick="closeHelp()">${icon('done')} Got it</button></footer></div>`)
}
function soundButton(k){
 return `<button type="button" class="hear round" aria-label="Read ${title(k)} aloud" onclick="listen('${k}',this)">${icon('hear')}</button>`
}
function helpButtons(k){
 return `<div class="assist"><button class="watch round" aria-label="Watch ${title(k)}" onclick="movie('${k}')">${icon('movie')}</button>${(alone()?localEnglish():viewer===1&&voice)?soundButton(k):''}</div>`
}
function addCardHelp(){
 for(const face of app.querySelectorAll('.peekFace>.card[data-face],.dialog .body .card[data-face]')){
  if(face.closest('.requestFan,.winner'))continue
  const wrap=document.createElement('div')
  wrap.className='readable'
  face.replaceWith(wrap);wrap.append(face)
  wrap.insertAdjacentHTML('beforeend',helpButtons(face.dataset.face))
 }
}
navigator.mediaDevices?.addEventListener?.('devicechange',resetVoice)
window.addEventListener('pagehide',()=>{resetVoice();hideSecrets()})
