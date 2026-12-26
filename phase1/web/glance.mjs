// The new Lab design. One count in two forms, the text report and a few plain bars.
import {liveText, runoffStats, scoreOrder, winnerLabel} from './tabulation.mjs?v=21';

const share = (n,total) => (100*n/total).toFixed(1).replace('.0','')+'%';
// "of all 12", and just "of 1" for a single ballot.
export const ofAll = n => ' of '+(n === 1 ? '' : 'all ')+n;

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

// Both report pages count the ballots in the link again. They follow the #, so they stay in the browser.
function ballotLink(title, names, lotOrder, ballots) {
  const link = new URLSearchParams({title,rows:ballots.map(row => row.join('')).join('.')});
  for (const name of names) link.append('choice',name);
  if (lotOrder) link.set('draw',lotOrder.map(name => names.indexOf(name)).join('.'));
  return link;
}
// The Library's report page shows every number.
export const fullReport = (...ballots) => 'https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/reporting/report_styles.html#'+ballotLink(...ballots);
// The same count laid out like BetterVoting. An ID adds a link to the same ballots there.
export function bvReport(id, ...ballots) {
  const link = ballotLink(...ballots);
  if (id) link.set('bv',id);
  return 'report-bv.html#'+link;
}

// The Lab's report with a percentage beside every count. The count comes first and side notes,
// such as other methods, come last. The screen already shows the method, the scenario, the ballots
// and why the result reversed, so only the saved file repeats those. A tie lists the draw order.
export function reportText(title, report, ballots, toSave = false) {
  const {scores,counted,finalists,setup:{candidates:names}} = report, stats = runoffStats(report);
  const blocks = liveText(title,report,ballots).trimEnd().split(/\n\n(?=\[|Tabulating )/).map(block => {
    if (block.startsWith('[Scoring round]') && counted) {
      return addShares(block,names,name => share(scores[names.indexOf(name)],5*counted))
        .replace('most stars advance.','most stars advance.\nPercent of the '+5*counted+' stars possible.');
    }
    if (block.startsWith('[Automatic runoff]') && stats?.expressed) {
      const {expressed,equal,rows} = stats, votes = name => rows.find(([finalist]) => finalist === name)[1];
      const width = Math.max(...finalists.map(name => share(votes(name),expressed).length));
      // Without Equal Support both percentages would be the same, so each line has one. With it, the last
      // column adds up to every ballot, and Equal Support belongs only there. The words above name the two
      // columns, which keeps the lines short enough for a narrow panel.
      const text = addShares(block.replace(/\n\nShare of ballots with a preference\n[^]*$/,''),finalists,name =>
        equal ? share(votes(name),expressed).padEnd(width)+'  —  '+share(votes(name),counted) : share(votes(name),expressed))
        .replace('it rated higher.','it rated higher.\nPercent of the '+expressed+(equal ? ' with a preference, then of all '+counted+' ballots.'
          : (expressed === 1 ? ' ballot' : ' ballots')+' with a preference.'));
      if (!equal) return text;
      const column = text.split('\n').find(line => line.trimStart().startsWith(finalists[0]+'  —  ')).lastIndexOf('  —  ');
      return text.replace(/^ *Equal Support  —  .*$/m,line => line.padEnd(column)+'  —  '+share(equal,counted));
    }
    // Every ballot shows Equal Support, so only that line has a percentage.
    if (block.startsWith('[Automatic runoff]') && stats?.equal) {
      return block.replace(/^Equal Support  —  .*$/m,line => line+'  —  '+share(stats.equal,counted)+ofAll(counted))
        .replace('Majority and percentage shares are unavailable.','Neither finalist gets a vote.');
    }
    return block;
  });
  const note = block => /^\[(Runoff reversal|Different winners|Ranked Robin)/.test(block);
  const [head,...rest] = blocks;
  return [...(toSave ? [head] : []),...rest.filter(block => !note(block) && (toSave || !block.startsWith('Tabulating'))),...rest.filter(block => note(block) && (toSave || !block.startsWith('[Runoff reversal]')))].join('\n\n')+'\n';
}

// Every bar carries its number and its percentage, and says what the percentage is of.
export function glance(report) {
  const {scores,finalists,winner,counted,setup:{candidates:names}} = report, most = 5*counted;
  if (!counted) return null;
  const top = finalists ?? [];
  const order = scoreOrder(scores).sort((a,b) => top.includes(names[b])-top.includes(names[a]));
  const scoring = order.map(i => ({name:names[i],n:scores[i],most,share:share(scores[i],most),size:scores[i]/most,out:!!finalists && !top.includes(names[i])}));
  const stats = runoffStats(report);
  if (!stats) return {scoring,runoff:null};
  const {expressed,equal,majority,rows} = stats;
  return {scoring,runoff:{expressed,majority,
    votes:rows.slice(0,2).sort((a,b) => b[1]-a[1]).map(([name,n]) => ({name,n,share:expressed ? share(n,expressed) : null,all:equal ? share(n,counted) : null,size:expressed ? n/expressed : 0,wins:name === winner})),
    equal:equal ? {n:equal,share:share(equal,counted)} : null}};
}
