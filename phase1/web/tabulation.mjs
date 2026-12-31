import {rankedRobin, instantWinner} from './compare.mjs?v=11';

// Teaching comparisons only. The STAR row uses the same result as the Lab.
export function comparisons(report, ballots) {
  const {setup:{candidates:names}, winner, scores} = report;
  const approvals = names.map((_,i) => ballots.filter(row => row[i] >= 3).length);
  const first = names.map(() => 0);
  let ambiguous = false;
  for (const row of ballots) {
    const high = Math.max(...row);
    if (!high) continue;
    if (row.indexOf(high) !== row.lastIndexOf(high)) ambiguous = true;
    else first[row.indexOf(high)]++;
  }
  const rows = [['STAR', winner ?? 'Unresolved tie', report.tiebreaks ? 'Runoff with Lab tiebreaks' : 'Top two, then runoff']];
  const alternatives = {};
  function compare(method, totals, rule) {
    const top = Math.max(...totals);
    const leaders = names.filter((_,i) => totals[i] === top);
    const outcome = leaders.length > 1 ? 'Tie · '+leaders.join(', ')
      : leaders[0] + (winner && leaders[0] !== winner ? ' · Different winner' : '');
    rows.push([method, outcome, rule]);
    if (leaders.length===1) alternatives[method] = leaders[0];
  }
  compare('Score', scores, 'Most stars');
  compare('Approval', approvals, 'Each score of 3 or more counts as approval');
  if (ambiguous) rows.push(['Plurality', 'Unknown', 'A ballot has tied favorites']);
  else if (!first.some(Boolean)) rows.push(['Plurality', 'No votes', 'All scores are zero']);
  else compare('Plurality', first, 'One vote for a unique favorite. All-zero rows abstain.');
  const totals = names.map((name,i) => [name, scores[i], approvals[i], ambiguous ? '—' : first[i]]);
  return {rows, totals, alternatives};
}

export function reversal({winner,finalists,preferences,setup,scores}) {
  if (!winner || !finalists) return;
  const other = finalists.find(name=>name!==winner);
  const total = name=>scores[setup.candidates.indexOf(name)];
  if (total(other)<=total(winner)) return;
  const [a,b] = preferences;
  return other+' earned '+stars(total(other))+' and '+winner+' earned '+stars(total(winner))+'. '+
    'A one-star lead on a ballot earns a full runoff vote. '+
    winner+' won the runoff '+Math.max(a,b)+' to '+Math.min(a,b)+'.';
}

// Who RCV-IRV would pick when it isn't the STAR winner, and what the ballots say about it. Only shown
// when one choice beats every other one on one. That is the Condorcet winner, and Schulze always picks
// it too. The words are the same whichever method picked it, so the reader can judge.
export function irvPick({winner,setup:{candidates:names}}, ballots) {
  const name = winner && instantWinner(names,ballots);
  if (!name || name===winner) return null;
  const votes = (a,b) => ballots.filter(row=>row[names.indexOf(a)]>row[names.indexOf(b)]).length;
  const best = names.find(a=>names.every(b=>a===b || votes(a,b)>votes(b,a)));
  if (!best) return null;
  const rival = best===winner ? name : winner;
  return {name,best,words:best===winner || best===name
    ? 'Voters prefer '+best+' to '+rival+' '+votes(best,rival)+' to '+votes(rival,best)+
      (names.length>2 ? ', and '+best+' beats every other choice one on one too.' : '.')
    : best+' beats every other choice one on one, but neither method picks it.'};
}

