import {counter} from './engine.mjs?v=2';
import {practiceCount} from './tiebreaks.mjs?v=6';
import {tiebreakNote} from './glance.mjs?v=19';
import {why} from './levels.mjs?v=43';
import {pie, pieKey, scoringBars} from './bv-parts.mjs?v=7';
import {bvStyle, drawLine, leftOut, readBallots} from './bv-style.mjs?v=16';

const el = id => document.getElementById(id);
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key,value] of Object.entries(props)) node.setAttribute(key,value);
  node.append(...children.flat());
  return node;
}
const table = (heads, rows, kind) => h('table',{class:kind},h('thead',{},h('tr',{},heads.map(head => h('th',{scope:'col'},head)))),
  h('tbody',{},rows.map(([name,...cells]) => h('tr',{},h('th',{scope:'row'},name),cells.map(cell => h('td',{},String(cell)))))));

let tally;
// The counter turns down some names in an edited link. Those get the same message as no ballots.
function read() {
  const given = readBallots(location.hash);
  try {
    return given && {...given,report:practiceCount(tally({setup:{election:'demo',candidates:given.names,tie_policy:{rule:'STAR',lot_order:given.lotOrder}},
      attempts:given.rows.map((scores,i) => ({id:'B'+i,state:'CAST',scores}))}),given.rows)};
  } catch { return null; }
}
function render() {
  const given = read();
  el('empty').hidden = !!given;
  el('report').hidden = !given;
  el('public').hidden = !given?.id;
  if (!given) return;
  const {title,id,report} = given, view = bvStyle(report);
  if (id) el('public').href = 'https://bettervoting.com/'+id+'/results';
  document.title = (title ? title+' · ' : '')+'Report à la BV';
  el('title').textContent = title;
  el('winner').textContent = view.tied ? 'Tied!' : '⭐ '+view.winner+' wins! ⭐';
  el('broken').textContent = [view.tied ? why(report) : '',drawLine(report)].filter(Boolean).join('\n');
  el('voters').textContent = view.voters+(view.voters === 1 ? ' voter' : ' voters');
  el('bars').replaceChildren(...scoringBars(view.scoring));
  el('advance').textContent = tiebreakNote(report);
  el('pie').replaceChildren(...view.pie ? [pie(view.pie),pieKey(view.pie)] : []);
  el('equal').textContent = view.equalShare+' gave equal support to the two finalists.';
  el('reversed').hidden = !view.reversed;
  if (view.reversed) el('reason').textContent = why(report);
  el('scores').replaceChildren(table(['Candidate','Score'],view.scoring.map(({name,n}) => [name,n]),'scores'));
  el('runoff').replaceChildren(table(['Candidate','Runoff Votes','% Runoff Votes','% Between Finalists'],view.runoff,'runoff'));
  el('left-out').textContent = leftOut(given.rows);
}

try {
  const response = await fetch(new URL('./counter.wasm?v=3',import.meta.url));
  if (!response.ok) throw new Error('counter '+response.status);
  tally = await counter(await response.arrayBuffer());
  render();
  addEventListener('hashchange',render);
  window.started = true;
} catch (error) {
  console.error(error);
  window.startAgain?.();
  el('empty').hidden = false;
  el('empty').textContent = 'The vote counter did not load. Reload the page.';
}
