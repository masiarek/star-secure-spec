// Worked examples from the STAR Voting Library, BV2151, BV2150 and BV2225–26.
// Keep these lessons separate from the practice editor and its Undo stack.
import {compareSchulze} from './schulze.mjs?v=1';
import {headToHead} from './tiebreaks.mjs?v=2';

const copies = (n,...scores) => Array.from({length:n},()=>[...scores]);
const names = ['Andy','Beth','Carl'];
const nine = [[5,3,1],[5,3,1],[1,5,3],[1,5,3],[1,5,3],[3,1,5],[1,3,5],[1,3,5],[1,3,5]];
const eleven = [[5,3,1],[5,3,1],...nine];

export const lessons = {
  nine: {
    names, rows:nine, source:'bv2151_97hbpw',
    question:'Can three different counts agree?',
    setup:'Nine voters are choosing a council member. Andy has 2 first choices, Beth has 3 and Carl has 4.',
    insight:'All three methods elect Beth. Plurality counts only first choices, so Carl would win with 4.',
    next:'eleven', action:'Add two Andy voters →'
  },
  eleven: {
    names, rows:eleven, source:'bv2150_dxg8pb',
    question:'What changes with two more voters?',
    setup:'The original nine voters keep their ballots. Two new voters prefer Andy, then Beth, then Carl. Now Andy has 4 first choices, Beth has 3 and Carl has 4.',
    insight:'The two new voters put Carl last, yet their ballots make Carl the RCV-IRV winner. Without them, Beth, their second choice, wins. This is the No-Show paradox.',
    next:'equal', action:'Try equal favorites →'
  },
  cycle: {
    // Condorcet.Vote supplies ranks. The illustrative scores and ASCII IDs are local.
    names:['Adele','Camille','Sophie'],
    rows:[...copies(40,3,5,1), ...copies(35,5,1,3), ...copies(25,1,3,5)],
    question:'What happens when everyone wins one matchup?',
    setup:'100 voters form a cycle. Camille beats Adele, Adele beats Sophie, and Sophie beats Camille. We give first, second and third choices 5, 3 and 1 stars for the STAR example.',
    insight:'Copeland leaves a three-way tie. Ranked Robin adds margins and elects Adele at +20. Schulze follows Camille’s wins through Adele to Sophie. The weaker link has 65 votes, stronger than Sophie’s 60 over Camille.',
    next:'nine', action:'Start again with nine →'
  },
  equal: {
    names, rows:[[5,5,1],...eleven.slice(1)],
    question:'What if one voter likes Andy and Beth equally?',
    setup:'One voter raises Beth from 3 to 5 stars, level with Andy. Try putting each one first in RCV-IRV.',
    insight:'This voter still prefers both favorites to Carl. STAR and Ranked Robin can keep the tie. RCV-IRV needs a first choice here, and that choice changes the winner.',
    next:'scores', action:'Try a new election →'
  }
};

// BV2225 and BV2226 supply complete rankings, including the last choice.
// The only difference between the two sets of scores is Blair's second-place rating.
export function support(stars) {
  return {
    names:['Alex','Blair','Cole'],
    rows:[...copies(15,5,stars,0),...copies(6,1,5,0),...copies(15,0,stars,5)],
    source:stars===1 ? 'bv2225_ywx39y' : 'bv2226_82gg36',
    question:'Can Blair win without becoming anyone else’s favorite?',
    setup:'Six voters already give Blair 5 stars. The other 30 give their favorite 5 stars and their least favorite 0. Try giving Blair 1 or 4 stars on those 30 ballots.',
    insight:stars===1
      ? 'Blair wins both one-on-one contests but misses the STAR runoff with 60 stars. Try 4 stars and watch the finalists.'
      : 'Blair gains 90 stars and wins the STAR runoff 21–15. RCV-IRV eliminates Blair first even though Blair beats both rivals one on one. This is called center squeeze.',
    next:'cycle', action:'Try a cycle →'
  };
}

// Only the hypothetical RCV-IRV ballot changes. Preserve every STAR and Ranked
// Robin comparison, including the equal score on the first ballot.
export function irvTrial(first) {
  const {rows} = lessons.equal;
  if (!first) return rows;
  return [first === 'Andy' ? [5,4,1] : [4,5,1], ...rows.slice(1)];
}

export function ranking(names, scores) {
  return [...new Set(scores)].sort((a,b)=>b-a)
    .map(score=>names.filter((_,i)=>scores[i]===score).join(' = ')).join(' › ');
}

