// Teaching comparisons only. The Rust report supplies every STAR decision.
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
  const rows = [['STAR', winner ?? 'Unresolved tie', 'Top two, then runoff']];
  function compare(method, totals, rule) {
    const top = Math.max(...totals);
    const leaders = names.filter((_,i) => totals[i] === top);
    const outcome = leaders.length > 1 ? 'Tie · '+leaders.join(', ')
      : leaders[0] + (winner && leaders[0] !== winner ? ' · Different winner' : '');
    rows.push([method, outcome, rule]);
  }
  compare('Score', scores, 'Highest point total');
  compare('Approval', approvals, 'Each score of 3 or more counts as approval');
  if (ambiguous) rows.push(['Choose-One', 'Unknown', 'A ballot has tied favorites']);
  else if (!first.some(Boolean)) rows.push(['Choose-One', 'No votes', 'All scores are zero']);
  else compare('Choose-One', first, 'One vote for a unique favorite. All-zero rows abstain.');
  const totals = names.map((name,i) => [name, scores[i], approvals[i], ambiguous ? '—' : first[i]]);
  return {rows, totals};
}

function matchups(names, ballots) {
  return names.map((_,i) => names.map((_,j) => {
    if (i === j) return null;
    const counts = [0,0,0];
    for (const row of ballots) {
      counts[row[i] > row[j] ? 0 : row[i] === row[j] ? 1 : 2]++;
    }
    return counts;
  }));
}

function patterns(ballots) {
  const groups = new Map();
  for (const row of ballots) {
    const key = row.join(',');
    if (!groups.has(key)) groups.set(key, [0, ...row]);
    groups.get(key)[0]++;
  }
  return [...groups.values()].sort((a,b) => b[0] - a[0]);
}

// Use the same headings, lines and table cells on screen and in the text file.
export function tabulation(title, report, ballots) {
  const {setup:{candidates:names}, counted, finalists, scores, preferences, winner, status} = report;
  const sections = [];
  function section(heading, ...blocks) {
    sections.push({heading, blocks});
  }
  const outcome = winner ? winner+' wins' : !counted ? 'No ballots'
    : finalists ? 'Unresolved runoff tie' : 'Unresolved finalist tie';
  const ballotCount = counted + (counted === 1 ? ' ballot' : ' ballots');
  const headline = [title, 'Synthetic practice only · '+ballotCount+' · '+names.length+' candidates',
    'STAR (Score Then Automatic Runoff) · '+outcome+' · '+status];
  const order = names.map((_,i) => i).sort((i,j) => scores[j] - scores[i]);
  const leader = order[0];
  if (winner && scores[leader] > scores[names.indexOf(winner)]) {
    const [a,b] = preferences; // The points leader is first in the Rust report.
    headline.push('Runoff reversal — '+names[leader]+' led '+scores[leader]+' to '+scores[names.indexOf(winner)]
      +' on points. '+winner+' won the runoff '+b+' to '+a+'.');
  }
  section('Tabulation results', ...headline);
  if (!counted) {
    section('Scoring round', [['Candidate','Points'], ...names.map((name,i) => [name,scores[i]])],
      'No runoff. Add a practice ballot and reopen this report.');
    return sections;
  }

  const matrix = matchups(names, ballots);
  const label = name => finalists?.includes(name) ? '*'+name : name;
  const beatsAll = names.find((_,i) => matrix[i].every(pair => !pair || pair[0] > pair[2]));
  const losesAll = names.find((_,i) => matrix[i].every(pair => !pair || pair[0] < pair[2]));
  section('Preference matrix',
    'Read each cell from left to right. Row preferred – equal scores – column preferred.',
    finalists ? '* marks the two STAR finalists. Other matchups are for comparison only.'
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
    [['Candidate','Points','Approvals','First choices'], ...totals]);
  section('Ballot patterns', 'Identical ballots are grouped. Each copy counts once.',
    [['Count ×', ...names], ...patterns(ballots)]);
  const ratings = [5,4,3,2,1,0];
  section('Score distribution', 'Each rating column counts ballots. The average includes zeros.',
    [['Candidate', ...ratings, 'Points', 'Avg'], ...names.map((name,i) =>
      [name, ...ratings.map(n => ballots.filter(row => row[i] === n).length),
        scores[i], (scores[i] / counted).toFixed(2)])]);

  const sorted = order.map(i => scores[i]);
  section('STAR · Scoring round',
    [['Candidate','Rank','Points'], ...order.map(i => [names[i], sorted.indexOf(scores[i])+1, scores[i]])],
    finalists ? finalists.join(' and ')+' advance to the automatic runoff.'
      : 'Tie for a finalist place at '+sorted[1]+(sorted[1] === 1 ? ' point.' : ' points.')+' No runoff. The lab leaves the tie unresolved.');
  if (finalists) {
    const [x,y,equal] = preferences;
    const expressed = x+y;
    const margin = Math.abs(x-y);
    const share = (n,total) => total ? (100*n/total).toFixed(1)+'%' : 'Unavailable';
    section('STAR · Automatic runoff',
      ballotCount+' − '+equal+' with equal support = '+expressed+' with a preference.',
      expressed ? 'Majority of expressed preferences = '+(Math.floor(expressed/2)+1)+'.'
        : 'No expressed preferences. A majority and preference shares are unavailable.',
      [['Preference','Ballots','Of all '+counted,'Of '+expressed+(expressed === 1 ? ' preference' : ' preferences')],
        [finalists[0], x, share(x,counted), share(x,expressed)],
        [finalists[1], y, share(y,counted), share(y,expressed)],
        ['Neither (equal)', equal, share(equal,counted), '—']],
      winner ? winner+' wins by '+margin+(margin === 1 ? ' vote.' : ' votes.')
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
