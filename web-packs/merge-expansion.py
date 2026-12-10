import json, pathlib, sys
p=pathlib.Path(sys.argv[1])
r=json.loads((p/'roster.json').read_text())
new=json.loads((p/'expansion.json').read_text())
assert len(new)==11 and len(r['fighters'])==8
assert not ({f['id'] for f in new}&{f['id'] for f in r['fighters']})
r['fighters']+=new
assert len({f['id'] for f in r['fighters']})==19
(p/'roster.json').write_text(json.dumps(r,ensure_ascii=False))
(p/'roster.js').write_text('window.ROSTER='+json.dumps(r,ensure_ascii=False)+';\n')
(p/'expansion.json').unlink()
# Preserve the original frame artwork but keep the selected portrait above
# the dark decorative area and below the nameplate.
css=p/'style.css'
css.write_text(css.read_text()+'''
.slot-face{isolation:isolate}
.slot-face:after{z-index:0}
.slot .slot-face img{position:relative;z-index:1;width:76%;height:76%;object-fit:contain;top:-2%;background:#0a0619}
.roster{grid-template-columns:repeat(auto-fill,minmax(58px,1fr));grid-auto-rows:minmax(58px,auto);min-height:150px;gap:5px}
.fighter{max-width:none}
.slot .slot-banner{max-height:74px}
#menu .options img{object-fit:contain}
#battle .bar{z-index:3}
@media(max-width:700px){.roster{grid-template-columns:repeat(auto-fill,minmax(47px,1fr));grid-auto-rows:minmax(47px,auto);min-height:112px;gap:3px}}
@media(orientation:landscape) and (max-height:550px){#battle .bar{top:auto;bottom:0;left:50%;right:auto;transform:translateX(-50%);z-index:4}.touch{bottom:18px}}
''')
# The engine is a web adaptation, not original AS3 game logic.
html=p/'index.html'
s=html.read_text().replace('Reconstrução web com sprites originais e mecânicas de combate adaptadas. Projeto de fã, não oficial.','19 lutadores · 59 arenas · sprites e sons originais. Colisões e dano adaptados para navegador. Projeto de fã, não oficial.')
html.write_text(s)


# Arcade motion revision: retain the original timeline and frame origins.
# Apply after all checked native assets and expansion data have been assembled.
game=p/'game.js'
s=game.read_text()
def replace(old,new):
    global s
    assert s.count(old)==1, 'Unexpected engine source: '+old[:90]
    s=s.replace(old,new,1)

replace("const keys=new Set(),pressed=new Set(),assets=new Map();","const keys=new Set(),pressed=new Set(),assets=new Map(),lastTap=new Map(),doubleTap=new Set();")
replace("function down(k){if(!keys.has(k))pressed.add(k);keys.add(k)}","function down(k){if(!keys.has(k)){pressed.add(k);if(['a','d','arrowleft','arrowright'].includes(k)){const now=performance.now(),prev=lastTap.get(k);if(prev!==undefined&&now-prev<=270){doubleTap.add(k);lastTap.delete(k)}else lastTap.set(k,now)}}keys.add(k)}")
replace("'4','5',' '].includes(k)","'4','5',' ','shift','6'].includes(k)")
replace("window.addEventListener('blur',()=>{keys.clear();pressed.clear()});","window.addEventListener('blur',()=>{keys.clear();pressed.clear();doubleTap.clear();lastTap.clear()});")
replace("hitCount:0}}","hitCount:0,dashTime:0,dashDir:0,airDash:false,buffer:null}}")
replace("function control(p,c,dt){\n if(p.stun>0||p.lock>0)return;","""function control(p,c,dt){
 if(p.stun>0){p.dashTime=0;p.buffer=null;return}
 if(p.lock>0){if(c.attack&&p.lock<=.24)p.buffer={attack:c.attack,variant:c.variant};return}
 if(p.buffer){c={...c,...p.buffer};p.buffer=null}
 if(c.dash&&!p.dashTime&&(!p.airDash||p.y>=GROUND-.1)){
  p.dashDir=c.dash;p.dashTime=.30;p.airDash=p.y<GROUND-.1||p.vy<0;p.guard=false;
  p.moveDir=c.dash;p.anim=p.f.actions.dash?'dash':'walk';p.t=0;p.soundCursor=0;
 }
 if(p.dashTime>0){
  if(c.attack){p.dashTime=0;attack(p,c.attack,c.variant);if(p.lock>0)return}
  else{
   const elapsed=Math.min(dt,p.dashTime);p.x+=p.dashDir*670*elapsed;p.dashTime=Math.max(0,p.dashTime-dt);
   if(p.dashTime>0)return;
   change(p,p.y<GROUND-.1?(p.vy>0?'fall':'jumpLoop'):'idle');
  }
 }""")
