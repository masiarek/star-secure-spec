// W in the Lab makes a runoff surprise: a small election where the choice with the most stars loses the runoff.
// It is simple on purpose. Three or five voters each give a 5 and a 0, nothing ties, every ballot has a runoff vote,
// and the winner beats every other choice one on one, so the runoff is the only thing to talk about.
import {irvPick} from './tabulation.mjs?v=31';

const most = (names, rows) => names.map((_,i) => rows.reduce((sum,row) => sum+row[i],0));
function simple(names, rows) {
  const totals = most(names,rows), [first,second,third] = names.map((_,i) => i).sort((a,b) => totals[b]-totals[a]);
  const votes = (a,b) => rows.filter(row => row[a] > row[b]).length;
  return totals[first] > totals[second] && totals[second] > totals[third] && votes(second,first)+votes(first,second) === rows.length
    && names.every((_,i) => i === second || votes(second,i) > votes(i,second)) && !irvPick({winner:names[second],setup:{candidates:names}},rows);
}

// Needs three choices or more. With two, a 5 and a 0 on every ballot make the runoff and the stars agree.
// before has the ballots on the screen, so that a second press always shows another election.
export function surpriseBallots(names, before = [], draw = Math.random) {
  const pick = n => Math.floor(draw()*n), shown = JSON.stringify(before);
  for (let tries = 0; tries < 20000; tries++) {
    const rows = Array.from({length:draw() < .5 ? 3 : 5},() => {
      const row = names.map(() => pick(6)), best = pick(names.length);
      row[best] = 5;
      row[(best+1+pick(names.length-1))%names.length] = 0;
      return row;
    });
    if (simple(names,rows) && JSON.stringify(rows) !== shown) return rows;
  }
  return [[5,4],[5,4],[0,5]].map(row => names.map((_,i) => row[i] ?? 0));
}
