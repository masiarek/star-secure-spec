// The lesson plan behind levels.html. Nothing here touches the page, so check.mjs can test it.
import {examples} from './scenarios.mjs?v=34';
import {runoffStats, scoreOrder, stars} from './tabulation.mjs?v=27';
import {voterNames} from './charts.mjs?v=14';

const flavors = ['Chocolate','Vanilla','Mint'];

// Voting styles from the Library's gallery. Space shows them one at a time, in this order, starting with what the ballot
// asks for. A style is good when it follows the ballot's own rules and gives up nothing the voter wants to say. The rest are
// allowed too, and why says what each one gives up. The last one is a bigger ballot, with the flavors of a real poll.
export const styles = [
  {name:'Nuanced', page:'nuanced', scores:[5,2,0], good:true, says:'Chocolate is best, Vanilla is okay, Mint is last.',
    why:'Your favorite gets all 5 stars, and your ballot has a say between any two finalists.'},
  {name:'Decent Backup', page:'decent_backup', scores:[5,4,null], good:true, says:'Chocolate. If not, Vanilla is nearly as good.',
    why:'If Chocolate isn’t a finalist, your ballot still backs Vanilla over Mint.'},
  {name:'Not Much of a Backup', page:'not_much_of_a_backup', scores:[5,1,null], good:true, says:'Chocolate. Vanilla only if I have to.',
    why:'1 star helps Vanilla only a little, but it still puts Vanilla ahead of Mint.'},
  {name:'Anyone But…', page:'anyone_but', scores:[5,5,null], good:true, says:'Anything but Mint.',
    why:'It works if you like both the same. If you prefer one, score it higher.'},
  {name:'Traditional', page:'traditional', scores:[5,null,null], says:'Chocolate, and nothing else.',
    why:'If Chocolate isn’t a finalist, your ballot has no say between the two who are.'},
  {name:'Ranked', page:'ranked', scores:[5,4,3], says:'First, second and third, each with its own score.',
    why:'Mint is your last choice, but you still give it 3 stars. That can help it become a finalist.'},
  {name:'Compressed Middle', page:'compressed_middle', scores:[3,2,3], says:'They’re all roughly fine.',
    why:'Without a 5 and a 0, your ballot says less about who should be a finalist.'},
  {name:'Protest Vote', page:'protest_vote', scores:[null,1,null], says:'I dislike them all. Vanilla is the least bad.',
    why:'Vanilla is your best choice here, but 1 star hardly helps it become a finalist.'},
  {name:'Same Score for All', page:'same_score_for_all', scores:[3,3,3], says:'I like all three the same.',
    why:'Every flavor gains 3 stars, so your ballot can’t help one beat another.'},
  {name:'Nuanced, 8 flavors', page:'nuanced', scores:[2,5,4,0,3,1,4,3], good:true, says:'A score for every flavor, from 0 to 5.',
    names:['Banana','Chocolate','Coffee','Lemon','Mango','Mint','Strawberry','Vanilla'], poll:'https://bettervoting.com/pvqmk9',
    why:'You can show how much you like each one.'}
];

// These are two possible pairs after everyone's stars have been counted. One ballot can't pick the finalists.
export const runoffBallots = [
  {label:'Movie ballot', names:['Han Solo','Vader','Boba Fett','Leia','Luke'], scores:[5,0,1,4,4],
    pairs:[['Leia','Vader'],['Leia','Luke']]},
  {label:'Library ballot', names:['Andre','Blake','Carmen','David','Erin'], scores:[5,0,4,4,1],
    pairs:[['Carmen','Blake'],['Carmen','David']]}
];
export const pairLesson = {level:5,part:1,step:0};

