import {liveText, runoffStats, stars, tabulation, tabulatedText} from './tabulation.mjs';
import {examples, matchesStartingBallots, randomBallot} from './scenarios.mjs';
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
assert.deepEqual(demo('lunch').scores.map(stars),['10 stars','11 stars','0 stars']);
assert.deepEqual([1,6,7,500].map(stars),['1 star','6 stars','7 stars','500 stars']);
assert.equal(demo('breakfast').finalists,null);
assert.deepEqual(demo('gelato').preferences,[2,2,0]);
assert.throws(()=>demo('empty',[[6,0,0]]),/SCORE_RANGE/);

// Chart percentages use only expressed preferences. Equal scores still
// contribute to the total ballot count and to both candidates' star totals.
for (const [key, expected] of Object.entries({
  snacks:[4,0,3], surprise:[5,0,3], lunch:[3,0,2], dessert:[1,2,1],
  fruit:[3,0,2], breakfast:null, gelato:[4,0,3], sorbet:[5,0,3], empty:null
})) {
  const report = demo(key);
  const stats = runoffStats(report);
  assert.deepEqual(stats && [stats.expressed,stats.equal,stats.majority],expected,key);
  const text = liveText(examples[key].title,report,examples[key].rows);
  assert.doesNotMatch(text,/NaN|Infinity|undefined|\b(?:pts|points?)\b/i);
  if (!expected) {
    assert.match(text,/No runoff\. No winner\./);
    assert.doesNotMatch(text,/Automatic Runoff Round|Runoff math|%/);
  } else {
    assert.ok(text.includes('Majority needed = '+expected[2]));
    assert.ok(text.endsWith(report.winner ? report.winner+' wins.\n' : 'Runoff tie. No winner.\n'));
  }
}
assert.deepEqual(runoffStats(demo('dessert')).rows,[
  ['Pie',1,'33.3%','100.0%'],['Cake',0,'0.0%','0.0%'],['Neither (equal)',2,'66.7%','—']
]);
const equalRows = [[5,5,0]];
const equalRunoff = demo('empty',equalRows);
assert.equal(runoffStats(equalRunoff).majority,null);
assert.doesNotMatch(liveText('Equal',equalRunoff,equalRows),/Majority needed|%/);
const updated = examples.snacks.rows.map(row=>[...row]);
updated[0][0] = 0;
const edited = run({setup:{election:'demo',candidates:examples.snacks.names},
  attempts:updated.map((scores,i)=>({id:String(i),state:'CAST',scores}))});
const transcript = liveText('Snacks',edited,updated);
assert.match(transcript,/Pretzels\s+—\s+10\s+—\s+1st/);
assert.match(transcript,/Popcorn\s+3 of 4 \(75%\)/);
assert.match(transcript,/Popcorn wins\./);
const full = Array.from({length:100},()=>[5,3,0]);
const fullReport = demo('empty',full);
assert.equal(runoffStats(fullReport).majority,51);
assert.match(liveText('Full',fullReport,full),/Bagel\s+—\s+500\s+—\s+1st/);

// Read the same tables the browser displays, then check the plain-text export.
function advanced(key, extra = []) {
  const {title,rows} = examples[key];
  const sections = tabulation(title,demo(key,extra),[...rows,...extra]);
  const text = tabulatedText(sections);
  assert.doesNotMatch(text,/NaN|Infinity|undefined|\b(?:pts|points?)\b/i);
  return {text, table: header => sections.flatMap(s => s.blocks)
    .find(block => Array.isArray(block) && block[0][0] === header)};
}
const ice = advanced('surprise');
assert.deepEqual(ice.table('Row ↓').slice(1), [
  ['*Vanilla','—','3–0–2','3–0–2'],
  ['*Chocolate','2–0–3','—','4–1–0'],
  ['Mint','2–0–3','0–1–4','—']
]);
assert.deepEqual(ice.table('Count ×').slice(1), [[2,5,4,1],[2,0,5,2],[1,5,0,0]]);
assert.deepEqual(ice.table('Method').slice(1).map(row => row[1]), [
  'Vanilla','Chocolate · Different winner','Chocolate · Different winner','Vanilla'
]);
assert.match(ice.text,/Condorcet winner .*Vanilla/);
assert.match(ice.text,/Condorcet loser .*Mint/);
assert.match(ice.text,/Runoff reversal .*18 stars.*15 stars.*3 to 2/);
assert.match(ice.text,/Candidate\s+Rank\s+Stars/);
assert.match(advanced('breakfast').text,/Tie for a finalist place at 6 stars/);
assert.match(advanced('empty',[[5,1,1]]).text,/Tie for a finalist place at 1 star\./);
assert.match(ice.text,/Chocolate\s+2\s+2\s+0\s+0\s+0\s+1\s+18\s+3\.60/);
assert.match(advanced('surprise',[extra]).text,/Unresolved runoff tie/);
assert.match(advanced('surprise',[extra,extra]).text,/Chocolate wins by 1 vote/);
assert.doesNotMatch(advanced('fruit').text,/Runoff reversal/);
assert.match(advanced('breakfast').text,/Unresolved finalist tie/);
assert.equal(advanced('breakfast').table('Preference'),undefined);
assert.match(advanced('gelato').text,/Unresolved runoff tie/);
assert.match(advanced('empty').text,/NO_BALLOTS/);
assert.equal(advanced('empty').table('Row ↓'),undefined);
assert.equal(advanced('empty',[[0,0,0]]).table('Method')[4][1],'No votes');
assert.equal(advanced('dessert').table('Method')[4][1],'Unknown');
assert.deepEqual(advanced('dessert').table('Preference').slice(1), [
  ['Pie',1,'33.3%','100.0%'], ['Cake',0,'0.0%','0.0%'], ['Neither (equal)',2,'66.7%','—']
]);
const neither = advanced('empty',[[5,5,0]]);
assert.deepEqual(neither.table('Preference')[1],['Bagel',0,'0.0%','Unavailable']);
assert.doesNotMatch(neither.text,/Majority of expressed preferences =/);
const cycle = advanced('empty',[[5,4,0],[0,5,4],[4,0,5]]);
assert.match(cycle.text,/Condorcet winner .*None/);
assert.match(cycle.text,/Condorcet loser .*None/);

