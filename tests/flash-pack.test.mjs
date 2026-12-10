import {test} from "node:test";import assert from "node:assert/strict";import {zipIndex,expectedPaths,mp3Samples} from "../flash-packs/core.mjs";
function entry(name,content){const n=Buffer.from(name),b=Buffer.from(content),h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50);h.writeUInt32LE(b.length,18);h.writeUInt32LE(b.length,22);h.writeUInt16LE(n.length,26);return Buffer.concat([h,n,b])}
test("indexes a stored ZIP without merging duplicate fighter names across directories",async()=>{const zip=new Blob([entry("manifest.json","{}"),entry("assets/fighter/aizen.swf","A"),entry("assets/fighter/fz/aizen.swf","B")]);const i=await zipIndex(zip);assert.equal(await i.get("assets/fighter/aizen.swf").text(),"A");assert.equal(await i.get("assets/fighter/fz/aizen.swf").text(),"B")});
test("rejects path traversal",async()=>{await assert.rejects(zipIndex(new Blob([entry("manifest.json","{}"),entry("../bad","x")])),/Caminho/)});
test("catalog path namespaces",()=>{assert.deepEqual(expectedPaths({fighters:["byakuya"],assists:["byakuya"],configs:["fighter"]}),["assets/fighter/byakuya.swf","assets/fighter/fz/byakuya.swf","assets/config/fighter.xml","manifest.json"])});
test("reads MP3 DefineSound payload without executing ActionScript",async()=>{const body=Buffer.alloc(6+2+12+2);body[0]=8;body.writeUInt16LE((14<<6)|12,6);body.writeUInt16LE(42,8);body[10]=0x20;body.set([0xff,0xfb,0x90],17);const h=Buffer.alloc(8);h.write("FWS");h[3]=10;h.writeUInt32LE(8+body.length,4);const s=await mp3Samples(new Blob([h,body]));assert.equal(s.length,1);assert.equal(s[0].id,42);assert.deepEqual([...new Uint8Array(await s[0].blob.arrayBuffer())],[255,251,144])});

import {scanBitmaps,decodeBitmap} from "../flash-packs/original-assets.mjs";
import {deflateSync} from "node:zlib";
import {validateAndroid} from "../flash-packs/core.mjs";
test("extracts and decodes an actual SWF lossless2 bitmap tag",async()=>{
 const raw=Buffer.from([128,64,32,0]),compressed=deflateSync(raw),payload=Buffer.alloc(7+compressed.length);payload.writeUInt16LE(7);payload[2]=5;payload.writeUInt16LE(1,3);payload.writeUInt16LE(1,5);compressed.copy(payload,7);
 const tag=Buffer.alloc(2);tag.writeUInt16LE((36<<6)|payload.length);
 const body=Buffer.concat([Buffer.from([8,0,0,0,1,0]),tag,payload,Buffer.alloc(2)]),head=Buffer.alloc(8);head.write("FWS");head[3]=10;head.writeUInt32LE(body.length+8,4);
 const r=await scanBitmaps(new Blob([head,body]));assert.equal(r.images.length,1);assert.equal(r.images[0].id,7);const image=await decodeBitmap(r.images[0]);assert.deepEqual([...image.pixels],[128,64,0,128]);
});
test("old pack stays compatible and incomplete APK backup is rejected",async()=>{
 assert.equal(await validateAndroid(new Map(),{files:[]}),false);
 await assert.rejects(validateAndroid(new Map([["android-source/index.json",new Blob(["{}"])]]),{files:[{path:"android-source/classes.dex"}]}),/incompleto/);
});
