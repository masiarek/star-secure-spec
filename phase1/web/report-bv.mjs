import {counter} from './engine.mjs?v=2';
import {headline} from './glance.mjs?v=24';
import {why} from './levels.mjs?v=57';
import {pie, pieKey, scoringBars} from './bv-parts.mjs?v=7';
import {bvStyle} from './bv-style.mjs?v=24';
import {readReport} from './full-report.mjs?v=35';
import {ballotVote, compareStar, scoreExplanation, runoffExplanation} from './compare-star.mjs?v=7';

const el = id => document.getElementById(id);
function h(tag, props, ...children) {
  const node = document.createElement(tag);
  for (const [key,value] of Object.entries(props)) node.setAttribute(key,value);
  node.append(...children.flat());
  return node;
}
const table = (heads, rows, kind) => h('table',{class:kind},h('thead',{},h('tr',{},heads.map(head => h('th',{scope:'col'},head)))),
  h('tbody',{},rows.map(([name,...cells]) => h('tr',{},h('th',{scope:'row'},name),cells.map(cell => h('td',{},String(cell)))))));

const labels = {library:'STAR Voting Library',bv:'BetterVoting rules'};
const ballots = n => n+(n === 1 ? ' ballot' : ' ballots');

function column(rule, report, total, both, maxStars) {
  const card = el('column').content.firstElementChild.cloneNode(true);
  const part = name => card.querySelector('.'+name);
  card.setAttribute('aria-label',labels[rule]);
  part('rule').textContent = labels[rule];
  part('winner').hidden = !both;
  part('winner').textContent = report ? headline(report) : 'No result';
  const n = report?.counted ?? 0;
  part('voters').textContent = ballots(n)+' counted'+(n < total ? '. '+ballots(total-n)+' excluded for scoring every choice equally.' : '');
  if (!report) {
    card.replaceChildren(part('heading'),h('p',{class:'card empty'},'Every ballot gave all choices the same score. Under these rules no ballots remain for the count.'));
    return card;
  }
  const view = bvStyle(report);
  if (both) {
    // Keep the bars aligned across counts, even when different finalists
    // advance or whole-ballot exclusions lower every total on the right.
    const names = report.setup.candidates;
    view.scoring.sort((a,b) => b.n-a.n || names.indexOf(a.name)-names.indexOf(b.name));
    for (const bar of view.scoring) bar.size = maxStars ? bar.n/maxStars : 0;
  }
  part('bars').append(...scoringBars(view.scoring));
  part('advance').textContent = report.finalists.join(' and ')+' advance.';
  part('steps').append(...scoreExplanation(report).map(line => h('p',{},line)));
  part('pie').append(pie(view.pie),pieKey(view.pie));
  part('equal-share').textContent = view.equalShare;
  part('reason').textContent = runoffExplanation(report);
  if (view.reversed) {
    part('reversed').hidden = false;
    part('reversed').textContent = why(report);
  }
  const scores = table(['Candidate','Stars'],view.scoring.map(({name,n}) => [name,n]),'scores');
  view.scoring.forEach(({name},i) => {
    if (report.finalists.includes(name)) {
      scores.tBodies[0].rows[i].classList.add('finalist');
      part('bars').children[i].classList.add('finalist');
    }
  });
  part('scores-table').append(scores);
  part('runoff-table').append(table(['Candidate','Ballots','% of counted ballots','% with a preference'],view.runoff,'runoff'));
  return card;
}

let tally;
function render() {
  const given = readReport(location.hash);
  let reports;
  try { if (given) reports = compareStar(given,tally); }
  catch (error) { console.error(error); }
  el('empty').hidden = !!reports;
  el('report').hidden = !reports;
  el('public').hidden = !reports || !given.id;
  if (!reports) return;
  if (given.id) el('public').href = 'https://bettervoting.com/'+given.id+'/results';
  const url = new URL(location.href), requested = url.searchParams.get('rule');
  const mode = ['bv','compare'].includes(requested) ? requested : 'library';
  for (const link of document.querySelectorAll('[data-rule]')) {
    url.searchParams.set('rule',link.dataset.rule);
    link.href = url;
    link.setAttribute('aria-current',link.dataset.rule === mode ? 'page' : 'false');
  }
  const {library,bv} = reports, both = mode === 'compare';
  document.title = (both ? 'Compare STAR counts' : labels[mode])+' · '+(given.title || 'STAR Voting Lab');
  el('title').textContent = given.title;
  const same = bv && library.winner === bv.winner;
  const byLot = library.decidedBy === 'lot order' && bv?.decidedBy === 'lot order';
  el('outcome').textContent = both
    ? !bv ? 'Library elects '+library.winner+' · BetterVoting has no result'
      : same ? 'Both rules elect '+library.winner+(byLot ? ' by lot' : '') : 'Library elects '+library.winner+' · BetterVoting elects '+bv.winner
    : reports[mode] ? headline(reports[mode]) : 'No result';
  const multi = library.steps[0]?.group.length > 2;
  const rules = both ? ['library','bv'] : [mode];
  const context = [];
  if (library.counted !== bv?.counted) context.push('The Library counts ballots that score every choice equally. BetterVoting excludes them.');
  if (multi && bv) context.push('With three or more tied for too few places, the Library compares them head to head. BetterVoting starts with five-star ratings.');
  el('context').textContent = context.join(' ');
  const drawn = rules.some(rule => reports[rule]?.decidedBy === 'lot order' || reports[rule]?.steps.some(step => step.order));
  el('order').textContent = 'Saved draw order — '+given.lotOrder.join(' → ')+'. '+(drawn ? 'Only choices still tied take part.' : 'Draw unused.');
  const views = el('views');
  views.classList.toggle('compare',both);
  const maxStars = Math.max(...library.scores);
  views.replaceChildren(...rules.map(rule => column(rule,reports[rule],given.rows.length,both,maxStars)));
  el('blanks').hidden = !given.cells.some(row => row.includes(null));
  const votes = rules.map(rule => rule === 'bv' ? 'BetterVoting vote' : 'Library vote');
  el('ballots').replaceChildren(table(['Ballot',...given.names,...votes],given.cells.map((row,i) =>
    [given.voters[i],...row.map(n=>n ?? '–'),...rules.map(rule => ballotVote(reports,rule,given.rows[i]))]),'input'));
  el('full').href = 'report-style.html'+location.hash;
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
