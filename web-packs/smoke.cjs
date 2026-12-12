const assert=require('node:assert/strict');const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});try{
const page=await browser.newPage({viewport:{width:1280,height:850}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});await page.locator('#enter').click();
assert.equal(await page.locator('.fighter').count(),20);assert.equal(await page.locator('#topbar [data-bgm]').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('#stage option').count(),59);
const decoded=await page.evaluate(async()=>{const p=window.ROSTER.stages.flatMap(s=>[s.image,s.front].filter(Boolean));return Promise.all(p.map(s=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im.naturalWidth===800&&im.naturalHeight===600);im.onerror=()=>resolve(false);im.src=s})))});
assert.ok(decoded.every(Boolean),'Stage or foreground decode failed');
const audio=await page.evaluate(async()=>Promise.all(['assets/ready-audio/music/menu-loop.ogg','assets/ready-audio/music/battle-loop.ogg',...window.ROSTER.fighters.map(f=>Object.values(f.actions).flatMap(a=>a.soundEvents||[])[0]?.[1]).filter(Boolean)].map(path=>new Promise(resolve=>{const a=new Audio();const timer=setTimeout(()=>resolve(false),10000);a.oncanplay=()=>{clearTimeout(timer);resolve(true)};a.onerror=()=>{clearTimeout(timer);resolve(false)};a.src=path;a.load()}))));

await page.click('#help');await page.waitForSelector('#guide[open]');await page.click('#closeGuide');
await page.fill('#filter','Akaza');assert.equal(await page.locator('.fighter:visible').count(),1);
await page.click('#random');assert.equal(await page.textContent('#p1Name'),'Akaza');
await page.fill('#filter','');
assert.ok(audio.every(Boolean),'Original voice or music decode failed');
for(let n=0;n<20;n++){
await page.locator('#p1slot').click();await page.locator('.fighter').nth(n).click();await page.locator('#p2slot').click();await page.locator('.fighter').nth((n+1)%20).click();
await page.locator('#stage').selectOption(String((n*7)%59));await page.locator('#mode').selectOption('local');await page.locator('#start').click();await page.waitForFunction(()=>__game.players.length===2,null,{timeout:15000});
await page.evaluate(()=>{let [p,q]=__game.players;p.x=180;q.x=670;p.y=q.y=535;p.vy=q.vy=0;p.dir=1;q.dir=-1;p.stun=p.lock=0;});
await page.keyboard.press('Shift');
await page.waitForFunction(()=>{const p=__game.players[0];return p.dashTime>0&&p.x>225&&p.anim==='dash'&&(!p.f.motionAtlas||p.f.actions.dash.frames[0][0]<p.f.motionStart||p.frameImage===p.motionIm)},null,{timeout:3000});
await page.waitForFunction(()=>__game.players[0].dashTime===0,null,{timeout:3000});
assert.ok(await page.evaluate(()=>__game.players[0].x>340),'dash displacement must exceed walking');
if(n===0){
 await page.keyboard.press('a');await page.waitForTimeout(65);await page.keyboard.press('a');
 await page.waitForFunction(()=>__game.players[0].dashTime>0&&__game.players[0].dashDir===-1,null,{timeout:2500});
 await page.waitForFunction(()=>__game.players[0].dashTime===0,null,{timeout:2500});
}
console.log('PASS dash animation and displacement',await page.evaluate(()=>__game.players[0].f.id));

for(const k of ['j','u','i']){
await page.waitForFunction(()=>__game.players[0].lock===0,null,{timeout:12000});
await page.evaluate(()=>{let [p,q]=__game.players;p.x=350;q.x=395;p.dir=1;q.dir=-1;p.energy=100;q.hp=1000;p.stun=q.stun=0;p.y=q.y=535;p.vy=q.vy=0;});
await page.keyboard.press(k);
await page.waitForFunction(()=>__game.players[1].hp<1000,null,{timeout:12000});
}
console.log('PASS native timing and damage',await page.evaluate(()=>__game.players[0].f.id));await page.locator('#back').click();}

// Mirror match must load with a shared atlas, including on a fresh browser.
await page.locator('#p1slot').click();await page.locator('.fighter').nth(0).click();
await page.locator('#p2slot').click();await page.locator('.fighter').nth(0).click();
await page.locator('#mode').selectOption('training');await page.locator('#start').click();
await page.waitForFunction(()=>__game.players.length===2&&__game.players.every(p=>p.f.id==='ace'),null,{timeout:30000});
await page.evaluate(()=>{let [p,q]=__game.players;p.x=180;q.x=700;});
await page.keyboard.press('Shift');
await page.waitForFunction(()=>__game.players[0].anim==='dash'&&__game.players[0].t>.35,null,{timeout:3000});
await page.waitForFunction(()=>__game.players[0].dashTime===0,null,{timeout:3000});
await page.keyboard.press('i');
await page.waitForFunction(()=>{const p=__game.players[0];return p.anim==='super'&&p.t>3.8},null,{timeout:12000});
await page.waitForFunction(()=>__game.players[0].lock===0,null,{timeout:12000});
await page.locator('#back').click();
console.log('PASS shared atlas and full original dash/super duration');

