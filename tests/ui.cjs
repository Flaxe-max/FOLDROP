const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve('www/index.html')).href;
(async()=>{
  const b=await chromium.launch(process.env.PW_CHANNEL?{channel:process.env.PW_CHANNEL}:{});
  try{
    for(const [width,height] of [[390,844],[430,932],[360,740]]){
      const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:2});
      const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8500);
      await p.addInitScript(()=>{
        window.effects=[];window.vib=[];
        navigator.vibrate=pattern=>{window.vib.push(pattern);return true};
        const play=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){window.effects.push(this.buffer.length);return play.apply(this,args)};
      });
      const tap=s=>p.locator(s).tap(),text=s=>p.getByText(s,{exact:true}).tap();
      const shot=s=>p.screenshot({path:'checks/'+s+'-'+width+'.png'});
      await p.goto(url);
      await p.locator('#engine').waitFor();await p.locator('#land.visible').waitFor();
      assert(await p.evaluate(()=>document.getElementById('vista').naturalHeight>1000));
      await p.locator('#boot').waitFor({state:'hidden'});
      for(const sel of ['#logo','#play','#world','#settings','#shelf']){
        const box=await p.locator(sel).boundingBox();
        assert(box.x>=-1&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1);
      }
      await shot('home');
      await tap('#next');assert.equal(await p.innerText('#worldName'),'Iris Vale');await tap('#prev');
      await tap('#settings');await text('Dark theme');await text('Vibration');await text('Sound');
      await p.reload();await tap('#boot');await tap('#settings');
      assert(await p.locator('body.night').count());assert.equal(await p.getAttribute('.switch:first-child','aria-pressed'),'false');
      assert.equal(await p.getAttribute('.switch:nth-child(2)','aria-pressed'),'false');
      await text('Sound');await text('Vibration');await text('Done');
      await tap('#shelf');await text('›');await tap('[aria-label="Level 50"]');
      assert.equal(await p.innerText('#level'),'LEVEL 50');await tap('#pause');await text('Resume');
      await tap('#back');await tap('#shelf');await tap('[aria-label="Level 07"]');
      assert.equal(await p.innerText('#level'),'LEVEL 07');
      await p.waitForTimeout(320);await shot('level07');
      await p.getByText('RETRY',{exact:true}).waitFor();
      await text('RETRY');await tap('#pause');await text('Restart');await tap('#back');
      await tap('#play');assert.equal(await p.innerText('#level'),'LEVEL 01');
      const touch=await p.context().newCDPSession(p);
      await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:width/2,y:height*.72}]});
      await p.getByText('NEXT LEVEL',{exact:true}).waitFor();
      await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await p.waitForTimeout(250);await shot('success');await text('NEXT LEVEL');
      assert.equal(await p.innerText('#level'),'LEVEL 02');
      const info=await p.evaluate(()=>({progress:JSON.parse(localStorage.foldrop1).progress[0],effects:new Set(effects).size,vibration:vib.length}));
      assert.equal(info.progress,1);assert(info.effects>=4);assert(info.vibration>=2);
      assert.deepEqual(errors,[]);console.log(width+'x'+height+' passed',info);await p.close();
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
