#!/usr/bin/env python3
"""Build the browser edition, using pinned original character repositories.
Only pack metadata is published; the browser downloads fighters from the creators."""
import json, pathlib, re, shutil, subprocess, sys, urllib.request, urllib.parse
ROOT=pathlib.Path(sys.argv[1]).resolve()
ENGINE=pathlib.Path(sys.argv[2]).resolve()
SOURCES=pathlib.Path(sys.argv[3]).resolve()
CONTENT=ENGINE/"content"
WEB=ENGINE/"web"
SPECS=[
 ("goku","Son Goku","Dragon Ball","dbz","chars/songoku","songoku.def"),
 ("naruto","Naruto Hokage","Naruto","naruto","","Naruto Nanadaime.def"),
 ("jonathan","Jonathan Joestar","JoJo","jojo","jonathan_asb","jonathan_asb.def"),
 ("jolyne","Jolyne Cujoh","JoJo","jojo","jolyne_asb","jolyne_asb.def"),
 ("giorno","Giorno Giovanna","JoJo","jojo","Giorno","Giorno.def"),
 ("mista","Guido Mista","JoJo","jojo","mista","mista.def"),
 ("kira","Yoshikage Kira","JoJo","jojo","Kira","Kira.def"),
 ("ghiaccio","Ghiaccio","JoJo","jojo","Ghiaccio",""),
 ("rohan","Rohan Kishibe","JoJo","jojo","rohan",""),
 ("diavolo","Diavolo","JoJo","jojo","diavolo_daibouken",""),
 ("fugo","Pannacotta Fugo","JoJo","jojo","fugo",""),
 ("zeppeli","Will A. Zeppeli","JoJo","jojo","zeppeli",""),
 ("vegeta","Vegeta","Dragon Ball","dbz","chars/Vegeta","Vegeta.def"),
 ("piccolo","Piccolo","Dragon Ball","dbz","chars/piccolo","piccolo.def"),
 ("kidgoku","Kid Goku","Dragon Ball","dbz","chars/kid goku","kid goku.def"),
]
REPOS={
 "dbz":("FightingGameEngine/Assets","680d198c25879818cabea45555eafab15a551baa"),
 "naruto":("BillsLasa/2D-Naruto-Hokage-Fighter---M.U.G.E.N.","0ec89010d7e1a02205418070d9cc4be5710d7344"),
 "jojo":("amarimono-mugen/products","7951fc472705de6ab32b976798bf8f3f3c9c6736")
}
def clone(key, repo, ref):
    dst=SOURCES/key
    dst.mkdir(parents=True,exist_ok=True)
    for args in (["init","-q"],["remote","add","origin","https://github.com/"+repo+".git"],["fetch","--depth","1","origin",ref],["checkout","--detach","FETCH_HEAD"]):
        subprocess.run(["git","-C",str(dst),*args],check=True)
    return dst
def manifest_fields(p):
    section=""; fields={}
    for line in p.read_bytes().decode("latin-1").splitlines():
        s=line.split(";",1)[0].strip()
        if s.startswith("["): section=s.lower()
        elif section=="[files]" and "=" in s:
            k,v=s.split("=",1);fields[k.strip().lower()]=v.strip().strip('"').replace("\\","/")
    return fields
def inspect(spec, roots):
    id,name,anime,source,folder,defname=spec
    base=roots[source]/folder
    if not base.is_dir(): raise ValueError("missing folder")
    allfiles={str(p.relative_to(base)).replace("\\","/").lower():p for p in base.rglob("*") if p.is_file() and not p.is_symlink() and ".git" not in p.parts}
    if defname:
        defs=[allfiles[defname.lower()]]
    else:
        defs=sorted((p for p in base.glob("*") if p.suffix.lower()==".def"),key=lambda p:(p.stem.lower()!=base.name.lower(),len(p.name),p.name))
    for definition in defs:
        f=manifest_fields(definition)
        if not all(f.get(k) for k in ("sprite","anim","sound","cmd","cns")): continue
        wanted={str(definition.relative_to(base)).lower()}
        missing=[]
        for key,val in f.items():
            if not val: continue
            if not re.fullmatch(r"(cmd|cns|stcommon|st\d*|sprite|anim|sound|pal\d+|ai|movelist)",key): continue
            if val.startswith("/") or ".." in pathlib.PurePosixPath(val).parts: raise ValueError("external path in DEF")
            if val.lower() in allfiles: wanted.add(val.lower())
            elif key=="stcommon" and val.lower() in ("common1.cns","common1.cns.zss"): continue
            elif key=="ai": continue
            else: missing.append(val)
        if missing:
            print("Missing references for",name,missing)
            continue
        for k,p in allfiles.items():
            if p.suffix.lower() in {".def",".cns",".cmd",".air",".sff",".snd",".act",".zss",".st",".txt",".fnt",".png",".wav",".ogg",".mp3"}: wanted.add(k)
        files=[]
        for k in sorted(wanted):
            p=allfiles[k]
            if p.stat().st_size>64*1024*1024: raise ValueError("file too large")
            files.append({"path":p.relative_to(base).as_posix(),"source":p.relative_to(roots[source]).as_posix(),"size":p.stat().st_size})
        size=sum(f["size"] for f in files)
        if size>72*1024*1024: raise ValueError("pack too large for mobile")
        repo,ref=REPOS[source]
        return {"id":id,"name":name,"anime":anime,"repo":repo,"ref":ref,"definition":definition.name,"files":files,"size":size}
    raise ValueError("no complete character DEF")
