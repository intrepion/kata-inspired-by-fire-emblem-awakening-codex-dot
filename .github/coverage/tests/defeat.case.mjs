import { test } from 'node:test';
import assert from 'node:assert/strict';
import { battle, chapters, decodeSave, fresh } from '../../../src/domain.ts';
import { setup } from './ui-fixture.mjs';

test('a late chapter reload reaches the defeat message and retries the original formation',async t=>{
  const s=battle(fresh());
  const mira=s.units.find(u=>u.id==='mira');
  mira.hp=6;
  s.round=chapters[0].limit;
  const initial=JSON.stringify(s);
  assert.ok(decodeSave(initial));
  const ui=setup(t,initial);
  await import('../../../src/main.ts');
  ui.act('end');
  assert.match(ui.text(),/THE HOLLOW ADVANCES/);
  ui.click('tile:49');
  assert.equal(ui.state().phase,'enemy','the map cannot interrupt the enemy turn');
  ui.enemy();
  assert.equal(ui.state().phase,'defeat');
  assert.match(ui.text(),/Gather your courage/);
  ui.act('retry');
  assert.equal(ui.state().phase,'player');
  assert.equal(ui.state().round,1);
  assert.equal(ui.state().units.find(u=>u.id==='mira').hp,mira.maxHp);
});
