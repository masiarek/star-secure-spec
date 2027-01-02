import {comparisons, explainRunoff, irvPick, liveText, patterns, runoffStats, stars, tabulation, tabulatedText} from './tabulation.mjs';
import {icecream, otherCounts} from './compare-view.mjs';
import {closedResults, examples, matchesStartingBallots, oppositeBallots, publishedBallots, randomBallot, randomClearBallot, storyStep, storyTurn, suggestedBallot, tieExamples, menu} from './scenarios.mjs';
import {ballotGroups, ballotStyle} from './ballot-words.mjs';
import {practiceCount} from './tiebreaks.mjs';
import {surpriseBallots} from './surprise.mjs';
import {choiceColor, reportParts, roundPages, rulePages} from './charts.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {counter} from './engine.mjs';
import {parsePractice} from './practice-file.mjs';
import {earlierLab} from './earlier.mjs';
import {ballotsHash, layoutLink, linkedBallots, linkedLayout} from './lab-link.mjs';
import {choicesFor, fewest, flavorNames, gridLink, longest, most, pastedHeading, readChoices, readNames, rename, resize, startingNames} from './blank-grid.mjs';
import {methods, readReport, signs, yamlReport} from './full-report.mjs';
import {parts, word} from './yaml.mjs';
import {bvReport, countView, fullReport as fullLink, glance, headline, reportText, tiebreakNote} from './glance.mjs';
import {bvStyle, drawLine, leftOut, readBallots} from './bv-style.mjs';
import {ballotVote, compareStar, scoreExplanation, runoffExplanation} from './compare-star.mjs';
import {lhReport, lhText} from './lh-report.mjs';
import {checkTables, readCell, runoffCell} from './text-report.mjs';
import {ballotRules, ballotTitle, ballotWords, boxWords, castBallots, copyTable, duplicateBallot, groupAction, guide, guideLink, labLink, guidedStep, levels, markedRow, practiceCopy, tableKey, moreOn, nextBlankRow, nextPlace, nextVoter, partData, pasteRows, placeLink, practiceRows, previousPlace, readPaste, readPlace, pollLinks, realBallots, rowCheck, rowText, rowWords, runoffRows, runoffVote, runoffWords, sampleRow, scenarioLink, scoreWords, scoringBars, styles, tieChecks, tries, voterName, why} from './levels.mjs';

const run = await counter(readFileSync(new URL('./counter.wasm',import.meta.url)));
const record = JSON.parse(readFileSync('examples/record.json'));
assert.deepEqual(run(record), JSON.parse(readFileSync('target/result.json')));
function count(names,rows,policy) {
  return run({
    setup:{election:'demo', candidates:names, tie_policy:policy},
    attempts:rows.map((scores,i) => ({id:String(i),state:'CAST',scores}))
  });
}
// Tests that need exact ballots use the puzzle's flavors without its two starting ballots.
const lesson = key => key === 'blank' ? {...examples.empty, rows:[]} : examples[key];
function demo(key, extra = []) {
  const {names, rows} = lesson(key);
  return count(names,[...rows,...extra]);
}

// The answer key and the lab use the same labels in A, B, C order.
const master = JSON.parse(readFileSync(new URL('../../data/master.json', import.meta.url)));
for (const [key, scenario] of Object.entries({
  base:'surprise', cutoff:'breakfast', same_totals_x:'lunch', same_totals_y:'dessert'
})) {
  const labels = master.case_labels[key] ?? master.candidates;
  assert.deepEqual(['A','B','C'].map(id => labels[id]), examples[scenario].names, key);
}

// Existing records without a policy retain the original stop rule.
const outcomes = {
  one: ['Chocolate','Vanilla'],
  styles: ['Vanilla','Chocolate'],
  guess: ['Chocolate','Strawberry'],
  first: ['Chocolate','Chocolate'],
  surprise: ['Vanilla','UNRESOLVED_TIE'],
  lunch: ['Pizza','Pie'],
  dessert: ['Pie','Pizza'],
  place1: ['UNRESOLVED_TIE','UNRESOLVED_TIE'],
  place2: ['UNRESOLVED_TIE','Chocolate'],
  place3: ['UNRESOLVED_TIE','Chocolate'],
  runoff1: ['UNRESOLVED_TIE','Vanilla'],
  runoff2: ['UNRESOLVED_TIE','UNRESOLVED_TIE'],
  runoff3: ['UNRESOLVED_TIE','Chocolate'],
  three1: ['UNRESOLVED_TIE','UNRESOLVED_TIE'],
  three2: ['UNRESOLVED_TIE','UNRESOLVED_TIE'],
  worst: ['UNRESOLVED_TIE','UNRESOLVED_TIE'],
  gelato: ['UNRESOLVED_TIE','Pistachio'],
  breakfast: ['UNRESOLVED_TIE','Waffles'],
  fruit: ['Apple','Apple'],
  sorbet: ['Berry','UNRESOLVED_TIE'],
  quiz: ['Strawberry','UNRESOLVED_TIE'],
  snacks: ['Popcorn','Popcorn'],
  chocolate: ['Milk','UNRESOLVED_TIE'],
  rest: ['Vanilla','UNRESOLVED_TIE'],
  pets: ['Cat','Cat'],
  second: ['Vanilla','UNRESOLVED_TIE'],
  six: ['Vanilla','Vanilla'],
  party: ['Chocolate Chip','Chocolate Chip'],
  love: ['Vanilla','Chocolate'],
  empty: ['Chocolate','Chocolate']
};
for (const [key, {next,compare,add}] of Object.entries(examples)) {
  const before = demo(key);
  const after = add ? demo(key,[add]) : demo(compare ?? next);
  assert.deepEqual([before.winner ?? before.status, after.winner ?? after.status], outcomes[key], key);
}
// Voting styles. The explanation names every style as level 2 does, and the eight ballots show eight styles.
{
  for (const {name,scores} of styles) assert.equal(ballotStyle(scores).name,name.split(', ')[0],scores.join());
  const {names,rows,reading} = examples.styles;
  assert.ok(reading);
  assert.deepEqual(rows.map(row => ballotStyle(row).name),['Nuanced','Decent Backup','Not Much of a Backup','Anyone But…','Traditional','Ranked','Compressed Middle','Same Score for All']);
  // A blank counts as 0, a row of blanks isn't a ballot yet, and scores that fit no style say what is different.
  const named = (...scores) => ballotStyle(scores)?.name;
  assert.deepEqual([named(null,null),named(0,0),named(5,5,0,0),named(5,null,3),named(1,0,0),named(3,0,0),named(4,3,0),named(5,3,1),named(5,3,0,2)],
    [undefined,'Same Score for All','Approval-style','Partial Ballot','Protest Vote','Traditional','Close to Nuanced','Close to Nuanced','Nuanced']);
  assert.match(ballotStyle([4,3,0]).text,/no choice gets 5 stars/);
  assert.match(ballotStyle([5,3,1]).text,/every choice gets some stars/);
  // Every possible ballot gets a style, and each choice shows up once.
  for (let n = 0; n < 6**4; n++) {
    const scores = [0,1,2,3].map(i => Math.floor(n/6**i)%6), {best,between,least,equal} = ballotGroups(names.slice(0,4),scores);
    assert.ok(ballotStyle(scores).name);
    const listed = best ? [best,...between,least].flatMap(group => group.names) : equal[0].names;
    assert.deepEqual([...listed].sort(),names.slice(0,4).sort());
    if (best) assert.deepEqual([best.score,least.score],[Math.max(...scores),Math.min(...scores)]);
  }
}
// Chocolate against the rest. Two more fans change the winner. If the other four score only their favorites, their votes split again.
{
  const {rows,add} = examples.rest, votes = extras => { const {winner,scores,preferences} = checkPractice('rest',[...rows,...extras]).result; return [winner,...scores.slice(0,2),...preferences]; };
  assert.deepEqual([votes([]),votes([add]),votes([add,add])],[['Vanilla',16,20,4,3,0],['Chocolate',21,20,4,4,0],['Chocolate',26,20,5,4,0]]);
  assert.ok(rows.slice(3).every(row => row[1] > row[0]));
  const only = checkPractice('rest',rows.map((row,i) => i < 3 ? row : row.map(n => n === 5 ? 5 : 0))).result;
  assert.deepEqual([only.winner,only.preferences],['Chocolate',[3,1,3]]);
}
const extra = examples.surprise.add;
assert.deepEqual(demo('surprise',[extra]).preferences,[3,3,0]);
assert.equal(demo('surprise',[extra,extra]).winner,'Chocolate');
assert.deepEqual(demo('lunch').scores,demo('dessert').scores);
assert.deepEqual(demo('lunch').scores.map(stars),['10 stars','11 stars','0 stars']);
assert.deepEqual([1,6,7,500].map(stars),['1 star','6 stars','7 stars','500 stars']);
assert.equal(demo('breakfast').finalists,null);
assert.deepEqual(demo('gelato').preferences,[2,2,0]);
assert.throws(()=>demo('blank',[[6,0,0]]),/SCORE_RANGE/);

// Chart percentages use only expressed preferences. Equal scores still
// contribute to the total ballot count and to both candidates' star totals.
for (const [key, expected] of Object.entries({
  one:[1,0,1], first:[5,0,3], snacks:[4,0,3], surprise:[5,0,3], lunch:[3,0,2], dessert:[1,2,1],
  fruit:[3,0,2], breakfast:null, gelato:[4,0,3], sorbet:[5,0,3], quiz:[5,1,3], empty:[2,0,2], blank:null
})) {
  const report = demo(key);
  const stats = runoffStats(report);
  assert.deepEqual(stats && [stats.expressed,stats.equal,stats.majority],expected,key);
  const text = liveText(lesson(key).title,report,lesson(key).rows);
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
  ['Pie',1,'33.3%','100.0%'],['Cake',0,'0.0%','0.0%'],['Equal Support',2,'66.7%','—']
]);
const equalRows = [[5,5,0]];
const equalRunoff = demo('blank',equalRows);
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
const fullReport = demo('blank',full);
assert.equal(runoffStats(fullReport).majority,51);
assert.match(liveText('Full',fullReport,full),/Chocolate\s+—\s+500\s+—\s+1st/);