// Empty special conversion must use a visibly animated original alternate, never a one-frame pose.
const gaara=await page.evaluate(()=>ROSTER.fighters.findIndex(f=>f.id==='gaara'));
await page.locator('#p1slot').click();await page.locator('.fighter').nth(gaara).click();
await page.locator('#p2slot').click();await page.locator('.fighter').nth(0).click();
await page.locator('#mode').selectOption('local');await page.locator('#start').click();
await page.waitForFunction(()=>__game.players.length===2&&__game.players[0].f.id==='gaara');
await page.evaluate(()=>{let [p,q]=__game.players;p.x=200;q.x=245;p.energy=100});
await page.keyboard.press('u');
await page.waitForFunction(()=>__game.players[0].attackKey==='downSkill');
assert.equal(await page.locator('#commandStatus').textContent(),'Variante original temporária');
await page.waitForFunction(()=>__game.players[1].hp<1000,null,{timeout:4000});
await page.waitForFunction(()=>__game.players[0].lock===0);
await page.locator('#back').click();
// Attack pressed during a dash must be queued and play only after dash recovery.
await page.locator('#p1slot').click();await page.locator('.fighter').nth(0).click();
await page.locator('#p2slot').click();await page.locator('.fighter').nth(1).click();
await page.locator('#mode').selectOption('training');await page.locator('#start').click();
await page.waitForFunction(()=>__game.players.length===2&&__game.players[0].f.id==='ace');
await page.evaluate(()=>{let [p,q]=__game.players;p.x=150;q.x=700});
await page.keyboard.press('Shift');
await page.waitForFunction(()=>__game.players[0].dashTime>0);
await page.keyboard.press('u');
await page.waitForFunction(()=>__game.players[0].buffer?.attack==='u');
assert.equal(await page.evaluate(()=>__game.players[0].attackKey),null);
await page.waitForFunction(()=>__game.players[0].dashTime===0&&__game.players[0].attackKey==='skill',null,{timeout:3000});
await page.waitForFunction(()=>__game.players[0].lock===0,null,{timeout:12000});
await page.locator('#back').click();
console.log('PASS animated alternate and buffered special after native dash');

// Real match: approach using the movement command, then use a ranged
// special. No position overrides, energy cheats, or synthetic hit calls.
await page.locator('#p1slot').click();await page.locator('.fighter').nth(0).click();
await page.locator('#p2slot').click();await page.locator('.fighter').nth(1).click();
await page.locator('#mode').selectOption('local');await page.locator('#start').click();
await page.waitForFunction(()=>__game.players.length===2&&__game.players[0].f.id==='ace');
await page.keyboard.down('d');
try{await page.waitForFunction(()=>{const [p,q]=__game.players;return q.x-p.x<=150},null,{timeout:4000})}finally{await page.keyboard.up('d')}
assert.equal(await page.evaluate(()=>__game.players[1].hp),1000);
await page.keyboard.press('u');
await page.waitForFunction(()=>__game.players[0].attackKey==='skill');
await page.waitForFunction(()=>__game.players[1].hp<1000,null,{timeout:4000});
await page.waitForFunction(()=>__game.players[0].lock===0,null,{timeout:10000});
await page.locator('#back').click();
console.log('PASS normal movement into ranged special without teleporting');

