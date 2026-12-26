// Closed on BetterVoting and checked against the original Library ballots.
// Keep open polls out of the Lab even when their current scores happen to match.
const closed = new Set([
  'xwr4m3','77qq74','qdpg77','w4jf67','3wffgk','g2vym7',
  'cbkjwv','rrt23b','9cff2d','qfd68v','37w3yf','9wrtc2','7223mh','8wbwxg','2j69cf','2gv4by','y2qtch'
]);
export function closedResults(id) {
  return closed.has(id) ? 'https://bettervoting.com/'+id+'/results' : null;
}

// The Lab's menu, in teaching order. The basics are enough for a first talk. blank is the empty grid.
// Snacks, Sorbet and Pets left the menu. Links to them still open, and the earlier Lab lists them.
export const menu = {
  'Basics': ['one','first','surprise','chocolate','guess','quiz','blank'],
  'Go further': ['second','six','party','love','lunch','dessert','empty'],
  'Ties': ['fruit','breakfast','gelato']
};

// The examples follow the same order. Keep Lunch and Dessert together.
// Each lotOrder is the corresponding race’s Results entry (perm) from the Library's frozen BetterVoting
// export for that ID, translated to names. Reuse it for edits and Undo.
// Start here adds these five ballots one at a time. Five friends opens with all of them.
const friends = [[5,2,0],[5,2,1],[1,5,2],[4,1,5],[2,5,0]];