// The teaching guide follows the menu. Its nine links must point to the same cases.
const lab = readFileSync(new URL('../play.html',import.meta.url),'utf8');
// The editor and live count are on the page together, outside any dialog.
const main = lab.slice(lab.indexOf('<div id="lab"'),lab.indexOf('<footer>'));
assert.doesNotMatch(main,/<dialog/);
assert.match(main,/id="editor"/);
assert.match(main,/id="add-random"[^>]*>[\s\S]*?Add random ballot/);
assert.match(main,/<section id="transcript"[^>]*>[\s\S]*?id="walk-title"/);
assert.match(lab,/id="show-charts"/);
assert.match(main,/id="sums"><summary>Show how the stars add up/);
const reportLinks = lab.match(/<nav class="reports"[^>]*>([\s\S]*?)<\/nav>/)[1];
assert.deepEqual([...reportLinks.matchAll(/<(?:button|a) id="([^"]+)"/g)].map(m => m[1]), ['advanced','bettervoting','hastings']);
// An edit can leave the winner unchanged but invalidate both reference links.
const snacks = examples.snacks;
const practice = snacks.rows.map(row => [...row]);
assert.ok(matchesStartingBallots(snacks,practice));
practice[0][2] = 0;
assert.equal(matchesStartingBallots(snacks,practice),false);
practice[0][2] = 1;
assert.ok(matchesStartingBallots(snacks,practice));
assert.equal(matchesStartingBallots(snacks,practice.slice(1)),false);
assert.equal(matchesStartingBallots(snacks,[...practice,[0,0,0]]),false);
assert.ok(matchesStartingBallots(examples.empty,[]));
assert.equal(matchesStartingBallots(examples.empty,[[0,0,0]]),false);
// Use controlled draws so the checks cover all scores without relying on luck.
const draws = [0, 0.2, 0.4, 0.5, 0.8, 0.999999];
assert.deepEqual(randomBallot(snacks.names,() => draws.shift()),[0,1,2]);
assert.deepEqual(randomBallot(snacks.names,() => draws.shift()),[3,4,5]);
assert.deepEqual(randomBallot(examples.sorbet.names,() => 0),[0,0,0,0]);
const zero = randomBallot(examples.empty.names,() => 0);
assert.equal(demo('empty',[zero]).counted,1);
const sample = [0, 0.9, 0.1];
const added = demo('snacks',[randomBallot(snacks.names,() => sample.shift())]);
assert.deepEqual(added.scores,[14,15,3]);
assert.deepEqual(added.preferences,[1,4,0]);
assert.equal(added.winner,'Popcorn');
const sequence = [...lab.matchAll(/href="\?scenario=(\w+)"/g)].map(match => match[1]);
assert.deepEqual(sequence,Object.keys(examples));
assert.equal(sequence[0],'snacks');
assert.equal(sequence.at(-1),'empty');
assert.ok(Object.values(examples).every(item => item.objective.trim()));
// The public demonstrations in the guide must match the menu, including empty Bakery.
const readme = readFileSync(new URL('../README.md',import.meta.url),'utf8');
const publicResults = [...readme.matchAll(/\[([^\]]+)\]\(https:\/\/bettervoting\.com\/([a-z0-9]+)\/results\)/g)];
assert.deepEqual(publicResults.map(([,name,id]) => [name,id]),
  Object.values(examples).map(item => [item.title.split(' · ')[0],item.betterVotingId]));
assert.equal(new Set(publicResults.map(match => match[2])).size,sequence.length);
for (const {rows,libraryCase,betterVotingId} of Object.values(examples)) {
  if (rows.length) assert.ok(libraryCase.includes('_'+betterVotingId+'_lab_'));
  else assert.equal(libraryCase,'bakery_worked_example');
}
assert.deepEqual(demo('snacks').preferences,[4,0,0]);
assert.deepEqual(demo('fruit').preferences,[2,1,0]);
const sorbet = demo('sorbet',[examples.sorbet.add]);
assert.deepEqual(sorbet.finalists,['Berry','Peach']);
assert.deepEqual(sorbet.preferences,[3,3,0]);
const bakery = demo('empty',[[5,3,0],[5,3,0],[0,5,0]]);
const changed = demo('empty',[[5,5,0],[5,5,0],[0,1,0]]);
assert.deepEqual(bakery.scores,[10,11,0]);
assert.deepEqual(changed.scores,bakery.scores);
assert.deepEqual([bakery.winner,bakery.preferences],['Bagel',[1,2,0]]);
assert.deepEqual([changed.winner,changed.preferences],['Muffin',[1,0,2]]);
