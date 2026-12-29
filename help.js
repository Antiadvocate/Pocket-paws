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
 target:[['me 👈 👉 them','Pick either player.'],['1️⃣ 2️⃣','They take two turns.'],['➕ 2️⃣','Add those to any attack turns left.']],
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
 const name=title(k).replace(/ ×\d/,'').replace(' (Curse)','')
 return name+'. '+stories[k].map(s=>s[1].replaceAll('...','')).join(' ')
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
 repeat:'<path d="M20 9a8 8 0 1 0 0 6M20 3v6h-6"/>'
}
function controlIcon(text){
 const key=({'Show hand':'see','Reveal':'see','Hide':'hide','Play card':'play','Play Barking Kitten':'play','Continue':'done','Done':'done','Allow':'done','Choose this card':'done','Draw':'draw'})[text]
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
 if(old){
  synth.cancel()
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
 const b=document.querySelector('#audioSetup')
 if(b)b.innerHTML=icon('phones')+' Eli’s audio'
}
function panel(p,markup){
 closeHelp()
 helper=document.createElement('dialog')
 helper.className='helper'+seat(p)
 helper.innerHTML=markup
 helper.addEventListener('cancel',e=>{e.preventDefault();closeHelp()})
 document.body.append(helper)
 helper.showModal()
}
function say(text,chosen,button,done,failed){
 silence()
 stopTalking()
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
 u.onend=()=>end(true)
 u.onerror=()=>end(false)
 audioTimer=setTimeout(()=>end(false),30000)
 try{synth.speak(u)}catch{end(false)}
}
function setupAudio(p=0){
 resetVoice()
 panel(p,`<div class="soundSettings"><div class="helperTitle">${icon('phones')} Eli’s headphones</div>
 <p>Connect Eli’s headphones first. If they disconnect, the iPad speaker could give away a card.</p>
 <p id="testResult" role="status">Tap Play greeting, then tap the green check if only Eli hears it. No microphone needed.</p>
 <div class="row"><button id="tryVoice" class="gold">${icon('hear')} Play greeting</button>
 <button class="soft" onclick="resetVoice()">Stay silent</button></div>
 <button id="verified" hidden><span aria-hidden="true">✓</span> Only Eli heard it</button>
 <button class="corner" aria-label="Close" onclick="closeHelp()">${icon('close')}</button></div>`)
 const test=helper.querySelector('#tryVoice'),yes=helper.querySelector('#verified'),note=helper.querySelector('#testResult')
 test.onclick=()=>{
  yes.hidden=true;yes.onclick=null
  if(playing){stopTalking();note.textContent='Tap Play greeting to try again.';return}
  const v=localEnglish()
  // Some iPads play speech without firing the end event. Confirm by touch.
  note.textContent='Tap the green check only if the greeting plays through Eli’s headphones alone.'
  yes.hidden=false
  yes.onclick=()=>{
   voice=v;closeHelp()
   const b=document.querySelector('#audioSetup')
   if(b)b.innerHTML=icon('phones')+' Audio on'
  }
  say('Hello, Eli! If only you can hear me, tap the big green check mark.',v,test,null,()=>{
   yes.hidden=true;yes.onclick=null
   note.textContent='Couldn’t finish the greeting. Try again or use the movie button for silent help.'
  })
 }
}
function listen(k,button){
 if(playing?.button===button){stopTalking();return}
 if(!voice){
  // A tap during a round cannot enable speech or play audio through speakers.
  movie(k)
  helper.querySelector('.hear').outerHTML='<span class="silentNote">'+icon('phones')+' Set up Eli’s audio on the main menu</span>'
  return
 }
 const v=synth?.getVoices().find(x=>x.localService&&x.voiceURI===voice.voiceURI&&x.lang===voice.lang)
 say(spoken(k),v,button,null,()=>{voice=null;listen(k,button);helper.querySelector('.silentNote').textContent='No voice played. Try the headphone test again.'})
}
function tile(token,p){
 if(token==='me'||token==='them'){
  const who=token==='me'?p:1-p
  return '<span class="actor '+(token==='me'?'self':'')+'">'+art(who?'c2':'c1')+'<b>'+names[who]+'</b></span>'
 }
 if(token==='back'||token==='pile')return '<span class="prop '+token+'Tile">'+paw+'</span>'
 if(artKeys.includes(token))return '<span class="prop prop-'+token+'">'+art(token)+'</span>'
 return '<span class="sign">'+token+'</span>'
}
function movie(k){
 const p=viewer
 panel(p,`<div class="theater"><header><div class="filmBadge">${art(k)}</div><h2>${title(k)}</h2>
 <button class="corner" aria-label="Close" onclick="closeHelp()">${icon('close')}</button></header>
 <div class="story">${stories[k].map(([tokens,line],i)=>'<div class="beat" style="--step:'+i+'"><div class="scene">'+tokens.split(' ').map(x=>tile(x,p)).join('')+'</div><p>'+line+'</p></div>').join('')}</div>
 <footer><button aria-label="Replay" onclick="movie(\'${k}\')">${icon('repeat')}</button>
 ${p===1?soundButton(k):''}
 <button class="gold" aria-label="Done" onclick="closeHelp()">✓</button></footer></div>`)
}
function soundButton(k){
 return `<button type="button" class="hear" aria-label="Read ${title(k)} to Eli" onclick="listen('${k}',this)">${icon('hear')}</button>`
}
function addCardHelp(){
 for(const face of app.querySelectorAll('.peekFace .card[data-face],aside .card[data-face],.dialog .body .card[data-face]')){
  if(face.closest('.requestFan'))continue
  const k=face.dataset.face
  const wrap=document.createElement('div')
  wrap.className='readable'
  face.replaceWith(wrap);wrap.append(face)
  wrap.insertAdjacentHTML('beforeend',`<div class="assist">
   <button class="watch" aria-label="Watch ${title(k)}" onclick="movie('${k}')">${icon('movie')}</button>
   ${viewer===1?soundButton(k):''}</div>`)
  const caption=wrap.closest('aside')?.querySelector('.explain')
  if(caption)caption.append(wrap.querySelector('.assist'))
 }
}
navigator.mediaDevices?.addEventListener?.('devicechange',resetVoice)
window.addEventListener('pagehide',()=>{resetVoice();hideSecrets()})
