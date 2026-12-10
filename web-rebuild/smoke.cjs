const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:800}}), errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
 await page.locator('#enter').click();
 assert.equal(await page.locator('.fighter').count(),308);
 assert.equal(await page.locator('#stage option').count(),59);
 const audio=await page.evaluate(async()=>{const paths=['assets/ready-audio/music/menu-loop.ogg','assets/ready-audio/music/battle-loop.ogg','assets/sounds/snd_menu1.mp3'];return Promise.all(paths.map(path=>new Promise(resolve=>{const a=new Audio();const timer=setTimeout(()=>resolve(false),10000);a.oncanplay=()=>{clearTimeout(timer);resolve(true)};a.onerror=()=>{clearTimeout(timer);resolve(false)};a.src=path;a.load()})))});
 assert.ok(audio.every(Boolean),'Audio decode failed');
 for(const [a,b,stage] of [['ace','aizen','arlong_park'],['sasuke','toneri_tm','konoha_streets'],['goku','naruto_km','top'],['tensa_zangetsu','rukia_tybw','hueco_mundo']]){
 const ids=await page.evaluate(ids=>ids.map(id=>ROSTER.fighters.findIndex(f=>f.id===id)),[a,b]);
 assert.ok(ids.every(i=>i>=0));
 await page.locator('#p1slot').click();await page.locator('.fighter').nth(ids[0]).click();
 await page.locator('#p2slot').click();await page.locator('.fighter').nth(ids[1]).click();
 const m=await page.evaluate(id=>ROSTER.stages.findIndex(s=>s.id===id),stage);assert.ok(m>=0);
 await page.locator('#stage').selectOption(String(m));await page.locator('#mode').selectOption('local');
 await page.locator('#start').click();await page.waitForFunction(()=>__game.players.length===2,null,{timeout:15000});
 for(const key of ['j','u','i']){
 await page.waitForFunction(()=>__game.players[0].lock===0,null,{timeout:7000});
 await page.evaluate(()=>{__game.players[0].x=__game.players[1].x-60;__game.players[0].dir=1});
 const hp=await page.evaluate(()=>__game.players[1].hp);
 await page.keyboard.press(key);
 await page.waitForFunction(h=>__game.players[1].hp<h,hp,{timeout:7000});
 }
 console.log('Combat smoke passed',a,b,stage);
 await page.locator('#back').click();
 }
 assert.deepEqual(errors,[]);
 console.log('JUMP_MUGEN_WEB_SMOKE_PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