export const examples = {
  one: {
    title: 'Start here · Ballot by ballot',
    betterVotingId: '37w3yf',
    lotOrder: ['Mint', 'Vanilla', 'Chocolate'],
    libraryCase: 'bv2370_37w3yf_lab_first_count',
    publicNote: 'Both reports use all five ballots.',
    objective: 'See what one ballot does, then watch the count grow.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: friends.slice(0,1),
    arrivals: friends.slice(1),
    next: 'first',
    tip: 'One ballot does two jobs',
    lesson: 'Abby’s stars go into the total for each flavor. Abby’s one runoff vote goes to the finalist with the higher score. Add four friends, one at a time, and guess the leader before each one. Then change Abby’s scores to your own. Can you change the winner?'
  },
  first: {
    title: 'Five friends · Full count',
    betterVotingId: '37w3yf',
    lotOrder: ['Mint', 'Vanilla', 'Chocolate'],
    libraryCase: 'bv2370_37w3yf_lab_first_count',
    objective: 'Follow one complete STAR count from the ballots to the winner.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: friends,
    tip: 'Mint is out. Does Dan’s ballot still count?',
    lesson: 'Dan’s favorite, Mint, misses the runoff. Choose Dan’s name to follow the ballot. Who gets Dan’s vote? Then add a voter who gives Chocolate and Vanilla 5 stars each. Which numbers change?',
    add: [5,5,0]
  },
  surprise: {
    title: 'Ice cream · Runoff surprise',
    betterVotingId: '77qq74',
    lotOrder: ['Chocolate', 'Mint', 'Vanilla'],
    libraryCase: 'bv2299_77qq74_lab_ice_cream',
    objective: 'Find out how a choice can earn the most stars and still lose.',
    names: ['Vanilla','Chocolate','Mint'],
    rows: [[5,0,0],[5,4,1],[5,4,1],[0,5,2],[0,5,2]],
    tip: 'Can Chocolate catch Vanilla?',
    lesson: 'Vanilla wins 3–2. Add one Chocolate ballot to tie the runoff. What breaks the tie? Add a second and compare how Chocolate wins.',
    add: [0,5,0]
  },
  chocolate: {
    title: 'Chocolate · Split vote',
    betterVotingId: '9cff2d',
    lotOrder: ['Milk','Vanilla','Dark'],
    libraryPath: 'method_comparisons/split_voting/_main/_main_pages/08b_smallest_spoiler_star',
    publicNote: 'See race 2 for STAR on BetterVoting.',
    objective: 'Find out what the first choices leave out.',
    names: ['Milk','Dark','Vanilla'],
    rows: [[5,4,0],[5,3,0],[4,5,0],[3,5,0],[0,0,5],[1,0,5],[2,1,5]],
    plurality: 'Vanilla wins Plurality 3–2–2. Four voters rate both chocolates above Vanilla.',
    tip: 'Why does Milk Chocolate win?',
    more: ['Bigger example · 100 voters, three chocolates ↗','method_comparisons/split_voting/_main/_main_pages/02_icecream_chocolate_split.html'],
    lesson: 'The chocolate fans split their first choices, but all four give stars to both Milk and Dark. Look at ballots 5–7. Two Vanilla fans prefer Milk to Dark and one rates them equally. Add another Vanilla fan. Who reaches the runoff?',
    add: [0,0,5]
  },
  guess: {
    title: 'Guess the winner · One ballot at a time',
    betterVotingId: 'y2qtch',
    lotOrder: ['Vanilla','Mint','Chocolate'],
    libraryCase: 'bv2381_y2qtch_lab_guess_the_winner',
    publicNote: 'Both reports use all six ballots.',
    objective: 'Work out the runoff before the Lab does.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[5,4,1]],
    arrivals: [[0,5,5],[5,2,3],[2,4,5],[5,3,0],[1,3,5]],
    next: 'quiz',
    tip: 'Who wins after the next ballot?',
    more: ['Watch the video ↗','01_STAR/01_Learn/video_lessons.html#ice-cream-elections'],
    lesson: 'Read the scores on the button, guess the winner, then add the ballot. You get five guesses, one star each. Vanilla has the most stars at the end and still loses. Can you type a seventh ballot that makes Vanilla win?'
  },
  quiz: {
    title: 'Your turn · Six friends',
    betterVotingId: '9wrtc2',
    lotOrder: ['Mint', 'Strawberry', 'Vanilla', 'Chocolate'],
    libraryCase: 'bv2371_9wrtc2_lab_your_turn',
    objective: 'Count a full STAR election and explain each step.',
    names: ['Chocolate','Vanilla','Mint','Strawberry'],
    rows: [[5,3,0,1],[5,1,0,2],[2,0,4,5],[2,1,5,3],[3,0,5,4],[5,4,0,5]],
    tip: 'Can you explain why Strawberry wins?',
    lesson: 'Chocolate has more stars. Who prefers Strawberry in the runoff? Which ballot shows equal support? Now add one more Chocolate fan. What decides the winner?',
    add: [5,0,0,0]
  },
  second: {
    title: 'Nine friends · Second choice',
    betterVotingId: '7223mh',
    lotOrder: ['Chocolate','Vanilla','Mint'],
    libraryPath: 'method_comparisons/center_squeeze/cases/cases_pages/bv2337_7223mh_center_squeeze_ice_cream',
    publicNote: 'The public reports give the same nine ballots other voter names.',
    objective: 'See how a choice that few voters put first can still win.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[5,3,0],[5,3,0],[5,3,0],[5,3,0],[0,3,5],[0,3,5],[0,3,5],[3,5,1],[3,5,1]],
    tip: 'Why does Vanilla win?',
    lesson: 'Chocolate is the favorite of four friends, Mint of three and Vanilla of two. Mint misses the runoff. Who gets the votes of Ella, Finn and Gwen? Then add one more Chocolate fan. Is that enough for Chocolate?',
    add: [5,3,0]
  },
  six: {
    title: 'Six flavors · More choices',
    betterVotingId: '8wbwxg',
    lotOrder: ['Peach','Chocolate','Coffee','Mint','Vanilla','Strawberry'],
    libraryCase: 'bv2378_8wbwxg_lab_six_flavors',
    objective: 'See that a ballot still counts when its favorite is out.',
    names: ['Chocolate','Vanilla','Mint','Strawberry','Coffee','Peach'],
    rows: [[5,2,0,1,3,0],[1,4,5,0,2,3],[3,3,0,5,1,2],[2,3,0,1,5,0],[1,4,2,3,0,5],[5,3,1,4,0,0],[2,5,3,0,1,0]],
    tip: 'Whose favorite is out?',
    lesson: 'Four friends love a flavor that misses the runoff. Three of them still help pick the winner, because they scored the finalists too. The filled score shows each ballot’s vote. Now add a friend who gives stars only to Mint. What does that ballot do in the runoff?',
    add: [0,0,5,0,0,0]
  },
  party: {
    title: 'Ice cream party · Seven flavors',
    betterVotingId: '2j69cf',
    lotOrder: ['Vanilla','Milk Chocolate','Strawberry','Chocolate Mint','Dark Chocolate','Chocolate Fudge','Chocolate Chip'],
    libraryCase: 'bv2379_2j69cf_lab_ice_cream_party',
    objective: 'See how similar choices split the first choices of a big group.',
    names: ['Milk Chocolate','Dark Chocolate','Chocolate Fudge','Chocolate Mint','Chocolate Chip','Vanilla','Strawberry'],
    rows: [[5,3,2,1,4,0,0],[2,5,3,1,4,0,1],[1,3,5,2,4,1,0],[3,5,2,0,4,1,0],[0,3,2,5,4,1,0],[1,0,0,1,3,5,2],[0,1,0,0,4,5,3],[1,0,0,2,4,5,3]],
    tip: 'Which tub should they buy?',
    lesson: 'Eight friends share one tub. Five want chocolate but split between four favorites, so Vanilla has the most first choices. Chocolate Chip is nobody’s favorite and everyone’s second choice. Its stars take it to the runoff, and it wins. Now add a sixth chocolate fan. Does Vanilla still have the most first choices?',
    add: [2,3,5,1,4,0,1]
  },
  love: {
    title: 'Love or hate · Majority favorite',
    betterVotingId: '2gv4by',
    lotOrder: ['Chocolate','Vanilla','Mint'],
    libraryCase: 'bv2380_2gv4by_lab_love_or_hate',
    objective: 'See that STAR can miss the choice that beats every other one on one.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[5,4,3],[5,4,2],[5,4,3],[5,4,3],[5,4,3],[0,5,4],[0,5,4],[0,5,3],[0,5,4]],
    tip: 'Which winner is fairer?',
    more: ['What is later-no-harm? ↗','07_Concepts/topics/favorite_betrayal_and_later_no_harm.html'],
    lesson: 'Five of nine friends love Chocolate, and four can’t stand it. RCV-IRV picks Chocolate, the favorite of the five. STAR picks Vanilla, which everyone gave 4 or 5 stars. The Chocolate fans’ stars for Mint kept Chocolate out of the runoff. Now add a friend who gives stars only to Chocolate. Who wins?',
    add: [5,0,0]
  },
  lunch: {
    title: 'Lunch · A one-star lead',
    betterVotingId: 'qdpg77',
    lotOrder: ['Pizza', 'Soup', 'Tacos'],
    libraryCase: 'bv2300_qdpg77_lab_lunch',
    objective: 'See why a one-star lead on a ballot earns a full runoff vote.',
    names: ['Pizza','Tacos','Soup'],
    rows: [[5,4,0],[5,4,0],[0,3,0]],
    tip: 'What stays the same in Dessert?',
    lesson: 'Add each column. Pizza gets 10 stars, Tacos 11 and Soup 0. Dessert has those same totals for Cake, Pie and Flan. Here two ballots favor Pizza 5–4. What changes in Dessert?',
    next: 'dessert'
  },
  dessert: {
    title: 'Dessert · Same totals',
    betterVotingId: 'w4jf67',
    lotOrder: ['Cake', 'Flan', 'Pie'],
    libraryCase: 'bv2301_w4jf67_lab_dessert',
    objective: 'Compare the same totals and see how equal scores change the outcome.',
    names: ['Cake','Pie','Flan'],
    rows: [[5,5,0],[5,5,0],[0,1,0]],
    tip: 'Same star totals as Lunch. Who wins now?',
    lesson: 'Cake matches Pizza at 10 stars, Pie matches Tacos at 11 and Flan matches Soup at 0. The first two ballots now give both finalists 5. Only the third ballot favors a finalist, so Pie wins 1–0.',
    next: 'lunch'
  },
  // Shared links use this key. The puzzle once started with no ballots, so BetterVoting has no matching count.
  empty: {
    title: 'Puzzle · Add one ballot',
    lotOrder: ['Mint', 'Chocolate', 'Vanilla'],
    libraryCase: 'bakery_worked_example',
    publicNote: 'The Library report adds a third ballot that solves the puzzle.',
    objective: 'Build an example where the choice with the most stars loses.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[5,3,0],[5,3,0]],
    tip: 'Can Chocolate win with fewer stars?',
    lesson: 'Abby and Ben both like Chocolate best. Add Cara’s ballot so that Vanilla has the most stars and Chocolate still wins. The button below gets close. Which score has to change?',
    add: [2,5,0]
  },
  fruit: {
    title: 'Fruit · Tied leaders',
    betterVotingId: '3wffgk',
    lotOrder: ['Pear', 'Apple', 'Mango'],
    libraryCase: 'bv2302_3wffgk_lab_fruit',
    objective: 'See why two tied leaders can both reach the runoff.',
    names: ['Apple','Mango','Pear'],
    rows: [[5,4,1],[5,4,2],[0,2,0]],
    tip: 'A tie at the top can still give a winner',
    lesson: 'Apple and Mango both have 10 stars. Both advance, and two ballots prefer Apple. Add a ballot that likes both equally.',
    add: [5,5,0]
  },
  breakfast: {
    title: 'Breakfast · Finalist tie',
    betterVotingId: 'g2vym7',
    lotOrder: ['Toast', 'Waffles', 'Eggs'],
    libraryCase: 'bv2303_g2vym7_lab_breakfast',
    publicNote: 'In the original count, BetterVoting drew Toast for the second spot. Waffles won 3–0.',
    objective: 'Find out when the recorded draw decides who advances.',
    names: ['Waffles','Toast','Eggs'],
    rows: [[5,4,0],[5,0,4],[3,2,2]],
    tip: 'Who joins Waffles in the runoff?',
    lesson: 'Toast and Eggs tie on stars, head-to-head votes and five-star ratings. The recorded draw puts Toast first. Give Eggs one extra star. Will the draw still matter?',
    add: [0,0,1]
  },
  gelato: {
    title: 'Gelato · Runoff tie',
    betterVotingId: 'cbkjwv',
    lotOrder: ['Pistachio', 'Coffee', 'Lemon'],
    libraryCase: 'bv2304_cbkjwv_lab_gelato',
    publicNote: 'BetterVoting used total stars to break the original 2–2 tie. Coffee led 15–12.',
    objective: 'Distinguish a tied runoff from a tie for a finalist spot.',
    names: ['Coffee','Pistachio','Lemon'],
    rows: [[5,1,0],[5,2,1],[3,4,2],[2,5,0]],
    tip: 'Can one ballot break a runoff tie?',
    lesson: 'The runoff ties 2–2, so Coffee wins on total stars. Give Pistachio 5 and Coffee 4 on a new ballot. Can Pistachio win with fewer stars?',
    add: [4,5,0]
  },
  snacks: {
    title: 'Snacks · Everyone agrees',
    betterVotingId: 'xwr4m3',
    lotOrder: ['Chips', 'Popcorn', 'Pretzels'],
    libraryCase: 'bv2298_xwr4m3_lab_snacks',
    objective: 'See how different scores can express the same preference.',
    names: ['Popcorn','Pretzels','Chips'],
    rows: [[5,4,1],[4,3,0],[3,2,2],[2,1,0]],
    tip: 'Different scores, same preference',
    lesson: 'Every ballot rates Popcorn above Pretzels. If one new ballot gives Pretzels 5 and Popcorn 0, who will have the most stars? Who will win the runoff?',
    add: [0,5,0]
  },
  sorbet: {
    title: 'Sorbet · Four flavors',
    betterVotingId: 'rrt23b',
    lotOrder: ['Berry', 'Lime', 'Peach', 'Coconut'],
    libraryCase: 'bv2305_rrt23b_lab_sorbet',
    objective: 'Test how one extra ballot can change who reaches the runoff.',
    names: ['Peach','Berry','Lime','Coconut'],
    rows: [[5,4,0,2],[5,4,0,1],[0,3,5,2],[0,3,5,1],[1,3,2,5]],
    tip: 'Can a single ballot change the finalists?',
    lesson: 'Peach trails Lime by one star. Give Peach 5 stars and watch which two flavors reach the runoff.',
    add: [5,0,0,0]
  },
  pets: {
    title: 'Pets · 22 voters',
    betterVotingId: 'ykjjhy',
    lotOrder: ['Fish','Dog','Cat'],
    libraryPath: 'method_comparisons/pet_poll_four_methods/cases/cases_pages/bv2132_ykjjhy_pet_star',
    publicNote: 'The Library report uses the 22 original ballots.',
    objective: 'Trace how voters whose favorite misses the runoff can still decide the winner.',
    names: ['Dog','Cat','Fish'],
    rows: [
      ...Array.from({length:9},()=>[5,3,1]),
      ...Array.from({length:7},()=>[0,3,5]),
      ...Array.from({length:6},()=>[0,5,3])
    ],
    plurality: 'Dog wins Plurality with 9 of 22 votes. All nine Dog voters rate Cat above Fish.',
    tip: 'Whose ballots put Cat ahead?',
    lesson: 'The first nine voters like Dog best. Each gives Cat 3 stars and Fish 1, so all nine prefer Cat in the runoff. Add a voter who only gives stars to Dog. Does the runoff change?',
    add: [5,0,0]
  }
};

