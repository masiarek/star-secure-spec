// The new Lab design. One count in two forms, the text report and a few bars with a pie.
import {tieText} from './tie-text.mjs?v=1';
import {liveText, runoffStats, scoreOrder, winnerLabel} from './tabulation.mjs?v=27';

const share = (n,total) => (100*n/total).toFixed(1).replace('.0','')+'%';

export function headline(report) {
  const {winner,decidedBy,preferences,counted} = report;
  if (!counted) return 'No ballots yet';
  if (!winner) return 'Tie. No winner yet.';
  return decidedBy ? winnerLabel(report) : winner+' wins '+Math.max(preferences[0],preferences[1])+' to '+Math.min(preferences[0],preferences[1]);
}

// Add a percentage at the end of each choice's line, in a straight column.
function addShares(block, names, shareOf) {
  const lines = block.split('\n'), at = names.map(name => lines.findIndex(line => line.trimStart().startsWith(name+'  —  ')));
  const width = Math.max(...at.map(i => lines[i].length));
  at.forEach((i,n) => { lines[i] = lines[i].padEnd(width)+'  —  '+shareOf(names[n]); });
  return lines.join('\n');
}

// Two equal totals with only one of them in the runoff look like a mistake, so say why.
export function tiebreakNote({counted,finalists,scores,setup:{candidates:names}}) {
  if (!counted || !finalists) return '';
  const total = name => scores[names.indexOf(name)];
  const lucky = finalists.filter(name => names.some(other => !finalists.includes(other) && total(other) === total(name)));
  return lucky.length ? lucky.join(' and ')+(lucky.length === 1 ? ' advances' : ' advance')+' on a tiebreak.' : '';
}

// The report pages count the ballots in the link again. They follow the #, so they stay in the browser.
function ballotLink(title, names, lotOrder, ballots) {
  const link = new URLSearchParams({title,rows:ballots.map(row => row.join('')).join('.')});
  for (const name of names) link.append('choice',name);
  if (lotOrder) link.set('draw',lotOrder.map(name => names.indexOf(name)).join('.'));
  return link;
}
// The Full report is a YAML file with every number. In its link a dash is a blank, and the voters are
// named only if they aren't the usual ones in the usual order.
export function fullReport({title,names,lotOrder,cells,voters,id}, usual) {
  const link = ballotLink(title,names,lotOrder,cells.map(row => row.map(score => score ?? '-')));
  if (voters.some((name,i) => name !== usual(i))) for (const name of voters) link.append('voter',name);
  if (id) link.set('bv',id);
  return 'report.html#'+link;
}
// The same count laid out like BetterVoting. An ID adds a link to the same ballots there.
export function bvReport(id, ...ballots) {
  const link = ballotLink(...ballots);
  if (id) link.set('bv',id);
  return 'report-bv.html#'+link;
}

// The Lab's report with percentages in the runoff, where they add up to 100. The scoring round has only
// star totals, because shares of the stars possible don't add up to 100 and look like a mistake. The screen already
// shows the method, the scenario, the ballots and why the result reversed, so the text leaves those out.
// Other methods are in the Full report only. On the screen a tie shows what each step found. The Full report asks
// for `everyPair`, so it also lists each matchup in the tie.
export function reportText(report, ballots, everyPair = false) {
  const {finalists,tieSteps,setup:{candidates:names}} = report, stats = runoffStats(report);
  const blocks = liveText('',report,ballots).trimEnd().split(/\n\n(?=\[|Tabulating )/).map(block => {
    // One percentage, the same as in the pie. A second one, of all ballots, needed explaining.
    if (block.startsWith('[Automatic runoff]') && stats?.expressed) {
      const {expressed,rows} = stats, votes = name => rows.find(([finalist]) => finalist === name)[1];
      return addShares(block.replace(/\n\nShare of ballots with a preference\n[^]*$/,''),finalists,name => share(votes(name),expressed))
        .replace('it scored higher.','it scored higher.\nPercent of the '+expressed+(expressed === 1 ? ' ballot' : ' ballots')+' with a preference.');
    }
    // Every ballot shows Equal Support, so there is nothing to give a percentage of.
    if (block.startsWith('[Automatic runoff]') && stats?.equal) {
      return block.replace('Majority and percentage shares are unavailable.','Neither finalist gets a vote.');
    }
    if (block.startsWith('[Scoring tiebreak]') && !everyPair) return ['[Scoring tiebreak]',tieSteps.opening,...tieText(names,tieSteps.scoring)].join('\n')+block.slice(block.indexOf('\n\n'));
    if (block.startsWith('[Runoff tiebreak]') && !everyPair) return ['[Runoff tiebreak]',...tieText(names,tieSteps.runoff)].join('\n');
    return block;
  });
  return blocks.slice(1).filter(block => !/^(Tabulating|\[(Runoff reversal|Divergence|Ranked Robin))/.test(block)).join('\n\n')+'\n';
}

// What the bars and the pie show. A bar's size is its share of the longest one.
export function glance(report) {
  const {scores,finalists,winner,counted,setup:{candidates:names}} = report, longest = Math.max(1,...scores);
  if (!counted) return null;
  const top = finalists ?? [];
  const order = scoreOrder(scores).sort((a,b) => top.includes(names[b])-top.includes(names[a]));
  const scoring = order.map(i => ({name:names[i],n:scores[i],size:scores[i]/longest,out:!!finalists && !top.includes(names[i])}));
  const stats = runoffStats(report);
  if (!stats) return {scoring,runoff:null};
  const {expressed,equal,rows} = stats;
  return {scoring,runoff:{expressed,
    votes:rows.slice(0,2).map(([name,n]) => ({name,n,share:expressed ? share(n,expressed) : null,part:expressed ? n/expressed : 0,all:{share:share(n,counted),part:n/counted}})).sort((a,b) => (b.name === winner)-(a.name === winner) || b.n-a.n),
    equal:equal ? {n:equal,share:share(equal,counted),part:equal/counted} : null}};
}