def download_dbz(repo, ref):
    dst=SOURCES/"dbz"
    dst.mkdir(parents=True,exist_ok=True)
    base="https://raw.githubusercontent.com/"+repo+"/"+ref+"/"
    with urllib.request.urlopen(base+"manifest.json",timeout=60) as resp:
        manifest=json.load(resp)
    ids={"songoku","Vegeta","piccolo","kid goku"}
    for c in manifest["characters"]:
        if c["source"]!="chars" or c["id"] not in ids: continue
        for f in c["files"]:
            rel=pathlib.PurePosixPath("chars",c["id"],f)
            if ".." in rel.parts or rel.is_absolute(): raise ValueError("unsafe source path")
            out=dst.joinpath(*rel.parts)
            out.parent.mkdir(parents=True,exist_ok=True)
            url=base+"/".join(urllib.parse.quote(x,safe="") for x in rel.parts)
            try:
                with urllib.request.urlopen(url,timeout=90) as resp:
                    data=resp.read(64*1024*1024+1)
                    if len(data)>64*1024*1024: raise ValueError("asset too large")
                out.write_bytes(data)
            except Exception as e:
                print("Missing source",rel,e)
    return dst
roots={k:(download_dbz(*v) if k=="dbz" else clone(k,*v)) for k,v in REPOS.items()}
packs=[]; failures=[]
for spec in SPECS:
    try: packs.append(inspect(spec,roots))
    except (ValueError,KeyError) as e: failures.append({"name":spec[1],"reason":str(e)})
print(json.dumps({"valid":[(p["name"],len(p["files"]),p["size"]) for p in packs],"skipped":failures},ensure_ascii=False,indent=2))
if len(packs)<4 or not {"Dragon Ball","Naruto","JoJo"}.issubset({p["anime"] for p in packs}):
    raise SystemExit("Not enough validated crossover packs; do not publish an incomplete build.")
(WEB/"anime-manifest.json").write_text(json.dumps({"packs":packs,"skipped":failures},ensure_ascii=False),encoding="utf-8")
# Keep the original two full stage packs. Use locally imported CC0 battle/menu audio.
sound=CONTENT/"sound";sound.mkdir(exist_ok=True)
for name in ("battle-loop","menu-loop"):
    shutil.copyfile(ROOT/"assets"/"ready-audio"/"music"/(name+".ogg"),sound/("cross-"+name+".ogg"))
for stage in ("stage0-720.def","takezo.def"):
    p=CONTENT/"stages"/stage
    if not p.is_file(): raise SystemExit("missing stage "+stage)
    raw=p.read_bytes().decode("latin-1")
    raw,n=re.subn(r"(?im)^(\s*bgmusic\s*=\s*)[^\r\n;]*",lambda m:"bgmusic = sound/cross-battle-loop.ogg",raw,count=1)
    if n==0: raw += "\n[Music]\nbgmusic = sound/cross-battle-loop.ogg\nbgmvolume = 60\n"
    p.write_bytes(raw.encode("latin-1"))
motif=CONTENT/"data"/"ikemen1"/"system.def"
s=motif.read_bytes().decode("latin-1")
s=re.sub(r"(?im)^(\s*(?:title|select)\.bgmusic\s*=\s*)[^\r\n;]*",lambda m:m.group(1)+"sound/cross-menu-loop.ogg",s)
motif.write_bytes(s.encode("latin-1"))
# Do not activate the upstream unfiltered CDN manifest; load only the pinned anime packs.
page=WEB/"index.html"
html=page.read_text()
html=html.replace('<script src="assets-cdn.js"></script>','<script src="anime-packs.js"></script>')
html=html.replace("<title>Fighting Game Engine</title>","<title>MUGEN Anime Cross Arena</title>")
html=html.replace("<h1>IKEMEN GO</h1>","<h1>MUGEN ANIME CROSS ARENA</h1>")
html=html.replace('<div id="status">Starting&hellip;</div>','<div id="status">Iniciando...</div>')
page.write_text(html)
shutil.copyfile(ROOT/"anime"/"anime-packs.js",WEB/"anime-packs.js")
main=WEB/"main.js"
s=main.read_text()
start=s.index("                // Assets CDN:")
end=s.index('                globalThis.process.chdir("/ikemen");',start)
s=s[:start]+"""                await window.AnimePacks.mount(setStatus, setProgress);
"""+s[end:]
main.write_text(s)
# Preserve upstream credits and license.
shutil.copyfile(ENGINE/"LICENSE",WEB/"ENGINE-LICENSE.txt")
shutil.copyfile(CONTENT/"MANIFEST.md",WEB/"CONTENT-CREDITS.md")
shutil.copyfile(ROOT/"assets"/"ready-audio"/"CREDITS.md",WEB/"AUDIO-CREDITS.md")
