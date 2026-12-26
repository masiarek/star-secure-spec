import {counter} from './engine.mjs';
import {closedResults, examples, matchesStartingBallots, menu as groups, nextArrival, publishedBallots, randomClearBallot} from './scenarios.mjs?v=24';
import {practiceCount} from './tiebreaks.mjs?v=4';
import {choiceColor} from './charts.mjs?v=3';
import {ballotTitle, castBallots, copyTable, levels, nextVoter, runoffVote, runoffWords, voterName, why} from './levels.mjs?v=12';
import {earlierLab} from './earlier.mjs?v=1';
import {fullReport, glance, headline, ofAll, reportText} from './glance.mjs?v=5';
import {maxBallots, scoreGrid} from './score-grid.mjs?v=6';

const el = id => document.getElementById(id);
const library = 'https://masiarek.github.io/star-voting-library/';
const plural = (n,unit) => n+' '+unit+(n === 1 ? '' : 's');
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key,value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node[key] = value;
    else node.setAttribute(key,value === true ? '' : value);
  }
  node.append(...children.flat().filter(child => child !== null && child !== undefined && child !== false));
  return node;
}

// The Lab's scenarios, and an empty grid with level 5's flavors and their recorded draw.
const {names:flavors} = levels.find(level => level.grid).parts[0], {lotOrder} = examples.first;
const lessons = {...examples, blank:{title:'Blank grid · Your own group', names:flavors, lotOrder, rows:[],
  tip:'Count your own group', lesson:'Ask each person for their scores and type them in. Or paste rows from Google Sheets or Excel.'}};
const group = (label,keys) => el('scenario').append(h('optgroup',{label},...keys.map(key => new Option(lessons[key].title,key))));
for (const [label,keys] of Object.entries(groups)) group(label,keys);

// Edits stay with their scenario while the page is open.
const tables = new Map();
let tally, key, example, state, close = '', picked = null, message = null;
function open(name) {
  key = Object.hasOwn(lessons,name) ? name : 'one';
  example = lessons[key];
  if (!tables.has(key)) tables.set(key,{names:example.names,...fresh(),past:[]});
  state = tables.get(key);
  picked = message = null;
  // An example that left the menu still opens from a link.
  if (!el('scenario').querySelector('[value="'+key+'"]')) group('From a link',[key]);
  el('scenario').value = key;
  const url = new URL(location.href);
  url.search = '?scenario='+key;
  history.replaceState(null,'',url);
  el('earlier').href = 'play-classic.html'+(key === 'blank' ? '' : '?scenario='+key);
  render();
}
const fresh = () => ({ballots:example.rows.map(row => [...row]),voters:example.rows.map((_,i) => voterName(i))});
function commit(change, removed) {
  state.past.push(structuredClone({ballots:state.ballots,voters:state.voters}));
  if (state.past.length > 200) state.past.shift();
  message = null;
  change(state);
  if (removed !== undefined && picked !== null) picked = picked === removed ? null : picked-(picked > removed);
  render();
}
function undo() {
  if (!state.past.length) return;
  Object.assign(state,state.past.pop());
  picked = message = null;
  render();
}

function count(ballots) {
  const raw = tally({
    setup:{election:'demo',candidates:example.names,tie_policy:{rule:'STAR',lot_order:example.lotOrder}},
    attempts:ballots.map((scores,i) => ({id:'B'+i,state:'CAST',scores}))
  });
  return practiceCount(raw,ballots);
}
function tell(text, bad = false) {
  message = {text,bad};
  showNote();
}
function showNote() {
  el('note').textContent = message?.text ?? '5 is best and 0 is worst. A blank counts as 0.'+(close && '\n'+close);
  el('note').classList.toggle('bad',!!message?.bad);
}

const grid = scoreGrid(el('grid'),{commit, tell, color:choiceColor, onPick:row => { picked = picked === row ? null : row; render(); },
  // An open ballot follows the cursor from row to row.
  onRow:row => { if (picked !== null && picked !== row) { picked = row; render(); } }});

