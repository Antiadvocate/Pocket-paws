// Help pictures that set up the thinking and leave the work to do. Bags stay closed, bowls
// stay empty and landings stay blank, so nothing on screen can be counted to get the answer.
// A picture is plain data: {type,…}. The topics make their own, and the tutor can ask for one.
const ink={text:'#fff6dc',soft:'#8fdcff',gold:'#ffe28a',box:'#33424d',edge:'#6d8494'}
const label=(x,y,t,size=30,fill=ink.text)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" dominant-baseline="central">${t}</text>`
const dot=(x,y,r=6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${ink.gold}"/>`
const frame=(w,h,inside,say)=>`<svg class="sketch" viewBox="0 0 ${w} ${h}" style="--wide:${(w/h).toFixed(3)}" role="img" aria-label="${say}">${inside}</svg>`
// Jumps along a line: tens and hundreds first, or by way of the next ten.
function jumps(from,by){
 const down=by<0,n=Math.abs(by),toTen=down?from%10:(10-from%10)%10
 if(n<=10)return (toTen&&toTen<n?[toTen,n-toTen]:[n]).map(x=>down?-x:x)
 const [h,t,o]=[Math.floor(n/100)*100,Math.floor(n%100/10)*10,n%10]
 return [h,...(t<=30&&!h?Array(t/10).fill(10):[t]),o].filter(Boolean).map(x=>down?-x:x)
}
const drawings={
 // One bag is open. The others hold the same, but stay shut.
 bags({n,each,extra=''}){
  const w=84,per=each>6?4:3,rows=Math.ceil(each/per)
  let s=''
  for(let i=0;i<n;i++){
   const x=i*w+6
   s+=`<path d="M${x+14} 26q22 12 44 0l8 14q6 62-4 66H${x+10}q-10-4-4-66z" fill="${i?ink.box:'#4b6272'}" stroke="${i?ink.edge:ink.gold}" stroke-width="3"/>`.replace(/l8 14q6 62-4 66/,'l8 14q6 60-4 66')
   if(i)s+=label(x+36,72,'?',34,ink.soft)
   else for(let j=0;j<each;j++)s+=dot(x+36+(j%per-(per-1)/2)*(per>3?14:17),72+(Math.floor(j/per)-(rows-1)/2)*16,per>3?5:6)
  }
  if(extra)s+=label(n*w+44,68,extra,36,ink.gold)
  return frame(n*w+(extra?88:0),112,s,`${n} bags. One is open and holds ${each}. The others hold the same.`)
 },
 // A pile to share and empty bowls to share it into.
 bowls({all,n,spare=false}){
  const w=n>8?52:78,x0=130,shown=Math.min(n,12)
  let s=`<rect x="4" y="22" width="86" height="66" rx="14" fill="#4b6272" stroke="${ink.gold}" stroke-width="3"/>`+label(47,56,all,36)+`<path d="M98 55h18m-7-8 8 8-8 8" stroke="${ink.soft}" stroke-width="4" fill="none"/>`
  for(let i=0;i<shown;i++)s+=`<path d="M${x0+i*w} 44h${w-12}q0 40-${(w-12)/2} 40t-${(w-12)/2}-40z" fill="${ink.box}" stroke="${ink.edge}" stroke-width="3"/>`+label(x0+i*w+(w-12)/2,60,'?',w>60?28:22,ink.soft)
  const end=x0+shown*w
  if(spare)s+=`<rect x="${end+14}" y="28" width="62" height="54" rx="10" fill="none" stroke="${ink.gold}" stroke-width="3" stroke-dasharray="7 6"/>`+label(end+45,56,'?',32,ink.gold)
  return frame(end+(spare?84:0),110,s,`${all} to share between ${n}.${spare?' Some may be left over.':''}`)
 },
 // One whole cut into equal parts, with the parts that matter in gold.
 bar({all,parts,take}){
  const w=560/parts
  let s=`<path d="M4 40V28H564V40" stroke="${ink.edge}" stroke-width="3" fill="none"/><rect x="240" y="6" width="88" height="40" fill="#1a242c"/>`+label(284,27,all,34)
  for(let i=0;i<parts;i++)s+=`<rect x="${4+i*w}" y="52" width="${w-5}" height="52" rx="9" fill="${i<take?'#7d6a2a':ink.box}" stroke="${i<take?ink.gold:ink.edge}" stroke-width="3"/>`+label(4+i*w+(w-5)/2,79,'?',28,i<take?ink.gold:ink.edge)
  return frame(568,110,s,`${all} cut into ${parts} equal parts. ${take} ${take===1?'is':'are'} marked.`)
 },
 // Jumps from a number. Where they land is left blank.
 line({from,hops,marks=[]}){
  const w=Math.min(150,600/hops.length),back=hops[0]<0,x0=46,end=x0+hops.length*w,at=i=>back?end-i*w:x0+i*w
  let s=`<path d="M14 84H${end+32}" stroke="${ink.edge}" stroke-width="4"/>`
  hops.forEach((h,i)=>{const a=at(i),b=at(i+1),m=(a+b)/2
   s+=`<path d="M${a} 80Q${m} 18 ${b} 80" stroke="${ink.gold}" stroke-width="4" fill="none"/>`+label(m,28,h==='?'?'?':(h<0?'−':'+')+Math.abs(h),26,ink.gold)})
  for(let i=0;i<=hops.length;i++){const t=i?marks[i-1]??(i===hops.length?'?':''):from
   s+=`<circle cx="${at(i)}" cy="84" r="7" fill="${ink.soft}"/>`+(t===''?'':label(at(i),112,t,28,t==='?'?ink.soft:ink.text))}
  return frame(end+46,132,s,`A number line that starts at ${from}.`)
 },
 // A block cut into easier blocks. Only the sides are numbered.
 split({rows,cols}){
  const all=cols.reduce((a,b)=>a+b),wide=430,tints=['#2f5d7c','#7d6a2a','#5c4a86']
  let x=60,s=label(30,88,rows,32)
  cols.forEach((c,i)=>{const w=Math.max(74,wide*c/all);s+=`<rect x="${x}" y="44" width="${w-6}" height="88" rx="8" fill="${tints[i%3]}" stroke="${ink.edge}" stroke-width="3"/>`+label(x+w/2-3,22,c,32)+label(x+w/2-3,88,'?',34,ink.gold);x+=w})
  return frame(x,136,s,`${rows} rows, cut into ${cols.join(' and ')}.`)
 },
 // The top row and one side of a floor. The middle is still bare.
 tiles({a,b}){
  const z=30;let s=''
  for(let y=0;y<b;y++)for(let x=0;x<a;x++)if(!y||!x)s+=`<rect x="${x*z+40}" y="${y*z+36}" width="${z-4}" height="${z-4}" rx="5" fill="#7d6a2a" stroke="${ink.gold}" stroke-width="2"/>`
  s+=`<rect x="${z+40}" y="${z+36}" width="${(a-1)*z-4}" height="${(b-1)*z-4}" rx="6" fill="none" stroke="${ink.edge}" stroke-width="3" stroke-dasharray="7 6"/>`+label(40+a*z/2,16,a,28)+label(18,36+b*z/2,b,28)
  return frame(a*z+44,b*z+40,s,`A floor ${a} tiles long and ${b} tiles wide. Only the edges are drawn.`)
 },
 // What happens to a number, step by step.
 steps({chain}){
  let s=''
  chain.forEach((t,i)=>{const x=i*136;s+=`<rect x="${x+4}" y="8" width="96" height="60" rx="${i&&i<chain.length-1?30:12}" fill="${ink.box}" stroke="${t==='?'?ink.gold:ink.edge}" stroke-width="3"/>`+label(x+52,39,t,30,t==='?'?ink.gold:ink.text)+(i<chain.length-1?`<path d="M${x+106} 38h20m-7-7 8 7-8 7" stroke="${ink.soft}" stroke-width="4" fill="none"/>`:'')})
  return frame(chain.length*136-30,76,s,'Steps: '+chain.join(', then ')+'.')
 }
}
const sketch=d=>d&&drawings[d.type]?drawings[d.type](d):''
// Chance shows the cards themselves, because reading them is the question.
const countable=['Chance']
const hasPicture=q=>!q.bare&&!!(q.sketch||q.aid||q.pic&&countable.includes(q.topic))
const helpPicture=q=>q.bare?'':sketch(q.sketch||q.aid)||(countable.includes(q.topic)?pawRows(q.pic):'')

// A drawing asked for by the tutor must be one of ours, use this question's own numbers,
// and never show the answer.
const spelled={two:2,three:3,four:4,half:2,double:2,third:3,thirds:3,quarter:4,quarters:4,fifth:5,fifths:5}
function safeSketch(d,q){
 if(!d||typeof d!=='object'||q.kind!=='sums'||typeof q.answer!=='number')return null
 const words=String(q.ask+' '+(q.show||'')).toLowerCase(),has=[...(words.match(/\d+/g)||[]).map(Number),...(words.match(/[a-z]+/g)||[]).map(w=>spelled[w]).filter(Boolean)],n=x=>Number.isInteger(x)&&x>=0&&x<=2000?x:NaN
 const mine=x=>has.includes(x),size=(x,a,b)=>x>=a&&x<=b,sum=a=>a.reduce((x,y)=>x+y,0)
 let out=null,shown=[]
 if(d.type==='bags'){const c=n(d.n),e=n(d.each);if(size(c,2,9)&&size(e,1,12)&&mine(e)&&c<=Math.max(...has)&&!/÷/.test(q.show||''))out={type:'bags',n:c,each:e},shown=[e,c]}
 if(d.type==='bowls'){const a=n(d.all),c=n(d.n);if(size(c,2,12)&&mine(c)&&a>c&&(mine(a)||q.topic==='Mystery numbers'&&a%c===0&&a<Math.max(...has)))out={type:'bowls',all:a,n:c,spare:q.topic==='Leftovers'},shown=[a,c]}
 if(d.type==='bar'){const a=n(d.all),p=n(d.parts),t=n(d.take);if(mine(a)&&size(p,2,10)&&size(t,1,p)&&a%p===0)out={type:'bar',all:a,parts:p,take:t},shown=[a]}
 if(d.type==='split'){const r=n(d.rows),c=Array.isArray(d.cols)?d.cols.map(n):[];if(/×/.test(q.show||'')&&q.topic!=='Mystery numbers'&&mine(r)&&size(c.length,2,3)&&c.every(x=>x>0)&&mine(sum(c)))out={type:'split',rows:r,cols:c},shown=[r,...c]}
 if(d.type==='line'){
  const f=n(d.from),h=Array.isArray(d.hops)?d.hops.map(x=>Number.isInteger(x)&&x&&Math.abs(x)<=1000?x:NaN):[]
  const own=h.every(x=>mine(Math.abs(x))),whole=mine(Math.abs(sum(h))),oneWay=h.every(x=>x*h[0]>0)
  if(size(h.length,1,6)&&oneWay&&(mine(f)&&whole||f===0&&own)&&f+sum(h)>=0)out={type:'line',from:f,hops:h},shown=[f,...h.map(Math.abs)]
 }
 return out&&(!shown.includes(q.answer)||mine(q.answer))?out:null
}
