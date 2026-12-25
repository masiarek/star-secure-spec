import {counter} from './engine.mjs';
import {closedResults, matchesStartingBallots, randomClearBallot} from './scenarios.mjs?v=21';
import {winnerLabel} from './tabulation.mjs?v=20';
import {practiceCount} from './tiebreaks.mjs?v=3';
import {choiceColor} from './charts.mjs?v=2';
import {ballotTitle, ballotWords, levels, nextPlace, partData, placeLink, previousPlace, readPlace, realBallots, runoffRows, runoffVote, runoffWords,
  scoreWords, scoringBars, smallCount, styles, stylesPage, tries, voterName, why} from './levels.mjs?v=2';

const el = id => document.getElementById(id);
const maxBallots = 100;

// Text always goes in as text, never as markup.
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key,value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node[key] = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat().filter(child => child !== null && child !== undefined && child !== false));
  return node;
}
const out = {target:'_blank', rel:'noopener noreferrer'};

function star() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','-28 -28 56 56');
  svg.setAttribute('aria-hidden','true');
  const path = document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d','M0-26 7.6-8.7 26-7 12 5.4 15.7 24 0 14 -16.2 23.3 -12.4 5.4 -26-7 -7.6-8.7Z');
  svg.append(path);
  return svg;
}

// A STAR ballot to click. Blank rows stay blank until scored, and a second click clears a score.
let ballotCount = 0;
function makeBallot(question, names, start, onChange = () => {}, colored = false) {
  const id = 'b'+(++ballotCount);
  let scores = [...start], row = 0;
  const rows = names.map((name,i) => h('fieldset',{class:'line choice'},
    h('legend',{class:'unseen'},name),
    h('span',{class:'name '+(colored ? choiceColor(names,name) : ''),'aria-hidden':'true'},name),
    [0,1,2,3,4,5].map(n => h('label',{},
      h('input',{type:'radio',name:id+'-'+i,value:n,'aria-label':n+(n === 1 ? ' star' : ' stars'),
        onclick:() => put(i,scores[i] === n ? null : n), onfocus:() => point(i)}),
      h('span',{'aria-hidden':'true'},String(n))))));
  const node = h('div',{class:'ballot'},
    h('p',{class:'question'},question),
    h('div',{class:'line ends','aria-hidden':'true'},h('span'),h('span',{},'Worst'),h('span'),h('span'),h('span'),h('span'),h('span',{},'Best')),
    h('div',{class:'line head','aria-hidden':'true'},h('span'),[0,1,2,3,4,5].map(n => h('span',{class:'star'},n ? star() : null,h('b',{},String(n))))),
    h('div',{},rows));
  function point(i) {
    row = i;
    rows.forEach((line,j) => line.classList.toggle('here',j === i));
  }
  function show() {
    rows.forEach((line,i) => line.querySelectorAll('input').forEach((input,n) => { input.checked = scores[i] === n; }));
  }
  function put(i, score) {
    const before = [...scores];
    scores[i] = score;
    point(i);
    show();
    onChange(before,[...scores]);
  }
  show();
  point(0);
  return {
    node, get scores() { return [...scores]; },
    fill(next) { scores = [...next]; show(); point(0); },
    // Digits score the marked row and move down. Arrows move the mark. Delete clears the row.
    key(event) {
      if (/^[0-5]$/.test(event.key)) {
        put(row,Number(event.key));
        point(Math.min(row+1,names.length-1));
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        point((row+(event.key === 'ArrowDown' ? 1 : names.length-1))%names.length);
      } else if (event.key === 'Delete' || event.key === 'Backspace') put(row,null);
      else return false;
      if (node.contains(document.activeElement)) {
        const inputs = rows[row].querySelectorAll('input');
        inputs[scores[row] ?? 0].focus();
      }
      return true;
    }
  };
}