function render() {
  const cast = castBallots(state), {ballots} = cast, {names} = example, report = count(ballots);
  // Friends joining in order are part of the lesson, not an edit.
  const planned = example.arrivals ? {rows:publishedBallots(example).rows.slice(0,ballots.length)} : example;
  const original = ballots.length >= example.rows.length && matchesStartingBallots(planned,ballots);
  const title = original || key === 'blank' ? example.title : example.title.split(' · ')[0]+' · Edited ballots';
  const votes = [];
  if (report.finalists && ballots.length) cast.at.forEach((row,i) => { votes[row] = runoffVote(report,ballots[i]); });
  const finalists = ballots.length ? report.finalists : null, total = name => report.scores[names.indexOf(name)];
  // Two equal totals with only one in color look like a mistake, so say why.
  const lucky = (finalists ?? []).filter(name => names.some(other => !finalists.includes(other) && total(other) === total(name)));
  close = lucky.length ? lucky.join(' and ')+(lucky.length === 1 ? ' advances' : ' advance')+' on a tiebreak.' : '';
  grid.draw(state,votes,picked,report.scores,finalists);
  el('count').textContent = ballots.length;
  el('undo').disabled = !state.past.length;
  el('add-random').disabled = state.ballots.length >= maxBallots;
  el('copy').disabled = !ballots.length;
  showNote();
  el('result').textContent = headline(report);
  el('why').textContent = !ballots.length ? 'Type a score to start.' : report.winner ? why(report) : '';
  // Section names stand out, as they do in the Lab's report.
  el('text').replaceChildren(...reportText(title,report,ballots).split(/^(\[.*\])$/m).map((part,i) => i%2 ? h('b',{},part) : part));
  el('save').href = 'data:text/plain;charset=utf-8,'+encodeURIComponent(reportText(title,report,ballots,true));
  el('save').download = 'star-'+key+'.txt';
  el('full').hidden = !ballots.length;
  el('full').href = fullReport(title,names,example.lotOrder,ballots);
  // The public reports describe the starting ballots, so they go away after an edit.
  const saved = example.libraryPath ?? (example.libraryCase && '01_STAR/02_Examples/voting_lab/cases/cases_pages/'+example.libraryCase);
  const same = !!saved && matchesStartingBallots(publishedBallots(example),ballots), results = same && closedResults(example.betterVotingId);
  el('original').hidden = !same;
  el('bettervoting').hidden = !results;
  el('plurality').hidden = !example.plurality;
  if (results) el('bettervoting').href = results;
  if (same) el('hastings').href = library+saved+'.html#what-the-engine-says';
  if (example.plurality) el('plurality').href = other('plurality');
  const mine = picked === null ? -1 : cast.at.indexOf(picked);
  drawGlance(report,mine < 0 ? null : ballots[mine]);
  const used = document.activeElement?.closest('#side') && document.activeElement.getAttribute('aria-label');
  el('side').replaceChildren(picked === null ? lesson() : paper(report,mine < 0 ? null : ballots[mine]));
  if (used) el('side').querySelector('[aria-label="'+CSS.escape(used)+'"]')?.focus();
}

