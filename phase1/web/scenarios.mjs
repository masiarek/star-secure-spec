// The menu and Next button follow this teaching order. Keep Lunch and Dessert together.
export const examples = {
  snacks: {
    title: 'Snacks · Everyone agrees',
    betterVotingId: 'xwr4m3',
    libraryCase: 'bv2298_xwr4m3_lab_snacks',
    objective: 'See how different scores can express the same preference.',
    names: ['Popcorn','Pretzels','Chips'],
    rows: [[5,4,1],[4,3,0],[3,2,2],[2,1,0]],
    tip: 'Different scores, same preference',
    lesson: 'Every ballot rates Popcorn above Pretzels. If one new ballot gives Pretzels 5 and Popcorn 0, who will have the most stars? Who will win the runoff?',
    add: [0,5,0]
  },
  surprise: {
    title: 'Ice cream · Runoff surprise',
    betterVotingId: '77qq74',
    libraryCase: 'bv2299_77qq74_lab_ice_cream',
    objective: 'Find out how a choice can earn the most stars and still lose.',
    names: ['Vanilla','Chocolate','Mint'],
    rows: [[5,0,0],[5,4,1],[5,4,1],[0,5,2],[0,5,2]],
    tip: 'Can Chocolate catch Vanilla?',
    lesson: 'Chocolate has the most stars, but Vanilla wins three ballots. Add one Chocolate ballot to tie the runoff and a second to flip the winner.',
    add: [0,5,0]
  },
  lunch: {
    title: 'Lunch · Same totals A',
    betterVotingId: 'qdpg77',
    libraryCase: 'bv2300_qdpg77_lab_lunch',
    objective: 'See why a one-star lead on a ballot earns a full runoff vote.',
    names: ['Pizza','Tacos','Soup'],
    rows: [[5,4,0],[5,4,0],[0,3,0]],
    tip: 'Can the same totals give a different winner?',
    lesson: 'Pizza wins the first two ballots. Switch to dessert and compare the same three columns. The totals stay at 10, 11 and 0.',
    next: 'dessert'
  },
  dessert: {
    title: 'Dessert · Same totals B',
    betterVotingId: 'w4jf67',
    libraryCase: 'bv2301_w4jf67_lab_dessert',
    objective: 'Compare the same totals and see how equal scores change the outcome.',
    names: ['Cake','Pie','Flan'],
    rows: [[5,5,0],[5,5,0],[0,1,0]],
    tip: 'Two equal scores change the outcome',
    lesson: 'The first two ballots give both finalists 5. The third decides the runoff for Pie. Compare lunch, with the same 10, 11 and 0 stars.',
    next: 'lunch'
  },
  fruit: {
    title: 'Fruit · Tied leaders',
    betterVotingId: '3wffgk',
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
    libraryCase: 'bv2303_g2vym7_lab_breakfast',
    publicNote: 'In the original count, BetterVoting drew Toast for the second spot. Waffles won 3–0.',
    objective: 'Spot the tie that prevents choosing a second finalist.',
    names: ['Waffles','Toast','Eggs'],
    rows: [[5,4,0],[5,0,4],[3,2,2]],
    tip: 'Who joins Waffles in the runoff?',
    lesson: 'Toast and Eggs each have 6 stars. Give Eggs one extra star to choose the second finalist.',
    add: [0,0,1]
  },
  gelato: {
    title: 'Gelato · Runoff tie',
    betterVotingId: 'cbkjwv',
    libraryCase: 'bv2304_cbkjwv_lab_gelato',
    publicNote: 'BetterVoting used total stars to break the original 2–2 tie. Coffee led 15–12.',
    objective: 'Distinguish a tied runoff from a tie for a finalist spot.',
    names: ['Coffee','Pistachio','Lemon'],
    rows: [[5,1,0],[5,2,1],[3,4,2],[2,5,0]],
    tip: 'Can one ballot break a runoff tie?',
    lesson: 'Coffee has more stars, but each finalist wins two ballots. Add a ballot that gives Pistachio 5 and Coffee 4.',
    add: [4,5,0]
  },
  sorbet: {
    title: 'Sorbet · Four flavors',
    betterVotingId: 'rrt23b',
    libraryCase: 'bv2305_rrt23b_lab_sorbet',
    objective: 'Test how one extra ballot can change who reaches the runoff.',
    names: ['Peach','Berry','Lime','Coconut'],
    rows: [[5,4,0,2],[5,4,0,1],[0,3,5,2],[0,3,5,1],[1,3,2,5]],
    tip: 'Can a single ballot change the finalists?',
    lesson: 'Peach trails Lime by one star. Give Peach 5 stars and watch which two flavors reach the runoff.',
    add: [5,0,0,0]
  },
  empty: {
    title: 'Bakery · Start empty',
    betterVotingId: 'd96kcr',
    libraryCase: 'bakery_worked_example',
    publicNote: 'Bakery starts empty. Charts appear after the first public vote.',
    objective: 'Build your own example where the choice with the most stars loses.',
    names: ['Bagel','Muffin','Donut'],
    rows: [],
    tip: 'Can Bagel win with fewer stars?',
    lesson: 'Use Add ballot three times. Give Muffin the most stars, but make two ballots favor Bagel. For a hint, open Why these scenarios?',
    add: [4,5,1]
  }
};

// The public reports describe the starting example. Undo history, totals
// and the winner alone cannot tell us whether its ballots are still on screen.
export function matchesStartingBallots({rows}, ballots) {
  return ballots.length === rows.length && ballots.every((row,i) =>
    row.length === rows[i].length && row.every((score,j) => score === rows[i][j]));
}

// Each practice score is an independent draw. Equal scores and zeros are valid.
export function randomBallot(names, draw = Math.random) {
  return names.map(() => Math.floor(draw()*6));
}
