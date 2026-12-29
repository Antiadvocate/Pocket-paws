// What the challenges teach, easiest first. Each topic has two steps, and a new idea
// opens with a short worked example. `pic` is rows of paws, [[count,style],…], for examples
// and for seeing the answer afterwards. `aid` is the help picture from pictures.js, which
// never shows enough to count the answer.
const between=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
const pickOne=a=>a[randomIndex(a)]
const groups=(n,each)=>Array.from({length:n},()=>[[each]])
// Names and things are mixed fresh each time, so there is nothing to learn by heart.
const cats=['Toast','Mint','Cloud','Berry','Pickle','Olive','Biscuit','Pepper','Ziggy','Waffle']
const things=['fish','toys','treats','shells','stickers','marbles','buttons','acorns','feathers','stars','berries','coins','socks','kites','balls']
const some3=list=>shuffle([...list]).slice(0,3)
// Three close choices, in order, with any likely slip offered first. The right one is
// equally likely to be the smallest, middle or biggest, so there is no trick to guessing.
const numbers=(answer,...slips)=>choices(answer,slips)
function choices(answer,slips,least=1){
 const near=shuffle([1,-1,2,-2,...(answer>20?[10,-10]:[])].map(d=>answer+d))
 const wrong=[...new Set([...shuffle(slips),...near])].filter(n=>n>=least&&n!==answer)
 const low=wrong.filter(n=>n<answer),high=wrong.filter(n=>n>answer),below=Math.min(low.length,between(0,2))
 return {answer,options:[...low.slice(0,below),answer,...high.slice(0,2-below)].sort((x,y)=>x-y)}
}
const plus=(a,b,plain=true)=>{const [A,B]=some3(cats),t=pickOne(things);return {ask:pickOne([
  `${A} has ${a} ${t}. ${B} gives ${A} ${b} more. How many ${t} now?`,
  `${A} found ${a} ${t}. Then ${A} found ${b} more. How many ${t} now?`,
  `${A} has ${a} ${t} and ${B} has ${b}. How many ${t} do they have together?`,
  `There are ${a} ${t} in a box. ${A} drops in ${b} more. How many are in the box?`,
  `${A} won ${a} ${t} today and ${b} yesterday. How many ${t} in all?`,
  `${a} birds sat on a wall. Then ${b} more came. How many birds now?`,
  `${A} walked ${a} steps, then ${b} more. How many steps in all?`]),
 show:`${a} + ${b} = ?`,said:`What is ${a} plus ${b}?`,plain,...numbers(a+b),
 hint:b>10?`First add 10. That makes ${a+10}. Then add ${b-10} more.`:`Start at ${a}. Count up ${b}.`,aid:{type:'line',from:a,hops:jumps(a,b)},pic:a+b<=20&&[[[a],[b,'more']]]}}
const minus=(a,b,plain=true)=>{const [A,B]=some3(cats),t=pickOne(things);return {ask:pickOne([
  `${A} had ${a} ${t} and gave ${b} to ${B}. How many are left?`,
  `${A} had ${a} ${t}. Then ${A} lost ${b}. How many are left?`,
  `There were ${a} ${t} in a bag. ${A} took out ${b}. How many are still in the bag?`,
  `${A} saw ${a} birds. Then ${b} flew away. How many are left?`,
  `${A} has ${a} ${t}. ${B} has ${b} fewer. How many does ${B} have?`,
  `A book has ${a} pages. ${A} has read ${b}. How many pages are left?`,
  `${a} cats were on the bus. Then ${b} got off. How many cats are left?`]),
 show:`${a} − ${b} = ?`,said:`What is ${a} minus ${b}?`,plain,...numbers(a-b),
 hint:b>10?`First take away 10. That makes ${a-10}. Then take away ${b-10} more.`:`Start at ${a}. Count back ${b}.`,aid:{type:'line',from:a,hops:jumps(a,-b)},pic:a<=20&&[[[a-b],[b,'less']]]}}
const times=(a,b,plain=true)=>{const A=pickOne(cats),t=pickOne(things);return {ask:pickOne([
  `There are ${a} cats. Each cat has ${b} ${t}. How many ${t} in all?`,
  `${A} has ${a} bags. Each bag has ${b} ${t}. How many ${t} in all?`,
  `${A} finds ${b} ${t} every day for ${a} days. How many ${t} is that?`,
  `${A} plants ${a} rows of flowers with ${b} in each row. How many flowers?`,
  `A shelf holds ${b} books. ${A} fills ${a} shelves. How many books?`,
  `${a} boats sail by. Each boat has ${b} cats on it. How many cats?`]),
 show:`${a} × ${b} = ?`,said:`What is ${a} times ${b}?`,plain,...numbers(a*b,a*b+b,a*b-b,a+b),
 hint:a>5?`5 times ${b} is ${5*b}. Then add ${a-5} more ${a===6?'group':'groups'} of ${b}.`:`Count by ${b}. Do it ${a} times.`,aid:a<=5&&b<=12?{type:'bags',n:a,each:b}:{type:'split',rows:b,cols:a>5?[5,a-5]:[1,a-1]},pic:a<=5&&b<=6&&groups(a,b)}}