// Only report a difference when the alternate count has a definite winner.
// Score is already explained by the runoff reversal.
function differences(report, ballots, robin) {
  const {winner,setup:{candidates:names}} = report;
  const {alternatives,totals} = comparisons(report,ballots);
  const lines = [];
  const {Approval:approval,Plurality:first} = alternatives;
  if (approval && approval!==winner) {
    const approvals = name=>totals[names.indexOf(name)][2];
    lines.push('Approval · If 3 or more stars mean approval, '+approval+' wins with '+
      approvals(approval)+(approvals(approval)===1?' approval':' approvals')+' to '+approvals(winner)+' for '+winner+'.');
  }
  if (first && first!==winner) lines.push('Plurality · '+first+' has the most first choices.');
  if (robin && robin!==winner) lines.push('Ranked Robin · '+robin+' wins when we compare every pair.');
  const irv = instantWinner(names,ballots), more = irvPick(report,ballots);
  if (irv && irv!==winner) lines.push('RCV-IRV (instant runoff) · '+irv+' wins using the order of positive scores.'+(more ? ' '+more.words : ''));
  return lines;
}

export function patterns(ballots, {byFavorite=false}={}) {
  const groups = new Map();
  for (const row of ballots) {
    const key = row.join(',');
    if (!groups.has(key)) groups.set(key, [0, ...row]);
    groups.get(key)[0]++;
  }
  const rows = [...groups.values()];
  if (byFavorite) {
    // Keep the first-choice groups in column order. This affects display only.
    const favorite = ([,...scores])=>scores.indexOf(Math.max(...scores));
    return rows.sort((a,b)=>favorite(a)-favorite(b));
  }
  return rows.sort((a,b) => b[0] - a[0]);
}

// Share the denominators across the charts, live text and advanced report.
// A runoff with no preferences is different from a count with no runoff.
export function runoffStats({finalists, preferences, counted}) {
  if (!finalists) return null;
  const [x,y,equal] = preferences;
  const expressed = x+y;
  const share = (n,total) => total ? (100*n/total).toFixed(1)+'%' : 'Unavailable';
  return {
    expressed, equal, majority:expressed ? Math.floor(expressed/2)+1 : null,
    rows:[
      [finalists[0], x, share(x,counted), share(x,expressed)],
      [finalists[1], y, share(y,counted), share(y,expressed)],
      ['Equal Support', equal, share(equal,counted), '—']
    ]
  };
}

export function scoreOrder(scores) {
  return scores.map((_,i) => i).sort((i,j) => scores[j]-scores[i]);
}

export function stars(total) {
  return total+(total === 1 ? ' star' : ' stars');
}

export function winnerLabel({winner, decidedBy}) {
  if (decidedBy === 'lot order') return winner+' wins by lot';
  if (decidedBy === 'ballot column order') return winner+' wins by ballot column order';
  return winner+' wins'+(decidedBy ? ' on '+decidedBy : '');
}

export function explainRunoff({decidedBy, winner, finalists, preferences, setup, scores}, ballots) {
  if (!decidedBy) return [];
  const [x,y,equal] = preferences;
  const [a,b] = finalists.map(name => setup.candidates.indexOf(name));
  const [first,second] = finalists;
  const lines = [
    'The runoff tied '+x+'–'+y+'. '+(equal ? equal+(equal === 1 ? ' ballot scored' : ' ballots scored')+' the finalists equally. ' : '')+
      'Each ballot gives one vote to the finalist it scored higher. Equal scores count toward both totals and show equal support in the runoff.',
    'To break a runoff tie, add up the stars each finalist received on all ballots, including equal scores. '+
      first+' received '+stars(scores[a])+' and '+second+' received '+stars(scores[b])+'.'
  ];
  if (decidedBy === 'total stars') {
    lines.push(winner+' wins because it received more stars. The runoff vote count stays '+x+'–'+y+'.');
  } else {
    const fives = i => ballots.filter(row => row[i] === 5).length;
    lines.push('The star totals tied too. Count only scores of 5 stars. '+first+' received '+fives(a)+' and '+second+' received '+fives(b)+'.');
    if (decidedBy === 'lot order') {
      const lotOrder = setup.tie_policy.lot_order;
      lines.push('Even the five-star counts tied. Winning by lot means the first tied name in the recorded draw wins. The Lab uses the order in Tiebreak settings.');
      lines.push('Full draw order · '+lotOrder.join(' → '));
      for (const name of lotOrder.slice(0,lotOrder.indexOf(winner))) {
        lines.push('Skip '+name+' ('+stars(scores[setup.candidates.indexOf(name)])+'). Only the two tied finalists are eligible.');
      }
      lines.push(winner+' comes first among the tied finalists and wins.');
    } else if (decidedBy === 'ballot column order') {
      lines.push('The five-star counts tied. With no draw supplied, the practice rule picks the first tied finalist in ballot order. '+winner+' appears first.');
    } else lines.push(winner+' wins because it received more five-star ratings.');
  }
  return lines;
}