// Read each count through the full tabulation, then check its plain text.
function advanced(key, extra = []) {
  const {title,rows} = lesson(key);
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
assert.match(advanced('blank',[[5,1,1]]).text,/Tie for a finalist place at 1 star\./);
assert.match(ice.text,/Chocolate\s+2\s+2\s+0\s+0\s+0\s+1\s+18\s+3\.60/);
assert.match(advanced('surprise',[extra]).text,/Unresolved runoff tie/);
assert.match(advanced('surprise',[extra,extra]).text,/Chocolate wins by 1 vote/);
assert.doesNotMatch(advanced('fruit').text,/Runoff reversal/);
assert.match(advanced('breakfast').text,/Unresolved finalist tie/);
assert.equal(advanced('breakfast').table('Preference'),undefined);
assert.match(advanced('gelato').text,/Unresolved runoff tie/);
assert.match(advanced('blank').text,/NO_BALLOTS/);
assert.equal(advanced('blank').table('Row ↓'),undefined);
assert.equal(advanced('blank',[[0,0,0]]).table('Method')[4][1],'No votes');
assert.equal(advanced('dessert').table('Method')[4][1],'Unknown');
assert.deepEqual(advanced('dessert').table('Preference').slice(1), [
  ['Pie',1,'33.3%','100.0%'], ['Cake',0,'0.0%','0.0%'], ['Equal Support',2,'66.7%','—']
]);
const neither = advanced('blank',[[5,5,0]]);
assert.deepEqual(neither.table('Preference')[1],['Chocolate',0,'0.0%','Unavailable']);
assert.doesNotMatch(neither.text,/Majority of expressed preferences =/);
const cycle = advanced('blank',[[5,4,0],[0,5,4],[4,0,5]]);
assert.match(cycle.text,/Condorcet winner .*None/);
assert.match(cycle.text,/Condorcet loser .*None/);

// The teaching guide follows the menu. Its links must point to the same cases.
const lab = readFileSync(new URL('../play-classic.html',import.meta.url),'utf8');
// The editor and live count are on the page together, outside any dialog.
const main = lab.slice(lab.indexOf('<div id="lab"'),lab.indexOf('<footer '));
assert.doesNotMatch(main,/<dialog/);
assert.match(main,/id="editor"/);
assert.match(main,/id="add-random"[^>]*>[\s\S]*?Add random ballot/);
// Above the list, so it stays put while the list grows.
assert.ok(main.indexOf('id="add-random"') < main.indexOf('id="rows"'));
const intro = lab.slice(lab.indexOf('<div class="line intro">'),lab.indexOf('<p id="loading"'));
// Navigation stays outside the starting-ballot references that disappear after an edit.
const header = lab.slice(lab.indexOf('<header>'),lab.indexOf('</header>'));
const help = lab.slice(lab.indexOf('<dialog id="instructions"'),lab.indexOf('</dialog>'));
const [basics,more] = help.split('<details id="more-help">');
assert.doesNotMatch(basics, /#compare-/);
assert.match(more, /href="#compare-icecream"[\s\S]*href="#compare-nine"/);
assert.equal(basics.match(/<li>/g).length,3);
assert.match(basics,/What if there’s a tie/);
assert.match(more,/<summary>More<\/summary>[\s\S]*Voting method[\s\S]*Text report[\s\S]*BetterVoting results[\s\S]*Larry Hastings/);
assert.match(header,/<span id="lab-star" aria-current="page"><span>Single Winner <\/span>STAR<\/span>/);
const roomLink = 'href="https://star-voting-room.mobileoleander3.chatgpt.site/" target="_blank" rel="noopener noreferrer"';
assert.ok(header.includes(roomLink));
assert.ok(lab.slice(lab.indexOf('<footer'),lab.indexOf('</footer>')).includes(roomLink));
assert.ok(more.includes(roomLink) && more.includes('voting_lab/room.html'));
assert.ok(header.includes('href="https://bettervoting.com/"') && !header.includes('Create on '));
const labs = [...header.matchAll(/<a id="lab-(\w+)" href="([^"]+)"([^>]*)>/g)];
assert.deepEqual(labs.map(m=>m[1]), ['bloc','approval','robin']);
assert.deepEqual(labs.map(m=>new URL(m[2]).pathname),[
  '/star-voting-library/02_STAR_Bloc/02_Examples/voting_lab/play.html',
  '/star-voting-library/04_Approval/02_Examples/voting_lab/play.html',
  '/star-voting-library/05_Ranked_Robin/02_Examples/voting_lab/play.html'
]);
for (const [,,href,attrs] of labs) {
  assert.equal(new URL(href).origin,'https://masiarek.github.io');
  assert.ok(new URL(href).searchParams.get('v'));
  assert.match(attrs,/target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(attrs,/aria-current/);
}
assert.ok(lab.includes('id="other-lab" href="'+labs[0][2]+'" target="_blank"'));
assert.match(lab,/<footer [\s\S]*?href="https:\/\/www\.equalvote\.org\/donate"[^>]*>Donate to Equal Vote ↗<\/a>/);
assert.deepEqual([...intro.matchAll(/<option value="(\w+)"/g)].map(m=>m[1]),['star',...labs.map(m=>m[1]),'range','plurality']);
assert.doesNotMatch(header,/plurality|range|irv/i);
const rangeLab = new URL(intro.match(/<option value="range" data-url="([^"]+)"/)[1]);
assert.equal(rangeLab.origin+rangeLab.pathname,
  'https://masiarek.github.io/star-voting-library/06_Other/Range/voting_lab/play.html');
assert.equal(rangeLab.search,new URL(labs[0][2]).search);
const comparisonLab = new URL(intro.match(/<option value="plurality" data-url="([^"]+)"/)[1]);
assert.equal(comparisonLab.origin+comparisonLab.pathname,
  'https://masiarek.github.io/star-voting-library/06_Other/Plurality/voting_lab/play.html');
assert.equal(comparisonLab.search,new URL(labs[0][2]).search);
assert.match(intro,/id="method"[\s\S]*?Single Winner STAR Voting[\s\S]*?Bloc STAR Voting[\s\S]*?Approval Voting/);
assert.match(intro,/id="scenario"[\s\S]*?id="previous"[\s\S]*?id="next"/);
for (const id of ['previous','next','show-text','show-charts']) {
  assert.equal(lab.split('id="'+id+'"').length-1,1);
}
assert.match(main,/id="results"[\s\S]*?id="walk-title"[\s\S]*?id="show-text"[\s\S]*?id="show-charts"[\s\S]*?id="transcript"[\s\S]*?id="charts"/);
assert.match(main,/id="sums"><summary>Show how the stars add up/);
const reportLinks = lab.match(/<nav class="reports"[^>]*>([\s\S]*?)<\/nav>/)[1];
assert.deepEqual([...reportLinks.matchAll(/<(?:button|a) id="([^"]+)"/g)].map(m => m[1]), ['bettervoting','hastings','compare-methods']);
assert.match(reportLinks, /<details id="references" hidden>\s*<summary>Original example<\/summary>[\s\S]*id="bettervoting"[\s\S]*id="hastings"[\s\S]*<\/details>\s*<a id="compare-methods"/);
assert.doesNotMatch(lab.slice(0,lab.indexOf(reportLinks)),/id="compare-methods"/);
// An edit can leave the winner unchanged but invalidate both reference links.
const snacks = examples.snacks;
// The file reader and the actual counter must agree before loading an example.
const snackFile = parsePractice(`voting_method: Single Winner STAR Voting
num_winners: 1
ballots: |-
  Popcorn,Pretzels,Chips
  5,4,1
  4,3,0
  3,2,2
  2,1,0
`, 'snacks.yaml', 'lab');
assert.deepEqual(snackFile.choices,snacks.names);
assert.deepEqual(snackFile.rows,snacks.rows);
assert.equal(count(snackFile.choices,snackFile.rows,{rule:'STOP'}).winner,'Popcorn');
assert.throws(()=>parsePractice('A,B\n5,\n','bad.csv','lab'),/empty cell/);
const equalExample = 'voting_method: STAR\nnum_winners: 1\nballots: |-\n  Ann,Bob\n  5,5\n  5,5\n  5,5\n';
assert.throws(()=>parsePractice(equalExample+'  ~,~\n','skip.yaml','lab'),/explicit scores/);
// An issue URL and a saved answer can document a lesson but cannot settle a tie.
const lessonNotes = 'bv_github_issue: https://example.invalid/\nexpected_winners: [Ann]\n';
const equalFile = parsePractice(lessonNotes+equalExample,'equal.yaml','lab');
assert.deepEqual(equalFile,parsePractice(equalExample,'equal.yaml','lab'));
const stopped = count(equalFile.choices,equalFile.rows,{rule:'STOP'});
assert.deepEqual(stopped.scores,[15,15]);
assert.deepEqual(stopped.preferences,[0,0,3]);
assert.equal(stopped.winner,null);
const withDraw = parsePractice(equalExample+'lot_numbers: [Bob, Ann]\n','draw.yaml','lab');
assert.equal(count(withDraw.choices,withDraw.rows,{rule:'STAR',lot_order:withDraw.draw}).winner,'Bob');

const practice = snacks.rows.map(row => [...row]);
assert.ok(matchesStartingBallots(snacks,practice));
practice[0][2] = 0;
assert.equal(matchesStartingBallots(snacks,practice),false);
practice[0][2] = 1;
assert.ok(matchesStartingBallots(snacks,practice));
assert.equal(matchesStartingBallots(snacks,practice.slice(1)),false);
assert.equal(matchesStartingBallots(snacks,[...practice,[0,0,0]]),false);
assert.ok(matchesStartingBallots(lesson('blank'),[]));
assert.equal(matchesStartingBallots(lesson('blank'),[[0,0,0]]),false);
// Use controlled draws so the checks cover all scores without relying on luck.
const draws = [0, 0.2, 0.4, 0.5, 0.8, 0.999999];
assert.deepEqual(randomBallot(snacks.names,() => draws.shift()),[0,1,2]);
assert.deepEqual(randomBallot(snacks.names,() => draws.shift()),[3,4,5]);
assert.deepEqual(randomBallot(examples.sorbet.names,() => 0),[0,0,0,0]);
// The suggested ballot scores every choice differently and leaves a winner without a tiebreak.
const favorites = new Set();
for (const [key,{names,rows,lotOrder}] of Object.entries(examples)) {
  // Seven choices can't all get a different score.
  if (names.length > 6) continue;
  const ballots = structuredClone(rows);
  for (let seen = rows.length; seen < rows.length+12; seen++) {
    const policy = {rule:'STAR',lot_order:lotOrder};
    const isClear = scores => {
      const {winner,scoring_tiebreak,runoff_tiebreak} = count(names,[...ballots,scores],policy);
      return winner && !scoring_tiebreak && !runoff_tiebreak;
    };
    const scores = suggestedBallot(names,seen,isClear);
    assert.equal(new Set(scores).size,names.length,key);
    assert.ok(isClear(scores),key+' ballot '+(seen+1));
    ballots.push(scores);
    favorites.add(key+scores.indexOf(Math.max(...scores)));
  }
  // Within twelve ballots, every choice is somebody's favorite.
  assert.ok(names.every((_,i) => favorites.has(key+i)),key);
}
// One voter's 5–2–0 needs a second ballot that agrees about the finalists.
assert.deepEqual(suggestedBallot(examples.one.names,1,scores => scores[0] > scores[1]),[3,0,5]);
// With nothing clear to find, the scores still differ.
assert.deepEqual(suggestedBallot(examples.one.names,0,() => false),[5,3,0]);
// Add random ballot never needs a tiebreak, and some of its ballots show Equal Support.
// A fixed sequence of draws keeps this check the same on every run.
let state = 1;
const fixedDraw = () => (state = state*48271%2147483647)/2147483647;
let equalSupport = 0, randomBallots = 0;
for (const [key,{names,rows,lotOrder}] of Object.entries(examples)) {
  for (let run = 0; run < 5; run++) {
    const ballots = structuredClone(rows);
    for (let seen = rows.length; seen < rows.length+6; seen++) {
      const next = scores => count(names,[...ballots,scores],{rule:'STAR',lot_order:lotOrder});
      const isClear = scores => {
        const {winner,scoring_tiebreak,runoff_tiebreak} = next(scores);
        return winner && !scoring_tiebreak && !runoff_tiebreak;
      };
      const scores = randomClearBallot(names,seen,isClear,fixedDraw);
      assert.ok(isClear(scores),key+' random ballot '+(seen+1));
      const [a,b] = next(scores).finalists.map(name => names.indexOf(name));
      if (scores[a] === scores[b]) equalSupport++;
      randomBallots++;
      ballots.push(scores);
    }
  }
}
assert.ok(equalSupport > randomBallots/8 && equalSupport < randomBallots/2,equalSupport+' of '+randomBallots);
console.log('Equal Support on '+equalSupport+' of '+randomBallots+' random ballots, no ties');
// With no clear ballot to find, the button still adds one.
assert.equal(randomClearBallot(examples.one.names,0,() => false,fixedDraw).length,3);
const zero = randomBallot(examples.empty.names,() => 0);
assert.equal(demo('blank',[zero]).counted,1);
const sample = [0, 0.9, 0.1];
const added = demo('snacks',[randomBallot(snacks.names,() => sample.shift())]);
assert.deepEqual(added.scores,[14,15,3]);
assert.deepEqual(added.preferences,[1,4,0]);
assert.equal(added.winner,'Popcorn');
const sequence = [...lab.matchAll(/href="play\.html\?scenario=(\w+)"/g)].map(match => match[1]);
assert.deepEqual(sequence,Object.keys(examples));
assert.deepEqual(sequence.slice(0,3),['one','styles','first']);
// The Lab's menu follows the same order. Five examples open only from links.
assert.deepEqual([...Object.values(menu).flat().filter(key => key !== 'blank'),'breakfast','gelato','snacks','sorbet','pets'],sequence);
assert.deepEqual(Object.keys(menu),['Basics','Go further','Ties']);
assert.ok(Object.values(examples).every(item => item.objective.trim()));
// The only links to BetterVoting lead to closed, matching examples.
assert.equal(closedResults('qfd68v'),'https://bettervoting.com/qfd68v/results');
for (const id of ['d96kcr','ykjjhy','dxg8pb','82gg36',undefined]) assert.equal(closedResults(id),null);
const readme = readFileSync(new URL('../README.md',import.meta.url),'utf8');
const [threeMethods,...publicResults] = readme.matchAll(/\[([^\]]+)\]\(https:\/\/bettervoting\.com\/([a-z0-9]+)\/results\)/g);
assert.deepEqual(threeMethods.slice(1),['BetterVoting BV2307','qfd68v']);
assert.equal(icecream.source,'bv2307_'+threeMethods[2]);
assert.deepEqual(publicResults.map(([,name,id]) => [name,id]),
  Object.values(examples).filter(item => closedResults(item.betterVotingId) && item !== examples.one).map(item => [item.title.split(' · ')[0],item.betterVotingId]));
assert.equal(new Set(publicResults.map(match => match[2])).size,sequence.length-3);
assert.match(main,/id="compare-plurality" target="_blank" rel="noopener noreferrer"/);
const pairs = {
  chocolate: ['method_comparisons/split_voting/_main/_main_pages/08b_smallest_spoiler_star',[2,2,3],[20,18,15],[4,2,1]],
  rest: ['01_STAR/02_Examples/voting_lab/cases/cases_pages/bv2391_r4pryf_lab_chocolate_rest_star',[3,1,1,1,1],[16,20,14,13,10],[4,3,0]],
  pets: ['method_comparisons/pet_poll_four_methods/cases/cases_pages/bv2132_ykjjhy_pet_star',[9,6,7],[45,78,62],[15,7,0]]
};
// The ice cream ties. Each starts with the step in its title, and the Lab picks the same winner as the Library's page.
const iceCreamTies = {
  place1: ['bv2383','one_on_one_second_place','HEAD_TO_HEAD',undefined,'Vanilla',[2,1,0],'Chocolate'],
  place2: ['bv2384','five_star_second_place','FIVE_STAR_RATINGS',undefined,'Chocolate',[1,0,1],'Chocolate'],
  place3: ['bv2385','draw_second_place','LOT_ORDER',undefined,'Chocolate',[2,0,0],'Chocolate'],
  runoff1: ['bv2386','total_stars_winner',undefined,'TOTAL_STARS','Chocolate',[1,1,0],'Vanilla'],
  runoff2: ['bv2387','five_star_winner',undefined,'FIVE_STAR_RATINGS','Chocolate',[1,1,0],'Chocolate'],
  runoff3: ['bv2388','draw_winner',undefined,'LOT_ORDER','Vanilla',[1,1,0],'Chocolate'],
  three1: ['bv2382','three_way_tie_rules','HEAD_TO_HEAD',undefined,'Vanilla',[2,1,0],'Vanilla'],
  three2: ['bv2389','three_winners','HEAD_TO_HEAD',undefined,'Vanilla',[2,1,1],'Chocolate'],
  worst: ['bv2390','every_step_ties','LOT_ORDER','LOT_ORDER','Chocolate',[1,1,1],'Mint']
};
assert.deepEqual(menu.Ties,['fruit',...Object.keys(iceCreamTies)]);
for (const [key,[test,name,second,last,winner,votes,later]] of Object.entries(iceCreamTies)) {
  const {rows,add,names,libraryPath,betterVotingId} = examples[key], {result} = checkPractice(key);
  assert.equal(libraryPath,'01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/'+[test,betterVotingId,...name === 'three_way_tie_rules' ? [] : ['ice_cream'],name].join('_'));
  assert.match(examples[key].tieLesson,/^[a-z]+(-[a-z]+)+$/,key);
  assert.deepEqual(names,['Chocolate','Vanilla','Mint']);
  assert.deepEqual([result.scoring_tiebreak ?? undefined,result.runoff_tiebreak ?? undefined,result.winner,[...result.preferences].slice(0,2).sort((a,b) => b-a).concat(result.preferences[2])],[second,last,winner,votes],key);
  assert.equal(checkPractice(key,[...rows,add]).result.winner,later,key);
}
assert.equal(new Set(Object.values(examples).map(item => item.tieLesson).filter(Boolean)).size,Object.keys(iceCreamTies).length);
// In every three-way tie, one more star for a flavor is enough to elect it.
for (const key of ['three1','three2','worst']) for (const i of [0,1,2]) {
  const star = [0,0,0];
  star[i] = 1;
  assert.equal(checkPractice(key,[...examples[key].rows,star]).result.winner,examples[key].names[i],key);
}
for (const [key,{rows,libraryCase,betterVotingId,libraryPath,plurality}] of Object.entries(examples)) {
  if (Object.hasOwn(iceCreamTies,key)) continue;
  assert.equal(Boolean(plurality),Object.hasOwn(pairs,key));
  if (plurality) {
    const [path,first,scores,preferences] = pairs[key];
    assert.equal(libraryPath,path);
    const report = advanced(key);
    assert.deepEqual(report.table('Candidate').slice(1).map(row=>row[3]),first);
    const most = examples[key].names[first.indexOf(Math.max(...first))];
    assert.deepEqual(report.table('Method').at(-1).slice(0,2),['Plurality',most+' · Different winner']);
    assert.deepEqual(demo(key).scores,scores);
    assert.deepEqual(demo(key).preferences,preferences);
  } else if (key === 'second') {
    // Few first choices, the most stars. Plurality and RCV-IRV pick someone else.
    assert.equal(libraryPath,'method_comparisons/center_squeeze/cases/cases_pages/bv2337_'+betterVotingId+'_center_squeeze_ice_cream');
    const {scores,finalists,preferences} = demo(key);
    assert.deepEqual([scores,finalists,preferences],[[26,31,17],['Vanilla','Chocolate'],[5,4,0]]);
    assert.deepEqual(advanced(key).table('Candidate').slice(1).map(row=>row[3]),[4,2,3]);
    const more = checkPractice(key,[...rows,examples[key].add]).result;
    assert.deepEqual([more.winner,more.scores,more.preferences],['Vanilla',[31,34,17],[5,5,0]]);
  } else if (key === 'party') {
    // Similar choices split the first choices. Three ways to count give three winners.
    assert.equal(libraryCase,'bv2379_'+betterVotingId+'_lab_ice_cream_party');
    const {scores,finalists,preferences,winner} = demo(key);
    assert.deepEqual([scores,finalists,preferences,winner],[[13,20,14,12,31,18,9],['Chocolate Chip','Dark Chocolate'],[6,2,0],'Chocolate Chip']);
    const first = ballots => names.map((_,i) => ballots.filter(row => row[i] === Math.max(...row)).length);
    const {names,add} = examples[key];
    assert.deepEqual([first(rows),first([...rows,add])],[[1,2,1,1,0,3,0],[1,2,2,1,0,3,0]]);
    assert.ok([...rows,add].every(row => row[4] === [...row].sort((a,b) => b-a)[1] && row.filter(n => n === row[4]).length === 1));
    assert.deepEqual(irvPick(demo(key),rows),{name:'Dark Chocolate',best:'Chocolate Chip',words:'Voters prefer Chocolate Chip to Dark Chocolate 6 to 2, and Chocolate Chip beats every other choice one on one too.'});
    assert.equal(irvPick(demo(key,[add]),[...rows,add]).name,'Dark Chocolate');
    assert.match(liveText(key,demo(key),rows),/Plurality · Vanilla has the most first choices\.\nRCV-IRV \(instant runoff\) · Dark Chocolate wins/);
  } else if (key === 'love') {
    // The other way around. RCV-IRV picks the choice that beats every other one on one, and STAR misses it.
    assert.equal(libraryCase,'bv2380_'+betterVotingId+'_lab_love_or_hate');
    const {scores,finalists,preferences,winner} = demo(key);
    assert.deepEqual([scores,finalists,preferences,winner],[[25,40,29],['Vanilla','Mint'],[9,0,0],'Vanilla']);
    assert.deepEqual(irvPick(demo(key),rows),{name:'Chocolate',best:'Chocolate',words:'Voters prefer Chocolate to Vanilla 5 to 4, and Chocolate beats every other choice one on one too.'});
    const added = [...rows,examples[key].add], more = checkPractice(key,added).result;
    assert.deepEqual([more.scores,more.finalists,more.preferences,irvPick(more,added)],[[30,40,29],['Vanilla','Chocolate'],[4,6,0],null]);
    // Later-no-harm. Two fans who drop their stars for Mint get Chocolate into the runoff, and it wins.
    const dropped = rows.map((row,i) => i === 0 || i === 2 ? [5,4,0] : row), later = checkPractice(key,dropped).result;
    assert.deepEqual([later.scores,later.preferences,later.winner],[[25,40,23],[4,5,0],'Chocolate']);
  } else if (key === 'six') {
    // Four favorites miss the runoff. Three of those ballots vote for Vanilla and one shows equal support.
    assert.equal(libraryCase,'bv2378_'+betterVotingId+'_lab_six_flavors');
    const {scores,finalists,preferences,winner} = demo(key);
    assert.deepEqual([scores,finalists,preferences,winner],[[19,24,11,14,12,10],['Vanilla','Chocolate'],[4,2,1],'Vanilla']);
    const out = rows.filter(row => row.indexOf(Math.max(...row)) > 1);
    assert.deepEqual([out.length,out.filter(row => row[1] > row[0]).length,out.filter(row => row[1] === row[0]).length],[4,3,1]);
    assert.match(liveText(key,demo(key),rows),/Mint +— +11 +— +5th[\s\S]*Peach +— +10 +— +6th/);
    // A ballot with stars for Mint alone gives neither finalist a vote.
    const {scores:totals,preferences:after} = checkPractice(key,[...rows,examples[key].add]).result;
    assert.deepEqual([totals,after],[[19,24,16,14,12,10],[4,2,2]]);
  } else if (key !== 'empty') assert.ok(libraryCase.includes('_'+betterVotingId+'_lab_'));
  else assert.deepEqual([libraryCase,betterVotingId,rows.length],['bakery_worked_example',undefined,2]);
}
// Start here grows into Five friends, with a clear leader and no tiebreak on the way.
const {one:start,first} = examples;
assert.deepEqual(publishedBallots(start).rows,first.rows);
assert.deepEqual(publishedBallots(first).rows,first.rows);
for (const key of ['names','lotOrder','betterVotingId','libraryCase']) assert.deepEqual(start[key],first[key]);
assert.equal(start.next,'styles');
const joined = structuredClone(start.rows), runoffs = [];
for (;;) {
  const {result} = checkPractice('one',joined);
  assert.equal(result.tiebreaks,undefined);
  assert.equal(result.winner,'Chocolate');
  runoffs.push(result.preferences.slice(0,2).join('–'));
  const {scores} = storyTurn('one',joined);
  if (!scores) break;
  joined.push(scores);
}
assert.deepEqual(joined,first.rows);
assert.deepEqual(runoffs,['1–0','2–0','2–1','3–1','3–2']);
assert.equal(storyTurn('one',joined).next,'styles');
// A guest who takes Abby's place decides between Chocolate and Vanilla.
const guests = {decided:0, equal:0, mint:0}, equalWithMint = [];
for (let n = 0; n < 216; n++) {
  const guest = [Math.floor(n/36),Math.floor(n/6)%6,n%6];
  const {result} = checkPractice('one',[guest,...start.arrivals]);
  if (result.finalists.includes('Mint')) {
    guests.mint++;
    assert.deepEqual(result.finalists,['Vanilla','Mint']);
    assert.equal(result.winner,'Vanilla');
    if (guest[0] === guest[1]) equalWithMint.push([guest.join('/'),result.preferences.slice(0,2).join('–')]);
  }
  else if (guest[0] === guest[1]) { guests.equal++; assert.equal(result.winner,'Vanilla'); }
  else { guests.decided++; assert.equal(result.winner,guest[0] > guest[1] ? 'Chocolate' : 'Vanilla'); }
}
assert.deepEqual(guests,{decided:165,equal:33,mint:18});
// The same score for Chocolate and Vanilla does not always mean a 2–2 tie. Here Mint is a finalist and loses 3–2.
assert.deepEqual(equalWithMint,[['0/0/4','3–2'],['0/0/5','3–2'],['1/1/5','3–2']]);

// Guess the winner. Every ballot changes the winner, no count needs a tiebreak, and Vanilla is always a finalist.
{
  const {names,rows,libraryCase} = examples.guess, ballots = [...rows], story = [];
  for (;;) {
    const {winner,scores,finalists,preferences,scoring_tiebreak,runoff_tiebreak} = checkPractice('guess',ballots).result;
    assert.ok(!scoring_tiebreak && !runoff_tiebreak && finalists.includes('Vanilla') && new Set(scores).size === 3);
    story.push([winner,Math.max(...preferences.slice(0,2)),Math.min(...preferences.slice(0,2)),...scores]);
    const friend = storyTurn('guess',ballots).scores;
    if (!friend) break;
    ballots.push(friend);
  }
  assert.deepEqual(story,[['Chocolate',1,0,5,4,1],['Vanilla',1,0,5,9,6],['Chocolate',2,1,10,11,9],['Mint',2,1,12,15,14],['Chocolate',3,2,17,18,14],['Mint',3,2,18,21,19]]);
  assert.equal(checkPractice('guess',[...ballots,[4,5,0]]).result.winner,'Vanilla');
  assert.deepEqual([names.length,libraryCase],[3,'bv2381_y2qtch_lab_guess_the_winner']);
}

// The training path opens four of these lessons in teaching order, all as charts.
const path = lab.slice(lab.indexOf('id="training"'),lab.indexOf('</section>',lab.indexOf('id="training"')));
assert.deepEqual([...path.matchAll(/href="play\.html\?scenario=(\w+)&amp;report=steps"/g)].map(match => match[1]),['one','first','chocolate','quiz']);

// The Lab's first lesson and the training videos quote these numbers.
assert.deepEqual(demo('first').scores,[17,15,8]);
assert.deepEqual(demo('first').finalists,['Chocolate','Vanilla']);
assert.deepEqual(demo('first').preferences,[3,2,0]);
const withoutDan = checkPractice('first',examples.first.rows.filter((_,i)=>i!==3)).result;
assert.deepEqual(withoutDan.scores,[13,14,3]);
assert.deepEqual(withoutDan.preferences,[2,2,0]);
assert.deepEqual(demo('quiz').scores,[22,9,14,20]);
assert.deepEqual(demo('quiz').finalists,['Chocolate','Strawberry']);
assert.deepEqual(demo('quiz').preferences,[2,3,1]);
const oneMore = checkPractice('quiz',[...examples.quiz.rows,examples.quiz.add]).result;
assert.deepEqual([oneMore.winner,...oneMore.scores,...oneMore.preferences],['Chocolate',27,9,14,20,3,3,1]);
const sameForBoth = demo('first',[examples.first.add]);
assert.deepEqual(sameForBoth.scores,[22,20,8]);
assert.deepEqual(sameForBoth.preferences,[3,2,1]);

// Every bar must add up to the count beside it, one piece per ballot.
const {chartLines,followBallot,voterNames} = await import('./charts.mjs');
assert.equal(new Set(voterNames).size,26);
assert.ok(voterNames.every((name,i)=>name[0] === String.fromCharCode(65+i)));
const people = rows => rows.map((_,i)=>({id:i,name:voterNames[i] ?? ''}));
for (const key of Object.keys(examples)) {
  const {rows,names} = examples[key];
  const report = demo(key);
  const {starLines,voteLines} = chartLines(report,rows,people(rows),rows.length+1);
  assert.deepEqual(starLines.map(l=>l.name).sort(),[...names].sort());
  for (const {name,parts,caption,size} of starLines) {
    const total = report.scores[names.indexOf(name)];
    assert.equal(parts.length,rows.length);
    assert.equal(Math.round(parts.reduce((sum,p)=>sum+p.size,0)*5*(rows.length+1)),total);
    if (rows.length <= 12) assert.equal(parts.reduce((sum,p)=>sum+Number(p.text),0),total);
    assert.equal(caption,stars(total));
    assert.ok(parts.reduce((sum,p)=>sum+p.size,0) <= size+1e-9);
  }
  assert.equal(starLines.filter(l=>!l.out).length,report.finalists ? 2 : names.length);
  assert.deepEqual(voteLines.map(l=>l.parts.length),(report.preferences ?? []).filter((n,i)=>i<2 || n));
}
const crowd = Array.from({length:60},(_,i)=>i%3 ? [5,1,0] : [2,2,0]);
const crowdLines = chartLines(demo('blank',crowd),crowd,people(crowd));
assert.ok(crowdLines.voteLines.every(l=>l.parts.length === 1));
assert.equal(crowdLines.voteLines[2].caption,'20 ballots');
assert.equal(followBallot(demo('first'),[4,1,5],'Dan'),
  'Dan gave Chocolate 4, Vanilla 1 and Mint 5. In the runoff, Chocolate has more stars than Vanilla here, so Chocolate gets this vote.');
assert.match(followBallot(sameForBoth,[5,5,0],'Finn'),/shows equal support\. Neither finalist gets a runoff vote/);
assert.match(followBallot(demo('blank',[[1,0,0],[0,1,0],[0,0,1]]),[1,0,0],'Abby'),/no runoff yet/);

assert.deepEqual(demo('snacks').preferences,[4,0,0]);
assert.deepEqual(demo('fruit').preferences,[2,1,0]);
const sorbet = demo('sorbet',[examples.sorbet.add]);
assert.deepEqual(sorbet.finalists,['Berry','Peach']);
assert.deepEqual(sorbet.preferences,[3,3,0]);
const solved = demo('blank',[[5,3,0],[5,3,0],[0,5,0]]);
// The puzzle opens 2–0. Only a ballot with 5 for Vanilla and 0 for Chocolate solves it.
assert.deepEqual(demo('empty').preferences,[2,0,0]);
for (let n = 0; n < 216; n++) {
  const third = [Math.floor(n/36),Math.floor(n/6)%6,n%6];
  const {result} = checkPractice('empty',[...examples.empty.rows,third]);
  const [a,b] = result.scores;
  assert.equal(result.winner === 'Chocolate' && b > a, third[0] === 0 && third[1] === 5);
}
const nearly = demo('empty',[examples.empty.add]);
assert.deepEqual([nearly.winner,...nearly.scores],['Chocolate',12,11,0]);
const changed = demo('blank',[[5,5,0],[5,5,0],[0,1,0]]);
assert.deepEqual(solved.scores,[10,11,0]);
assert.deepEqual(changed.scores,solved.scores);
assert.deepEqual([solved.winner,solved.preferences],['Chocolate',[1,2,0]]);
assert.deepEqual([changed.winner,changed.preferences],['Vanilla',[1,0,2]]);

// Every Lab count including each tiebreak comes from the compiled Rust counter.
function checkPractice(key, ballots = examples[key].rows) {
  const {title,names,lotOrder} = examples[key];
  const raw = count(names,ballots,{rule:'STAR',lot_order:lotOrder});
  const snapshot = structuredClone(raw);
  const result = practiceCount(raw,ballots);
  assert.deepEqual(raw,snapshot);
  assert.equal(result.status,ballots.length ? 'DECIDED' : 'NO_BALLOTS');
  assert.equal(result.winner,raw.winner);
  assert.deepEqual(result.finalists,raw.finalists);
  const text = liveText(title,result,ballots,key === 'pets');
  const full = tabulatedText(tabulation(title,result,ballots));
  assert.ok(text.startsWith('[Single Winner STAR Voting]'));
  assert.match(text,/\[Scoring round\]/);
  if (ballots.length) assert.match(text,/\[Automatic runoff\][\s\S]*?\[Result\]/);
  for (const output of [text,full]) {
    assert.equal(output.split('Single Winner STAR Voting').length-1,1);
    assert.doesNotMatch(output,/\[STAR Voting:/);
    assert.doesNotMatch(output,/undefined|NaN|Infinity|wins by 0 votes/);
    if (ballots.length) assert.doesNotMatch(output,/No winner|No runoff|leaves the tie unresolved/);
    for (const line of Object.values(result.tiebreaks ?? {}).flat()) assert.ok(output.includes(line));
  }
  return {result,text,full};
}
for (const [key,{names,lotOrder}] of Object.entries(examples)) {
  assert.deepEqual([...lotOrder].sort(),[...names].sort(),key);
  checkPractice(key);
}
// Keep the Library's "How many stars should I give?" example in sync with this Lab.
for (const [rating,stars,preferences] of [[4,10,[4,0,0]],[1,7,[4,0,0]],[5,11,[3,0,1]]]) {
  const rows = structuredClone(examples.snacks.rows);
  rows[0][1] = rating;
  const {result} = checkPractice('snacks',rows);
  assert.deepEqual(result.scores,[14,stars,3]);
  assert.deepEqual(result.preferences,preferences);
  assert.equal(result.winner,'Popcorn');
}
const extraVanilla = checkPractice('chocolate',[...examples.chocolate.rows,examples.chocolate.add]);
assert.equal(extraVanilla.result.winner,'Vanilla');
assert.deepEqual(extraVanilla.result.preferences,[4,4,0]);
assert.deepEqual(demo('pets',[examples.pets.add]).preferences,[15,7,1]);
const replay = checkPractice('snacks',tieExamples.snacks.rows);
assert.deepEqual(replay.result.scores,[54,37,37]);
assert.deepEqual(replay.result.finalists,['Popcorn','Chips']);
assert.deepEqual(replay.result.preferences,[11,5,0]);
assert.equal(replay.result.winner,'Popcorn');
assert.equal(replay.result.scoring_tiebreak,'FIVE_STAR_RATINGS');
assert.match(replay.text,/Pretzels 6, Chips 6, equal 4/);
assert.match(replay.text,/Five-star ratings · Pretzels 1, Chips 3/);
assert.doesNotMatch(replay.text,/lot order/);
assert.match(replay.full,/Row ↓\s+\*Popcorn\s+Pretzels\s+\*Chips/);
assert.match(replay.full,/Popcorn wins by 6 votes/);
const perfect = checkPractice('lunch',tieExamples.lunch.rows);
assert.deepEqual(perfect.result.scores,[9,9,3]);
assert.deepEqual(perfect.result.preferences,[1,1,0]);
assert.equal(perfect.result.winner,'Pizza');
assert.match(perfect.text,/Five-star ratings · Pizza 1, Tacos 1.*\nStill tied\. The order drawn in advance decides\.\nPizza comes before Tacos\./);
assert.doesNotMatch(perfect.text,/Scoring tiebreak/);
const lower = checkPractice('lunch',[[5,4,0],[3,5,3]]);
assert.deepEqual(lower.result.preferences,[1,1,0]);
assert.equal(lower.result.winner,'Tacos');
assert.equal(lower.result.decidedBy,'total stars');
assert.doesNotMatch(lower.text,/lot order/);
const breakfast = checkPractice('breakfast');
assert.deepEqual(breakfast.result.finalists,['Waffles','Toast']);
assert.deepEqual(breakfast.result.preferences,[3,0,0]);
assert.match(breakfast.text,/Five-star ratings · Toast 0, Eggs 0.*\nStill tied\. The order drawn in advance decides\.\nToast comes before Eggs\./);
const gelato = checkPractice('gelato');
assert.deepEqual(gelato.result.preferences,[2,2,0]);
assert.equal(gelato.result.winner,'Coffee');
assert.match(gelato.full,/Runoff tied 2–2.*\nTotal stars · Coffee 15, Pistachio 12/);
assert.equal(checkPractice('surprise',[...examples.surprise.rows,extra]).result.winner,'Chocolate');
assert.equal(checkPractice('sorbet',[...examples.sorbet.rows,examples.sorbet.add]).result.winner,'Berry');
assert.equal(checkPractice('fruit').result.tiebreaks,undefined);
assert.equal(checkPractice('empty',[]).result.winner,null);
const five = checkPractice('empty',[[5,1,0],[0,4,0]]);
assert.deepEqual(explainRunoff(checkPractice('snacks').result,examples.snacks.rows),[]);
assert.match(explainRunoff(gelato.result,examples.gelato.rows).join(' '),/2–2.*Coffee received 15 stars and Pistachio received 12 stars.*Coffee wins/);
assert.match(explainRunoff(perfect.result,tieExamples.lunch.rows).join(' '),/five-star counts tied.*Pizza comes first/);
assert.match(explainRunoff(five.result,[[5,1,0],[0,4,0]]).join(' '),/Chocolate received 1 and Vanilla received 0.*Chocolate wins/);
const draw = checkPractice('empty',tieExamples.empty.rows);
assert.deepEqual(draw.result.scores,[8,8,2]);
assert.deepEqual(draw.result.preferences,[1,1,0]);
assert.match(draw.text,/The order drawn in advance decides\.\nChocolate comes before Vanilla\.[\s\S]*Chocolate wins by lot/);
assert.match(draw.text,/\n    Chocolate  1 of 2 \(50%\)\n      Vanilla  1 of 2 \(50%\)/);
assert.match(explainRunoff(draw.result,tieExamples.empty.rows).join(' '),/Mint → Chocolate → Vanilla.*Skip Mint \(2 stars\).*Chocolate comes first/);
const mintTie = [[0,0,5],[0,3,1]];
assert.match(explainRunoff(checkPractice('empty',mintTie).result,mintTie).join(' '),/1–1.*Mint received 6 stars and Vanilla received 3 stars.*Mint wins/);
assert.equal(five.result.winner,'Chocolate');
assert.equal(five.result.decidedBy,'five-star ratings');
assert.doesNotMatch(five.text,/lot order/);
const lot = checkPractice('empty',[[0,0,0]]);
assert.deepEqual(lot.result.finalists,['Mint','Chocolate']);
assert.equal(lot.result.winner,'Mint');
assert.equal(lot.result.decidedBy,'lot order');
assert.doesNotMatch(lot.text,/Majority needed|%/);
// Three tied for second, then a tied runoff, as in the Library's ice cream example.
const twice = checkPractice('sorbet',[[2,4,5,1],[5,1,0,4]]);
assert.deepEqual(twice.result.finalists,['Peach','Lime']);
assert.deepEqual(twice.result.preferences,[1,1,0]);
assert.equal(twice.result.winner,'Peach');
assert.equal(twice.result.decidedBy,'total stars');
// All four earn 11 stars. Coconut has two 5s but loses every matchup.
const multi = checkPractice('sorbet',[[0,0,0,5],[0,0,0,5],[5,4,2,1],[2,5,4,0],[4,2,5,0]]);
assert.match(multi.text,/Matchups lost · Peach 1, Berry 1, Lime 1, Coconut 3/);
assert.match(multi.text,/Eliminated · Coconut[.]\nCompare Peach, Berry, and Lime again[.]/);
assert.match(multi.text,/Matchups lost · Peach 1, Berry 1, Lime 1[.]\nFive-star ratings · Peach 1, Berry 1, Lime 1[.]/);
assert.deepEqual(multi.result.finalists,['Berry','Lime']);
assert.equal(multi.result.winner,'Berry');

// Q-03. The first pass leaves B and C tied. A second pass settles it.
const repeatedRows = [[5,0,2,0,2],[0,3,1,0,3],[4,2,2,4,1],[0,1,5,3,5],[3,4,2,5,1],[3,3,1,1,1]];
const repeated = practiceCount(count(['A','B','C','D','E'],repeatedRows,{rule:'STAR'}),repeatedRows);
assert.deepEqual(repeated.finalists,['A','B']);
assert.equal(repeated.winner,'B');
const steps = repeated.tiebreaks.scoring.join(' ');
assert.match(steps,/Matchups lost · B 1, C 1, D 2, E 2/);
assert.match(steps,/Compare B and C again[.] Head-to-head · B 3, C 2, equal 1/);
assert.doesNotMatch(steps,/Five-star|lot order/);
const drawnRows = [[0,1,2],[0,1,3],[1,2,0],[4,1,0]];
const drawn = practiceCount(count(['A','B','C'],drawnRows,{rule:'STAR'}),drawnRows);
assert.deepEqual(drawn.finalists,['B','C']);
assert.match(drawn.tiebreaks.scoring.join(' '),/Matchups lost · A 1, B 0, C 0[.] Eliminated · A/);

// The Lab compares the same voters. The Library's BV2151 and BV2150 differ
// only by two Andy-first ballots. BV2225 and BV2226 have identical rankings.
const {lessons, support, rankedRobin, instantRunoff, instantWinner, irvTrial, ranking} = await import('./compare.mjs');
const {nine,eleven,equal} = lessons;
assert.deepEqual(eleven.rows,[[5,3,1],[5,3,1],...nine.rows]);
assert.match(eleven.insight,/Carl last.*Carl the RCV-IRV winner.*Beth, their second choice, wins.*No-Show paradox/);
assert.deepEqual(equal.rows,[[5,5,1],...eleven.rows.slice(1)]);
const one = support(1), four = support(4);
assert.match(four.insight,/21–15.*center squeeze/);
const ordered = rows=>patterns(rows,{byFavorite:true});
assert.deepEqual(ordered(nine.rows),[[2,5,3,1],[3,1,5,3],[1,3,1,5],[3,1,3,5]]);
assert.deepEqual(ordered(eleven.rows),[[4,5,3,1],...ordered(nine.rows).slice(1)]);
assert.deepEqual(ordered(equal.rows)[0],[1,5,5,1]);
assert.deepEqual(ordered(four.rows),[[15,5,4,0],[6,1,5,0],[15,0,4,5]]);
assert.deepEqual(one.rows.map(row=>ranking(one.names,row)),four.rows.map(row=>ranking(four.names,row)));
assert.equal(ranking(equal.names,equal.rows[0]),'Andy = Beth › Carl');
for (const [item,totals,runoff,winners,votes] of [
  [nine,[19,31,31],[5,4,0],['Beth','Beth','Beth'],[[2,3,4],[0,5,4]]],
  [eleven,[29,37,33],[7,4,0],['Beth','Beth','Carl'],[[4,3,4],[4,0,7]]],
  [equal,[29,39,33],[7,4,0],['Beth','Beth',undefined],[]],
  [one,[81,60,75],[21,15,0],['Alex','Blair','Alex'],[[15,6,15],[21,0,15]]],
  [four,[81,150,75],[21,15,0],['Blair','Blair','Alex'],[[15,6,15],[21,0,15]]]
]) {
  const {names,rows} = item;
  const star = count(names,rows);
  const robin = rankedRobin(names,rows);
  const irv = instantRunoff(names,rows,item===one || item===four);
  assert.deepEqual(star.scores,totals);
  assert.deepEqual(star.preferences,runoff);
  assert.deepEqual([star.winner,robin.winner,irv.winner],winners);
  assert.deepEqual(irv.rounds.map(r=>r.votes),votes);
  assert.equal(robin.scores[1],2);
}
assert.deepEqual(rankedRobin(equal.names,equal.rows).matrix[1][0],[6,1,4]);
// The estimates come from the original scores, including when a voter tries
// either first choice only in the RCV-IRV card.
for (const [{names,rows},plurality,score,approval] of [
  [nine,'Carl 4 · Beth 3 · Andy 2','Beth = Carl 31 · Andy 19','Beth 8 · Carl 7 · Andy 3'],
  [eleven,'Andy = Carl 4 · Beth 3','Beth 37 · Carl 33 · Andy 29','Beth 10 · Carl 7 · Andy 5'],
  [equal,'Unknown · a voter has tied favorites','Beth 39 · Carl 33 · Andy 29','Beth 10 · Carl 7 · Andy 5'],
  [one,'Alex = Cole 15 · Blair 6','Alex 81 · Cole 75 · Blair 60','Alex = Cole 15 · Blair 6'],
  [four,'Alex = Cole 15 · Blair 6','Blair 150 · Alex 81 · Cole 75','Blair 36 · Alex = Cole 15']
]) {
  assert.deepEqual(otherCounts(count(names,rows),rows),{plurality,score,approval});
}
assert.equal(otherCounts(count(nine.names,[[0,0,0]]),[[0,0,0]]).plurality,'No votes');
assert.match(instantRunoff(equal.names,equal.rows).note,/Ballot 1/);
assert.equal(instantRunoff(equal.names,irvTrial('Andy')).winner,'Carl');
assert.equal(instantRunoff(equal.names,irvTrial('Beth')).winner,'Beth');
assert.deepEqual(equal.rows[0],[5,5,1]);
assert.match(instantRunoff(nine.names,[[0,0,0]]).note,/No ballot/);
assert.match(instantRunoff(nine.names,[[5,0,0],[0,5,0],[0,0,5]]).note,/^Tie for last place/);
const finalTie = instantRunoff(nine.names,[[5,0,0],[5,0,0],[0,5,0],[0,5,0],[0,0,5]]);
assert.deepEqual(finalTie.rounds.map(r=>[r.active,r.votes,r.count]),[
  [[0,1,2],[2,2,1],5], [[0,1],[2,2,0],4]
]);
assert.equal(finalTie.winner,undefined);
assert.match(finalTie.note,/^Final tie · Andy and Beth each have 2 votes/);
assert.doesNotMatch(finalTie.note,/last place/);
assert.equal(instantRunoff(nine.names,[[5,3,3],[0,5,1],[0,5,0]]).winner,'Beth');
assert.deepEqual(rankedRobin(nine.names,[[5,5,0]]).scores,[1.5,1.5,0]);
assert.equal(rankedRobin(nine.names,[[5,5,0]]).winner,null);
// Opposite scores preserve each gap and each head-to-head margin.
assert.deepEqual(oppositeBallots,[[5,2,1],[0,3,4]]);
const paired = [...examples.surprise.rows,...oppositeBallots];
const balance = checkPractice('surprise',paired).result;
assert.deepEqual(balance.scores,[20,23,11]);
assert.deepEqual(balance.preferences,[3,4,0]); // Chocolate first on stars
assert.equal(balance.winner,'Vanilla');
function margins(rows) {
  const {matrix} = rankedRobin(examples.surprise.names,rows);
  return matrix.map(row => row.map(pair => pair && pair[0]-pair[2]));
}
assert.deepEqual(margins(paired),margins(examples.surprise.rows));

// The new 5 for Vanilla can settle an otherwise tied runoff before the draw.
const tiedFlavors = [[5,4,0],[4,5,0]];
const beforePair = checkPractice('surprise',tiedFlavors).result;
const afterPair = checkPractice('surprise',[...tiedFlavors,...oppositeBallots]).result;
assert.equal(beforePair.decidedBy,'lot order');
assert.equal(beforePair.winner,'Chocolate');
assert.deepEqual(afterPair.preferences,[2,2,0]);
assert.equal(afterPair.decidedBy,'five-star ratings');
assert.equal(afterPair.winner,'Vanilla');

const iceText = checkPractice('surprise').text;
assert.deepEqual(icecream.rows,examples.surprise.rows);
const starterCounts = comparisons(demo('surprise'),icecream.rows);
assert.deepEqual(icecream.rows.slice(1,3),[[5,4,1],[5,4,1]]);
assert.deepEqual(starterCounts.totals,[['Vanilla',15,3,3],['Chocolate',18,4,2],['Mint',6,0,0]]);
assert.deepEqual(starterCounts.alternatives,{Score:'Chocolate',Approval:'Chocolate',Plurality:'Vanilla'});
assert.deepEqual(icecream.names.map((_,i)=>icecream.rows.filter(row=>row[i]===5).length),[3,2,0]);
assert.match(iceText,/\[Runoff reversal\]\nChocolate earned 18 stars and Vanilla earned 15 stars.*Vanilla won the runoff 3 to 2/);
assert.match(iceText,/\[Divergence from STAR · estimates\]\nSTAR · Vanilla wins.*\nApproval .*Chocolate wins with 4 approvals to 3 for Vanilla/);
assert.doesNotMatch(iceText,/Plurality|Ranked Robin|RCV-IRV|instant runoff/i);
for (const key of ['snacks','fruit','empty']) assert.doesNotMatch(checkPractice(key).text,/Runoff reversal|Divergence/);
assert.doesNotMatch(checkPractice('surprise',[...examples.surprise.rows,extra]).text,/Runoff reversal|Divergence/);
const pets = checkPractice('pets');
assert.match(pets.text,/RCV-IRV \(instant runoff\) · Fish wins/);
assert.match(pets.text,/Both choose Cat. Cat beats Dog 13–9 and Fish 15–7\./);
assert.match(pets.text,/No rival can reach Cat/);
assert.deepEqual(rankedRobin(examples.pets.names,examples.pets.rows).schulze.winners,[1]);
const editedPets = checkPractice('pets',[[5,2,0],[4,1,0]]);
assert.match(editedPets.text,/Both choose Dog. Dog beats Cat 2–0 and Fish 2–0/);
assert.doesNotMatch(editedPets.text,/Both choose Cat/);
assert.doesNotMatch(checkPractice('pets',[]).text,/Schulze/);
assert.match(checkPractice('chocolate').text,/Plurality · Vanilla/);
assert.match(lab,/id="compare-methods" href="#compare"/);
assert.match(lab,/<a href="#compare-icecream">Ice cream<\/a>/);
assert.match(lab,/<a href="#compare-scores">4 · Change the stars<\/a>/);
assert.match(lab,/<a class="rcv-name" href="https:\/\/masiarek\.github\.io\/star-voting-library\/06_Other\/RCV_IRV\/concepts\/RCV-IRV-confusing-name\.html" target="_blank" rel="noopener noreferrer"[^>]*>RCV-IRV ↗<\/a>/);

const puzzleRows = tieExamples.empty.rows;
const puzzleNames = examples.empty.names;
const custom = count(puzzleNames,puzzleRows,{rule:'STAR',lot_order:['Mint','Vanilla','Chocolate']});
assert.equal(custom.winner,'Vanilla');
assert.equal(custom.runoff_tiebreak,'LOT_ORDER');
assert.deepEqual(custom.scores,draw.result.scores);
const fallback = practiceCount(count(puzzleNames,puzzleRows,{rule:'STAR'}),puzzleRows);
assert.equal(fallback.runoff_tiebreak,'COLUMN_ORDER');
assert.equal(fallback.winner,'Chocolate');
assert.match(liveText('Puzzle',fallback,puzzleRows),/Chocolate wins by ballot column order/);
assert.doesNotMatch(liveText('Puzzle',fallback,puzzleRows),/by lot|drawn in advance/);
assert.equal(count(puzzleNames,puzzleRows,{rule:'STOP'}).status,'UNRESOLVED_TIE');
for (const policy of [null,{rule:'STAR',lot_order:null},{rule:'STAR',lot_order:['Chocolate','Mint','Mint']},{rule:'STOP',lot_order:puzzleNames}]) {
  assert.throws(()=>count(puzzleNames,puzzleRows,policy));
}

// Condorcet.Vote's cycle. Preserve the rankings while assigning illustrative
// stars, and distinguish a tie from disjoint winners before any draw.
const cycleLesson = lessons.cycle;
const cycleSTAR = count(cycleLesson.names,cycleLesson.rows);
assert.deepEqual(cycleSTAR.scores,[320,310,270]);
assert.deepEqual(cycleSTAR.preferences,[35,65,0]);
assert.equal(cycleSTAR.winner,'Camille');
assert.equal(instantRunoff(cycleLesson.names,cycleLesson.rows).winner,'Camille');
// instantWinner agrees with the round-by-round count, and goes on past a tie for last place that doesn't matter.
assert.equal(instantWinner(cycleLesson.names,cycleLesson.rows),'Camille');
assert.equal(instantWinner(nine.names,[[5,1,0],[5,1,0],[5,1,0],[0,5,1],[0,1,5]]),nine.names[0]);
assert.equal(instantWinner(nine.names,[[5,0,0],[5,0,0],[0,5,0],[0,5,0],[0,0,5]]),null);
assert.equal(instantWinner(nine.names,[[5,5,0]]),null);
assert.equal(instantWinner(nine.names,[[0,0,0]]),null);
for (let n = 0; n < 400; n++) {
  const names = ['a','b','c','d','e'], rows = Array.from({length:3+n%9},() => names.map(() => Math.floor(fixedDraw()*6)));
  const {winner} = instantRunoff(names,rows), beats = (a,b) => rows.filter(row => row[a] > row[b]).length > rows.filter(row => row[b] > row[a]).length;
  if (winner) assert.equal(instantWinner(names,rows),winner);
  const pick = irvPick({winner:'a',setup:{candidates:names}},rows), best = names.find((_,a) => names.every((_,b) => a === b || beats(a,b)));
  assert.equal(pick?.best ?? null,pick ? best : null);
  if (pick) assert.equal(rankedRobin(names,rows).winner,best);
  if (pick) assert.equal(pick.name,instantWinner(names,rows));
  if (best && instantWinner(names,rows) && instantWinner(names,rows) !== 'a') assert.ok(pick);
}
const cycleRR = rankedRobin(cycleLesson.names,cycleLesson.rows);
assert.deepEqual(cycleRR.copeland,[0,0,0]);
assert.deepEqual(cycleRR.ties[0].margins,[20,10,-30]);
assert.equal(cycleRR.winner,'Adele');
assert.deepEqual(cycleRR.schulze.paths,[[0,60,75],[65,0,65],[60,60,0]]);
assert.deepEqual(cycleRR.schulze.winners,[1]);
assert.ok(cycleRR.schulze.different);
assert.match(liveText('Cycle',cycleSTAR,cycleLesson.rows),/Schulze picks Camille/);
assert.match(tabulatedText(tabulation('Cycle',cycleSTAR,cycleLesson.rows)),/Different winners.*Schulze picks Camille/);
const rerated = cycleLesson.rows.map(([a,b,c])=>[a,b,c===5 ? c : c+1]);
const both = count(cycleLesson.names,rerated);
assert.equal(both.winner,'Adele');
assert.match(liveText('Cycle',both,rerated),/Different winners.*Schulze picks Camille/);
const flat = rankedRobin(cycleLesson.names,[[1,1,1]]);
assert.equal(flat.winner,null);
assert.deepEqual(flat.schulze.winners,[0,1,2]);
assert.ok(flat.schulze.same && !flat.schulze.different);
assert.ok(rankedRobin(nine.names,nine.rows).schulze.same);
assert.equal(rankedRobin(nine.names,[]).schulze,null);
const divided = rankedRobin(cycleLesson.names,[[5,5,0],[0,5,5],[5,0,5]]);
assert.ok(divided.schulze.same);
const {compareSchulze} = await import('./schulze.mjs');
const overlap = compareSchulze(cycleLesson.names,[[0,1,2],[1,0,2],[0,0,0]],[0]);
assert.ok(!overlap.same && !overlap.different);
assert.deepEqual(overlap.winners,[0,1]);

// levels.html · The lesson plan, its ready-made elections and its key order.
{
  const table = part => {
    const {names,rows,lotOrder} = partData(part);
    return {names,rows,report:practiceCount(count(names,rows,{rule:'STAR',lot_order:lotOrder}),rows),voters:rows.map((_,i) => voterName(i))};
  };
  // Next visits every step once, in order, then returns to the list. Back retraces it.
  const walk = [];
  for (let place = nextPlace(null); place; place = nextPlace(place)) walk.push(place);
  assert.deepEqual(walk.map(({level,part,step}) => levels[level-1].parts[part].steps[step]),
    ['rules','ballot','row','moved','back','blank',...styles.map(() => 'style'),'ballots','totals','finalists','ballots','totals','pairs','fives','finalists','finalists','runoff','finalists','runoff','why',
      ...Array(6).fill('add'),'finalists',...Array(6).fill('drop'),'why','ballots','totals','finalists','runoff','why']);
  walk.forEach((place,i) => assert.deepEqual(previousPlace(place),walk[i-1] ?? null));
  for (const place of walk) assert.deepEqual(readPlace(placeLink(place)),{...place,step:0});
  for (const bad of ['','?level=0','?level=7','?level=99','?level=x','?level=toString']) assert.equal(readPlace(bad),null,bad);
  assert.deepEqual(readPlace('?level=4&part=9'),{level:4,part:0,step:0});
  // Learn more goes to a heading in the Library's guide. A new title here needs the same title there.
  assert.deepEqual(levels.map((_,i) => guideLink(i+1).replace(guide+'#','')),['level-1-meet-the-ballot','level-2-from-ballot-to-row','level-3-add-up-the-stars',
    'level-4-the-automatic-runoff','level-5-equal-support','level-6-your-turn','level-7-a-big-crowd','level-8-ties','level-9-other-voting-methods']);
  // The Lab opens with the level's own ballots.
  assert.deepEqual([...new Set(walk.map(place => place.level+(place.part ? 'b' : '')+' '+labLink(place).replace('play.html?scenario=','')))],
    ['1 one','2 one','3 first','3b breakfast','4 first','4b surprise','5 quiz','6 blank&choices=3']);
  for (const {example} of levels.flatMap(({parts}) => parts ?? [])) assert.ok(!example || Object.hasOwn(examples,example),example);
  // About this scenario does the same in the Library's page about the Lab.
  assert.deepEqual(Object.keys(examples).map(key => scenarioLink(key)?.replace(/^.*#/,'')),['start-here','voting-styles','five-friends','ice-cream','chocolate','chocolate-against-the-rest','guess-the-winner','your-turn',
    'nine-friends','six-flavors','ice-cream-party','love-or-hate','lunch','dessert','puzzle','fruit',
    'second-place-1','second-place-2','second-place-3','runoff-tie-1','runoff-tie-2','runoff-tie-3','three-way-tie-1','three-way-tie-2','worst-case','breakfast','gelato','snacks','sorbet','pets']);
  assert.equal(scenarioLink('blank'),null);
  for (const {title,idea,ask,parts,href,where} of levels) assert.ok(title && idea && ask && !!parts !== !!href && !!href === !!where,title);
  for (const {href} of levels.filter(level => level.href?.startsWith('play.html'))) {
    assert.ok(Object.hasOwn(examples,new URL(href,'https://x.test').searchParams.get('scenario')),href);
  }
  assert.ok(realBallots.every(({href}) => /^https:\/\/bettervoting\.com\/[a-z0-9]+$/.test(href)));
  assert.deepEqual(pollLinks.split('\n').map(line => line.match(/^.+ \(\d .+\): (https:\S+)$/)?.[1]),realBallots.map(({href}) => href));

  // Level 1 opens with the ballot and its rules. The links for the curious come after the first score, on the next step.
  assert.ok(ballotRules.mark.length === 4 && ballotRules.count.length === 3 && [...ballotRules.mark,...ballotRules.count].every(text => text.endsWith('.') && text.length < 70));
  for (const {text,level,step} of moreOn) assert.ok(levels[level-1].parts && (!step || levels[level-1].parts[0].steps.includes(step)),text);

  const flavor3 = partData({level:2,part:0}).names;
  // Level 2 turns a ballot into a row and back. A blank counts as 0.
  assert.deepEqual([rowText([3,1,2]),rowText([2,2,null]),rowWords(flavor3,[1,5,null])],['3,1,2','2,2,0','Chocolate got 1 star, Vanilla got 5, and Mint got 0.']);
  assert.deepEqual(rowCheck(flavor3,[3,1,2],[null,null,null]),{text:'Which number is for Chocolate?'});
  assert.deepEqual(rowCheck(flavor3,[3,1,2],[3,null,1]),{text:'Mint has 1 on this ballot. The row says 2.',bad:true});
  assert.deepEqual(rowCheck(flavor3,[3,1,2],[3,1,2]),{text:'Yes. Chocolate got 3 stars, Vanilla got 1, and Mint got 2.',done:true});
  assert.ok([sampleRow,...practiceRows].every(row => row.length === 3 && row.every(score => score >= 0 && score <= 5)));

  // Level 5 · Six ballots come in one at a time, then go into three boxes one at a time.
  const six = table({level:5,part:0}), lesson = partData({level:5,part:0});
  assert.equal(lesson.steps.filter(step => step === 'add').length,six.rows.length);
  const shown = length => lesson.steps.map((_,step) => { const {added,dropped,last,guess,open} = guidedStep(lesson,step,length); return [added,dropped,last,guess,open].map(n => n ?? '-').join(' '); });
  assert.deepEqual(shown(6),['1 - - - 0','2 - - - 1','3 - - - 2','4 - - - 3','5 - - - 4','6 - - - 5','6 0 - 0 0','6 1 0 1 1','6 2 1 2 2','6 3 2 3 3','6 4 3 4 4','6 5 4 5 5','6 6 5 - 5','6 6 - - -']);
  // Ballots that people add count from the last step of each kind, so nobody has to press Space more often.
  assert.deepEqual([5,6,11,12,13].map(step => shown(9)[step]),['9 - - - 5','9 0 - 0 0','9 5 4 5 5','9 9 5 - 5','9 9 - - -']);
  assert.deepEqual(six.rows.map(row => runoffVote(six.report,row)),['Chocolate','Chocolate','Strawberry','Strawberry','Strawberry','Equal Support']);
  assert.deepEqual([0,3,5].map(i => boxWords(six.report,six.rows[i],six.voters[i])),['Abby gave Chocolate 5 stars and Strawberry 1, so Chocolate gets the vote.',
    'Dan’s favorite, Mint, is out. Dan gave Strawberry 3 stars and Chocolate 2, so Strawberry gets the vote.',
    'Finn gave both finalists 5 stars. Both scores counted in the scoring round. In the runoff, that shows Equal Support, so neither gets the vote.']);
  assert.equal(boxWords(six.report,[1,5,5,1],'Gwen'),'Gwen’s favorites, Vanilla and Mint, are out. Gwen gave both finalists 1 star. Both scores counted in the scoring round. In the runoff, that shows Equal Support, so neither gets the vote.');
  assert.equal(boxWords(six.report,[0,0,0,0],'Gwen'),'Gwen gave both finalists 0 stars. Both scores counted in the scoring round. In the runoff, that shows Equal Support, so neither gets the vote.');
  assert.equal(why(six.report),'Chocolate has 2 more stars, but 3 voters scored Strawberry higher and only 2 scored Chocolate higher.');
  // The bars keep their scale while the ballots come in. One ballot has nothing to add up.
  const one = scoringBars(practiceCount(count(six.names,six.rows.slice(0,1),{rule:'STAR',lot_order:lesson.lotOrder}),six.rows.slice(0,1)),six.rows.slice(0,1),6);
  assert.deepEqual(one.map(({name,total,given,parts}) => [name,total,given,parts.map(({size}) => Math.round(size*30))]),
    [['Chocolate',5,[],[5]],['Vanilla',3,[],[3]],['Strawberry',1,[],[1]],['Mint',0,[],[]]]);

  // Level 6 comes before a level that opens another page, so its last step leads to the list.
  const turn = walk.filter(({level}) => level === 6);
  assert.deepEqual([levels[6].parts,nextPlace(turn.at(-1))],[undefined,null]);

  // Its grid. A row without scores isn't counted. In a row that has some, a blank is 0.
  const three = partData({level:6,part:0}).names, _ = null;
  const room = {ballots:[[5,_,1],[_,_,_],[0,_,_]],voters:['Abby','Ben','Cara']};
  assert.deepEqual(castBallots(room),{at:[0,2],ballots:[[5,0,1],[0,0,0]],voters:['Abby','Cara']});
  assert.deepEqual(turn.map(where => groupAction(partData(where).steps[where.step],castBallots(room).ballots.length)),
    ['Count 2 ballots','Show finalists','Show runoff','Explain result','Return to levels']);
  assert.equal(groupAction('ballots',0),'Count ballots');
  assert.equal(groupAction('ballots',1),'Count 1 ballot');
  assert.equal(groupAction('ballots',21),'Count 21 ballots');
  assert.deepEqual([nextVoter([]),nextVoter(['Abby','Cara']),nextVoter(['Abby','Dan','Cara'])],['Abby','Dan','Ella']);
  const pasted = (text,at) => { const {start,rows,error} = readPaste(text,three,at); return error ?? [start,...rows.map(({voter,scores}) => (voter ? voter+' ' : '')+scores.map(n => n ?? '-').join(''))]; };
  for (const [text,at,wanted] of [
    ['5\t4\t1\r\n3\t\t0\r\n',0,[0,'541','3-0']],['5,4,1\n3,,0',0,[0,'541','3-0']],['5 4 1\n3 2 0',0,[0,'541','320']],
    ['\t4\t1',0,[0,'-41']],['5\t4\t1',2,[0,'541']],['4',2,[2,'4']],['4\n5',1,[1,'4','5']],['4\t5',1,[1,'45']],
    ['Voter\tChocolate\tVANILLA\tMint\nMaria\t0\t5\t2\n\t1\t1\t1',0,[0,'Maria 052','111']],['Chocolate\tVanilla\tMint\n1\t2\t3',0,[0,'123']],
    ['Maria\t0\t5\t2\t\t',0,[0,'Maria 052']],
    // From a report. Spaces line up the columns, a dash is a blank, and the runoff votes and totals stay out.
    [' 1      1      -',0,[0,'11-']],['  -  4  1\n  3  –  —',0,[0,'-41','3--']],['5,-,1',0,[0,'5-1']],['5\t-\t1',0,[0,'5-1']],
    [' Chocolate  Vanilla  Mint\n         5        -     1',0,[0,'5-1']],['Maria  0  5  2\nJo Lee  1  -  3',0,[0,'Maria 052','Jo Lee 1-3']],
    ['Voter  Chocolate  Vanilla  Mint  Runoff vote\nMaria  0  5  -  Vanilla\nTotal  0  5  0',0,[0,'Maria 05-']],
    ['Maria\t0\t5\t-\tVanilla\nJo\t2\t2\t1\tEqual Support',0,[0,'Maria 05-','Jo 221']],
    ['- - -',0,'There is nothing to paste.'],['1 2 3 4 5',0,'That is 5 columns, but only 3 fit here. Nothing was pasted.'],
    ['5 -1 2',0,'Row 1, Vanilla is “-1”. Use 0 to 5, or leave it blank. Nothing was pasted.'],
    ['',0,'There is nothing to paste.'],['4\t5',2,'That is 2 columns, but only 1 fit here. Nothing was pasted.'],
    ['1\t2\t3\t4\t5',0,'That is 5 columns, but only 3 fit here. Nothing was pasted.'],
    ['5\t4\t1\n3\t6\t0',0,'Row 2, Vanilla is “6”. Use 0 to 5, or leave it blank. Nothing was pasted.'],
    ['Maria\t0\tx\t2',0,'Maria, Vanilla is “x”. Use 0 to 5, or leave it blank. Nothing was pasted.'],
    ['Mint\tVanilla\tChocolate\n1\t2\t3',0,'Row 1, Chocolate is “Mint”. Use 0 to 5, or leave it blank. Nothing was pasted.']
  ]) assert.deepEqual(pasted(text,at),wanted,text);
  const filled = pasteRows(room,readPaste('Mo\t1\t2\t3\n\t4\t5\t0',three),2,three);
  assert.deepEqual(filled,{ballots:[[5,_,1],[_,_,_],[1,2,3],[4,5,0]],voters:['Abby','Ben','Mo','Dan']});
  assert.deepEqual(room.ballots[2],[0,_,_]);
  assert.deepEqual(pasteRows({ballots:[],voters:[]},readPaste(copyTable(three,filled),three),0,three),filled);

  // N and D, shared with the Lab's grid.
  const blank = [_,_,_], rowsOf = (...rows) => rows.map(row => row ?? blank);
  for (const [rows,after,wanted] of [[rowsOf([5,_,1],null,[1,1,1],null),undefined,1],[rowsOf([5,_,1],null,[1,1,1],null),1,3],[rowsOf([5,_,1],null,[1,1,1],null),3,1],
    [rowsOf(null,null),0,1],[rowsOf([0,_,_]),0,null]]) assert.equal(nextBlankRow(rows,after),wanted);
  const copied = row => { const {ballots,voters,to,here} = duplicateBallot(room,row); return [ballots.map(scores => scores.map(n => n ?? '-').join('')).join(' '),voters.join(' '),to,here]; };
  assert.deepEqual(copied(null),['5-1 --- 0-- 0--','Abby Ben Cara Dan',3,false]);
  assert.deepEqual(copied(0),copied(null));
  assert.deepEqual(copied(3),['5-1 --- 0-- 0--','Abby Ben Cara Dan',3,true]);
  assert.deepEqual(copied(1),['5-1 5-1 0--','Abby Ben Cara',1,true]);
  assert.equal(duplicateBallot({ballots:[],voters:[]},0),null);
  assert.equal(duplicateBallot({ballots:[blank,[1,2,3]],voters:['Abby','Ben']},0),null);
  assert.deepEqual(room.ballots,[[5,_,1],blank,[0,_,_]]);

  // Level 3 ends with a tie that only the draw can break. After an edit, the checks follow the new ballots.
  const tieOf = change => {
    const {names,rows,lotOrder} = partData({level:3,part:1}), ballots = rows.map(row => [...row]);
    change?.(ballots);
    return tieChecks(practiceCount(count(names,ballots,{rule:'STAR',lot_order:lotOrder}),ballots));
  };
  assert.deepEqual(tieOf(),{tied:'Toast and Eggs tie at 6 stars for one spot.',
    checks:[['Toast 1, Eggs 1, equal 1.'],['Toast 0, Eggs 0.'],['Toast was drawn before Eggs, so Toast advances.']],
    lots:[{name:'Toast',won:true,tied:true,note:'Advances'},{name:'Waffles',won:false,tied:false,note:'Already in the runoff'},{name:'Eggs',won:false,tied:true,note:'Drawn later'}]});
  assert.equal(tieOf(rows => { rows[2][2] = 3; }),null);
  assert.deepEqual(tieOf(rows => { rows[0] = [5,5,0]; rows[2] = [3,1,2]; }).checks,[['Toast 1, Eggs 2, equal 0.','Eggs advances on the head-to-head comparison.'],[],[]]);
  assert.deepEqual(tieOf(rows => { rows[0] = [5,5,1]; rows[2] = [3,1,1]; }).checks,[['Toast 1, Eggs 1, equal 1.'],['Toast 1, Eggs 0.','Toast advances on five-star ratings.'],[]]);

  // Level 3 and the first half of level 4 count the same five friends.
  const five = table({level:4,part:0});
  const from = {level:3,part:0}, to = {level:4,part:0}, surprise = {level:4,part:1};
  assert.equal(tableKey(from),tableKey(to));
  for (const other of [{level:3,part:1},surprise,{level:5,part:0},{level:6,part:0}]) assert.notEqual(tableKey(from),tableKey(other));
  const own = [1,5,4];
  assert.deepEqual(practiceCopy(partData(surprise).names,own),[5,1,4]);
  assert.deepEqual(practiceCopy(five.names,[0,_,_]),[0,_,_]);
  assert.equal(practiceCopy(five.names,[_,_,_]),null);
  assert.equal(practiceCopy(five.names,null),null);
  assert.equal(practiceCopy(partData({level:3,part:1}).names,own),null);
  assert.equal(practiceCopy(lesson.names,own),null);
  assert.equal(markedRow([_,_,_]),null);
  assert.deepEqual(markedRow([0,0,0]),[0,0,0]);
  assert.deepEqual(markedRow([_,0,_]),[0,0,0]);
  assert.deepEqual(markedRow([_,2,_]),[0,2,0]);
  const rowsWithMe = [...five.rows,markedRow(practiceCopy(five.names,own))];
  const withMe = practiceCount(count(five.names,rowsWithMe,{rule:'STAR',lot_order:partData(from).lotOrder}),rowsWithMe);
  assert.deepEqual(scoringBars(withMe,rowsWithMe).map(({name,total}) => [name,total]),[['Vanilla',20],['Chocolate',18],['Mint',12]]);
  assert.deepEqual([withMe.preferences,withMe.winner,runoffVote(withMe,own)],[[3,3,0],'Vanilla','Vanilla']);
  assert.deepEqual(scoringBars(five.report,five.rows).map(({name,total,out,given}) => [name,total,out,given.join(' + ')]), [
    ['Chocolate',17,false,'5 + 5 + 1 + 4 + 2'],['Vanilla',15,false,'2 + 2 + 5 + 1 + 5'],['Mint',8,true,'0 + 1 + 2 + 5 + 0']]);
  assert.deepEqual(runoffRows(five.report,five.rows,five.voters).map(({name,votes,ofPreference,who}) => [name,votes,ofPreference,who.join(' ')]),
    [['Chocolate',3,'60.0%','Abby Ben Dan'],['Vanilla',2,'40.0%','Cara Ella']]);
  assert.equal(why(five.report),'Chocolate has the most stars and the most runoff votes.');
  const ice = table({level:4,part:1});
  assert.equal(why(ice.report),'Chocolate has 3 more stars, but 3 voters scored Vanilla higher and only 2 scored Chocolate higher.');
  // A marked piece belongs to the voter whose ballot is open. A score of 0 has no piece.
  // A bar is solid until somebody opens a ballot. Then that voter's stars stand apart, in the voter's place in the sum.
  const pieces = who => scoringBars(five.report,five.rows,5,who).map(({parts}) => parts.map(({size,mine}) => (mine ? '*' : '')+Math.round(size*25)).join(' '));
  assert.deepEqual([null,0,2,4].map(pieces),[['17','15','8'],['*5 12','*2 13','8'],['10 *1 6','4 *5 6','1 *2 5'],['15 *2','10 *5','8']]);
  assert.deepEqual(pieces(-1),pieces(null)); // a row without scores isn't counted
  assert.deepEqual([five.voters[0],'You','You 2'].map(ballotTitle),['Abby’s ballot','Your ballot','Your ballot']);
  assert.equal(runoffWords(five.report,five.rows[3]),'In the runoff, this ballot is one vote for Chocolate.');
  assert.match(runoffWords(five.report,[4,4,0]),/shows Equal Support\.$/);
  const tied = practiceCount(count(['A','B'],[[5,4],[4,5]],{rule:'STAR',lot_order:['A','B']}),[[5,4],[4,5]]);
  assert.equal(why(tied),'Tied on every count. The order drawn in advance decides.');

  // Each flavor beats one and loses to one, so the draw picks the finalists, and with them the winner.
  const cycle = [[5,2,0],[0,5,2],[2,0,5]], of = (rows,lot_order) => practiceCount(count(['Chocolate','Vanilla','Mint'],rows,{rule:'STAR',lot_order}),rows);
  assert.equal(why(of(cycle,['Mint','Vanilla','Chocolate'])),'Mint and Vanilla reached the runoff by lot. More voters scored Vanilla higher.');
  assert.equal(why(of(cycle,['Vanilla','Chocolate','Mint'])),'Vanilla and Chocolate reached the runoff by lot. More voters scored Chocolate higher.');
  // A finalist is there by lot exactly when another draw order would leave it out.
  const flavors = ['Chocolate','Vanilla','Mint'], orders = flavors.flatMap(a => flavors.filter(b => b !== a).map(b => [a,b,flavors.find(c => c !== a && c !== b)]));
  let draws = 0;
  for (let n=0; n<400; n++) {
    const rows = Array.from({length:1+n%4},(_,i) => flavors.map((_,j) => (n*7+i*(3+n%5)+j*(1+n%11)) % 6 % (2+n%5))), all = orders.map(order => of(rows,order));
    for (const report of all) {
      const always = report.finalists.filter(name => all.every(({finalists}) => finalists.includes(name)));
      assert.deepEqual([...(report.drawnFinalists?.names ?? [])].sort(),report.finalists.filter(name => !always.includes(name)).sort(),JSON.stringify(rows));
      if (report.drawnFinalists) draws++;
    }
  }
  assert.ok(draws > 100);

  // Large elections keep every number, in at most five pieces a bar.
  const names = five.names, many = Array.from({length:100},(_,i) => [i*7%6,i*5%6,(i*3+1)%6]);
  const crowd = practiceCount(count(names,many,{rule:'STAR'}),many);
  for (const {name,parts,counts,total} of scoringBars(crowd,many)) {
    const i = names.indexOf(name);
    assert.ok(parts.length <= 5);
    assert.equal(counts.reduce((sum,text) => sum+text.split('★ × ').reduce((n,c) => n*c),0),total);
    assert.equal(counts.reduce((sum,text) => sum+Number(text.split('× ')[1]),0),100);
    assert.ok(Math.abs(parts.reduce((sum,{size}) => sum+size,0)-total/500) < 1e-9);
    assert.equal(total,many.reduce((sum,row) => sum+row[i],0));
  }
  const crowdRows = runoffRows(crowd,many,many.map((_,i) => voterName(i)));
  assert.equal(crowdRows.reduce((sum,{votes}) => sum+votes,0),100);
  for (const row of crowdRows) assert.equal(row.votes,many.filter(ballot => runoffVote(crowd,ballot) === row.name).length);
  assert.equal(new Set(many.map((_,i) => voterName(i))).size,100);

  // The first ballot in words, its four things to try and the voting styles.
  assert.deepEqual(ballotWords(names,[null,null,null]),['Click a score to start.']);
  assert.deepEqual(ballotWords(names,[5,2,0]),['Your order: Chocolate first, then Vanilla, then Mint.']);
  assert.deepEqual(ballotWords(names,[5,null,0]),['Your order: Chocolate first, then Vanilla and Mint.','Vanilla and Mint have the same score. If both are finalists, that’s Equal Support.']);
  assert.match(ballotWords(['A','B','C','D'],[5,2,2,2])[1],/^B, C, and D have the same score\. If two of them are finalists, /);
  assert.match(ballotWords(names,[3,3,3])[0],/^Every flavor has the same score/);
  assert.equal(scoreWords(1),'1 star.');
  assert.equal(scoreWords(null),'Blank. Counts as 0.');
  const happens = (before,after) => tries.filter(({done}) => done({before,after})).map(({id}) => id).join(' ');
  assert.equal(happens([null,null,null],[null,3,null]),'');
  assert.equal(happens([null,3,null],[5,3,null]),'best');
  assert.equal(happens([null,3,null],[null,4,null]),'change');
  assert.equal(happens([null,3,null],[null,3,3]),'same');
  assert.equal(happens([null,3,null],[null,null,null]),'blank');
  assert.equal(new Set(styles.map(({scores}) => scores.map(Number).join())).size,styles.length);
  assert.ok(styles.every(({scores,page,says,why,names:own = names}) => scores.length === own.length && /^[a-z_]+$/.test(page) && says && why.endsWith('.')));
  // A recommended style gives the favorite 5 and the last choice nothing, like the rules on the ballot. The others miss one of these, or have nothing in between.
  const follows = scores => Math.max(...scores) === 5 && Math.min(...scores.map(Number)) === 0 && scores.filter(Boolean).length > 1;
  for (const {name,scores,good} of styles) assert.equal(!!good,follows(scores),name);
  assert.ok(styles[0].good && styles.at(-1).good && new Set(styles.at(-1).scores).size === 6);
  console.log('Levels · '+walk.length+' steps, '+styles.length+' voting styles, five friends, ice cream, six friends and 100 ballots');
}

// play.html · The blank grid takes two to ten choices, from the menu or from a link.
{
  assert.deepEqual([null,'','?scenario=blank','?choices=8','?choices=1','?choices=25','?choices=2.6','?choices=','?choices=abc'].map(search => readChoices(search ?? '')),[null,null,null,8,2,10,3,6,6]);
  assert.deepEqual(choicesFor(flavorNames(3)),{names:['Chocolate','Vanilla','Mint'],lotOrder:examples.first.lotOrder});
  // It starts with three chocolates and three other flavors. Three choices or fewer have only one chocolate.
  assert.deepEqual(startingNames('',''),['Dark','Rocky','Fudge','Vanilla','Mint','Berry']);
  // Only the chocolates may look like chocolate. Berry has Strawberry's color.
  assert.deepEqual(flavorNames(6).map(name => choiceColor(flavorNames(6),name)),['choice-dark','choice-5','choice-4','choice-1','choice-2','choice-3']);
  assert.ok(!flavorNames(10).some(name => choiceColor(flavorNames(10),name) === 'choice-0'));
  const original = ['Dark','Rocky','Fudge','Vanilla','Mint','Strawberry'];
  assert.deepEqual(startingNames('',gridLink(original).hash),original);
  assert.deepEqual(rename(flavorNames(6),5,'Strawberry').names,original);
  assert.deepEqual([flavorNames(4),flavorNames(2)],[['Dark','Rocky','Fudge','Vanilla'],['Chocolate','Vanilla']]);
  const empty = n => ({names:flavorNames(n),ballots:[],voters:[]});
  for (const [from,to] of [[6,3],[3,6],[6,8],[4,2]]) assert.deepEqual(resize(empty(from),to).names,flavorNames(to));
  assert.deepEqual(resize({...empty(6),ballots:[[5,4,3,0,0,0]],voters:['Abby']},3).names,['Dark','Rocky','Fudge']);
  assert.equal(rename(flavorNames(6),1,'').names[1],'Rocky');
  const everyColor = readFileSync(new URL('./play.css',import.meta.url),'utf8');
  for (let n = fewest; n <= most; n++) {
    const {names,lotOrder} = choicesFor(flavorNames(n)), colors = names.map(name => choiceColor(names,name));
    assert.equal(names.length,n);
    assert.deepEqual([...lotOrder].sort(),[...names].sort());
    assert.ok(new Set(colors).size === n && colors.every(color => everyColor.includes('.'+color+'{')),String(n));
    // Add random ballot finds a clear winner at every size. The totals and the runoff agree with a count by hand.
    const run = rows => practiceCount(count(names,rows,{rule:'STAR',lot_order:lotOrder}),rows), rows = [];
    const isClear = scores => { const {winner,scoring_tiebreak,runoff_tiebreak} = run([...rows,scores]); return winner && !scoring_tiebreak && !runoff_tiebreak; };
    for (let voter = 0; voter < 9; voter++) {
      const scores = randomClearBallot(names,voter,isClear);
      assert.ok(isClear(scores),n+' choices, voter '+voter);
      rows.push(scores);
      const {scores:totals,finalists,winner} = run(rows), byHand = names.map((_,i) => rows.reduce((sum,row) => sum+row[i],0));
      assert.deepEqual(totals,byHand);
      const [a,b] = finalists.map(name => names.indexOf(name)), votes = (x,y) => rows.filter(row => row[x] > row[y]).length;
      assert.ok(names.every((_,i) => i === a || i === b || byHand[i] < Math.min(byHand[a],byHand[b])));
      assert.equal(winner,names[votes(a,b) > votes(b,a) ? a : b]);
    }
  }
  const start = {names:flavorNames(3),ballots:[[5,3,0],[null,null,4]],voters:['Abby','Ben']}, more = resize(start,5), fewer = resize(start,2);
  assert.deepEqual([more.ballots,more.voters,more.lost],[[[5,3,0,null,null],[null,null,4,null,null]],['Abby','Ben'],false]);
  assert.deepEqual([fewer.names,fewer.ballots,fewer.voters,fewer.lost],[['Chocolate','Vanilla'],[[5,3]],['Abby'],true]);
  assert.deepEqual(start.ballots,[[5,3,0],[null,null,4]]);
  // Your own names. An emptied one goes back to a flavor, and two choices never share a name.
  const own = ['Rocky Road','Crème brûlée','Ben & Jerry’s'], named = (names,i,text) => rename(names,i,text).names ?? rename(names,i,text).error;
  assert.deepEqual(named(flavorNames(3),1,'  Chocolate \n Chip '),['Chocolate','Chocolate Chip','Mint']);
  assert.equal(named(own,0,'<b>Fudge</b>')[0],'b Fudge /b');
  assert.deepEqual(named(own,1,' '),['Rocky Road','Vanilla','Ben & Jerry’s']);
  assert.deepEqual(named(['Vanilla','Tea'],1,''),['Vanilla','Chocolate']);
  assert.equal(named(own,0,'crème BRÛLÉE'),'“crème BRÛLÉE” is already a choice.');
  for (const word of ['4','equal support','Voter']) assert.equal(typeof named(own,0,word),'string',word);
  assert.equal(named(own,0,'x'.repeat(60))[0].length,longest);
  assert.deepEqual(resize({names:own,ballots:[],voters:[]},5).names,[...own,'Vanilla','Mint']);
  assert.deepEqual(resize({names:['Tea','Coffee','Strawberry'],ballots:[],voters:[]},5).names,['Tea','Coffee','Strawberry','Vanilla','Mint']);
  // A link keeps them.
  assert.deepEqual([3,6,8].map(n => gridLink(flavorNames(n))),[{search:'&choices=3',hash:''},{search:'',hash:''},{search:'&choices=8',hash:''}]);
  assert.deepEqual(readNames(gridLink(own).hash),own);
  // The number in the link wins over the number of names in it.
  const opened = (search,names = own) => startingNames(search,gridLink(names).hash);
  assert.deepEqual([opened(''),opened('?choices=3'),opened('?choices=2'),opened('?choices=5')],[own,own,own.slice(0,2),[...own,'Vanilla','Mint']]);
  assert.deepEqual([startingNames('',''),startingNames('?choices=8','')],[flavorNames(6),flavorNames(8)]);
  // A link from before still opens with the choices it was made with.
  const before = ['Chocolate','Vanilla','Mint','Strawberry','Coffee'];
  assert.deepEqual(startingNames('?scenario=blank','#rows=54321&'+new URLSearchParams(before.map(name => ['choice',name]))),before);
  for (const bad of ['','#compare','#choice=Tea','#choice=Tea&choice=tea','#choice=Tea&choice=','#'+Array.from({length:11},(_,i) => 'choice=C'+i).join('&')]) assert.equal(readNames(bad),null,bad);
  // A table from a spreadsheet can bring its own names.
  const read = text => { const found = pastedHeading(text); return found && (found.error ?? [found.names,found.table && readPaste(found.table,found.names).rows]); };
  const two = [{voter:'Ann',scores:[5,3]},{voter:'Bo',scores:[null,4]}], bare = two.map(({scores}) => ({voter:null,scores}));
  assert.deepEqual(read('Voter\tRocky Road\tTea\nAnn\t5\t3\nBo\t\t4\n'),[['Rocky Road','Tea'],two]);
  assert.deepEqual(read('\tRocky Road\tTea\nAnn\t5\t3\nBo\t\t4'),[['Rocky Road','Tea'],two]);
  assert.deepEqual(read('Rocky Road\tTea\nAnn\t5\t3\nBo\t\t4'),[['Rocky Road','Tea'],two]);
  assert.deepEqual(read('Rocky Road,Tea\n5,3\n,4'),[['Rocky Road','Tea'],bare]);
  assert.deepEqual(read('Rocky Road,Tea'),[['Rocky Road','Tea'],null]);
  assert.deepEqual(read(' Rocky Road  Tea\n          5    3\n          -    4'),[['Rocky Road','Tea'],bare]);
  assert.deepEqual(read('Voter  Rocky Road  Tea  Runoff vote\nAnn    5           3    Rocky Road\nBo     -           4    Tea\nTotal  5           7'),[['Rocky Road','Tea'],two]);
  for (const scores of [' 5    3',' -    3','Ann  5  3']) assert.equal(read(scores),null,scores);
  for (const scores of ['5\t3','Ann\t5\t3','Ann\t5\t','5','Tea','']) assert.equal(read(scores),null,scores);
  assert.match(read(Array.from({length:12},(_,i) => 'C'+i).join('\t')),/12 choices/);
  // The counter gives the same result under any names. A repeated or empty name still stops it.
  const twin = (names,rows) => { const {setup,finalists,winner,...rest} = practiceCount(count(names,rows,{rule:'STAR',lot_order:choicesFor(names).lotOrder}),rows); return {names:setup.candidates,lots:setup.tie_policy.lot_order,at:finalists.map(name => names.indexOf(name)),won:names.indexOf(winner),scores:rest.scores,by:rest.decidedBy,votes:rest.preferences}; };
  for (const rows of [[[5,3,0],[0,5,4]],[[5,5,0],[5,5,0]],[[5,0,0],[0,5,0],[0,0,5]],[[1,1,1]]]) {
    const {names,lots,...ours} = twin(own,rows), {names:_,lots:__,...theirs} = twin(flavorNames(3),rows);
    assert.deepEqual(ours,theirs);
    assert.deepEqual([names,lots],[own,choicesFor(own).lotOrder]);
  }
  assert.throws(() => count(['A b','A b'],[[5,3]],{rule:'STAR',lot_order:['A b','A b']}),/DUPLICATE_ID/);
  assert.throws(() => count(['A b',' '],[[5,3]],{rule:'STAR',lot_order:['A b',' ']}),/INVALID_ID/);
  console.log('Blank grid · '+fewest+' to '+most+' choices, with any names');
}

// play.html · The text is the count of Step by step: every star total, every runoff vote and the percentages. The bars and the pie show the same counts.
{
  const record = ({names,rows,lotOrder},ballots = rows) => practiceCount(count(names,ballots,{rule:'STAR',lot_order:lotOrder}),ballots);
  const lines = text => text.split('\n').map(line => line.trim().replace(/\s+/g,' '));
  for (const [key,scenario] of Object.entries(examples)) {
    const {names,rows} = scenario, report = record(scenario), view = glance(report), text = lines(reportText(report));
    assert.equal(Math.max(...view.scoring.map(({size}) => size)),1,key);
    for (const {name,n,size,out} of view.scoring) {
      const total = rows.reduce((sum,row) => sum+row[names.indexOf(name)],0);
      assert.equal(n,total,key);
      assert.equal(size,total/Math.max(...view.scoring.map(line => line.n)),key);
      assert.equal(out,!report.finalists.includes(name),key);
      assert.ok(text.some(line => line.startsWith(name+' — '+n+' — ')),key+' '+name);
    }
    // Shares of the stars possible don't add up to 100, so the scoring round has none.
    assert.ok(!reportText(report).split('[Automatic runoff]')[0].split('[Scoring round]')[1].includes('%'),key);
    const {votes,equal,expressed} = view.runoff, [a,b] = votes.map(({name}) => names.indexOf(name));
    assert.deepEqual(votes.map(({n}) => n),[rows.filter(row => row[a] > row[b]).length,rows.filter(row => row[b] > row[a]).length],key);
    // The winner leads the key, also after a tie.
    assert.equal(votes[0].name,report.winner,key);
    assert.ok(votes[0].n >= votes[1].n && votes[0].n+votes[1].n === expressed && expressed+(equal?.n ?? 0) === rows.length,key);
    assert.equal(votes[0].part+votes[1].part,1,key);
    // With Equal Support as a slice, the pie holds every ballot.
    assert.ok(Math.abs(votes[0].all.part+votes[1].all.part+(equal?.part ?? 0)-1) < 1e-9,key);
    for (const {n,all} of votes) assert.equal(all.part,n/rows.length,key);
    // The text has the runoff votes in rows, and the pie's percentages in one sentence below them.
    const second = text.slice(text.indexOf('[Automatic runoff]'));
    for (const {name,n,share} of votes) assert.ok(second.some(line => line.startsWith(name+' — '+n+' — ')) && second.some(line => line.includes(' with a preference') && line.includes(name+' '+share)),key+' '+name);
    assert.ok(text.includes('Equal Support — '+(equal?.n ?? 0)),key);
    assert.ok(!text.some(line => /undefined|NaN|null/.test(line)),key);
    // The text starts with the count and ends with the result. Other methods are in Step by step only.
    assert.equal(text[0],'[Scoring round]',key);
    assert.equal(text.filter(line => line.startsWith('[')).at(-1),'[Winner]',key);
    assert.ok(!text.some(line => /^Tabulating|^\[Runoff reversal/.test(line)) && !text.includes(names.join(', ')),key);
  }
  assert.equal(headline(record(examples.surprise)),'Vanilla wins 3 to 2');
  assert.equal(headline(record(examples.gelato)),'Coffee wins on total stars');
  assert.equal(headline(record(examples.first,[])),'No ballots yet');
  assert.equal(glance(record(examples.first,[])),null);
  assert.ok(reportText(record(examples.first,[])).includes('No ballots yet.'));
  // The two percentages add up to 100, and Equal Support is a count.
  // A tied row has the longest line, and the page adds a badge to it. Together they fit the 58 characters a 1440-pixel window shows.
  const badge = 9, tied = [...Array(9).fill([5,3,0]),...Array(9).fill([3,5,0]),...Array(4).fill([4,4,0])];
  const tiedText = reportText(record(examples.first,tied)), tiedRows = tiedText.slice(tiedText.indexOf('[Automatic runoff]')).split('\n').filter(line => /^ *(Chocolate|Vanilla|Equal Support) +—/.test(line)).slice(0,3);
  assert.deepEqual(tiedRows.map(line => line.trim().split(/ +— +/).slice(1).join(' ')),['9 Tied for 1st','9 Tied for 1st','4']);
  assert.ok(tiedRows.every(line => line.length+badge <= 58),tiedRows.join('\n'));
  assert.ok(tiedText.includes('\nOf the 18 ballots with a preference (22 in all) · '));
  // Nobody prefers a finalist. There is no percentage to give, so none is made up.
  const even = [[5,5,0],[3,3,1]], level = record(examples.first,even);
  assert.deepEqual(glance(level).runoff.votes.map(({share,part}) => [share,part]),[[null,0],[null,0]]);
  assert.equal(glance(level).runoff.equal.share,'100%');
  const evenText = reportText(level);
  assert.ok(!/NaN|null|unavailable|%/.test(evenText));
  assert.match(evenText,/^ +Equal Support  —  +2$/m);
  assert.match(reportText(record(examples.first,[[1,1,1]])),/^ +Equal Support  —  +1$/m);
  // A tie on the screen has the steps of Step by step: a heading and a rule, a row for each choice, and where it stands.
  const blocks = ({names,rows,lotOrder}) => reportText(record({names,rows,lotOrder})).trimEnd().split('\n\n').map(block => block.split('\n'));
  const ties = (scenario,round) => blocks(scenario).filter(([title]) => title.startsWith('['+round+' · '));
  const flavors = ['Dark','Rocky','Fudge','Vanilla','Mint','Berry'], drawnFirst = ['Fudge','Mint','Berry','Rocky','Dark','Vanilla'];
  // One ballot, and a runoff that ties on every count. He asked for these steps on the Lab's screen.
  assert.deepEqual(ties({names:flavors,rows:[[5,4,5,0,0,0]],lotOrder:drawnFirst},'Automatic runoff'),[
    ['[Automatic runoff · First tiebreaker]','Tie rule · the STAR Voting Library’s.','Compare the total stars. The finalist with more stars wins.','   Dark           —    5  —  Tied for 1st','   Fudge          —    5  —  Tied for 1st','There’s still a two-way tie for first.'],
    ['[Automatic runoff · Second tiebreaker]','Count the five-star ratings. More is better.','   Dark           —    1  —  Tied for 1st','   Fudge          —    1  —  Tied for 1st','There’s still a two-way tie for first.'],
    ['[Automatic runoff · The draw]','The ballots don’t break this tie, so the order drawn in advance decides.','Draw · Fudge, Mint, Berry, Rocky, Dark, Vanilla.','Still tied · Dark and Fudge.','Fudge wins by lot.']]);
  // The draw is set before the ballots, so its line has a band, and each name has its color.
  const drawLine = reportParts('Draw · Fudge, Mint.\nFudge comes before Mint.',flavors), fudge = choiceColor(flavors,'Fudge'), mint = choiceColor(flavors,'Mint');
  assert.deepEqual(drawLine,[['Draw · ','draw'],['Fudge','draw '+fudge],[', ','draw'],['Mint','draw '+mint],['.','draw'],['\n',''],['Fudge comes before Mint.','']]);
  assert.match(readFileSync(new URL('./play.css',import.meta.url),'utf8'),/pre \.draw\{background:#fff\}/);
  // The title of each round has a link to the Library's section about it.
  assert.deepEqual(Object.entries(roundPages).map(([title,page]) => [title,page.split('/01_STAR/01_Learn/the_count/')[1]]),
    [['[Scoring round]','STAR_Scoring_Round.html#what-the-round-does'],['[Automatic runoff]','STAR_Automatic_Runoff.html#first-the-whole-idea-on-one-ballot']]);
  // So does the line about BetterVoting's tie rule, which is there only when three or more tie for too few places.
  const [[twoRules,rulePage]] = Object.entries(rulePages), ruleLine = scenario => reportParts(reportText(record(scenario)),scenario.names).filter(([part]) => part.startsWith('Tie rule · '));
  assert.equal(rulePage.split('/01_STAR/01_Learn/')[1],'Tie_Breaking_STAR/three_way_tie_rules.html');
  for (const key of ['three1','three2']) assert.deepEqual(ruleLine(examples[key]),[[twoRules,'']],key);
  assert.deepEqual(ruleLine(examples.runoff1),[['Tie rule · the STAR Voting Library’s.','']]);
  // The runoff's draw doesn't print the order again, unless it is the first one used.
  const everyone = {names:flavors,rows:[[3,3,3,3,3,0]],lotOrder:drawnFirst};
  assert.deepEqual(ties(everyone,'Scoring round').at(-1),['[Scoring round · The draw]','The ballots don’t break this tie, so the order drawn in advance decides.','Draw · Fudge, Mint, Berry, Rocky, Dark, Vanilla.','Still tied · Dark, Rocky, Fudge, Vanilla, and Mint.','Fudge and Mint advance by lot.']);
  assert.deepEqual(ties(everyone,'Automatic runoff').at(-1).slice(1),['The ballots don’t break this tie, so the same draw decides.','Still tied · Fudge and Mint.','Fudge wins by lot.']);
  // Without a recorded draw, the order of the columns decides, and nothing says lot.
  const columns = countView(practiceCount(count(flavors,everyone.rows,{rule:'STAR'}),everyone.rows)).text;
  assert.match(columns,/\[Scoring round · Column order\]\nThe ballots don’t break this tie, so the order of the columns decides\.\nStill tied · .*\nDark and Rocky advance by column order\./);
  assert.doesNotMatch(columns,/by lot|Draw ·|drawn|undefined/);
  assert.deepEqual(ties(examples.three2,'Scoring round'),[['[Scoring round · First tiebreaker]','Tie rule · the STAR Voting Library’s. BetterVoting’s is different when three or more tie.','Compare the tied choices one on one.','The choice with the fewest matchups lost comes first.',
    '   Vanilla        —  0 lost  —  1st','   Chocolate      —  1 lost  —  Tied for 2nd','   Mint           —  1 lost  —  Tied for 2nd','Vanilla advances, but there’s still a two-way tie for second.',
    'Now compare only Chocolate and Mint, on the same ballots.','   Mint           —    2  —  2nd','   Chocolate      —    1  —  Out','   Equal Support  —    1','Vanilla and Mint advance.']]);
  assert.deepEqual(ties(examples.runoff1,'Automatic runoff').map(block => block.slice(-3)),[['   Chocolate      —    7  —  1st','   Vanilla        —    6  —  2nd','Chocolate wins.']]);
  assert.deepEqual(blocks(examples.first).map(([title]) => title),['[Scoring round]','[Automatic runoff]','[Winner]']);
  // The Lab's text and Step by step come from one place. They differ only in how long a row is.
  for (const [key,scenario] of Object.entries(examples)) {
    const report = record(scenario), short = countView(report), long = countView(report,true), places = {first:'1st',second:'2nd',third:'3rd',fourth:'4th',fifth:'5th',sixth:'6th',seventh:'7th'};
    if (!scenario.rows.length) { assert.deepEqual(short,long,key); continue; }
    const shorter = long.text.replace(/  —  (Tied for )?(\w+) place$/gm,(_,tie = '',place) => '  —  '+(tie ? tie+places[place] : places[place.toLowerCase()]));
    assert.equal(short.text,shorter,key);
    assert.deepEqual(short.marks,long.marks.map(one => ({...one,badge:one.badge.replace(' (Advances)','')})),key);
  }
  // Every small election with a tie. Whoever the steps say advances or wins is who the counter picked.
  let seen = 0;
  for (let n = 0; n < 4000; n++) {
    let x = n*2654435761%4294967296;
    const next = () => (x = (x*1103515245+12345)%2147483648)>>>16, size = 3+next()%3, names = flavors.slice(0,size);
    const rows = Array.from({length:1+next()%5},() => names.map(() => next()%6)), report = record({names,rows,lotOrder:drawnFirst.filter(name => names.includes(name))});
    if (!report.tieSteps) continue;
    seen++;
    const {scoring,runoff} = report.tieSteps, cutoff = [...report.scores].sort((a,b) => b-a)[1], who = steps => steps.flatMap(({through = []}) => through.map(i => names[i]));
    if (scoring.length) {
      const got = [...names.filter((_,i) => report.scores[i] > cutoff),...who(scoring),...report.drawnFinalists?.names ?? []];
      assert.deepEqual(got.sort(),[...report.finalists].sort(),JSON.stringify(rows));
    }
    if (runoff.length) assert.deepEqual(who(runoff),report.decidedBy === 'lot order' ? [] : [report.winner],JSON.stringify(rows));
    const text = reportText(report);
    // A row never wraps. Long sentences may, between two words.
    assert.ok(!/undefined|NaN|null|Head-to-head/.test(text) && text.split('\n').every(line => line.length+badge <= 58 || !line.includes('  —  ')),text);
  }
  assert.ok(seen > 500,'only '+seen+' ties');
  // The signs beside Step by step. ≠ is there exactly when that report has its part about other methods. The plus and the
  // minus need a choice that beats every other one on one, counted here again from the ballots.
  const marksOf = {};
  for (const [key,scenario] of [...Object.entries(examples),...Array.from({length:3000},(_,n) => {
    let x = (n+1)*2654435761%4294967296;
    const next = () => (x = (x*1103515245+12345)%2147483648)>>>16, names = flavors.slice(0,3+next()%3);
    // Every other election has no equal scores on a ballot. RCV-IRV needs an order, so the others often leave it undecided.
    const ballot = () => { const scores = [5,4,3,2,1,0]; return names.map(() => n%2 ? scores.splice(next()%scores.length,1)[0] : next()%6); };
    return ['random '+n,{names,rows:Array.from({length:2+next()%9},ballot),lotOrder:drawnFirst.filter(name => names.includes(name))}];
  })]) {
    const {names,rows} = scenario;
    if (!rows.length) continue;
    const report = record(scenario), shown = signs(report,rows), kinds = marksOf[key] = shown.map(({kind}) => kind), other = checkTables({names,rows,cells:rows},report).split('[Divergence from STAR')[1];
    assert.equal(kinds.includes('other'),!!other,key);
    const irv = other?.match(/^ RCV-IRV +(.+)$/m)?.[1], beats = names.find((_,i) => names.every((__,j) => i === j || rows.filter(row => row[i] > row[j]).length > rows.filter(row => row[j] > row[i]).length));
    assert.equal(kinds.includes('plus'),!!irv && irv === beats,key);
    assert.equal(kinds.includes('minus'),!!irv && report.winner === beats,key);
    for (const {words} of shown) assert.ok(!/undefined|null/.test(words),words);
  }
  assert.deepEqual([marksOf.love,marksOf.second,marksOf.rest,marksOf.first],[['other','plus'],['other','minus'],['other'],[]]);
  assert.ok(['plus','minus'].every(kind => Object.entries(marksOf).some(([key,kinds]) => key.startsWith('random') && kinds.includes(kind))));
  console.log('Lab · '+Object.keys(examples).length+' scenarios, text and bars agree');
}

// report-bv.html · The Lab's count, laid out like BetterVoting. The link carries the ballots both ways.
{
  const record = ({names,rows,lotOrder},ballots = rows) => practiceCount(count(names,ballots,{rule:'STAR',lot_order:lotOrder}),ballots);
  for (const [key,scenario] of Object.entries(examples)) {
    const {names,rows,lotOrder} = scenario, report = record(scenario), view = bvStyle(report), [winner,other,equal,all] = view.runoff;
    const link = bvReport('8wbwxg',scenario.title,names,lotOrder,rows), read = readBallots(link.slice(link.indexOf('#')));
    assert.deepEqual(read,{title:scenario.title,names,rows,lotOrder,id:'8wbwxg'},key);
    assert.equal(winner[0],report.winner,key);
    assert.deepEqual([winner[0],other[0]].sort(),[...report.finalists].sort(),key);
    // The finalists come first, and the one with more stars leads, even if the runoff reverses it.
    assert.deepEqual(view.scoring.slice(0,2).map(({name}) => name).sort(),[...report.finalists].sort(),key);
    assert.ok(view.scoring[0].n >= view.scoring[1].n,key);
    assert.deepEqual(view.scoring.map(({name}) => name).sort(),[...names].sort(),key);
    for (const {name,n} of view.scoring) assert.equal(n,rows.reduce((sum,row) => sum+row[names.indexOf(name)],0),key);
    assert.equal(winner[1]+other[1]+equal[1],all[1],key);
    assert.equal(all[1],rows.length,key);
  }
  assert.deepEqual(bvStyle(record(examples.surprise)).scoring.map(({name}) => name),['Chocolate','Vanilla','Mint']);
  assert.equal(bvStyle(record(examples.surprise)).pie[0].name,'Vanilla');
  // The same numbers as https://bettervoting.com/8wbwxg/results.
  const six = bvStyle(record(examples.six));
  assert.deepEqual(six.scoring.map(({name,n}) => name+' '+n),['Vanilla 24','Chocolate 19','Strawberry 14','Coffee 12','Mint 11','Peach 10']);
  assert.deepEqual(six.runoff,[['Vanilla',4,'57%','67%'],['Chocolate',2,'29%','33%'],['Equal Support',1,'14%',''],['Total',7,'100%','100%']]);
  assert.equal(six.equalShare,'1 of 7 voters (14.3%) gave equal support to the two finalists.');
  assert.deepEqual(six.pie.map(({name,n,label}) => name+' '+n+' '+label),['Vanilla 4 67%','Chocolate 2 33%']);
  // A flavor has one color, on this page and in the Lab, wherever it finishes.
  assert.deepEqual(six.pie.map(({color}) => color),['choice-1','choice-0']);
  {
    const colors = file => [...readFileSync(new URL(file,import.meta.url),'utf8').matchAll(/\.(choice-\w+)\{color:(#[^}]+)\}/g)].map(match => match.slice(1).join(' ')).sort();
    assert.ok(colors('./play.css').length > 9);
    assert.deepEqual(colors('./report-bv.css'),colors('./play.css'));
    assert.deepEqual(colors('./report.css'),colors('./play.css').map(line => line.split(';')[0]));
    assert.deepEqual(colors('./levels.css'),colors('./play.css'));
    assert.deepEqual(colors('./lab.css'),colors('./play.css'));
    // A flavor keeps its color in every scenario, and no two choices in a scenario share one.
    assert.deepEqual(['Chocolate','Vanilla','Mint','Strawberry'].map(name => choiceColor([name],name)),['choice-0','choice-1','choice-2','choice-3']);
    for (const {names} of [...Object.values(examples),{names:flavorNames(10)},{names:['Mint','Tea','Lime']}]) {
      const given = names.map(name => choiceColor(names,name));
      assert.equal(new Set(given).size,names.length,given.join());
      for (const color of given) assert.ok(colors('./play.css').some(line => line.startsWith(color+' ')),color);
    }
    // Every color reads on white and on the light background of the text report.
    const light = color => [1,3,5].map(i => parseInt(color.slice(i,i+2),16)/255).map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4).reduce((sum,v,i) => sum+v*[.2126,.7152,.0722][i],0);
    const back = file => readFileSync(new URL(file,import.meta.url),'utf8').match(/(?:#report|html)\{[^}]*background:(#\w{6})/)[1];
    assert.equal(back('./report.css'),back('./play.css'));
    for (const line of colors('./play.css')) assert.ok((light(back('./play.css'))+.05)/(light(line.split(' ')[1])+.05) >= 4.5,line);
    // Every color also reads on the gold of the winner and the purple of the other finalist, and so does each badge.
    const sheet = readFileSync(new URL('./report.css',import.meta.url),'utf8'), [,gold,purple] = sheet.match(/\n\.winner\{background:(#\w{6})\}\.finalist\{background:(#\w{6})\}/);
    for (const tint of [gold,purple]) for (const line of colors('./play.css')) assert.ok((light(tint)+.05)/(light(line.split(' ')[1])+.05) >= 4.5,tint+' '+line);
    const badges = [...sheet.matchAll(/\n\.(?:winner|finalist)::after[^{]*\{color:(#\w{6});background:(#\w{6})/g)];
    assert.equal(badges.length,2);
    for (const [,ink,paper] of badges) assert.ok((light(paper)+.05)/(light(ink)+.05) >= 4.5,ink);
  }
  // Names have a color only in rows with columns. A name inside another name or word stays whole, and a sentence stays plain.
  {
    const names = ['Mint','Mint tea','A+B'], text = '[Scoring round]\nMint has the most stars.\n     Mint  —    9  —  1st\n Mint tea  —    7  —  2nd\n      A+B  —    2  —  3rd\nPeppermint  —  1\n';
    assert.equal(reportParts(text,names).map(([part]) => part).join(''),text);
    assert.deepEqual(reportParts(text,names).filter(([,kind]) => kind),[['[Scoring round]','section'],['Mint','choice-2'],['Mint tea','choice-1'],['A+B','choice-0']]);
    assert.deepEqual(reportParts('  Mint  —  2\n',[]),[['  Mint  —  2',''],['\n','']]);
  }
  // The Lab's own rules. Every ballot counts, and three tied choices are compared head to head.
  // BetterVoting leaves out a ballot of equal scores and would send A and B to this runoff, so B would win.
  const three = {names:['A','B','C','D'],lotOrder:['D','B','A','C'],rows:[[0,1,3,3],[5,2,2,0],[1,3,4,1],[5,5,2,2]]}, tied = record(three);
  assert.equal(tied.winner,'C');
  assert.deepEqual([...tied.finalists].sort(),['B','C']);
  assert.equal(tiebreakNote(tied),'C and B advance on a tiebreak.');
  assert.equal(bvStyle(record(three,[...three.rows,[3,3,3,3]])).voters,5);
  const even = bvStyle(record(examples.first,[[5,5,0],[3,3,1]]));
  // With no preference on any ballot, the pie is one gray circle, and the line below says what follows.
  assert.deepEqual(even.pie.map(({name,text,part,label,color}) => [name,text,part,label,color]),[['Equal Support','2 ballots',1,'100%','equal']]);
  assert.equal(even.equalShare,'2 of 2 voters (100.0%) gave equal support to the two finalists. Neither gets a vote.');
  // The same numbers as a BetterVoting draft with these two ballots, 43w89p, read on 2026-12-26.
  const two = bvStyle(record(examples.first,[[5,2,0],[5,2,1]]));
  assert.deepEqual(two.runoff,[['Chocolate',2,'100%','100%'],['Vanilla',0,'0%','0%'],['Equal Support',0,'0%',''],['Total',2,'100%','100%']]);
  assert.deepEqual([two.equalShare,...two.pie.map(({label}) => label)],['0 of 2 voters (0.0%) gave equal support to the two finalists.','100%','0%']);
  // Choices that tie below the finalists follow the draw order, as in https://bettervoting.com/rkgtpk/results.
  const below = {names:['A','B','C','D'],lotOrder:['D','B','A','C'],rows:[[5,4,1,1],[4,5,1,1],[5,3,0,0]]};
  assert.deepEqual(bvStyle(record(below)).scoring.map(({name}) => name),['A','B','D','C']);
  // BetterVoting's Total leaves out a ballot of equal scores, so the page says so.
  assert.equal(leftOut(examples.six.rows),'');
  assert.equal(leftOut([[5,2,0],[3,3,3]]),'1 ballot gives every choice the same score. The Lab counts it as Equal Support. BetterVoting leaves it out, so its Total would be 1.');
  assert.match(leftOut([[0,0],[3,3]]),/^2 ballots give .* leaves them out, so it would show no result\.$/);
  assert.deepEqual(even.runoff.map(row => row[3]),['—','—','','—']);
  assert.ok(!/NaN|undefined|null/.test(JSON.stringify([even.runoff,even.scoring])));
  assert.equal(bvStyle(record(examples.first,[[0,0,0]])).scoring[0].size,0);
  for (const bad of ['','#','#rows=52&choice=A&choice=B','#rows=529&choice=A&choice=B&draw=0.1','#rows=5&choice=A&choice=B&draw=0.1','#rows=59&choice=A&choice=B&draw=0.1','#rows=52&choice=A&choice=A&draw=0.1','#rows=52&choice=A&choice=B&draw=0.0','#rows=52&choice=A&choice=B&draw=0.7']) assert.equal(readBallots(bad),null,bad);
  assert.equal(readBallots('#rows=52&choice=A&choice=B&draw=0.1&bv=../x').id,null);
  const page = readFileSync(new URL('../report-bv.html',import.meta.url),'utf8'), code = readFileSync(new URL('./report-bv.mjs',import.meta.url),'utf8');
  for (const [,id] of code.matchAll(/\bel\('([\w-]+)'\)/g)) assert.ok(page.includes('id="'+id+'"'),id);
  // A tied page still says who wins. Only the rule changes when switching views.
  for (const mode of ['library','bv','compare']) assert.ok(page.includes('data-rule="'+mode+'"'));
  assert.ok(code.includes('headline(report)'));
  const read = hash => compareStar(readReport(hash),run);
  const hash = '#rows=111100&choice=Dark&choice=Rocky&choice=Fudge&choice=Vanilla&choice=Mint&choice=Berry&draw=2.4.5.1.0.3';
  const one = read(hash);
  for (const r of [one.library,one.bv]) {
    assert.deepEqual(r.scores,[1,1,1,1,0,0]);
    assert.deepEqual(r.finalists,['Fudge','Rocky']);
    assert.deepEqual(r.preferences,[0,0,1]);
    assert.equal(headline(r),'Fudge wins by lot');
    assert.match(scoreExplanation(r).join(' '),/skips Mint and Berry.*Fudge and Rocky come first/);
    assert.match(runoffExplanation(r),/Runoff tied 0–0/);
    assert.deepEqual(bvStyle(r).pie.map(p=>p.label),['100%']);
  }
  assert.equal(one.library.steps[0].kind,'lost');
  assert.equal(one.bv.steps[0].kind,'fives');
  // A changed saved draw is used by each rule. Blanks count as zero.
  const swapped = read(hash.replace('111100','1111--').replace('2.4.5.1.0.3','1.4.5.2.0.3'));
  for (const r of Object.values(swapped)) assert.equal(r.winner,'Rocky');
  // BV2389. All three have ten stars. Vanilla has no losses, Chocolate has two
  // fives and Mint has one. Recount the new pair instead of relabeling a chart.
  const {library,bv} = compareStar(examples.three2,run);
  assert.deepEqual([library.finalists,library.preferences,library.winner],[['Vanilla','Mint'],[2,1,1],'Vanilla']);
  assert.deepEqual([bv.finalists,bv.preferences,bv.winner],[['Chocolate','Mint'],[1,2,1],'Mint']);
  assert.deepEqual(bvStyle(bv).runoff[0],['Mint',2,'50%','67%']);
  assert.match(scoreExplanation(bv).join(' '),/Chocolate 2, Vanilla 0, Mint 1/);
  assert.deepEqual(bvStyle(library).pie.map(p=>p.name),['Vanilla','Mint']);
  assert.deepEqual(examples.three2.rows.map(row => ['library','bv'].map(rule => ballotVote({library,bv},rule,row))),
    [['Equal Support','Mint'],['Vanilla','Mint'],['Vanilla','Chocolate'],['Mint','Equal Support']]);
  // Only one place open. The certain leader cannot be displaced by the draw.
  const cutoff = read('#rows=51110&choice=A&choice=B&choice=C&choice=D&choice=E&draw=3.2.1.0.4');
  for (const r of Object.values(cutoff)) assert.deepEqual(r.finalists,['A','D']);
  const mixed = read('#rows=555.110&choice=A&choice=B&choice=C&draw=0.1.2');
  assert.deepEqual([mixed.library.scores,mixed.library.preferences],[[6,6,5],[0,0,2]]);
  assert.deepEqual([mixed.bv.scores,mixed.bv.preferences],[[1,1,0],[0,0,1]]);
  assert.equal(ballotVote(mixed,'bv',[5,5,5]),'Excluded');
  assert.equal(ballotVote(mixed,'bv',[1,1,0]),'Equal Support');
  assert.equal(ballotVote(mixed,'library',[5,5,5]),'Equal Support');
  const empty = read('#rows=555.000&choice=A&choice=B&choice=C&draw=0.1.2');
  assert.equal(empty.bv,null);
  assert.equal(empty.library.counted,2);
  for (const example of Object.values(examples)) {
    const {library,bv} = compareStar(example,run);
    assert.equal(library.winner,record(example).winner);
    for (const r of [library,bv].filter(Boolean)) {
      assert.equal(r.preferences.reduce((a,b) => a+b),r.counted);
      assert.doesNotMatch(scoreExplanation(r).join(' ')+runoffExplanation(r),/NaN|undefined|null/);
    }
  }
  console.log('Report à la BV · '+Object.keys(examples).length+' scenarios');
}

// Step by step and its YAML file. A link brings the ballots, blanks and voters back, and both agree with the count.
{
  const page = (given) => { const link = fullLink(given,voterName); return readReport(link.slice(link.indexOf('#'))); };
  const file = given => yamlReport(given,practiceCount(count(given.names,given.rows,{rule:'STAR',lot_order:given.lotOrder}),given.rows));
  for (const [key,{title,names,lotOrder,rows,betterVotingId}] of Object.entries(examples)) {
    const given = page({title,names,lotOrder,cells:rows,voters:rows.map((_,i) => voterName(i)),id:betterVotingId}), text = file(given);
    assert.deepEqual([given.title,given.names,given.lotOrder,given.cells,given.rows,given.id],[title,names,lotOrder,rows,rows,betterVotingId ?? null],key);
    assert.deepEqual(given.voters,rows.map((_,i) => voterName(i)),key);
    const report = practiceCount(count(names,rows,{rule:'STAR',lot_order:lotOrder}),rows);
    names.forEach((name,i) => assert.match(text,new RegExp('\n      '+name+': +'+report.scores[i]+' '),key));
    report.finalists.forEach((name,i) => assert.match(text,new RegExp('\n      '+name+': +\\{votes: +'+report.preferences[i]+','),key));
    assert.ok(text.includes('\nexpected_winners: ["'+report.winner+'"]\n') && text.includes('\n    winner: '+report.winner+'\n'),key);
    assert.equal(text.match(/      - \{[^{}]+Equal Support: \d+\}/g).length,names.length*(names.length-1)/2,key);
    assert.ok(text.includes('\n    stars: same\n    runoff_votes: same\n') && !/undefined|NaN|\bnull\b|DIFFERENT|\t| \n/.test(text),key);
    assert.ok(text.split('\n').every(line => line.length <= 160),key);
    // The page itself. Winner first, then every number, and other methods last, only if they elect somebody else.
    const shown = lhReport(given,report), {count:told,tables} = shown, all = lhText(shown), robin = methods(report,rows);
    assert.ok(all.startsWith(title+'\n'+shown.result+'\n') && !/undefined|NaN|\bnull\b|DIFFERENT|\t| \n/.test(all),key);
    assert.deepEqual(shown.ballots.total,['Total',...report.scores,''],key);
    // Each voter's runoff vote. Together they are the runoff.
    assert.deepEqual([...report.finalists,'Equal Support'].map(name => shown.ballots.body.filter(row => row.at(-1) === name).length),report.preferences,key);
    // It warns where BetterVoting's tie rule differs.
    if (examples[key]) assert.equal(told.includes('BetterVoting’s is different'),['three1','three2','worst'].includes(key),key);
    // The matrix explains the runoff's cell, with the runoff's own numbers. Every other cell reads the same way.
    const [a,b] = [report.winner,report.finalists.find(name => name !== report.winner)], [x,y,equal] = report.finalists[0] === a ? report.preferences : [report.preferences[1],report.preferences[0],report.preferences[2]];
    const ballots = n => n+(n === 1 ? ' ballot' : ' ballots');
    assert.equal(tables.split('How to read a cell · ').length,2,key);
    assert.ok(tables.includes('\nHow to read a cell · Row '+a+', column '+b+' is '+[x,equal,y].join('–')+'.\n   '+ballots(x)+' scored '+a+' higher.\n   '+ballots(equal)+' scored both the same (Equal Support).\n   '+ballots(y)+' scored '+b+' higher.\n\n'),key);
    const grid = tables.slice(tables.indexOf(runoffCell(given,report))+runoffCell(given,report).length).split('\nBeats every')[0].match(/\d+–\d+–\d+/g);
    assert.deepEqual(names.flatMap((_,i) => names.flatMap((__,j) => i === j ? [] : [readCell(given,i,j).split('\n')[0].match(/ is (.+)\.$/)[1]])),grid,key);
    // The percentages say how many ballots they leave out.
    if (x+y) assert.ok(told.includes((equal ? 'Of the '+(x+y)+(x+y === 1 ? ' ballot' : ' ballots')+' with a preference ('+rows.length+' in all) · ' : rows.length+(rows.length === 1 ? ' ballot' : ' ballots')+' with a preference · ')+a+' '),key);
    const others = [robin.approval[0],robin.plurality,robin.irv,robin.robin,robin.schulze].filter(({winner}) => names.includes(winner) && winner !== report.winner), last = tables.split(/\n\n(?=\[)/).at(-1);
    assert.equal(tables.includes('[Divergence from STAR'),others.length > 0,key);
    if (others.length) assert.ok(last.startsWith('[Divergence from STAR') && others.every(({winner}) => last.includes('  '+winner+'\n')),key);
    const painted = reportParts(told,names), section = painted.findIndex(([part]) => part === '[Automatic runoff]');
    assert.equal(painted.map(([part]) => part).join(''),told,key);
    assert.equal(painted[section][1],'section',key);
    // Each round's title is there once, so it has one link. The rule under it is plain text.
    for (const title of Object.keys(roundPages)) assert.equal(painted.filter(([part,kind]) => part === title && kind === 'section').length,1,key+' '+title);
    assert.ok(painted.some(([part,kind]) => part === 'Each ballot gives one vote to the finalist it scored higher.' && !kind),key);
    // Each finalist's row has the color of its bar.
    for (const name of report.finalists) assert.ok(painted.slice(section).some(([part,kind],i,rest) => part === name && kind === choiceColor(names,name) && /^ *  —  /.test(rest[i+1][0])),key+' '+name);
    // The page only adds color.
    assert.equal(parts(text).map(([part]) => part).join(''),text,key);
    // The file lists another method only when it elects somebody else.
    const listed = {'Score Voting':robin.score,...Object.fromEntries(robin.approval.map(row => ['Approval Voting if '+row.label+' mean yes',row])),Plurality:robin.plurality,'RCV-IRV':robin.irv,'Ranked Robin':robin.robin,Schulze:robin.schulze};
    const elsewhere = Object.keys(listed).filter(method => names.includes(listed[method].winner) && listed[method].winner !== report.winner);
    assert.deepEqual([...text.matchAll(/\n    ([A-Z][^:\n]*):\n      winner: (.+)/g)].map(([,method,who]) => [method,who]),elsewhere.map(method => [method,listed[method].winner]),key);
    assert.equal(text.includes('\n  other_methods:'),elsewhere.length > 0,key);
    for (const heading of ['lab_report','stars',...elsewhere.length ? ['other_methods',elsewhere[0]] : []]) assert.ok(parts(text).some(([part,kind]) => kind === 'section' && part.trim() === heading+':'),key+' '+heading);
  }
  // A saved six-flavor report keeps its own labels. A fresh blank grid uses Berry.
  for (const last of ['Strawberry','Berry']) {
    const names = ['Dark','Rocky','Fudge','Vanilla','Mint',last], cells = [[5,5,5,5,5,1],[3,3,3,3,3,2]];
    const given = page({title:'Blank grid',...choicesFor(names),cells,voters:['Abby','Ben']});
    const report = practiceCount(count(names,cells,{rule:'STAR',lot_order:given.lotOrder}),cells);
    assert.deepEqual([report.finalists,report.preferences,report.winner],[['Fudge','Mint'],[0,0,2],'Fudge']);
    const shown = lhReport(given,report), {head,body,total} = shown.ballots;
    assert.deepEqual(head,['Voter',...names,'Runoff vote']);
    assert.deepEqual(body,[['Abby',...cells[0],'Equal Support'],['Ben',...cells[1],'Equal Support']]);
    assert.deepEqual(total,['Total',8,8,8,8,8,3,'']);
    // In the monospaced copy the center of each digit is within half a character of the heading's center.
    const [heading,...rows] = lhText(shown).split('\n\n').find(block => block.startsWith(' Voter ')).split('\n');
    assert.equal(rows.length,3);
    for (const line of rows) {
      const digits = [...line.matchAll(/\d+/g)];
      assert.equal(digits.length,names.length);
      names.forEach((name,i) => assert.ok(Math.abs(digits[i].index - heading.indexOf(name) - (name.length-1)/2) <= .5,name));
    }
    assert.ok(file(given).includes('  '+names.join(',')+'\n'));
  }
  // Two equal ballots and one for the column.
  const three = page({title:'',names:['Dark','Rocky','Fudge','Vanilla','Mint','Berry'],lotOrder:['Fudge','Mint','Berry','Rocky','Dark','Vanilla'],cells:[[3,3,4,4,1,1],[3,2,0,0,0,0],[5,2,1,4,0,3]],voters:['Abby','Ben','Cara'],id:null});
  assert.equal(readCell(three,2,3),'How to read a cell · Row Fudge, column Vanilla is 0–2–1.\n   0 ballots scored Fudge higher.\n   2 ballots scored both the same (Equal Support).\n   1 ballot scored Vanilla higher.');
  const blanks = {title:'',names:['No','2 scoops','Mint, dark: "best"'],lotOrder:['2 scoops','No','Mint, dark: "best"'],cells:[[5,null,0],[null,3,3]],voters:['J. Lee: "no" #1','Voter 27'],id:null}, given = page(blanks), text = file(given);
  assert.deepEqual([given.cells,given.rows,given.voters],[blanks.cells,[[5,0,0],[0,3,3]],blanks.voters]);
  for (const line of ['  5,-,0   # J. Lee: "no" #1','  -,3,3   # Voter 27','  ballots: {counted: 2, with_a_blank: 2, all_zeros: 0}','election_title: "Practice ballots"','  - {code: C3, name: "Mint, dark: \\"best\\""}','  C1,C2,C3']) assert.ok(text.includes('\n'+line+'\n'),line);
  const people = lhText(lhReport(given,practiceCount(count(given.names,given.rows,{rule:'STAR',lot_order:given.lotOrder}),given.rows)));
  for (const line of ['2 ballots. 5 is best and 0 is worst. A dash is a blank and counts as 0.',' J. Lee: "no" #1   5      -              0          No',' Voter 27          -      3              3          2 scoops']) assert.ok(people.includes('\n'+line),line+'\n'+people);
  assert.match(people,/  Blank  Stars  Average  Median\n/);
  // The report explains the median, also for an even number of ballots.
  assert.ok(people.includes('\nMedian · line up a choice’s scores from lowest to highest\nand go halfway between the two middle ones.\n'),people);
  const friends = page({title:'',names:['Chocolate','Vanilla'],lotOrder:['Vanilla','Chocolate'],cells:[[5,3],[0,3],[3,5]],voters:['Abby','Ben','Cara'],id:null});
  assert.ok(lhText(lhReport(friends,practiceCount(count(friends.names,friends.rows,{rule:'STAR',lot_order:friends.lotOrder}),friends.rows))).includes('\nMedian · line up a choice’s scores from lowest to highest\nand take the middle one.\n'));
  assert.deepEqual(['Mint','Dark Chocolate','No','y','2 scoops','a: b','A, B','Côte d’Or'].map(word),['Mint','Dark Chocolate','"No"','"y"','"2 scoops"','"a: b"','"A, B"','Côte d’Or']);
  for (const bad of ['','#rows=5-&choice=A','#rows=5-&choice=A&choice=Equal+Support&draw=0.1','#rows=5x&choice=A&choice=B&draw=0.1']) assert.equal(readReport(bad),null,bad);
  // Earlier links to the Full report open the same ballots in Step by step.
  const moved = readFileSync(new URL('../report.html',import.meta.url),'utf8');
  assert.ok(moved.includes("location.replace('report-style.html'+location.search+location.hash)") && !moved.includes('type="module"'));
  console.log('Report file · '+Object.keys(examples).length+' scenarios');
}

// report-style.html · Step by step. The Lab's link opens the same ballots, and the report has the same count.
{
  const flavors = ['Dark','Rocky','Fudge','Vanilla','Mint','Berry'], draw = ['Fudge','Mint','Berry','Rocky','Dark','Vanilla'];
  const make = ({title = '',names,lotOrder,rows}) => { const given = {title,names,lotOrder,rows,cells:rows,voters:rows.map((_,i) => voterName(i)),id:null}; return [given,practiceCount(count(names,rows,{rule:'STAR',lot_order:lotOrder}),rows)]; };
  const told = example => lhText(lhReport(...make(example)));
  const cases = Object.values(examples);
  // Many small elections with ties in either round.
  for (let n = 0; n < 1500; n++) {
    let x = n*2654435761%4294967296;
    const next = () => (x = (x*1103515245+12345)%2147483648)>>>16, names = flavors.slice(0,2+next()%5);
    cases.push({names,lotOrder:draw.filter(name => names.includes(name)),rows:Array.from({length:1+next()%4},() => names.map(() => next()%6))});
  }
  let ties = 0;
  for (const example of cases) {
    const [given,report] = make(example), at = JSON.stringify(example.rows), {names} = example, [x,y,equal] = report.preferences;
    ties += !!report.tiebreaks;
    const long = lhText(lhReport(given,report)), rounds = long.slice(long.indexOf('[Scoring round]'));
    assert.ok(!/undefined|NaN|\bnull\b|\[object|  ·|\.\.|\ba [ei]/.test(long) && long.includes(headline(report)),at+'\n'+long);
    names.forEach((name,i) => {
      assert.match(rounds,new RegExp('\\n   '+name+' +—  +'+report.scores[i]+'  —  '),at);
    });
    // The marks. Each finalist advances once, at the step that decides it, and not at all if the draw did. The winner's
    // badge works the same way. One sentence settles the scoring round. The badges are never in the text.
    const {count:words,marks,roles,tables} = lhReport(given,report), lines = words.split('\n'), who = line => line.trim().split(/ {2,}—/)[0], other = report.finalists.find(name => name !== report.winner);
    const marked = badge => marks.filter(one => one.badge === badge).map(one => who(lines[one.at])), step = one => lines.slice(0,one.at).findLast(line => /^\[/.test(line));
    assert.deepEqual(roles,names.map(name => name === report.winner ? 'winner' : name === other ? 'finalist' : ''),at);
    for (const {role,at:n} of marks) if (role === 'winner' || role === 'finalist') assert.equal(who(lines[n]),role === 'winner' ? report.winner : other,at);
    const byLot = report.drawnFinalists?.by === 'by lot' ? report.drawnFinalists.names : [];
    assert.deepEqual(marked('Finalist (Advances)').sort(),report.finalists.filter(name => !byLot.includes(name)).sort(),at);
    assert.deepEqual(marked('Winner'),report.decidedBy === 'lot order' ? [] : [report.winner],at);
    // Two tied choices advance together only if they are the only two tied for first. The rows around a line are one comparison.
    const comparison = n => { let [from,to] = [n,n]; while (lines[from-1].includes('  —  ')) from--; while (lines[to+1].includes('  —  ')) to++; return lines.slice(from,to+1); };
    for (const {badge,at:n} of marks) if (badge) {
      assert.ok(step({at:n}).startsWith(badge === 'Finalist (Advances)' ? '[Scoring round' : '[Automatic runoff'),at+'\n'+words);
      if (badge !== 'Finalist' && lines[n].includes('Tied for')) assert.equal(badge === 'Winner' ? 0 : comparison(n).filter(line => line.endsWith('Tied for first place')).length,2,at+'\n'+words);
    }
    const settled = marks.filter(({role}) => role === 'settled').map(one => lines[one.at]);
    assert.ok(settled.length === 1 && / advances?( by lot)?\.$/.test(settled[0]) && (byLot.length === 1 || report.finalists.every(name => settled[0].includes(name))),at+settled);
    assert.deepEqual([marks.at(-1).role,lines[marks.at(-1).at]],['elected',report.winner],at);
    assert.ok(!/Finalist|\(Winner\)|✓|🏆/.test(words+tables),at);
    report.finalists.forEach((name,i) => {
      assert.match(rounds.split('[Automatic runoff]')[1],new RegExp('\\n   '+name+' +—  +'+[x,y][i]+'  —  '),at);
    });
    assert.match(rounds.split('[Automatic runoff]')[1],new RegExp('\\n   Equal Support +—  +'+equal+'\\n'),at);
    // The count runs through to the winner. The tables for checking it come after that.
    assert.ok(long.includes('\n\n[Winner]\n'+report.winner+'\n\n[Preference matrix]\n'),at);
    assert.deepEqual([...long.matchAll(/^\[(Ballots|Scoring round|Automatic runoff|Winner|Preference matrix|Score distribution)\]$/gm)].map(([,name]) => name),['Ballots','Scoring round','Automatic runoff','Winner','Preference matrix','Score distribution'],at);
    // It says so when the draw decided, and only then.
    const lot = report.decidedBy === 'lot order' || report.drawnFinalists?.by === 'by lot';
    assert.equal(long.includes('· The draw]'),lot,at);
    // One draw can decide both rounds. Step by step prints its order once, and the second time says that it is the same draw.
    const draws = long.split('· The draw]').length-1;
    assert.deepEqual([long.split('Draw · ').length-1,long.split('so the same draw decides').length-1],[draws ? 1 : 0,draws > 1 ? 1 : 0],at);
    // The first tie says whose rule breaks it. A count without a tie doesn't mention one.
    assert.equal(long.split('\nTie rule · the STAR Voting Library’s.').length-1,report.tiebreaks ? 1 : 0,at);
    // Whenever the draw decided, each report has the whole order, not only the tied choices.
    const order = example.lotOrder.join(', ');
    if (lot) for (const text of [long,drawLine(report),reportText(report,given.rows)]) assert.ok(text.includes(order),order+at+'\n'+text);
    else assert.equal(drawLine(report),'',at);
  }
  assert.ok(ties > 300,'only '+ties+' ties');
  const long = told({names:['Chocolate','Vanilla','Mint'],lotOrder:['Chocolate','Vanilla','Mint'],rows:[[0,1,1],[0,2,1],[5,4,3],[5,3,5]]});
  assert.ok(long.includes(`[Scoring round · First tiebreaker]
Tie rule · the STAR Voting Library’s. BetterVoting’s is different when three or more tie.
Compare the tied choices one on one.
The choice with the fewest matchups lost comes first.
   Vanilla        —  0 lost  —  First place
   Chocolate      —  1 lost  —  Tied for second place
   Mint           —  1 lost  —  Tied for second place
Vanilla advances, but there’s still a two-way tie for second.
Now compare only Chocolate and Mint, on the same ballots.
   Mint           —    2  —  Second place
   Chocolate      —    1  —  Out
   Equal Support  —    1
Vanilla and Mint advance.
`),long);
  assert.ok(long.includes('\n[Ballots]\n4 ballots. 5 is best and 0 is worst.\n'));
  const eight = [...'ABCDEFGH'];
  assert.ok(told({names:eight,lotOrder:eight,rows:[eight.map(() => 2)]}).includes('There’s still an eight-way tie for first.'));
  // A blank on the screen stays a blank in the report.
  const hash = '#title=Mine&rows=1111--&choice='+flavors.join('&choice=')+'&draw=2.4.5.1.0.3', page = readFileSync(new URL('../report-style.html',import.meta.url),'utf8'), code = readFileSync(new URL('./report-style.mjs',import.meta.url),'utf8');
  const given = readReport(hash), mine = lhText(lhReport(given,make(given)[1]));
  assert.match(mine,/\n Abby +1 +1 +1 +1 +- +- +Equal Support\n/);
  // The ballots can be pasted back, with or without their heading.
  const lines = mine.split('\n'), top = lines.findIndex(line => /^ Voter/.test(line)), own = [1,1,1,1,null,null];
  for (const text of [lines[top+1],lines.slice(top,lines.indexOf('',top)).join('\n')]) assert.deepEqual(readPaste(text,given.names).rows.map(({scores}) => scores),[own],text);
  // The report ends with its own address, whole and on one line, and it opens the same ballots.
  const link = 'https://masiarek.github.io/star-secure-spec/phase1/report-style.html'+hash, copied = lhText(lhReport(given,make(given)[1]),link);
  assert.equal(copied,mine+'\n[Link to this report]\n'+link+'\n');
  assert.deepEqual(readReport(new URL(copied.trimEnd().split('\n').at(-1)).hash),given);
  assert.ok(page.indexOf('id="address"') > page.lastIndexOf('</pre>') && page.indexOf('id="address"') > page.indexOf('id="links"'));
  // BetterVoting's rules get a line at the top only if they elect somebody else. The comparison is below only if
  // the two counts differ, and without any link its heading goes too.
  assert.ok(code.includes("el('other').hidden = bv?.winner === ours.winner;") && code.includes("[differ && 'report-bv.html?rule=compare'+location.hash,"));
  assert.ok(code.includes('otherCounts(given.id,bv !== ours)') && code.includes("el('again').hidden = !links.length;"));
  // The commentaries on who is the better winner. Each is about one scenario, so the link needs that scenario's ID.
  const commented = Object.entries(examples).filter(([,{commentary}]) => commentary);
  assert.deepEqual(commented.map(([key]) => key).sort(),['chocolate','love','lunch','party','pets','rest','second','surprise']);
  for (const [key,{commentary,betterVotingId}] of commented) {
    assert.ok(/^[\w/]+\.html(#[\w-]+)?$/.test(commentary) && (key === 'chocolate' || commentary.includes('_'+betterVotingId+'_')),key);
    assert.equal(Object.values(examples).filter(item => item.betterVotingId === betterVotingId).length,1,key);
  }
  assert.ok(code.includes("scenario(given.id)?.commentary") && code.includes("el('better').hidden = !commentary;"));
  // Elections where the methods disagree stand in a section of their own, on every report.
  const methods = page.slice(page.indexOf('id="methods"'),page.indexOf('<footer>'));
  assert.deepEqual([...methods.matchAll(/bettervoting\.com\/(\w{6})\/results"/g)].map(([,id]) => id),['rwmmxr','ykjjhy','dyxrbr','v8r66y']);
  let same = 0;
  for (const {names,rows,lotOrder} of cases) {
    const {library,bv} = compareStar({names,rows,lotOrder},run), totals = names.map((_,i) => rows.reduce((sum,row) => sum+row[i],0)), at = [...totals].sort((x,y) => y-x)[1];
    // They part ways when three or more tie for too few places, or a ballot scores every choice the same.
    const differ = totals.filter(n => n === at).length > 2 || rows.some(row => row.every(n => n === row[0]));
    assert.equal(bv !== library,differ,JSON.stringify(rows));
    same += !differ;
  }
  assert.ok(same > 100 && cases.length-same > 100,same+' of '+cases.length+' the same');
  const differs = rows => { const {library,bv} = compareStar(readReport('#rows='+rows+'&choice='+flavors.join('&choice=')+'&draw=2.4.5.1.0.3'),run); return bv !== library; };
  assert.deepEqual(['1134--.211132','111100','555555'].map(differs),[false,true,true]);
  for (const [,id] of code.matchAll(/\bel\('([\w-]+)'\)/g)) assert.ok(page.includes('id="'+id+'"'),id);
  console.log('Step by step · '+cases.length+' elections, '+ties+' ties');
}

// play.html · The Lab's address keeps changed ballots, so a saved link opens them again.
{
  const blank = choicesFor(flavorNames(3)), all = {...examples,blank:{...blank,rows:[]}}, usual = rows => rows.map((_,i) => voterName(i));
  for (const [key,example] of Object.entries(all)) {
    const {names,lotOrder,rows} = example, changed = [names.map((_,i) => i ? null : 4),...rows,names.map((_,i) => (i*2)%6)];
    // The scenario's own ballots need no copy in the address.
    assert.equal(ballotsHash(example,rows,usual(rows),voterName),'',key);
    assert.equal(ballotsHash(example,[],[],voterName),'',key);
    const link = ballotsHash(example,changed,usual(changed),voterName);
    assert.ok(link.startsWith('#rows=4-') && !/title=|voter=|bv=/.test(link),key);
    assert.deepEqual(linkedBallots(link,example,100),{names,lotOrder,ballots:changed,voters:usual(changed)},key);
    // The page sees the same address that it wrote.
    const url = new URL('https://example.org/play.html?scenario='+key);
    url.hash = link;
    assert.equal(new URL(url.href).hash,link,key);
  }
  // The scores from the question that asked for this link. Pear wins by the draw order in it.
  // The layout comes back: what was hidden, and the open ballot by its place.
  for (const hide of [[],['text'],['graph'],['text','graph']]) for (const ballot of [-1,0,6]) for (const noEqual of [false,true]) {
    const search = '?scenario=one'+layoutLink({contains:name => name === 'equal-out' ? noEqual : hide.includes(name.slice(3))},ballot);
    assert.deepEqual(linkedLayout(search),{hide,noEqual,ballot},search);
    if (!hide.length && ballot < 0 && !noEqual) assert.equal(search,'?scenario=one');
  }
  assert.deepEqual(linkedLayout('?scenario=one&hide=all,text&ballot=x'),{hide:['text'],noEqual:false,ballot:-1});
  const {fruit} = examples, pear = [[5,4,3],[3,5,4],[4,3,5]], link = ballotsHash(fruit,pear,usual(pear),voterName);
  assert.equal(link,'#rows=543.354.435&choice=Apple&choice=Mango&choice=Pear&draw=2.0.1');
  const {ballots} = linkedBallots(link,fruit,100);
  assert.equal(practiceCount(count(fruit.names,ballots,{rule:'STAR',lot_order:fruit.lotOrder}),ballots).winner,'Pear');
  // Other voters keep their names, and so do your own choices.
  const some = ballotsHash(fruit,fruit.rows,['Ann & Bo','#3','J. Lee'].slice(0,fruit.rows.length),voterName);
  assert.deepEqual(linkedBallots(some,fruit,100).voters,['Ann & Bo','#3','J. Lee'].slice(0,fruit.rows.length));
  const own = {...choicesFor(['Rocky Road','Tea & milk','C#']),rows:[]}, mine = ballotsHash(own,[[5,null,0]],['Abby'],voterName);
  assert.deepEqual(readNames(mine),own.names);
  assert.deepEqual(linkedBallots(mine,own,100).ballots,[[5,null,0]]);
  // A link that can’t be used says so, also one for other choices or another draw. A link without ballots is an ordinary one.
  for (const bad of ['#rows=','#rows=54.3','#rows=549&choice=Apple&choice=Mango&choice=Pear&draw=2.0.1',link.replace('Pear','Plum'),link.replace('2.0.1','0.1.2'),link.replace('543','543.'.repeat(100)+'543')]) assert.deepEqual(Object.keys(linkedBallots(bad,fruit,100)),['error'],bad.slice(0,60));
  assert.ok(linkedBallots(link,undefined,100).error);
  for (const none of ['','#compare','#choice=Tea&choice=Milk']) assert.equal(linkedBallots(none,fruit,100),null,none);
  console.log('Lab link · '+Object.keys(all).length+' scenarios');
}

// The Library Hub opens the Five friends example with the learner in row 6.
// This is a public link. Keep its scores, choice order and draw compatible.
{
  const link = new URL('https://masiarek.github.io/star-secure-spec/phase1/play.html?scenario=first&ballot=6#rows=520.521.152.415.250.154&choice=Chocolate&choice=Vanilla&choice=Mint&draw=2.1.0');
  const example = examples[link.searchParams.get('scenario')];
  const {ballots,names,lotOrder} = linkedBallots(link.hash,example,100);
  assert.deepEqual(ballots,[...example.rows,[1,5,4]]);
  assert.equal(linkedLayout(link.search).ballot,5);
  const report = practiceCount(count(names,ballots,{rule:'STAR',lot_order:lotOrder}),ballots);
  assert.deepEqual(report.scores,[18,20,12]);
  assert.deepEqual(report.preferences,[3,3,0]);
  assert.equal(report.winner,'Vanilla');
  assert.equal(report.decidedBy,'total stars');
}

// The story under the ballots. Every number in it has to match the count it goes with.
{
  let told = 0;
  for (const [key,{rows,arrivals,add,names,lotOrder,lesson,then = []}] of Object.entries(examples)) {
    assert.equal(then.length,arrivals?.length ?? (add ? Math.max(1,then.length) : 0),key);
    const record = ballots => practiceCount(count(names,ballots,{rule:'STAR',lot_order:lotOrder}),ballots);
    const planned = n => [...rows,...arrivals ? arrivals.slice(0,n) : Array(n).fill(add)];
    // Each click answers the prompt that preceded it. No Add survives the last answer.
    for (const [i,[tip,text]] of then.entries()) {
      const turn = storyTurn(key,planned(i));
      assert.equal(turn.step,i,key);
      assert.equal(turn.next,undefined,key);
      assert.deepEqual(turn.scores,arrivals ? arrivals[i] : add,key);
      const answer = storyTurn(key,[...planned(i),turn.scores]);
      assert.deepEqual([answer.tip,answer.lesson],[tip,text],key);
      const ballots = planned(i+1), now = record(ballots), before = record(planned(i)), [x,y] = now.preferences;
      assert.equal(storyStep(examples[key],ballots),i+1,key);
      assert.ok(tip.length <= 42 && text.length <= Math.max(lesson.length,215),key+' '+(i+1));
      const votes = [...text.matchAll(/(\d+)–(\d+)/g)];
      assert.ok(votes.length,key);
      // Votes are those of this count, except where the story looks back at the last one.
      for (const [,a,b] of votes) assert.ok([[x,y],[y,x]].some(pair => pair.join() === a+','+b),key+' '+a+'–'+b);
      for (const [,n] of text.matchAll(/(\d+)(?= stars)/g)) assert.ok(Number(n) <= 5 || now.scores.includes(Number(n)) || before.scores.includes(Number(n)),key+' '+n);
      const wins = text.match(/(\w+(?: Chip)?)(?:, which)? wins/)?.[1];
      if (names.includes(wins)) assert.equal(wins,now.winner,key+' '+(i+1));
      told++;
    }
    assert.equal(storyStep(examples[key],rows),0);
    assert.equal(storyStep(examples[key],[...rows,names.map(() => 3)]),null);
    const last = planned(then.length);
    assert.equal(storyTurn(key,last).scores,undefined,key);
    assert.equal(storyTurn(key,[...last,add ?? names.map(() => 3)]),null,key);
    assert.equal(storyTurn(key,rows.slice(1)),null,key);
  }
  const {rows,add} = examples.runoff1;
  const cara = [...rows,add];
  assert.equal(storyTurn('runoff1',cara).next,'runoff2');
  assert.equal(storyTurn('runoff1',[...rows,...Array(9).fill(add)]),null);
  assert.equal(storyTurn('worst',[...examples.worst.rows,examples.worst.add]).next,undefined);
  assert.equal(storyTurn('lunch',examples.lunch.rows).next,'dessert');
  const dessert = storyTurn('dessert',examples.dessert.rows);
  assert.deepEqual([dessert.next,dessert.compare],['empty','lunch']);
  const puzzle = scores => storyTurn('empty',[...examples.empty.rows,scores]);
  for (const chocolate of [2,1]) {
    const attempt = puzzle([chocolate,5,0]);
    assert.ok(attempt.pending && !attempt.next && !attempt.scores);
  }
  const solved = puzzle([0,5,0]);
  assert.match(solved.tip,/Solved/);
  assert.equal(solved.next,'fruit');
  assert.equal(storyTurn('empty',[[4,3,0],[5,3,0],[0,5,0]]),null);
  assert.equal(storyTurn('quiz',[...examples.quiz.rows,examples.quiz.add]).next,'blank');
  assert.match(storyTurn('worst',[...examples.worst.rows,examples.worst.add]).lesson,/last tie/);
  console.log('Stories · '+told+' added ballots');
}

// play.html · W makes a small election where the choice with the most stars loses the runoff. The counter has the last word.
{
  let seed = 7;
  const next = () => (seed = seed*16807%2147483647)/2147483647, seen = new Set();
  for (const names of [['Chocolate','Vanilla','Mint'],['Pizza','Tacos','Soup','Salad'],[...'ABCDEFGHIJ']]) {
    let before = [];
    for (let i = 0; i < 100; i++) {
      const rows = surpriseBallots(names,before,next), report = practiceCount(count(names,rows,{rule:'STAR',lot_order:names}),rows), at = JSON.stringify(rows);
      const {winner,finalists,scores,preferences,tiebreaks} = report, loser = finalists.find(name => name !== winner), stars = name => scores[names.indexOf(name)];
      assert.ok([3,5].includes(rows.length) && rows.every(row => row.length === names.length && Math.max(...row) === 5 && Math.min(...row) === 0),at);
      assert.ok(winner && !tiebreaks && stars(loser) > stars(winner) && scores.every((total,j) => finalists.includes(names[j]) || total < stars(winner)),at);
      assert.equal(preferences[0]+preferences[1],rows.length,at);
      assert.equal(irvPick(report,rows),null,at);
      for (const other of names) assert.ok(other === winner || rows.filter(row => row[names.indexOf(winner)] > row[names.indexOf(other)]).length > rows.length/2-rows.filter(row => row[names.indexOf(winner)] === row[names.indexOf(other)]).length/2,at);
      assert.notEqual(at,JSON.stringify(before));
      seen.add(at);
      before = rows;
    }
  }
  assert.ok(seen.size > 250,'only '+seen.size+' different surprises');
  // If no draw works, it still shows one.
  const last = surpriseBallots(['A','B','C','D'],[],() => 0), {winner,tiebreaks} = practiceCount(count(['A','B','C','D'],last,{rule:'STAR',lot_order:[...'ABCD']}),last);
  assert.deepEqual([last,winner,!!tiebreaks],[[[5,4,0,0],[5,4,0,0],[0,5,0,0]],'A',false]);
  console.log('Runoff surprises · '+seen.size+' different ones');
}

// play.html · The links people need are one click away, and old links keep working.
{
  const page = readFileSync(new URL('../play.html',import.meta.url),'utf8'), code = readFileSync(new URL('./play.mjs',import.meta.url),'utf8');
  // Without the text report the graph gives the rule of each round, in the words of that report.
  const rules = [...code.matchAll(/\brule\('([^']+)'/g)].map(([,text]) => text.trim());
  assert.equal(rules.length,2);
  for (const text of rules) assert.ok(reportText(practiceCount(count(examples.first.names,examples.first.rows,{rule:'STAR',lot_order:examples.first.lotOrder}),examples.first.rows),examples.first.rows).includes('\n'+text+'\n'),text);
  const ids = [...page.matchAll(/ id="([\w-]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size,ids.length);
  for (const [,id] of code.matchAll(/\bel\('([\w-]+)'\)/g)) assert.ok(ids.includes(id),id);
  assert.ok(page.indexOf('id="add-random"') < page.indexOf('id="grid"'));
  const menu = html => Object.fromEntries([...html.slice(html.indexOf('<select id="method"'),html.indexOf('</select>')).matchAll(/value="(\w+)"(?: data-url="([^"]+)")?/g)].map(([,method,url]) => [method,url]));
  const now = menu(page), before = menu(lab);
  assert.deepEqual(Object.keys(now),Object.keys(before));
  for (const method of ['bloc','approval','robin']) assert.equal(now[method],labs.find(([,name]) => name === method)[2]);
  for (const method of ['range','plurality']) assert.equal(now[method],before[method]);
  assert.ok(page.includes(roomLink));
  for (const site of ['https://bettervoting.com/','https://www.starvoting.org/','https://www.equalvote.org/','https://www.equalvote.org/donate','https://masiarek.github.io/star-voting-library/']) assert.ok(page.includes('href="'+site+'"'),site);
  // These open the new screen on a computer.
  for (const link of ['','?scenario=surprise','?v=labs-5','?scenario=first&report=steps','?scenario=pets&report=text','?scenario=blank','?report=summary']) {
    assert.equal(earlierLab(link,'',false),null,link);
    assert.equal(earlierLab(link,'',true),'play-classic.html'+link,link);
  }
  // A small screen is told that it gets another version, and a large screen has no such line.
  for (const [file,sheet] of [['play-classic','lab'],['levels','levels']]) {
    const css = readFileSync(new URL('./'+sheet+'.css',import.meta.url),'utf8');
    assert.equal(readFileSync(new URL('../'+file+'.html',import.meta.url),'utf8').match(/<p id="small-screen">[^<]*computer[^<]*<\/p>/g)?.length,1,file);
    assert.match(css,/#small-screen\{display:none/);
    assert.match(css,/@media ?\(max-width:700px\)[^{]*\{#small-screen\{display:block\}\}/);
  }
  assert.ok(!page.includes('small-screen'));
  // Only the earlier Lab can answer these.
  for (const [search,hash] of [['','#compare'],['','#compare-nine'],['?v=compare-1','#compare-scores'],['?scenario=chocolate','#compare'],['','#practice-file'],
    ['?scenario=surprise&report=steps','#balance'],['?scenario=lunch&example=tie',''],['?guide=scenarios',''],['?report=advanced',''],['?ballots=mine','#tie-settings']]) {
    assert.equal(earlierLab(search,hash,false),'play-classic.html'+search+hash);
  }
  // After an update, a saved copy of a page can meet the new scripts. Every page then reloads itself once.
  for (const file of ['play','levels','play-classic','report-bv','report-style']) {
    const html = readFileSync(new URL('../'+file+'.html',import.meta.url),'utf8'), script = html.match(/<script type="module" src="(web\/[\w-]+\.mjs)/)[1];
    assert.ok(html.indexOf('web/fresh.js') > 0 && html.indexOf('web/fresh.js') < html.indexOf(script),file);
    const start = readFileSync(new URL('../'+script,import.meta.url),'utf8');
    assert.ok(start.includes('window.started = true;') && start.includes('window.startAgain?.()'),file);
  }
  // The score boxes pass on only the letters they know, and How to play lists every key of the page but H,
  // the old key for T.
  const letters = [...code.match(/const press = \{(.*?)\};\n/)[1].matchAll(/(?:^|,)'?([a-z?])'?:/g)].map(([,letter]) => letter).sort();
  const passed = readFileSync(new URL('./score-grid.mjs',import.meta.url),'utf8').match(/key\.length !== 1 \|\| \/\[(.+?)\]\/i/)[1];
  assert.deepEqual([...passed].sort(),letters);
  assert.match(readFileSync(new URL('./score-grid.mjs',import.meta.url),'utf8'),/event\.shiftKey && \/\^Digit\/\.test\(event\.code\)\) return;/);
  assert.ok(page.includes('<th>Shift and a number</th>'));
  // A click on a key in that list does what the key does. A key without anything to do says why.
  assert.ok(code.includes("keyButtons(el('how'),{...press,"));
  assert.match(code,/'Escape'\) \{[^}]*message\?\.box\) \{[^}]*showNote\(\)/);
  for (const name of 'ACEFS↑↓') assert.ok(code.includes("nothing('"+name+"',"),name);
  for (const letter of letters) assert.equal(page.includes('<th>'+letter.toUpperCase()+'</th>'),letter !== 'h',letter);
  for (const [,link] of page.matchAll(/href="(play-classic\.html[^"]*|levels\.html)"/g)) assert.ok(readFileSync(new URL('../'+link.split(/[?#]/)[0],import.meta.url)));
}