// Plain bars. The chosen voter's stars and vote are outlined at the end of each one.
function bar({name,size,out,half,mark = 0,caption,note}) {
  const fill = h('b',{class:choiceColor(example.names,name)}), part = h('i');
  fill.style.width = (size*100).toFixed(3)+'%';
  part.style.width = size ? (mark/size*100).toFixed(3)+'%' : '0';
  if (mark) fill.append(part);
  return h('div',{class:'bar'+(out ? ' out' : '')},h('p',{},h('strong',{},name),h('span',{},caption)),
    h('div',{class:'track','aria-hidden':'true'},fill,half ? h('u') : null),note ? h('small',{},note) : null);
}
function drawGlance(report, row) {
  const view = glance(report), {names} = example;
  el('key').hidden = !row;
  if (row) el('key').textContent = 'The yellow outline marks '+(nameAt(picked))+'’s stars'+(view.runoff && runoffVote(report,row) !== 'Equal Support' ? ' and runoff vote.' : '.');
  if (!view) {
    el('scoring').replaceChildren(h('h2',{},'Scoring round'),h('p',{class:'tip'},'The bars appear with the first score.'));
    return el('runoff').replaceChildren();
  }
  const {scoring,runoff} = view, stars = view.scoring[0].most, cut = scoring.findIndex(({out}) => out);
  const lines = scoring.map(line => bar({...line,mark:row ? row[names.indexOf(line.name)]/stars : 0,caption:line.n+' of '+plural(stars,'star')+' · '+line.share}));
  // The words stay above the line. Below it, they read like a heading for the choices that are out.
  if (cut > 0) lines.splice(cut,0,h('p',{class:'cut'},'↑ These two advance'));
  // Sometimes they do add up to 100%, as with 5, 0 and 0.
  el('scoring').replaceChildren(h('h2',{},'Scoring round'),...lines,
    h('p',{class:'tip'},'Percent of the '+plural(stars,'star')+' each choice could get. These don’t have to add up to 100%.'));
  if (!runoff) return el('runoff').replaceChildren();
  const vote = row && runoffVote(report,row), {expressed,votes,equal,majority} = runoff;
  el('runoff').replaceChildren(...[h('h2',{},'Automatic runoff'),
    ...votes.map(line => bar({...line,half:!!expressed,mark:vote === line.name ? 1/expressed : 0,
      caption:plural(line.n,'vote')+(line.share ? ' · '+line.share : ''),note:line.all && line.all+ofAll(report.counted)+(report.counted === 1 ? ' ballot' : ' ballots')})),
    equal ? h('p',{class:'equal-line'},h('strong',{},'Equal Support'),h('span',{},plural(equal.n,'ballot')+' · '+equal.share+ofAll(report.counted))) : null,
    h('p',{class:'tip'},expressed ? 'Percent of the '+plural(expressed,'ballot')+' with a preference. The dashed line is half. '+plural(majority,'vote')+(majority === 1 ? ' is' : ' are')+' more than half.'
      : 'Every ballot shows Equal Support, so neither finalist gets a vote.')].filter(Boolean));
}
const nameAt = row => state.voters[row] ?? nextVoter(state.voters);

// One voter's ballot, laid out like the paper one. A second click clears a score.
function paper(report, row) {
  const {names} = example, at = picked, scores = state.ballots[at] ?? names.map(() => null);
  return h('div',{class:'paper'},
    h('div',{class:'line'},h('h3',{},ballotTitle(nameAt(at))),h('button',{class:'small',onclick:() => { picked = null; render(); }},'Close')),
    h('table',{},h('tr',{},h('td'),[0,1,2,3,4,5].map(n => h('th',{},n === 0 ? 'Worst' : n === 5 ? 'Best' : ''))),
      names.map((name,i) => h('tr',{},h('th',{scope:'row',class:choiceColor(names,name)},name),[0,1,2,3,4,5].map(n =>
        h('td',{},h('button',{'aria-pressed':String(scores[i] === n),'aria-label':name+', '+plural(n,'star'),
          onclick:() => grid.setScore(at,i,scores[i] === n ? null : n)},String(n))))))),
    h('p',{class:'tip'},row && report.finalists ? runoffWords(report,row) : 'Click a score, or type in the row above.'));
}

function lesson() {
  const {rows,arrivals,add,next,more} = example, friend = nextArrival({rows,arrivals},state.voters.length);
  const join = scores => commit(now => { now.voters.push(nextVoter(now.voters)); now.ballots.push([...scores]); });
  const full = state.ballots.length >= maxBallots;
  const action = friend ? h('button',{id:'try',disabled:full,onclick:() => join(friend)},'＋ Add '+nextVoter(state.voters)+' · '+friend.join(' · '))
    : next ? h('button',{id:'try',onclick:() => open(next)},'Next · '+lessons[next].title.split(' · ')[0])
    : add ? h('button',{id:'try',disabled:full,onclick:() => { join(add); grid.end(); }},'＋ Add '+add.join(' · ')) : null;
  return h('div',{class:'lesson'},h('div',{class:'line'},h('h3',{},example.tip),action),h('p',{},example.lesson,' ',
    more ? h('a',{href:library+more[1],target:'_blank',rel:'noopener noreferrer'},more[0]) : null));
}

