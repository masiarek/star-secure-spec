// report-style.html · Step by step, the Lab's report. The link brings the ballots.
import {counter} from './engine.mjs?v=2';
import {practiceCount} from './tiebreaks.mjs?v=9';
import {readReport, yamlReport} from './full-report.mjs?v=31';
import {paintReport} from './charts.mjs?v=21';
import {lhReport, lhText} from './lh-report.mjs?v=12';
import {readCell, runoffCell} from './text-report.mjs?v=32';
import {compareStar} from './compare-star.mjs?v=3';
import {examples} from './scenarios.mjs?v=36';

const el = id => document.getElementById(id);
const library = 'https://masiarek.github.io/star-voting-library/';
const away = (href, text) => Object.assign(document.createElement('a'),{href,textContent:text,target:'_blank',rel:'noopener'});
let tally;

// The counter turns down some names in an edited link. Those get the same message as no ballots.
function read() {
  const given = readReport(location.hash);
  try {
    if (!given) return null;
    const report = practiceCount(tally({setup:{election:'demo',candidates:given.names,tie_policy:{rule:'STAR',lot_order:given.lotOrder}},
      attempts:given.rows.map((scores,i) => ({id:'B'+i,state:'CAST',scores}))}),given.rows);
    return {given,cell:runoffCell(given,report),view:lhReport(given,report),yaml:yamlReport(given,report),both:compareStar(given,tally)};
  } catch (error) { console.error(error); return null; }
}
// Other counts of the same ballots. The comparison is there only if the two rules count these ballots differently.
// The link has an ID only while nobody has changed them.
function otherCounts(id, differ) {
  const example = id && Object.values(examples).find(({betterVotingId}) => betterVotingId === id);
  const path = example && (example.libraryPath ?? '01_STAR/02_Examples/voting_lab/cases/cases_pages/'+example.libraryCase);
  return [[differ && 'report-bv.html?rule=compare'+location.hash,'Compare Library and BetterVoting ↗'],
    [id && 'https://bettervoting.com/'+id+'/results','BetterVoting results ↗'],[path && library+path+'.html#what-the-engine-says','STAR Library count ↗'],
    [example?.tieLesson && library+'01_STAR/01_Learn/Tie_Breaking_STAR/ice_cream_ties.html#'+example.tieLesson,'This tie explained ↗']]
    .filter(([href]) => href).map(([href,text]) => away(href,text));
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

// The preference matrix explains one cell in words, first the runoff's. A click on another cell explains that one.
// The cells stay plain text, so the table can still be selected and copied. Tab enters it once and the arrow keys move.
function showTables(text, given, cell) {
  const {names} = given, box = el('tables'), at = text.indexOf(cell), words = document.createElement('span'), hint = document.createElement('span');
  paintReport(box,text.slice(0,at),[]);
  words.id = 'cell';
  words.setAttribute('aria-live','polite');
  hint.className = 'hint';
  hint.textContent = '\nChoose any cell to read it here. Bold · the row’s choice wins.';
  const pairs = names.flatMap((_,i) => names.flatMap((__,j) => i === j ? [] : [[i,j]])), cells = [];
  function read(n, move) {
    words.textContent = readCell(given,...pairs[n]);
    cells.forEach((one,k) => { one.setAttribute('aria-pressed',k === n); one.tabIndex = k === n ? 0 : -1; });
    if (move) cells[n].focus();
  }
  const rest = document.createElement('span');
  paintReport(rest,text.slice(at+cell.length),[]);
  rest.normalize();
  const [first] = rest.childNodes, parts = first.data.split(/(\d+–\d+–\d+)/);
  first.replaceWith(...parts.map((part,i) => {
    if (!(i%2)) return part;
    const n = cells.length, [row,column] = pairs[n], one = document.createElement('span'), [mine,,theirs] = part.split('–').map(Number);
    // Bold has the same width in this font, so the columns stay straight. Copy is plain text.
    one.className = mine > theirs ? 'pair won' : 'pair';
    one.textContent = part;
    one.setAttribute('role','button');
    one.setAttribute('aria-label','Row '+names[row]+', column '+names[column]+', '+part+(mine > theirs ? ', '+names[row]+' wins' : ''));
    one.onclick = () => read(n);
    one.onkeydown = event => {
      const step = {ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[event.key];
      if (event.key === 'Enter' || event.key === ' ') read(n);
      else if (!step) return;
      else {
        let [i,j] = [row+step[0],column+step[1]];
        if (i === j) [i,j] = [i+step[0],j+step[1]];
        const next = pairs.findIndex(([x,y]) => x === i && y === j);
        if (next >= 0) read(next,true);
      }
      event.preventDefault();
    };
    cells.push(one);
    return one;
  }));
  box.append(words,hint,rest);
  read(pairs.findIndex(pair => readCell(given,...pair) === cell));
}

function render() {
  const report = read();
  for (const id of ['report','copy','save']) el(id).hidden = !report;
  el('empty').hidden = !!report;
  el('note').textContent = '';
  if (!report) return;
  const {given,cell,view,yaml,both:{library:ours,bv}} = report;
  document.title = 'Step by step · '+view.title;
  for (const id of ['title','result','why']) el(id).textContent = view[id];
  // The comparison stands at the top only if BetterVoting's rules elect somebody else.
  el('other').hidden = bv?.winner === ours.winner;
  el('other').replaceChildren('BetterVoting’s rules '+(bv ? 'elect '+bv.winner : 'have no result')+' on these ballots. ',away('report-bv.html?rule=compare'+location.hash,'See why ↗'));
  showBallots(view.ballots);
  paintReport(el('count'),view.count,given.names);
  showTables(view.tables,given,cell);
  // compareStar gives back one and the same count when the rules agree on every step.
  const links = otherCounts(given.id,bv !== ours);
  el('again').hidden = !links.length;
  el('links').replaceChildren(...links);
  el('address').href = el('address').textContent = location.href;
  el('save').href = 'data:application/yaml;charset=utf-8,'+encodeURIComponent(yaml);
  el('save').download = 'star-'+(given.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'') || 'report')+'.yaml';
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