function tieSettings({setup:{tie_policy:policy}}) {
  if (policy.rule === 'STOP') return 'Tie rule · Stop at an unresolved tie.';
  return 'STAR tiebreaks · '+(policy.lot_order ? 'Draw priority · '+policy.lot_order.join(' → ') : 'Final fallback · Ballot column order');
}

function explainRankings(names, {matrix,scores,schulze}) {
  const top = scores.indexOf(names.length-1);
  if (top !== -1) {
    const winner = names[top];
    const wins = matrix[top].flatMap((pair,i) => pair ? [names[i]+' '+pair[0]+'–'+pair[2]] : []);
    return [
      'Both choose '+winner+'. '+winner+' beats '+new Intl.ListFormat('en').format(wins)+'.',
      winner+' is the Condorcet winner, the choice that beats every rival head to head.',
      'Schulze follows chains of wins. No rival can reach '+winner+' because nobody beats '+winner+'.'
    ];
  }
  return [schulze.summary,
    'Schulze compares chains of wins. Each chain is as strong as its weakest win, measured in votes for the winner.',
    ...(schulze.detail ? [schulze.detail] : [])];
}

export function liveText(title, report, ballots, showRankings = false) {
  const {setup:{candidates:names}, counted, scores, finalists, winner, tiebreaks} = report;
  const ballotUnit = counted === 1 ? 'ballot' : 'ballots';
  const lines = ['[Single Winner STAR Voting]', title+' · Practice'];
  if (report.setup.tie_policy && (tiebreaks || report.setup.tie_policy.rule === 'STOP')) lines.push(tieSettings(report));
  const ranked = counted ? rankedRobin(names,ballots) : null;
  if (winner) {
    const why = reversal(report);
    if (why) lines.push('', '[Runoff reversal]', why);
    const different = differences(report,ballots,ranked.winner);
    if (different.length) lines.push('', '[Divergence from STAR · estimates]', 'STAR · '+winner+' wins.', ...different);
  }
  if (ranked && (showRankings || ranked.schulze.different)) {
    lines.push('', '[Ranked Robin and Schulze]', 'Use the order of each ballot’s scores.', ...explainRankings(names,ranked));
  }
  lines.push('', 'Tabulating '+counted+' '+ballotUnit+'.');
  const numericRow = row => row.map((v,i) => String(v).padStart(names[i].length)).join(', ');
  lines.push(numericRow(names), ...ballots.map(numericRow));
  const width = Math.max('Equal Support'.length,...names.map(name => name.length));
  const result = (name,n,rank) => name.padStart(width)+'  —  '+String(n).padStart(3)+(rank ? '  —  '+rank : '');
  lines.push('', '[Scoring round]', 'The two choices with the most stars advance.');
  const order = scoreOrder(scores);
  for (const i of order) {
    const rank = order.findIndex(j => scores[j] === scores[i])+1;
    const tied = scores.filter(n => n === scores[i]).length > 1;
    lines.push(result(names[i],scores[i],counted ? (tied ? 'Tied for ' : '')+(['','1st','2nd','3rd'][rank] ?? rank+'th') : ''));
  }
  if (!finalists) {
    const cutoff = scores[order[1]];
    lines.push('',counted ? 'Tie for a finalist spot at '+stars(cutoff)+'.' : 'No ballots yet.',
      'No runoff. No winner.');
  } else {
    const {expressed,equal,majority,rows} = runoffStats(report);
    if (tiebreaks?.scoring.length) lines.push('', '[Scoring tiebreak]', ...tiebreaks.scoring);
    lines.push('',finalists.join(' and ')+' advance.', '', '[Automatic runoff]',
      'Each ballot gives one vote to the finalist it scored higher.');
    for (const [name,n] of rows.slice(0,2).sort((a,b) => b[1]-a[1])) {
      lines.push(result(name,n, rows[0][1] === rows[1][1] ? 'Tied for 1st' : name === winner ? '1st' : '2nd'));
    }
    lines.push(result('Equal Support',equal), '', 'Runoff math',
      '    '+String(counted).padStart(3)+' '+ballotUnit+' cast',
      '  − '+String(equal).padStart(3)+' with Equal Support',
      '  = '+String(expressed).padStart(3)+' with a preference');
    if (expressed) {
      lines.push('    '+(report.decidedBy ? 'Majority threshold' : 'Majority needed')+' = '+majority, '', 'Share of ballots with a preference');
      const nameWidth = Math.max(...finalists.map(name => name.length));
      const digits = String(expressed).length;
      for (const [name,n,,percent] of rows.slice(0,2)) {
        lines.push('    '+name.padStart(nameWidth)+'  '+String(n).padStart(digits)+' of '+expressed+' ('+percent.replace('.0%','%')+')');
      }
    } else lines.push('    Majority and percentage shares are unavailable.');
    if (tiebreaks?.runoff.length) lines.push('', '[Runoff tiebreak]', ...tiebreaks.runoff);
    lines.push('', '[Result]',winner ? winnerLabel(report)+'.' : 'Runoff tie. No winner.');
  }
  return lines.join('\n')+'\n';
}