// Each level adds one idea. A part is one ready-made election. Its steps appear one at a time.
// Levels with an href open a page that already teaches the idea.
export const levels = [
  {
    title:'Meet the ballot', idea:'Give each flavor 0 to 5 stars.',
    ask:'How would you score these?', ballot:true,
    parts:[{names:flavors, steps:['rules','ballot']}]
  },
  {
    title:'From ballot to row', idea:'One ballot becomes one row of numbers.',
    ask:'Where does each score go?', ballot:true,
    parts:[{names:flavors, steps:['row','moved','back','blank',...styles.map(() => 'style')]}]
  },
  {
    title:'Add up the stars', idea:'The two flavors with the most stars advance.',
    ask:'Which two will advance to the runoff?',
    parts:[
      {example:'first', steps:['ballots','totals','finalists']},
      {example:'breakfast', idea:'A tie for the last spot gets up to three checks.', ask:'Who joins Waffles in the runoff?',
        question:'What should we have for breakfast?', unit:'choice', steps:['ballots','totals','pairs','fives','finalists']}
    ]
  },
  {
    title:'The automatic runoff', idea:'Each ballot is one vote for the finalist it scored higher.',
    ask:'Can the flavor with the most stars lose?',
    parts:[
      {example:'first', ask:'Who wins the runoff?', steps:['finalists','runoff']},
      {example:'surprise', steps:['finalists','runoff','why']}
    ]
  },
  {
    title:'Equal Support', idea:'Follow each ballot into the runoff.',
    ask:'What happens if both finalists get the same score on one ballot?',
    // Six ballots come in one at a time. Then each one goes into a box for the runoff.
    parts:[
      {example:'quiz', guided:true, steps:[...Array(6).fill('add'),'finalists',...Array(6).fill('drop'),'why']},
      {steps:['compare'], idea:'Your favorite is out. Who gets your vote?',
        ask:'The two candidates with the most stars across all ballots are the finalists. Try two possible pairs with the same ballot.'}
    ]
  },
  {
    title:'Your turn', idea:'Score it with your own group.',
    ask:'Which flavor wins in this room?', grid:true,
    parts:[{names:flavors, steps:['ballots','totals','finalists','runoff','why']}]
  },
  {
    title:'A big crowd', idea:'Hundreds of voters, the same two rounds.',
    ask:'Which pet do hundreds of voters pick?',
    href:'https://bettervoting.com/pet/results', where:'BetterVoting'
  },
  {
    title:'Ties', idea:'A tied runoff goes to the finalist with more stars.',
    ask:'One vote each. Now what?',
    href:'play.html?scenario=runoff1', where:'STAR Voting Lab'
  },
  {
    title:'Other voting methods', idea:'The same voters can get a different winner.',
    ask:'Would choose-one voting pick the same flavor?',
    href:'play.html?scenario=second', where:'STAR Voting Lab'
  }
];

// The first look at a ballot, laid out like Equal Vote's printed one: how to mark it above, how it counts below.
export const ballotRules = {
  mark:['Give your favorite 5 stars.','Give your last choice 0, or leave it blank. A blank counts as 0.','Equal scores are allowed.','Score the other flavors as you like.'],
  count:['The two flavors with the most stars are the finalists.','Your full vote goes to the finalist you prefer.','The finalist with the most votes wins.']
};
// Where level 1 sends anyone who wants more. The page shows these only once the ballot has a score.
export const moreOn = [
  {text:'equal scores', ...pairLesson},
  {text:'blank or 0', level:2, step:'blank'},
  {text:'finalists', level:3}
];

// Open polls on BetterVoting. Anyone can vote, and each vote is saved there.
export const realBallots = [
  {title:'Share an ice cream', note:'3 flavors', href:'https://bettervoting.com/b7m6kv'},
  {title:'Plan a weekend', note:'5 ideas', href:'https://bettervoting.com/7pbvrg'},
  {title:'Find the best ice cream', note:'8 flavors', href:'https://bettervoting.com/pvqmk9'},
  {title:'Choose one or give stars', note:'6 flavors', href:'https://bettervoting.com/f72x9p'}
];
// For a meeting chat, one poll on each line.
export const pollLinks = realBallots.map(({title,note,href}) => title+' ('+note+'): '+href).join('\n');

export const stylesPage = 'https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/voting_styles/';

// Level 2 writes a ballot the way a file lists it. The first line has the names. The next line has that
// ballot's scores in the same order. A blank counts as 0.
export const rowText = scores => scores.map(score => score ?? 0).join(',');
export const rowWords = (names, scores) => new Intl.ListFormat('en').format(scores.map((score,i) =>
  names[i]+' got '+(score ?? 0)+(i ? '' : score === 1 ? ' star' : ' stars')))+'.';
// A ballot for anyone who arrives without scoring one, and rows to turn back into ballots.
export const sampleRow = [3,1,2];
export const practiceRows = [[3,1,2],[0,5,5],[4,0,1],[2,5,3],[5,5,0]];
// What to say about a ballot being marked from a row. A mistake comes first.
export function rowCheck(names, row, scores) {
  const wrong = row.findIndex((score,i) => scores[i] !== null && scores[i] !== score);
  if (wrong >= 0) return {text:names[wrong]+' has '+scores[wrong]+' on this ballot. The row says '+row[wrong]+'.', bad:true};
  const next = scores.indexOf(null);
  return next < 0 ? {text:'Yes. '+rowWords(names,row), done:true} : {text:'Which number is for '+names[next]+'?'};
}

