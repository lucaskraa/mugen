const assert=require('node:assert/strict');const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});try{
const page=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});await page.locator('#enter').click();
assert.equal(await page.locator('.fighter').count(),7);assert.equal(await page.locator('#stage option').count(),4);
for(let n=0;n<7;n++){await page.locator('#p1slot').click();await page.locator('.fighter').nth(n).click();await page.locator('#p2slot').click();await page.locator('.fighter').nth((n+1)%7).click();await page.locator('#stage').selectOption(String(n%4));await page.locator('#mode').selectOption('local');await page.locator('#start').click();await page.waitForFunction(()=>__game.players.length===2,null,{timeout:15000});for(const k of ['j','u','i']){await page.waitForFunction(()=>__game.players[0].lock===0,null,{timeout:7000});await page.evaluate(()=>{let [p,q]=__game.players;p.x=400;q.x=460;p.dir=1;q.dir=-1;p.energy=100;q.hp=1000;p.stun=q.stun=0;});const hp=await page.evaluate(()=>__game.players[1].hp);await page.keyboard.press(k);await page.waitForFunction(h=>__game.players[1].hp<h,hp,{timeout:7000});}await page.locator('#back').click();console.log('PASS fighter',n)}
assert.deepEqual(errors,[]);console.log('FIRST_PACK_COMBAT_PASS');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