replace("if(c.jump&&grounded){p.vy=-570;change(p,p.f.actions.jumpStart?'jumpStart':'jump');play('jump')}","if(c.jump&&grounded&&p.vy===0){p.vy=-570;p.anim=p.f.actions.jumpStart?'jumpStart':'jump';p.t=0;p.soundCursor=0;play('jump')}")
replace("if(p.anim!=='jumpStart'||p.t>duration(p,'jumpStart'))change(p,a);","if(p.anim!=='jumpStart'||p.t>=duration(p,'jumpStart'))change(p,a);")
replace("}else if(p.anim==='land'&&p.t<duration(p,'land'))return;","}else if(p.anim==='land'&&p.t<duration(p,'land')&&!c.move)return;")
replace("change(p,'walk');if(p.t>duration(p,'walk')){p.t%=Math.max(.01,duration(p,'walk'));p.soundCursor=0}stepTimer","change(p,'walk');stepTimer")
replace("return{move:Number(keys.has(a[1]))-Number(keys.has(a[0])),variant:","const move=Number(keys.has(a[1]))-Number(keys.has(a[0]));const dash=doubleTap.has(a[1])?1:doubleTap.has(a[0])?-1:pressed.has(n===0?'shift':'6')?(move||players[n]?.dir||1):0;return{move,dash,variant:")
replace("p.t+=dt;p.comboTime=","p.t+=dt*(p.dashTime>0&&p.anim==='walk'?1.85:1);p.comboTime=")
replace(" frameAudio(p);\n if(p.stun>0)"," frameAudio(p);\n const cycle=duration(p,p.anim);if((p.anim==='idle'||p.anim==='walk'||p.anim==='jumpLoop')&&cycle>0&&p.t>=cycle){p.t%=cycle;p.soundCursor=0;frameAudio(p)}\n if(p.stun>0)")
replace("q.lock=0;q.attackKey=null;q.stun=.23;change(q,'hurt')","q.lock=0;q.attackKey=null;q.dashTime=0;q.buffer=null;q.stun=.23;q.anim=q.f.actions.hurt?'hurt':'idle';q.t=0;q.soundCursor=0")
replace("p.y=GROUND;p.vy=0;if(!p.lock&&!p.stun)","p.y=GROUND;p.vy=0;p.airDash=false;if(!p.lock&&!p.stun&&!p.dashTime)")
replace("time=p.lock>0||p.stun>0||over?Math.min(p.t,Math.max(0,total-.001)):p.t%Math.max(.01,total),ix=seq[0][0];if(p.anim==='walk'&&p.moveDir*p.dir<0)time=Math.max(0,total-time-.001);","time=['idle','walk','jumpLoop'].includes(p.anim)&&!over?p.t%Math.max(.01,total):Math.min(p.t,Math.max(0,total-.001)),ix=seq[0][0];")
replace("ctx.scale(p.dir*p.scale,p.scale);ctx.imageSmoothingEnabled=false;","const facing=p.dashTime>0?p.dashDir:p.anim==='walk'&&p.moveDir?p.moveDir:p.dir;ctx.scale(facing*p.scale,p.scale);ctx.imageSmoothingEnabled=false;")
replace("let dt=Math.min(.035,(now-last)/1000||0);","let dt=Math.max(0,Math.min(.075,(now-last)/1000||0));")
replace("if(!p.lock)p.dir=p.x<=q.x?1:-1;if(!q.lock)q.dir=q.x<=p.x?1:-1;","if(!p.lock&&!p.dashTime)p.dir=p.x<=q.x?1:-1;if(!q.lock&&!q.dashTime)q.dir=q.x<=p.x?1:-1;")
replace("pressed.clear();draw();requestAnimationFrame","pressed.clear();doubleTap.clear();draw();requestAnimationFrame")
# Original map config references assets/bgm/none.mp3. The uploaded
# archives do not include the original background music folder.
# Keep the alternative tracks strictly opt-in, independently of voices/SFX.
replace("let currentMusic=null;","let currentMusic=null,bgmEnabled=false;")
replace("if(!muted&&kind)music[kind].play().catch(()=>{})","if(bgmEnabled&&kind)music[kind].play().catch(()=>{})")
replace("playMusic(currentMusic)};window.__game","};function toggleBgm(){bgmEnabled=!bgmEnabled;document.querySelectorAll('[data-bgm]').forEach(b=>{b.textContent='BGM alternativa: '+(bgmEnabled?'ON':'OFF');b.setAttribute('aria-pressed',String(bgmEnabled))});playMusic(currentMusic)}document.querySelectorAll('[data-bgm]').forEach(b=>b.onclick=toggleBgm);window.__game")
replace("keys.clear();pressed.clear();$('menu').hidden=true;","keys.clear();pressed.clear();lastTap.clear();doubleTap.clear();$('menu').hidden=true;")
replace("keys.clear();pressed.clear();$('battle').hidden=true;","keys.clear();pressed.clear();lastTap.clear();doubleTap.clear();$('battle').hidden=true;")
game.write_text(s)