export const partData = ({level,part}) => {
  const lesson = levels[level-1], item = lesson.parts[part];
  const example = item.example && examples[item.example];
  return {...lesson, ...item, names:item.names ?? example?.names, rows:example?.rows ?? [],
    lotOrder:example?.lotOrder, betterVotingId:example?.betterVotingId};
};

// Space walks through every step, then every election, then the next level. Null is the level list,
// where a level that opens another page gets its turn.
export function nextPlace(place) {
  if (!place) return {level:1,part:0,step:0};
  const {level,part,step} = place, {parts} = levels[level-1];
  if (step+1 < parts[part].steps.length) return {level,part,step:step+1};
  if (part+1 < parts.length) return {level,part:part+1,step:0};
  return levels[level]?.parts ? {level:level+1,part:0,step:0} : null;
}

export function previousPlace(place) {
  if (!place) return null;
  const {level,part,step} = place;
  if (step) return {level,part,step:step-1};
  const last = (level,part) => ({level,part,step:levels[level-1].parts[part].steps.length-1});
  if (part) return last(level,part-1);
  const before = levels[level-2]?.parts;
  return before ? last(level-1,before.length-1) : null;
}

// A link names the level and, when there are several, the election. An unknown one opens the list.
export function readPlace(search) {
  const params = new URLSearchParams(search), level = Number(params.get('level'));
  const parts = levels[level-1]?.parts;
  if (!parts) return null;
  const part = Number(params.get('part') ?? 1)-1;
  return {level, part:parts[part] ? part : 0, step:0};
}
// The Library explains each level: why this example, what to ask, and a video. Its headings are 'Level 1: Meet the ballot'.
const library = 'https://masiarek.github.io/star-voting-library/01_STAR/';
export const guide = library+'01_Learn/hands_on/star_levels.html';
export const guideLink = level => guide+'#level-'+level+'-'+levels[level-1].title.toLowerCase().replaceAll(' ','-');
// The Library also has a section on each of the Lab's scenarios, with a part for students and a part for teachers.
// Its heading is the first part of the scenario's title. The blank grid has none.
export const scenarioLink = key => key === 'blank' ? null : library+'02_Examples/voting_lab/#'+examples[key].title.split(' · ')[0].toLowerCase().replaceAll(' ','-');
export const placeLink = place => place ? '?level='+place.level+(place.part ? '&part='+(place.part+1) : '') : 'levels.html';

const list = names => new Intl.ListFormat('en').format(names);

// One ballot in words. A blank counts as 0 here, as it does on BetterVoting.
export function ballotWords(names, scores) {
  if (scores.every(score => score === null)) return ['Click a score to start.'];
  const groups = [5,4,3,2,1,0].map(n => names.filter((_,i) => (scores[i] ?? 0) === n)).filter(group => group.length);
  if (groups.length === 1) return ['Every flavor has the same score. That’s allowed, but it doesn’t help one beat another.'];
  const [first,...rest] = groups;
  return [
    // Only the order. A 0 doesn't tell us whether the voter dislikes a flavor.
    'Your order: '+list(first)+' first'+rest.map(group => ', then '+list(group)).join('')+'.',
    ...groups.filter(group => group.length > 1).map(group => list(group)+' have the same score. If '+(group.length === 2 ? 'both' : 'two of them')+' are finalists, that’s Equal Support.')
  ];
}

export const scoreWords = score => score === null ? 'Blank. Counts as 0.' : stars(score)+(score === 5 ? '. The best score.' : score === 0 ? '. The worst score.' : '.');

// Things to try on the first ballot. Each gets a check mark the first time it happens.
export const tries = [
  {id:'best', text:'Give your favorite 5 stars.', done:({after}) => after.includes(5)},
  {id:'change', text:'Change your mind. Pick a different score.', done:({before,after}) => after.some((s,i) => s !== null && before[i] !== null && s !== before[i])},
  {id:'same', text:'Give two flavors the same score.', done:({after}) => after.some((s,i) => s !== null && after.indexOf(s) !== i)},
  {id:'blank', text:'Click a score again to clear it. Blank counts as 0.', done:({before,after}) => after.some((s,i) => s === null && before[i] !== null)}
];

export const voterName = i => voterNames[i] ?? 'Voter '+(i+1);

