// The new Lab design. One count in two forms, the text report and a few bars with a pie.
import {joinBlocks, mark, roundBlocks} from './count-text.mjs?v=1';
import {runoffStats, scoreOrder, winnerLabel} from './tabulation.mjs?v=31';

const share = (n,total) => (100*n/total).toFixed(1).replace('.0','')+'%';

export function headline(report) {
  const {winner,decidedBy,preferences,counted} = report;
  if (!counted) return 'No ballots yet';
  if (!winner) return 'Tie. No winner yet.';
  return decidedBy ? winnerLabel(report) : winner+' wins '+Math.max(preferences[0],preferences[1])+' to '+Math.min(preferences[0],preferences[1]);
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
// The Step by step report of these ballots. In its link a dash is a blank, and the voters are
// named only if they aren't the usual ones in the usual order.
export function fullReport({title,names,lotOrder,cells,voters,id}, usual) {
  const link = ballotLink(title,names,lotOrder,cells.map(row => row.map(score => score ?? '-')));
  if (voters.some((name,i) => name !== usual(i))) for (const name of voters) link.append('voter',name);
  if (id) link.set('bv',id);
  return 'report-style.html#'+link;
}
// The same count laid out like BetterVoting. An ID adds a link to the same ballots there.
export function bvReport(id, ...ballots) {
  const link = ballotLink(...ballots);
  if (id) link.set('bv',id);
  return 'report-bv.html#'+link;
}

// The two rules part ways only when three or more tie for too few places.
function tieRule(scores) {
  const place = [...scores].sort((x,y) => y-x), three = place[1] === place[2] && scores.filter(score => score === place[1]).length > 2;
  return 'Tie rule · the STAR Voting Library’s.'+(three ? ' BetterVoting’s is different when three or more tie.' : '');
}

// The whole count in words, for the Lab's text report and for Step by step, with the lines that the page marks.
// Step by step adds the ballots above it and the tables for checking below it. The Lab shows the ballots itself and
// leaves those tables out. Star totals have no percentages, because shares of the stars possible don't add up to 100.
export function countView(report, wide = false) {
  const {scores,counted,winner,tieSteps,setup:{candidates:names,tie_policy:policy}} = report, at = name => names.indexOf(name);
  if (!counted) return {text:'[Scoring round]\nThe two choices with the most stars advance.\nNo ballots yet.\n',marks:[]};
  const [x,y,equal] = report.preferences, {blocks} = roundBlocks({names,left:names.map((_,i) => i),scores,finalists:report.finalists.map(at),winner:at(winner),votes:[x,y],equal,
    scoring:tieSteps?.scoring,runoff:tieSteps?.runoff,lot:policy?.lot_order,tieRule:tieRule(scores),wide});
  return joinBlocks([...blocks,['[Winner]',mark(winner,'elected')]]);
}
export const reportText = report => countView(report).text;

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
