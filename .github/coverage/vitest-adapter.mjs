import a from 'node:assert/strict';
export {it, test, describe} from 'node:test';
export const expect=x=>({
 toBe:y=>a.ok(Object.is(x,y)), toEqual:y=>a.deepStrictEqual(x,y),
 toBeGreaterThan:y=>a.ok(x>y), toBeLessThan:y=>a.ok(x<y),
 toBeNull:()=>a.equal(x,null),toContain:y=>a.ok(x.includes(y)),
 not:{toBe:y=>a.ok(!Object.is(x,y)),toContain:y=>a.ok(!x.includes(y))}
});
