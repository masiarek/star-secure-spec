import {counter} from './engine.mjs?v=2';
import {practiceCount} from './tiebreaks.mjs?v=6';
import {readReport} from './full-report.mjs?v=24';
import {paintReport} from './charts.mjs?v=16';
import {scoringBars} from './bv-parts.mjs?v=7';
import {styled, styledText} from './report-styles.mjs?v=2';
import {styleLink, styles} from './style-links.mjs?v=2';

const el = id => document.getElementById(id);
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key,value] of Object.entries(props)) if (value) node.setAttribute(key,value);
  node.append(...children.flat());
  return node;
}
const asked = new URLSearchParams(location.search).get('style');
const [style,name] = styles.find(([key]) => key === asked) ?? styles[0];
let tally;

function read() {
  const given = readReport(location.hash);
  try {
    return given && {given,view:styled(style,given,practiceCount(tally({setup:{election:'demo',candidates:given.names,tie_policy:{rule:'STAR',lot_order:given.lotOrder}},
      attempts:given.rows.map((scores,i) => ({id:'B'+i,state:'CAST',scores}))}),given.rows))};
  } catch (error) { console.error(error); return null; }
}
function draw({heading,facts,bars,columns,plain}, names) {
  const box = h('section',{},heading ? h('h3',{},heading) : []);
  if (facts) box.append(h('dl',{},facts.flatMap(([term,value]) => [h('dt',{},term),h('dd',{},value)])));
  if (bars) {
    const lines = scoringBars(bars,true), cut = bars.findIndex(({out}) => out);
    if (cut > 0) lines.splice(cut,0,h('p',{class:'cut'},'↑ These two advance'),h('p',{class:'below'},'↓ Out after the scoring round'));
    const chart = h('div',{class:'bars'},lines);
    chart.style.setProperty('--name',Math.min(12,Math.max(...names.map(({length}) => length))*.62+.6)+'rem');
    box.append(chart);
  }
  if (columns) { const pre = h('pre',{tabindex:'0'}); paintReport(pre,columns,plain ? [] : names); box.append(pre); }
  return box;
}
function render() {
  const report = read();
  for (const id of ['report','copy']) el(id).hidden = !report;
  el('empty').hidden = !!report;
  el('note').textContent = '';
  el('styles').replaceChildren(...report ? [h('a',{href:'report.html'+location.hash},'Full report'),...styles.map(([key,label,title]) => h('a',{href:styleLink(key,location.hash),title,'aria-current':key === style ? 'page' : ''},label))] : []);
  if (!report) return;
  const {given,view} = report;
  document.title = name+' · '+view.title;
  for (const id of ['title','result','why']) el(id).textContent = view[id];
  el('told').replaceChildren(...view.parts.map(part => draw(part,given.names)));
  el('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(styledText(view)); el('note').textContent = 'Copied.'; }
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
