// A history of the challenges for a grown-up to look back on. One record per game, kept on
// this device and, for the artifact's owner, with the artifact too, so it outlives a cleared
// browser. Nothing about it shows while playing.
// A game is {id,at,level:{sums,words},rows:[{t,k,n,a,s,r,p,ok,h}]}: time, kind, topic, question,
// sum, right answer, picked answer, right?, and help (0 none, 1 words, 2 picture, 3 tutor).
const gamesKept=300
let games=[],cloud=null,saved=false,sending=false,span='all',openTopic='',onlyMissed=false
const unsent=new Set()
const asGame=g=>g&&typeof g.id==='string'&&/^g[\w-]{5,40}$/.test(g.id)&&Array.isArray(g.rows)?{id:g.id,at:+g.at||0,level:{sums:g.level?.sums|0,words:g.level?.words|0},rows:g.rows.filter(r=>r&&typeof r.a==='string'&&typeof r.n==='string'&&['sums','words','ideas'].includes(r.k)).slice(0,300)}:null
try{games=(JSON.parse(localStorage.pawsGames||'[]')).map(asGame).filter(Boolean)}catch{}
function saveGames(){
 games=games.sort((a,b)=>a.at-b.at).slice(-gamesKept)
 for(let i=0;i<4;i++)try{localStorage.pawsGames=JSON.stringify(games);return}catch{games=games.slice(Math.ceil(games.length/3))}
}
function record(q,picked){
 const g=game,now=Date.now(),ideas=q.kind==='ideas'
 g.log_id||='g'+now.toString(36)+'-'+Math.random().toString(36).slice(2,8)
 let mine=games.find(x=>x.id===g.log_id)
 if(!mine)games.push(mine={id:g.log_id,at:now,level:{sums:0,words:0},rows:[]})
 mine.rows.push({t:now,k:q.kind,n:q.topic,a:q.ask,s:q.show||'',r:ideas?'':String(q.answer),p:ideas?'':String(picked),ok:ideas||String(picked)===String(q.answer),h:q.nudges?.length?3:q.hinted?q.help>1?2:1:0})
 mine.level={sums:skill.sums,words:skill.words}
 saveGames();unsent.add(mine.id);sendGames()
}
// One write at a time. What fails stays on this device and goes with the next one.
async function sendGames(){
 if(!cloud||sending)return
 sending=true
 try{
  while(cloud&&unsent.size){
   const id=[...unsent][0],g=games.find(x=>x.id===id),size=g?.rows.length
   if(g)await cloud.doc('games/'+id).set(JSON.parse(JSON.stringify(g)))
   if(g)saved=true
   if(!g||g.rows.length===size)unsent.delete(id)
  }
 }catch(e){
  // Only the artifact's owner may write. Anyone else keeps theirs on the device.
  if(!['unavailable','resource_exhausted'].includes(e?.code))cloud=null
 }
 finally{sending=false}
}
async function findCloud(){
 const db=await window.claude?.use?.('db').catch(()=>null)
 if(!db)return
 try{
  const snap=await db.collection('games').orderBy('at','desc').limit(gamesKept).get()
  const kept=snap.docs.map(d=>asGame(d.data())).filter(Boolean),fresh=!localStorage.pawsLevels
  for(const g of kept){const mine=games.find(x=>x.id===g.id);if(!mine)games.push(g);else if(g.rows.length>mine.rows.length)Object.assign(mine,g)}
  for(const g of games)if((kept.find(x=>x.id===g.id)?.rows.length||0)<g.rows.length)unsent.add(g.id)
  saveGames()
  // A cleared browser picks up from the last level reached.
  const last=games.at(-1)
  if(fresh&&last&&!game){for(const k of ['sums','words'])skill[k]=Math.max(0,Math.min(topStep(k),last.level[k]));skill.played=true;saveSkill()}
  saved=kept.length>0;cloud=db;await sendGames()
  if(helper?.querySelector('.progress'))progress()
 }catch{}
}

