import {counter} from './engine.mjs?v=2';
import {practiceCount} from './tiebreaks.mjs?v=4';
import {readReport, yamlReport} from './full-report.mjs?v=6';
import {parts} from './yaml.mjs?v=3';

const el = id => document.getElementById(id);
let tally;
// The counter turns down some names in an edited link. Those get the same message as no ballots.
function read() {
  const given = readReport(location.hash);
  try {
    return given && {title:given.title,text:yamlReport(given,practiceCount(tally({setup:{election:'demo',candidates:given.names,tie_policy:{rule:'STAR',lot_order:given.lotOrder}},
      attempts:given.rows.map((scores,i) => ({id:'B'+i,state:'CAST',scores}))}),given.rows))};
  } catch (error) { console.error(error); return null; }
}
function render() {
  const report = read();
  for (const id of ['text','copy','save']) el(id).hidden = !report;
  el('empty').hidden = !!report;
  el('note').textContent = '';
  if (!report) return;
  document.title = 'Full report · '+(report.title || 'STAR Voting Lab');
  el('text').replaceChildren(...parts(report.text).map(([text,kind]) => {
    if (!kind) return text;
    const node = document.createElement(kind === 'note' ? 'i' : 'b');
    node.textContent = text;
    return node;
  }));
  el('save').href = 'data:application/yaml;charset=utf-8,'+encodeURIComponent(report.text);
  el('save').download = 'star-'+(report.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'') || 'report')+'.yaml';
  el('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(report.text); el('note').textContent = 'Copied.'; }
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