// Another voting method. A few examples have a twin there with the same voters.
function other(method) {
  const target = new URL(el('method').querySelector('[value="'+method+'"]').dataset.url);
  const twins = {plurality:!!example.plurality,bloc:['first','chocolate'].includes(key),robin:['chocolate','pets'].includes(key),range:['lunch','dessert'].includes(key)};
  if (twins[method]) target.searchParams.set('scenario',key);
  return target.href;
}
el('method').onchange = () => {
  const {value} = el('method');
  el('method').value = 'star';
  if (value !== 'star') location.assign(other(value));
};
// The earlier Lab opens in a new tab and counts the ballots that are on the screen here.
for (const link of document.querySelectorAll('.mine')) link.onclick = () =>
  sessionStorage.setItem('star-lab-ballots',JSON.stringify({names:example.names,lotOrder:example.lotOrder,rows:castBallots(state).ballots}));
const menu = el('more');
menu.onclick = ({target}) => { if (target.matches('a')) menu.open = false; };
addEventListener('pointerdown',({target}) => { if (!menu.contains(target)) menu.open = false; });
menu.onkeydown = event => {
  if (event.key !== 'Escape' || !menu.open) return;
  event.stopPropagation();
  menu.open = false;
  menu.querySelector('summary').focus();
};

const move = by => { const {options,selectedIndex:i} = el('scenario'); open(options[(i+by+options.length)%options.length].value); };
// The title goes home, to Start here with its first ballot. Other scenarios keep their edits.
el('home').onclick = event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  open('one');
  if (JSON.stringify(state.ballots) === JSON.stringify(example.rows)) return;
  commit(now => Object.assign(now,fresh()));
  tell('Back to the start. Undo brings your ballots back.');
};
el('scenario').onchange = () => open(el('scenario').value);
el('previous').onclick = () => move(-1);
el('next').onclick = () => move(1);
el('reset').onclick = () => { picked = null; commit(now => Object.assign(now,fresh())); tell('Back to the starting ballots. Undo brings your scores back.'); };
el('undo').onclick = undo;
el('help').onclick = () => el('how').showModal();
el('add-random').onclick = () => {
  const {ballots} = castBallots(state), isClear = scores => {
    const {winner,scoring_tiebreak,runoff_tiebreak} = count([...ballots,scores]);
    return winner && !scoring_tiebreak && !runoff_tiebreak;
  };
  const scores = randomClearBallot(example.names,state.ballots.length,isClear);
  commit(now => { now.voters.push(nextVoter(now.voters)); now.ballots.push(scores); });
  grid.end();
};
el('copy').onclick = async () => {
  const {at} = castBallots(state);
  try {
    await navigator.clipboard.writeText(copyTable(example.names,{ballots:at.map(i => state.ballots[i]),voters:at.map(i => state.voters[i])}));
    tell('Copied '+plural(at.length,'ballot')+'. Paste into Google Sheets or Excel.');
  } catch { tell('This browser did not allow copying.',true); }
};
addEventListener('keydown',event => {
  if (document.querySelector('dialog[open]')) return;
  if ((event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'z') { event.preventDefault(); undo(); }
  if (event.key === 'Escape' && picked !== null) { picked = null; render(); }
});
addEventListener('paste',event => {
  if (document.querySelector('dialog[open]')) return;
  event.preventDefault();
  grid.paste(event.clipboardData.getData('text/plain'));
});

const instead = earlierLab(location.search,location.hash,matchMedia('(max-width:700px)').matches);
if (instead) location.replace(instead);
else try {
  const response = await fetch(new URL('./counter.wasm?v=3',import.meta.url));
  if (!response.ok) throw new Error('counter '+response.status);
  tally = await counter(await response.arrayBuffer());
  open(new URLSearchParams(location.search).get('scenario'));
} catch (error) {
  console.error(error);
  el('result').textContent = 'The vote counter did not load. Reload the page.';
}
