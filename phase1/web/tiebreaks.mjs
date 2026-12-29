export function headToHead(ballots, a, b) {
  let x = 0, y = 0;
  for (const row of ballots) {
    if (row[a] > row[b]) x++;
    if (row[b] > row[a]) y++;
  }
  return [x, y, ballots.length-x-y];
}

// Rust determines both the result and the last step used in each round.
// Reconstruct just the numbers the reader needs to follow those steps.
const reasons = {
  HEAD_TO_HEAD:'the head-to-head comparison', TOTAL_STARS:'total stars',
  FIVE_STAR_RATINGS:'five-star ratings', LOT_ORDER:'lot order', COLUMN_ORDER:'ballot column order'
};

export function practiceCount(raw, ballots) {
  const {setup, scores, finalists, preferences, scoring_tiebreak:scoreStep, runoff_tiebreak:voteStep} = raw;
  if (!scoreStep && !voteStep) return raw;
  const names = setup.candidates;
  const scoring = [], runoff = [];
  let drawn = [], tiedForDraw = [];
  const list = ids => new Intl.ListFormat('en').format(ids.map(i => names[i]));
  const values = (ids, totals) => ids.map(i => names[i]+' '+totals[i]).join(', ');
  const fives = names.map((_,i) => ballots.filter(row => row[i] === 5).length);

  function atCutoff(ids, places, totals, by, lines) {
    const cutoff = ids.map(i=>totals[i]).sort((a,b)=>b-a)[places-1];
    const chosen = ids.filter(i=>totals[i]>cutoff);
    if (chosen.length) lines.push(list(chosen)+' advances on '+by+'.');
    return {ids:ids.filter(i=>totals[i]===cutoff),places:places-chosen.length};
  }

  // Returns whoever got a place only from the draw or the column order, and everyone who was still tied then.
  function explainFurther(ids, places, step, lines) {
    lines.push('Five-star ratings · '+values(ids,fives)+'.');
    if (step === 'FIVE_STAR_RATINGS') return {first:[],tied:[]};
    const remaining = atCutoff(ids,places,fives,'five-star ratings',lines);
    const order = setup.tie_policy.lot_order ?? names;
    const tied = order.filter(name=>remaining.ids.includes(names.indexOf(name)));
    const first = tied.slice(0,remaining.places), and = names => new Intl.ListFormat('en').format(names);
    if (step === 'LOT_ORDER') lines.push('Still tied. The order drawn in advance decides.',and(first)+(first.length === 1 ? ' comes' : ' come')+' before '+and(tied.slice(first.length))+'.');
    else lines.push('Still tied. Ballot column order · '+tied.join(' → ')+'.');
    return {first,tied};
  }

  if (scoreStep) {
    const cutoff = [...scores].sort((a,b) => b-a)[1];
    const tied = names.map((_,i) => i).filter(i => scores[i] === cutoff);
    const places = scores.some(x=>x>cutoff) ? 1 : 2;
    scoring.push(list(tied)+' tie at '+cutoff+(cutoff === 1 ? ' star' : ' stars')+
      ' for '+(places === 1 ? 'one spot.' : 'two spots.'));
    // Explain Phase 1's repeated comparison (Q-03). A drawn pair gives
    // neither side a loss. Rust already supplied the finalists and last step.
    let group = tied, remaining = places;
    while (group.length > remaining) {
      const losses = names.map(() => 0);
      for (const [k,i] of group.entries()) {
        for (const j of group.slice(k+1)) {
          const [x,y,equal] = headToHead(ballots,i,j);
          scoring.push('Head-to-head · '+names[i]+' '+x+', '+names[j]+' '+y+', equal '+equal+'.');
          if (x !== y) losses[x < y ? i : j]++;
        }
      }
      if (group.length > 2) scoring.push('Matchups lost · '+values(group,losses)+'.');
      const most = Math.max(...group.map(i => losses[i]));
      const better = group.filter(i => losses[i] < most);
      if (!better.length) {
        ({first:drawn,tied:tiedForDraw} = explainFurther(group,remaining,scoreStep,scoring));
        break;
      }
      if (better.length >= remaining) {
        const out = group.filter(i => losses[i] === most);
        if (group.length > 2) scoring.push('Eliminated · '+list(out)+'.');
        group = better;
      } else {
        scoring.push(list(better)+' advances with fewer losses.');
        remaining -= better.length;
        group = group.filter(i => losses[i] === most);
      }
      if (group.length > remaining) scoring.push('Compare '+list(group)+' again.');
    }
    if (places === 1) {
      if (scoreStep === 'LOT_ORDER') scoring.push('The draw gives '+finalists[1]+' the second spot.');
      else scoring.push(finalists[1]+' advances on '+reasons[scoreStep]+'.');
    }
  }
  if (voteStep) {
    const pair = finalists.map(name => names.indexOf(name));
    const [x,y] = preferences;
    runoff.push('Runoff tied '+x+'–'+y+'.', 'Total stars · '+values(pair,scores)+'.');
    if (voteStep !== 'TOTAL_STARS') explainFurther(pair,1,voteStep,runoff);
  }
  const drawnFinalists = drawn.length ? {names:drawn,tied:tiedForDraw,by:scoreStep === 'LOT_ORDER' ? 'by lot' : 'by ballot column order'} : undefined;
  return {...raw,drawnFinalists,decidedBy:reasons[voteStep],tiebreaks:{scoring,runoff}};
}
