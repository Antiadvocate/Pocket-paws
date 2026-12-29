// Local effects only. Browsers on iPad require a gesture before audio can start.
const samples=SOUND_DATA
let soundOn=true,ctx=null,clips={},sources=new Set()
try{soundOn=localStorage.pawsEffects!=='off'}catch{}
function unlock(){
 if(!soundOn)return
 try{
  if(!ctx||ctx.state==='closed'){
   ctx=new (window.AudioContext||window.webkitAudioContext)()
   for(const [id,encoded] of Object.entries(samples)){
    const pcm=atob(encoded),buf=ctx.createBuffer(1,pcm.length/2,24000),out=buf.getChannelData(0)
    for(let i=0;i<out.length;i++){
     const n=pcm.charCodeAt(2*i)+256*pcm.charCodeAt(2*i+1)
     out[i]=(n>32767?n-65536:n)/32768
    }
    clips[id]=buf
   }
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch{ctx=null}
}
function silence(){
 for(const node of sources)node.stop()
 sources.clear()
}
function fx(id,delay=0,speed=1,volume=1){
 if(!soundOn||!ctx||!clips[id]||document.hidden||playing)return
 try{
  if(sources.size>=8){
   const oldest=sources.values().next().value
   sources.delete(oldest);oldest.stop()
  }
  const src=ctx.createBufferSource(),level=ctx.createGain()
  src.buffer=clips[id];src.playbackRate.value=speed
  level.gain.value=volume;src.connect(level);level.connect(ctx.destination)
  sources.add(src)
  src.onended=()=>{sources.delete(src);src.disconnect();level.disconnect()}
  src.start(ctx.currentTime+delay)
 }catch{/* Sound availability must never block a move. */}
}
function turnCue(delay=.24){
 fx(game.t?'kit':'knock',delay)
}
function shuffleSound(){
 for(let j=0;j<5;j++)fx('shuffle',j*.09,1.12+j*.08,.66)
}
function toggleEffects(button){
 soundOn=!soundOn
 try{localStorage.pawsEffects=soundOn?'on':'off'}catch{}
 button.setAttribute('aria-checked',String(soundOn))
 if(soundOn){unlock();fx('kit')}else silence()
}
document.addEventListener('click',unlock,true)
// Every button answers with the same soft tick.
document.addEventListener('click',e=>{if(e.target.closest('button'))fx('flick',0,1.9,.22)},true)
document.addEventListener('touchend',unlock,{capture:true,passive:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
window.addEventListener('pagehide',silence)