html=p/'index.html'
h=html.read_text()
assert 'data-key="l"' in h and 'id="sound"' in h
h=h.replace('<button id="sound">Som: ON</button>','<div class="audio-controls"><button id="sound">Som: ON</button><button data-bgm aria-pressed="false">BGM alternativa: OFF</button></div>')
h=h.replace('<div class="search"><label for="filter">LUTADORES</label>','<div class="search"><label for="filter">LUTADORES · 19</label>')
h=h.replace('<span id="status"></span>','<button data-bgm aria-pressed="false">BGM alternativa: OFF</button><span id="status"></span>')
h=h.replace('<button data-key="l" class="guard"','<button data-key="shift" class="dash" aria-label="Dash"><img src="assets/native-ui/dash_png.png" alt="DASH"></button><button data-key="l" class="guard"')
h=h.replace('K pular • L defender.','K pular • L defender • Shift ou duplo A/D: dash.')
h=h.replace('5 defesa</p>','5 defesa · 6 ou duas setas: dash</p>')
h=h.replace('sprites e sons originais. Colisões e dano adaptados para navegador.','sprites e efeitos sonoros originais. Trilha original não fornecida; música alternativa opcional. Colisões e dano adaptados.')
h=h.replace('href="style.css"','href="style.css?v=arcade4"').replace('src="game.js"','src="game.js?v=arcade4"')
html.write_text(h)

css=p/'style.css'
css.write_text(css.read_text()+'''
/* Arcade interface: original portrait and menu artwork, legible on mobile. */
header{padding:14px 18px;background:linear-gradient(110deg,#0b071b,#262054 55%,#090715);border-bottom:2px solid #6feaff}
header h1{font-size:clamp(19px,3vw,36px);line-height:1.05}
.audio-controls{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:5px}
.audio-controls button,[data-bgm]{font-size:11px;min-height:34px;padding:5px 9px}
#menu{padding:14px;box-shadow:inset 0 0 70px #080414b0}
.selection{gap:12px;grid-template-columns:minmax(120px,1fr) minmax(270px,2.5fr) minmax(120px,1fr)}
.slot,.slot:nth-child(3){border:1px solid #544c92;border-radius:7px;min-height:275px;background:linear-gradient(155deg,#18143cdd,#08061cdd);padding:10px}
.slot.active{border-color:#7ef6ff;box-shadow:0 0 12px #37d9ff44}
.slot:nth-child(3).active{border-color:#ff70ad;box-shadow:0 0 12px #ff308b44}
.slot .slot-banner{max-height:80px}.slot-face{width:min(145px,90%)}
.slot span{padding:8px 10px;min-height:38px;font-size:13px}
.center{border-radius:7px;overflow:hidden;background:#0a091eea}
.search{padding:9px 10px;gap:9px}.search label{white-space:nowrap;color:#a0ecff}
.roster{grid-template-columns:repeat(5,minmax(0,1fr));grid-auto-rows:auto;max-height:420px;gap:7px;padding:10px}
.fighter{min-width:0;min-height:0;aspect-ratio:1;isolation:isolate;overflow:hidden;border:1px solid #635e96;border-radius:4px}
.fighter img{padding:3px 3px 13px}.fighter span{font-size:10px;line-height:1.25;padding:2px 1px}
.fighter:hover,.fighter:focus-visible{filter:brightness(1.25);border-color:white}
.fighter.sel1.sel2{outline:2px solid #e5dcff;box-shadow:inset 3px 0 #00e8ff,inset -3px 0 #ff3b91}
.options{border-radius:7px;padding:10px;gap:12px}#start{border-radius:4px;letter-spacing:1px}
#battle .bar{min-height:38px;align-items:center;flex-wrap:wrap;background:#090917e8}
#battle .bar button{min-height:30px;font-size:11px}
.touch{padding:8px 12px}.buttons{gap:9px}.buttons button{width:56px;height:56px}.buttons .dash{border:1px solid #70d9ff;border-radius:50%;background:#10213a}
.buttons .dash img{padding:4px}.dpad button:focus-visible{outline:2px solid #a7eaff}
@media(pointer:fine) and (min-width:850px){#battle .touch{max-width:800px;margin:auto}}
@media(max-width:700px){header{padding:9px 8px;gap:6px}.audio-controls{max-width:145px}.audio-controls button{font-size:9px;min-height:28px;padding:3px 5px}#menu{padding:6px}.selection{grid-template-columns:1fr 1fr;gap:7px}.slot,.slot:nth-child(3){height:140px;min-height:140px;padding:4px;gap:2px}.slot-face{width:64px}.slot .slot-banner{max-height:34px}.slot span{font-size:10px;min-height:26px;padding:4px}.roster{grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;padding:6px;max-height:45dvh}.fighter span{font-size:8px}.search{padding:6px}.options{gap:5px;padding:6px;grid-template-columns:75px 1fr 1fr}.options img{width:75px;height:54px}.buttons button{width:45px;height:45px}.buttons{max-width:65%;gap:5px}.touch{padding:6px 4px}}
@media(orientation:landscape) and (max-height:550px){#battle .bar{top:0;bottom:auto;left:auto;right:0;transform:none;z-index:4;opacity:.85;max-width:100%;background:#090917a0}.touch{bottom:4px;padding:4px 12px;opacity:.82}.buttons{display:grid;grid-template-columns:repeat(3,45px);gap:5px;max-width:none}.buttons button{width:45px;height:45px}.dpad{width:100px;height:100px}}
''')


