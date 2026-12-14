const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:850}}),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.addInitScript(()=>{
   const expected='39668d11652f0a12928583ce9f3af7e5bb2b0d9058073fb9c002a7a1cecfc2f6';
   const recovered=new WeakSet();
   window.__recoveredPlays=[];
   const C=window.AudioContext||window.webkitAudioContext;
   const decode=C.prototype.decodeAudioData;
   C.prototype.decodeAudioData=function(bytes,...args){
    const hash=crypto.subtle.digest('SHA-256',bytes.slice(0));
    const result=decode.call(this,bytes,...args);
    return Promise.all([result,hash]).then(([buffer,digest])=>{
     if(Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')===expected)recovered.add(buffer);
     return buffer;
    });
   };
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){
    if(recovered.has(this.buffer)){
     const p=window.__game?.players?.[0];
     window.__recoveredPlays.push({time:p?.t,action:p?.attackKey});
    }
    return start.apply(this,args);
   };
  });
  await page.goto('http://127.0.0.1:8765/');
  await page.locator('#enter').click();
  // Exercise native airborne states without changing fighter coordinates.
  const jumper=await page.evaluate(()=>ROSTER.fighters.findIndex(f=>f.actions.jumpLoop&&f.actions.fall));
  assert.ok(jumper>=0,'no fighter with native jumpLoop and fall');
  await page.locator('#p1slot').click();await page.locator('.fighter').nth(jumper).click();
  await page.locator('#p2slot').click();await page.locator('.fighter').nth(0).click();
  await page.locator('#mode').selectOption('training');await page.locator('#start').click();
  await page.waitForFunction(()=>__game.players.length===2);
  await page.keyboard.press('k');
  await page.waitForFunction(()=>{const p=__game.players[0];return p.vy<0&&p.anim==='jumpLoop'},null,{timeout:3000});
  await page.waitForFunction(()=>{const p=__game.players[0];return p.vy>0&&p.y<535&&p.anim==='fall'},null,{timeout:3000});
  await page.waitForFunction(()=>__game.players[0].vy===0,null,{timeout:3000});
  await page.locator('#back').click();
  console.log('NATIVE_JUMP_ASCENT_DESCENT_PASS');
  const idx=await page.evaluate(()=>ROSTER.fighters.findIndex(f=>f.id==='chrollo'));
  assert.ok(idx>=0);
  await page.locator('#p1slot').click();await page.locator('.fighter').nth(idx).click();
  await page.locator('#p2slot').click();await page.locator('.fighter').nth(0).click();
  await page.locator('#mode').selectOption('training');await page.locator('#start').click();
  await page.waitForFunction(()=>__game.players.length===2&&__game.players[0].f.id==='chrollo');
  await page.keyboard.down('s');try{await page.keyboard.press('i')}finally{await page.keyboard.up('s')}
  await page.waitForFunction(()=>__recoveredPlays.length===3,null,{timeout:20000});
  const events=await page.evaluate(()=>__recoveredPlays);
  for(let i=0;i<3;i++){
   assert.equal(events[i].action,'downSuper');
   assert.ok(Math.abs(events[i].time-[242,273,300][i]/30)<.3,JSON.stringify(events[i]));
  }
  assert.deepEqual(errors,[]);
  console.log('CHROLLO_ORIGINAL_AUDIO_PLAYBACK_PASS',JSON.stringify(events));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
