import { test } from 'node:test';
import a from 'node:assert/strict';
import { portrait, landscape, weapons } from '../../../src/art.ts';
import { toggleAudio, cue } from '../../../src/audio.ts';
test('portraits distinguish roster members and retain an enemy fallback',()=>{
 const roster=[['mira','#edbd6e','#6b342d'],['bram','#79b899','#3b3028'],['sable','#a5a1d4','#e2d9bb'],['ione','#e7a6ac','#292c3c']];
 for(const [id,coat,hair] of roster){
  const s=portrait({id,team:'ally'});
  a.match(s,/viewBox="0 0 80 88" aria-hidden="true"/);
  for(const color of [coat,hair,'#ddaf85'])a.ok(s.includes(color));
  if(id==='bram')a.ok(s.includes('M24 49L31 62'));
  if(id==='sable')a.ok(s.includes('M15 35L8 22'));
 }
 const enemy=portrait({id:'foe',team:'enemy'});
 for(const color of ['#be7770','#7d9291','#344247'])a.ok(enemy.includes(color));
 a.match(landscape,/preserveAspectRatio="xMidYMid slice"/);
 a.equal(new Set(Object.values(weapons)).size,5);
});
test('music and battle cue follow mute and resume, and unsupported audio does not block play',t=>{
 const oscs=[], cleared=[];let ticks, resumed=0, suspended=0, instances=0;
 t.mock.method(globalThis,'setInterval',(fn,delay)=>{a.equal(delay,650);ticks=fn;return 7;});
 t.mock.method(globalThis,'clearInterval',x=>cleared.push(x));
 function put(klass){Object.defineProperty(globalThis,'AudioContext',{configurable:true,writable:true,value:klass});}
 t.after(()=>{delete globalThis.AudioContext;});
 put(class{constructor(){throw new Error('unavailable');}});
 a.doesNotThrow(()=>toggleAudio(true));cue();a.equal(ticks,undefined);
 const gain=()=>({gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}});
 put(class{
  state='suspended';currentTime=10;destination={};
  constructor(){instances++;}
  resume(){resumed++;this.state='running';}
  suspend(){suspended++;this.state='suspended';}
  createGain=gain;
  createOscillator(){
   const v={starts:[],stops:[],notes:[],connect(){},start(...x){v.starts.push(x);},stop(...x){v.stops.push(x);}};
   v.frequency={value:0,setValueAtTime:(...x)=>v.notes.push(x),exponentialRampToValueAtTime:(...x)=>v.notes.push(x)};
   oscs.push(v);return v;
  }
 });
 toggleAudio(true);a.equal(resumed,1);a.deepEqual(oscs.map(x=>x.frequency.value),[220,110]);
 ticks();a.deepEqual(oscs.slice(2).map(x=>x.frequency.value),[261.63,110]);
 cue();a.deepEqual(oscs.at(-1).notes,[[440,10],[880,10.1]]);a.deepEqual(oscs.at(-1).stops,[[10.2]]);
 toggleAudio(false);a.deepEqual(cleared,[7]);a.equal(suspended,1);
 cue();a.equal(oscs.length,5);
 toggleAudio(true);a.equal(resumed,2);a.equal(instances,1);toggleAudio(false);
});
