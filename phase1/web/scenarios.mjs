// Closed on BetterVoting and checked against the original Library ballots.
// Keep open polls out of the Lab even when their current scores happen to match.
const closed = new Set([
  'xwr4m3','77qq74','qdpg77','w4jf67','3wffgk','g2vym7',
  'cbkjwv','rrt23b','9cff2d','qfd68v','37w3yf','9wrtc2','7223mh','8wbwxg','2j69cf','2gv4by','y2qtch',
  'x23x27','qbhqy4','tjdb3d','36k7rd','p679mw','32drvg','xx2f34','k47mvm','m3y2xp',
  'r4pryf','khdkhp'
]);
export function closedResults(id) {
  return closed.has(id) ? 'https://bettervoting.com/'+id+'/results' : null;
}

// The Lab's menu, in teaching order. The basics are enough for a first talk. blank is the empty grid.
// Snacks, Sorbet and Pets left the menu. Links to them still open, and the earlier Lab lists them.
export const menu = {
  'Basics': ['one','styles','first','surprise','chocolate','rest','guess','quiz','blank'],
  'Go further': ['second','six','party','love','lunch','dessert','empty'],
  'Ties': ['fruit','place1','place2','place3','runoff1','runoff2','runoff3','three1','three2','worst']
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
    next: 'styles',
    tip: 'One ballot does two jobs',
    lesson: 'Abby’s stars go into the total for each flavor. Abby’s one runoff vote goes to the finalist with the higher score. Four friends are next. Guess the leader before you add each one.',
    then: [
      ['Ben agrees with Abby',
       'Ben gives Chocolate 5 stars too. Chocolate has 10 stars to Vanilla’s 4 and wins the runoff 2–0. Cara’s favorite is Vanilla. Will Vanilla catch up?'],
      ['Cara votes for Vanilla',
       'Vanilla jumps from 4 stars to 9. Chocolate has 11 and still wins the runoff 2–1. Dan’s favorite is Mint. Can Mint reach the runoff?'],
      ['Dan’s vote still counts',
       'Mint has 8 stars to Vanilla’s 10, so it misses the runoff. Dan gave Chocolate 4 and Vanilla 1, so Dan’s vote goes to Chocolate, which wins 3–1. Can Ella change the winner?'],
      ['One vote decides it',
       'Ella votes for Vanilla, so Chocolate wins 3–2. The stars are close too, 17 to 15. Now change Abby’s scores to your own. Can you change the winner?']
    ]
  },
  styles: {
    title: 'Voting styles · Read a ballot',
    betterVotingId: 'khdkhp',
    libraryCase: 'bv2392_khdkhp_lab_voting_styles',
    publicNote: 'BetterVoting leaves out Hugo’s ballot, so its totals are 3 stars lower. Vanilla wins in both.',
    objective: 'Read a ballot. What does this voter like, dislike and support equally?',
    names: ['Chocolate','Vanilla','Mint','Strawberry','Coffee'],
    lotOrder: ['Vanilla','Strawberry','Chocolate','Mint','Coffee'],
    rows: [[5,4,0,4,1],[4,5,0,0,0],[0,1,5,0,0],[5,5,0,5,5],[0,0,0,5,0],[3,4,1,2,5],[2,3,3,2,3],[3,3,3,3,3]],
    reading: true,
    next: 'first',
    tip: 'Eight friends, eight voting styles',
    lesson: 'All eight ballots are allowed. Choose a voter’s name to read a ballot. What does this friend like best and least? Which flavors does this friend support equally?'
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
    then: [
      ['The totals grow. The votes don’t',
       'Finn gives both finalists 5 stars. Chocolate now has 22 stars and Vanilla 20. Finn likes them equally, so neither gets Finn’s runoff vote. Chocolate still wins 3–2.']
    ],
    add: [5,5,0]
  },
  surprise: {
    title: 'Ice cream · Runoff surprise',
    betterVotingId: '77qq74',
    lotOrder: ['Chocolate', 'Mint', 'Vanilla'],
    libraryCase: 'bv2299_77qq74_lab_ice_cream',
    // The Library page on who is the better winner, and why. Step by step links to it while the ballots are unchanged.
    commentary: '01_STAR/02_Examples/voting_lab/bv2299_77qq74_lab_ice_cream.html',
    objective: 'Find out how a choice can earn the most stars and still lose.',
    names: ['Vanilla','Chocolate','Mint'],
    rows: [[5,0,0],[5,4,1],[5,4,1],[0,5,2],[0,5,2]],
    tip: 'Chocolate leads on stars. Can it win the runoff?',
    lesson: 'Vanilla wins 3–2. Finn gives Chocolate 5 stars and the other flavors 0. Who wins if Finn joins the group?',
    then: [
      ['The stars break the tie',
       'Finn ties the runoff 3–3. Chocolate wins with 23 stars to Vanilla’s 15. Gwen votes the same way as Finn. Will the stars still have to break a tie?'],
      ['No tie to break this time',
       'Finn tied the runoff. Gwen gives Chocolate its fourth vote. Chocolate wins 4–3 without a tiebreak.']
    ],
    add: [0,5,0]
  },
  chocolate: {
    title: 'Chocolate · Split vote',
    betterVotingId: '9cff2d',
    lotOrder: ['Milk','Vanilla','Dark'],
    libraryPath: 'method_comparisons/split_voting/_main/_main_pages/08b_smallest_spoiler_star',
    commentary: 'method_comparisons/split_voting/index.html#start-here-the-smallest-one',
    publicNote: 'See race 2 for STAR on BetterVoting.',
    objective: 'Find out what the first choices leave out.',
    names: ['Milk','Dark','Vanilla'],
    rows: [[5,4,0],[5,3,0],[4,5,0],[3,5,0],[0,0,5],[1,0,5],[2,1,5]],
    plurality: 'Vanilla wins Plurality 3–2–2. Four voters score both chocolates above Vanilla.',
    tip: 'Why does Milk Chocolate win?',
    more: ['Bigger example · 100 voters, three chocolates ↗','method_comparisons/split_voting/_main/_main_pages/02_icecream_chocolate_split.html'],
    lesson: 'The chocolate fans split their first choices, but all four give stars to both Milk and Dark. Look at ballots 5–7. Two Vanilla fans prefer Milk to Dark and one scores them equally. Add another Vanilla fan. Who reaches the runoff?',
    then: [
      ['Vanilla is in, Dark is out',
       'Vanilla has 20 stars now, the same as Milk, and Dark has 18. The runoff ties 4–4. The stars tie too, so scores of 5 stars decide. Vanilla has four and Milk has two. Vanilla wins. What does one more Vanilla fan do?'],
      ['Vanilla wins without a tiebreak',
       'Vanilla has the most stars, 25, and wins the runoff 5–4. Five friends prefer Vanilla to Milk and four prefer Milk.']
    ],
    add: [0,0,5]
  },
  rest: {
    title: 'Chocolate against the rest',
    betterVotingId: 'r4pryf',
    lotOrder: ['Mint','Vanilla','Strawberry','Chocolate','Coffee'],
    libraryPath: '01_STAR/02_Examples/voting_lab/cases/cases_pages/bv2391_r4pryf_lab_chocolate_rest_star',
    commentary: '01_STAR/02_Examples/voting_lab/bv2391_r4pryf_lab_chocolate_rest_star.html',
    publicNote: 'See race 2 for STAR on BetterVoting.',
    objective: 'See one group beat a majority that splits its votes, and what stars change.',
    names: ['Chocolate','Vanilla','Mint','Strawberry','Coffee'],
    rows: [[5,1,0,2,0],[5,2,1,0,0],[5,0,1,0,2],[0,5,4,3,1],[0,4,5,1,2],[1,4,2,5,0],[0,4,1,2,5]],
    plurality: 'Chocolate wins Plurality 3–1–1–1–1. The other four voters all score Vanilla above Chocolate.',
    tip: 'Why doesn’t Chocolate win?',
    lesson: 'Three friends love Chocolate. The other four each love a different flavor. With Plurality they split their votes, and Chocolate wins 3–1–1–1–1. Here they can give stars to more than one flavor. Vanilla gets the most stars and wins the runoff 4–3. Now add a fourth Chocolate fan. Who wins?',
    then: [
      ['Four against four',
       'The runoff ties 4–4. Chocolate has 21 stars and Vanilla has 20, so Chocolate wins. What does one more Chocolate fan do?'],
      ['Now Chocolate has a majority',
       'Five of the nine friends love Chocolate. It wins the runoff 5–4, and it would win with Plurality too.']
    ],
    add: [5,0,0,0,0]
  },
  guess: {
    title: 'Guess the winner · Six ballots',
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
    lesson: 'Abby’s ballot puts Chocolate ahead 1–0. Read the scores on the button, guess the winner, then add the ballot. Give yourself one point for each correct guess. You get five guesses.',
    then: [
      ['Vanilla takes over',
       'Chocolate is last with 5 stars and misses the runoff. Vanilla beats Mint 1–0. That vote is Abby’s, because Ben gave both 5 stars. Who wins after Cara?'],
      ['Chocolate is back',
       'Chocolate has 10 stars, one more than Mint, and reaches the runoff. It beats Vanilla 2–1. Who wins after Dan?'],
      ['Mint takes a turn',
       'Now Chocolate is out with 12 stars. Mint beats Vanilla 2–1, and Ben’s ballot shows Equal Support again. Who wins after Ella?'],
      ['Chocolate again',
       'Ella gives Mint 0, so Mint is out with 14 stars. Chocolate beats Vanilla 3–2. One ballot to go. Who wins after Finn?'],
      ['Mint wins the last round',
       'Mint beats Vanilla 3–2. Vanilla has the most stars, 21, and still loses. How many did you guess? Can you type a seventh ballot that makes Vanilla win?']
    ]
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
    then: [
      ['The runoff ties, so the stars decide',
       'Gwen’s vote ties the runoff 3–3. Only now do the star totals decide the winner. Chocolate wins with 27 stars to Strawberry’s 20.']
    ],
    add: [5,0,0,0]
  },
  second: {
    title: 'Nine friends · Second choice',
    betterVotingId: '7223mh',
    lotOrder: ['Chocolate','Vanilla','Mint'],
    libraryPath: 'method_comparisons/center_squeeze/cases/cases_pages/bv2337_7223mh_center_squeeze_ice_cream',
    commentary: 'method_comparisons/center_squeeze/bv2337_7223mh_center_squeeze_ice_cream.html',
    publicNote: 'The public reports give the same nine ballots other voter names.',
    objective: 'See how a choice that few voters put first can still win.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[5,3,0],[5,3,0],[5,3,0],[5,3,0],[0,3,5],[0,3,5],[0,3,5],[3,5,1],[3,5,1]],
    tip: 'Why does Vanilla win?',
    lesson: 'Chocolate is the favorite of four friends, Mint of three and Vanilla of two. Mint misses the runoff. Who gets the votes of Ella, Finn and Gwen? Then add one more Chocolate fan. Is that enough for Chocolate?',
    then: [
      ['Not yet',
       'The runoff ties 5–5. Vanilla has 34 stars and Chocolate 31, so Vanilla still wins. Would one more Chocolate fan be enough?'],
      ['Now Chocolate wins',
       'Six friends prefer Chocolate and five prefer Vanilla, so Chocolate wins 6–5. Vanilla still has one more star, 37 to 36.']
    ],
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
    lesson: 'Vanilla and Chocolate advance. Four friends like another flavor best. Three still get a runoff vote because they scored one finalist higher. Cara gave both 3, so she shows Equal Support. Hugo gives stars only to Mint. Where will his runoff vote go?',
    then: [
      ['Hugo’s ballot shows Equal Support',
       'Hugo gave both finalists 0, so neither gets his vote. Vanilla still wins 4–2. Mint has 16 stars and Chocolate has 19. Iris gives Mint 5 stars too. Can Mint reach the runoff now?'],
      ['Mint is in, Chocolate is out',
       'Iris puts Mint ahead of Chocolate, 21 stars to 19. Hugo’s and Iris’s runoff votes now go to Mint. Vanilla still wins 6–3.']
    ],
    add: [0,0,5,0,0,0]
  },
  party: {
    title: 'Ice cream party · Seven flavors',
    betterVotingId: '2j69cf',
    lotOrder: ['Vanilla','Milk Chocolate','Strawberry','Chocolate Mint','Dark Chocolate','Chocolate Fudge','Chocolate Chip'],
    libraryCase: 'bv2379_2j69cf_lab_ice_cream_party',
    commentary: '01_STAR/02_Examples/voting_lab/bv2379_2j69cf_lab_ice_cream_party.html',
    objective: 'See how similar choices split the first choices of a big group.',
    names: ['Milk Chocolate','Dark Chocolate','Chocolate Fudge','Chocolate Mint','Chocolate Chip','Vanilla','Strawberry'],
    rows: [[5,3,2,1,4,0,0],[2,5,3,1,4,0,1],[1,3,5,2,4,1,0],[3,5,2,0,4,1,0],[0,3,2,5,4,1,0],[1,0,0,1,3,5,2],[0,1,0,0,4,5,3],[1,0,0,2,4,5,3]],
    tip: 'Which tub should they buy?',
    lesson: 'Eight friends share one tub. Five want chocolate but split between four favorites, so Vanilla has the most first choices. Chocolate Chip is nobody’s favorite and everyone’s second choice. Its stars take it to the runoff, and it wins. Now add a sixth chocolate fan. Does Vanilla still have the most first choices?',
    then: [
      ['Yes, it still does',
       'Six of the nine friends want chocolate. They split between four favorites, so Vanilla’s three first choices are still the most. Chocolate Chip wins the runoff 7–2.']
    ],
    add: [2,3,5,1,4,0,1]
  },
  love: {
    title: 'Love or hate · Majority favorite',
    betterVotingId: '2gv4by',
    lotOrder: ['Chocolate','Vanilla','Mint'],
    libraryCase: 'bv2380_2gv4by_lab_love_or_hate',
    commentary: '01_STAR/02_Examples/voting_lab/bv2380_2gv4by_lab_love_or_hate.html',
    objective: 'See that STAR can miss the choice that beats every other one on one.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[5,4,3],[5,4,2],[5,4,3],[5,4,3],[5,4,3],[0,5,4],[0,5,4],[0,5,3],[0,5,4]],
    tip: 'Can one more Chocolate fan change the winner?',
    more: ['What is later-no-harm? ↗','07_Concepts/topics/favorite_betrayal_and_later_no_harm.html'],
    lesson: 'Five of nine friends love Chocolate, and four can’t stand it. RCV-IRV picks Chocolate, the favorite of the five. STAR picks Vanilla, which everyone gave 4 or 5 stars. The Chocolate fans’ stars for Mint kept Chocolate out of the runoff. Now add a friend who gives stars only to Chocolate. Who wins?',
    then: [
      ['Chocolate gets in and wins',
       'Chocolate has 30 stars to Mint’s 29, so it reaches the runoff this time. Six friends prefer Chocolate to Vanilla and four prefer Vanilla. Chocolate wins 6–4.']
    ],
    add: [5,0,0]
  },
  lunch: {
    title: 'Lunch · A one-star lead',
    betterVotingId: 'qdpg77',
    lotOrder: ['Pizza', 'Soup', 'Tacos'],
    libraryCase: 'bv2300_qdpg77_lab_lunch',
    commentary: '01_STAR/02_Examples/voting_lab/bv2300_qdpg77_lab_lunch.html',
    objective: 'See why a one-star lead on a ballot earns a full runoff vote.',
    names: ['Pizza','Tacos','Soup'],
    rows: [[5,4,0],[5,4,0],[0,3,0]],
    tip: 'Tacos has more stars. Why does Pizza win?',
    lesson: 'Add each column. Pizza gets 10 stars, Tacos 11 and Soup 0. Dessert has those same totals for Cake, Pie and Flan. Two friends scored Pizza higher, so it wins the runoff 2–1. What changes in Dessert?',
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
    compare: 'lunch'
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
    lesson: 'Abby and Ben like Chocolate best. Can Cara give Vanilla the most stars while Chocolate wins the runoff? Try her ballot. Is it enough?',
    then: [
      ['Close. Chocolate still has more stars',
       'Chocolate wins 2–1, but still leads on stars, 12 to 11. Cara already prefers Vanilla. Can you lower her Chocolate score enough to put Vanilla ahead on stars?']
    ],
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
    lesson: 'Apple and Mango both have 10 stars. Apple wins the runoff 2–1. Dan gives each finalist 5 stars. Can Dan change the winner?',
    then: [
      ['Both totals grow, and Apple still wins',
       'Apple and Mango now have 15 stars each. Dan likes them equally, so neither gets Dan’s runoff vote. Apple still wins 2–1.']
    ],
    add: [5,5,0]
  },
  // The Library's ice cream ties, in the order of the tie rule. Its page has the same nine elections, and tieLesson is the heading there:
  // 01_STAR/01_Learn/Tie_Breaking_STAR/ice_cream_ties.md
  place1: {
    title: 'Second place 1 · One on one',
    betterVotingId: 'x23x27',
    lotOrder: ['Vanilla','Chocolate','Mint'],
    libraryPath: '01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/bv2383_x23x27_ice_cream_one_on_one_second_place',
    tieLesson: 'one-on-one-picks-second-place',
    publicNote: 'BetterVoting used the same step. Vanilla beat Mint 2–1 and won.',
    objective: 'See the first check when two choices tie for second place.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[5,0,2],[2,3,2],[2,3,2]],
    tip: 'Who joins Chocolate in the runoff?',
    lesson: 'Vanilla and Mint tie with 6 stars each. The first check compares the two on every ballot. Ben and Cara prefer Vanilla, so Vanilla is in, and it goes on to win. Now add Dan, who gives Mint one star. Who joins Chocolate this time?',
    then: [
      ['Mint is in, and Vanilla is out',
       'Mint has 7 stars to Vanilla’s 6, so second place isn’t tied anymore. The runoff is a 1–1 tie, and Chocolate has more stars than Mint. Chocolate wins. One star changed the winner.']
    ],
    add: [0,0,1]
  },
  place2: {
    title: 'Second place 2 · Five-star ratings',
    betterVotingId: 'qbhqy4',
    lotOrder: ['Vanilla','Chocolate','Mint'],
    libraryPath: '01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/bv2384_qbhqy4_ice_cream_five_star_second_place',
    tieLesson: 'five-star-ratings-pick-second-place',
    publicNote: 'BetterVoting used the same step. Vanilla joined Chocolate, and Chocolate won.',
    objective: 'See the second check when one on one is a tie too.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[5,5,1],[5,0,4]],
    tip: 'One on one is a tie too',
    lesson: 'Vanilla and Mint tie with 5 stars each, and one ballot prefers each of them. The second check counts five-star ratings. Vanilla has one and Mint has none, so Vanilla is in. Now add Cara, who gives Mint one star. Do five-star ratings still matter?',
    then: [
      ['No, the stars come first',
       'Mint has 6 stars and Vanilla 5, so Mint is in. Nobody counts five-star ratings, because nothing is tied. Chocolate wins the runoff 2–1.']
    ],
    add: [0,0,1]
  },
  place3: {
    title: 'Second place 3 · A draw',
    betterVotingId: 'tjdb3d',
    lotOrder: ['Chocolate','Mint','Vanilla'],
    libraryPath: '01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/bv2385_tjdb3d_ice_cream_draw_second_place',
    tieLesson: 'a-draw-picks-second-place',
    publicNote: 'In the original count, BetterVoting drew Mint for the second spot. Chocolate won 2–0.',
    objective: 'See when only a draw can pick who is second.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[5,3,1],[5,1,3]],
    tip: 'The ballots can’t settle this',
    lesson: 'Vanilla and Mint tie on stars, one on one and on five-star ratings, so only a draw is left. The Lab uses BetterVoting’s order, which puts Mint before Vanilla. Chocolate beats either one. Now add Cara, who gives Vanilla one star. Is there still a draw?',
    then: [
      ['No draw this time',
       'Cara’s star puts Vanilla ahead of Mint, 5 stars to 4. Vanilla reaches the runoff without a draw. Chocolate wins the runoff 2–1.']
    ],
    add: [0,1,0]
  },
  runoff1: {
    title: 'Runoff tie 1 · Total stars',
    betterVotingId: '36k7rd',
    lotOrder: ['Vanilla','Mint','Chocolate'],
    libraryPath: '01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/bv2386_36k7rd_ice_cream_total_stars_winner',
    tieLesson: 'total-stars-pick-the-winner',
    publicNote: 'BetterVoting used the same step. Chocolate won with 7 stars to Vanilla’s 6.',
    objective: 'See the first check when the runoff votes are tied.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[5,3,0],[2,3,1]],
    tip: 'Can one star change the winner?',
    lesson: 'Abby prefers Chocolate and Ben prefers Vanilla. The runoff ties 1–1, so Chocolate wins on stars, 7 to 6. Cara gives Vanilla 1 star and both other flavors 0. Who wins when she joins?',
    then: [
      ['Seven stars each. Vanilla wins.',
       'Both finalists have 7 stars. Cara gave Vanilla 1 and Chocolate 0, so her full runoff vote goes to Vanilla. Vanilla wins 2–1. What if the votes and the stars both tie?']
    ],
    add: [0,1,0]
  },
  runoff2: {
    title: 'Runoff tie 2 · Five-star ratings',
    betterVotingId: 'p679mw',
    lotOrder: ['Mint','Vanilla','Chocolate'],
    libraryPath: '01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/bv2387_p679mw_ice_cream_five_star_winner',
    tieLesson: 'five-star-ratings-pick-the-winner',
    publicNote: 'BetterVoting used the same step. Chocolate won with one five-star rating to none.',
    objective: 'See the second check when the finalists’ stars are tied too.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[5,4,0],[1,2,1]],
    tip: 'The stars are tied too',
    lesson: 'The finalists tie 1–1, and both have 6 stars. The second check counts five-star ratings. Chocolate has one and Vanilla has none, so Chocolate wins. Now add Cara, who loves both and gives each of them 5. Does that settle anything?',
    then: [
      ['No, the votes and stars still tie',
       'Both have 11 stars. Cara likes them equally, so the runoff stays 1–1. Chocolate wins again with two five-star ratings to Vanilla’s one. What if those tie too?']
    ],
    add: [5,5,0]
  },
  runoff3: {
    title: 'Runoff tie 3 · A draw',
    betterVotingId: '32drvg',
    lotOrder: ['Mint','Vanilla','Chocolate'],
    libraryPath: '01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/bv2388_32drvg_ice_cream_draw_winner',
    tieLesson: 'a-draw-picks-the-winner',
    publicNote: 'In the original count, BetterVoting drew Vanilla as the winner.',
    objective: 'See when only a draw can pick the winner.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[5,1,0],[1,5,1]],
    tip: 'Even at every step',
    lesson: 'The finalists tie on votes, stars and five-star ratings, so only a draw is left. The Lab uses BetterVoting’s order, which puts Vanilla before Chocolate, so Vanilla wins. Another order could elect Chocolate. Now add Cara, who gives Chocolate one star. Who wins?',
    then: [
      ['Chocolate, and nobody draws',
       'Cara’s one star gives Chocolate her runoff vote. Chocolate wins 2–1. The draw had picked Vanilla.']
    ],
    add: [1,0,0]
  },
  three1: {
    title: 'Three-way tie 1 · Two winners',
    betterVotingId: 'xx2f34',
    lotOrder: ['Mint','Chocolate','Vanilla'],
    libraryPath: '01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/bv2382_xx2f34_three_way_tie_rules',
    tieLesson: 'three-ballots-two-winners',
    publicNote: 'BetterVoting has another rule for three tied choices and elected Mint. The Lab follows the Library, which elects Vanilla.',
    objective: 'See two rules for a three-way tie pick two winners.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[0,2,1],[1,2,5],[5,2,0]],
    tip: 'Which two go to the runoff?',
    lesson: 'All three have 6 stars, and here the rules differ. The Lab follows the Library. Chocolate loses to both others one on one, so it’s out, and Vanilla wins. BetterVoting counts five-star ratings, so Vanilla is out and Mint wins. Now add Dan, who gives Vanilla one star. Do the rules still differ?',
    then: [
      ['No, now they agree',
       'Vanilla leads alone with 7 stars. Only two flavors tie for the other place, and for two the rules are the same. Mint beats Chocolate one on one, and Vanilla wins the runoff 3–1.']
    ],
    add: [0,1,0]
  },
  three2: {
    title: 'Three-way tie 2 · Three winners',
    betterVotingId: 'k47mvm',
    lotOrder: ['Vanilla','Mint','Chocolate'],
    libraryPath: '01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/bv2389_k47mvm_ice_cream_three_winners',
    tieLesson: 'four-ballots-three-winners',
    publicNote: 'BetterVoting has another rule for three tied choices and elected Mint. The Lab follows the Library, which elects Vanilla.',
    objective: 'See three rules for a three-way tie pick three winners.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[0,1,1],[0,2,1],[5,4,3],[5,3,5]],
    tip: 'Three rules, three winners',
    lesson: 'All three have 10 stars. The Lab follows the Library, and Vanilla wins. BetterVoting picks Mint, and Larry Hastings’ starvote program picks Chocolate. Nobody draws anything. Each has its own rule for a three-way tie. Now add Ella, who gives Chocolate one star. Who wins?',
    then: [
      ['Chocolate, under all three rules',
       'Chocolate leads alone with 11 stars. Vanilla beats Mint one on one for the other place, and Chocolate wins the runoff 3–2. What if Ella gives the star to Vanilla or Mint instead?']
    ],
    add: [1,0,0]
  },
  worst: {
    title: 'Worst case · Every step ties',
    betterVotingId: 'm3y2xp',
    lotOrder: ['Chocolate','Vanilla','Mint'],
    libraryPath: '01_STAR/03_Criteria/tie_break_ladder/cases/cases_pages/bv2390_m3y2xp_ice_cream_every_step_ties',
    tieLesson: 'every-step-ties',
    publicNote: 'In the original count, BetterVoting drew Chocolate as the winner.',
    objective: 'See what is left when every step ties.',
    names: ['Chocolate','Vanilla','Mint'],
    rows: [[5,0,0],[0,5,0],[0,0,5]],
    tip: 'Nothing on the ballots can help',
    lesson: 'Each friend loves a different flavor, so every step ties. The draw picks both finalists. The runoff ties at every step too, so the draw also picks the winner. The Lab uses BetterVoting’s order, which puts Chocolate first. Another order could elect any flavor. Now add Dan, who gives Mint one star. Who wins?',
    then: [
      ['Mint, whatever the draw says',
       'Mint leads alone with 6 stars. The draw still picks second place, but Mint wins the runoff 2–1 against either flavor. That’s the last tie. You’ve finished the guided examples.']
    ],
    add: [0,0,1]
  },
  // These two left the menu when the ice cream ties came in. Their links still open them.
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
    then: [
      ['No draw this time',
       'Eggs has 7 stars and Toast 6, so Eggs joins Waffles in the runoff. One star does what the draw did before. Waffles still wins, 3–1.']
    ],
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
    then: [
      ['Yes, it can',
       'The new ballot prefers Pistachio, which wins the runoff 3–2. Coffee has more stars, 19 to 17. Stars break a tied runoff, and this one isn’t tied.']
    ],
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
    lesson: 'Every ballot scores Popcorn above Pretzels. If one new ballot gives Pretzels 5 and Popcorn 0, who will have the most stars? Who will win the runoff?',
    then: [
      ['Pretzels has more stars and loses',
       'Pretzels has 15 stars and Popcorn 14. Four of the five ballots still prefer Popcorn, so it wins the runoff 4–1.']
    ],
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
    lesson: 'Peach trails Lime by one star. If the next friend gives Peach 5 stars, which two flavors reach the runoff?',
    then: [
      ['Peach is in, Lime is out',
       'Peach has 16 stars now and Lime 12. The runoff between Berry and Peach ties 3–3, so the stars decide. Berry wins with 17. What does one more Peach fan do?'],
      ['Peach wins',
       'One more Peach fan breaks the tie, and Peach wins the runoff 4–3. It has the most stars too, 21 to Berry’s 17.']
    ],
    add: [5,0,0,0]
  },
  pets: {
    title: 'Pets · 22 voters',
    betterVotingId: 'ykjjhy',
    lotOrder: ['Fish','Dog','Cat'],
    libraryPath: 'method_comparisons/pet_poll_four_methods/cases/cases_pages/bv2132_ykjjhy_pet_star',
    commentary: 'method_comparisons/pet_poll_four_methods/bv2132_ykjjhy_pet_poll_four_methods.html',
    publicNote: 'The Library report uses the 22 original ballots.',
    objective: 'Trace how voters whose favorite misses the runoff can still decide the winner.',
    names: ['Dog','Cat','Fish'],
    rows: [
      ...Array.from({length:9},()=>[5,3,1]),
      ...Array.from({length:7},()=>[0,3,5]),
      ...Array.from({length:6},()=>[0,5,3])
    ],
    plurality: 'Dog wins Plurality with 9 of 22 votes. All nine Dog voters score Cat above Fish.',
    tip: 'Whose ballots put Cat ahead?',
    lesson: 'The first nine voters like Dog best. Each gives Cat 3 stars and Fish 1, so all nine prefer Cat in the runoff. Add a voter who only gives stars to Dog. Does the runoff change?',
    then: [
      ['No, the runoff stays the same',
       'Dog has 50 stars now and is still third. The new ballot gives both finalists 0, so it shows Equal Support. Cat wins 15–7, as before.']
    ],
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

// The story follows the ballots. This counts the ones the button has added, from 0 at the start to the last
// story in then. It's null when the ballots are different, because then no story fits them.
export function storyStep({rows,arrivals,add,then = []}, ballots) {
  const coming = arrivals ?? then.map(() => add), n = ballots.length-rows.length;
  return n >= 0 && n <= coming.length && JSON.stringify([...rows,...coming.slice(0,n)]) === JSON.stringify(ballots) ? n : null;
}
// Keep the helper used by older versions of the Lab. The current layouts only ask
// for the next arrival after matching the preceding ballots to a story.
export function nextArrival({rows,arrivals = []}, seen) {
  return arrivals[seen-rows.length] ?? null;
}

// Both Lab layouts use the same step for the explanation and the button. A fixed
// ballot can appear twice when the story explains two different consequences.
const sequence = Object.values(menu).flat();
export function storyTurn(key, ballots) {
  const example = examples[key], step = storyStep(example,ballots);
  // Cara can change her mind as many times as she likes. Only coach this
  // puzzle while the first two voters and the three-row setup are intact.
  if (key === 'empty' && ballots.length === 3 && matchesStartingBallots(example,ballots.slice(0,2))) {
    const [chocolate,vanilla] = ballots[2];
    if (chocolate === 0 && vanilla === 5) return {
      tip:'Solved! Chocolate wins with fewer stars',
      lesson:'Vanilla has 11 stars and Chocolate has 10. Abby and Ben both prefer Chocolate, so Chocolate wins the runoff 2–1.',
      next:'fruit'
    };
    const [tip,lesson] = example.then[0];
    if (chocolate === 2 && vanilla === 5) return {step:1,tip,lesson,pending:true};
    return {tip:'Can Vanilla get more stars?',pending:true,
      lesson:'Chocolate has '+(10+chocolate)+' stars and Vanilla has '+(6+vanilla)+'. Try changing Cara’s scores. Abby and Ben will still vote for Chocolate in the runoff.'};
  }
  if (step === null) return null;
  const [tip,lesson] = step ? example.then[step-1] : [example.tip,example.lesson];
  if (step < (example.then?.length ?? 0)) {
    return {step,tip,lesson,scores:nextArrival(example,ballots.length) ?? example.add};
  }
  const i = sequence.indexOf(key);
  return {step,tip,lesson,next:example.next ?? (i < 0 ? undefined : sequence[i+1]),compare:example.compare};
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