// The voter whose ballot is open beside the table.
let picked = null;
let tally, place = null, ballot = null, tried = new Set(), styleAt = -1;
let said = '';
// Edits stay with their election while the page is open.
const tables = new Map();
function table(where = place) {
  const {rows} = partData(where), key = where.level+'-'+where.part;
  if (!tables.has(key)) tables.set(key,{ballots:rows.map(row => [...row]),voters:rows.map((_,i) => voterName(i)),past:[]});
  return tables.get(key);
}
function count(names, ballots, lotOrder) {
  const raw = tally({
    setup:{election:'demo',candidates:names,tie_policy:{rule:'STAR',lot_order:lotOrder}},
    attempts:ballots.map((scores,i) => ({id:'B'+i,state:'CAST',scores}))
  });
  return practiceCount(raw,ballots);
}

function heading(data) {
  return h('div',{class:'top'},h('p',{class:'level'},'Level '+place.level+' · '+data.title),
    h('h1',{},data.idea),h('p',{class:'ask'},data.ask));
}

const goTo = where => event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  go(where);
};

function drawList() {
  document.title = 'STAR Voting, level by level';
  return h('div',{},
    h('h1',{},'STAR Voting, level by level'),
    h('p',{class:'ask'},'Seven short levels, each with a ready-made election. Pick one, or press Space to start.'),
    h('div',{class:'levels'},levels.map((item,i) => h('a',item.parts
      ? {href:'?level='+(i+1),onclick:goTo({level:i+1,part:0,step:0})} : {href:item.href,...out},
      h('p',{class:'number'},'Level '+(i+1)),h('h2',{},item.title),h('p',{},item.idea),h('em',{},'“'+item.ask+'”'),
      item.where ? h('small',{},'Opens '+(item.where === 'BetterVoting' ? 'live results on BetterVoting' : 'the '+item.where)+' ↗') : null))));
}

function drawBallotLevel(data) {
  const says = h('div',{class:'card says'}), list = h('ul',{class:'tries'}), quote = h('p',{class:'result'});
  const shown = data.steps[place.step];
  const describe = () => {
    const scores = ballot.scores, words = ballotWords(data.names,scores);
    says.replaceChildren(h('h2',{},'What this ballot says'),
      h('dl',{},data.names.flatMap((name,i) => [h('dt',{class:choiceColor(data.names,name)},name),h('dd',{},scoreWords(scores[i]))])),
      h('div',{},words.map(text => h('p',{},text))));
    list.replaceChildren(...tries.map(({id,text}) => h('li',{class:tried.has(id) ? 'done' : ''},text,tried.has(id) ? h('span',{class:'unseen'},' Done') : null)));
    return words;
  };
  const buttons = styles.map((style,i) => h('button',{'aria-pressed':'false',onclick:() => pick(i)},style.name));
  const pick = i => {
    styleAt = i;
    ballot.fill(styles[i].scores);
    describe();
    mark();
    say(styles[i].name+'. '+styles[i].says);
  };
  const mark = () => {
    const style = styles[styleAt];
    buttons.forEach((button,i) => button.setAttribute('aria-pressed',String(i === styleAt)));
    quote.replaceChildren(...(style ? ['“'+style.says+'” ',h('a',{class:'more',href:stylesPage+style.page+'.html',...out},'About this style ↗')] : ['Pick a style. The ballot fills itself in.']));
  };
  const start = ballot?.level === 1 ? ballot.scores : data.names.map(() => null);
  ballot = makeBallot('Which ice cream should we share?',data.names,start,(before,after) => {
    for (const item of tries) if (item.done({before,after})) tried.add(item.id);
    styleAt = -1;
    mark();
    say(describe().join(' '));
  });
  ballot.level = 1;
  ballot.nextStyle = () => pick((styleAt+1)%styles.length);
  describe();
  mark();
  const side = shown === 'ballot'
    ? h('div',{class:'card'},h('h2',{},'Try these'),list)
    : h('div',{class:'card'},h('h2',{},'Voting styles'),h('div',{class:'styles'},buttons),quote,
      h('p',{class:'tip'},'Every one is a valid ballot. Three flavors allow 216 different ballots. ',
        h('a',{href:stylesPage,...out},'See all 13 styles ↗')));
  return h('div',{},heading(shown === 'styles' ? {...data,idea:'Vote the way you like.',ask:'Which style is closest to yours?'} : data),
    h('div',{class:'cols first'},h('div',{class:'stack'},ballot.node,says),h('div',{class:'stack'},side,h('section',{class:'card open','aria-labelledby':'real-title'},h('h2',{id:'real-title'},'Vote in a real poll'),
      h('p',{class:'tip'},'Open on BetterVoting. Votes there are saved and count in public results.'),
      h('div',{class:'real'},realBallots.map(({title,note,href}) => h('a',{href,...out},h('strong',{},title+' ↗'),shown === 'ballot' ? h('span',{},note) : null)))))));
}