// Levels 3 and 4 use the same five friends. Their edits, undo stack and reset belong to the example.
export const tableKey = ({level,part}) => levels[level-1].parts[part].example ?? level+'-'+part;

// Only offer a copy for the same three flavors. The second ice cream election lists Vanilla first.
export function practiceCopy(names, scores) {
  if (!scores?.some(s => s !== null) || names.length !== flavors.length || !flavors.every(name => names.includes(name))) return null;
  return names.map(name => scores[flavors.indexOf(name)]);
}

// The group grid and My ballot both skip untouched rows. A deliberate zero is a score.
export const markedRow = scores => scores.some(score => score !== null) ? scores.map(score => score ?? 0) : null;
export function castBallots({ballots,voters}) {
  const rows = ballots.map(markedRow), at = rows.map((_,i) => i).filter(i => rows[i] !== null);
  return {at, ballots:at.map(i => rows[i]), voters:at.map(i => voters[i])};
}
// Name the next action while the presenter can still pause on the current answer.
export function groupAction(step, size) {
  if (step === 'ballots') return size ? 'Count '+size+(size === 1 ? ' ballot' : ' ballots') : 'Count ballots';
  return {totals:'Show finalists',finalists:'Show runoff',runoff:'Explain result',why:'Return to levels'}[step];
}

export function nextVoter(voters) {
  let i = voters.length;
  while (voters.includes(voterName(i))) i++;
  return voterName(i);
}

// N and D work the same in the Lab and in the grid of level 6. N finds the next row without a score, and starts again at the top.
const isBlank = scores => scores.every(score => score === null);
export function nextBlankRow(rows, after = -1) {
  const blank = rows.flatMap((row,i) => isBlank(row) ? [i] : []);
  return blank.find(i => i > after) ?? blank[0] ?? null;
}
// D copies the previous ballot into the blank row with the cursor. From any other row the copy joins at the end.
export function duplicateBallot({ballots,voters}, row = null) {
  const here = row === ballots.length || !!ballots[row] && isBlank(ballots[row]), to = here ? row : ballots.length;
  const previous = ballots.slice(0,to).findLast(scores => !isBlank(scores));
  if (!previous) return null;
  const next = {ballots:ballots.map(scores => [...scores]),voters:[...voters]};
  if (to === ballots.length) next.voters.push(nextVoter(voters));
  next.ballots[to] = [...previous];
  return {...next,to,here};
}

// Scores copied from a spreadsheet, or typed with commas or spaces. A heading row with these
// choices and a first column of names are both optional. One bad cell stops the whole paste.
export function readPaste(text, names, column = 0) {
  const lines = text.replace(/\r\n?/g,'\n').split('\n');
  while (lines.length && !lines.at(-1).trim()) lines.pop();
  if (!lines.length) return {error:'There is nothing to paste.'};
  const split = text.includes('\t') ? line => line.split('\t') : /[,;]/.test(text) ? line => line.split(/[,;]/)
    : /^[\d\s]+$/.test(text) ? line => line.trim().split(/ +/) : line => [line];
  const table = lines.map(line => split(line).map(cell => cell.trim()));
  let width = Math.max(...table.map(row => row.length));
  while (width > names.length+1 && table.every(row => !row[width-1])) width--;
  // A full row starts at the first choice, wherever the cursor is.
  const named = width === names.length+1 ? 1 : 0, start = width >= names.length ? 0 : column;
  const under = names.slice(start,start+width-named);
  if (under.length < width-named) {
    return {error:'That is '+width+' columns, but only '+(names.length-start)+' fit here. Nothing was pasted.'};
  }
  const same = under.every((name,i) => name.toLowerCase() === table[0][i+named]?.toLowerCase());
  const heading = same && table.length > 1 ? 1 : 0, rows = [];
  for (const [r,row] of table.entries()) {
    if (r < heading) continue;
    const cells = under.map((_,i) => row[i+named] ?? ''), voter = named && row[0] || null;
    const bad = cells.findIndex(cell => !/^[0-5]?$/.test(cell));
    if (bad >= 0) {
      return {error:(voter ?? 'Row '+(r+1))+', '+under[bad]+' is “'+cells[bad].slice(0,20)+'”. Use 0 to 5, or leave it blank. Nothing was pasted.'};
    }
    rows.push({voter,scores:cells.map(cell => cell === '' ? null : Number(cell))});
  }
  return {start,rows};
}

