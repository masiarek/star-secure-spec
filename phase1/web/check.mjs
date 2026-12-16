import {examples} from './scenarios.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {counter} from './engine.mjs';

const run = await counter(readFileSync(new URL('./counter.wasm',import.meta.url)));
const record = JSON.parse(readFileSync('examples/record.json'));
assert.deepEqual(run(record), JSON.parse(readFileSync('target/result.json')));
function demo(key, extra = []) {
  const {names, rows} = examples[key];
  return run({
    setup:{election:'demo', candidates:names},
    attempts:[...rows,...extra].map((scores,i) => ({id:String(i),state:'CAST',scores}))
  });
}

// The answer key and the lab use the same labels in A, B, C order.
const master = JSON.parse(readFileSync(new URL('../../data/master.json', import.meta.url)));
for (const [key, scenario] of Object.entries({
  base:'surprise', cutoff:'breakfast', same_totals_x:'lunch', same_totals_y:'dessert'
})) {
  const labels = master.case_labels[key] ?? master.candidates;
  assert.deepEqual(['A','B','C'].map(id => labels[id]), examples[scenario].names, key);
}

// Expected winner or unresolved state before and after the suggested action.
const outcomes = {
  surprise: ['Vanilla','UNRESOLVED_TIE'],
  lunch: ['Pizza','Pie'],
  dessert: ['Pie','Pizza'],
  gelato: ['UNRESOLVED_TIE','Pistachio'],
  breakfast: ['UNRESOLVED_TIE','Waffles'],
  fruit: ['Apple','Apple'],
  sorbet: ['Berry','UNRESOLVED_TIE'],
  snacks: ['Popcorn','Popcorn'],
  empty: ['NO_BALLOTS','Muffin']
};
for (const [key, {next,add}] of Object.entries(examples)) {
  const before = demo(key);
  const after = next ? demo(next) : demo(key,[add]);
  assert.deepEqual([before.winner ?? before.status, after.winner ?? after.status], outcomes[key], key);
}
const extra = examples.surprise.add;
assert.deepEqual(demo('surprise',[extra]).preferences,[3,3,0]);
assert.equal(demo('surprise',[extra,extra]).winner,'Chocolate');
assert.deepEqual(demo('lunch').scores,demo('dessert').scores);
assert.equal(demo('breakfast').finalists,null);
assert.deepEqual(demo('gelato').preferences,[2,2,0]);
assert.throws(()=>demo('empty',[[6,0,0]]),/SCORE_RANGE/);