function drawBallots(data, {ballots,voters}, report) {
  const {names} = data;
  return h('div',{class:'card'},h('h2',{},ballots.length+(ballots.length === 1 ? ' ballot' : ' ballots')),
    h('div',{class:'scroll'},h('table',{class:report ? 'votes' : ''},
      h('thead',{},h('tr',{},h('th',{scope:'col'},'Voter'),names.map(name => h('th',{scope:'col',class:choiceColor(names,name)},name)),report ? h('th',{scope:'col'},'Runoff vote') : null)),
      h('tbody',{},ballots.map((row,i) => {
        const vote = report && runoffVote(report,row), here = picked?.at === i;
        return h('tr',{class:here ? 'here' : '',onclick:event => { if (event.detail) document.activeElement.blur(); pick(here ? null : i); }},
          h('td',{},h('button',{'aria-expanded':String(here),'aria-label':ballotTitle(voters[i])},voters[i])),row.map(score => h('td',{},String(score))),
          vote ? h('td',{class:vote === 'Equal Support' ? 'flavor-equal' : choiceColor(names,vote)},vote) : null);
      })))),
    picked ? null : h('p',{class:'tip'},'Click a row to see that person’s ballot.'));
}

// One person's ballot. Each of its rows is a column in the table, and a new score counts at once.
function drawPicked(data, {ballots,voters}, report) {
  const {at} = picked;
  picked.paper ??= makeBallot(ballotTitle(voters[at]),data.names,ballots[at],(before,after) => {
    remember().ballots[at] = after.map(score => score ?? 0);
    draw({still:true});
  },true);
  return h('div',{class:'picked'},picked.paper.node,
    h('p',{class:'tip'},report ? runoffWords(report,ballots[at]) : 'Each row on this ballot is a column in the table. Click a score to change it.'));
}
function pick(at) {
  const row = at ?? picked?.at, inTable = document.activeElement.closest?.('tbody');
  picked = at === null ? null : {at};
  draw({still:true});
  // Keep the keyboard on the same name after the table is drawn again.
  if (inTable) document.querySelectorAll('tbody button')[row]?.focus();
  if (picked) document.querySelector('tr.here').scrollIntoView({block:'nearest'});
}

const bar = ({name,caption,parts,note,color,half}) => h('div',{class:'bar '+color},
  h('div',{class:'label'},h('span',{},name),h('span',{},caption)),
  h('div',{class:'track','aria-hidden':'true'},parts.map(({text,size,voter}) => h('b',{class:picked && voter === picked.at ? 'mine' : null,style:'width:'+(size*100).toFixed(3)+'%'},size > .045 || text.length === 1 && size > .02 ? h('span',{},text) : null)),half ? h('i',{class:'half'}) : null),
  note);

function drawScoring(data, report, ballots, finalists) {
  const bars = scoringBars(report,ballots), {names} = data;
  const rows = finalists ? bars : [...bars].sort((a,b) => names.indexOf(a.name)-names.indexOf(b.name));
  return h('div',{class:'card'},h('h2',{},h('i',{},'1'),'Scoring round'),
    h('p',{class:'tip'},'Each flavor can earn up to '+5*ballots.length+' stars from '+ballots.length+' ballots.'),
    rows.flatMap((item,i) => [
      finalists && item.out && !rows[i-1]?.out ? h('hr',{class:'cut'}) : null,
      bar({...item,color:choiceColor(names,item.name),
        note:item.sum ? h('div',{class:'note'},item.sum) : h('div',{class:'note counts'},item.counts.map(text => h('span',{},text)))})]),
    finalists ? (report.tiebreaks?.scoring ?? []).map(line => h('p',{class:'note'},line)) : null,
    finalists ? h('p',{class:'result'},report.finalists.join(' and ')+' advance.') : null);
}

