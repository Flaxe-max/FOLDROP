'use strict';
const Fold=(()=>{
  const dt=1/180,radius=17,floor=686,width=390,count=50;
  const worlds=['Paperland','Iris Vale','Sunset Bay','Jade Peaks','Rose Dunes','Moonlit Alps'];
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  function tip(row,fold){
    const t=row.reverse?1-fold:fold,angle=2.17*t*t*(3-2*t);
    return [row.x+row.d*row.flap*Math.cos(angle),row.y-row.flap*Math.sin(angle)];
  }
  const open=(r,f)=>r.reverse?1-f:f;
  function row(d,x,y,rise=0,flap=0,reverse=false){
    return {x,y,d,rise,flap,reverse,len:d===1?x:width-x};
  }
  function init(level){
    return {...level,x:level.spawn,y:90,vx:0,vy:0,time:0,fold:0,outcome:'',impact:0,
      contact:null,waiting:null,delay:0,passed:0,perfect:true,lowest:90,stalled:0};
  }
  function surface(r,x){return r.y+Math.max(0,(r.x-x)*r.d)*r.rise/r.len-radius}
  function step(s,pressed){
    if(s.outcome)return;
    s.time+=dt;s.impact=0;s.cross=false;
    s.fold=clamp(s.fold+(pressed?1:-1)*dt/.205,0,1);
    // Hinges swing out of the path. The top face supports the ball until it clears.
    // A hinge that closes behind the ball cannot catch it again.
    if(s.waiting){
      const r=s.waiting;
      if(open(r,s.fold)>=.46){
        s.waiting=null;s.vy=s.arrival;s.passed++;s.cross=true;
      }else{
        s.delay+=dt;
        s.y=r.y-radius-Math.sin(Math.min(1,s.delay/.21)*Math.PI)*3.5;
        if(s.delay>.37)s.outcome='miss';
        return;
      }
    }
    if(s.contact){
      const r=s.contact;
      s.vx=r.d*Math.min(225,Math.abs(s.vx)+dt*(180-4*r.rise));
      s.x+=dt*s.vx;s.y=surface(r,s.x);
      if((s.x-r.x)*r.d>=0){
        s.contact=null;s.vy=r.spring?-110:Math.abs(s.vx)*(-r.rise)/r.len;
        if(r.spring){s.impact=186;s.spring=s.time}
      }
    }else{
      const oldY=s.y,oldX=s.x;
      s.vy=Math.min(336,s.vy+dt*510);
      s.vx=clamp(s.vx+dt*s.wind,-225,225);
      s.x+=s.vx*dt;s.y+=s.vy*dt;
      if(s.x<radius||s.x>width-radius){s.x=clamp(s.x,radius,width-radius);s.vx*=-.72}
      for(const r of s.rows){
        if(r.flap){
          if(s.y<r.y-radius || oldY>=r.y-radius || r.order<s.passed)continue;
          const offset=(s.x-r.x)*r.d;
          if(offset<radius || offset>r.flap+radius){s.outcome='miss';return}
          if(open(r,s.fold)<.46){
            s.arrival=s.vy;s.waiting=r;s.y=r.y-radius;s.impact=s.vy;s.vy=0;s.delay=0;s.perfect=false;break;
          }
          s.cross=true;s.passed++;
        }else if((r.x-s.x)*r.d>=0 && oldY<=surface(r,oldX) && s.y>=surface(r,s.x) && s.vy>0){
          s.contact=r;s.y=surface(r,s.x);s.impact=s.vy;
          s.vx=r.d*clamp(s.vy*(-r.rise/r.len)+r.d*s.vx*.28,48,150);
          s.vy=0;break;
        }
      }
    }
    if(s.y>=floor){s.y=floor;s.outcome=Math.abs(s.x-s.goal)<=s.rg-radius*.62?'win':'miss'}
    if(s.y>s.lowest+2){s.lowest=s.y;s.stalled=0}else s.stalled+=dt;
    if(!s.outcome&&(s.stalled>1.45||s.time>10))s.outcome='miss';
  }
  // Trace the same gravity, ramps and optional air currents used in live play.
  // Fit each paper gate to the actual path. Reject unsafe or too-tight layouts.
  function make(i,w){
    let seed=13579+7919*(i+w*count);
    const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const int=(a,b)=>Math.floor(a+rnd()*(b-a+1));
    const pick=a=>a[int(0,a.length-1)];
    for(let attempt=0;attempt<500;attempt++){
      const tutorial=w===0&&i<2;
      const n=tutorial?i+1:Math.min(4,2+Number(i>4||w>0)+Number((i+2*w)%5===4||w===5&&i>12));
      const layouts=n===1?[[3]]:n===2?[[1,4],[2,5],[0,4],[1,5]]:n===3?[[0,2,5],[1,3,5],[0,3,5],[0,2,4],[1,2,5],[0,3,4]]:[[0,2,3,5],[0,1,3,5],[1,2,4,5],[0,1,3,4]];
      const slots=i===6&&w===0?[0,2,4]:pick(layouts);
      const ys=Array.from({length:6},(_,k)=>186+86*k+int(-10,10));
      const spawn=w===0&&i===6?195:tutorial?(i===0?195:170):int(109,281);
      const wind=w>=3&&i%3!==0?pick([-1,1])*int(26,61):0;
      const level={spawn,goal:195,wind,rg:Math.max(36,54-w*2-Math.floor(i/7)),rows:[],gates:n};
      const rampSlots=[0,1,2,3,4,5].filter(k=>!slots.includes(k));
      const ramps=tutorial?[]:[pick(rampSlots)];
      if(!tutorial && (w>=1 || i%3) && n<4)ramps.push(pick(rampSlots.filter(k=>!ramps.includes(k))));
      let valid=true,lastGate=-1,lastDir=pick([-1,1]),previous=false;
      for(let k=0;k<6&&valid;k++){
        const y=ys[k],s=init(level);
        // Only consider earlier solid surfaces in this planning pass.
        s.rows=s.rows.filter(r=>!r.flap);
        while(s.y<y-radius&&!s.outcome)step(s,false);
        if(s.outcome||s.x<69||s.x>321){valid=false;break}
        let d=s.x<153?1:s.x>237?-1:pick([-1,1]);
        let r;
        if(slots.includes(k)){
          const j=slots.indexOf(k);
          if(s.time-lastGate<.235){valid=false;break}
          lastGate=s.time;
          const reversed=j>0&&!tutorial&&(j===1||!previous&&rnd()>.29);
          previous=reversed;
          if(s.x>135&&s.x<255)d=-lastDir;
          lastDir=d;
          const distance=int(35,53);
          r=row(d,Math.round(s.x)-d*distance,y,0,distance+int(34,54),reversed);
          if(r.len<77){valid=false;break}
          r.order=j;
        }else if(ramps.includes(k)){
          if(s.vx>50)d=-1;else if(s.vx< -50)d=1;
          const len=int(29,74);
          r=row(d,Math.round(s.x)+d*len,y,-int(21,41));
          r.spring=w>=2&&i%3===1&&k<5&&ramps[0]===k;
          if(r.len>288||r.len<92){valid=false;break}
        }else{
          d=-lastDir;
          r=row(d,Math.round(s.x)-d*int(48,93),y,-int(7,16));
          if(r.len<65||r.len>241){valid=false;break}
        }
        lastDir=d;r.mint=(k+w)%4===1||(k+w)%4===2;
        level.rows.push(r);
      }
      if(!valid)continue;
      const sim=init({...level,rows:level.rows.filter(r=>!r.flap)});
      while(!sim.outcome)step(sim,false);
      if(sim.y<floor||sim.x<64||sim.x>326)continue;
      level.goal=Math.round(sim.x);
      const check=init(level);
      while(!check.outcome)step(check,advice(check));
      if(check.outcome==='win' && check.perfect && check.passed===n)return level;
    }
    throw Error('Could not construct '+w+'/'+i);
  }
  function target(s){
    return s.waiting || s.rows.find(r=>r.flap&&r.order===s.passed);
  }
  function advice(s){return !target(s)?.reverse}
  const cache=new Map();
  function create(i,w=0){
    const id=w*count+i;
    if(!cache.has(id))cache.set(id,make(i,w));
    return init(cache.get(id));
  }
  return {dt,width,floor,radius,count,worlds,create,tip,step,target,advice};
})();
if(typeof module!=='undefined')module.exports=Fold;
