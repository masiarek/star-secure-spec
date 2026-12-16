import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {counter} from './engine.mjs';

const run = await counter(readFileSync(new URL('./counter.wasm',import.meta.url)));
const record = JSON.parse(readFileSync('examples/record.json'));
assert.deepEqual(run(record), JSON.parse(readFileSync('target/result.json')));
const demo = rows => run({
  setup:{election:'demo', candidates:['Ash','Birch','Cedar']},
  attempts:rows.map((scores,i) => ({id:String(i),state:'CAST',scores}))
});
const base = record.attempts.filter(a=>a.state==='CAST').map(a=>a.scores);
const extra = [0,5,0];
assert.equal(demo(base).winner,'Ash');
assert.deepEqual(demo([...base,extra]).preferences,[3,3,0]);
assert.equal(demo([...base,extra,extra]).winner,'Birch');
assert.equal(demo([]).status,'NO_BALLOTS');
assert.equal(demo([[0,0,0]]).finalists,null);
assert.throws(()=>demo([[6,0,0]]),/SCORE_RANGE/);
const a = demo([[5,4,0],[5,4,0],[0,3,0]]);
const b = demo([[5,5,0],[5,5,0],[0,1,0]]);
assert.deepEqual(a.scores,b.scores);
assert.equal(a.winner,'Ash');
assert.equal(b.winner,'Birch');