// The Lab no longer shows this full report. The checks read every count through it.
export function tabulation(title, report, ballots) {
  const {setup:{candidates:names}, counted, finalists, scores, preferences, winner, status} = report;
  const sections = [];
  function section(heading, ...blocks) {
    sections.push({heading, blocks});
  }
  const outcome = winner ? winnerLabel(report) : !counted ? 'No ballots'
    : finalists ? 'Unresolved runoff tie' : 'Unresolved finalist tie';
  const ballotCount = counted + (counted === 1 ? ' ballot' : ' ballots');
  const headline = [title, 'Synthetic practice only · '+ballotCount+' · '+names.length+' candidates',
    'Single Winner STAR Voting · '+outcome+' · '+(report.tiebreaks ? 'Lab tiebreaks' : status)];
  if (report.setup.tie_policy) headline.push(tieSettings(report));
  const order = scoreOrder(scores);
  const why = reversal(report);
  if (why) headline.push('Runoff reversal — '+why);
  section('Tabulation results', ...headline);
  if (!counted) {
    section('Scoring round', [['Candidate','Stars'], ...names.map((name,i) => [name,scores[i]])],
      'No runoff. Add a practice ballot and reopen this report.');
    return sections;
  }

  const robin = rankedRobin(names,ballots);
  const {matrix} = robin;
  const label = name => finalists?.includes(name) ? '*'+name : name;
  const beatsAll = names.find((_,i) => matrix[i].every(pair => !pair || pair[0] > pair[2]));
  const losesAll = names.find((_,i) => matrix[i].every(pair => !pair || pair[0] < pair[2]));
  section('Preference matrix',
    'Read each cell from left to right. Row preferred – equal scores – column preferred.',
    finalists ? '* marks the two STAR finalists.'+(report.tiebreaks?.scoring.length
      ? ' See the scoring tiebreak below for the matchups that chose them.' : ' Other matchups are for comparison only.')
      : 'Hypothetical matchups only. No STAR runoff took place.',
    [['Row ↓', ...names.map(label)], ...matrix.map((row,i) =>
      [label(names[i]), ...row.map(pair => pair ? pair.join('–') : '—')])],
    'Condorcet winner (beats every other candidate head-to-head) · '+(beatsAll ?? 'None')
      +(beatsAll && winner ? (beatsAll === winner ? ' · Same as STAR' : ' · Different from STAR') : ''),
    'Condorcet loser (loses every matchup) · '+(losesAll ?? 'None'));

  const {rows, totals} = comparisons(report, ballots);
  section('Method comparisons',
    'Simulations use the same scores. Voters might choose differently on another ballot.',
    [['Method','Outcome','Rule or assumption'], ...rows],
    [['Candidate','Stars','Approvals','First choices'], ...totals],
    'Ranked Robin · '+(robin.winner ?? 'Tie · '+robin.leaders.map(i=>names[i]).join(', ')),
    'Copeland · wins minus losses · '+robin.copeland.map((v,i)=>names[i]+' '+v).join(', '),
    'Schulze · Winning votes', ...explainRankings(names,robin));
  section('Ballot patterns', 'Identical ballots are grouped. Each copy counts once.',
    [['Count ×', ...names], ...patterns(ballots)]);
  const ratings = [5,4,3,2,1,0];
  section('Score distribution', 'Each score column counts ballots. The average includes zeros.',
    [['Candidate', ...ratings, 'Stars', 'Avg'], ...names.map((name,i) =>
      [name, ...ratings.map(n => ballots.filter(row => row[i] === n).length),
        scores[i], (scores[i] / counted).toFixed(2)])]);

  const sorted = order.map(i => scores[i]);
  section('STAR · Scoring round',
    [['Candidate','Rank','Stars'], ...order.map(i => [names[i], sorted.indexOf(scores[i])+1, scores[i]])],
    ...(report.tiebreaks?.scoring ?? []),
    finalists ? finalists.join(' and ')+' advance to the automatic runoff.'
      : 'Tie for a finalist place at '+stars(sorted[1])+'. No runoff. The lab leaves the tie unresolved.');
  if (finalists) {
    const [x,y] = preferences;
    const {expressed,equal,majority,rows} = runoffStats(report);
    const margin = Math.abs(x-y);
    section('STAR · Automatic runoff',
      ballotCount+' − '+equal+' with equal support = '+expressed+' with a preference.',
      expressed ? 'Majority of expressed preferences = '+majority+'.'
        : 'No expressed preferences. A majority and preference shares are unavailable.',
      [['Preference','Ballots','Of all '+counted,'Of '+expressed+(expressed === 1 ? ' preference' : ' preferences')],
        ...rows],
      ...(report.tiebreaks?.runoff ?? []),
      report.decidedBy ? winnerLabel(report)+'.'
        : winner ? winner+' wins by '+margin+(margin === 1 ? ' vote.' : ' votes.')
        : 'Tied runoff. The lab leaves the tie unresolved.');
  }
  section('Source ballots', 'Current scores in ballot order, from 0 (worst) to 5 (best).',
    [['Ballot', ...names], ...ballots.map((row,i) => [i+1, ...row])]);
  return sections;
}

function aligned(table) {
  const widths = table[0].map((_,i) => Math.max(...table.map(row => String(row[i]).length)));
  const lines = table.map(row => row.map((cell,i) => {
    const text = String(cell);
    return i && table[0][0] !== 'Method' ? text.padStart(widths[i]) : text.padEnd(widths[i]);
  }).join('  ').trimEnd());
  lines.splice(1, 0, widths.map(n => '-'.repeat(n)).join('  '));
  return lines.join('\n');
}

export function tabulatedText(sections) {
  return sections.map(({heading,blocks},i) => {
    const rule = '='.repeat(70);
    const header = i ? '['+heading+']' : rule+'\n'+heading.toUpperCase()+'\n'+rule;
    return [header, ...blocks.map(block => Array.isArray(block) ? '\n'+aligned(block)+'\n' : block)].join('\n').trimEnd();
  }).join('\n\n')+'\n';
}
