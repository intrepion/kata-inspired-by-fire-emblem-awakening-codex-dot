import assert from 'node:assert/strict';

export function setup(t, save) {
  const listeners=new Map(), controls=new Map();
  let markup='', state, timeout;
  const root={
    set innerHTML(html){markup=html;controls.clear();},
    querySelectorAll(q){
      const k=q.slice(6,-1),out=[];
      for(const [tag] of markup.matchAll(/<(?:button|a)\b[^>]*>/g)){
        const d=tag.match(new RegExp('data-'+k+'="([^"]+)"'));if(!d)continue;
        const el={dataset:{[k]:d[1]},tag,disabled:/\sdisabled(?:\s|>)/.test(tag)};
        controls.set(k+':'+d[1],el);out.push(el);
      }
      return out;
    }
  };
  const put=(k,v)=>{
    const old=Object.getOwnPropertyDescriptor(globalThis,k);
    Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
    t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);
  };
  put('document',{querySelector:q=>{assert.equal(q,'#app');return root;},addEventListener:(k,v)=>listeners.set(k,v)});
  put('localStorage',{getItem:()=>typeof save==='function'?save():save,setItem:(_k,v)=>{state=JSON.parse(v);}});
  t.mock.method(globalThis,'setTimeout',(fn,ms)=>{assert.equal(ms,1200);timeout=fn;return 1;});
  const control=(key)=>{
    const el=controls.get(key);
    assert.ok(el,key);
    return el;
  };
  const click=(key)=>{
    const el=control(key);
    assert.ok(!el.disabled,key);
    el.onclick({preventDefault(){}});
  };
  return {text:()=>markup,state:()=>state,click,act:key=>click('action:'+key),
    control,keys:()=>[...controls.keys()],key:key=>listeners.get('keydown')({key}),
    enemy:()=>{assert.ok(timeout);const fn=timeout;timeout=undefined;fn();}};
}
