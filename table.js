// The living tabletop: a slow painted swirl that takes the colour of whoever
// is acting, plus the small movements that make cards feel like objects.
const moods={
 menu:['#1c2b3d','#8c3440','#2b6796'],
 you:['#15263f','#1f4a75','#2f6f9c'],
 child:['#3a1a33','#7a3353','#a5506a'],
 boom:['#3d1c14','#9c401d','#d98a2e'],
 win:['#4a3a12','#96741f','#cfa23a']
}
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
let mood='menu',paint=null
function motionOK(){
 return !matchMedia('(prefers-reduced-motion: reduce)').matches
}
function setMood(name){
 mood=name
 document.body.dataset.mood=name
 paint?.()
}
function startSwirl(){
 const canvas=document.querySelector('#swirl'),gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'})
 if(!gl)return
 const shader=(type,source)=>{
  const s=gl.createShader(type)
  gl.shaderSource(s,source);gl.compileShader(s);return s
 }
 const program=gl.createProgram()
 gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'))
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision highp float;
 uniform vec2 size;uniform float time;uniform vec3 low,mid,high;
 float weave(vec2 q){q=floor(mod(q,4.));vec2 h=floor(q/2.),l=mod(q,2.);return (4.*mod(2.*l.x+3.*l.y,4.)+mod(2.*h.x+3.*h.y,4.)+.5)/16.;}
 void main(){
  vec2 p=(gl_FragCoord.xy-.5*size)/min(size.x,size.y);
  float d=length(p),turn=2.6*exp(-1.3*d)+time*.018;
  p=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*p*3.4;
  for(int i=0;i<5;i++){
   float n=float(i);
   p+=vec2(cos(p.y*1.25+time*.1+n*1.7),sin(p.x*1.15-time*.08+n*1.3))*.62;
  }
  float a=.5+.5*sin(p.x*1.1+p.y*.6),b=.5+.5*cos(p.y*1.2-p.x*.4);
  // Ordered dots in place of a blur, the way old game screens mixed paint.
  float dot=weave(gl_FragCoord.xy);
  vec3 c=mix(low,mid,step(dot,smoothstep(.36,.64,a)));
  c=mix(c,high,step(dot,smoothstep(.7,.86,b))*.55);
  c*=1.-.42*smoothstep(.25,1.05,d);
  gl_FragColor=vec4(c,1.);
 }`))
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
 gl.useProgram(program)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 gl.enableVertexAttribArray(0);gl.bindAttribLocation(program,0,'p')
 gl.vertexAttribPointer(gl.getAttribLocation(program,'p'),2,gl.FLOAT,false,0,0)
 const at=name=>gl.getUniformLocation(program,name)
 const uniforms={size:at('size'),time:at('time'),tones:['low','mid','high'].map(at)}
 const tones=moods[mood].map(rgb)
 // Big square pixels suit the art and keep the iPad cool.
 function fit(){
  const dot=Math.max(3,Math.round(Math.min(innerWidth,innerHeight)/190))
  canvas.width=Math.ceil(innerWidth/dot);canvas.height=Math.ceil(innerHeight/dot)
  gl.viewport(0,0,canvas.width,canvas.height)
 }
 function frame(seconds,ease){
  moods[mood].map(rgb).forEach((goal,i)=>{
   goal.forEach((v,j)=>tones[i][j]+=(v-tones[i][j])*ease)
   gl.uniform3fv(uniforms.tones[i],tones[i])
  })
  gl.uniform2f(uniforms.size,canvas.width,canvas.height)
  gl.uniform1f(uniforms.time,seconds)
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 let last=0
 function loop(now){
  if(motionOK()&&now-last>32){last=now;frame(now/1000+20,.09)}
  requestAnimationFrame(loop)
 }
 fit();frame(20,1)
 canvas.classList.add('ready')
 addEventListener('resize',()=>{fit();frame(last/1000+20,1)})
 paint=()=>{if(!motionOK())frame(20,1)}
 requestAnimationFrame(loop)
}

// Screens are redrawn from scratch. Anything with the same data-key glides from
// where it was, so piles, players and cards never jump.
const flipped=el=>el.closest('.flip')?-1:1
function whereabouts(){
 const spots=new Map()
 if(motionOK())for(const el of app.querySelectorAll('[data-key]')){
  const b=el.getBoundingClientRect()
  if(b.width)spots.set(el.dataset.key,{x:b.left+b.width/2,y:b.top+b.height/2,w:b.width})
 }
 return spots
}
function glide(spots){
 if(!spots.size||!Element.prototype.animate)return
 for(const el of app.querySelectorAll('[data-key]')){
  const from=spots.get(el.dataset.key)
  if(!from)continue
  const b=el.getBoundingClientRect(),sign=flipped(el)
  const x=(from.x-b.left-b.width/2)*sign,y=(from.y-b.top-b.height/2)*sign,s=from.w/b.width
  if(Math.abs(x)+Math.abs(y)<2&&Math.abs(s-1)<.02)continue
  el.animate([{translate:x+'px '+y+'px',scale:String(s)},{translate:'0px 0px',scale:'1'}],
   {duration:300,easing:'cubic-bezier(.25,1.35,.45,1)'})
 }
}
function shake(){
 if(motionOK())app.animate([[0,0],[-5,3],[5,-3],[-3,2],[0,0]].map(([x,y])=>({transform:`translate(${x}px,${y}px)`})),{duration:300})
}
function confetti(tones,count=48){
 if(!motionOK())return
 const layer=document.createElement('div')
 layer.className='confetti'
 for(let i=0;i<count;i++){
  const s=document.createElement('i')
  s.style.cssText='left:'+Math.random()*100+'%;background:'+tones[i%tones.length]+';animation-delay:'+Math.random()*.7+'s;--drift:'+(Math.random()*24-12)+'vw'
  layer.append(s)
 }
 app.querySelector('.screen').append(layer)
}
// A short sweep across the table. It never blocks a tap.
let bannerFor=-1
function turnBanner(){
 const p=game.t
 if(bannerFor===p)return
 bannerFor=p
 document.querySelector('.banner')?.remove()
 if(!motionOK()||bot(p))return
 const el=document.createElement('div')
 el.className='banner'+seat(p)
 el.innerHTML='<div>'+face(p)+'<b>'+(p?names[p]+'’s turn!':'Your turn!')+'</b></div>'
 el.setAttribute('aria-hidden','true')
 document.body.append(el)
 setTimeout(()=>el.remove(),1250)
}
