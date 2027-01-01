// Which STAR tie rule does better when three or more choices tie for too few runoff places?
// Run: node phase1/web/tie-rule-study.mjs (about half a minute). Same seed, so the same numbers every time.
// Results: https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/Tie_Breaking_STAR/three_way_tie_rules.html
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {counter} from './engine.mjs';
import {compareStar} from './compare-star.mjs';

const tally = await counter(readFileSync(new URL('./counter.wasm',import.meta.url)));
const count = (names,rows,lotOrder) => compareStar({names,rows,lotOrder},tally);

// Three ballots with a known answer: the Library elects Vanilla, BetterVoting elects Mint (bettervoting.com/xx2f34).
const flavors = ['Chocolate','Vanilla','Mint'], known = count(flavors,[[0,2,1],[1,2,5],[5,2,0]],flavors);
assert.deepEqual([known.library.winner,known.bv.winner],['Vanilla','Mint']);

let seed = 20270101;
const random = () => (seed = (seed*1664525+1013904223)%4294967296)/4294967296;
const orders = list => list.length < 2 ? [list] : list.flatMap((x,i) => orders(list.toSpliced(i,1)).map(rest => [x,...rest]));
const percent = (part,all) => (100*part/all).toFixed(1)+'%';

for (const [choices,voters,wanted] of [[3,3,1500],[3,5,1500],[3,9,1500],[5,9,1200]]) {
  const names = [...'ABCDE'].slice(0,choices), draws = orders(names);
  const n = {ties:0,differ:0,library:0,bv:0,equal:0,beatsAll:0,libraryElects:0,bvElects:0,libraryDraw:0,bvDraw:0};
  while (n.ties < wanted) {
    // Every score from 0 to 5 is equally likely.
    const rows = Array.from({length:voters},() => names.map(() => Math.floor(random()*6)));
    const stars = names.map((_,i) => rows.reduce((sum,row) => sum+row[i],0)), second = [...stars].sort((a,b) => b-a)[1];
    if (stars.filter(x => x === second).length < 3) continue;
    if (rows.some(row => row.every(x => x === row[0]))) continue; // BetterVoting leaves these ballots out
    n.ties++;
    // Count with every draw order. One winner in the set means that the draw didn't matter.
    const results = draws.map(order => count(names,rows,order));
    const library = new Set(results.map(r => r.library.winner)), bv = new Set(results.map(r => r.bv.winner));
    n.libraryDraw += library.size > 1;
    n.bvDraw += bv.size > 1;
    const margin = (i,j) => rows.reduce((sum,row) => sum+Math.sign(row[i]-row[j]),0);
    const best = names.find((_,i) => names.every((_,j) => i === j || margin(i,j) > 0));
    if (best) {
      n.beatsAll++;
      n.libraryElects += library.size === 1 && library.has(best);
      n.bvElects += bv.size === 1 && bv.has(best);
    }
    const [a] = library, [b] = bv;
    if (library.size === 1 && bv.size === 1 && a !== b) {
      n.differ++;
      const lead = margin(names.indexOf(a),names.indexOf(b));
      n[lead > 0 ? 'library' : lead < 0 ? 'bv' : 'equal']++;
    }
  }
  console.log(`${choices} choices, ${voters} voters: ${n.ties} tied elections
  Different winners without a draw: ${n.differ}. More voters prefer the Library's: ${n.library}, BetterVoting's: ${n.bv}, equal: ${n.equal}
  One choice beats every other one on one: ${n.beatsAll}. Elected whatever the draw: Library ${percent(n.libraryElects,n.beatsAll)}, BetterVoting ${percent(n.bvElects,n.beatsAll)}
  The winner depends on the draw: Library ${percent(n.libraryDraw,n.ties)}, BetterVoting ${percent(n.bvDraw,n.ties)}`);
}