// Recovered SWF timelines must remain complete and actually render
// their dedicated atlas during a playable dash and super.
for(const id of ['chad','boa']){
 const idx=await page.evaluate(id=>ROSTER.fighters.findIndex(f=>f.id===id),id);
 await page.locator('#p1slot').click();await page.locator('.fighter').nth(idx).click();
 await page.locator('#p2slot').click();await page.locator('.fighter').nth(0).click();
 await page.locator('#mode').selectOption('training');await page.locator('#start').click();
 await page.waitForFunction(id=>__game.players.length===2&&__game.players[0].f.id===id,id);
 assert.equal(await page.evaluate(()=>Math.round(__game.players[0].f.actions.dash.frames.reduce((n,f)=>n+f[1],0)*30)),20);
 await page.keyboard.press('Shift');
 await page.waitForFunction(()=>{const p=__game.players[0];return p.anim==='dash'&&p.frameImage===p.recoveredIm&&p.recoveredIm?.naturalWidth>0});
 await page.waitForFunction(()=>__game.players[0].dashTime===0);
 await page.locator('#back').click();
}
const cr=await page.evaluate(()=>ROSTER.fighters.findIndex(f=>f.id==='chrollo'));
await page.locator('#p1slot').click();await page.locator('.fighter').nth(cr).click();
await page.locator('#p2slot').click();await page.locator('.fighter').nth(0).click();
await page.locator('#mode').selectOption('training');await page.locator('#start').click();
await page.waitForFunction(()=>__game.players.length===2&&__game.players[0].f.id==='chrollo');
assert.equal(await page.evaluate(()=>Math.round(__game.players[0].f.actions.downSuper.frames.reduce((n,f)=>n+f[1],0)*30)),303);
await page.keyboard.down('s');try{await page.keyboard.press('i')}finally{await page.keyboard.up('s')}
await page.waitForFunction(()=>{const p=__game.players[0];return p.attackKey==='downSuper'&&p.t>9.2&&p.frameImage===p.recoveredIm&&p.recoveredIm?.naturalWidth>0},null,{timeout:15000});
await page.waitForFunction(()=>__game.players[0].lock===0,null,{timeout:15000});
await page.locator('#back').click();
console.log('PASS recovered original dash and 303-frame Chrollo super playback');
const mobile=await browser.newPage({viewport:{width:390,height:780},isMobile:true,hasTouch:true});mobile.on('pageerror',e=>errors.push(String(e)));await mobile.goto('http://127.0.0.1:8765/');await mobile.locator('#enter').tap();await mobile.locator('#mode').selectOption('training');await mobile.locator('#start').tap();await mobile.waitForFunction(()=>__game.players.length===2);
await mobile.evaluate(()=>{let [p,q]=__game.players;p.x=180;q.x=670;p.y=q.y=535;p.vy=q.vy=0;});
await mobile.locator('[data-key="shift"]').tap();
await mobile.waitForFunction(()=>__game.players[0].x>225&&__game.players[0].dashTime>0,null,{timeout:2500});
await mobile.waitForFunction(()=>__game.players[0].dashTime===0,null,{timeout:2500});
await mobile.locator('[data-key="u"]').tap();await mobile.waitForFunction(()=>__game.players[0].attackKey==='skill',null,{timeout:3000});
await mobile.waitForFunction(()=>__game.players[0].lock===0,null,{timeout:12000});
await mobile.locator('[data-key="i"]').tap();await mobile.waitForFunction(()=>__game.players[0].attackKey==='super',null,{timeout:3000});
await mobile.waitForFunction(()=>__game.players[0].lock===0,null,{timeout:12000});
await mobile.locator('[data-key="j"]').tap();await mobile.waitForFunction(()=>__game.players[0].attackKey==='attack',null,{timeout:3000});
await mobile.waitForFunction(()=>__game.players[0].lock===0,null,{timeout:10000});
const cdp=await mobile.context().newCDPSession(mobile);
const upBox=await mobile.locator('[data-key="w"]').boundingBox(),uBox=await mobile.locator('[data-key="u"]').boundingBox();
const point=(r,id)=>({x:r.x+r.width/2,y:r.y+r.height/2,id});
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(upBox,1)]});
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(upBox,1),point(uBox,2)]});
await mobile.waitForFunction(()=>__game.players[0].attackKey==='upSkill',null,{timeout:3000});
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
console.log('PASS multitouch directional special');
assert.equal(await mobile.locator('.buttons button').count(),6);
const geometry=await mobile.locator('.buttons button').evaluateAll(bs=>bs.map(b=>{const r=b.getBoundingClientRect();return {w:r.width,h:r.height,left:r.left,right:r.right}}));
assert.ok(geometry.every(r=>r.w>=43&&r.h>=43&&r.left>=0&&r.right<=390),'mobile controls overflow or undersized');assert.deepEqual(errors,[]);console.log('EXPANSION_20_COMBAT_AUDIO_MOBILE_PASS');
await page.setViewportSize({width:1280,height:720});
await page.selectOption('#mode','local');
await page.click('#start');
await page.waitForSelector('#arena');
await page.keyboard.press('Space');
await page.waitForFunction(()=>__game.players[0].vy<0 && __game.players[0].anim==='jump',null,{timeout:3000});
await page.waitForFunction(()=>__game.players[0].vy>0 && __game.players[0].anim==='fall',null,{timeout:3000});
await page.waitForFunction(()=>__game.players[0].anim==='idle');
await page.keyboard.press('Escape');
assert.equal(await page.textContent('#pause'),'Continuar');
await page.locator('[data-key="shift"]').click();
await page.keyboard.press('Escape');
await page.keyboard.down('5');
await page.waitForFunction(()=>__game.players[1].guard);
await page.keyboard.up('5');
await page.waitForFunction(()=>!__game.players[1].guard);
assert.equal(await page.evaluate(()=>__game.players[0].x),230);
await page.click('#reset');
await page.waitForFunction(()=>!document.getElementById('reset').disabled);
await page.click('#back');
for(const [width,height] of [[320,640],[360,740],[640,360],[800,360],[1280,720]]){
 await mobile.setViewportSize({width,height});
 assert.ok(await mobile.evaluate(()=>[...document.querySelectorAll('#battle [data-key]')].every(b=>{
  const r=b.getBoundingClientRect();
  return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
 })), 'covered control at '+width);
}
assert.deepEqual(errors,[]);
console.log('PASS jump, pause, P2 guard, reset and portrait/landscape controls');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
