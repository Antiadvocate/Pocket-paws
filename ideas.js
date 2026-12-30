// Imagine challenges have no wrong answers. The child says three ideas out loud and
// taps a paw for each. Then there is Cat nap, a quiet place to breathe that is never part of the game.
const oddThings=['a giant sock','a ladder','a cardboard box','a rubber duck','a very long rope','an umbrella','a spoon as big as a car','a bag of feathers','a hundred balloons','a broken clock','a wheel','a blanket','a bucket','a whistle no person can hear','a pair of roller skates','a pile of pillows','a magnet','a tiny door','a jar of glitter','a banana costume']
const oddJobs=['reach the moon','cheer up a sad dragon','cross a river without getting wet','surprise a friend','wake a sleeping giant kindly','catch a runaway pancake','hide an elephant','send a message to a fish','keep a snowman cool in summer','get a kite out of a tree','teach a robot to laugh','move a piano up a hill','find a lost shadow','throw a party for ants','make a rainy day fun','stop a cat from stealing socks']
const whatIfs=['cats ran the school','it rained soup','you could talk to trees','everyone had a tail','shoes could walk by themselves','night lasted a whole week','the floor was a trampoline','your toys woke up at bedtime','you were as small as a button','clouds were soft enough to sit on','dogs could drive buses','nobody could say the word no','colors had a taste','you found a door inside a tree','every wish came out a bit wrong','the sea was made of jelly','pets went to work and people stayed home','you could rewind one minute']
const makes=['a new holiday','a new animal','a sport for cats','a sandwich nobody has ever made','a machine that helps at bedtime','a hat with a secret power','a new planet','a shop that sells something strange','a kinder way for a game to end','a vehicle for a snail','a monster who is shy','a musical instrument made from kitchen things']
const alikes=['a cloud','a spoon','a cat','a bridge','a book','a tree','a shoe','a song','a pizza','a river','a clock','a pillow','a spider','a birthday']
const sparks=['What if it were tiny? What if it were giant?','What would a cat do? What would a robot do?','Think of the silliest way first. Silly ideas help!','Where could it be? Who else is there?','What would make a friend laugh?','Close your eyes and picture it. What do you see?','What if you turned it upside down?']
const ideaMakers=[
 ()=>`How could you use ${pickOne(oddThings)} to ${pickOne(oddJobs)}?`,
 ()=>`What could happen if ${pickOne(whatIfs)}?`,
 ()=>`Invent ${pickOne(makes)}. Tell three things about it.`,
 ()=>{const [a,b]=some3(alikes);return `How are ${a} and ${b} the same?`},
 ()=>{const [a]=some3(cats),[x,y]=some3(oddThings);return `Make up a story about ${a}, ${x} and ${y}. What happens?`},
 ()=>{const [a,b]=some3(cats),x=pickOne(items);return `${a} and ${b} both want the same ${x}. How could they both be happy?`},
 ()=>`Invent a new card for this game. What is it called, and what does it do?`
]
function nextIdea(){
 let ask
 // The kinds with the most to mix come up more often.
 for(let i=0;i<20;i++){ask=pickOne([...ideaMakers,ideaMakers[0],ideaMakers[0],ideaMakers[4],ideaMakers[4]])();if(!skill.recent.includes(ask))break}
 return {kind:'ideas',topic:'Imagine',ask,said:'',hint:pickOne(sparks),ideas:0,help:0,done:''}
}
const pawsNeeded=3
function ideaView(q){
 return '<div class="question">'+readButton('question')+'<p>'+wordy(q.ask)+'</p></div>'+
  '<div class="nudge">'+(q.done?'<p>'+wordy('Great imagining!')+'</p>':q.help?readButton('hint')+'<p>'+wordy(q.hint)+'</p>':'<p>'+wordy('Every idea counts. Say one out loud, then tap a paw.')+'</p><button class="plain hintButton" onclick="showSpark()">'+icon('bulb')+'Spark</button>')+'</div>'+
  '<div class="ideaPaws">'+Array.from({length:pawsNeeded},(_,i)=>'<button class="ideaPaw '+(i<q.ideas?'got':'')+'" aria-label="Idea '+(i+1)+(i<q.ideas?', done':'')+'" onclick="gotIdea()"'+(i===q.ideas&&!q.resting?'':' disabled')+'>'+paw+'</button>').join('')+'</div>'
}
function showSpark(){
 task.quiz.help=1;render()
 const button=app.querySelector('.nudge .hear')
 if(button)readQuiz('hint',button)
}
// The next paw wakes up after a moment, which leaves room to think of another idea.
function gotIdea(){
 const g=game,q=g.quiz,current=task
 if(!q||q.done||q.resting)return
 q.ideas++;fx('grab')
 if(q.ideas<pawsNeeded){
  q.resting=true;render()
  setTimeout(()=>{q.resting=false;if(task===current&&!playing)render();else if(task===current)app.querySelectorAll('.ideaPaw')[q.ideas].disabled=false},2500)
  return
 }
 record(q);q.done='won';g.challenged=true;g.quiz=null;current.actions=[];render()
 fx('saved',0,1,.7)
 setTimeout(()=>{if(task===current&&game===g)prize()},1100)
}
// In for four, out for six, for as long as they like. Nothing to win, count or finish.
function nap(){
 stopTalking()
 panel(game&&phase!=='menu'?viewer:0,'<div class="sheet nap"><header><h2>Cat nap</h2>'+closeButton()+'</header><div class="napCat"><i></i>'+art('c0')+'</div><p class="breath"><span>Breathe in…</span><span>and slowly out…</span></p><p class="napNote">'+wordy('Breathe with the cat. Stay as long as you like.')+'</p><button class="go big" onclick="closeHelp()">'+icon('done')+' I feel ready</button></div>')
}