export function matchups(names, ballots) {
  return names.map((_,i) => names.map((_,j) => {
    if (i === j) return null;
    const [x,y,equal] = headToHead(ballots,i,j);
    return [x,equal,y];
  }));
}

// Practice only. Use the same pair counts as the Lab's preference matrix.
// Compare win margins among tied leaders, then over the entire field.
// The STAR scenario's draw is specific to STAR, so leave any further tie open.
export function rankedRobin(names, rows) {
  const field = names.map((_,i)=>i);
  const matrix = matchups(names, rows);
  const scores = matrix.map(row=>row.reduce((sum,pair)=>{
    if (!pair) return sum;
    const [a,,b] = pair;
    return sum + (a===b ? 0.5 : a>b ? 1 : 0);
  },0));
  const top = Math.max(...scores);
  let leaders = field.filter(i=>scores[i] === top);
  const ties = [];
  for (const opponents of [leaders,field]) {
    if (leaders.length === 1) break;
    const margins = leaders.map(i=>opponents.reduce((sum,j)=>{
      if (j===i) return sum;
      const [a,,b] = matrix[i][j];
      return sum+a-b;
    },0));
    ties.push({leaders,margins});
    leaders = leaders.filter((_,i)=>margins[i] === Math.max(...margins));
    if (opponents.length === field.length) break;
  }
  const votes = matrix.map(row=>row.map(pair=>pair?.[0] ?? 0));
  const schulze = rows.length ? compareSchulze(names,votes,leaders) : null;
  const copeland = scores.map(s=>2*s-(names.length-1));
  return {matrix,scores,ties,leaders,schulze,copeland,winner:leaders.length===1 ? names[leaders[0]] : null};
}

// Read positive scores in descending order. A lower tie needs no decision
// unless a ballot actually reaches it. Never choose an order on a voter's behalf.
// The RCV-IRV winner when it is the same however a tie for last place is broken. Otherwise null, also
// when a ballot scores its next choices the same. Two choices with no first choices are the usual tie.
export function instantWinner(names, rows) {
  const known = new Map();
  const from = active => {
    const key = active.join();
    if (known.has(key)) return known.get(key);
    const votes = names.map(()=>0);
    let count = 0, winner = null, clear = true;
    for (const row of rows) {
      const high = Math.max(...active.map(i=>row[i]));
      if (!high) continue;
      const best = active.filter(i=>row[i]===high);
      if (best.length>1) { clear = false; break; }
      votes[best[0]]++;
      count++;
    }
    if (clear && count) {
      winner = active.find(i=>votes[i]*2>count) ?? null;
      if (winner===null) {
        const min = Math.min(...active.map(i=>votes[i]));
        const next = active.filter(i=>votes[i]===min).map(out=>from(active.filter(i=>i!==out)));
        if (next.every(i=>i===next[0])) winner = next[0];
      }
    }
    known.set(key,winner);
    return winner;
  };
  return names[from(names.map((_,i)=>i))] ?? null;
}

export function instantRunoff(names, rows, complete=false) {
  const rounds = [];
  let active = names.map((_,i)=>i);
  while (active.length) {
    const votes = names.map(()=>0);
    let count = 0;
    for (const [index,row] of rows.entries()) {
      const high = Math.max(...active.map(i=>row[i]));
      if (!high && !complete) continue;
      const best = active.filter(i=>row[i]===high);
      if (best.length>1) {
        const tied = new Intl.ListFormat('en').format(best.map(i=>names[i]));
        return {rounds, note:'Ballot '+(index+1)+' gives '+tied+' the same score. We need the voter’s order to count this round.'};
      }
      votes[best[0]]++;
      count++;
    }
    const round = {active,votes,count};
    rounds.push(round);
    if (!count) return {rounds,note:'No ballot has a remaining choice.'};
    const winner = active.find(i=>votes[i]*2>count);
    if (winner!==undefined) return {rounds,winner:names[winner]};
    const min = Math.min(...active.map(i=>votes[i]));
    const last = active.filter(i=>votes[i]===min);
    if (last.length>1) {
      const tied = new Intl.ListFormat('en').format(last.map(i=>names[i]));
      const label = active.length===2 ? 'Final tie' : 'Tie for last place';
      return {rounds,note:label+' · '+tied+' each have '+min+(min===1?' vote.':' votes.')+' A tiebreak rule is needed to continue.'};
    }
    round.out = last[0];
    active = active.filter(i=>i!==round.out);
  }
}
