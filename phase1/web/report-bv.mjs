import {counter} from './engine.mjs';
import {practiceCount} from './tiebreaks.mjs?v=4';
import {tiebreakNote} from './glance.mjs?v=7';
import {why} from './levels.mjs?v=12';
import {bvStyle, leftOut, readBallots} from './bv-style.mjs?v=3';

const el = id => document.getElementById(id);
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key,value] of Object.entries(props)) node.setAttribute(key,value);
  node.append(...children.flat());
  return node;
}
const table = (heads, rows, kind) => h('table',{class:kind},h('thead',{},h('tr',{},heads.map(head => h('th',{scope:'col'},head)))),
  h('tbody',{},rows.map(([name,...cells]) => h('tr',{},h('th',{scope:'row'},name),cells.map(cell => h('td',{},String(cell)))))));

// BetterVoting's chart has only percentages. The key gives the votes too.
// The winner's part starts at the top and goes left, as on BetterVoting.
function pie(parts) {
  const at = (turn,r) => [110-r*Math.sin(2*Math.PI*turn),110-r*Math.cos(2*Math.PI*turn)].map(v => v.toFixed(2)).join(' ');
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const draw = (tag,props,text = '') => {
    const node = document.createElementNS(svg.namespaceURI,tag);
    for (const [key,value] of Object.entries(props)) node.setAttribute(key,value);
    node.textContent = text;
    svg.append(node);
  };
  svg.setAttribute('viewBox','0 0 220 220');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',parts.map(({name,label}) => name+' '+label).join(', '));
  let from = 0;
  // A finalist with no votes has no slice. BetterVoting writes its 0% on the other finalist's color, which misleads.
  const shown = parts.filter(({part}) => part).map(slice => ({...slice,from,to:from += slice.part}));
  for (const {part,from,to,color} of shown) {
    if (part === 1) draw('circle',{cx:110,cy:110,r:100,class:color});
    else draw('path',{d:'M110 110L'+at(from,100)+'A100 100 0 '+(part > .5 ? 1 : 0)+' 0 '+at(to,100)+'Z',class:color});
  }
  for (const {part,from,label} of shown) {
    const [x,y] = part === 1 ? [110,110] : at(from+part/2,68).split(' ');
    draw('text',{x,y},label);
  }
  return svg;
}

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
  el('broken').textContent = view.tied ? why(report) : '';
  el('voters').textContent = view.voters+(view.voters === 1 ? ' voter' : ' voters');
  el('bars').replaceChildren(...view.scoring.map(({name,n,size,color}) => {
    const bar = h('i',{class:color}), number = h('span',{},String(n));
    bar.style.width = (size*100).toFixed(3)+'%';
    // A short bar has no room for its number.
    if (size >= .3) bar.append(number);
    return h('div',{},h('strong',{},name),h('p',{},bar,size >= .3 ? '' : number));
  }));
  el('advance').textContent = tiebreakNote(report);
  el('pie').replaceChildren(...view.pie ? [pie(view.pie),h('ul',{},view.pie.map(({name,n,label,color},i) => h('li',{},h('i',{class:color}),h('strong',{},(i ? '' : '⭐ ')+name),h('span',{},n+(n === 1 ? ' vote' : ' votes')+' · '+label))))] : []);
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
} catch (error) {
  console.error(error);
  el('empty').hidden = false;
  el('empty').textContent = 'The vote counter did not load. Reload the page.';
}
