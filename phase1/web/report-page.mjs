import {counter} from './engine.mjs?v=2';
import {practiceCount} from './tiebreaks.mjs?v=9';
import {readReport, yamlReport} from './full-report.mjs?v=29';
import {paintReport} from './charts.mjs?v=20';
import {plainText, textReport} from './text-report.mjs?v=29';
import {examples} from './scenarios.mjs?v=34';

const el = id => document.getElementById(id);
const library = 'https://masiarek.github.io/star-voting-library/';
let tally;
// The counter turns down some names in an edited link. Those get the same message as no ballots.
function read() {
  const given = readReport(location.hash);
  try {
    if (!given) return null;
    const report = practiceCount(tally({setup:{election:'demo',candidates:given.names,tie_policy:{rule:'STAR',lot_order:given.lotOrder}},
      attempts:given.rows.map((scores,i) => ({id:'B'+i,state:'CAST',scores}))}),given.rows);
    return {given,text:textReport(given,report),yaml:yamlReport(given,report)};
  } catch (error) { console.error(error); return null; }
}
// Two other counts of the same ballots. The link has an ID only while nobody has changed them.
function otherCounts(id) {
  const example = id && Object.values(examples).find(({betterVotingId}) => betterVotingId === id);
  const path = example && (example.libraryPath ?? '01_STAR/02_Examples/voting_lab/cases/cases_pages/'+example.libraryCase);
  return [[id && 'https://bettervoting.com/'+id+'/results','BetterVoting results ↗'],[path && library+path+'.html#what-the-engine-says','STAR Library count ↗'],
    [example?.tieLesson && library+'01_STAR/01_Learn/Tie_Breaking_STAR/ice_cream_ties.html#'+example.tieLesson,'This tie explained ↗']]
    .filter(([href]) => href).map(([href,text]) => Object.assign(document.createElement('a'),{href,textContent:text,target:'_blank',rel:'noopener'}));
}
function showBallots({title,summary,head,body,total}) {
  el('ballot-title').textContent = title;
  el('ballot-summary').textContent = summary;
  const table = el('ballots');
  table.replaceChildren();
  function row(section, values, header = false) {
    const tr = section.insertRow();
    values.forEach((value,i) => {
      const cell = document.createElement(header || !i ? 'th' : 'td');
      if (header || !i) cell.scope = header ? 'col' : 'row';
      cell.textContent = value;
      tr.append(cell);
    });
  }
  row(table.createTHead(),head,true);
  const rows = table.createTBody();
  for (const values of body) row(rows,values);
  row(table.createTFoot(),total);
}

function render() {
  const report = read();
  for (const id of ['report','copy','save']) el(id).hidden = !report;
  el('empty').hidden = !!report;
  el('note').textContent = '';
  if (!report) return;
  const {given,text,yaml} = report;
  document.title = 'Full report · '+(given.title || 'STAR Voting Lab');
  for (const id of ['title','result','why']) el(id).textContent = text[id];
  const comparison = Object.assign(document.createElement('a'), {href:'report-bv.html?rule=compare'+location.hash,
    textContent:'Compare Library and BetterVoting ↗',target:'_blank',rel:'noopener'});
  el('links').replaceChildren(comparison,...otherCounts(given.id));
  showBallots(text.ballots);
  paintReport(el('rounds'),text.rounds,given.names);
  paintReport(el('audit'),text.audit,[]);
  el('address').href = el('address').textContent = location.href;
  el('save').href = 'data:application/yaml;charset=utf-8,'+encodeURIComponent(yaml);
  el('save').download = 'star-'+(given.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'') || 'report')+'.yaml';
  el('copy').onclick = async () => {
    try { await navigator.clipboard.writeText(plainText(text,location.href)); el('note').textContent = 'Copied.'; }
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
