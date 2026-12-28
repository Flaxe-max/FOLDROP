'use strict';
(()=>{
  const worlds=Fold.worlds;
  const pref={world:0,progress:[],wins:{},sound:true,vibrate:true,dark:false,skin:0};
  try{Object.assign(pref,JSON.parse(localStorage.getItem('foldrop1')))}catch{}
  pref.progress=worlds.map((_,i)=>Math.min(49,Math.max(0,pref.progress[i]|0)));
  const save=()=>{try{localStorage.setItem('foldrop1',JSON.stringify(pref))}catch{}};
  let world=pref.world|0,level=0,sim=null,held=false,pointer=null,trail=[],clock=0,age=0,acc=0,ending=0,mode='boot';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const native=Capacitor.isNativePlatform()&&Capacitor.isPluginAvailable('Haptics');
  const haptic=native||typeof navigator.vibrate==='function';
  const num=n=>String(n).padStart(2,'0');
  const total=()=>Object.keys(pref.wins).length;
  const cleared=()=>Array.from({length:50},(_,i)=>pref.wins[world*50+i]).filter(Boolean).length;
  function fit(){
    const safe=$('safe').getBoundingClientRect(),w=innerWidth,h=safe.height;
    const scale=Math.min(w/390,h/820),shell=$('shell');
    shell.style.setProperty('--scale',scale);shell.style.width=390*scale+'px';shell.style.height=820*scale+'px';
    shell.style.top=(safe.top+safe.bottom-innerHeight)/2+'px';
    const mobile=w/h<.68;
    shell.style.borderRadius=mobile?'0px':'28px';shell.style.boxShadow=mobile?'none':'0 14px 50px #263b5540';
    document.body.classList.toggle('mobile',mobile);
  }
  addEventListener('resize',fit);fit();
  function theme(){
    document.body.classList.toggle('night',pref.dark);
    document.querySelector('meta[name=theme-color]').content=pref.dark?'#10182f':'#f6f6f9';
  }
  theme();Sound.set(pref.sound);document.body.classList.add('intro');
  function buzz(kind='light'){
    if(!pref.vibrate||!haptic)return;
    try{
      if(native){
        const h=capacitorHaptics.Haptics;
        (kind==='win'?h.notification({type:'SUCCESS'}):h.impact({style:kind==='hit'?'MEDIUM':'LIGHT'})).catch(()=>{});
      }else navigator.vibrate(kind==='win'?[14,42,20]:kind==='hit'?15:9);
    }catch{}
  }
  function release(){held=false;pointer=null}
  function close(){
    $('overlay').hidden=true;$('menu').inert=$('stage').inert=false;
  }
  function btn(label,act,cls=''){
    const b=document.createElement('button');b.textContent=label;b.onclick=act;b.className=cls;return b;
  }
  function dialog(title,entries,caption=''){
    release();$('title').textContent=title;$('caption').textContent=caption;
    $('sheet').querySelector('.medal')?.remove();
    $('options').replaceChildren(...entries.map(e=>btn(...e)));
    $('overlay').hidden=false;$('menu').inert=$('stage').inert=true;
  }
  function paint(){Paint.cache(sim,world,pref.dark,pref.skin);Paint.draw(sim,reduced?0:clock,trail,ending)}
  function show(id){
    const el=$(id);el.hidden=false;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');
  }
  function home(){
    release();close();sim=null;mode='menu';$('stage').hidden=true;
    $('worldName').textContent=worlds[world];$('worldName').dataset.count=cleared()+' / 50';
    $('levelLabel').textContent='LEVEL '+num(pref.progress[world]+1);
    paint();show('menu');
  }
  function settings(){
    mode='settings';
    const rows=[['Sound','sound'],['Vibration','vibrate'],['Dark theme','dark']];
    dialog('Settings',[...rows.map(([label,key])=>[label,()=>{
      pref[key]=!pref[key];save();
      if(key==='sound'){Sound.set(pref.sound);Sound.unlock();Sound.play('press')}
      if(key==='vibrate')buzz('hit');
      if(key==='dark'){theme();paint()}
      settings();
    },'switch']),['Marbles',collection],['Level select',()=>select()],['Done',home,'primary']]);
    rows.forEach(([,key],i)=>{
      const b=$('options').children[i];
      if(key==='vibrate'&&!haptic){
        b.disabled=true;const small=document.createElement('small');small.textContent='Unsupported';b.append(small);return;
      }
      b.setAttribute('aria-pressed',String(pref[key]));b.append(document.createElement('b'));
    });
  }
  const marbles=[['Tangerine',0,'#ff9221','#db4100'],['Lagoon',5,'#50eee4','#087491'],['Peony',20,'#ff90b0','#b91056'],['Opal',50,'#cfebff','#6051d0'],['Sunbeam',100,'#ffe55a','#f48b10']];
  function collection(){
    mode='marbles';const n=total();
    dialog('Marbles',[...marbles.map(([name],i)=>[name,()=>{
      pref.skin=i;save();paint();buzz();collection();
    },'swatch']),['Done',home,'primary']],n+' / 300 levels cleared');
    marbles.forEach(([,goal,tint,shade],i)=>{
      const b=$('options').children[i];b.style.setProperty('--tint',tint);b.style.setProperty('--shade',shade);
      b.disabled=n<goal;b.setAttribute('aria-pressed',String(pref.skin===i));
      const text=document.createElement('small');
      text.textContent=b.disabled?goal+' clears':pref.skin===i?'Selected':'Equip';b.append(text);
    });
  }
  function select(page=Math.floor(pref.progress[world]/25)){
    mode='select';
    dialog(worlds[world],[['Done',home,'primary']],cleared()+' / 50 cleared  ·  '+Array.from({length:50},(_,i)=>pref.wins[world*50+i]).filter(x=>x===2).length+' perfect');
    const grid=document.createElement('div');grid.className='grid';
    for(let i=page*25;i<page*25+25;i++){
      const score=pref.wins[world*50+i];
      const b=btn(num(i+1),()=>start(i),[score?'won':'',score===2?'clean':'',i===pref.progress[world]?'current':''].join(' '));
      b.setAttribute('aria-label','Level '+num(i+1));grid.append(b);
    }
    const pager=document.createElement('div');pager.className='pager';
    pager.append(btn('‹',()=>select(1-page)),page?'26 – 50':'01 – 25',btn('›',()=>select(1-page)));
    $('options').prepend(grid,pager);
  }
  function start(i){
    close();release();mode='playing';level=i;sim=Fold.create(i,world);
    trail=[];age=acc=ending=0;
    $('menu').hidden=true;$('level').textContent='LEVEL '+num(i+1);
    $('steps').replaceChildren(...Array.from({length:sim.gates},()=>document.createElement('i')));
    cue();paint();show('stage');
  }
  function cue(){
    const next=Fold.target(sim),text=next?(next.reverse?'RELEASE TO OPEN':'HOLD TO FOLD'):'';
    if($('action').textContent!==text)$('action').textContent=text;
    $('hint').classList.toggle('done',!next);$('hint').classList.toggle('release',!!next?.reverse);
    [...$('steps').children].forEach((el,i)=>el.className=i<sim.passed?'past':i===sim.passed?'next':'');
  }
  function pause(){
    if(mode!=='playing'||sim.outcome)return;
    mode='paused';
    dialog('Paused',[['Resume',resume,'primary'],['Restart',()=>start(level)],['Main menu',home]],worlds[world]+'  ·  Level '+num(level+1));
  }
  function resume(){close();mode='playing';last=performance.now()}
  function result(){
    mode='result';
    if(sim.outcome==='miss'){
      dialog('Try again',[['RETRY',()=>start(level),'primary'],['Main menu',home]],
        sim.waiting?(sim.waiting.reverse?'Release at the next fold.':'Hold a little earlier.'):'Time the next fold.');
      return;
    }
    const id=world*50+level,first=!pref.wins[id];
    pref.wins[id]=Math.max(pref.wins[id]||0,sim.perfect?2:1);
    const unlocked=first&&marbles.find(m=>m[1]===total());
    const final=level===49,complete=cleared()===50;
    if(level===pref.progress[world]){
      let cursor=level;
      while(cursor<50&&pref.wins[world*50+cursor])cursor++;
      pref.progress[world]=Math.min(cursor,49);
    }
    save();
    const detail=unlocked?unlocked[0]+' unlocked':(sim.perfect?'Perfect folds':'Level clear')+'  ·  '+cleared()+' / 50';
    dialog(complete?'World complete':sim.perfect?'Perfect!':'Level clear',[[final?'NEXT WORLD':'NEXT LEVEL',()=>{
      if(final){world=(world+1)%worlds.length;pref.world=world;save();start(pref.progress[world])}else start(level+1);
    },'primary'],[unlocked?'Marbles':'Replay',unlocked?collection:()=>start(level)],['Main menu',home]],detail);
    const icon=document.createElement('div');icon.className='medal';
    icon.innerHTML='<svg width="68" height="55" viewBox="0 0 80 63" style="margin:auto"><path fill="#6ce5ab" d="M2 1L45 29L78 9L51 57L33 50Z"/><path fill="#2766ff" d="M2 1L37 39L21 59L33 28Z"/><path fill="#1852d7" d="M37 39L78 9L51 57Z"/><path fill="#98ffd3" d="M13 24L2 1L37 39Z"/></svg>';
    $('sheet').prepend(icon);
  }
  function changeWorld(delta){
    world=(world+worlds.length+delta)%worlds.length;pref.world=world;save();home();
  }
  $('prev').onclick=()=>changeWorld(-1);$('next').onclick=()=>changeWorld(1);
  $('play').onclick=()=>start(pref.progress[world]);$('settings').onclick=settings;
  $('shelf').onclick=()=>select();$('back').onclick=home;$('pause').onclick=pause;
  addEventListener('pointerdown',e=>{
    Sound.unlock();
    if(e.target.closest('button:not(:disabled)')&&!e.target.closest('.switch'))Sound.play('press');
  },{capture:true});
  function press(){
    if(held||mode!=='playing'||sim.outcome)return;
    held=true;Sound.play('fold');buzz();
  }
  function up(){if(held){release();Sound.play('release');buzz()}}
  $('stage').addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||mode!=='playing'||sim.outcome||e.target.closest('button'))return;
    e.preventDefault();pointer=e.pointerId;$('stage').setPointerCapture(pointer);press();
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    $('stage').addEventListener(name,e=>{if(pointer===e.pointerId)up()});
  }
  addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('keydown',e=>{
    if(e.repeat||mode==='boot')return;
    if(e.key==='Escape'){if(mode==='paused')resume();else if(mode==='playing')pause();else home()}
    if(e.code==='Space'&&mode==='playing'){e.preventDefault();Sound.unlock();press()}
    if(e.code==='KeyR'&&['playing','result','paused'].includes(mode))start(level);
  });
  addEventListener('keyup',e=>{if(e.code==='Space')up()});
  addEventListener('blur',()=>{release();pause()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){release();pause()}});
  function update(elapsed){
    age+=elapsed;
    if(sim.outcome){
      ending=Math.min(1,ending+elapsed/(sim.outcome==='miss'?.115:.45));
      if(ending>=1)result();
      return;
    }
    acc+=elapsed;
    while(acc>=Fold.dt&&!sim.outcome){
      Fold.step(sim,held);acc-=Fold.dt;
      if(sim.impact>90){
        sim.lastHit=sim.time;Sound.play('touch',Math.min(1,sim.impact/320));buzz('hit');
      }
      if(sim.cross){if(!reduced)sim.lastPass={when:sim.time,x:sim.x,y:sim.y};cue();Sound.play('clear')}
      const tail=trail.at(-1);
      if(!tail||Math.hypot(sim.x-tail[0],sim.y-tail[1])>13){
        trail.push([sim.x,sim.y]);if(trail.length>9)trail.shift();
      }
    }
    if(sim.outcome){release();Sound.play(sim.outcome);buzz(sim.outcome==='win'?'win':'light')}
  }
  let last=performance.now(),menuRender=-1;
  function frame(now){
    const elapsed=Math.min(.12,Math.max(0,(now-last)/1000));last=now;clock+=elapsed;
    const playing=mode==='playing';
    if(playing)update(elapsed);
    if(playing||(mode==='menu'&&!reduced&&clock-menuRender>.025)){
      Paint.draw(sim,reduced?0:clock,trail,ending);menuRender=clock;
    }
    requestAnimationFrame(frame);
  }
  const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  async function boot(){
    const logo=$('logo').cloneNode(true);logo.removeAttribute('id');logo.classList.add('word');
    for(const n of ['fold','cap','gloss']){
      logo.querySelector('#'+n).id='intro-'+n;
      logo.querySelectorAll('[fill="url(#'+n+')"]').forEach(el=>el.setAttribute('fill','url(#intro-'+n+')'));
    }
    $('land').append(logo);
    const decoded=$('vista').decode().catch(()=>{});
    const warm=document.fonts.ready.then(()=>{Fold.create(pref.progress[world],world);paint()});
    const skip=new Promise(resolve=>$('boot').addEventListener('pointerdown',resolve,{once:true}));
    await Promise.all([decoded,Promise.race([skip,sleep(reduced?550:1570)])]);
    document.body.classList.add('landscapeIntro');$('land').classList.add('visible');$('bar').style.width='38%';
    await Promise.all([warm,Promise.race([skip,sleep(480)])]);$('bar').style.width='76%';
    await Promise.race([skip,sleep(410)]);$('bar').style.width='100%';
    await Promise.race([skip,sleep(560)]);
    document.body.classList.remove('intro','landscapeIntro');home();$('boot').classList.add('fade');await sleep(410);$('boot').hidden=true;
  }
  requestAnimationFrame(frame);boot();
})();
