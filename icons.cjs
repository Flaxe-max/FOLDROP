// Reuse the game wordmark for native launchers. Only needed when changing artwork.
const {chromium}=require('playwright');
const fs=require('node:fs');
(async()=>{
  fs.mkdirSync('resources',{recursive:true});
  const browser=await chromium.launch(process.env.PW_CHANNEL?{channel:process.env.PW_CHANNEL}:{});
  try{
    const p=await browser.newPage();
    const logo=fs.readFileSync('src/index.html','utf8').split('<svg id="logo"')[1].split('</svg>')[0];
    const mark=logo.slice(logo.indexOf('<defs>'),logo.indexOf('<path d="M119'));
    const orb=logo.slice(logo.indexOf('<circle cx="289"'));
    await p.setContent('<style>body{margin:0;background:#f7f7fa;display:grid;place-items:center;height:100vh}</style>'+
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 96 96">'+mark+'</g><g transform="translate(-103 43) scale(.83) translate(-83 -11)">'+orb+'</g></svg>');
    for(const [name,size,ratio] of [['icon',1024,73],['adaptive',432,51],['launch',1280,18],
      ...[48,72,96,144,192].flatMap(n=>[['icon-'+n,n,67],['adaptive-'+n,n*2.25,51]])]){
      await p.setViewportSize({width:size,height:size});
      await p.locator('svg').evaluate((el,r)=>el.style.width=r+'%',ratio);
      await p.screenshot({path:'resources/'+name+'.png'});
    }
  }finally{await browser.close()}
})();
