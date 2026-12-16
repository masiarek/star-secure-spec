// Keep the two comparison cases aligned by column, even as the menu changes.
export const examples = {
  surprise: {
    title: 'Ice cream · Runoff surprise',
    names: ['Vanilla','Chocolate','Mint'],
    rows: [[5,0,0],[5,4,1],[5,4,1],[0,5,2],[0,5,2]],
    tip: 'Can Chocolate catch Vanilla?',
    lesson: 'Chocolate leads on points, but Vanilla wins three ballots. Add one Chocolate ballot to tie the runoff and a second to flip the winner.',
    add: [0,5,0]
  },
  lunch: {
    title: 'Lunch · Same totals A',
    names: ['Pizza','Tacos','Soup'],
    rows: [[5,4,0],[5,4,0],[0,3,0]],
    tip: 'Can the same totals give a different winner?',
    lesson: 'Pizza wins the first two ballots. Switch to dessert and compare the same three columns. The totals stay at 10, 11 and 0.',
    next: 'dessert'
  },
  dessert: {
    title: 'Dessert · Same totals B',
    names: ['Cake','Pie','Flan'],
    rows: [[5,5,0],[5,5,0],[0,1,0]],
    tip: 'Two equal scores change the outcome',
    lesson: 'The first two ballots give both finalists 5. The third decides the runoff for Pie. Compare lunch, with the same 10, 11 and 0 points.',
    next: 'lunch'
  },
  gelato: {
    title: 'Gelato · Runoff tie',
    names: ['Coffee','Pistachio','Lemon'],
    rows: [[5,1,0],[5,2,1],[3,4,2],[2,5,0]],
    tip: 'Can a one-point gap break the tie?',
    lesson: 'Coffee leads on points, but each finalist wins two ballots. Add a ballot that gives Pistachio 5 and Coffee 4.',
    add: [4,5,0]
  },
  breakfast: {
    title: 'Breakfast · Finalist tie',
    names: ['Waffles','Toast','Eggs'],
    rows: [[5,4,0],[5,0,4],[3,2,2]],
    tip: 'Who joins Waffles in the runoff?',
    lesson: 'Toast and Eggs each have 6 points. Give Eggs one extra point to choose the second finalist.',
    add: [0,0,1]
  },
  fruit: {
    title: 'Fruit · Tied leaders',
    names: ['Apple','Mango','Pear'],
    rows: [[5,4,1],[5,4,2],[0,2,0]],
    tip: 'A tie at the top can still give a winner',
    lesson: 'Apple and Mango both have 10 points. Both advance, and two ballots prefer Apple. Add a ballot that likes both equally.',
    add: [5,5,0]
  },
  sorbet: {
    title: 'Sorbet · Four flavors',
    names: ['Peach','Berry','Lime','Coconut'],
    rows: [[5,4,0,2],[5,4,0,1],[0,3,5,2],[0,3,5,1],[1,3,2,5]],
    tip: 'Can a single ballot change the finalists?',
    lesson: 'Peach trails Lime by one point. Give Peach 5 points and watch which two flavors reach the runoff.',
    add: [5,0,0,0]
  },
  snacks: {
    title: 'Snacks · Everyone agrees',
    names: ['Popcorn','Pretzels','Chips'],
    rows: [[5,4,1],[4,3,0],[3,2,2],[2,1,0]],
    tip: 'Different scores, same preference',
    lesson: 'Every ballot rates Popcorn above Pretzels. Add one strong preference for Pretzels. Does the points leader still win?',
    add: [0,5,0]
  },
  empty: {
    title: 'Bakery · Start empty',
    names: ['Bagel','Muffin','Donut'],
    rows: [],
    tip: 'Build your own breakfast',
    lesson: 'Start with a sample ballot or add a blank row and choose the scores yourself.',
    add: [4,5,1]
  }
};