# Loading and complete animation playback revision.
s=game.read_text()
replace("const keys=new Set(),pressed=new Set(),assets=new Map(),lastTap=new Map(),doubleTap=new Set();","const keys=new Set(),pressed=new Set(),assets=new Map(),assetLoads=new Map(),lastTap=new Map(),doubleTap=new Set();")
replace("function load(path){const i=img(path);return i.complete&&i.naturalWidth?Promise.resolve(i):new Promise((res,rej)=>{i.onload=()=>res(i);i.onerror=()=>rej(Error('Falha: '+path))})}","""function load(path){
 if(assetLoads.has(path))return assetLoads.get(path);
 const i=img(path);
 const promise=new Promise((res,rej)=>{
  let timer,done=false;
  const finish=(ok)=>{if(done)return;done=true;clearTimeout(timer);i.removeEventListener('load',ready);i.removeEventListener('error',fail);if(ok)res(i);else{assets.delete(path);assetLoads.delete(path);rej(Error('Não foi possível carregar '+path))}};
  const ready=()=>finish(i.naturalWidth>0),fail=()=>finish(false);
  i.addEventListener('load',ready);i.addEventListener('error',fail);timer=setTimeout(fail,25000);
  if(i.complete)queueMicrotask(ready);
 });
 assetLoads.set(path,promise);return promise;
}""")
s=s.replace("assets.clear();fxImages.clear();","assets.clear();assetLoads.clear();fxImages.clear();")
replace("p.lock=Math.max(.12,Math.min(8,duration(p,a)));","p.lock=Math.max(1/p.f.sourceFPS,duration(p,a))+1/p.f.sourceFPS;")
replace("p.dashDir=c.dash;p.dashTime=.30;","p.dashDir=c.dash;p.dashTime=p.f.actions.dash?duration(p,'dash')+1/p.f.sourceFPS:.30;p.dashDuration=p.dashTime;")
replace("p.x+=p.dashDir*670*elapsed;","p.x+=p.dashDir*(201/p.dashDuration)*elapsed;")
replace("if(c.attack){p.dashTime=0;attack(p,c.attack,c.variant);if(p.lock>0)return}","if(c.attack&&p.dashTime<=.12){p.buffer={attack:c.attack,variant:c.variant};}")
# The previous early branch could stop advancing while buffering. Always advance dash.
replace("if(c.attack&&p.dashTime<=.12){p.buffer={attack:c.attack,variant:c.variant};}\n  else{","if(c.attack&&p.dashTime<=.12){p.buffer={attack:c.attack,variant:c.variant};}\n  {")
replace("p.stun=.23;q.anim","p.stun=Math.max(.23,duration(q,'hurt')+1/q.f.sourceFPS);q.anim" if False else "p.stun=.23;q.anim") if False else None
replace("q.stun=.23;q.anim","q.stun=Math.max(.23,duration(q,'hurt')+1/q.f.sourceFPS);q.anim")
replace("}else if(p.anim==='land'&&p.t<duration(p,'land')&&!c.move)return;","}else if(p.anim==='land'&&p.t<duration(p,'land'))return;")
replace("const due=p.t>=Math.max(.045,duration(p,a)*m[2])","const due=p.t>=Math.min(Math.max(0,duration(p,a)-1/p.f.sourceFPS),Math.max(.015,duration(p,a)*m[2]))")
replace("if(p.hp<=0||q.hp<=0||clock<=0){","if(((p.hp<=0||q.hp<=0)&&!p.lock&&!q.lock)||clock<=0){")
# Don't let a defeated fighter launch another attack while a finishing animation plays.
replace("if(p.stun>0){p.dashTime=0;p.buffer=null;return}","if(p.hp<=0||p.stun>0){p.dashTime=0;p.buffer=null;return}")
replace("let dt=Math.max(0,Math.min(.075,(now-last)/1000||0));","let dt=Math.max(0,Math.min(1/30,(now-last)/1000||0));")
# Make load failures visible and retryable instead of an indefinite spinner or blocking alert.
replace("loading=true;$('start').disabled=true;$('start').textContent='CARREGANDO';","loading=true;$('loadStatus').textContent='Carregando lutadores e arena…';$('start').disabled=true;$('reset').disabled=true;$('start').textContent='CARREGANDO';")
replace("let loaded=await Promise.all([...fs.map(f=>load(f.atlas)),load(R.stages[+$('stage').value].image)]);","let loaded=await Promise.all([...fs.map(f=>load(f.atlas)),load(R.stages[+$('stage').value].image)]);$('loadStatus').textContent='Preparando efeitos…';")
replace("}catch(e){alert(e.message)}finally{loading=false;$('start').disabled=false;$('start').textContent='LUTAR'}","}catch(e){$('loadStatus').textContent=e.message+' — tente novamente.';$('status').textContent=e.message+' — tente novamente.';console.error(e)}finally{loading=false;$('reset').disabled=false;$('start').disabled=false;$('start').textContent='LUTAR'}")
replace("playMusic('battle');if(!playing)","$('loadStatus').textContent='';playMusic('battle');if(!playing)")
# Show the existing intro timeline in training via explicit preview, not fake frames.
game.write_text(s)
h=html.read_text().replace('game.js?v=arcade4','game.js?v=arcade5').replace('style.css?v=arcade4','style.css?v=arcade5').replace('src="roster.js"','src="roster.js?v=arcade5"')
assert '<button id="start">LUTAR</button></div>' in h
h=h.replace('<button id="start">LUTAR</button></div>','<button id="start">LUTAR</button></div><p id="loadStatus" role="status" aria-live="polite"></p>')
html.write_text(h)
css.write_text(css.read_text()+'\n#loadStatus{color:#f8da99;font-size:13px;margin:8px 0}#loadStatus:empty{display:none}\n')


