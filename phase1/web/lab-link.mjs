// The Lab's own address. The ballots follow the # in it, so a saved link, a bookmark or a reload brings
// them back, and they stay in the browser. It reads like a Full report link, with the choices and the draw order.
import {fullReport} from './glance.mjs?v=16';
import {readReport} from './full-report.mjs?v=11';

const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
// Empty while the ballots are the scenario's own, or when there are none.
export function ballotsHash({names,lotOrder,rows}, cells, voters, usual) {
  if (!cells.length || same(cells,rows) && voters.every((name,i) => name === usual(i))) return '';
  const link = new URLSearchParams(fullReport({title:'',names,lotOrder,cells,voters},usual).split('#')[1]);
  link.delete('title');
  return '#'+link;
}
// Null means a link without ballots. The choices and the draw order have to be the scenario's, so that a link
// can't show another count than the one it was made from.
export function linkedBallots(hash, scenario, most) {
  if (!new URLSearchParams(hash.replace(/^#/,'')).has('rows')) return null;
  const given = readReport(hash), {names,lotOrder} = scenario ?? {};
  if (!given || given.cells.length > most || !same(given.names,names) || !same(given.lotOrder,lotOrder)) return {error:'The Lab can’t use the ballots in this link.'};
  return {names,lotOrder,ballots:given.cells,voters:given.voters};
}
