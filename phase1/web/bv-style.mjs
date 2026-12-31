// Report à la BV. This Lab counts the ballots and breaks the ties. Only the layout follows
// BetterVoting.com, with whole percentages. BetterVoting gives its colors by
// place. Here each choice keeps its color from the Lab, whatever its place.
import {choiceColor} from './charts.mjs?v=19';
import {runoffStats} from './tabulation.mjs?v=29';

const percent = part => part > 0 && part < .01 ? '<1%' : Math.round(100*part)+'%';

// The ballots after the # in the link. Anything unexpected gives null.
export function readBallots(hash) {
  const link = new URLSearchParams(hash.replace(/^#/,'')), names = link.getAll('choice');
  const rows = (link.get('rows') ?? '').split('.').filter(Boolean).map(row => [...row].map(Number));
  const lotOrder = (link.get('draw') ?? '').split('.').filter(Boolean).map(i => names[i]);
  if (names.length < 2 || names.length > 12 || new Set(names).size < names.length || names.some(name => !name.trim() || name.length > 60)) return null;
  if (!rows.length || rows.length > 1000 || rows.some(row => row.length !== names.length || row.some(score => !(score >= 0 && score <= 5)))) return null;
  if (lotOrder.length !== names.length || new Set(lotOrder).size < names.length || lotOrder.includes(undefined)) return null;
  const id = link.get('bv') ?? '';
  return {title:(link.get('title') ?? '').slice(0,120),names,rows,lotOrder,id:/^[a-z0-9]{4,12}$/.test(id) ? id : null};
}

// BetterVoting leaves out a ballot that gives every choice the same score. The Lab counts it, so say
// what differs. The winner is the same either way.
export function leftOut(rows) {
  const same = rows.filter(row => row.every(score => score === row[0])).length, left = rows.length-same, them = same === 1 ? 'it' : 'them';
  return same ? (same === 1 ? '1 ballot gives' : same+' ballots give')+' every choice the same score. The Lab counts '+them+' as Equal Support. BetterVoting leaves '+them+' out, so '
    +(left ? 'its Total would be '+left+'.' : 'it would show no result.') : '';
}

// The draw order, if it decided who reached the runoff or who won.
export const drawLine = ({decidedBy,drawnFinalists,setup}) => decidedBy === 'lot order' || drawnFinalists?.by === 'by lot' ? 'Draw order · '+setup.tie_policy.lot_order.join(', ')+'.' : '';
// Choices with the same total follow the draw order, as on BetterVoting.
export function bvStyle(report) {
  const {scores,winner,finalists,decidedBy,counted,setup:{candidates:names,tie_policy}} = report, total = name => scores[names.indexOf(name)];
  const draw = tie_policy?.lot_order ?? names, byStars = [...names].sort((a,b) => total(b)-total(a) || draw.indexOf(a)-draw.indexOf(b));
  const pair = [winner,finalists.find(name => name !== winner)];
  // The Scoring Round goes by stars, so a runoff that reverses it is easy to see. BetterVoting puts the winner first.
  const order = [...total(pair[1]) > total(winner) ? [...pair].reverse() : pair,...byStars.filter(name => !pair.includes(name))];
  const {expressed,equal,rows} = runoffStats(report), most = Math.max(...scores), votes = name => rows.find(([finalist]) => finalist === name)[1];
  return {
    voters:counted, winner, tied:!!decidedBy, reversed:total(pair[1]) > total(winner),
    scoring:order.map(name => ({name,n:total(name),size:most ? total(name)/most : 0,color:choiceColor(names,name)})),
    pie:expressed ? pair.map(name => ({name,n:votes(name),part:votes(name)/expressed,label:Math.round(100*votes(name)/expressed)+'%',color:choiceColor(names,name)}))
      // Without a preference on any ballot, one gray circle says so. BetterVoting leaves the box empty.
      : [{name:'Equal Support',text:equal+(equal === 1 ? ' ballot' : ' ballots'),part:1,label:'100%',color:'equal'}],
    equalShare:equal+' of '+counted+(counted === 1 ? ' voter (' : ' voters (')+(100*equal/counted).toFixed(1)+'%) gave equal support to the two finalists.'+(expressed ? '' : ' Neither gets a vote.'),
    runoff:[...pair.map(name => [name,votes(name),percent(votes(name)/counted),expressed ? percent(votes(name)/expressed) : '—']),
      ['Equal Support',equal,percent(equal/counted),''],['Total',counted,'100%',expressed ? '100%' : '—']]
  };
}