# Source audit and arcade audio/arena revision.
# Raw SWF label spans were measured directly from the submitted source files.
# Terminal lose padding in Bardock is not an actual 509-second animation;
# it is intentionally marked for ActionScript analysis instead of extended.
source_audit={
 'chopper':{'super':[180,433],'upSuper':[180,433],'downSuper':[180,237]},
 'aizen':{'downSuper':[180,228]},
 'chad':{'dash':[0,20],'intro':[0,77],'knockdown':[0,9],'rise':[0,22]},
 'boa':{'dash':[0,20],'intro':[0,80],'airSuper':[0,119],'guardHit':[0,12],'knockdown':[0,14],'rise':[0,27]},
 'buggy':{'dash':[0,20],'intro':[0,80],'knockdown':[0,14],'rise':[0,27]},
 'crocodile':{'lose':[30,31],'dash':[0,20],'intro':[0,80],'guardHit':[0,12],'knockdown':[0,14],'rise':[0,24]},
 'chrollo':{'downAttack':[12,13],'downSuper':[240,303],'dash':[0,20],'intro':[0,80],'knockdown':[0,9],'rise':[0,25]},
 'bardock':{'dash':[0,23],'intro':[0,553],'knockdown':[0,9],'rise':[0,23]},
 'deidara_edo':{'downSuper':[234,290],'dash':[0,18],'intro':[0,80],'airSuper':[0,3],'knockdown':[0,9],'rise':[0,23]}
}
r=json.loads((p/'roster.json').read_text())
# The last two source frames of Deidara's down attack exactly match
# frame 39 in the existing atlas (same source display-list signature).
deidara=next(f for f in r['fighters'] if f['id']=='deidara_edo')
a=deidara['actions']['downAttack']
assert round(sum(t for _,t in a['frames'])*30)==41
assert 0<=39<len(deidara['rects'])
if a['frames'][-1][0]==39:a['frames'][-1][1]+=2/30
else:a['frames'].append([39,2/30])
a['sourceFrameCount']=43
for f in r['fighters']:
 f['review']={'status':'partial','knownTimelineGaps':source_audit.get(f['id'],{}),'actionScriptReproduced':False}
# SWFs with nested sequences longer than two frames: not yet animated in the web build.
animated={'city_destroyed':93,'iiwz':43,'lava':21,'mat':9,'matwa':9,'senbonzakura':12,'waterfall':9,'waterfall2':9}
for stage in r['stages']:
 stage['sourceFPS']=24
 stage['sourceNestedFrames']=animated.get(stage['id'],1)
 stage['bgmReference']='assets/bgm/none.mp3'
 stage['animationStatus']='pending nested sequence' if stage['id'] in animated else 'static composition'
(p/'roster.json').write_text(json.dumps(r,ensure_ascii=False))
(p/'roster.js').write_text('window.ROSTER='+json.dumps(r,ensure_ascii=False)+';\n')
(p/'conversion-audit.json').write_text(json.dumps({'fighterGaps':source_audit,'repaired':{'deidara_edo.downAttack':[41,43]},'stageNestedSequences':animated,'bgmReference':'assets/bgm/none.mp3','bgmProvided':False,'newFightersCertified':0},ensure_ascii=False,indent=2))

