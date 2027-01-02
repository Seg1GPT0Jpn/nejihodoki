const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();
await Promise.all([['any',512,.22,'icon-512'],['any',192,.22,'icon-192'],['mask',512,0,'icon-maskable-512'],['mask',192,0,'icon-maskable-192'],['any',180,0,'apple-touch-icon'],['tiny',32,.2,'favicon-32']].map(async([s,z,r,o])=>{
const p=await b.newPage({viewport:{width:z,height:z}});await p.goto('file://'+__dirname+'/any.svg');
await p.setContent('<base href="file://'+__dirname+'/">');
const svg=require('fs').readFileSync(__dirname+'/'+s+'.svg','base64');
await p.setContent(`<body style="margin:0;background:transparent"><img style="display:block;width:${z}px;height:${z}px;border-radius:${z*r}px" src="data:image/svg+xml;base64,${svg}">`);
await p.waitForTimeout(300);await p.screenshot({path:__dirname+'/'+o+'.png',omitBackground:true});}));
const u=f=>'data:image/png;base64,'+require('fs').readFileSync(__dirname+'/'+f+'.png','base64');
const q=await b.newPage({viewport:{width:900,height:330}});
await q.setContent(`<body style="background:#888"><img src="${u('icon-512')}" width=260> <img src="${u('icon-maskable-512')}" width=260 style="border-radius:50%"> <img src="${u('apple-touch-icon')}" width=180> <img src="${u('favicon-32')}" width=96 style="image-rendering:pixelated"> <img src="${u('favicon-32')}">`);
await q.screenshot({path:__dirname+'/check.png'});await b.close()})()
