import {counter} from './engine.mjs?v=2';
import {practiceCount} from './tiebreaks.mjs?v=9';
import {readReport} from './full-report.mjs?v=30';
import {paintReport} from './charts.mjs?v=21';
import {lhReport, lhText} from './lh-report.mjs?v=10';

const el = id => document.getElementById(id);
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key,value] of Object.entries(props)) if (value) node.setAttribute(key,value);
  node.append(...children.flat());
  return node;
}
let tally;

function read() {
  const given = readReport(location.hash);
  try {
    return given && {given,view:lhReport(given,practiceCount(tally({setup:{election:'demo',candidates:given.names,tie_policy:{rule:'STAR',lot_order:given.lotOrder}},
      attempts:given.rows.map((scores,i) => ({id:'B'+i,state:'CAST',scores}))}),given.rows))};
  } catch (error) { console.error(error); return null; }
}
function render() {
  const report = read();
  for (const id of ['report','copy','full']) el(id).hidden = !report;
  el('empty').hidden = !!report;
  el('note').textContent = '';
  if (!report) return;
  const {given,view} = report;
  document.title = 'Step by step · '+view.title;
  el('full').href = 'report.html'+location.hash;
  for (const id of ['title','result','why']) el(id).textContent = view[id];
  el('told').replaceChildren(...view.parts.map(({columns,plain}) => { const pre = h('pre',{tabindex:'0'}); paintReport(pre,columns,plain ? [] : given.names); return pre; }));
  el('address').href = el('address').textContent = location.href;
  el('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(lhText(view,location.href)); el('note').textContent = 'Copied.'; }
    catch { el('note').textContent = 'This browser did not allow copying.'; }
  };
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