function drawRunoff(data, report, ballots, voters) {
  const rows = runoffRows(report,ballots,voters), equal = report.preferences[2], cast = ballots.length, some = cast-equal;
  const [x,y] = report.preferences;
  return h('div',{class:'card'},h('h2',{},h('i',{},'2'),'Automatic runoff'),
    h('p',{class:'result'},'★ '+(report.decidedBy ? winnerLabel(report) : report.winner+' wins '+Math.max(x,y)+'–'+Math.min(x,y))),
    rows.map(row => row.equal
      ? h('div',{class:'bar flavor-equal'},h('div',{class:'label'},h('span',{},'Equal Support'),h('span',{},row.votes+(row.votes === 1 ? ' ballot' : ' ballots'))),
        row.who ? h('div',{class:'note'},row.who.join(', ')) : null)
      : bar({name:(row.name === report.winner ? '★ ' : '')+row.name,caption:row.votes+(row.votes === 1 ? ' vote' : ' votes')+(some ? ' · '+row.ofPreference.replace('.0%','%') : ''),
        parts:row.votes ? [{text:'',size:row.size}] : [],half:some > 0,color:choiceColor(data.names,row.name),
        note:h('div',{class:'note'},row.who ? row.who.join(', ') || 'No votes' : row.ofAll+' of all ballots')})),
    h('p',{class:'tip'},some ? 'Dashed line · half of the '+some+(some === 1 ? ' ballot' : ' ballots')+' with a preference' : 'No ballot prefers one finalist.'),
    equal ? h('p',{class:'tip'},cast+' ballots − '+equal+' with Equal Support = '+some+' with a preference') : null,
    (report.tiebreaks?.runoff ?? []).map(line => h('p',{class:'note'},line)));
}

function drawCountLevel(data) {
  const state = table(), {ballots,voters} = state;
  const step = data.steps[place.step], report = count(data.names,ballots,data.lotOrder);
  const at = ['ballots','totals','finalists','runoff','why'].indexOf(step);
  const wait = text => h('div',{class:'wait'},text);
  const last = place.step === data.steps.length-1;
  const link = last && matchesStartingBallots(data,ballots) && closedResults(data.betterVotingId);
  say(at === 1 ? scoringBars(report,ballots).map(({name,caption}) => name+' '+caption).join(', ')+'.'
    : at === 2 ? report.finalists.join(' and ')+' advance.'
    : at >= 3 ? (report.decidedBy ? winnerLabel(report) : report.winner+' wins the runoff')+'.' : data.ask);
  const runoffLevel = data.steps.includes('runoff');
  return h('div',{},heading(data),
    h('div',{class:'cols '+(runoffLevel ? 'count' : 'two')},
      h('div',{class:'stack'+(picked ? ' open' : '')},drawBallots(data,state,at >= 3 && report),picked ? drawPicked(data,state,at >= 3 && report) : null,
        last && !picked ? h('p',{class:'tip'},'Compare · ',h('a',{href:'play.html?scenario='+data.example+'&report=steps',...out},'STAR Voting Lab ↗'),
          link ? [' · ',h('a',{href:link,...out},'BetterVoting results ↗')] : null) : null),
      at >= 1 ? drawScoring(data,report,ballots,at >= 2) : wait('Guess first. Then press Space to add up the stars.'),
      runoffLevel ? h('div',{class:'stack'},at >= 3 ? drawRunoff(data,report,ballots,voters) : wait('Guess first. Then press Space for the runoff.'),
        at >= 4 ? h('div',{class:'note-box'},h('strong',{},'Did the flavor with the most stars win?'),why(report)) : null) : null));
}

function say(text) { if (text !== said) el('say').textContent = said = text; }

