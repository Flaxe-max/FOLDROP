const test=require('node:test');
const assert=require('node:assert/strict');
const F=require('../src/physics.js');
function run(w,i,policy){
  const s=F.create(i,w);
  let delayed=false,since=-1;
  while(!s.outcome){
    let held=policy==='timed'?F.advice(s):policy==='hold';
    if(policy==='late'){
      if(s.waiting&&s.delay>=.15)delayed=F.advice(s);
      held=delayed;
    }
    const r=F.target(s);
    F.step(s,held);
    if(s.waiting&&since<0)since=s.time;
    if(s.cross)assert((s.x-r.x)*r.d>=F.radius&&(s.x-r.x)*r.d<r.flap);
    assert(Number.isFinite(s.x+s.y+s.vx+s.vy)&&s.time<10.02);
    assert(s.x>=F.radius&&s.x<=F.width-F.radius&&s.fold>=0&&s.fold<=1);
  }
  if(policy==='idle')assert(since>0&&s.time-since<=.38);
  return s;
}
const unique=new Set();
for(let w=0;w<F.worlds.length;w++)test(F.worlds[w]+' • 50 boards / 200 runs',()=>{
  for(let i=0;i<F.count;i++){
    const a=run(w,i,'timed'),late=run(w,i,'late');
    const key=JSON.stringify(a.rows);
    assert(!unique.has(key));unique.add(key);
    assert.equal(a.outcome,'win');assert(a.perfect);assert.equal(a.passed,a.gates);
    assert.equal(late.outcome,'win');assert(!late.perfect);
    assert.equal(run(w,i,'idle').outcome,'miss');
    assert.equal(run(w,i,'hold').outcome,w===0&&i<2?'win':'miss');
  }
});
test('Level 07 • no launch or jam during a late fold',()=>{
  const s=F.create(6);
  while(!s.waiting)F.step(s,false);
  const old=s.y;
  for(let t=0;t<42;t++){F.step(s,true);assert(s.y>=old-4)}
  assert.equal(s.passed,1);assert(s.y>old+20);
});
