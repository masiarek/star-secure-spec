// The Lab's own address. The ballots follow the # in it, so a saved link, a bookmark or a reload brings
// them back, and they stay in the browser. It reads like a Full report link, with the choices and the draw order.
import {fullReport} from './glance.mjs?v=18';
import {readReport} from './full-report.mjs?v=19';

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

// The address keeps the layout too: what somebody hid with T or G, a pie without
// Equal Support, and which ballot is open. The ballot goes by its
// place among the counted ones, so no name gets into this part of the address.
const parts = ['text','graph'];
export function layoutLink(hidden, ballot) {
  const hide = parts.filter(part => hidden.contains('no-'+part));
  return (hide.length ? '&hide='+hide.join() : '')+(hidden.contains('equal-out') ? '&equal=out' : '')+(ballot >= 0 ? '&ballot='+(ballot+1) : '');
}
export function linkedLayout(search) {
  const asks = new URLSearchParams(search), hide = (asks.get('hide') ?? '').split(','), n = Number(asks.get('ballot'));
  return {hide:parts.filter(part => hide.includes(part)),noEqual:asks.get('equal') === 'out',ballot:Number.isInteger(n) && n > 0 ? n-1 : -1};
}