const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const joined=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1)
const outcome=r=>!r.ok?'missed':r.h?'helped':'alone'
const outcomes=[['alone','Right on their own'],['helped','Right with help'],['missed','Missed']]
const count=rows=>{const c={alone:0,helped:0,missed:0,n:rows.length};for(const r of rows)c[outcome(r)]++;return c}
const share=(a,b)=>b?Math.round(a/b*100)+'%':'–'
const dayName=t=>new Date(t).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})
function inSpan(){
 const from=new Date();from.setHours(0,0,0,0)
 if(span==='week')from.setDate(from.getDate()-6)
 return games.flatMap(g=>g.rows).filter(r=>span==='all'||r.t>=+from).sort((a,b)=>b.t-a.t)
}
// Plain words, and only where there are enough answers to say something.
function verdict(topics){
 const enough=topics.filter(t=>t.n>=3),strong=enough.filter(t=>t.alone/t.n>=.8).sort((a,b)=>b.n-a.n).slice(0,3),weak=enough.filter(t=>t.missed/t.n>=.4).sort((a,b)=>b.missed/b.n-a.missed/a.n).slice(0,3)
 if(!enough.length)return 'Not enough answers yet to see a pattern. It takes at least three in a topic.'
 return [strong.length&&'Strong at '+joined(strong.map(t=>t.name.replace('?','')))+'.',weak.length&&'Worth practicing: '+joined(weak.map(t=>t.name.replace('?','')))+'.',!strong.length&&!weak.length&&'A steady mix of right and missed in every topic so far.'].filter(Boolean).join(' ')
}
// The hardest topic solved without help. Asking for two leaves out a lucky guess.
function hardest(rows,kind,times=1){
 const alone=rows.filter(r=>r.k===kind&&outcome(r)==='alone').map(r=>r.n)
 const at=ladder[kind].findLastIndex(t=>alone.filter(n=>n===t.name).length>=times)
 return at<0?null:{at:at+1,of:ladder[kind].length,name:ladder[kind][at].name}
}
const answerRow=r=>'<li class="'+outcome(r)+'"><i aria-hidden="true"></i><div><p>'+esc(r.a)+(r.s?' <b>'+esc(r.s)+'</b>':'')+'</p><small>'+(r.ok?'Answered '+esc(r.p)+', right'+['',', after a hint',', after a picture',', with the tutor'][r.h|0]:'Answered '+esc(r.p)+'. It was '+esc(r.r)+(r.h?'. Used help':''))+' · '+dayName(r.t)+'</small></div></li>'
function progress(){
 const all=inSpan(),rows=all.filter(r=>r.k!=='ideas'),ideas=all.length-rows.length,c=count(rows)
 const topics=[...new Set(rows.map(r=>r.k+'|'+r.n))].map(id=>{const [kind,name]=id.split('|'),mine=rows.filter(r=>r.k===kind&&r.n===name);return {id,kind,name,mine,...count(mine)}}).sort((a,b)=>b.n-a.n)
 if(!topics.some(t=>t.id===openTopic))openTopic=''
 const tile=(name,value,small='')=>'<div><small>'+name+'</small><b>'+value+'</b>'+(small?'<small>'+small+'</small>':'')+'</div>'
 const best=kind=>{const h=hardest(rows,kind,2);return tile('Hardest '+(kind==='sums'?'number':'word')+' topic solved twice',h?esc(h.name):'–',h?h.at+' of '+h.of:'')}
 const days=[...new Set(rows.map(r=>new Date(r.t).toDateString()))].slice(0,14).map(d=>{const mine=rows.filter(r=>new Date(r.t).toDateString()===d),x=count(mine);return '<tr><td>'+dayName(d)+'</td><td>'+x.n+'</td><td>'+share(x.alone,x.n)+'</td><td>'+esc(hardest(mine,'sums')?.name||'–')+'</td></tr>'}).join('')
 const listed=rows.filter(r=>!onlyMissed||!r.ok)
 const scroll=helper?.querySelector('.progress')?helper.scrollTop:0
 panel(0,`<div class="progress"><header><h2>Progress</h2>${closeButton()}</header>
 <div class="spans" role="group" aria-label="Which days">${[['day','Today'],['week','Last 7 days'],['all','All']].map(([k,n])=>`<button aria-pressed="${span===k}" onclick="span='${k}';progress()">${n}</button>`).join('')}</div>
 ${rows.length||ideas?`<p class="verdict">${esc(verdict(topics))}</p>
 <div class="tiles">${tile('Questions answered',c.n,ideas?ideas+' Imagine too':'')}${tile('Right on their own',share(c.alone,c.n),c.alone+' of '+c.n)}${best('sums')}${best('words')}</div>
 <p class="soft">Questions get harder after every right answer. A steady score with harder topics means real progress.</p>
 ${rows.length?`<h3>By topic</h3>
 <div class="legend">${outcomes.map(([k,n])=>`<span class="${k}"><i></i>${n}</span>`).join('')}</div>
 <div class="topics">${topics.map((t,i)=>`<button aria-expanded="${t.id===openTopic}" data-topic="${i}" aria-label="${esc(t.name)}: ${outcomes.map(([k,n])=>n+' '+t[k]).join(', ')}"><span>${icon(t.kind)}${esc(t.name)}</span><span class="parts">${outcomes.map(([k])=>t[k]?`<i class="${k}" style="flex:${t[k]}"></i>`:'').join('')}</span><em>${t.n-t.missed} of ${t.n} right</em></button>${t.id===openTopic?`<div class="detail"><p>${outcomes.map(([k,n])=>n+': '+t[k]).join(' · ')}</p><ul>${t.mine.slice(0,30).map(answerRow).join('')}</ul></div>`:''}`).join('')}</div>
 <h3>Day by day</h3>
 <table><thead><tr><th>Day</th><th>Answers</th><th>On their own</th><th>Hardest number topic</th></tr></thead><tbody>${days}</tbody></table>
 <h3>Latest answers</h3>
 <div class="spans"><button aria-pressed="${!onlyMissed}" onclick="onlyMissed=false;progress()">All</button><button aria-pressed="${onlyMissed}" onclick="onlyMissed=true;progress()">Missed only</button></div>
 ${listed.length?`<ul>${listed.slice(0,40).map(answerRow).join('')}</ul>`:'<p class="soft">Nothing missed here.</p>'}`:''}`:`<p class="verdict">${games.length?'No challenges on these days.':'No challenges answered yet. Every one from now on shows up here.'}</p>`}
 <p class="soft">${saved?'Saved with this artifact in your Claude account. People you share the game with can’t see it.':'Saved on this device only.'}</p></div>`)
 helper.scrollTop=scroll
 helper.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>{const id=topics[b.dataset.topic].id;openTopic=openTopic===id?'':id;progress()})
}