s=game.read_text()
# Preload/decode using Web Audio, avoid delayed or overlapping voices from
# previous matches. Keep one source per scheduled event, with native offsets.
replace("function playFile(path,volume=.5){if(muted||!path)return;let a=new Audio(window.assetUrl?window.assetUrl(path):path);a.volume=volume;a.play().catch(()=>{})}function play(name){playFile(sounds[name])}","""const audioCache=new Map(),activeAudio=new Set();let audioCtx=null,audioEpoch=0,matchLoading=false;
function unlockAudio(){try{if(!audioCtx){const C=window.AudioContext||window.webkitAudioContext;if(C)audioCtx=new C()}if(audioCtx?.state==='suspended')audioCtx.resume().catch(()=>{})}catch{}}
function stopAudio(){audioEpoch++;for(const a of activeAudio){try{if(a.stop)a.stop();else{a.pause();a.currentTime=0}}catch{}}activeAudio.clear()}
function decodeAudio(path){
 if(!audioCtx||!path)return Promise.resolve(null);
 if(!audioCache.has(path)){
  const url=window.assetUrl?window.assetUrl(path):path;
  audioCache.set(path,fetch(url).then(r=>{if(!r.ok)throw Error('Audio '+r.status);return r.arrayBuffer()}).then(b=>audioCtx.decodeAudioData(b)).catch(()=>{audioCache.delete(path);return null}));
 }
 return audioCache.get(path);
}
function playFile(path,volume=.5){
 if(muted||!path)return;
 const epoch=audioEpoch;
 if(audioCtx&&audioCtx.state==='running'){
  decodeAudio(path).then(buf=>{
   if(!buf||muted||epoch!==audioEpoch)return;
   const a=audioCtx.createBufferSource(),gain=audioCtx.createGain();a.buffer=buf;gain.gain.value=volume;a.connect(gain);gain.connect(audioCtx.destination);activeAudio.add(a);a.onended=()=>{activeAudio.delete(a);a.disconnect();gain.disconnect()};a.start();
  });return;
 }
 const a=new Audio(window.assetUrl?window.assetUrl(path):path);a.volume=volume;activeAudio.add(a);a.onended=a.onerror=()=>activeAudio.delete(a);a.play().catch(()=>activeAudio.delete(a));
}
function play(name){playFile(sounds[name])}""")
replace("$('enter').onclick=()=>{","$('enter').onclick=()=>{unlockAudio();")
replace("async function start(){if(loading)return;loading=true;","async function start(){if(loading)return;unlockAudio();stopAudio();loading=true;")
# No redundant generic jump/landing sound if the source action already has an event.
replace("p.t=0;p.soundCursor=0;play('jump')","p.t=0;p.soundCursor=0;if(!p.f.actions[p.anim]?.soundEvents?.length)play('jump')")
replace("change(p,p.f.actions.land?'land':'idle');play('land')","change(p,p.f.actions.land?'land':'idle');if(!p.f.actions.land?.soundEvents?.length)play('land')")
replace("$('back').onclick=()=>{playing=false;","$('back').onclick=()=>{stopAudio();playing=false;")
replace("muted=!muted;$('sound').textContent","muted=!muted;if(muted)stopAudio();$('sound').textContent")
# Start the most-used combat sounds decoding before the first attack.
replace("players=[fighter(fs[0],230,1,loaded[0]),fighter(fs[1],570,-1,loaded[1])];","""players=[fighter(fs[0],230,1,loaded[0]),fighter(fs[1],570,-1,loaded[1])];
 if(audioCtx){const common=new Set(Object.values(sounds));for(const f of fs){for(const k of ['attack','skill','super','dash','hurt'])for(const [,path] of f.actions[k]?.soundEvents||[])common.add(path)}for(const path of common)decodeAudio(path);}
 camZoom=1;camCenter=400;""")
# Keep camera interpolation independent of the render rate, retain original
# foreground occlusion, and use the original baked background at full width.
replace("function draw(){\n ctx.clearRect","function draw(dt=1/60){\n ctx.clearRect")
replace("camZoom+=(want-camZoom)*.045;","camZoom+=(want-camZoom)*(1-Math.exp(-4*dt));")
replace("camCenter+=(target-camCenter)*.08;","camCenter+=(target-camCenter)*(1-Math.exp(-7*dt));")
replace("doubleTap.clear();draw();requestAnimationFrame","doubleTap.clear();draw(dt);requestAnimationFrame")
# Add explicit status to the map preview and an animation audit link without changing roster navigation.
replace("$('stage').onchange=()=>{$('stagePreview').src=(R.stages[+$('stage').value].preview||R.stages[+$('stage').value].image)};","""$('stage').onchange=()=>{const stage=R.stages[+$('stage').value];$('stagePreview').src=stage.preview||stage.image;const status=$('stageQuality');if(status)status.textContent=stage.sourceNestedFrames>2?'Cenário original • animação do cenário pendente':'Cenário original • composição estática';};""")
game.write_text(s)
h=html.read_text().replace('arcade5','arcade6')
assert 'id="stagePreview"' in h
# The preview image is inside the options grid; keep the new audit note outside the grid.
h=h.replace('<p id="loadStatus"','<p id="stageQuality" aria-live="polite"></p><p class="quality-note">Conversão em revisão · <a href="conversion-audit.json" target="_blank" rel="noopener">estado técnico das animações</a></p><p id="loadStatus"')
html.write_text(h)
css.write_text(css.read_text()+'\n#stageQuality,.quality-note{font-size:11px;color:#bbc6da;margin:4px 8px}.quality-note a{color:#8de8ff}\n')


# Combat timing revision: no new invented sprites or projectile art.
s=game.read_text()
def region(start,end,body):
    global s
    a=s.index(start);b=s.index(end,a)
    s=s[:a]+body+'\n'+s[b:]