function matching(){
 const p=kidSeat(),r=rivals(p)[0],a=game.hands[p].length,b=game.hands[r].length
 return a>1&&b>1&&a+b<=20&&{...plus(a,b),ask:`You have ${a} cards. ${game.solo?names[r]:'The other player'} has ${b} cards. How many together?`}
}
const sumTopics=[
 {name:'Adding',make:s=>s?plus(between(4,9),between(2,5)):plus(between(2,7),between(1,3))},
 {name:'Taking away',make:s=>s?minus(between(6,12),between(2,5)):minus(between(4,9),between(1,3))},
 {name:'Bigger adding',make:s=>s&&Math.random()<.4&&matching()||plus(between(6,11),between(s?5:3,s?9:6))},
 {name:'Bigger taking away',make:s=>minus(between(11,s?20:15),between(s?5:3,s?9:6))},
 {name:'Missing numbers',
  lesson:{text:'Toast has 3 fish but wants 5. Count up from 3 to get to 5. That takes 2 more.',show:'3 + 2 = 5',said:'3 plus 2 is 5.',pic:[[[3],[2,'more']]]},
  make(s){
   const a=between(s?5:2,s?11:7),b=between(2,s?8:5),A=pickOne(cats),t=pickOne(things)
   return s?{ask:pickOne([`${A} had some ${t} and gave away ${b}. Now ${A} has ${a}. How many ${t} were there at the start?`,`Some cats were on a bus. Then ${b} got off, and ${a} were left. How many cats were there at first?`,`${A} took ${b} ${t} out of a full box. Now ${a} are left in it. How many were in the full box?`]),show:`? − ${b} = ${a}`,said:`What number, minus ${b}, is ${a}?`,plain:true,...numbers(a+b,Math.abs(a-b)),hint:`Put the ${b} back. Start at ${a} and count up ${b}.`,aid:{type:'line',from:a,hops:jumps(a,b)},pic:[[[a],[b,'more']]]}
    :{ask:pickOne([`${A} has ${a} ${t} but wants ${a+b}. How many more does ${A} need?`,`${A} had ${a} ${t}. ${A} found some more and now has ${a+b}. How many did ${A} find?`,`A game needs ${a+b} cats. Only ${a} are here. How many more must come?`]),show:`${a} + ? = ${a+b}`,said:`${a} plus what number is ${a+b}?`,plain:true,...numbers(b,a+b),hint:`Start at ${a}. Count up until you get to ${a+b}.`,aid:{type:'line',from:a,hops:['?'],marks:[a+b]},pic:[[[a],[b,'more']]]}
  }},
 {name:'Number patterns',
  lesson:{text:'These numbers go up by 2 every time. So the next one is 2 more than 6.',show:'2, 4, 6, 8',said:'2, 4, 6, 8.'},
  make(s){
   const by=pickOne(s?[3,4,6,10]:[2,5,10]),down=s>0&&Math.random()<.4,from=down?by*4+between(0,5):s?between(1,9):by*between(0,3),step=down?-by:by
   const row=[0,1,2,3].map(i=>from+i*step),answer=row.pop()
   return {ask:pickOne(['What number comes next?','Find the jump. What comes next?',`${pickOne(cats)} is counting in jumps. What comes next?`]),show:row.join(', ')+', ?',said:row.join(', ')+', what?',plain:true,...numbers(answer,answer+step>=0?answer+step:answer+1),hint:`Look at ${row[0]} and ${row[1]}. How big is the jump? Do the same jump from ${row[2]}.`,aid:{type:'line',from:row[0],hops:['?','?','?'],marks:row.slice(1)}}
  }},
 {name:'Equal groups',
  lesson:{text:'Here are 3 cats with 2 toys each. That is 2 and 2 and 2, so 6 toys. We can write it a short way.',show:'3 × 2 = 6',said:'3 times 2 is 6.',pic:groups(3,2)},
  make:s=>times(between(2,s?5:4),s?between(3,6):pickOne([2,3,5]))},
 {name:'Sharing',
  lesson:{text:'Here are 6 fish for 3 cats. Each cat gets one, then each cat gets one more. So each cat gets 2.',show:'6 ÷ 3 = 2',said:'6 shared by 3 is 2.',pic:groups(3,2)},
  make(s){
   const n=between(2,s?5:3),each=between(2,s?6:5),all=n*each,A=pickOne(cats),t=pickOne(things)
   return {ask:pickOne([`${A} has ${all} ${t} for ${n} cats. Each cat gets the same. How many does each cat get?`,`${A} puts ${all} ${t} into ${n} bags, the same in each. How many go in one bag?`,`${n} cats find ${all} ${t} and share them fairly. How many for each cat?`]),show:`${all} ÷ ${n} = ?`,said:`What is ${all} shared by ${n}?`,plain:true,...numbers(each,all-n),hint:`Think backwards. ${n} times what number makes ${all}?`,aid:{type:'bowls',all,n},pic:groups(n,each)}
  }},
 {name:'Big adding',
  lesson:{text:'Adding 20 is just two jumps of 10. Start at 34. Jump to 44, then jump to 54.',show:'34 + 20 = 54',said:'34 plus 20 is 54.'},
  make:s=>s?plus(between(14,60),between(11,29)):plus(between(12,69),10*between(2,3))},
 {name:'Big taking away',
  lesson:{text:'Taking away 20 is two jumps back. Start at 54. Jump back to 44, then back to 34.',show:'54 − 20 = 34',said:'54 minus 20 is 34.'},
  make:s=>s?minus(between(35,90),between(11,29)):minus(between(41,99),10*between(2,3))},
 {name:'Halves and quarters',
  lesson:{text:'Half means one of 2 equal parts. Here are 6 treats in 2 equal rows. So half of 6 is 3.',show:'Half of 6 = 3',said:'Half of 6 is 3.',pic:[[[3]],[[3,'more']]]},
  make(s){
   const parts=s?4:2,part=between(2,s?5:9),all=parts*part,word=s?'a quarter':'half',A=pickOne(cats),t=pickOne(things)
   return {ask:s?pickOne([`${A} has ${all} ${t}. A quarter of them are blue. How many are blue?`,`${A} gives away a quarter of ${all} ${t}. How many is that?`,`${all} cats came to a party. A quarter of them wore hats. How many wore hats?`]):pickOne([`${A} has ${all} ${t}. Half of them are red. How many are red?`,`${A} gives half of ${all} ${t} to a friend. How many is that?`,`A path is ${all} steps long. ${A} has walked half. How many steps is that?`]),show:`${s?'A quarter':'Half'} of ${all} = ?`,said:`What is ${word} of ${all}?`,plain:true,...numbers(part,s?2*part:all-2),hint:s?`Cut ${all} in half. Then cut that in half again.`:`What number plus itself makes ${all}?`,aid:{type:'bar',all,parts,take:1},pic:Array.from({length:parts},(_,i)=>[[part,i?'':'more']])}
  }},
 {name:'Times tables',
  lesson:{text:'Use one you know to find one you don’t. 5 groups of 4 is 20. One more group of 4 makes 24.',show:'6 × 4 = 24',said:'6 times 4 is 24.'},
  make:s=>times(between(s?6:3,9),s?between(3,9):pickOne([2,5,10]))},
 {name:'Chance',
  lesson:{text:'A pile has 4 cards, and 1 is a kitten. We say the chance of a kitten is 1 in 4.',show:'1 in 4',said:'1 in 4.',pic:[[[3],[1,'bad']]]},
  make(s){
   if(!s){
    const k=between(1,2),n=between(k+3,10),out=(a,b)=>a+' in '+b
    return {ask:`${pickOne(['A pile has','A shuffled deck has',pickOne(cats)+' has'])} ${n} cards, and ${k===1?'1 is a kitten':k+' are kittens'}. ${pickOne(['What is the chance the top card is a kitten?','You draw one. What is the chance of a kitten?'])}`,answer:out(k,n),options:shuffle([out(k,n),out(k,n-k),out(n-k,n)]),hint:'Say how many kittens. Then say how many cards in all.',pic:[[[n-k],[k,'bad']]]}
   }
   const kind=between(0,2),n=between(3,6);let a,b,hint
   if(kind===0){a=[1,n];b=[1,n+between(3,5)];hint='Both piles have 1 kitten. It hides better in more cards.'}
   else if(kind===1){a=[1,n+2];b=[between(2,3),n+2];hint='Both piles are the same size. Count the kittens.'}
   else {a=[1,n];b=[2,2*n];hint='Cut the pile with 2 kittens into 2 equal parts. What is in each part?'}
   if(Math.random()<.5)[a,b]=[b,a]
   const risk=a[0]*b[1]-b[0]*a[1],say=([k,n],p)=>`Pile ${p} has ${n} cards and ${k===1?'1 kitten':k+' kittens'}.`
   return {ask:`${say(a,'A')} ${say(b,'B')} Which pile is safer?`,answer:risk?risk<0?'Pile A':'Pile B':'The same',options:['Pile A','Pile B','The same'],hint,pic:[a,b].map(([k,n])=>[[n-k],[k,'bad']])}
  }},
 {name:'Two steps',
  lesson:{text:'Some stories take two steps. 2 bags with 3 toys each is 6 toys. Then lose 1 toy, and 5 are left.',show:'2 × 3 − 1 = 5',said:'2 times 3, minus 1, is 5.',pic:groups(2,3)},
  make(s){
   const a=between(2,s?5:3),b=between(3,s?6:5),c=between(1,4),more=Math.random()<.5,A=pickOne(cats),t=pickOne(things),answer=a*b+(more?c:-c)
   return {ask:`${A} has ${a} ${pickOne(['bags','boxes','jars'])} with ${b} ${t} in each. Then ${A} ${more?pickOne(['finds','buys','wins'])+' '+c+' more':pickOne(['loses','gives away','drops'])+' '+c}. How many ${t} now?`,show:`${a} × ${b} ${more?'+':'−'} ${c} = ?`,said:'',plain:!s,...numbers(answer,a*b,a+b+c),hint:`First find ${a} groups of ${b}. Then ${more?'add '+c+' more':'take away '+c}.`,aid:{type:'bags',n:a,each:b,extra:(more?'+ ':'− ')+c},pic:groups(a,b)}
  }},
 {name:'Secret prices',
  lesson:{text:'Two fish cost 10 coins, so one fish is 5 coins. A fish and a toy cost 8 coins. So the toy must be 3 coins.',show:'5 + 3 = 8',said:'5 plus 3 is 8.'},
  make(s){
   const fish=between(2,s?7:5),toy=between(1,s?9:5),n=s?3:2,[x,y]=some3(['hat','toy','kite','cup','book','ball','drum','bell'])
   return {ask:`${s?'Three':'Two'} ${x}s cost ${n*fish} coins. One ${x} and one ${y} cost ${fish+toy} coins. How much is the ${y}?`,...numbers(toy,fish),hint:`First find the price of one ${x}. Then take it away from ${fish+toy}.`}
  }},
 // From here on the numbers keep growing once every topic is done: s goes 0, 1, 2, 3…
 {name:'Covering a floor',
  lesson:{text:'A mat is 3 tiles long and 2 tiles wide. That is 2 rows of 3, so 6 tiles cover it.',show:'3 × 2 = 6',said:'3 times 2 is 6.',pic:groups(2,3)},
  make(s){
   const a=between(3+s,6+2*s),b=between(2+(s>1?s:0),4+s),A=pickOne(cats),t=pickOne(['floor','rug','garden','path','patio'])
   return {ask:`A ${t} is ${a} tiles long and ${b} tiles wide. How many tiles does ${A} need to cover it?`,show:`${a} × ${b} = ?`,said:`What is ${a} times ${b}?`,plain:!s,...numbers(a*b,2*(a+b),a+b),hint:`Think of ${b} rows with ${a} tiles in each row.`,aid:a>10?{type:'split',rows:b,cols:[10,a-10]}:{type:'tiles',a,b},pic:b<=5&&a<=8&&groups(b,a)}
  }},
 {name:'Leftovers',
  lesson:{text:'Share 7 fish between 3 cats. Each cat gets 2, and that uses 6. So 1 fish is left over.',show:'7 − 6 = 1',said:'7 minus 6 is 1.',pic:[[[2]],[[2]],[[2]],[[1,'more']]]},
  make(s){
   const n=between(3,4+s),each=between(2,5+s),left=between(1,n-1),all=n*each+left,A=pickOne(cats),t=pickOne(things)
   return {ask:pickOne([`${A} shares ${all} ${t} fairly between ${n} cats. How many ${t} are left over?`,`${A} packs ${all} ${t} in bags of ${n}. How many ${t} do not fill a bag?`]),...choices(left,[each],0),hint:`Count by ${n}. Stop just before you pass ${all}. How far is it from there?`,aid:{type:'bowls',all,n,spare:true}}
  }},
 {name:'Parts of a group',
  lesson:{text:'Here are 8 treats in 4 equal rows. One row is a quarter. Three rows are three quarters, so that is 6.',show:'Three quarters of 8 = 6',said:'Three quarters of 8 is 6.',pic:[[[2]],[[2]],[[2]],[[2,'less']]]},
  make(s){
   const [top,parts,word,one]=pickOne(s?[[3,4,'Three quarters','one quarter'],[2,3,'Two thirds','one third'],[2,5,'Two fifths','one fifth'],[3,5,'Three fifths','one fifth']]:[[3,4,'Three quarters','one quarter'],[2,3,'Two thirds','one third']]),part=between(2,4+2*s),all=parts*part,A=pickOne(cats),t=pickOne(things)
   return {ask:pickOne([`${A} has ${all} ${t}. ${word} of them are green. How many are green?`,`${all} cats came to play. ${word} of them wore hats. How many wore hats?`,`A path is ${all} steps long. ${A} has walked ${word.toLowerCase()} of it. How many steps is that?`]),show:`${word} of ${all} = ?`,said:`What is ${word.toLowerCase()} of ${all}?`,plain:true,...numbers(top*part,part,all-top),hint:`Split ${all} into ${parts} equal parts to find ${one}. Then take ${top} of them.`,aid:{type:'bar',all,parts,take:top},pic:part<=6&&Array.from({length:parts},(_,i)=>[[part,i<top?'':'less']])}
  }},
 {name:'Which part first?',
  lesson:{text:'When a sum has a plus and a times, do the times part first. 3 times 4 is 12. Then add the 2.',show:'2 + 3 × 4 = 14',said:'2 plus 12 is 14.'},
  make(s){
   const a=between(2,6+3*s),b=between(2,4+s),c=between(2,5+s),less=s>0&&a>b*c
   return {ask:pickOne(['Work this out. Which part comes first?','Take care with the order. What is the answer?',`${pickOne(cats)} wrote this sum. What is the answer?`]),show:`${a} ${less?'−':'+'} ${b} × ${c} = ?`,said:`${a} ${less?'minus':'plus'} ${b} times ${c}.`,plain:true,...numbers(less?a-b*c:a+b*c,(less?a-b:a+b)*c),hint:`Do ${b} times ${c} before anything else.`}
  }},
 {name:'Mystery numbers',
  lesson:{text:'Double my number, then add 1, and you get 7. Go backwards. Take away 1 to get 6. Half of 6 is 3.',show:'3 × 2 + 1 = 7',said:'3 times 2, plus 1, is 7.'},
  make(s){
   const x=between(2,9+3*s),by=s?between(2,3+Math.min(6,s)):2,c=between(1,5+2*s),more=Math.random()<.6||x*by<=c,all=x*by+(more?c:-c)
   return {ask:`I am a secret number. ${by===2?'Double me':`Times me by ${by}`}, then ${more?'add':'take away'} ${c}, and you get ${all}. What number am I?`,show:`? × ${by} ${more?'+':'−'} ${c} = ${all}`,said:'',plain:!s,...numbers(x,x*by),hint:`Go backwards from ${all}. First ${more?'take away':'add'} ${c}. Then share it into ${by} equal parts.`,aid:{type:'steps',chain:['?','× '+by,(more?'+ ':'− ')+c,all]}}
  }},
 {name:'Bigger times',
  lesson:{text:'Split 12 into 10 and 2. Now 3 times 10 is 30, and 3 times 2 is 6. Put them together to get 36.',show:'3 × 12 = 36',said:'3 times 12 is 36.'},
  make(s){
   const a=between(2+Math.min(4,s),Math.max(5+Math.min(4,s*2),s+2)),b=between(11,s?15+4*s:14),tens=10*Math.floor(b/10),ones=b-tens,q=times(a,b)
   return {...q,...numbers(a*b,a*tens,a*b+a,a*b-a),hint:ones?`Split ${b} into ${tens} and ${ones}. Do ${a} times each part, then add them.`:`Do ${a} times ${tens/10}. Then make it ten times bigger.`,aid:ones?{type:'split',rows:a,cols:[tens,ones]}:null,pic:false}
  }},
 {name:'Hundreds',
  lesson:{text:'Add big numbers one part at a time. 100 and 200 is 300. 30 and 40 is 70. Put them together.',show:'130 + 240 = 370',said:'130 plus 240 is 370.'},
  make(s){
   const by=s?1:10,a=by*between(110/by,(300+100*Math.min(6,s))/by),b=by*between(110/by,(200+60*Math.min(6,s))/by),down=s>0&&Math.random()<.5,q=down?minus(a+b,b):plus(a,b),answer=down?a:a+b
   return {...q,...numbers(answer,answer+100,answer-100,answer+10,answer-10),hint:`Do the hundreds first, then the tens${s?', then the ones':''}.`,pic:false}
  }}
]

