// Single-winner practice reports. Both columns use the link's draw, never a new shuffle.
// BetterVoting reference (Star.ts and Util.ts), including equal-score abstentions:
// https://github.com/Equal-Vote/bettervoting/tree/4b2d42732587b2c37ae1c08e1ad5a279fb4eead2/packages/backend/src/Tabulators
import {practiceCount} from './tiebreaks.mjs?v=10';
import {runoffVote} from './levels.mjs?v=54';

const list = names => new Intl.ListFormat('en').format(names);
const cutoff = scores => [...scores].sort((a,b) => b-a)[1];
const uniform = row => row.every(n => n === row[0]);

export function ballotVote(reports, rule, row) {
  if (rule === 'bv' && uniform(row)) return 'Excluded';
  return runoffVote(reports[rule],row);
}

// Project the Lab's count onto the fields needed by the visual report. A runoff
// on two columns still needs the original field of candidates on the score chart.
function result(count, {setup,scores} = count, steps = count.tieSteps?.scoring ?? []) {
  const {counted,finalists,preferences,winner,decidedBy} = count;
  const fives = count.tieSteps?.runoff.find(step => step.kind === 'fives');
  const runoffFives = fives && finalists.map(name => fives.values[count.setup.candidates.indexOf(name)]);
  return {setup,scores,counted,finalists,preferences,winner,decidedBy,steps,runoffFives};
}

export function compareStar({names,rows,lotOrder}, tally) {
  function count(candidates, ballots) {
    const tie_policy = {rule:'STAR',lot_order:lotOrder.filter(name => candidates.includes(name))};
    const raw = tally({setup:{election:'demo',candidates,tie_policy},
      attempts:ballots.map((scores,i) => ({id:'B'+i,state:'CAST',scores}))});
    return practiceCount(raw,ballots);
  }
  const library = result(count(names,rows));
  // Test equality across the original ballot just once. A vote can still
  // give Equal Support to the finalists after the other choices drop out.
  const votes = rows.filter(row => !uniform(row));
  if (!votes.length) return {library,bv:null};
  const base = votes.length === rows.length ? library : result(count(names,votes));
  const {scores} = base, at = cutoff(scores);
  const group = scores.flatMap((n,i) => n === at ? [i] : []);
  // The two rules agree on clear finalists and on a two-person tie.
  if (group.length < 3) return {library,bv:base};

  // With three or more tied, BetterVoting goes straight to five-star
  // counts. Only the seats still open at the cutoff can go to a draw.
  const fives = names.map((_,i) => votes.filter(row => row[i] === 5).length);
  const leaders = scores.flatMap((n,i) => n > at ? [i] : []);
  const spots = 2-leaders.length;
  const priority = lotOrder.map(name => names.indexOf(name));
  const ranked = priority.filter(i => group.includes(i)).sort((a,b) => fives[b]-fives[a]);
  const chosen = [...leaders,...ranked.slice(0,spots)];
  const steps = [{kind:'fives',group,values:fives}];
  if (fives[ranked[spots-1]] === fives[ranked[spots]]) {
    steps.push({order:lotOrder,group:ranked.filter(i => fives[i] === fives[ranked[spots]])});
  }
  // Use the same STAR runoff counter on the new pair, including its own
  // score, five-star and lot tiebreaks. Keep every remaining ballot.
  const runoff = count(chosen.map(i => names[i]),votes.map(row => chosen.map(i => row[i])));
  return {library,bv:result(runoff,base,steps)};
}

export function scoreExplanation({setup:{candidates:names,tie_policy},scores,steps,finalists}) {
  const lines = [], at = cutoff(scores), places = scores.some(n => n > at) ? 1 : 2;
  const group = names.filter((_,i) => scores[i] === at);
  if (!steps.length) return ['The two highest star totals decide the finalists.'];
  lines.push(list(group)+' tie at '+at+(at === 1 ? ' star' : ' stars')+' for '+(places === 1 ? 'one spot.' : 'two spots.'));
  if (group.length > 2 && steps[0].kind === 'fives') lines.push('With more than two tied, BetterVoting skips head-to-head comparisons.');
  let remaining;
  for (const {kind,group:ids,values,equal,through = [],out = []} of steps) {
    if (kind === 'votes') {
      const [a,b] = ids;
      lines.push('Head-to-head votes — '+names[a]+' '+values[a]+', '+names[b]+' '+values[b]+', Equal Support '+equal+'.');
    } else if (kind === 'lost' || kind === 'fives') {
      remaining = ids.filter(i => !through.includes(i) && !out.includes(i));
      const same = ids.every(i => values[i] === values[ids[0]]);
      const amounts = same ? values[ids[0]]+' each' : ids.map(i => names[i]+' '+values[i]).join(', ');
      lines.push((kind === 'lost' ? 'Head-to-head losses (fewer is better) — ' : 'Five-star ratings (more is better) — ')+amounts+'.');
      if (through.length && through.length < places) lines.push(list(through.map(i=>names[i]))+' advances.');
      if (out.length && !through.length) lines.push('Eliminated — '+list(out.map(i=>names[i]))+'.');
    } else {
      const tied = tie_policy.lot_order.filter(name => (ids ?? remaining).includes(names.indexOf(name)));
      const picked = tied.filter(name => finalists.includes(name));
      const skipped = tie_policy.lot_order.slice(0,tie_policy.lot_order.indexOf(picked.at(-1)))
        .filter(name => scores[names.indexOf(name)] < at);
      if (skipped.length) lines.push('The draw skips '+list(skipped)+' because '+(skipped.length === 1 ? 'it scored' : 'they scored')+' below the tie.');
      lines.push('Among those still tied, '+list(picked)+(picked.length === 1 ? ' comes' : ' come')+' first in the draw.');
    }
  }
  return lines;
}

export function runoffExplanation({finalists,preferences,decidedBy,scores,setup,winner,runoffFives}) {
  const [a,b] = finalists, [x,y] = preferences;
  if (!decidedBy) return winner+' wins '+Math.max(x,y)+'–'+Math.min(x,y)+' on the ballots with a preference.';
  const [i,j] = finalists.map(name => setup.candidates.indexOf(name));
  const lines = ['Runoff tied '+x+'–'+y+'.', 'Total stars — '+a+' '+scores[i]+', '+b+' '+scores[j]+'.'];
  if (runoffFives) lines.push('Five-star ratings — '+a+' '+runoffFives[0]+', '+b+' '+runoffFives[1]+'.');
  lines.push(decidedBy === 'lot order' ? winner+' comes before '+(winner === a ? b : a)+' in the saved draw order.' : winner+' wins on '+decidedBy+'.');
  return lines.join(' ');
}
