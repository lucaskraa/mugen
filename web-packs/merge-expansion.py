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
