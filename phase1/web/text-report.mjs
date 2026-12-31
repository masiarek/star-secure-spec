// The Full report as text, for people. It follows the Library's tabulation pages: the ballots, each round,
// each tie step and the winner, then the tables for checking. Other methods come last, and only
// if they elect somebody else. The YAML file has the same numbers for software.
import {headline, reportText} from './glance.mjs?v=22';
import {differs, methods} from './full-report.mjs?v=30';
import {why} from './levels.mjs?v=53';

const width = 72;
const plural = (n, word) => n+' '+word+(n === 1 ? '' : 's');
// In a monospaced copy, keep scores under the middle of each choice to the nearest character.
function table(head, rows, align = '') {
  const all = [head,...rows].map(row => row.map(cell => String(cell ?? ''))), size = head.map((_,c) => Math.max(...all.map(row => row[c].length)));
  return all.map(row => ' '+row.map((cell,c) => {
    if (align[c] === 'c') return cell.padStart(Math.ceil((size[c]+cell.length)/2)).padEnd(size[c]);
    return !c || align[c] === 'l' ? cell.padEnd(size[c]) : cell.padStart(size[c]);
  }).join('  ').trimEnd());
}
// Break a long sentence between words and keep its indent. Lines with columns and the draw order stay whole.
const wrap = line => {
  if (line.length <= width || line.startsWith('Draw · ') || /\S {2,}\S/.test(line)) return line;
  const [,start,rest] = line.match(/^( *(?:\d+\. )?)(.*)$/), lines = [start], next = ' '.repeat(start.length);
  for (const word of rest.split(' ')) (lines.at(-1)+' '+word).length > width ? lines.push(next+word) : lines[lines.length-1] += (lines.at(-1).trim() && lines.at(-1) !== start ? ' ' : '')+word;
  return lines.join('\n');
};
const join = blocks => blocks.filter(Boolean).map(block => (Array.isArray(block) ? block.join('\n') : block).split('\n').map(wrap).join('\n')).join('\n\n')+'\n';

function ballotTable({names,cells,voters}, {finalists,scores}) {
  const [a,b] = finalists.map(name => names.indexOf(name)), blank = cells.flat().includes(null);
  const vote = row => { const gap = (row[a] ?? 0)-(row[b] ?? 0); return gap > 0 ? names[a] : gap < 0 ? names[b] : 'Equal Support'; };
  return {
    title:'[Ballots]', summary:plural(cells.length,'ballot')+'. 5 is best and 0 is worst.'+(blank ? ' A dash is a blank and counts as 0.' : ''),
    head:['Voter',...names,'Runoff vote'],
    body:cells.map((row,i) => [voters[i],...row.map(score => score ?? '-'),vote(row)]),
    total:['Total',...scores,'']
  };
}

