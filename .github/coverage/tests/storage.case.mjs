import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './ui-fixture.mjs';

test('an unavailable saved checkpoint does not prevent a fresh journey',async t=>{
 const ui=setup(t,()=>{throw Error('Storage denied');});
 await import('../../../src/main.ts');
 assert.match(ui.text(),/Storage unavailable/);
 ui.act('story');
 ui.act('begin');
 assert.equal(ui.state().phase,'player');
 assert.match(ui.text(),/The Ash Orchard/);
});
