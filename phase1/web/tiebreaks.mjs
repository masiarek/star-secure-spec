// The Lab can replay the STAR Voting Library's rules on synthetic scores.
// Keep this result separate from the Rust report and its draft stop rule.
export function headToHead(ballots, a, b) {
  let x = 0, y = 0;
  for (const row of ballots) {
    if (row[a] > row[b]) x++;
    if (row[b] > row[a]) y++;
  }
  return [x, y, ballots.length-x-y];
}

export function practiceCount(raw, ballots, lotOrder) {
  if (raw.status !== 'UNRESOLVED_TIE') return raw;
  const {setup, counted, scores} = raw;
  const names = setup.candidates;
  const scoring = [], runoff = [];
  const list = ids => new Intl.ListFormat('en').format(ids.map(i => names[i]));
  const values = (ids, totals) => ids.map(i => names[i]+' '+totals[i]).join(', ');
  const fives = names.map((_,i) => ballots.filter(row => row[i] === 5).length);

  // Keep every guaranteed place. Only a group straddling the last open
  // place goes on to the next test, even when two places started open.
  function select(ids, places, totals, firstBy, lines) {
    const ranked = [...ids].sort((i,j) => totals[j]-totals[i]);
    const cutoff = totals[ranked[places-1]];
    const chosen = ranked.filter(i => totals[i] > cutoff);
    let tied = ranked.filter(i => totals[i] === cutoff);
    const left = places-chosen.length;
    if (tied.length === left) return {ids:[...chosen,...tied], by:firstBy};
    if (chosen.length) lines.push(list(chosen)+' advances on '+firstBy+'.');

    lines.push('Five-star ratings · '+values(tied,fives)+'.');
    tied.sort((i,j) => fives[j]-fives[i]);
    const limit = fives[tied[left-1]];
    const advanced = tied.filter(i => fives[i] > limit);
    chosen.push(...advanced);
    tied = tied.filter(i => fives[i] === limit);
    if (chosen.length+tied.length === places) return {ids:[...chosen,...tied], by:'five-star ratings'};

    // Use the original example's published draw, never a fresh random pick.
    const priority = lotOrder.map(name => names.indexOf(name)).filter(i => tied.includes(i));
    if (priority.length !== tied.length || new Set(priority).size !== tied.length) throw new Error('Incomplete practice lot order');
    if (advanced.length) lines.push(list(advanced)+' advances on five-star ratings.');
    lines.push('Still tied. Recorded lot order · '+priority.map(i => names[i]).join(' → ')+'.');
    return {ids:[...chosen,...priority.slice(0,places-chosen.length)], by:'lot order'};
  }

  let {finalists, preferences} = raw;
  if (!finalists) {
    const cutoff = [...scores].sort((a,b) => b-a)[1];
    const all = names.map((_,i) => i);
    const secured = all.filter(i => scores[i] > cutoff);
    const tied = all.filter(i => scores[i] === cutoff);
    const places = 2-secured.length;
    scoring.push(list(tied)+' tie at '+cutoff+(cutoff === 1 ? ' star' : ' stars')+
      ' for '+(places === 1 ? 'one spot.' : 'two spots.'));
    const wins = names.map(() => 0);
    for (const [k,i] of tied.entries()) {
      for (const j of tied.slice(k+1)) {
        const [x,y,equal] = headToHead(ballots,i,j);
        scoring.push('Head-to-head · '+names[i]+' '+x+', '+names[j]+' '+y+', equal '+equal+'.');
        if (x !== y) wins[x > y ? i : j]++;
      }
    }
    if (tied.length > 2) scoring.push('Matchups won · '+values(tied,wins)+'.');
    const {ids,by} = select(tied,places,wins,'head-to-head wins',scoring);
    if (places === 1) {
      if (by === 'lot order') scoring.push('The draw gives '+list(ids)+' the second spot.');
      else scoring.push(list(ids)+' advances with more '+by+'.');
    }
    const pair = [...secured,...ids];
    finalists = pair.map(i => names[i]);
    preferences = headToHead(ballots,...pair);
  }

  const [x,y] = preferences;
  let winner, decidedBy;
  if (x !== y) winner = finalists[x > y ? 0 : 1];
  else {
    const pair = finalists.map(name => names.indexOf(name));
    runoff.push('Runoff tied '+x+'–'+y+'.', 'Total stars · '+values(pair,scores)+'.');
    const {ids,by} = select(pair,1,scores,'total stars',runoff);
    winner = names[ids[0]];
    decidedBy = by;
  }
  return {setup, counted, scores, finalists, preferences, winner, decidedBy,
    tiebreaks:{scoring,runoff}, prototype:raw};
}
