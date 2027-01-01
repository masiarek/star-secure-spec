// One count as a YAML file, with every number the Lab has. Step by step offers it as a download.
import {comparisons, irvPick, reversal} from './tabulation.mjs?v=31';
import {instantRunoff, instantWinner, rankedRobin} from './compare.mjs?v=12';
import {voterName, why} from './levels.mjs?v=54';
import {headline, tiebreakNote} from './glance.mjs?v=24';
import {readBallots} from './bv-style.mjs?v=23';
import {election, headToHead, most, names, numbers, runoff, sameBallots, say, scores, steps, totals} from './yaml.mjs?v=3';

// The ballots after the # in the link. A dash is a blank. The usual voters don't need their names in the link.
export function readReport(hash) {
  const link = new URLSearchParams(hash.replace(/^#/,'')), written = (link.get('rows') ?? '').split('.').filter(Boolean);
  link.set('rows',written.map(row => row.replaceAll('-','0')).join('.'));
  const given = readBallots('#'+link);
  if (!given || given.names.includes('Equal Support')) return null;
  const people = link.getAll('voter').map(name => name.replace(/\p{C}/gu,'').trim() || 'A voter');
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

// What other voting methods make of the same scores. The YAML file and Step by step both print it.
export function methods(report, rows) {
  const {setup:{candidates:choices},scores:stars} = report, list = new Intl.ListFormat('en');
  const yes = [[3,'3 or more stars'],[4,'4 or 5 stars'],[5,'5 stars']].map(([least,label]) => {
    const values = choices.map((_,i) => rows.filter(row => row[i] >= least).length);
    return {label,values,winner:most(choices,values)};
  });
  const first = comparisons(report,rows).totals.map(row => row[3]), split = first.includes('—');
  const irv = eliminations(choices,rows), sure = irv.winner ?? instantWinner(choices,rows);
  const robin = rankedRobin(choices,rows), tie = ids => 'a tie between '+list.format(ids.map(i => choices[i]));
  return {
    score:{values:stars,winner:most(choices,stars)}, approval:yes,
    plurality:split ? {winner:'unknown, because a ballot has two favorites'} : {values:first,winner:most(choices,first)},
    irv:{winner:sure ?? 'not decided',rounds:irv.rounds.map(({votes,out}) => ({votes,out:out.length ? list.format(out)+(out.length > 1 ? ' are out' : ' is out') : ''})),
      note:!irv.note ? '' : irv.winner || !sure ? irv.note : irv.note.replace(' A tiebreak rule is needed to continue.','')+' However that tie is broken, '+sure+' wins.',compare:irvPick(report,rows)?.words},
    robin:{values:robin.scores,winner:robin.winner ?? tie(robin.leaders)},
    schulze:{winner:robin.schulze.winners.length === 1 ? choices[robin.schulze.winners[0]] : tie(robin.schulze.winners)}
  };
}

// The methods that clearly elect somebody else. The same winner again would only be clutter.
export const differs = report => ({winner}) => report.setup.candidates.includes(winner) && winner !== report.winner;

// The methods in Step by step's list of other winners. Approval is there with 3 or more stars as a yes, and Schulze only
// if it differs from Ranked Robin too. Score Voting isn't, because the report's first lines explain a runoff reversal.
export function otherWinners(report, rows) {
  const {approval:[yes],plurality,irv,robin,schulze} = methods(report,rows), other = differs(report);
  return [['Approval',yes],['Plurality',plurality],['RCV-IRV',irv],['Ranked Robin',robin],...schulze.winner === robin.winner ? [] : [['Schulze',schulze]]]
    .filter(([,count]) => other(count)).map(([method,count]) => ({method,...count}));
}

// The small signs beside the Lab's link to Step by step. ≠ means that the list above isn't empty. IRV has a plus or a
// minus only if one of the two winners beats every other choice one on one. Without such a choice there is no fair test.
export function signs(report, rows) {
  const others = otherWinners(report,rows), irv = others.some(({method}) => method === 'RCV-IRV') && irvPick(report,rows), {winner} = report;
  const beats = ' beats every other choice one on one.';
  return [
    ...others.length ? [{kind:'other',sign:'≠',words:'Another winner · '+others.map(({method,winner}) => method+' elects '+winner).join(', ')+'.'}] : [],
    ...irv && irv.best === irv.name ? [{kind:'plus',sign:'IRV +',words:'RCV-IRV does better here. It elects '+irv.name+', and '+irv.name+beats+' STAR elects '+winner+'.'}] : [],
    ...irv && irv.best === winner ? [{kind:'minus',sign:'IRV −',words:'RCV-IRV does worse here. It elects '+irv.name+', but '+winner+beats+' STAR elects '+winner+'.'}] : []
  ];
}

function otherMethods(report, rows) {
  const choices = report.setup.candidates, {score,approval,plurality,irv,robin,schulze} = methods(report,rows), other = differs(report);
  const counted = (key,values,note) => numbers(3,key,choices.map((name,i) => [name,values[i]]),note);
  const seen = [
    ...other(score) ? ['    Score Voting:',say(3,'winner',score.winner),counted('stars',score.values)] : [],
    ...approval.filter(other).flatMap(({label,values,winner}) => ['    Approval Voting if '+label+' mean yes:',say(3,'winner',winner),counted('approvals',values)]),
    ...other(plurality) ? ['    Plurality:',say(3,'winner',plurality.winner),counted('first_choices',plurality.values)] : [],
    ...other(irv) ? ['    RCV-IRV:',say(3,'winner',irv.winner),'      rounds:',
      ...irv.rounds.map(({votes,out}) => numbers(4,'-',votes,out).replace('-: ','- ')),
      ...irv.rounds.length ? [] : ['        []'],
      ...irv.note ? [say(3,'note',irv.note)] : [],...irv.compare ? [say(3,'compare',irv.compare)] : []] : [],
    ...other(robin) ? ['    Ranked Robin:',say(3,'winner',robin.winner),counted('pairs_won',robin.values,'a draw counts as half')] : [],
    ...other(schulze) ? ['    Schulze:',say(3,'winner',schulze.winner)] : []
  ];
  return seen.length ? ['  other_methods:   # only those with a different winner','    note: Estimates from the same scores. People might vote differently on another ballot.',...seen].join('\n') : null;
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
