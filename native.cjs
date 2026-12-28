const fs=require('node:fs');
const target=process.argv[2];
const load=file=>fs.readFileSync(file,'utf8');
function asset(name,path){fs.copyFileSync('resources/'+name+'.png',path)}
if(target==='android'){
  const root='android/app/src/main/',res=root+'res/';
  const path=root+'AndroidManifest.xml';
  let xml=load(path);
  if(!xml.includes('android:screenOrientation='))xml=xml.replace('<activity','<activity android:screenOrientation="portrait"');
  if(!xml.includes('android.permission.VIBRATE'))xml=xml.replace('</manifest>','    <uses-permission android:name="android.permission.VIBRATE" />\n</manifest>');
  fs.writeFileSync(path,xml);
  for(const [density,n] of Object.entries({mdpi:48,hdpi:72,xhdpi:96,xxhdpi:144,xxxhdpi:192})){
    const prefix=res+'mipmap-'+density+'/ic_launcher';
    asset('icon-'+n,prefix+'.png');asset('icon-'+n,prefix+'_round.png');
    asset('adaptive-'+n,prefix+'_foreground.png');
  }
  for(const dir of fs.readdirSync(res).filter(x=>x.startsWith('drawable'))){
    const path=res+dir+'/splash.png';if(fs.existsSync(path))asset('launch',path);
  }
}else if(target==='ios'){
  const root='ios/App/App/',res=root+'Assets.xcassets/';
  const file=root+'Info.plist';
  const plist=load(file).replace(/(<key>UISupportedInterfaceOrientations(?:~ipad)?<\/key>\s*)<array>[\s\S]*?<\/array>/g,
    '$1<array><string>UIInterfaceOrientationPortrait</string></array>')
    .replace(/(<key>UIViewControllerBasedStatusBarAppearance<\/key>\s*)<true\/>/,'$1<false/>\n    <key>UIStatusBarHidden</key><true/>\n    <key>UIRequiresFullScreen</key><true/>');
  fs.writeFileSync(file,plist);
  asset('icon',res+'AppIcon.appiconset/AppIcon-512@2x.png');
  for(const file of fs.readdirSync(res+'Splash.imageset').filter(x=>x.endsWith('.png')))asset('launch',res+'Splash.imageset/'+file);
}else throw Error('Expected android or ios');