// Fill in pasted rows from one row down. Extra rows become new voters.
export function pasteRows({ballots,voters}, {start,rows}, first, names) {
  const next = {ballots:ballots.map(row => [...row]),voters:[...voters]};
  rows.forEach(({voter,scores},i) => {
    const at = first+i;
    if (at === next.ballots.length) {
      next.ballots.push(names.map(() => null));
      next.voters.push(voter ?? nextVoter(next.voters));
    } else if (voter) next.voters[at] = voter;
    scores.forEach((score,j) => { next.ballots[at][start+j] = score; });
  });
  return next;
}

// The same table as text for a spreadsheet. Pasted back, it gives the same ballots.
export const copyTable = (names,{ballots,voters}) =>
  [['Voter',...names],...ballots.map((row,i) => [voters[i],...row.map(score => score ?? '')])].map(row => row.join('\t')).join('\n');

// Up to eight ballots, the sum of the scores stands under the bar. Above that, how many 5s, 4s and so on,
// so the line stays readable with 100 ballots.
export const smallCount = 8;
// While ballots are still coming in, room is how many there will be, so the bars grow instead of changing scale.
// A bar is solid. With mine, the place of one voter, that voter's part stands apart and has its number.
export function scoringBars({scores,finalists,setup:{candidates:names}}, ballots, room = ballots.length, mine = null) {
  const most = 5*room;
  const order = scoreOrder(scores).sort((a,b) => finalists.includes(names[b])-finalists.includes(names[a]));
  return order.map(i => {
    const given = ballots.map(row => row[i]);
    const counts = [5,4,3,2,1,0].map(n => [n,given.filter(score => score === n).length]);
    const small = room <= smallCount, own = small && given[mine] || 0;
    const before = own ? given.slice(0,mine).reduce((sum,n) => sum+n,0) : scores[i];
    return {
      name:names[i], out:!finalists.includes(names[i]), total:scores[i], caption:stars(scores[i]),
      parts:[{size:before/most},{size:own/most,text:String(own),mine:true},{size:(scores[i]-before-own)/most}].filter(({size}) => size),
      // One ballot has nothing to add up.
      given:small ? given.length > 1 ? given : [] : null,
      counts:small ? null : counts.map(([n,count]) => n+'★ × '+count)
    };
  });
}

// Both percentages, as BetterVoting prints them: of every ballot, and of ballots with a preference.
export function runoffRows(report, ballots, voters) {
  const {expressed,equal,rows} = runoffStats(report);
  const [a,b] = report.finalists.map(name => report.setup.candidates.indexOf(name));
  const side = row => row[a] === row[b] ? 2 : row[a] > row[b] ? 0 : 1;
  return rows.filter((_,s) => s < 2 || equal).map(([name,votes,ofAll,ofPreference],s) => ({
    name, votes, ofAll, ofPreference, equal:name === 'Equal Support', size:expressed ? votes/expressed : 0,
    who:ballots.length <= smallCount ? voters.filter((_,i) => side(ballots[i]) === s) : null
  }));
}

// Use the same comparison for an actual count and a hypothetical pair of finalists.
function preference(finalists, [a,b]) {
  return a === b ? 'Equal Support' : finalists[a > b ? 0 : 1];
}
export const runoffVote = ({setup,finalists},row) => preference(finalists,finalists.map(name => row[setup.candidates.indexOf(name)]));

export function pairQuestions({names,scores,pairs}) {
  return pairs.map(finalists => {
    const [x,y] = finalists, values = finalists.map(name => scores[names.indexOf(name)]);
    const [a,b] = values, vote = preference(finalists,values);
    return {finalists, vote,
      hint:x+' got '+stars(a)+' and '+y+' got '+stars(b)+'. '+(a === b ? 'Did you score either one higher?' : 'Which score is higher?'),
      answer:a === b ? 'Equal Support. Both got '+stars(a)+' from you. Those stars counted in the scoring round. Neither finalist gets a runoff vote from this ballot.'
        : 'One full vote for '+vote+'. You gave '+x+' '+stars(a)+' and '+y+' '+b+'. The higher score decides where your vote goes.'};
  });
}

