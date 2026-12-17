// Worked examples from the STAR Voting Library, BV2151, BV2150 and BV2225–26.
// Keep these lessons separate from the practice editor and its Undo stack.
import {headToHead} from './tiebreaks.mjs?v=2';

const names = ['Andy','Beth','Carl'];
const nine = [[5,3,1],[5,3,1],[1,5,3],[1,5,3],[1,5,3],[3,1,5],[1,3,5],[1,3,5],[1,3,5]];
const eleven = [[5,3,1],[5,3,1],...nine];

export const lessons = {
  nine: {
    names, rows:nine, source:'bv2151_97hbpw',
    question:'Can three different counts agree?',
    setup:'Nine people are choosing one council member. Each voter gives 5 stars to their first choice, 3 to their second and 1 to their third. STAR uses the scores. Both ranked methods use the order.',
    insight:'Beth starts with just three first choices. Both Andy voters prefer Beth to Carl, giving Beth the fifth vote needed to win.',
    next:'eleven', action:'Add two Andy voters →'
  },
  eleven: {
    names, rows:eleven, source:'bv2150_dxg8pb',
    question:'What changes with two more voters?',
    setup:'The original nine voters keep their ballots. Two more give Andy 5 stars, Beth 3 and Carl 1. That puts Andy ahead of Beth on first choices.',
    insight:'The two new voters put Carl last, yet their ballots make Carl the RCV-IRV winner. Without them, Beth, their second choice, wins. This is the No-Show paradox.',
    next:'equal', action:'Try equal favorites →'
  },
  equal: {
    names, rows:[[5,5,1],...eleven.slice(1)],
    question:'What if one voter likes Andy and Beth equally?',
    setup:'One of the eleven voters changes Beth from 3 to 5 stars. Now Andy and Beth both get 5, and Carl gets 1. Try each first choice in the RCV-IRV panel.',
    insight:'That voter still prefers Beth to Carl in STAR’s runoff. In Ranked Robin the voter backs both against Carl and sits out Andy versus Beth. The two possible RCV-IRV orders give different winners.',
    next:'scores', action:'Try a new election →'
  }
};

// BV2225 and BV2226 supply complete rankings, including the last choice.
// The only difference between the two sets of scores is Blair's second-place rating.
export function support(stars) {
  const copies = (n,...scores) => Array.from({length:n},()=>[...scores]);
  return {
    names:['Alex','Blair','Cole'],
    rows:[...copies(15,5,stars,0),...copies(6,1,5,0),...copies(15,0,stars,5)],
    source:stars===1 ? 'bv2225_ywx39y' : 'bv2226_82gg36',
    question:'Can Blair win without becoming anyone else’s favorite?',
    setup:'Six voters already give Blair 5 stars. The other 30 give their favorite 5 stars and their least favorite 0. Try giving Blair 1 or 4 stars on those 30 ballots.',
    insight:stars===1
      ? 'Blair wins both one-on-one contests but misses the STAR runoff with 60 stars. Try 4 stars and watch the finalists.'
      : 'Blair gains 90 stars, reaches the STAR runoff and beats Alex 21–15. Everyone still prefers the same candidates in the same order, so the Ranked Robin and RCV-IRV results stay the same.',
    next:'nine', action:'Start again with nine →'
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
  return {matrix,scores,ties,leaders,winner:leaders.length===1 ? names[leaders[0]] : null};
}

// Read positive scores in descending order. A lower tie needs no decision
// unless a ballot actually reaches it. Never choose an order on a voter's behalf.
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
