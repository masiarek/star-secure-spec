// The blank grid. It has two to ten choices, and each one can get another name.
export const fewest = 2, most = 10, usual = 6, longest = 24;
// Three chocolates and three other flavors, so that a group can see whether the chocolates split the vote.
// A grid too small for the chocolates and another flavor has the usual three.
const flavors = ['Dark','Rocky','Fudge','Vanilla','Mint','Strawberry','Coffee','Peach','Cherry','Blueberry'];
const few = ['Chocolate','Vanilla','Mint'], spares = [...few,'Strawberry','Coffee','Peach','Cherry','Blueberry','Grape','Raspberry'];
// Column numbers, drawn once by computer. The first three keep the order recorded for Five friends.
const draw = [2,9,7,4,5,6,1,8,0,3];
export const choicesFor = names => ({names,lotOrder:draw.filter(i => i < names.length).map(i => names[i])});
export const flavorNames = n => n > few.length ? flavors.slice(0,n) : few.slice(0,n);
const untouched = names => names.every((name,i) => name === flavorNames(names.length)[i]);

const same = (a,b) => a.toLowerCase() === b.toLowerCase();
// The Full report turns down < and >.
const tidy = text => [...text.replace(/[<>\s\u0000-\u001f\u200e\u200f\u202a-\u202e\u2066-\u2069]+/g,' ').trim()].slice(0,longest).join('').trim();
// What stops a name from being used, next to the other names.
function problem(name, others) {
  if (others.some(other => same(other,name))) return '“'+name+'” is already a choice.';
  if (/^\d$/.test(name)) return 'A single digit looks like a score. Type a longer name.';
  return ['Equal Support','Voter','Total'].some(word => same(word,name)) ? 'The report already uses “'+name+'”. Type another name.' : null;
}
const allFine = names => names.length >= fewest && names.length <= most && names.every((name,i) => name && !problem(name,names.slice(0,i)));

// An emptied name goes back to a flavor.
const spare = (i, n, others) => [flavorNames(n)[i],...spares].find(name => !others.some(other => same(other,name)));
export function rename(names, i, text) {
  const others = names.filter((_,j) => j !== i), name = tidy(text) || spare(i,names.length,others), error = problem(name,others);
  return error ? {error} : {names:names.map((old,j) => j === i ? name : old)};
}

// ?choices=8 in a link. A number the grid can't take becomes the nearest one it can.
export function readChoices(search) {
  const asked = new URLSearchParams(search).get('choices');
  if (asked === null) return null;
  const n = Number(asked);
  return asked.trim() && Number.isFinite(n) ? Math.min(Math.max(Math.round(n),fewest),most) : usual;
}
// Your own names follow the #, so they stay in the browser: #choice=Pizza&choice=Tacos
export function readNames(hash) {
  const names = new URLSearchParams(hash.replace(/^#/,'')).getAll('choice').map(tidy);
  return allFine(names) ? names : null;
}
// The number in the link decides how many there are, also when it has more or fewer names.
export function startingNames(search, hash) {
  const names = readNames(hash), n = readChoices(search) ?? names?.length ?? usual;
  return names ? resize({names,ballots:[],voters:[]},n).names : flavorNames(n);
}
export function gridLink(names) {
  return {search:names.length === usual ? '' : '&choices='+names.length, hash:!untouched(names) ? '#'+new URLSearchParams(names.map(name => ['choice',name])) : ''};
}

// Scores stay with their choice. A choice that leaves takes its scores along, and a voter
// at the end with no scores left goes too. An empty grid with its own flavors gets the flavors of its new size.
export function resize({names:old,ballots,voters}, n) {
  const names = !ballots.length && untouched(old) ? flavorNames(n) : old.slice(0,n);
  while (names.length < n) names.push(spare(names.length,n,names));
  const rows = ballots.map(row => names.map((_,i) => row[i] ?? null));
  while (rows.length && rows.at(-1).every(score => score === null)) rows.pop();
  return {names,ballots:rows,voters:voters.slice(0,rows.length),lost:ballots.some(row => row.slice(n).some(score => score !== null))};
}

// The heading row of a table from a spreadsheet, with or without a column of voters before it.
// Returns null if the first row has scores, so that it is pasted the usual way.
export function pastedHeading(text) {
  const lines = text.replace(/\r\n?/g,'\n').split('\n').filter(line => line.trim());
  const by = text.includes('\t') ? '\t' : text.includes(';') ? ';' : text.includes(',') ? ',' : null;
  if (!lines.length || !by) return null;
  const [first,...rest] = lines.map(line => line.split(by).map(cell => cell.trim())), score = cell => /^\d?$/.test(cell ?? '');
  while (first.length && !first.at(-1)) first.pop();
  if (first.some((cell,i) => i && score(cell)) || /^\d$/.test(first[0])) return null;
  // The rows may have a column of voters that the heading leaves out.
  const people = rest.some(row => !score(row[0])), short = people && rest.every(row => row.length > first.length);
  const voters = !first[0] || same(first[0],'Voter') || people, names = first.slice(voters && !short ? 1 : 0).map(tidy);
  if (names.length > most) return {error:'That is '+names.length+' choices. The grid takes '+fewest+' to '+most+'. Nothing was pasted.'};
  if (!allFine(names)) return null;
  return {names, table:rest.length ? [[...(voters ? ['Voter'] : []),...names].join(by),...lines.slice(1)].join('\n') : null};
}
