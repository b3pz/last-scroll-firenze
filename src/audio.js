// Locally synthesized, non-musical game ambience. Audio starts only after a gesture.
export function createAudio(){
 let ctx,master,bed,water,scene='casa',enabled=false,volume=.45,voices=[];
 try{const p=JSON.parse(localStorage.getItem('scroll-audio')||'null');if(p){enabled=!!p.enabled;volume=Math.max(0,Math.min(1,Number(p.volume)||0));}}catch{}
 function persist(){try{localStorage.setItem('scroll-audio',JSON.stringify({enabled,volume}));}catch{}}
 function init(){
  if(ctx)return true;
  const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext)return false;
  try{ctx=new AudioContext();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
   const length=ctx.sampleRate*3,buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);
   let last=0;for(let i=0;i<length;i++){last=(last+.025*(Math.random()*2-1))/1.025;data[i]=last*3*Math.min(1,i/600,(length-1-i)/600);}
   const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;
   const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=450;
   bed=ctx.createGain();bed.gain.value=.18;source.connect(filter);filter.connect(bed);bed.connect(master);source.start();
   const stream=ctx.createBufferSource();stream.buffer=buffer;stream.loop=true;
   const band=ctx.createBiquadFilter();band.type='bandpass';band.frequency.value=1700;band.Q.value=.7;
   water=ctx.createGain();water.gain.value=0;stream.connect(band);band.connect(water);water.connect(master);stream.start();
   const drift=ctx.createOscillator(),depth=ctx.createGain();drift.frequency.value=.13;depth.gain.value=.025;
   drift.connect(depth);depth.connect(bed.gain);drift.start();
   voices=[filter,source,stream,drift];return true;
  }catch{return false;}
 }
 function apply(){
  if(!ctx)return;
  const t=ctx.currentTime;
  master.gain.setTargetAtTime(enabled&&!document.hidden?volume:0,t,.15);
  voices[0]?.frequency.setTargetAtTime(scene==='street'||scene==='firenze'?1100:scene==='futuro'?720:330,t,.7);
  const outdoors=scene==='street'||scene==='firenze'||scene==='futuro';
  bed?.gain.setTargetAtTime(outdoors ? .32 : .13,t,.7);
  water?.gain.setTargetAtTime(scene==='street'||scene==='firenze' ? .16 : 0,t,.9);
 }
 async function unlock(){
  if(!enabled)return;
  if(init()){try{if(ctx.state==='suspended')await ctx.resume();apply();}catch{}}
 }
 function cue(kind='tap'){
  if(!enabled||!ctx||ctx.state!=='running')return;
  const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(kind==='scroll'?240:kind==='chapter'?370:510,t);
  osc.frequency.exponentialRampToValueAtTime(kind==='chapter'?220:180,t+.12);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.035,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+.16);
  osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+.18);osc.onended=()=>{osc.disconnect();gain.disconnect();};
 }
 function visibility(){apply();}
 document.addEventListener('visibilitychange',visibility);
 return {
  get enabled(){return enabled;},get volume(){return volume;},
  async toggle(){enabled=!enabled;persist();if(enabled)await unlock();else apply();return enabled;},
  setVolume(v){volume=Math.max(0,Math.min(1,v));persist();apply();},
  setScene(s){scene=s;apply();},
  unlock,cue,dispose(){document.removeEventListener('visibilitychange',visibility);if(ctx){ctx.close().catch(()=>{});ctx=null;}}
 };
}
