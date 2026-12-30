import {counter} from './engine.mjs?v=2';
import {practiceCount} from './tiebreaks.mjs?v=6';
import {readReport} from './full-report.mjs?v=24';
import {choiceColor, paintReport} from './charts.mjs?v=16';
import {scoringBars} from './bv-parts.mjs?v=7';
import {styled, styledText} from './report-styles.mjs?v=1';
import {styleLink, styles} from './style-links.mjs?v=1';

const el = id => document.getElementById(id);
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key,value] of Object.entries(props)) if (value) node.setAttribute(key,value);
  node.append(...children.flat());
  return node;
}
const own = styles.filter(([key]) => key !== 'bv'), asked = new URLSearchParams(location.search).get('style');
const [style,name] = own.find(([key]) => key === asked) ?? own[0];
let tally;

function read() {
  const given = readReport(location.hash);
  try {
    return given && {given,view:styled(style,given,practiceCount(tally({setup:{election:'demo',candidates:given.names,tie_policy:{rule:'STAR',lot_order:given.lotOrder}},
      attempts:given.rows.map((scores,i) => ({id:'B'+i,state:'CAST',scores}))}),given.rows))};
  } catch (error) { console.error(error); return null; }
}
function draw({heading,text,table,facts,bars,columns,plain}, names) {
  // A cell with only a choice's name has the color of its bar.
  const cell = value => names.includes(value) ? h('b',{class:choiceColor(names,value)},value) : String(value);
  const row = (values,tag,kind) => h('tr',{class:kind},values.map((value,i) => h(tag === 'th' || !i ? 'th' : 'td',{scope:tag === 'th' ? 'col' : i ? '' : 'row'},cell(value))));
  const box = h('section',{},heading ? h('h3',{},heading) : [],(text ?? []).map(line => h('p',{},line)));
  if (table) box.append(h('div',{class:table.numbers ? 'wide numbers' : 'wide'},h('table',{},h('thead',{},row(table.head,'th')),h('tbody',{},table.body.map((values,i) => row(values,'td',table.cut && i === 1 ? 'cut' : ''))),table.foot ? h('tfoot',{},row(table.foot,'td')) : [])));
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
// A document gets real tables. Anything else gets the text, with tabs between the cells.
async function copy(view) {
  const text = styledText(view), tables = view.parts.some(({table}) => table);
  if (!tables || !window.ClipboardItem) return navigator.clipboard.writeText(text);
  const page = el('told').cloneNode(true);
  for (const table of page.querySelectorAll('table')) { table.setAttribute('border','1'); table.setAttribute('style','border-collapse:collapse'); }
  const html = '<p>'+[view.title,view.result,view.why].map(line => h('i',{},line).innerHTML).join('<br>')+'</p>'+page.innerHTML;
  return navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([text],{type:'text/plain'}),'text/html':new Blob([html],{type:'text/html'})})]);
}
function render() {
  const report = read();
  for (const id of ['report','copy']) el(id).hidden = !report;
  el('empty').hidden = !!report;
  el('note').textContent = '';
  document.body.className = style;
  el('styles').replaceChildren(...report ? [h('a',{href:'report.html'+location.hash},'Full report'),...styles.map(([key,label,title]) => h('a',{href:styleLink(key,location.hash),title,'aria-current':key === style ? 'page' : ''},label))] : []);
  if (!report) return;
  const {given,view} = report;
  document.title = name+' · '+view.title;
  for (const id of ['title','result','why']) el(id).textContent = view[id];
  el('told').replaceChildren(...view.parts.map(part => draw(part,given.names)));
  el('copy').onclick = async () => {
    try { await copy(view); el('note').textContent = 'Copied.'; }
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