// The rounds. The first tie says whose rule breaks it, and the first draw prints the whole order. Ten or more
// matchups in one step hide the result under them, and the preference matrix has each of them anyway.
const everyone = 'Still tied. The order drawn in advance decides.';
// The two rules part ways only when three or more tie for too few places.
export function tieRule(scores) {
  const place = [...scores].sort((x,y) => y-x), three = place[1] === place[2] && scores.filter(score => score === place[1]).length > 2;
  return 'Tie rule · the STAR Voting Library’s.'+(three ? ' BetterVoting’s is different when three or more tie.' : '');
}
function roundBlocks({rows}, report) {
  const {scores,setup:{tie_policy:{lot_order:order}}} = report;
  const text = reportText(report,rows,true).trimEnd()
    .replace(/\[(?:Scoring|Runoff) tiebreak\]\n/,'$&'+tieRule(scores)+'\n')
    .replace(everyone,line => line+'\nDraw · '+order.join(', ')+'.')
    .replace(/(?:^Head-to-head · .*\n){10,}/gm,lines => 'Head-to-head · All '+(lines.split('\n').length-1)+' pairs are in the preference matrix.\n');
  return text.split(/\n\n(?=\[)/);
}

function matrix({names}, rows, {finalists,winner}) {
  const mark = name => (finalists.includes(name) ? '* ' : '  ')+name, count = (i,j) => rows.filter(row => row[i] > row[j]).length;
  const beats = names.map((_,i) => names.filter((__,j) => j !== i && count(i,j) > count(j,i)).length), loses = names.map((_,i) => names.filter((__,j) => j !== i && count(i,j) < count(j,i)).length);
  const only = wins => names[wins.indexOf(names.length-1)];
  const unbeaten = names.filter((_,i) => !loses[i]), list = new Intl.ListFormat('en');
  // One cell in words. It is the pair that everybody has just seen in the runoff.
  const [a,b] = [winner,finalists.find(name => name !== winner)], [x,y] = [count(names.indexOf(a),names.indexOf(b)),count(names.indexOf(b),names.indexOf(a))], equal = rows.length-x-y;
  return ['[Preference matrix]','Every pair, one on one. Read each row from left to right:','ballots for the row – Equal Support – ballots for the column.','* marks a finalist.','',
    'Row '+a+', column '+b+' is the runoff, '+[x,equal,y].join('–')+'. '+plural(x,'ballot')+' scored '+a+' higher, '+equal+' scored both the same and '+y+' scored '+b+' higher.','',
    ...table(['',...names.map(mark)],names.map((name,i) => [mark(name),...names.map((_,j) => i === j ? '—' : [count(i,j),rows.length-count(i,j)-count(j,i),count(j,i)].join('–'))])),'',
    'Beats every other choice one on one (Condorcet winner) · '+(only(beats) ?? 'none'+(unbeaten.length > 1 ? '. '+list.format(unbeaten)+' are unbeaten.' : '')),
    'Loses to every other choice one on one (Condorcet loser) · '+(only(loses) ?? 'none')];
}

function distribution({names,cells}) {
  const blank = cells.flat().includes(null), middle = values => { const sorted = [...values].sort((x,y) => x-y), half = sorted.length/2; return Number.isInteger(half) ? (sorted[half-1]+sorted[half])/2 : sorted[Math.floor(half)]; };
  return ['[Score distribution]','How many ballots gave each score.','',
    ...table(['',5,4,3,2,1,0,...blank ? ['Blank'] : [],'Stars','Average','Median'],names.map((name,c) => {
      const given = cells.map(row => row[c]), stars = given.reduce((sum,score) => sum+(score ?? 0),0);
      return [name,...[5,4,3,2,1,0].map(score => given.filter(value => value === score).length),...blank ? [given.filter(value => value === null).length] : [],stars,(stars/cells.length).toFixed(2),middle(given.map(score => score ?? 0))];
    })),'',
    'Average · the stars divided by the number of ballots.',
    'Median · line up a choice’s scores from lowest to highest',cells.length % 2 ? 'and take the middle one.' : 'and go halfway between the two middle ones.',
    'STAR Voting doesn’t use the median to pick the winner.'];
}

// Only the methods that clearly elect somebody else, with the numbers behind each one.
function divergence({names}, report, rows) {
  const {approval:[yes],plurality,irv,robin,schulze} = methods(report,rows), other = differs(report);
  const counts = ({values}) => names.map((name,i) => [name,values[i]]).sort((x,y) => y[1]-x[1]).map(([name,n]) => name+' '+n).join(', ')+'.';
  const seen = [
    other(yes) && ['Approval',yes.winner,'Approval, if 3 or more stars mean yes · '+counts(yes)],
    other(plurality) && ['Plurality',plurality.winner,'Plurality, first choices · '+counts(plurality)],
    other(irv) && ['RCV-IRV',irv.winner,'RCV-IRV, round by round',...irv.rounds.map(({votes,out},i) => ' '+(i+1)+'. '+votes.map(([name,n]) => name+' '+n).join(', ')+'.'+(out ? ' '+out+'.' : '')),...irv.note ? [irv.note] : [],...irv.compare ? [irv.compare] : []],
    other(robin) && ['Ranked Robin',robin.winner,'Ranked Robin, pairs won, where a tied pair counts as half · '+counts(robin)],
    other(schulze) && schulze.winner !== robin.winner && ['Schulze',schulze.winner,'Schulze follows chains of wins between the pairs above.']
  ].filter(Boolean);
  return seen.length ? ['[Divergence from STAR · estimates]','The same scores, counted with other methods. People might vote differently on another ballot.','',
    ...table(['Method','Winner'],[['STAR',report.winner],...seen.map(row => row.slice(0,2))],' l'),...seen.flatMap(([,,...lines]) => ['',...lines])] : null;
}

function repeated({cells}) {
  const groups = new Map();
  for (const row of cells) { const key = row.map(score => score ?? '-').join(', '); groups.set(key,(groups.get(key) ?? 0)+1); }
  const same = [...groups].filter(([,n]) => n > 1).sort((x,y) => y[1]-x[1]);
  return same.length ? ['[Identical ballots]',...same.map(([row,n]) => ' '+n+' ballots gave '+row+'.')] : null;
}

function check({names}, {scores,finalists,preferences:[x,y]}, rows) {
  const [a,b] = finalists.map(name => names.indexOf(name)), votes = (i,j) => rows.filter(row => row[i] > row[j]).length;
  const same = names.every((_,i) => scores[i] === rows.reduce((sum,row) => sum+row[i],0)) && x === votes(a,b) && y === votes(b,a);
  return ['[Second count]',same ? 'This page counted the stars and the runoff votes for these two finalists twice. The counts agree.' : 'WARNING. A second count gave DIFFERENT numbers. Please report this link.'];
}

// Two parts: the count itself, then the tables for checking it.
export function textReport(given, report) {
  const rows = given.rows;
  // HTML and Copy use the same cells. Only the text version needs space padding.
  const ballots = ballotTable(given,report), {title,summary,head,body,total} = ballots;
  const rounds = join(roundBlocks(given,report));
  const grid = table(head,[...body,total],'l'+'c'.repeat(given.names.length)+'l');
  return {title:given.title || 'Practice ballots',result:headline(report),why:why(report),ballots,rounds,
    count:join([[title,summary],grid])+'\n'+rounds,
    audit:join([matrix(given,rows,report),distribution(given),repeated(given),check(given,report,rows),divergence(given,report,rows)])};
}
// Every report ends with its own address, so that a copy or a printed page leads back to the same ballots.
export const linkText = link => link ? '\n[Link to this report]\n'+link+'\n' : '';
export const plainText = ({title,result,why:reason,count,audit}, link) => [title,result,reason].filter(Boolean).map(wrap).join('\n')+'\n\n'+count+'\n'+audit+linkText(link);
