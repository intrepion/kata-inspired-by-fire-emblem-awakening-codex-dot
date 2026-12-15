import { test } from 'node:test';
import assert from 'node:assert/strict';
import { battle, decodeSave, fresh } from '../../../src/domain.ts';
import { setup } from './ui-fixture.mjs';

test('the Bell Warden victory leads to the epilogue and can restart cleanly',async t=>{
  const seed=fresh();seed.chapter=2;
  const s=battle(seed);
  s.units.find(u=>u.id==='mira').pos=10;
  s.units.find(u=>u.id==='enemy0').hp=1;
  assert.ok(decodeSave(JSON.stringify(s)));
  const ui=setup(t,JSON.stringify(s));
  await import('../../../src/main.ts');
  ui.click('tile:10');
  ui.click('tile:11');
  ui.act('strike');
  assert.match(ui.text(),/The Warden falls silent/);
  ui.act('continue');
  assert.equal(ui.state().phase,'ending');
  assert.match(ui.text(),/CAMPAIGN COMPLETE/);
  ui.act('reset');ui.act('confirm-reset');
  assert.equal(ui.state().phase,'title');
});
