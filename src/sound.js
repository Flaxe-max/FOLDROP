'use strict';
// Soft one-shots. Each voice is a filtered recording, never a swept test tone.
const Sound=(()=>{
  const assets=/*SAMPLES*/{};
  let ctx,volume,wet,enabled=true,ready;
  const samples={};
  function set(on){
    enabled=on;
    if(ctx)volume.gain.setTargetAtTime(on?.52:0,ctx.currentTime,.018);
  }
  function unlock(){
    if(!enabled)return;
    try{
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
        volume=ctx.createGain();volume.gain.value=.52;volume.connect(ctx.destination);
        const echo=ctx.createDelay();echo.delayTime.value=.074;
        wet=ctx.createGain();wet.gain.value=.095;wet.connect(echo);echo.connect(volume);
        ready=Promise.all(Object.entries(assets).map(async([name,data])=>{
          const bytes=Uint8Array.from(atob(data),b=>b.charCodeAt(0));
          samples[name]=await ctx.decodeAudioData(bytes.buffer);
        })).catch(()=>{});
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
    }catch{}
  }
  function sample(name,speed,strength,cut,offset=0,tail=.48){
    if(!samples[name])return;
    const source=ctx.createBufferSource(),tone=ctx.createBiquadFilter(),env=ctx.createGain();
    source.buffer=samples[name];source.playbackRate.value=speed*(.97+Math.random()*.06);
    tone.type='lowpass';tone.frequency.value=cut;tone.Q.value=.33;
    const t=ctx.currentTime+offset,life=Math.min(tail,source.buffer.duration/source.playbackRate.value);
    env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(strength,t+.006);
    env.gain.setTargetAtTime(.0001,t+life*.39,life*.155);
    source.connect(tone).connect(env);env.connect(volume);env.connect(wet);source.start(t);source.stop(t+life);
  }
  async function play(event,intensity=1){
    if(!ctx||!enabled)return;await ready;if(!enabled)return;
    switch(event){
      case 'press': sample('click',.76,.43,1900);break;
      case 'fold': sample('swipe',1.45,.4,3600,0,.23);sample('skid',1.22,.28,4400,.025,.16);break;
      case 'release': sample('cloth',1.48,.27,3600,0,.24);sample('swipe',1.8,.2,3800,.012,.18);break;
      case 'touch': sample('stone',.75,.42*intensity,1700);sample('thump',1.26,.31*intensity,1200);break;
      case 'clear': sample('click',1.13,.23,2100);break;
      case 'win': sample('thump',.95,.27,1500);sample('glint',.67,.26,3500,.03,.48);sample('glint',1.02,.16,4200,.14);break;
      case 'miss': sample('cloth',.87,.26,1500);sample('wood',.83,.11,1100,.01,.19);break;
    }
  }
  return {unlock,set,play};
})();
