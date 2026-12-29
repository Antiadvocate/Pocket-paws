"""Make the sound effects in effects/. Requires NumPy and ffmpeg.

Card noises are real recordings from Kenney's Casino Audio (CC0). Everything
musical is a soft mallet or music box in C, so overlapping sounds always agree.
Attacks are rounded and the highs rolled off to stay gentle on young ears.
"""
import subprocess,wave
import numpy as np
RATE=32000
C4,D4,E4,G4,A4,C5,D5,E5,G5,A5,C6,E6=[440*2**((n-69)/12) for n in (60,62,64,67,69,72,74,76,79,81,84,88)]
def record(name,start=0,length=.5):
 raw=subprocess.run(['ffmpeg','-v','error','-i',f'effects/source/{name}.ogg','-ac','1','-ar',str(RATE),'-f','f32le','-'],capture_output=True,check=True).stdout
 a=np.frombuffer(raw,np.float32)
 a=a[np.argmax(abs(a)>.02):][int(start*RATE):][:int(length*RATE)].copy()
 a=np.tanh(a/np.abs(a).max()*4.5)
 fade=min(len(a),int(.06*RATE));a[-fade:]*=np.linspace(1,0,fade)**2
 return soften(a,7000)
def soften(a,cut):
 f=np.fft.rfft(a,len(a)+2048);hz=np.fft.rfftfreq(len(a)+2048,1/RATE)
 return np.fft.irfft(f/np.sqrt(1+(hz/cut)**4))[:len(a)]
def note(hz,length,ring=6,partials=((1,1),(3.93,.16),(9.2,.03))):
 t=np.arange(int(length*RATE))/RATE
 a=sum(v*np.sin(2*np.pi*hz*m*t)*np.exp(-t*ring*m**.7) for m,v in partials)
 return a*np.minimum(1,t/.006)*np.minimum(1,(length-t)/.05)
BOX=((1,1),(2,.22),(5.4,.07))
def mix(length,*parts):
 out=np.zeros(int(length*RATE))
 for at,level,a in parts:
  i=int(at*RATE);a=a[:len(out)-i];out[i:i+len(a)]+=a*level
 return out
def room(a):
 out=a.copy()
 for delay,level in ((.031,.2),(.053,.14),(.089,.09)):
  d=int(delay*RATE);out[d:]+=a[:-d]*level
 return out
def boom():
 t=np.arange(int(1*RATE))/RATE
 low=np.sin(2*np.pi*(46*t+9*(1-np.exp(-t*9))))*np.exp(-t*4.5)
 puff=soften(np.random.default_rng(4).normal(size=len(t)),650)*np.exp(-t*6)
 a=(low+puff*2.4)*np.minimum(1,t/.012);a[-3200:]*=np.linspace(1,0,3200);return a
run=lambda notes,step,**k:[(i*step,.8,note(n,.7,**k)) for i,n in enumerate(notes)]
SOUNDS={
 'tick':(.16,record('chip-lay-1',0,.12)),
 'lift':(.42,mix(.26,(0,.7,record('card-slide-4',0,.2)),(0,.35,note(C5,.25,14)))),
 'draw':(.4,record('card-slide-1',0,.42)),
 'place':(.6,mix(.45,(0,.9,record('card-place-2',0,.4)),(.01,.45,note(C4,.4,12)))),
 'shuffle':(.36,record('card-shuffle',0,1.35)),
 'yours':(.55,room(mix(.8,(0,.8,note(C4,.7)),(.17,.8,note(G4,.63))))),
 'child':(.5,room(mix(.95,*run([E5,G5,C6],.13,partials=BOX,ring=5)))),
 'nope':(.55,room(mix(.6,(0,.9,note(G4,.4,9)),(.15,1,note(C4,.45,8))))),
 'grab':(.5,room(mix(.55,*[(i*.045,.6,note(n,.4,10)) for i,n in enumerate([C4,E4,G4,C5,E5])]))),
 'peek':(.42,room(mix(1,*[(i*.07,.6,note(n,.7,5,BOX)) for i,n in enumerate([C5,D5,G5,A5])]))),
 'boom':(.72,boom()),
 'saved':(.55,room(mix(1.2,*run([G4,C5,E5,G5,C6],.095,partials=BOX,ring=4.5)))),
 'win':(.6,room(mix(1.9,*[(at,.75,note(n,min(.8,1.89-at),4)) for at,n in [(0,C5),(.15,C5),(.3,E5),(.45,G5),(.72,E5),(.88,G5),(.88,C5),(1.04,C6),(1.04,E5)]])))
}
for name,(peak,a) in SOUNDS.items():
 a=a/np.abs(a).max()*peak
 with wave.open(f'effects/{name}.wav','wb') as f:
  f.setnchannels(1);f.setsampwidth(2);f.setframerate(RATE);f.writeframes((a*32767).astype('<i2').tobytes())
 print(name,round(len(a)/RATE,2),'s, loudness',round(20*np.log10(np.sqrt((a*a).mean())),1),'dB')