// Add this pair as one edit in the ice cream lesson.
const firstBallot = [5,2,1];
export const oppositeBallots = [firstBallot,firstBallot.map(score => 5-score)];

// Optional practice replays. Reset returns to the regular lesson.
export const tieExamples = {
  empty: {
    ...examples.empty,
    title: 'Puzzle · A draw',
    objective: 'See why the draw skips Mint even though it comes first.',
    rows: [[5,3,1],[3,5,1]],
    tip: 'Why does Chocolate win by lot?',
    lesson: 'Open the result to check the recorded draw. Then lower Chocolate’s second score to 2. The runoff stays tied. What breaks the tie now? Reset returns to the two starting ballots.'
  },
  snacks: {
    ...examples.snacks,
    title: 'Snacks · Count the 5s',
    objective: 'Follow two tiebreaks for the second finalist spot.',
    rows: [
      ...examples.snacks.rows,
      [5,4,0],[3,1,2],[2,5,5],[5,4,4],[3,1,5],[3,0,1],
      [5,4,4],[2,0,3],[4,4,2],[5,3,1],[2,1,5],[1,0,2]
    ],
    tip: 'Why does Chips advance?',
    lesson: 'Pretzels and Chips tie twice. Count their five-star ratings. Then give Pretzels 5 on a new ballot. Which steps disappear? Reset returns to the four starting ballots.'
  },
  lunch: {
    ...examples.lunch,
    title: 'Lunch · A perfect tie',
    objective: 'See why a recorded draw can decide a tied runoff.',
    rows: [[5,4,0],[4,5,3]],
    tip: 'Can you avoid the draw?',
    lesson: 'Lower Pizza from 4 to 3 on the second ballot. The runoff stays tied. What decides it now? Then add a ballot favoring Tacos. Reset returns to the three starting ballots.',
    next: undefined,
    add: [0,1,0]
  }
};