// Level 5 · What a step shows: how many ballots are in, how many of them are in a box (null before the finalists),
// whose ballot is open, whose went into a box last, and whose box people guess next. Ballots that people add count from the last step of each kind.
export function guidedStep({steps}, step, length) {
  const name = steps[step], every = steps.filter(other => other === name).length;
  const nth = steps.slice(0,step+1).filter(other => other === name).length, done = nth === every;
  const dropped = name === 'add' ? null : name === 'finalists' ? 0 : name === 'drop' && !done ? nth : length;
  return {name, added:name === 'add' && !done ? nth : length, dropped, guess:dropped !== null && dropped < length ? dropped : null,
    last:name === 'drop' ? nth-1 : null, open:name === 'add' ? nth-1 : name === 'finalists' ? 0 : name === 'drop' ? done ? nth-1 : nth : null};
}
// Why a ballot went into its box. A favorite that is out comes first, because people think that vote is lost.
export function boxWords(report, row, voter) {
  const names = report.setup.candidates, vote = runoffVote(report,row), best = Math.max(...row);
  const score = name => row[names.indexOf(name)], [x,y] = report.finalists;
  const loved = names.filter(name => score(name) === best), lost = loved.every(name => !report.finalists.includes(name));
  const out = lost ? voter+'’s favorite'+(loved.length > 1 ? 's, ' : ', ')+list(loved)+(loved.length > 1 ? ', are out. ' : ', is out. ') : '';
  if (vote === 'Equal Support') return out+voter+' gave both finalists '+stars(score(x))+'. Both scores counted in the scoring round. In the runoff, that shows Equal Support, so neither gets the vote.';
  const other = vote === x ? y : x;
  return out+voter+' gave '+vote+' '+stars(score(vote))+' and '+other+' '+score(other)+', so '+vote+' gets the vote.';
}

// Level 3 ends with a tie for the last spot in the runoff. The lines come from the Lab's report, so they fit
// edited ballots too. A check that wasn't needed has no lines. Null means the stars decide on their own.
export function tieChecks({tiebreaks,drawnFinalists:drawn,finalists,setup}) {
  const lines = tiebreaks?.scoring ?? [];
  if (!lines.length) return null;
  const from = start => { const i = lines.findIndex(line => line.startsWith(start)); return i < 0 ? lines.length : i; };
  const five = from('Five-star ratings'), lot = from('Still tied.'), left = drawn?.tied ?? [];
  const plain = line => line.replace(/^(Head-to-head|Five-star ratings) · /,'');
  return {
    tied:lines[0],
    checks:[lines.slice(1,five).map(plain),lines.slice(five,lot).map(plain),
      drawn ? [list(drawn.names)+(drawn.names.length === 1 ? ' was' : ' were')+' drawn before '+list(left.filter(name => !drawn.names.includes(name)))+', so '+list(drawn.names)+(drawn.names.length === 1 ? ' advances.' : ' advance.')] : []],
    lots:drawn ? setup.tie_policy.lot_order.map(name => ({name, won:drawn.names.includes(name), tied:left.includes(name),
      note:drawn.names.includes(name) ? 'Advances' : left.includes(name) ? 'Drawn later' : finalists.includes(name) ? 'Already in the runoff' : 'Not in this tie'})) : []
  };
}

// The title over one person's ballot, and what it does in the runoff.
export const ballotTitle = voter => /^You\b/.test(voter) ? 'Your ballot' : voter+'’s ballot';
export function runoffWords(report, row) {
  const vote = runoffVote(report,row);
  return vote === 'Equal Support' ? 'Both finalists have the same score here, so this ballot shows Equal Support.'
    : 'In the runoff, this ballot is one vote for '+vote+'.';
}

// Did the flavor with the most stars win? Say why or why not. If a draw picked the finalists,
// say that first, because another draw could have changed the winner.
export function why({winner,finalists,preferences,scores,decidedBy,drawnFinalists:drawn,setup:{candidates:names}}) {
  const other = finalists.find(name => name !== winner);
  const lead = scores[names.indexOf(other)]-scores[names.indexOf(winner)];
  const votes = Object.fromEntries(finalists.map((name,i) => [name,preferences[i]]));
  const voters = n => n+(n === 1 ? ' voter' : ' voters');
  const lot = drawn ? new Intl.ListFormat('en').format(drawn.names)+' reached the runoff '+drawn.by+'. ' : '';
  if (decidedBy === 'lot order') return lot+'Tied on every count. The order drawn in advance decides.';
  if (decidedBy) return lot+'The runoff tied, so '+winner+' wins on '+decidedBy+'.';
  if (lead > 0) return lot+other+' has '+lead+' more '+(lead === 1 ? 'star' : 'stars')+', but '+voters(votes[winner])+' scored '+winner+
    ' higher and only '+votes[other]+' scored '+other+' higher.';
  if (lead === 0) return (lot || 'Both finalists have the same number of stars. ')+'More voters scored '+winner+' higher.';
  return lot+winner+' has the most stars and the most runoff votes.';
}
