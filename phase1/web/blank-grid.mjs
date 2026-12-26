// The blank grid's flavors. The number of choices decides how many of them are in use.
export const fewest = 2, most = 10, usual = 3;
const flavors = ['Chocolate','Vanilla','Mint','Strawberry','Coffee','Peach','Cherry','Blueberry','Grape','Raspberry'];
// Drawn once by computer. The first three flavors keep the order recorded for Five friends.
const draw = ['Mint','Raspberry','Blueberry','Coffee','Peach','Cherry','Vanilla','Grape','Chocolate','Strawberry'];
const sets = new Map();
export function choicesFor(n) {
  if (!sets.has(n)) sets.set(n,{names:flavors.slice(0,n),lotOrder:draw.filter(name => flavors.indexOf(name) < n)});
  return sets.get(n);
}

// ?choices=8 in a link. A number the grid can't take becomes the nearest one it can.
export function readChoices(search) {
  const asked = new URLSearchParams(search).get('choices');
  if (asked === null) return null;
  const n = Number(asked);
  return asked.trim() && Number.isFinite(n) ? Math.min(Math.max(Math.round(n),fewest),most) : usual;
}

// Scores stay with their flavor. A flavor that leaves takes its scores along, and a voter
// at the end with no scores left goes too.
export function resize({ballots,voters}, n) {
  const {names} = choicesFor(n), rows = ballots.map(row => names.map((_,i) => row[i] ?? null));
  while (rows.length && rows.at(-1).every(score => score === null)) rows.pop();
  return {names,ballots:rows,voters:voters.slice(0,rows.length),lost:ballots.some(row => row.slice(n).some(score => score !== null))};
}
