import { test } from 'node:test';
import a from 'node:assert/strict';

test('campaign starts, previews and cancels movement, saves, and resolves the enemy phase once',async t=>{
 const listeners=new Map();let markup='', notices=[],blocked=false;
 const controls=new Map();
 const root={
  set innerHTML(html){markup=html;controls.clear();},
  querySelectorAll(q){
   const k=q.slice(6,-1),out=[];
   for(const [tag] of markup.matchAll(/<(?:button|a)\b[^>]*>/g)){
    const d=tag.match(new RegExp('data-'+k+'="([^"]+)"'));if(!d) continue;
    const el={dataset:{[k]:d[1]},tag,disabled:/\sdisabled(?:\s|>)/.test(tag)};
    controls.set(k+':'+d[1],el);out.push(el);
   }
   return out;
  }
 };
 const put=(k,v)=>{const old=Object.getOwnPropertyDescriptor(globalThis,k);Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);};
 put('document',{querySelector:q=>{a.equal(q,'#app');return root;},addEventListener:(k,v)=>listeners.set(k,v)});
 put('localStorage',{getItem:k=>{a.equal(k,'hollow-lanterns-v1');return '{bad';},setItem:(k,s)=>{a.equal(k,'hollow-lanterns-v1');if(blocked)throw Error('denied');notices.push(JSON.parse(s));}});
 let timeout, queued=0, cleared=[];
 t.mock.method(globalThis,'setTimeout',(fn,ms)=>{a.equal(ms,1200);timeout=fn;return ++queued;});
 t.mock.method(globalThis,'clearTimeout',id=>cleared.push(id));
 const expectControl=(k)=>{const x=controls.get(k);a.ok(x,k);return x;};
 const click=k=>{const x=expectControl(k);a.ok(!x.disabled,k);x.onclick({preventDefault(){}});};
 const act=k=>click('action:'+k);
 const esc=()=>listeners.get('keydown')({key:'Escape'});
 await import('../../../src/main.ts');
 a.match(markup,/Unreadable save ignored/);
 a.match(markup,/Carry the first lantern/);
 act('help');a.match(markup,/KEEPER’S HANDBOOK/);
 esc();a.doesNotMatch(markup,/KEEPER’S HANDBOOK/);
 act('story');a.equal(notices.at(-1).phase,'story');
 act('begin');a.match(markup,/KEEPER PHASE/);
 a.equal([...controls.keys()].filter(k=>k.startsWith('tile:')).length,56);
 act('danger');a.match(markup,/possible enemy attack after movement/);
 act('danger');a.doesNotMatch(markup,/possible enemy attack after movement/);
 click('select:mira');
 const before=notices.at(-1), mira=s=>s.units.find(x=>x.id==='mira');
 const dest=[...controls].find(([k,v])=>k.startsWith('tile:')&&v.tag.includes('reachable')&&Number(k.slice(5))!==mira(before).pos&&!before.units.some(u=>u.pos===Number(k.slice(5))));
 a.ok(dest);click(dest[0]);
 a.notEqual(mira(notices.at(-1)).pos,mira(before).pos);
 a.ok(expectControl('action:end').disabled);
 esc();a.equal(mira(notices.at(-1)).pos,mira(before).pos);
 blocked=true;act('save');a.match(markup,/Could not save/);
 blocked=false;act('save');a.match(markup,/Saved on this browser/);
 act('end');a.match(markup,/THE HOLLOW ADVANCES/);
 act('help');a.equal(queued,1);esc();timeout();
 a.match(markup,/KEEPER PHASE/);a.equal(notices.at(-1).round,2);
 act('end');a.equal(queued,2);
 act('reset');a.match(markup,/Start a new campaign/);esc();
 a.doesNotMatch(markup,/Start a new campaign/);
 act('reset');act('confirm-reset');a.deepEqual(cleared,[2]);
 a.match(markup,/New campaign ready/);a.equal(notices.at(-1).phase,'title');
});