function drawStrip() {
  el('strip').replaceChildren(...levels.map((item,i) => h('a',{
    ...(item.parts ? {href:'?level='+(i+1),onclick:goTo({level:i+1,part:0,step:0})} : {href:item.href,...out}),
    title:item.title+(item.where ? ' (opens '+item.where+')' : ''),'aria-label':'Level '+(i+1)+', '+item.title+(item.where ? ', opens in a new tab' : ''),
    'aria-current':place?.level === i+1 ? 'page' : null},String(i+1))));
}

function draw({still = false} = {}) {
  const data = place && partData(place), focus = document.activeElement;
  el('stage').classList.toggle('still',still);
  if (place?.level !== 1) ballot = null;
  if (data) document.title = 'Level '+place.level+' · '+data.title+' · STAR Voting';
  el('stage').replaceChildren(!place ? drawList() : place.level === 1 ? drawBallotLevel(data) : drawCountLevel(data));
  drawStrip();
  drawKeys();
  // The same ballot goes back on the page after a new count. Keep its place for the keyboard.
  if (picked?.paper.node.contains(focus)) focus.focus({preventScroll:true});
}

function go(where, {push = true} = {}) {
  const moved = where?.level !== place?.level || where?.part !== place?.part;
  place = where;
  if (moved) picked = null;
  if (moved && push) history.pushState(null,'',placeLink(place));
  draw();
  if (moved) scrollTo(0,0);
}

// Everything the keys and the buttons can do. Each level shows only what it can use.
const counting = () => place?.level > 1;
const commands = [
  {f:'F1',letter:'H',label:'How to play',run:() => el('help').open ? el('help').close() : el('help').showModal()},
  {f:'F2',letter:'S',label:'Voting style',help:'Fill in the next voting style (level 1)',when:() => place?.level === 1 && place.step === 1,run:() => ballot.nextStyle()},
  {f:'F3',letter:'B',label:'My ballot',help:'Add your own ballot',when:counting,run:() => openPaper()},
  {f:'F4',letter:'R',label:'Random ballot',help:'Add a random ballot. With Shift, add 10.',when:counting,run:event => addRandom(event?.shiftKey ? 10 : 1)},
  {f:'F6',letter:'Space',key:' ',label:'Next step',main:true,run:() => go(nextPlace(place))},
  {f:'F7',letter:'←',key:'ArrowLeft',label:'Back',when:() => place,run:() => go(previousPlace(place))},
  {f:'F8',letter:'L',label:'Levels',when:() => place,run:() => go(null)},
  {f:'F9',letter:'U',label:'Undo',when:counting,off:() => !table().past.length,run:undo},
  {f:'F10',letter:'N',label:'Start over',when:() => place,run:startOver},
  {letter:'F',label:'Full screen',when:() => document.fullscreenEnabled,
    run:() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()}
];
const allowed = command => !command.when || command.when();

function drawKeys() {
  el('keys').replaceChildren(...commands.filter(allowed).map(command => h('button',{class:command.main ? 'main' : '',disabled:command.off?.(),onclick:event => {
    // After a mouse click, let Space mean Next step again.
    if (event.detail) event.currentTarget.blur();
    command.run(event);
  }},h('kbd',{},command.letter),!place && command.main ? 'Start' : command.label)));
}
el('help-keys').replaceChildren(...commands.map(({f,letter,label,help}) => h('tr',{},h('td',{},h('kbd',{},letter),f ? [' or ',h('kbd',{},f)] : null),h('td',{},help ?? label))),
  h('tr',{},h('td',{},h('kbd',{},'0'),' to ',h('kbd',{},'5')),h('td',{},'Score the marked row on a ballot')),
  h('tr',{},h('td',{},h('kbd',{},'↑'),h('kbd',{},'↓')),h('td',{},'Move down a ballot, or from voter to voter')));