const oddCats=/^c\d$/
const vowels='aeiou'
// Any letter from any card name (but never one that could spell something rude), with two letters of the same sort that sound different.
function letterQuestion(s){
 const k=pickOne(ids),name=plainName(k),spots=[...name].map((c,i)=>[c,i]).filter(([c,i])=>/[a-z]/i.test(c)&&vowels.includes(c.toLowerCase())===!s&&name[i-1]!=='’'&&!(name==='Potluck'&&c==='l'))
 const [answer,at]=pickOne(spots),low=answer.toLowerCase()
 const alike=['ckq','sczx','gj','iy','vfw'].filter(g=>g.includes(low)).join(''),pool=(s?'bcgklmnprst':vowels).split('').filter(c=>c!==low&&!alike.includes(c))
 const options=shuffle([low,...some3(pool).slice(0,2)]).map(c=>answer===low?c:c.toUpperCase())
 return {ask:'Which letter is missing?',said:(name.includes(' ')?'The words are ':'The word is ')+name.toLowerCase()+'.',card:k,show:name.slice(0,at)+'?'+name.slice(at+1),blank:'_',plain:true,answer,options,
  hint:'The speaker says it. Say it slowly and listen for each sound.'}
}
const rhymeSets=[['cat hat bat mat rat sat','dog log frog fog hog','sun run bun fun','pig wig dig big','bed red sled fed','hop top mop shop','bug hug mug rug jug','pen ten hen men','cake lake snake bake','ball tall wall fall','king ring sing wing','fish dish wish','duck truck luck','nest best vest west','sock rock clock lock','ship chip trip lip'],
 ['blue shoe two zoo chew','bear chair hair square','light kite bite night','rain plane train cane','eight gate late wait','fly eye tie pie high','four door store more','bread head bed said','whale snail tail pale','phone bone loan cone','key tree sea me','moon tune spoon','boat note coat goat','nose toes snows rose','bird word heard','cheese knees freeze peas']].map(l=>l.map(w=>w.split(' ')))