replace("buffer:null}}","buffer:null,dashFinish:false,dashDuration:0,stepClock:0,hitWindows:new Set()}}")
replace("p.attackKey=a;p.hit=false;p.hitCount=0;","p.attackKey=a;p.hit=false;p.hitWindows.clear();p.hitCount=0;")
region("function control(p,c,dt){","function human(n)", """function control(p,c,dt){
 if(p.hp<=0||p.stun>0){p.dashTime=0;p.dashFinish=false;p.buffer=null;return}
 if(p.lock>0){if(c.attack&&p.lock<=.35)p.buffer={attack:c.attack,variant:c.variant};return}
 if(p.dashFinish){p.dashFinish=false;change(p,p.y<GROUND-.1?(p.vy>0?'fall':'jumpLoop'):'idle')}
 if(p.dashTime>0){
  if(c.attack)p.buffer={attack:c.attack,variant:c.variant};
  const elapsed=Math.min(dt,p.dashTime);
  // Smooth acceleration and deceleration, with exact total distance.
  const x0=1-p.dashTime/p.dashDuration,x1=x0+elapsed/p.dashDuration;
  const curve=x=>x-Math.sin(2*Math.PI*x)/(2*Math.PI)*.40;
  p.x+=p.dashDir*201*(curve(x1)-curve(x0));
  p.dashTime=Math.max(0,p.dashTime-dt);
  if(p.dashTime<=1e-8){p.dashTime=0;p.dashFinish=true}
  return;
 }
 if(p.anim==='guardHit'&&p.t<duration(p,'guardHit')){if(c.attack)p.buffer={attack:c.attack,variant:c.variant};return}
 if(p.buffer){c={...c,...p.buffer};p.buffer=null}
 if(c.dash&&(!p.airDash||p.y>=GROUND-.1)){
  p.dashDir=c.dash;
  const native=!!p.f.actions.dash;
  p.dashDuration=p.dashTime=native?duration(p,'dash')+1/p.f.sourceFPS:.30;
  p.airDash=p.y<GROUND-.1||p.vy<0;p.guard=false;p.moveDir=c.dash;
  p.anim=native?'dash':'walk';p.t=0;p.soundCursor=0;
  if(c.attack)p.buffer={attack:c.attack,variant:c.variant};
  return;
 }
 const grounded=p.y>=GROUND-.1;
 p.guard=!!c.guard&&grounded;p.moveDir=c.move||0;
 if(p.guard){change(p,'guard');return}
 if(c.attack)attack(p,c.attack,c.variant);if(p.lock>0)return;
 if(c.jump&&grounded&&p.vy===0){p.vy=-570;p.anim=p.f.actions.jumpStart?'jumpStart':'jump';p.t=0;p.soundCursor=0;if(!p.f.actions[p.anim]?.soundEvents?.length)play('jump')}
 if(!grounded||p.vy<0){
  if(c.move)p.x+=c.move*185*dt;
  const a=p.vy>0?(p.f.actions.jumpLoop?'jumpLoop':'jump'):(p.f.actions.fall?'fall':'jump');
  if(p.anim!=='jumpStart'||p.t>=duration(p,'jumpStart'))change(p,a);
 }else if(p.anim==='land'&&p.t<duration(p,'land'))return;
 else if(c.move){p.x+=c.move*205*dt;change(p,'walk');p.stepClock+=dt;if(p.stepClock>.28){if(!p.f.actions.walk?.soundEvents?.length)play('step');p.stepClock%=.28}}
 else {p.stepClock=0;change(p,'idle')}
}""")
replace("p.t+=dt*(p.dashTime>0&&p.anim==='walk'?1.85:1);","p.t+=dt;")
# Reuse one frame lookup for drawing and conservative visual collision fallback.
region("function hitGeometry(p,q){","function tick(p,q,dt)", """function animationFrame(p){
 const a=p.f.actions[p.anim]||p.f.actions.idle,seq=a.frames,total=duration(p,p.anim)||duration(p,'idle');
 let time=['idle','walk','jumpLoop'].includes(p.anim)&&!over?p.t%Math.max(.01,total):Math.min(p.t,Math.max(0,total-1e-6));
 let ix=seq[0][0];for(const [i,d] of seq){ix=i;if(time<d)break;time-=d}return p.f.rects[ix];
}
function hitGeometry(p,q){
 const action=p.f.actions[p.attackKey], rows=action?.hitFrames||[];
 let boxes=[],window=-1,count=0,active=false;
 for(const [time,b] of rows){
  if(b.length&&!active){active=true;count++}else if(!b.length)active=false;
  if(time<=p.t){boxes=b;window=b.length?count-1:-1}
 }
 const idle=q.f.rects[q.f.actions.idle.frames[0][0]],qw=Math.max(8,idle[2]*.36*q.scale),qh=Math.max(18,q.f.height*q.scale);
 const target=[q.x-qw,q.y-qh,q.x+qw,q.y];
 const intersects=b=>b[0]<target[2]&&b[2]>target[0]&&b[1]<target[3]&&b[3]>target[1];
 const overlap=boxes.some(b=>{
  const ax=p.x+b[0]*p.dir*p.scale,bx=p.x+b[2]*p.dir*p.scale;
  return intersects([Math.min(ax,bx),p.y+(b[1]-p.f.foot)*p.scale,Math.max(ax,bx),p.y+(b[3]-p.f.foot)*p.scale])
 });
 const [, ,w,h,ox,oy]=animationFrame(p),ax=p.x+ox*p.dir*p.scale,bx=p.x+(ox+w)*p.dir*p.scale;
 const visibleOverlap=intersects([Math.min(ax,bx),p.y+(oy-p.f.foot)*p.scale,Math.max(ax,bx),p.y+(oy+h-p.f.foot)*p.scale]);
 // No distant invisible hits: if source markers are absent, use the
 // actual displayed sprite/effect bounds plus limited close-range grace.
 const close=Math.abs(q.x-p.x)<=55&&Math.abs(q.y-p.y)<70;
 return {native:count>0,overlap,window,count,visibleOverlap,close};
}""")
replace("const overlap=g.native?g.overlap:due&&front&&gap<m[1]&&Math.abs(q.y-p.y)<125;\n  if(a&&!p.hit&&overlap){\n   p.hit=true;let dmg=q.guard?Math.round(m[0]*.16):m[0];","""const overlap=g.native?g.overlap:due&&front&&gap<m[1]&&(g.visibleOverlap||g.close);
  const window=g.native?g.window:0;
  if(a&&q.hp>0&&window>=0&&!p.hitWindows.has(window)&&overlap){
   p.hit=true;p.hitWindows.add(window);p.hitCount++;
   const base=Math.max(1,Math.round(m[0]/Math.max(1,g.count)));
   let dmg=q.guard?Math.max(1,Math.round(base*.16)):base;""")