function remember() {
  const state = table();
  state.past.push({ballots:state.ballots.map(row => [...row]),voters:[...state.voters]});
  return state;
}
function undo() {
  const state = table();
  Object.assign(state,state.past.pop());
  // Show the restored scores, or close the ballot if its voter is gone.
  if (picked) picked = state.ballots[picked.at] ? {at:picked.at} : null;
  draw({still:true});
}
function startOver() {
  if (place.level === 1) { ballot = null; tried = new Set(); styleAt = -1; }
  else tables.delete(place.level+'-'+place.part);
  place = {...place,step:0};
  picked = null;
  draw();
}
function addRandom(times) {
  const data = partData(place);
  if (table().ballots.length >= maxBallots) return say('That is the limit of '+maxBallots+' ballots.');
  const state = remember();
  for (let i = 0; i < times && state.ballots.length < maxBallots; i++) {
    const isClear = scores => {
      const {winner,scoring_tiebreak,runoff_tiebreak} = count(data.names,[...state.ballots,scores],data.lotOrder);
      return winner && !scoring_tiebreak && !runoff_tiebreak;
    };
    state.voters.push(voterName(state.ballots.length));
    state.ballots.push(randomClearBallot(data.names,state.ballots.length,isClear));
  }
  draw();
}

// An empty ballot for your own vote.
let paper = null;
function openPaper() {
  const data = partData(place), state = table();
  if (state.ballots.length >= maxBallots) return say('That is the limit of '+maxBallots+' ballots.');
  paper = makeBallot('Which ice cream should we share?',data.names,data.names.map(() => null));
  el('paper-ballot').replaceChildren(paper.node);
  el('paper').showModal();
  el('paper-save').focus();
}
el('paper-cancel').onclick = () => el('paper').close();
el('paper-save').onclick = () => {
  const scores = paper.scores.map(score => score ?? 0), state = remember();
  const mine = state.voters.filter(name => /^You\b/.test(name)).length;
  state.voters.push(mine ? 'You '+(mine+1) : 'You');
  state.ballots.push(scores);
  el('paper').close();
  draw();
};

const typing = node => node instanceof HTMLElement && (node.matches('input:not([type=radio]),textarea,select') || node.isContentEditable);
let swallow = false;
addEventListener('keydown',event => {
  if (event.ctrlKey || event.metaKey || event.altKey || typing(event.target)) return;
  const done = () => event.preventDefault();
  if (el('paper').open) { if (paper.key(event)) done(); return; }
  if (el('help').open) { if (event.key === 'F1' || event.key.toLowerCase() === 'h') { done(); el('help').close(); } return; }
  if (event.key === 'PageDown' || event.key === 'ArrowRight' && !event.target.matches?.('input')) { done(); return go(nextPlace(place)); }
  if (event.key === 'PageUp') { done(); return go(previousPlace(place)); }
  if (ballot && event.key !== ' ' && ballot.key(event)) return done();
  if (counting()) {
    if (picked && event.target.matches?.('input') && picked.paper.key(event)) return done();
    // Up and down walk through the voters. Escape closes the ballot.
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const {length} = table().ballots, down = event.key === 'ArrowDown';
      done();
      return pick(picked ? (picked.at+(down ? 1 : length-1))%length : down ? 0 : length-1);
    }
    if (event.key === 'Escape' && picked) { done(); return pick(null); }
  }
  // Space works the button or link in focus. On a scored row it means Next step.
  if (event.key === ' ') {
    if (event.target.matches?.('button,a,summary') || event.target.matches?.('input') && !event.target.checked) return;
    swallow = true;
  }
  if (event.key === 'ArrowLeft' && event.target.matches?.('input')) return;
  const command = commands.find(({f,letter,key}) => (f && event.key === f) || (key ? event.key === key : event.key.toUpperCase() === letter));
  if (!command) return;
  done();
  if (allowed(command) && !command.off?.() && (!event.repeat || command.letter === 'R')) command.run(event);
});
addEventListener('keyup',event => { if (event.key === ' ' && swallow) { swallow = false; event.preventDefault(); } });
addEventListener('popstate',() => go(readPlace(location.search),{push:false}));
el('home').onclick = goTo(null);

try {
  const response = await fetch(new URL('./counter.wasm?v=3',import.meta.url));
  if (!response.ok) throw new Error('counter '+response.status);
  tally = await counter(await response.arrayBuffer());
  go(readPlace(location.search),{push:false});
} catch (error) {
  console.error(error);
  el('stage').replaceChildren(h('p',{class:'ask'},'The vote counter did not load. Reload the page, or ',h('a',{href:'play.html'},'open the STAR Voting Lab'),'.'));
}