function rhymeQuestion(s){
 const [own,...rest]=shuffle([...rhymeSets[s]]),[w,answer]=some3(own)
 return {ask:pickOne([`Which word rhymes with ${w}?`,`${w[0].toUpperCase()+w.slice(1)} rhymes with which word?`,`Which word sounds like ${w} at the end?`]),answer,options:shuffle([answer,pickOne(rest[0]),pickOne(rest[1])]),
  hint:s?`Say ${w} out loud. Then say each word. The ends can sound the same but look different.`:`Look at the last letters of ${w}.`}
}
const opposites=[['big small','hot cold','up down','happy sad','fast slow','day night','open shut','full empty','wet dry','old young','loud quiet','in out','yes no','sweet sour','left right','heavy light','clean dirty','push pull','first last'],
 ['rough smooth','brave scared','early late','give take','remember forget','above below','always never','buy sell','deep shallow','narrow wide','lost found','arrive leave','ancient new','float sink','strong weak','sharp blunt','shrink grow','begin end','more less','near far','asleep awake','laugh cry']].map(l=>l.map(w=>w.split(' ')))
function oppositeQuestion(s){
 const [pair,x,y]=some3(opposites[s]),[w,answer]=shuffle([...pair])
 return {ask:pickOne([`What is the opposite of ${w}?`,`Which word means the opposite of ${w}?`,`Not ${w} at all! Which word is its opposite?`]),answer,options:shuffle([answer,pickOne(x),pickOne(y)]),hint:`Think of something ${w==='yes'||w==='no'?'you can say':'about the word '+w}. What would be the most different?`}
}
// Each kind of word fits its own sentences and no one else's.
const kindsOfWord={
 drink:['milk water juice tea lemonade cocoa',['A drank a cup of ___.','A was thirsty and asked for ___.','A spilled ___ from the glass.']],
 wear:['hat scarf coat sweater jacket raincoat',['A put on a warm ___ to go out.','A tried on a new ___.','A’s ___ is too small to wear.']],
 ride:['bus train ferry tram boat plane',['A bought a ticket to ride on the ___.','A waited in line to get on the ___.','A sat by the window of the ___.']],
 animal:['horse rabbit monkey tiger sheep penguin',['A fed the hungry ___ at the zoo.','The baby ___ ran to its mother.','A saw a ___ asleep in the grass.']],
 place:['park beach school library farm museum',['A walked all the way to the ___.','A met some friends at the ___.','The ___ opens at nine in the morning.']],
 did:['jumped danced skipped climbed marched hopped',['A ___ all the way home.','A ___ up the hill.','Then A ___ across the yard.']],
 body:['ear paw knee elbow',['A sneezed and wiggled one ___.','A fell over and hurt one ___.','A washed behind one ___.']]
}
// Kinds that could fit each other's sentences are never offered together.
const mixUps={place:'ride',ride:'place animal',animal:'ride body',body:'wear animal',wear:'body'}
const reasons=[['tired','went to bed','still went to the party'],['hungry','made a sandwich','still shared the cake'],['cold','put on a coat','still jumped in the lake'],['thirsty','drank some water','still gave the juice away'],['scared','held a friend’s paw','still went into the cave'],['muddy','took a bath','still sat on the white sofa'],['sick','stayed home','still won the game'],['bored','started a new game','still sat and listened'],['lost','asked for help','still found the way home'],['excited','jumped up and down','still waited quietly'],['hot','sat in the shade','still kept the coat on'],['sleepy','lay down on the sofa','still read one more page'],['sorry','gave the toy back','still felt upset'],['curious','opened the box','still left it shut']]
function gapQuestion(s){
 const A=pickOne(cats)
 if(s){
  const [state,then,odd]=pickOne(reasons),answer=pickOne(['so','because','but'])
  const ask=answer==='so'?`${A} was ${state}, ___ ${A} ${then}.`:answer==='because'?`${A} ${then} ___ ${A} was ${state}.`:`${A} was ${state}, ___ ${A} ${odd}.`
  return {ask,said:'Which word fits?',answer,options:shuffle([answer,...shuffle({so:['because','but','or'],but:['because','so','or'],because:['so','or']}[answer]).slice(0,2)]),hint:'Is one part the reason for the other? Or is it a surprise?'}
 }
 const own=pickOne(Object.keys(kindsOfWord)),[x,y]=some3(Object.keys(kindsOfWord).filter(k=>k!==own&&!(mixUps[own]||'').includes(k))),word=k=>pickOne(kindsOfWord[k][0].split(' ')),answer=word(own)
 return {ask:pickOne(kindsOfWord[own][1]).replace(/\bA\b/g,A),said:'Which word fits?',answer,options:shuffle([answer,word(x),word(y)]),hint:'Try each word in the gap. Which one makes sense?'}
}
const alike=['big large huge','small little tiny','happy glad cheerful','fast quick speedy','angry cross mad','scared afraid frightened','begin start','end finish stop','shout yell','smart clever bright','sick ill unwell','pretty lovely beautiful','tired sleepy weary','odd strange weird','rich wealthy','easy simple','hard difficult tricky','jump leap hop','look peek stare','silent quiet hushed','brave bold daring','gift present','rock stone','wet damp soggy','cold chilly icy'].map(w=>w.split(' '))
function alikeQuestion(){
 const [own,x,y]=some3(alike),[w,answer]=shuffle([...own])
 return {ask:pickOne([`Which word means nearly the same as ${w}?`,`Find another word for ${w}.`,`Which word could you use instead of ${w}?`]),answer,options:shuffle([answer,pickOne(x),pickOne(y)]),hint:`Make up a sentence with ${w} in it. Which word could go in its place?`}
}
// Words built from smaller ones: [what it means, the word, two others from the same family].
const builders=[['not happy','unhappy','happier','happily'],['not kind','unkind','kinder','kindness'],['not safe','unsafe','safer','safety'],['not lucky','unlucky','luckier','luckily'],['not fair','unfair','fairer','fairly'],['not tidy','untidy','tidier','tidied'],['read again','reread','reader','misread'],['build again','rebuild','builder','building'],['fill again','refill','filled','filler'],['play again','replay','player','playful'],['paint again','repaint','painter','painted'],['use again','reuse','useful','useless'],['full of care','careful','careless','caring'],['without any care','careless','careful','cared'],['full of hope','hopeful','hopeless','hoping'],['without any hope','hopeless','hopeful','hoped'],['full of color','colorful','colorless','coloring'],['without any color','colorless','colorful','colored'],['without any sleep','sleepless','sleepy','asleep'],['without any end','endless','ended','ending'],['without any fear','fearless','fearful','feared'],['someone who teaches','teacher','teaching','reteach'],['someone who bakes','baker','baking','baked'],['someone who sings','singer','singing','song'],['someone who climbs','climber','climbing','climbed'],['spelled the wrong way','misspelled','speller','respelled'],['put in the wrong place','misplaced','replaced','placing'],['more than all the others in speed','fastest','faster','fast'],['more than all the others in size','biggest','bigger','big']]
function builderQuestion(){
 const [means,answer,x,y]=pickOne(builders)
 return {ask:pickOne([`Which word means ${means}?`,`Find the word for this: ${means}.`]),answer,options:shuffle([answer,x,y]),hint:'Look at the start and end of each word. What does each little part add?'}
}
// Nobody says the answer. Crossing out what can't be true leaves it.
function detectiveQuestion(s){
 const c=some3(cats),x=some3(items),says=s?`${c[0]} does not have the ${x[1]} or the ${x[2]}. ${c[1]} does not have the ${x[2]}.`:`${c[0]} has the ${x[0]}. ${c[1]} does not have the ${x[2]}.`
 const things=Math.random()<.5,i=between(1,2)
 return {ask:`${c[0]}, ${c[1]} and ${c[2]} share a ${shuffle([...x]).join(', a ').replace(/, a (\w+)$/,' and a $1')}. ${says} ${things?`What does ${c[i]} have?`:`Who has the ${x[i]}?`}`,answer:things?cap(x[i]):c[i],options:shuffle(things?x.map(cap):c),hint:'Cross out what each cat can’t have. What is left?'}
}
const spots=['under the bed','in a box','behind the door','on the shelf','in the bath','under a tree','in a drawer','behind the sofa','on the roof','inside a boot']
const items=['kite','drum','ball','book','hat','bell','cup','map','lamp','teddy','spoon','whistle']
const colors=['red','blue','green','yellow','purple','pink','black']
const deeds=['read a book','took a nap','ate lunch','rode a bike','fed the birds','washed a cup','drew a star','baked bread','called a friend','swept the floor']
const cap=t=>t[0].toUpperCase()+t.slice(1)
// Stories with the answer in them. The harder ones need two facts put together.
const storyMakers=[[
 ()=>{const [A]=some3(cats),[x]=some3(items),p=some3(spots);return [`${A} hid a ${x} ${p[0]}. Then ${A} went ${pickOne(['out to play','to school','to sleep','shopping'])}. Where is the ${x}?`,p[0],p[1],p[2],'Find the word hid. What comes after it?']},
 ()=>{const [A]=some3(cats),x=some3(items),c=some3(colors);return [`${A} has a ${c[0]} ${x[0]} and a ${c[1]} ${x[1]}. ${A} lost the ${x[1]}. What does ${A} still have?`,'the '+x[0],'the '+x[1],'the '+x[2],'There were two things. Cross out the lost one.']},
 ()=>{const [A]=some3(cats),x=some3(items),c=some3(colors),i=between(0,1);return [`${A} has a ${c[0]} ${x[0]} and a ${c[1]} ${x[1]}. What color is the ${x[i]}?`,c[i],c[1-i],c[2],`Find the word ${x[i]}. Look at the word before it.`]},
 ()=>{const [A]=some3(cats),d=some3(deeds),i=between(0,2);return [`${A} ${d[0]}, then ${d[1]}, and then ${d[2]}. What did ${A} do ${['first','second','last'][i]}?`,d[i],d[(i+1)%3],d[(i+2)%3],'Put a finger on each thing in order.']},
 ()=>{const c=some3(cats),i=between(0,2);return [`Three cats ran a race. ${c[0]} came first, ${c[1]} came second and ${c[2]} came last. Who ${['won','came in the middle','was the slowest'][i]}?`,c[i],c[(i+1)%3],c[(i+2)%3],'Picture the cats in a line.']},
 ()=>{const c=some3(cats),x=pickOne(['soup','a card','a cake','a hat']);return [`${c[0]} made ${x} for ${c[1]} because ${c[1]} was sick. ${c[2]} helped. Who was sick?`,c[1],c[0],c[2],'Read the part after because.']}
],[
 ()=>{const c=some3(cats),x=pickOne(items);return [`${c[0]} gave a ${x} to ${c[1]}. Later, ${c[1]} gave it to ${c[2]}. Who has the ${x} now?`,c[2],c[0],c[1],'Follow it from cat to cat.']},
 ()=>{const c=some3(cats),[w,few,many]=pickOne([['taller','shortest','tallest'],['faster','slowest','fastest'],['older','youngest','oldest']]),low=Math.random()<.5;return [`${c[0]} is ${w} than ${c[1]}. ${c[1]} is ${w} than ${c[2]}. Who is the ${low?few:many}?`,c[low?2:0],c[1],c[low?0:2],'Put the three cats in a line.']},
 ()=>{const [A]=some3(cats),p=some3(spots),x=pickOne(items);return [`${A} looked ${p[0]}, then ${p[1]}, then ${p[2]}. The ${x} was in the last place. Where was it?`,p[2],p[0],p[1],'Which place came after the other two?']},
 ()=>{const c=some3(cats),k=some3(colors),x=pickOne(items);return [`${c[0]}, ${c[1]} and ${c[2]} each have a ${x}. Two are ${k[0]}. Only ${c[2]}’s is ${k[1]}. What color is ${c[0]}’s?`,k[0],k[1],k[2],'Only one is different. Whose is it?']},
 ()=>{const [A]=some3(cats),d=some3(deeds);return [`${A} ${d[0]} after ${A} ${d[1]}. Then ${A} ${d[2]}. What did ${A} do first?`,d[1],d[0],d[2],'Look for the word after. It flips the order.']},
 ()=>{const [A]=some3(cats),k=some3(colors),x=pickOne(['sock','hat','cup','pen']);return [`${A} has a ${x} in every color but ${k[0]}. Which color ${x} is missing?`,k[0],k[1],k[2],'What does the word but tell you?']}
]]
// Clues that point to a feeling, the weather, a place, a job or a time, without naming it.
const clueSets=[{
 'How does A feel?':{hungry:['A’s tummy rumbled.','A looked at the empty bowl and sighed.','A could smell dinner and began to drool.'],sleepy:['A yawned and rubbed both eyes.','A’s head kept dropping onto the desk.','A could hardly keep both eyes open.'],scared:['A hid under the blanket when thunder boomed.','A’s heart thumped in the dark, spooky cave.','A heard a creak and grabbed a friend’s paw.'],proud:['A held up the medal for everyone to see.','A finished the hard puzzle and stood up tall.','A hung the winning picture on the wall.'],cold:['A shivered and pulled up the blanket.','A’s teeth began to chatter.','A blew on both paws and stamped in the snow.'],sad:['A’s best friend moved away. A cried.','A’s balloon popped, and tears fell.','A’s ice cream fell on the ground. A sniffed.']},
 'What is the weather like?':{rainy:['A put on boots and took an umbrella.','A jumped in every puddle.','A’s fur was dripping when A came inside.'],snowy:['A made a cat out of white fluff outside.','A slid down the white hill on a sled.','Every roof was white, and A put on mittens.'],sunny:['A put on dark glasses and sat in the shade.','A’s ice cream melted right away.','A squinted up at the bright blue sky.'],windy:['A’s hat blew down the street.','A’s kite pulled hard on its string.','Leaves flew past A’s nose, and a gate banged.']}
},{
 'Where is A?':{'at the beach':['A dug in the sand and heard the waves.','A found a shell and ran from a crab.','A’s towel was full of sand.'],'at a farm':['A fed the hens and saw a cow.','A sat on a tractor beside the barn.','A picked eggs out of the straw.'],'at the library':['A whispered and picked a book to take home.','A looked along the quiet shelves.','A gave back two books and chose another.'],'on a train':['A showed a ticket and watched the hills rush by.','A heard the whistle, and the station slid away.','A’s seat rocked as they went into a tunnel.'],'at the doctor':['A opened wide and said ah.','A sat still while someone listened to A’s heart.','A got a bandage and a sticker.'],'in a kitchen':['A stirred the pot and tasted the soup.','A put the cake in the hot oven.','A washed the plates and dried the pans.'],'in space':['A floated past the window and saw Earth far below.','A’s spoon drifted out of reach, and stars shone.','A put on a helmet to walk on the moon.']},
 'What is A’s job?':{baker:['A gets up at four to put bread in the oven.','A’s apron is white with flour.','A put icing on ten cakes before the shop opened.'],firefighter:['A slid down the pole and grabbed the hose.','A climbed a long ladder into the smoke.','A heard the alarm and jumped on the red truck.'],teacher:['A wrote on the board and the class sat down.','A read a story to twenty children.','A gave out pencils and marked the spelling.'],vet:['A put a bandage on a puppy’s leg.','A looked in the rabbit’s ears and weighed it.','A put a cone on the kitten so it could heal.'],farmer:['A milked the cows before breakfast.','A drove the tractor and planted corn.','A counted the sheep and shut the gate.'],pilot:['A checked the wings and flew above the clouds.','A told everyone to buckle up before landing.','A sat up front and steered over the sea.']},
 'What is A about to do?':{'go to bed':['A brushed both rows of teeth and put on pajamas.','A turned off the lamp and hugged a teddy.','A asked for one last story and yawned.'],'go swimming':['A put on goggles and stood by the pool.','A packed a towel and a rubber ring.','A dipped one paw in the water. Brr!'],'paint a picture':['A put on an old shirt and opened the paints.','A set out brushes and a big sheet of paper.','A mixed blue and yellow to make green.'],'bake a cake':['A cracked two eggs into the flour.','A warmed up the oven and got out the sugar.','A greased a round tin and found the icing.'],'go on a trip':['A packed a bag and looked for the tickets.','A locked the front door and picked up the map.','A put the suitcase in the car.']}
}]
function clueQuestion(s){
 const [question,sets]=pickOne(Object.entries(clueSets[s])),[answer,x,y]=some3(Object.keys(sets)),A=pickOne(cats)
 const name=t=>t.replace(/\bA\b/g,A)
 return {ask:name(pickOne(sets[answer])+' '+question),answer,options:shuffle([answer,x,y]),hint:{'How':'Have you ever done that? How did you feel?','What':'Picture it in your mind. What do you see?','Where':'Picture it in your mind. What is all around?'}[question.split(' ')[0]]}
}
function storyQuestion(s){
 const [ask,answer,x,y,hint]=pickOne(storyMakers[s])()
 return {ask,answer:cap(answer),options:shuffle([answer,x,y].map(cap)),hint}
}
function nameQuestion(alike){
 const k=pickOne(ids),answer=plainName(k),twin=n=>n[0]===answer[0]
 const others=shuffle([...new Set(ids.map(plainName))].filter(n=>!n.startsWith(answer)&&!answer.startsWith(n)))
 const options=[answer,...(alike?[...others.filter(twin),...others.filter(n=>!twin(n))]:others.filter(n=>!twin(n))).slice(0,2)]
 return {ask:'Which words match the picture?',card:k,answer,options:shuffle(options),hint:startsWith(answer,options)}
}
function startsWith(answer,options){
 let i=1
 while(i<answer.length&&options.some(o=>o!==answer&&o.startsWith(answer.slice(0,i))))i++
 return 'It starts with '+answer.slice(0,i).trim()+'.'
}
const wordTopics=[
 {name:'Card names',make:()=>nameQuestion(false)},
 {name:'Look-alikes',make:()=>nameQuestion(true)},
 {name:'Rhymes',lesson:{text:'Words that rhyme end with the same sound. Cat and hat rhyme. Cat and dog do not.',show:'cat, hat',said:'Cat, hat.'},
  make:rhymeQuestion},
 {name:'Missing letters',lesson:{text:'Say the word slowly and listen for every sound. In the word cat, the middle sound is a.',show:'c, a, t',said:'cat.'},
  make:letterQuestion},
 {name:'Opposites',lesson:{text:'Opposites are as different as they can be. Hot is the opposite of cold.',show:'hot, cold',said:'Hot, cold.'},
  make:oppositeQuestion},
 {name:'Word gaps',lesson:{text:'Read the sentence with each word in the gap. Only one of them makes sense.',show:'The cat is asleep.',said:''},
  make:gapQuestion},
 {name:'Clues',lesson:{text:'Read what a card does. Then think about which card it could be. You know a lot of them already!'},
  make(){
   // One card from each of three kinds, so only one of them can fit the clue.
   const pool=shuffle(ids.filter(k=>!oddCats.test(k))),k=pool[0],used=new Set([family(k).id]),options=[plainName(k)]
   for(const x of pool)if(options.length<3&&!used.has(family(x).id)){used.add(family(x).id);options.push(plainName(x))}
   return {ask:'Which card does this? '+tip(k),answer:options[0],options:shuffle(options),hint:startsWith(options[0],options)}
  }},
 {name:'Tiny stories',lesson:{text:'The answer is hiding in the story. Read the question, then read the story again to find it.'},
  make:storyQuestion},
 {name:'Story clues',lesson:{text:'Some stories don’t tell you the answer. They give you clues, and you work it out like a detective.'},
  make:clueQuestion},
 {name:'Same meaning',lesson:{text:'Two words can mean nearly the same thing. Big and large do. So do shout and yell.',show:'big, large',said:'Big, large.'},make:alikeQuestion},
 {name:'Word builders',lesson:{text:'Little parts change a word. Un can mean not, so unhappy means not happy. Re can mean again, so refill means fill again.'},make:builderQuestion},
 {name:'Detective',lesson:{text:'Each cat has one thing. Cross out what can’t be true. Whatever is left must be the answer!'},make:detectiveQuestion}
]
const ladder={sums:sumTopics,words:wordTopics}
// Past the last number topic there are ten more steps, where the numbers just keep growing.
const growing={sums:10,words:0}
const topStep=kind=>ladder[kind].length*2-1+growing[kind]
// Topics that feel alike to a child, so two of a sort never come close together.
const kinds={adding:['Adding','Bigger adding','Big adding','Hundreds'],taking:['Taking away','Bigger taking away','Big taking away'],finding:['Missing numbers','Mystery numbers'],times:['Equal groups','Times tables','Bigger times','Covering a floor'],sharing:['Sharing','Halves and quarters','Parts of a group','Leftovers'],steps:['Two steps','Which part first?','Secret prices'],cards:['Card names','Look-alikes','Clues'],sounds:['Rhymes','Missing letters'],meanings:['Opposites','Same meaning','Word builders'],stories:['Tiny stories','Story clues']}
const sortOf=name=>Object.keys(kinds).find(k=>kinds[k].includes(name))||name
// Topics near the child's level, best first, leaving out the sorts they just had.
function nearby(kind){
 const list=ladder[kind],step=skill[kind],at=Math.min(list.length-1,step>>1),end=step>=list.length*2-1
 const order=end?shuffle(list.map((t,i)=>i).filter(i=>i>=list.length-7||i>=13&&isNew(list[i]))):[0,1,2,-1,3,-2,-3,4,-4].map(d=>at+d).filter(i=>list[i])
 for(let n=3;n>0;n--){
  const past=skill.last[kind].slice(-n),fits=order.filter(i=>!past.includes(sortOf(list[i].name)))
  if(fits.length)return fits
 }
 return order
}
const isNew=t=>t.lesson&&!skill.met.includes(t.name)
// The next question. Past the last topic it mixes the hardest ones and any hard ideas skipped on the way.
function nextQuestion(kind){
 const list=ladder[kind],last=list.length*2-1,near=nearby(kind),step=skill[kind],at=step>>1,over=Math.max(0,step-last)
 const story=storyFor(kind,near.filter(i=>step>=last||i>=at&&i<at+4).map(i=>list[i].name))
 const pick=story?list.findIndex(t=>t.name===story.topic):near[0],topic=list[pick]
 // Moving up to find something different counts as moving up.
 if(step<last&&pick>at)skill[kind]=pick*2
 skill.last[kind]=[...skill.last[kind],sortOf(topic.name)].slice(-3)
 let q=story
 for(let i=0;!story&&i<20;i++){
  const stage=step>=last?1+(pick>=list.length-7?over:0):isNew(topic)?0:pick===at?step&1:pick<at?1:0
  q={kind,topic:topic.name,said:'',...topic.make(stage)}
  if(!skill.recent.includes(q.ask+(q.show||q.answer)))break
 }
 skill.recent=[...skill.recent,q.ask+(q.show||q.answer)].slice(-120)
 return {...q,hinted:false,help:0,done:''}
}