replace("q.dashTime=0;q.buffer=null;","q.dashTime=0;q.dashFinish=false;q.buffer=null;")
replace("else if(q.f.actions.guardHit)change(q,'guardHit');","else if(q.f.actions.guardHit){q.anim='guardHit';q.t=0;q.soundCursor=0}")
replace("if(!p.lock){p.attackKey=null;change(p,p.y<GROUND?(p.vy>0?'fall':'jump'):'idle')}","if(!p.lock){p.attackKey=null;change(p,p.y<GROUND?(p.vy>0?'fall':'jumpLoop'):'idle')}")
# Dash uses an ordinary walk sequence when a native dash is absent; do not speed it up.
replace("const facing=p.dashTime>0?p.dashDir:","const facing=(p.dashTime>0||p.dashFinish)?p.dashDir:")
region("function drawFighter(p){","function drawHUD()", """function drawFighter(p){const [x,y,w,h,ox,oy]=animationFrame(p);ctx.save();ctx.translate(p.x,p.y);
 const facing=(p.dashTime>0||p.dashFinish)?p.dashDir:p.anim==='walk'&&p.moveDir?p.moveDir:p.dir;
 ctx.scale(facing*p.scale,p.scale);ctx.imageSmoothingEnabled=false;ctx.drawImage(p.im,x,y,w,h,ox,oy-p.f.foot,w,h);ctx.restore()
}""")
# Separate simulation clock from display refresh. Never drop input just
# because a 120 Hz render frame contains no 60 Hz simulation update.
region("let generation=0;function loop","async function start()", """let generation=0,accumulator=0;const SIM_DT=1/60;
function simulate(dt){
 let [p,q]=players;
 if(!p.lock&&!p.dashTime&&!p.dashFinish)p.dir=p.x<=q.x?1:-1;
 if(!q.lock&&!q.dashTime&&!q.dashFinish)q.dir=q.x<=p.x?1:-1;
 control(p,human(0),dt);if(mode==='local')control(q,human(1),dt);else if(mode==='cpu')control(q,cpu(q,p,dt),dt);
 tick(p,q,dt);tick(q,p,dt);
 if(Math.abs(p.x-q.x)<45&&Math.abs(p.y-q.y)<60){
  const c=Math.max(52.5,Math.min(W-52.5,(p.x+q.x)/2)),side=p.x<=q.x?1:-1;p.x=c-side*22.5;q.x=c+side*22.5;
 }
 if(mode!=='training')clock=Math.max(0,clock-dt);
 flash=Math.max(0,flash-dt);for(const v of vfx)v.age+=dt;vfx=vfx.filter(v=>v.age<v.f.rects.length/25);
 if(((p.hp<=0||q.hp<=0)&&!p.lock&&!q.lock)||clock<=0){
  over=p.hp===q.hp?3:p.hp>q.hp?1:2;
  if(over!==3){players[over-1].wins++;change(players[over-1],'win');change(players[2-over],'lose')}
  $('status').textContent='Fim do round'
 }
}
function loop(now,gen){
 if(!playing||gen!==generation)return;
 const elapsed=Math.max(0,Math.min(.10,(now-last)/1000||0));last=now;
 if(!paused&&!loading&&!over){
  accumulator+=elapsed;
  let steps=0;
  while(accumulator>=SIM_DT&&steps<6&&!over){
   simulate(SIM_DT);pressed.clear();doubleTap.clear();accumulator-=SIM_DT;steps++;
  }
 }else{accumulator=0;pressed.clear();doubleTap.clear();if(over&&!paused&&!loading)players.forEach(p=>{p.t+=elapsed;frameAudio(p)})}
 if(players.length===2)draw(elapsed);
 requestAnimationFrame(t=>loop(t,gen))
}""")
replace("camZoom=1;camCenter=400;bg=loaded[2];","camZoom=1;camCenter=400;accumulator=0;aiTimer=0;aiIntent={};bg=loaded[2];")
replace("if(!playing){playing=true;last=performance.now();","last=performance.now();if(!playing){playing=true;")
replace("if(playing&&['a','d'","if(playing&&!paused&&!loading&&['a','d'")
game.write_text(s)
html.write_text(html.read_text().replace('arcade6','arcade7'))