// The public reports describe the starting example. Undo history, totals
// and the winner alone cannot tell us whether its ballots are still on screen.
export function matchesStartingBallots({rows}, ballots) {
  return ballots.length === rows.length && ballots.every((row,i) =>
    row.length === rows[i].length && row.every((score,j) => score === rows[i][j]));
}

// The ballots a public report covers. Start here reaches them once every friend has joined.
export function publishedBallots({rows,arrivals = []}) {
  return {rows:[...rows,...arrivals]};
}

// The next friend to join, matched to the voter names already handed out.
export function nextArrival({rows,arrivals = []}, seen) {
  return arrivals[seen-rows.length] ?? null;
}

// Every ballot that scores each choice differently. From seven choices up there are none, because only six scores exist.
function* differentScores(choices, used = []) {
  if (used.length === choices) { yield used; return; }
  for (let score = 5; score >= 0; score--) {
    if (!used.includes(score)) yield* differentScores(choices,[...used,score]);
  }
}

// Suggests a different score for each choice, for when no random ballot is clear. isClear tells whether the count
// would name a winner without a tiebreak. The favorite moves along the columns, so try
// every ballot with this turn's favorite before the next. If none is clear, keep the first.
export function suggestedBallot(names, seen, isClear) {
  const n = names.length;
  const spread = names.map((_,i) => 5-Math.floor(i*5/(n-1)));
  const even = names.map((_,favorite) => names.map((_,i) => spread[(i-favorite+n)%n]));
  const wait = scores => (scores.indexOf(Math.max(...scores))-seen%n+n)%n;
  const ideas = [...even,...differentScores(n)].sort((a,b) => wait(a)-wait(b));
  return ideas.find(isClear) ?? ideas[0];
}

// Each practice score is an independent draw. Equal scores and zeros are valid.
export function randomBallot(names, draw = Math.random) {
  return names.map(() => Math.floor(draw()*6));
}

// Add random ballot draws again while the count would need a tiebreak. Equal scores stay
// in play, so some of these ballots show Equal Support.
export function randomClearBallot(names, seen, isClear, draw = Math.random) {
  for (let tries = 0; tries < 300; tries++) {
    const scores = randomBallot(names,draw);
    if (isClear(scores)) return scores;
  }
  return suggestedBallot(names,seen,isClear);
}
