// The Full report. One count as a YAML file, with every number the Lab has.
import {comparisons, irvPick, reversal} from './tabulation.mjs?v=23';
import {instantRunoff, instantWinner, rankedRobin} from './compare.mjs?v=5';
import {voterName, why} from './levels.mjs?v=18';
import {headline, tiebreakNote} from './glance.mjs?v=11';
import {readBallots} from './bv-style.mjs?v=6';
import {election, headToHead, most, names, numbers, runoff, sameBallots, say, scores, steps, totals} from './yaml.mjs?v=1';

// The ballots after the # in the link. A dash is a blank. The usual voters don't need their names in the link.
export function readReport(hash) {
  const link = new URLSearchParams(hash.replace(/^#/,'')), written = (link.get('rows') ?? '').split('.').filter(Boolean);
  link.set('rows',written.map(row => row.replaceAll('-','0')).join('.'));
  const given = readBallots('#'+link);
  if (!given || given.names.includes('Equal Support')) return null;
  const people = (link.get('voters') ?? '').split('.').filter(name => /^[\p{L}\p{N}][\p{L}\p{N} '’-]{0,23}$/u.test(name));
  return {...given,cells:written.map(row => [...row].map(score => score === '-' ? null : Number(score))),
    voters:people.length === written.length ? people : written.map((_,i) => voterName(i))};
}

// RCV-IRV round by round, with names. Choices without a single vote drop out together, because no vote moves.
function eliminations(choices, rows) {
  const {rounds:seen,winner,note} = instantRunoff(choices,rows), last = seen.at(-1), name = i => choices[i];
  const rounds = seen.map(({active,votes,out}) => ({votes:active.map(i => [name(i),votes[i]]),out:out === undefined ? [] : [name(out)]}));
  const empty = winner || !last || last.out !== undefined ? [] : last.active.filter(i => !last.votes[i]);
  if (empty.length < 2 || empty.length === last.active.length) return {rounds,winner,note};
  const left = last.active.filter(i => !empty.includes(i)), rest = eliminations(left.map(name),rows.map(row => left.map(i => row[i])));
  rounds.at(-1).out = empty.map(name);
  return {...rest,rounds:[...rounds,...rest.rounds]};
}

function otherMethods(report, rows) {
  const {setup:{candidates:choices},scores:stars} = report, seen = [['Score Voting','stars',stars]];
  for (const [least,label] of [[3,'3 or more stars'],[4,'4 or 5 stars'],[5,'5 stars']]) {
    seen.push(['Approval Voting if '+label+' mean yes','approvals',choices.map((_,i) => rows.filter(row => row[i] >= least).length)]);
  }
  const lines = seen.flatMap(([method,unit,values]) => ['    '+method+':',say(3,'winner',most(choices,values)),numbers(3,unit,choices.map((name,i) => [name,values[i]]))]);
  const first = comparisons(report,rows).totals.map(row => row[3]), split = first.includes('—');
  lines.push('    Plurality:',say(3,'winner',split ? 'unknown, because a ballot has two favorites' : most(choices,first)),
    ...split ? [] : [numbers(3,'first_choices',choices.map((name,i) => [name,first[i]]))]);
  const irv = eliminations(choices,rows), sure = irv.winner ?? instantWinner(choices,rows), pick = irvPick(report,rows), list = new Intl.ListFormat('en');
  lines.push('    RCV-IRV:',say(3,'winner',sure ?? 'not decided'),'      rounds:',
    ...irv.rounds.map(({votes,out}) => numbers(4,'-',votes,out.length ? list.format(out)+(out.length > 1 ? ' are out' : ' is out') : '').replace('-: ','- ')),
    ...irv.rounds.length ? [] : ['        []'],
    ...irv.note ? [say(3,'note',irv.winner || !sure ? irv.note : irv.note.replace(' A tiebreak rule is needed to continue.','')+' However that tie is broken, '+sure+' wins.')] : []);
  if (pick) lines.push(say(3,'compare',pick.words));
  const robin = rankedRobin(choices,rows), tie = ids => 'a tie between '+list.format(ids.map(i => choices[i]));
  lines.push('    Ranked Robin:',say(3,'winner',robin.winner ?? tie(robin.leaders)),numbers(3,'pairs_won',choices.map((name,i) => [name,robin.scores[i]]),'a draw counts as half'),
    '    Schulze:',say(3,'winner',robin.schulze.winners.length === 1 ? choices[robin.schulze.winners[0]] : tie(robin.schulze.winners)));
  return ['  other_methods:','    note: Estimates from the same scores. People might vote differently on another ballot.',...lines].join('\n');
}

export function yamlReport({title,names:choices,lotOrder,cells,voters,id}, report) {
  const rows = cells.map(row => row.map(score => score ?? 0)), {scores:stars,finalists,preferences:[x,y,equal],winner,decidedBy,tiebreaks} = report;
  const sum = choices.map((_,i) => rows.reduce((total,row) => total+row[i],0)), [a,b] = finalists.map(name => choices.indexOf(name));
  const again = same => same ? 'same' : 'DIFFERENT';
  const surprise = reversal(report), note = tiebreakNote(report);
  return [
    election({title,method:'STAR',names:choices,lotOrder,cells,voters,winners:[winner],id},'STAR Voting Lab'),
    ['lab_report:',say(1,'result',headline(report)),say(1,'why',why(report)),...surprise ? [say(1,'runoff_reversal',surprise)] : [],
      '  ballots: {counted: '+rows.length+', with_a_blank: '+cells.filter(row => row.includes(null)).length+', all_zeros: '+rows.filter(row => !row.some(Boolean)).length+'}'].join('\n'),
    ['  scoring_round:',say(2,'rule','The two choices with the most stars go to the runoff.'),totals(2,stars,choices,finalists),names(2,'finalists',finalists),
      ...tiebreaks?.scoring.length ? [steps(2,'tiebreak',tiebreaks.scoring)] : [],...note ? [say(2,'note',note)] : []].join('\n'),
    runoff(1,{pair:finalists,votes:[x,y],equal,winner,decidedBy,tiebreak:tiebreaks?.runoff},rows,choices,voters),
    scores(1,choices,cells),
    sameBallots(1,cells),
    headToHead(1,choices,rows),
    otherMethods(report,rows),
    ['  checks:   # this page counts again and compares','    stars: '+again(stars.every((n,i) => n === sum[i])),
      '    runoff_votes: '+again(x === rows.filter(row => row[a] > row[b]).length && y === rows.filter(row => row[b] > row[a]).length)].join('\n')
  ].filter(Boolean).join('\n\n')+'\n';
}
