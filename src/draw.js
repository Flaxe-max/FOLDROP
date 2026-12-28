'use strict';
const $=id=>document.getElementById(id);
const Paint=(()=>{
  const canvas=$('art'),screen=canvas.getContext('2d',{alpha:false});
  const scale=Math.min(2,Math.max(1.5,devicePixelRatio||1));
  canvas.width=390*scale;canvas.height=820*scale;
  let c=screen,dark=false,skin=0;
  const layer=document.createElement('canvas');
  layer.width=canvas.width; layer.height=canvas.height;
  const paper=layer.getContext('2d');
  for(const ctx of [screen,paper]){ctx.scale(scale,scale);ctx.lineJoin='round';ctx.lineCap='round'}
  let ink='#0a1838';
  const blue=['#81baff','#508aff','#2768ff','#124ce8','#0035ac','#031e6d','#001344'];
  const mint=['#cbffdf','#a9ffce','#7cf3b2','#42d78d','#24ad69','#0b754b','#08472e'];
  const lilac=['#e6dfff','#ccbbff','#a88dff','#8054ec','#582fc7','#3c1f93','#220f57'];
  const peach=['#fff3c3','#ffdda5','#ffaf61','#ff8045','#e85a30','#af3d24','#5e2039'];
  const rose=['#ffe5e7','#ffbdce','#ff88b0','#ed5e91','#c73668','#941f53','#5d183c'];
  const sea=['#cefbff','#9eeeff','#54cfe8','#129cbe','#14738b','#125175','#10315c'];
  const palettes=[[blue,mint],[lilac,blue],[peach,sea],[mint,sea],[rose,peach],[sea,lilac]];
  const finishes=[null,['#ccffff','#6cf9ec','#21d9ca','#11a5b7','#08688b','#69efe7'],
    ['#fff3c4','#ffb1b2','#ff7299','#f03976','#ac1d4e','#ffadc4'],
    ['#ffffff','#dceaff','#a4bbef','#777eea','#463fc5','#c7dcff'],
    ['#ffffed','#fff2a5','#ffd649','#ffa21d','#c76c02','#fff184']];
  let colors=palettes[0];
  const grain=document.createElement('canvas');grain.width=grain.height=300;
  const gc=grain.getContext('2d'),noise=gc.createImageData(300,300);
  for(let i=0;i<noise.data.length;i+=4){
    const v=Math.random()>.5?255:0;
    noise.data[i]=noise.data[i+1]=noise.data[i+2]=v;noise.data[i+3]=Math.random()*8;
  }
  gc.putImageData(noise,0,0);
  const texture=paper.createPattern(grain,'repeat');
  function grad(x,y,X,Y,...stops){
    const g=c.createLinearGradient(x,y,X,Y);
    stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));return g;
  }
  function poly(fill,...p){
    c.beginPath(); c.moveTo(...p[0]); for(const pt of p.slice(1)) c.lineTo(...pt);
    c.closePath(); c.fillStyle=fill; c.fill();
  }
  function line(color,w,...p){
    c.beginPath(); c.moveTo(...p[0]);for(const pt of p.slice(1)) c.lineTo(...pt);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function oval(x,y,w,h,col){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill();
  }
  function shadow(x,y,w,h,opacity){
    c.save(); c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(14,20,32,'+opacity+')');g.addColorStop(.52,'rgba(16,21,33,'+opacity*.42+')');g.addColorStop(1,'rgba(13,23,47,0)');
    oval(0,0,1,1,g);c.restore();
  }
  function cast(y,blur,alpha,draw){
    c.save();c.shadowColor='rgba(5,16,35,'+alpha+')';c.shadowBlur=blur*scale;c.shadowOffsetY=y*scale;c.shadowOffsetX=2;draw();c.restore();
  }
  function ball(x,y,r,alt=1){
    if(r<=0)return;
    if(alt)shadow(x+2,y+1.82*r,r*1.35,r*.93,.35*alt);
    const g=c.createRadialGradient(x-r*.32,y-r*.58,0,x,y,r);
    const palette=finishes[skin]||['#ffc254','#ff9a1f','#ff7104','#ef4b00','#d44200','#ff8936'];
    [0,.23,.55,.84,.96,1].forEach((t,i)=>g.addColorStop(t,palette[i]));
    oval(x,y,r,r,g); c.save();c.translate(x,y);c.scale(r,r);
    c.beginPath();c.moveTo(-.55,-.61);c.quadraticCurveTo(-.34,-.87,.05,-.78);
    c.strokeStyle='#fff9e9';c.lineWidth=.17;c.stroke();
    c.beginPath();c.arc(0,0,.91,.5,2.4);c.strokeStyle='#ffad5444';c.lineWidth=.04;c.stroke();
    c.restore();
  }
  function ribbon(){
    const [b,m]=colors;
    shadow(185,461,190,72,.3);shadow(200,603,188,79,.38);
    const A=[-10,326], B=[104,337], C=[-10,367], D=[112,435], E=[178,404], F=[263,413],
      G=[269,386],H=[316,400],I=[277,470],J=[216,489],K=[71,498],L=[132,516],
      M=[134,590],N=[335,558],O=[401,534],P=[263,578],Q=[401,623];
    cast(19,17,.39,()=>poly(b[5],A,B,E,F,D,[38,357],C));
    poly(grad(48,359,118,407,b[6],b[4]),[37,355],B,D);
    poly(grad(71,332,93,432,b[1],b[3]),B,E,D);
    poly(grad(0,321,93,373,b[1],b[2],b[3]),A,B,C);
    line('#acd9ff',.75,A,B,D);
    cast(20,16,.4,()=>poly(m[5],E,G,H,I,J,L,M,K,[231,450],F));
    poly(grad(226,405,315,454,m[6],m[4],m[3]),F,H,I,J);
    poly(grad(188,391,232,426,m[1],m[2]),E,G,H,F);
    poly(grad(137,407,142,441,b[1],b[2],b[4]),D,E,F);
    line('#a2cfff',.75,D,E,F);line(b[5],1,D,F);
    poly(grad(155,440,171,514,m[3],m[2],m[1]),K,[242,449],J,L);
    line('#ddffe9',.85,K,[242,449]);line('#ceffe2',.9,F,J,L);
    cast(17,15,.39,()=>poly(b[5],K,L,[132,525],N,M));
    poly(grad(155,514,155,598,b[5],b[2],b[3]),[130,523],N,M);
    line(b[5],1,M,N);
    poly(grad(81,487,125,572,m[5],m[3]),K,L,M);line('#b4ffce',1,K,L,M);
    cast(12,9,.32,()=>poly(grad(352,539,357,609,m[2],m[1]),O,P,Q));
    line('#dcffea',.8,O,P);
  }
  function base(row){
    const {d,x,y,len,rise}=row;
    const b=colors[+row.mint];
    c.save();c.translate(x,y);c.scale(d,1);
    const a=[-len-3,rise],pt=[0,0],corner=[-len*.56,rise*.56],top=[-len-3,rise-55],k=[-len*.62,rise-19];
    shadow(-len*.62,16,len*.76,31,.36);
    const tint=grad(-len,0,0,0,b[2],b[1],b[2]);
    cast(9,9,.26,()=>poly(b[5],top,k,pt,corner,[-len-3,rise+42]));
    poly(grad(-len,rise,-len+20,rise+40,b[6],b[4]),a,corner,[-len-3,rise+42]);
    poly(tint,a,k,pt);
    poly(grad(-len,rise-52,-len+28,rise+5,b[1],b[2],b[3]),a,top,[-len*.46,rise*.46]);
    line('#fff9',.65,top,[-len*.46,rise*.46]);line(b[5],1.15,a,pt);
    line('#ffffff88',.7,k,pt);
    if(row.spring){
      for(let j=0;j<3;j++){
        const h=-34-j*9;
        line('#ffffff',2.7,[h-7,-18],[h,-23],[h+7,-18]);
      }
    }
    c.restore();
  }
  function wing(row,amount,focus,t,guide){
    const b=colors[+row.mint],{x,y,d,flap:l}=row,[tx,ty]=Fold.tip(row,amount);
    c.save();c.translate(x,y);c.scale(d,1);
    const u=(tx-x)*d,v=ty-y;
    if(focus || guide){
      c.save();c.setLineDash([1.6,5.5]);c.globalAlpha=.64;
      line(ink,2,[0,0],[l,0],[l-20,-29],[-19,-29],[0,0]);c.restore();
    }
    const lift=Math.min(1,Math.abs(v)/60);
    const a=[0,0],k=[u,v],z=[u-21-lift*5,v-29+lift*57],p=[-20-lift*39,-29+lift*29];
    cast(7,6,.32,()=>poly(b[4],a,k,z,p));
    poly(grad(u,v,0,0,b[1],b[2],b[3]),a,k,z);
    poly(grad(0,-45,-12,0,b[3],b[5],b[6]),a,z,p);
    line('#ffffff99',.8,z,a);line(b[5],1,a,k);
    c.setLineDash([2,4]);line('#ffffffba',1.3,p,a);c.setLineDash([]);
    if(focus || guide){
      c.translate(guide?8:-27,7-2*Math.sin(4*t));
      if(focus && (row.reverse?1-amount:amount)>.46){c.restore();return}
      c.beginPath();c.moveTo(39,-45);c.quadraticCurveTo(36,-76,0,-78);
      c.strokeStyle=ink;c.lineWidth=3.6;c.stroke();line(ink,3.6,[8,-85],[0,-78],[7,-71]);
    }
    c.restore();
  }
  function hole(s){
    const {goal:x,rg:r}=s,y=Fold.floor;
    poly(grad(x,y,x,820,dark?'#17233b':'#e3e3e9',dark?'#0b1226':'#f7f7fa'),[0,749],[x,y-14],[390,749],[390,820],[0,820]);
    poly(grad(x,y,x,625,dark?'#242f48':'#dedee5','#ffffff00'),[x-r,y],[x+r,y],[x+95,594],[x-109,594]);
    oval(x,y,r+2,r*.48+2,'#fffcfa');oval(x,y,r,r*.48,grad(x,y-r/2,x,y+r/2,'#ff7900','#ffae37','#ff7300'));
    oval(x,y,r-7,r*.48-6,grad(x,y-21,x,y+19,'#511400','#953000','#d04700'));
  }
  function cache(s,world,night=false,finish=0){
    dark=night;skin=finish;ink=dark?'#eff6ff':'#0a1838';
    colors=palettes[world];c=paper;
    c.fillStyle=dark?grad(0,0,250,820,'#111933','#1b2740','#10182f'):grad(0,0,250,820,'#f4f4f8','#fdfcfc','#f2f2f6');c.fillRect(0,0,390,820);
    if(dark){
      for(let i=0;i<48;i++){
        const x=12+((i*311.9)%368),y=94+((i*i*9.3+134*i)%605);
        oval(x,y,i%5?.7:1.3,i%5?.7:1.3,i%5?'#dbeaff38':'#dbeaff68');
      }
    }
    if(s){hole(s);s.rows.forEach(base)}else ribbon();
    c.fillStyle=texture;c.fillRect(0,0,390,820);
    c=screen;
  }
  function draw(s,t,trail,finish){
    c.drawImage(layer,0,0,390,820);
    if(!s){ball(195,309+Math.sin(t*2.5)*5,30);return}
    const next=Fold.target(s);
    if(s.wind){
      c.save();c.globalAlpha=.21;
      for(let i=0;i<10;i++){
        const y=130+i*54,x=(((i*97+t*s.wind*2.4)%480)+480)%480-45;
        line(ink,1.6,[x,y],[x+15,y-1],[x+34,y]);
      }c.restore();
    }
    for(const row of s.rows)if(row.flap){
      const passed=row.order<s.passed;
      let f=s.fold;
      if(passed && s.y<row.y+52){
        const k=Math.max(0,Math.min(1,(s.y-row.y-8)/44));f=f*k+(row.reverse?0:1)*(1-k);
      }
      wing(row,f,next===row&&!s.outcome,t,false);
      if(passed){
        c.save();c.globalAlpha=.85;
        const x=row.x-row.d*24,y=row.y-9;
        line('#fff',2.7,[x-5,y],[x-1,y+4],[x+6,y-4]);c.restore()
      }
    }
    trail.forEach(([x,y],i)=>{
      if(Math.hypot(x-s.x,y-s.y)>24)oval(x,y,1.7+i*.09,1.7+i*.09,(dark?'rgba(195,221,255,':'rgba(7,17,43,')+(.13+i*.06)+')');
    });
    let {x,y}=s, size=Fold.radius;
    if(s.waiting&&!s.outcome){
      c.beginPath();c.arc(x,y,22,-Math.PI/2,Math.PI*2*(1-s.delay/.375)-Math.PI/2);
      c.strokeStyle=dark?'#ffe7c6':'#ec7718';c.lineWidth=2;c.stroke();
    }
    if(s.lastPass&&s.time-s.lastPass.when<.34){
      const v=(s.time-s.lastPass.when)/.34;
      c.save();c.globalAlpha=(1-v)*.86;
      for(let j=0;j<6;j++){
        const a=j*2.399;
        c.save();c.translate(s.lastPass.x+Math.cos(a)*(16+33*v),s.lastPass.y+Math.sin(a)*(12+28*v)-15*v);
        c.rotate(a+v*2);poly(colors[j%2][2],[-2,-3],[3,0],[0,4]);c.restore()
      }
      c.restore();
    }
    if(s.outcome==='win'){x+=(s.goal-x)*finish;y+=finish*8;size*=1-finish**2}
    if(s.outcome==='miss'){c.save();c.globalAlpha=1-finish; y+=finish*11}
    if(dark && size>1){
      c.save();c.globalAlpha=.17;c.shadowColor='#ffab56';c.shadowBlur=29;oval(x,y,size+1,size+1,'#ffb34d');c.restore();
    }
    const a=Math.max(0,1-(s.time-(s.lastHit??-10))/.17);
    const squeeze=.14*Math.sin(a*Math.PI);
    c.save();c.translate(x,y+size*squeeze);c.scale(1+squeeze*.7,1-squeeze);
    ball(0,0,size,s.outcome?0:1);c.restore();
    if(s.outcome==='miss')c.restore();
    if(s.outcome==='win'){
      for(let i=0;i<16;i++){
        const a=(i*2.4),k=finish*93;
        c.save();c.translate(x+Math.cos(a)*k,y-k*(1.25+Math.sin(a))+.7*k*finish);
        c.rotate(i+finish*6);c.globalAlpha=1-finish;c.fillStyle=[colors[0][2],colors[1][2],'#ff7900'][i%3];c.fillRect(-3,-4,6,8);c.restore();
      }
    }
  }
  return {cache,draw};
})();
