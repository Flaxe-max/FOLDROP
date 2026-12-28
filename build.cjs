const fs=require('node:fs');
const read=p=>fs.readFileSync('src/'+p,'utf8');
const b64=p=>fs.readFileSync('src/'+p).toString('base64');
const sounds=Object.fromEntries(fs.readdirSync('src/sounds').filter(n=>n.endsWith('.wav')).map(name=>[name.slice(0,-4),b64('sounds/'+name)]));
const modules=['core/dist/capacitor.js','haptics/dist/plugin.js'].map(n=>fs.readFileSync('node_modules/@capacitor/'+n,'utf8').replace(/^\/\/# sourceMappingURL=.*$/gm,''));
const scripts=['physics.js','draw.js','sound.js','game.js'].map(read).join('\n').replace('/*SAMPLES*/{}',()=>JSON.stringify(sounds));
const html=read('index.html')
 .replace('@@FONT@@',b64('barlow-latin-900-normal.woff2'))
 .replace('@@LOAD@@',b64('loading.webp'))
 .replace('/*THEME*/',()=>read('theme.css'))
 .replace('/*GAME*/',()=>modules.join('\n')+'\n'+scripts)
 .replace('</body>',()=>'<script type="text/plain" id="licenses">'+read('Barlow-LICENSE.txt')+'\n'+read('NOTICES.txt')+'</script></body>');
fs.mkdirSync('www',{recursive:true});
fs.writeFileSync('www/index.html',html);
console.log('FOLDROP • '+Buffer.byteLength(html)+' bytes');
