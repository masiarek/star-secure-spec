import {counter} from './engine.mjs';
import {closedResults, matchesStartingBallots, randomClearBallot} from './scenarios.mjs?v=34';
import {winnerLabel} from './tabulation.mjs?v=27';
import {practiceCount} from './tiebreaks.mjs?v=5';
import {choiceColor} from './charts.mjs?v=14';
import {star} from './bv-parts.mjs?v=7';
import {ballotRules, ballotTitle, ballotWords, boxWords, castBallots, copyTable, duplicateBallot, groupAction, guide, guidedStep, guideLink, levels, markedRow, practiceCopy, tableKey, moreOn, nextBlankRow, nextPlace, nextVoter, pairLesson, pairQuestions, runoffBallots, partData, pasteRows, placeLink, practiceRows, previousPlace, readPaste, readPlace, pollLinks, realBallots, rowCheck, rowText, rowWords,
  runoffRows, runoffVote, runoffWords, sampleRow, scoreWords, scoringBars, smallCount, styles, stylesPage, tieChecks, tries, voterName, why} from './levels.mjs?v=46';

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
    fill(next, at = 0) { scores = [...next]; show(); point(at); },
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
let tally, place = null, ballot = null, tried = new Set();
let said = '';
// Edits stay with their election while the page is open.
const tables = new Map();
function table(where = place) {
  const {rows} = partData(where), key = tableKey(where);
  if (!tables.has(key)) tables.set(key,{ballots:rows.map(row => [...row]),voters:rows.map((_,i) => voterName(i)),past:[],at:{row:0,col:0},note:null});
  return tables.get(key);
}
function count(names, ballots, lotOrder) {
  const raw = tally({
    setup:{election:'demo',candidates:names,tie_policy:{rule:'STAR',lot_order:lotOrder}},
    attempts:ballots.map((scores,i) => ({id:'B'+i,state:'CAST',scores}))
  });
  return practiceCount(raw,ballots);
}

const learnMore = level => h('a',{class:'learn',href:guideLink(level),'aria-label':'Learn more about level '+level,...out},'Learn more ↗');
function heading(data) {
  return h('div',{class:'top'},h('p',{class:'level'},'Level '+place.level+' · '+data.title,learnMore(place.level),
    data.guided ? h('a',{class:'learn',href:placeLink(pairLesson),onclick:goTo(pairLesson)},'One ballot, two runoffs →') : null),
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
    h('p',{class:'ask'},'Nine short levels. Pick one, or press Space to start.'),
    h('p',{class:'tip'},'Learning on your own, or teaching a group? ',h('a',{href:guide,...out},'Read the guide ↗'),
      ' · Know the steps already? ',h('a',{href:'play.html?scenario=one',...out},'Open the STAR Voting Lab ↗')),
    h('div',{class:'levels'},levels.map((item,i) => h('div',{},learnMore(i+1),h('a',item.parts
      ? {href:'?level='+(i+1),onclick:goTo({level:i+1,part:0,step:0})} : {href:item.href,...out},
      h('p',{class:'number'},'Level '+(i+1)),h('h2',{},item.title),h('p',{},item.idea),h('em',{},'“'+item.ask+'”'),
      item.where ? h('small',{},'Opens '+(item.where === 'BetterVoting' ? 'live results on BetterVoting' : 'the '+item.where)+' ↗') : null)))));
}

const verdict = ({good}) => good ? 'Recommended' : 'Allowed, but not recommended';
// Levels 1 and 2 share one ballot, so the scores from level 1 are the ones that turn into a row.
let own = null, practice = {at:0,scores:null}, gap = [2,2,null];
// The names, then the scores in the same order. A name and its score share a color.
const asText = (names,scores) => h('pre',{},...[names,rowText(scores).split(',')].flatMap((line,l) => [l ? '\n' : '',
  ...line.flatMap((text,i) => [i ? ',' : '',h('b',{class:choiceColor(names,names[i])},text)])]));
const stepName = () => place && levels[place.level-1].parts[place.part].steps[place.step];

// The row in boxes, then as text. A box waits for its score until the score has moved in.
function drawRow(names, scores, {guess = false} = {}) {
  const blank = names.filter((_,i) => scores[i] === null);
  return h('div',{class:'card as-row'},h('h2',{},'The same ballot as a row'),
    h('div',{class:'boxes'},names.map((name,i) => h('div',{class:choiceColor(names,name)},
      h('small',{},name),h('b',{class:'box'+(guess ? ' guess' : '')},guess ? '?' : String(scores[i] ?? 0))))),
    guess ? h('div',{class:'wait'},'Guess first. Then press Space to move the scores.') : [
      h('div',{class:'as-text'},asText(names,scores),
        h('div',{},h('p',{},rowWords(names,scores)),h('p',{class:'tip'},'These are stars, not places. 5 is best.'),
          blank.length ? h('p',{class:'tip'},blank.join(' and ')+(blank.length === 1 ? ' is' : ' are')+' blank on the ballot, so the row says 0.') : null))]);
}

// Blank and 0 side by side. The one on the ballot now is marked, and a click on the other one puts it there.
function drawBlank(names, scores, put) {
  const name = names.at(-1), now = scores.at(-1);
  return h('div',{class:'card'},h('h2',{},'Blank or 0 for '+name+'?'),
    h('div',{class:'either'},[[null,name+' blank','“I don’t know '+name+'.”'],[0,name+' 0','“'+name+' is my last choice.”']].map(([score,title,means]) =>
      h('button',{'aria-pressed':String(now === score),onclick:event => { put(score); if (!event.detail) document.querySelector('.either [aria-pressed=true]').focus(); }},h('strong',{},title),h('b',{},'0 stars'),h('span',{},means)))),
    h('p',{class:'result'},'Same count.'),
    h('p',{class:'tip'},'The ballot doesn’t say why. ',
      h('a',{href:'https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/properties_and_limits/abstention_vs_zero_vs_nota.html',...out},'More about blanks ↗')));
}
// Send a score from the ballot to its box. The box fills when the score lands.
function fly(rows) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  // The text would give the answer away, so it waits for the last score.
  const text = rows.length > 1 ? document.querySelector('.as-row .as-text') : null;
  text?.classList.add('waiting');
  rows.forEach((i,turn) => {
    const line = ballot.node.querySelectorAll('.choice')[i], box = document.querySelectorAll('.as-row .box')[i];
    const from = (line.querySelector('input:checked') ?? line.querySelector('input')).nextElementSibling.getBoundingClientRect(), to = box.getBoundingClientRect();
    const score = h('b',{class:'flying','aria-hidden':'true',style:'left:'+to.left+'px;top:'+to.top+'px;width:'+to.width+'px;height:'+to.height+'px'},box.textContent);
    box.classList.add('coming');
    el('stage').append(score);
    const x = from.left+from.width/2-to.left-to.width/2, y = from.top+from.height/2-to.top-to.height/2;
    score.animate([{transform:'translate('+x+'px,'+y+'px) scale(.6)',opacity:1},{transform:'none',opacity:1}],
      {duration:rows.length > 1 ? 800 : 450,delay:turn*900,easing:'ease-in-out',fill:'backwards'}).onfinish = () => { score.remove(); box.classList.remove('coming'); if (turn === rows.length-1) text?.classList.remove('waiting'); };
    // A score waiting for its turn stays out of sight.
    if (turn) score.animate([{visibility:'hidden'},{visibility:'hidden'}],{duration:turn*900});
  });
}

function drawBallotLevel(data) {
  const shown = stepName(), rules = shown === 'rules', first = rules || shown === 'ballot', back = shown === 'back', blank = shown === 'blank';
  const at = place.step-data.steps.indexOf('style'), style = shown === 'style' ? styles[at] : null, big = !!style?.names, names = style?.names ?? data.names;
  const says = h('div',{class:'card says'}), list = h('ul',{class:'tries'}), row = h('div',{class:'stack'});
  const target = practiceRows[practice.at], hint = h('p',{class:'result hint'});
  const describe = () => {
    const scores = ballot.scores, words = ballotWords(names,scores);
    says.replaceChildren(h('h2',{},'What this ballot says'),big ? '' :
      h('dl',{},names.flatMap((name,i) => [h('dt',{class:choiceColor(names,name)},name),h('dd',{},scoreWords(scores[i]))])),
      h('div',{},(big ? words.slice(0,1) : words).map(text => h('p',{},text)),style ? h('p',{class:'tip'},'As a row: ',h('code',{},rowText(scores))) : null),
      shown === 'ballot' && scores.some(score => score !== null) ? h('p',{class:'tip more-on'},'More on ',moreOn.flatMap(({text,level,part = 0,step},i) => {
        const where = {level,part,step:step ? levels[level-1].parts[part].steps.indexOf(step) : 0};
        return [i ? ' · ' : '',h('a',{href:placeLink(where),onclick:goTo(where)},text)];
      })) : '');
    list.replaceChildren(...tries.map(({id,text}) => h('li',{class:tried.has(id) ? 'done' : ''},text,tried.has(id) ? h('span',{class:'unseen'},' Done') : null)));
    if (back) {
      const {text,bad,done} = rowCheck(names,target,scores);
      hint.textContent = text;
      hint.classList.toggle('bad',!!bad);
      hint.classList.toggle('done',!!done);
      return [text];
    }
    if (!first && !style) row.replaceChildren(blank ? drawBlank(names,scores,put) : drawRow(names,scores,{guess:shown === 'row'}));
    if (blank) return [names.at(-1)+(scores.at(-1) === null ? ' is blank.' : ' has '+scores.at(-1)+'.')];
    return first || style ? words : shown === 'moved' ? [rowText(scores)+'. '+rowWords(names,scores)] : [];
  };
  const about = h('div',{class:'about'},style ? [h('p',{class:'result'},'“'+style.says+'”'),
    h('p',{class:'verdict'+(style.good ? ' good' : '')},h('strong',{},verdict(style)+'. '),style.why)] : []);
  const none = names.map(() => null), scored = own?.some(score => score !== null);
  const start = back ? practice.scores ?? none : style ? style.scores : blank ? gap : first ? own ?? none : scored ? own : sampleRow;
  const put = score => {
    gap = [...gap.slice(0,-1),score];
    ballot.fill(gap,names.length-1);
    say(describe().join(' '));
  };
  ballot = makeBallot('Which ice cream should we share?',names,start,(before,after) => {
    if (back) practice.scores = after; else if (blank) gap = after; else if (!style) own = after;
    if (first) for (const item of tries) if (item.done({before,after})) tried.add(item.id);
    // A style with other scores isn't that style any more.
    if (style) about.replaceChildren(h('p',{class:'result'},'Now it’s your own ballot.'));
    say(describe().join(' '));
    if (shown === 'moved') fly(after.flatMap((score,i) => score === before[i] ? [] : [i]));
  },!first && !big);
  // This page is about the last flavor, so its row is marked and 0 on the keyboard fills it in.
  if (blank) ballot.fill(gap,names.length-1);
  const words = describe();
  if (style) say(style.name+'. '+style.says+' '+verdict(style)+'. '+style.why);
  if (shown === 'moved' || back) say(words.join(' '));
  if (rules) {
    ballot.node.classList.add('full');
    ballot.node.querySelector('.question').after(h('ul',{class:'marks'},ballotRules.mark.map(text => h('li',{},text))));
    ballot.node.append(h('div',{class:'counts-as'},ballotRules.count.map(text => h('p',{},text))));
    return h('div',{},heading(data),ballot.node);
  }
  if (first) return h('div',{},heading(data),
    h('div',{class:'cols first'},h('div',{class:'stack'},ballot.node,says),h('div',{class:'stack'},h('div',{class:'card'},h('h2',{},'Try these'),list),
      h('section',{class:'card open','aria-labelledby':'real-title'},h('div',{class:'title'},h('h2',{id:'real-title'},'Vote in a real poll'),
          h('button',{id:'copy',onclick:copyPolls,title:'Copy all four links for a meeting chat (C key)'},'Copy links')),
        h('p',{id:'polls',class:'tip'},'Open on BetterVoting. Votes there are saved and count in public results.'),
        h('div',{class:'real'},realBallots.map(({title,note,href}) => h('a',{href,...out},h('strong',{},title+' ↗'),h('span',{},note),h('span',{},href.replace('https://','')))))))));
  if (back) return h('div',{},heading({...data,idea:'Now turn a row into a ballot.',ask:'Mark '+rowText(target)+' on this ballot.'}),
    h('div',{class:'cols first'},ballot.node,h('div',{class:'stack'},h('div',{class:'card as-row'},h('h2',{},'The row'),
      h('div',{class:'as-text'},asText(names,target)),hint,h('button',{onclick:anotherRow},'Try another row')))));
  if (style) {
    // A click opens that style's step, so Space goes on from there.
    const button = i => h('button',{'aria-pressed':String(i === at),onclick:event => {
      go({...place,step:place.step-at+i});
      if (!event.detail) document.querySelector('.styles [aria-pressed=true]').focus();
    }},styles[i].name);
    const group = (title,here) => h('div',{},h('h3',{},title),h('div',{class:'styles'},styles.flatMap((other,i) => here(other) ? [button(i)] : [])));
    return h('div',{},heading({...data,idea:'Vote the way you like.',ask:'All these styles are allowed. Not all are recommended.'}),
      h('div',{class:'cols first gallery'+(big ? ' big' : '')},h('div',{class:'stack'},ballot.node,big ? null : says),h('div',{class:'stack'},
        h('div',{class:'card'},h('h2',{},'Voting styles · '+(at+1)+' of '+styles.length),
          group('Recommended',({good,names}) => good && !names),group('Allowed, but not recommended',({good}) => !good),group('With more flavors',({names}) => names),
          about,h('p',{class:'tip'},big ? ['Eight flavors allow 1,679,616 different ballots. ',h('a',{href:style.poll,...out},'Vote in this poll ↗')]
            : [h('a',{href:stylesPage+style.page+'.html',...out},'About this style ↗'),' · ',h('a',{href:stylesPage,...out},'All 13 styles ↗')])),big ? says : null)));
  }
  return h('div',{},heading(shown === 'moved' ? {...data,ask:'Read down the ballot. Write across the row.'}
    : blank ? {...data,idea:'A blank and a 0 count the same.',ask:'Why would someone leave a blank?'}
    : data),h('div',{class:'cols first'},ballot.node,row));
}
function anotherRow() {
  practice = {at:(practice.at+1)%practiceRows.length,scores:null};
  draw({still:true});
}

// added is how many ballots are in so far. The columns of the flavors that are out can turn gray.
function drawBallots(data, {ballots,voters}, report, {added = ballots.length, out = []} = {}) {
  const {names} = data, gray = i => out.includes(names[i]) ? 'aside' : '';
  return h('div',{class:'card'},h('h2',{},(added < ballots.length ? added+' of ' : '')+ballots.length+(ballots.length === 1 ? ' ballot' : ' ballots')),
    h('div',{class:'scroll'},h('table',{class:report ? 'votes' : ''},
      h('thead',{},h('tr',{},h('th',{scope:'col'},'Voter'),names.map((name,i) => h('th',{scope:'col',class:gray(i) || choiceColor(names,name)},name)),report ? h('th',{scope:'col'},'Runoff vote') : null)),
      h('tbody',{},ballots.map((row,i) => {
        if (i >= added) return h('tr',{class:'waiting'},h('td',{},voters[i]),names.map(() => h('td')));
        const vote = report && runoffVote(report,row), here = picked?.at === i;
        return h('tr',{class:here ? 'here' : '',onclick:event => { if (event.detail) document.activeElement.blur(); pick(here ? null : i); }},
          h('td',{},h('button',{class:'who','aria-expanded':String(here),'aria-label':ballotTitle(voters[i])},voters[i])),row.map((score,c) => h('td',{class:gray(c)},String(score))),
          vote ? h('td',{class:vote === 'Equal Support' ? 'flavor-equal' : choiceColor(names,vote)},vote) : null);
      })))),
    picked ? null : h('p',{class:'tip'},'Click a row to see that person’s ballot.'));
}

// One person's ballot. Each of its rows is a column in the table, and a new score counts at once.
function drawPicked(data, {ballots,voters}, report, {out = [], tip} = {}) {
  const {at} = picked;
  const {rows,who} = data.grid ? gridRows({ballots,voters}) : {rows:ballots,who:voters};
  picked.paper ??= makeBallot(ballotTitle(who[at]),data.names,rows[at],data.grid ? voteOnPaper : (before,after) => {
    remember().ballots[at] = after.map(score => score ?? 0);
    draw({still:true});
  },true);
  if (data.grid) picked.paper.fill(rows[at],table().at.col);
  picked.paper.node.querySelectorAll('.choice').forEach((line,i) => line.classList.toggle('aside',out.includes(data.names[i])));
  return h('div',{class:'picked'},picked.paper.node,
    tip === '' ? null : h('p',{class:'tip'},rows[at].every(score => score === null) ? 'No scores yet, so this ballot isn’t counted.' : report ? runoffWords(report,rows[at].map(score => score ?? 0)) : 'Each row on this ballot is a column in the table. Click a score to change it.'));
}
function pick(at) {
  const row = at ?? picked?.at, inTable = document.activeElement.closest?.('tbody');
  picked = at === null ? null : {at};
  draw({still:true});
  if (onGrid()) return focusCell();
  // Keep the keyboard on the same name after the table is drawn again.
  if (inTable) document.querySelectorAll('tbody .who')[row]?.focus();
  if (picked) document.querySelector('tr.here').scrollIntoView({block:'nearest'});
}

// Level 6 · A grid to type in. It always ends with an empty row for the next voter.
const onGrid = () => !!(place && levels[place.level-1].grid);
const voting = () => onGrid() && !place.step;
const gridRows = ({ballots,voters}) => ballots.length < maxBallots
  ? {rows:[...ballots,partData(place).names.map(() => null)],who:[...voters,nextVoter(voters)]} : {rows:ballots,who:voters};
const gridNote = '5 is best and 0 is worst. A blank counts as 0. A row with no scores isn’t counted.';

function drawGrid(data, state, cast, report) {
  const {names} = data, {rows,who} = gridRows(state), {length} = cast.ballots;
  return h('div',{class:'card grid'},
    h('div',{class:'title'},h('h2',{},length ? length+(length === 1 ? ' ballot' : ' ballots') : 'No ballots yet'),
      h('button',{id:'copy',disabled:!length,onclick:copyScores},'Copy scores')),
    h('p',{id:'note',class:'tip'}),
    h('div',{class:'scroll'},h('table',{class:report ? 'votes' : ''},
      h('thead',{},h('tr',{},h('th',{scope:'col'},'Voter'),
        names.map(name => h('th',{scope:'col'},h('span',{class:choiceColor(names,name)},name),h('small',{},'0–5 ★'))),
        report ? h('th',{scope:'col'},'Runoff vote') : null,h('th',{},h('span',{class:'unseen'},'Remove')))),
      h('tbody',{},rows.map((row,r) => {
        const waiting = !cast.at.includes(r), vote = report && !waiting && runoffVote(report,row.map(score => score ?? 0));
        return h('tr',{class:waiting ? 'waiting' : ''},
          // Tab stops only on scores. B opens the ballot, and clearing a row takes it out of the count.
          h('td',{},h('button',{class:'who',tabindex:-1,'aria-label':ballotTitle(who[r]),onclick:() => {
            if (voting()) return focusCell(r,0);
            state.at = {row:r,col:0};
            pick(picked?.at === r ? null : r);
          }},who[r])),
          names.map((name,c) => h('td',{},h('input',{class:'cell',type:'text',inputmode:'numeric',autocomplete:'off',value:row[c] ?? '',
            'aria-label':who[r]+', '+name,onfocus:event => { event.target.select(); moveTo(r,c); },oninput:event => {
              // Keys are handled below. This is for dictation and other ways to fill a box.
              const typed = event.target.value.trim().slice(-1);
              moveTo(r,c);
              if (typed && !/[0-5]/.test(typed)) { event.target.value = row[c] ?? ''; tell('Scores go from 0 to 5.'); } else enter(typed ? Number(typed) : null);
            }}))),
          report ? h('td',{class:!vote ? '' : vote === 'Equal Support' ? 'flavor-equal' : choiceColor(names,vote)},vote || '') : null,
          h('td',{},r < state.ballots.length ? h('button',{class:'remove',tabindex:-1,'aria-label':'Remove '+who[r],title:'Remove '+who[r],onclick:() => removeRow(r)},'×') : null));
      })))));
}

// Show the cell, the row and the message without drawing the grid again.
function markGrid() {
  const {at,note} = table(), {names} = partData(place), message = el('note');
  document.querySelectorAll('.grid tbody tr').forEach((row,r) => {
    row.classList.toggle('here',voting() ? r === at.row : picked?.at === r);
    row.querySelectorAll('.cell').forEach((cell,c) => cell.classList.toggle('now',r === at.row && c === at.col));
  });
  message.textContent = note?.text ?? gridNote;
  message.classList.toggle('bad',!!note?.bad);
  document.querySelector('.seat')?.replaceWith(drawSeat(names));
}
function tell(text, bad = true) {
  table().note = {text,bad};
  el('note').textContent = text;
  el('note').classList.toggle('bad',bad);
  say(text);
}
function moveTo(row, col) {
  const state = table(), moved = row !== state.at.row;
  state.at = {row,col};
  if (moved && picked && !voting()) return pick(row);
  markGrid();
}
function focusCell(row = table().at.row, col = table().at.col) {
  const line = document.querySelectorAll('.grid tbody tr')[row], cell = line?.querySelectorAll('.cell')[col];
  cell?.focus({preventScroll:true});
  line?.scrollIntoView({block:'nearest'});
}

// The voter being scored, as a real ballot. Typing in the grid fills it in, and clicking it fills the grid.
function drawSeat(names) {
  const state = table(), {row,col} = state.at, {rows,who} = gridRows(state);
  if (picked?.at !== row) picked = {at:row};
  picked.paper ??= makeBallot(ballotTitle(who[row]),names,rows[row],voteOnPaper,true);
  picked.paper.fill(rows[row],col);
  return h('div',{class:'seat'},picked.paper.node,h('div',{class:'row'},
    h('p',{class:'tip'},'Type 0 to 5, click a score or paste rows from Google Sheets or Excel. ',
      h('br'),h('strong',{},'When everyone has voted, press Space to count.')),
    h('button',{onmousedown:event => event.preventDefault(),disabled:row >= state.ballots.length,onclick:nextRow},h('kbd',{},'Enter'),'Next voter')));
}
function voteOnPaper(before, after) {
  const col = after.findIndex((score,i) => score !== before[i]), state = table();
  if (col < 0) return;
  state.at = {row:picked.at,col};
  setScore(after[col]);
  draw({still:true});
}

// Change one score. The empty last row turns into a voter with its first score, and back again.
function setScore(score) {
  const {row,col} = table().at, now = table().ballots[row]?.[col] ?? null;
  table().note = null;
  if (score === now) return;
  const state = remember();
  if (row === state.ballots.length) {
    state.ballots.push(partData(place).names.map(() => null));
    state.voters.push(nextVoter(state.voters));
  }
  state.ballots[row][col] = score;
  if (row === state.ballots.length-1 && state.ballots[row].every(value => value === null)) { state.ballots.pop(); state.voters.pop(); }
}
let typed = false;
function enter(score) {
  setScore(score);
  if (score !== null) step(1);
  draw({still:true});
  focusCell();
  typed = score !== null;
}
function step(by) {
  const state = table(), wide = partData(place).names.length, last = gridRows(state).rows.length*wide-1;
  const next = Math.min(Math.max(state.at.row*wide+state.at.col+by,0),last);
  state.at = {row:Math.floor(next/wide),col:next%wide};
}
function nextRow() {
  const state = table();
  if (state.at.row < gridRows(state).rows.length-1) state.at = {row:state.at.row+1,col:0};
  focusCell();
}
// While people vote, the cursor's row is the open one. Later it counts only if a box is in use.
const rowInUse = () => voting() || document.activeElement.matches?.('.cell') ? table().at.row : null;
function nextBlank() {
  const row = nextBlankRow(gridRows(table()).rows,rowInUse() ?? undefined);
  if (row !== null) focusCell(row,0);
}
function duplicate() {
  const copy = duplicateBallot(table(),rowInUse());
  if (!copy) return tell('There is no previous ballot to duplicate.');
  const {ballots,voters,to,here} = copy;
  if (to >= maxBallots) return tell('The limit is '+maxBallots+' ballots.');
  const state = Object.assign(remember(),{ballots,voters,note:null});
  // Like a typed ballot, the copy leaves the cursor in the next row, ready for another one.
  if (here) state.at = {row:Math.min(to+1,gridRows(state).rows.length-1),col:0};
  draw({still:true});
  if (here) focusCell();
  else document.querySelectorAll('.grid tbody tr')[to].scrollIntoView({block:'nearest'});
}
function removeRow(row) {
  const state = remember(), [name] = state.voters.splice(row,1);
  state.ballots.splice(row,1);
  if (state.at.row > row) state.at.row--;
  picked = null;
  draw({still:true});
  focusCell();
  tell(name+' is removed. Undo brings the ballot back.',false);
}
function pasteScores(text) {
  const state = table(), {names} = partData(place), {row,col} = state.at, pasted = readPaste(text,names,col);
  if (pasted.error) return tell(pasted.error);
  const {length} = pasted.rows;
  if (row+length > maxBallots) return tell('That would be '+(row+length)+' ballots. The limit is '+maxBallots+'. Nothing was pasted.');
  Object.assign(remember(),pasteRows(state,pasted,row,names));
  // A block of rows leaves the cursor on the next empty row, ready for more.
  if (length > 1 || pasted.rows[0].scores.length > 1) state.at = {row:Math.min(row+length,gridRows(state).rows.length-1),col:0};
  picked = null;
  draw({still:true});
  focusCell();
  tell('Pasted '+length+(length === 1 ? ' row' : ' rows')+'. Undo takes '+(length === 1 ? 'it' : 'them')+' back.',false);
}
// Nobody can click a link on a shared screen, so the presenter pastes them into the chat.
async function copyPolls() {
  let text = 'Copied. Paste the links into the meeting chat.';
  try { await navigator.clipboard.writeText(pollLinks); }
  catch { text = 'This browser did not allow copying.'; }
  el('polls').textContent = text;
  say(text);
}
async function copyScores() {
  const state = table(), {at} = castBallots(state), {length} = at;
  try {
    await navigator.clipboard.writeText(copyTable(partData(place).names,{ballots:at.map(i => state.ballots[i]),voters:at.map(i => state.voters[i])}));
    tell('Copied '+length+(length === 1 ? ' ballot' : ' ballots')+'. Paste into Google Sheets or Excel.',false);
  } catch { tell('This browser did not allow copying.'); }
}

// Digits score the cell and move on. True means the grid used the key.
function gridKey(event) {
  const {key} = event, {at,ballots} = table(), inCell = event.target.matches?.('.cell'), after = typed;
  if (key !== 'Shift') typed = false;
  if (/^[0-9]$/.test(key)) {
    if (key > '5') tell('Scores go from 0 to 5.'); else enter(Number(key));
    return true;
  }
  if (!inCell) {
    if (key !== 'ArrowDown' && key !== 'ArrowUp') return false;
    focusCell();
    return true;
  }
  // A digit has already moved on, so the Tab or Enter many people press next stays put.
  if (after && !event.shiftKey && (key === 'Tab' || key === 'Enter' && !at.col)) return true;
  const last = gridRows(table()).rows.length-1, wide = partData(place).names.length;
  if (key === 'ArrowLeft' || key === 'ArrowRight') { step(key === 'ArrowLeft' ? -1 : 1); focusCell(); }
  else if (key === 'ArrowUp' || key === 'ArrowDown') focusCell(Math.min(Math.max(at.row+(key === 'ArrowUp' ? -1 : 1),0),last),at.col);
  else if (key === 'Enter') nextRow();
  else if (key === 'Delete' || key === 'Backspace' && (ballots[at.row]?.[at.col] ?? null) !== null) enter(null);
  else if (key === 'Backspace') { step(-1); focusCell(); }
  else if (key === 'Escape') { if (picked && !voting()) pick(null); else event.target.blur(); }
  else return false;
  return true;
}

// The ballot that is open belongs to this one of the counted voters.
const mine = () => !picked ? null : onGrid() ? castBallots(table()).at.indexOf(picked.at) : picked.at;

const bar = ({name,caption,parts,note,color,half}) => h('div',{class:'bar '+color},
  h('div',{class:'label'},h('span',{},name),h('span',{},caption)),
  h('div',{class:'track','aria-hidden':'true'},parts.map(({text,size,mine}) => h('b',{class:mine ? 'mine' : null,style:'width:'+(size*100).toFixed(3)+'%'},text && size > .02 ? h('span',{},text) : null)),half ? h('i',{class:'half'}) : null),
  note);

function drawScoring(data, report, ballots, finalists, room = ballots.length) {
  // On level 5, the runoff has the attention. The bars are plain then, and only the finalists' scores are marked.
  const quiet = finalists && guided(), who = mine(), bars = scoringBars(report,ballots,room,quiet ? null : who), {names} = data;
  // The open ballot's score is marked in the sum, also a 0, which has no part in the bar.
  const sum = ({given,total,out}) => given.length ? [given.map((n,i) => [i ? ' + ' : '',i === who && !(quiet && out) ? h('mark',{},String(n)) : String(n)]),' = '+total].flat(2) : '\u00a0';
  const rows = finalists ? bars : [...bars].sort((a,b) => names.indexOf(a.name)-names.indexOf(b.name));
  return h('div',{class:'card'},h('h2',{},h('i',{},'1'),'Scoring round'),
    h('p',{class:'tip'},'Each '+(data.unit ?? 'flavor')+' can earn up to '+5*room+' stars from '+room+(room === 1 ? ' ballot.' : ' ballots.')),
    rows.flatMap((item,i) => [
      finalists && item.out && !rows[i-1]?.out ? h('hr',{class:'cut'}) : null,
      bar({...item,color:choiceColor(names,item.name)+(quiet && item.out ? ' aside' : ''),
        note:item.given ? h('div',{class:'note sum'},sum(item)) : h('div',{class:'note counts'},item.counts.map(text => h('span',{},text)))})]),
    finalists ? h('p',{class:'result'},report.finalists.join(' and ')+' advance.') : null,
    // The three checks have their own card.
    finalists && !data.steps.includes('pairs') ? (report.tiebreaks?.scoring ?? []).map(line => h('p',{class:'note'},line)) : null);
}

// The checks for a tied spot, one at a time. shown is how many are open.
const tieTitles = ['Compare them on each ballot','Count the 5s','Use the draw'];
function drawTie(report, shown) {
  const tie = tieChecks(report), names = report.setup.candidates;
  if (!tie) return h('div',{class:'card tie'},h('h2',{},'No tie to break'),h('p',{},'With these ballots, the stars decide both finalists. Undo or Start over brings the tie back.'));
  return h('div',{class:'card tie'},h('h2',{},'Break the tie'),h('p',{class:'result'},tie.tied),
    tie.checks.slice(0,shown).map((lines,i) => h('div',{class:'check'},h('h3',{},h('i',{},String(i+1)),tieTitles[i]),
      lines.length ? lines.map(line => h('p',{},line)) : h('p',{class:'tip'},'Not needed.'),
      i === 2 && lines.length ? [h('ol',{},tie.lots.map(({name,won,tied,note}) => h('li',{class:won ? 'won' : tied ? '' : 'aside'},h('b',{class:tied ? choiceColor(names,name) : ''},name),h('span',{},note)))),
        h('p',{class:'tip'},'The order was drawn at random. The smallest lot number in the tie wins.')] : null,
      tie.checks[i+1]?.length ? h('p',{class:'still'},'Still tied.') : null)),
    shown < 3 ? h('div',{class:'wait'},shown ? 'Press Space for the next check.' : 'Guess who advances. Then press Space for the first check.') : null);
}

function runoffResult(report) {
  const [x,y] = report.preferences;
  return report.decidedBy ? winnerLabel(report) : report.winner+' wins '+Math.max(x,y)+'–'+Math.min(x,y);
}

function drawRunoff(data, report, ballots, voters) {
  const rows = runoffRows(report,ballots,voters), equal = report.preferences[2], cast = ballots.length, some = cast-equal;
  return h('div',{class:'card'},h('h2',{},h('i',{},'2'),'Automatic runoff'),
    h('p',{class:'result'},'★ '+runoffResult(report)),
    rows.map(row => row.equal
      ? h('div',{class:'bar flavor-equal'},h('div',{class:'label'},h('span',{},'Equal Support'),h('span',{},row.votes+(row.votes === 1 ? ' ballot' : ' ballots'))),
        row.who ? h('div',{class:'note'},row.who.join(', ')) : null)
      : bar({name:(row.name === report.winner ? '★ ' : '')+row.name,caption:row.votes+(row.votes === 1 ? ' vote' : ' votes')+(some ? ' · '+row.ofPreference.replace('.0%','%') : ''),
        parts:row.votes ? [{size:row.size}] : [],half:some > 0,color:choiceColor(data.names,row.name),
        note:h('div',{class:'note'},row.who ? row.who.join(', ') || 'No votes' : row.ofAll+' of all ballots')})),
    h('p',{class:'tip'},some ? 'Dashed line · half of the '+some+(some === 1 ? ' ballot' : ' ballots')+' with a preference' : 'No ballot prefers one finalist.'),
    equal ? h('p',{class:'tip'},cast+(cast === 1 ? ' ballot' : ' ballots')+' − '+equal+' with Equal Support = '+some+' with a preference') : null,
    (report.tiebreaks?.runoff ?? []).map(line => h('p',{class:'note'},line)));
}

// Level 5 · The ballots come in one at a time. In the runoff, each one goes into a box: one finalist, Equal Support or the other one.
const guided = () => !!(place && levels[place.level-1].parts[place.part].guided);
const guidedNow = () => guidedStep(levels[place.level-1].parts[place.part],place.step,table().ballots.length);
// Every ballot is in its box, so people can add their own and change scores.
const allDropped = () => { const {dropped,guess} = guidedNow(); return dropped !== null && guess === null; };

// The last ballot has a step of its own. The winner comes on the next one.
const allIn = n => 'All '+n+' ballots are in. Who wins?';
function drawBoxes(data, report, {ballots,voters}, {name,dropped,guess,last}, gone) {
  const {names} = data, [x,y] = report.finalists, votes = ballots.slice(0,dropped).map(row => runoffVote(report,row));
  const [a,b,equal] = report.preferences;
  return h('div',{class:'card'},h('h2',{},h('i',{},'2'),'Automatic runoff'),
    h('p',{class:'result'},guess !== null ? 'Which box gets '+ballotTitle(voters[guess])+'?' : name === 'drop' ? allIn(ballots.length)
      : '★ '+(report.decidedBy ? winnerLabel(report) : report.winner+' wins '+Math.max(a,b)+'–'+Math.min(a,b))),
    h('div',{class:'drops'},[x,'Equal Support',y].map(box => h('div',{class:box === 'Equal Support' ? 'flavor-equal' : choiceColor(names,box)},
      h('strong',{},box),h('b',{},String(votes.filter(vote => vote === box).length)),
      ballots.length > smallCount ? null : h('div',{class:'slips'},votes.map((vote,i) => vote === box ? h('span',{class:i === last ? 'last' : ''},voters[i]) : null))))),
    last !== null ? h('p',{class:votes[last] === 'Equal Support' ? 'said equal' : 'said'},boxWords(report,ballots[last],voters[last]))
      : guess !== null && gone.length ? h('p',{class:'said'},new Intl.ListFormat('en').format(gone)+(gone.length === 1 ? ' is' : ' are')+' out. Compare the other two scores.') : null,
    name === 'why' ? [equal ? h('p',{class:'tip'},ballots.length+' ballots − '+equal+' with Equal Support = '+(ballots.length-equal)+' with a preference') : null,
      ...(report.tiebreaks?.runoff ?? []).map(line => h('p',{class:'note'},line))] : null);
}

function drawGuided(data) {
  const state = table(), {ballots,voters} = state, {length} = ballots, now = guidedNow(), {name,added,dropped,guess,last} = now;
  const counted = ballots.slice(0,added), report = count(data.names,counted,data.lotOrder), boxes = dropped !== null;
  const gone = boxes ? data.names.filter(flavor => !report.finalists.includes(flavor)) : [], at = picked?.at;
  const link = matchesStartingBallots(data,ballots) && closedResults(data.betterVotingId);
  say(!boxes ? ballotTitle(voters[added-1])+'. '+scoringBars(report,counted).map(({name,caption}) => name+' '+caption).join(', ')+'.'
    : [name === 'finalists' ? report.finalists.join(' and ')+' advance.' : '',last === null ? '' : boxWords(report,ballots[last],voters[last]),
      guess !== null ? 'Which box gets '+ballotTitle(voters[guess])+'?' : name === 'drop' ? allIn(length) : (report.decidedBy ? winnerLabel(report) : report.winner+' wins the runoff')+'.'].filter(Boolean).join(' '));
  return h('div',{},heading(data),h('div',{class:'cols count guided'},
    h('div',{class:'stack'+(picked ? ' open' : '')},drawBallots(data,state,null,{added,out:gone}),
      picked ? drawPicked(data,state,boxes && at < dropped && report,{out:gone,tip:at === now.open ? '' : undefined})
        : h('p',{class:'tip'},'Compare · ',h('a',{href:'play.html?scenario='+data.example+'&report=steps',...out},'STAR Voting Lab ↗'),
          link ? [' · ',h('a',{href:link,...out},'BetterVoting results ↗')] : null)),
    drawScoring(data,report,counted,boxes,length),
    h('div',{class:'stack'},boxes ? drawBoxes(data,report,state,now,gone)
      : h('div',{class:'wait'},added < length ? 'Which two will advance? Press Space for '+ballotTitle(voters[added])+'.' : 'All '+length+' ballots are in. Which two advance?'),
      name === 'why' ? h('div',{class:'note-box'},h('strong',{},'Did the flavor with the most stars win?'),why(report)) : null)));
}

// Level 5, part 2. Learners can answer in either order. A presenter can reveal one answer at a time.
const comparing = () => stepName() === 'compare';
let selectedBallot = 0, revealNext = null;
function drawComparison(data) {
  const example = runoffBallots[selectedBallot], questions = pairQuestions(example);
  const finish = h('p',{class:'pair-summary'}), solved = questions.map(() => false);
  const cards = questions.map(({finalists,vote,hint,answer},i) => {
    const feedback = h('p',{class:'pair-feedback'},'Which finalist, if either, gets your vote?');
    const choices = [...finalists,'Equal Support'];
    const buttons = choices.map(choice => h('button',{'aria-pressed':'false',
      onclick:event => {
        if (event.detail) event.currentTarget.blur();
        choose(choice);
      }},choice));
    function choose(choice) {
      solved[i] = choice === vote;
      buttons.forEach((button,n) => button.setAttribute('aria-pressed',String(choices[n] === choice)));
      card.classList.toggle('answered',solved[i]);
      feedback.textContent = solved[i] ? answer : 'Try again. '+hint;
      update();
      say(feedback.textContent+' '+finish.textContent);
      const onNext = el('keys').contains(document.activeElement);
      drawKeys();
      if (onNext) el('keys').querySelector('.main').focus({preventScroll:true});
    }
    const card = h('section',{class:'card','aria-labelledby':'pair-'+i},
      h('p',{class:'pair-label'},'Runoff '+(i ? 'B' : 'A')),
      h('h2',{id:'pair-'+i},finalists.join(' or ')+'?'),
      h('div',{class:'pair-buttons'},buttons),feedback);
    return {card, reveal() {
      choose(vote);
      card.scrollIntoView({block:'nearest'});
    }};
  });
  function update() {
    const i = solved.indexOf(false);
    revealNext = i < 0 ? null : {label:'Reveal runoff '+(i ? 'B' : 'A'), show:cards[i].reveal};
    finish.textContent = i < 0 ? 'Even a one-star difference gives one finalist your full vote. Equal scores show Equal Support.'
      : solved.some(Boolean) ? 'Try the other pair with the same scores.' : 'Choose an answer for each pair.';
    finish.classList.toggle('complete',i < 0);
  }
  update();
  say(data.idea+' '+data.ask);
  return h('div',{class:'pair-lesson'},heading(data),
    h('div',{class:'pair-buttons',role:'group','aria-label':'Choose a ballot'},runoffBallots.map(({label},i) =>
      h('button',{'aria-pressed':String(i === selectedBallot),onclick:event => {
        if (event.detail) event.currentTarget.blur();
        if (i === selectedBallot) return;
        selectedBallot = i;
        draw();
        if (!event.detail) document.querySelector('.pair-lesson button[aria-pressed=true]').focus();
      }},label))),
    h('dl',{class:'pair-scores','aria-label':'Your scores'},example.names.map((name,i) =>
      h('div',{},h('dt',{},name),h('dd',{},String(example.scores[i]),h('span',{'aria-hidden':'true'},' ★'),h('span',{class:'unseen'},example.scores[i] === 1 ? ' star' : ' stars'))))),
    h('div',{class:'pair-cards'},cards.map(({card}) => card)),finish);
}

function groupPrompt(step, report) {
  if (step === 'ballots') return {};
  if (step === 'totals') return {idea:'Add up the stars.',ask:'Which two flavors will reach the runoff?'};
  if (step === 'finalists') return {idea:report.finalists.join(' and ')+' advance.',ask:'Which finalist did each voter score higher?'};
  return {idea:runoffResult(report)+'.',ask:step === 'runoff' ? 'Did the winner also have the most stars?'
    : 'Find your row. Which finalist got your vote? Equal Support means you scored both the same.'};
}

function drawCountLevel(data, group) {
  if (comparing()) return drawComparison(data);
  if (guided()) return drawGuided(data);
  const state = table(), cast = group ?? state, {ballots,voters} = cast;
  const step = data.steps[place.step], report = ballots.length ? count(data.names,ballots,data.lotOrder) : null;
  // The checks of a tie come between the totals and the finalists.
  const at = {ballots:0,totals:1,pairs:1,fives:1,finalists:2,runoff:3,why:4}[step], ties = data.steps.includes('pairs');
  const checks = {pairs:1,fives:2,finalists:3}[step] ?? 0;
  const wait = text => h('div',{class:'wait'},text);
  const last = place.step === data.steps.length-1;
  const link = last && !data.grid && matchesStartingBallots(data,ballots) && closedResults(data.betterVotingId);
  if (data.grid) data = {...data,...groupPrompt(step,report)};
  if (data.grid && at >= 3) say(data.idea+' '+data.ask);
  else say(at < 1 || !report ? data.ask : ties && checks ? [...tieChecks(report)?.checks[checks-1] ?? [],...at === 2 ? [report.finalists.join(' and ')+' advance.'] : []].join(' ') || 'Not needed.' : at === 1 ? scoringBars(report,ballots).map(({name,caption}) => name+' '+caption).join(', ')+'.'
    : at === 2 ? report.finalists.join(' and ')+' advance.'
    : at >= 3 ? (report.decidedBy ? winnerLabel(report) : report.winner+' wins the runoff')+'.' : data.ask);
  const runoffLevel = data.steps.includes('runoff');
  if (data.grid) return h('div',{},heading(data),h('div',{class:'cols count turn'},
    h('div',{class:'stack'+(picked && at ? ' open' : '')},drawGrid(data,state,cast,at >= 3 && report),picked && at ? drawPicked(data,state,at >= 3 && report) : null),
    !at ? drawSeat(data.names) : [
      drawScoring(data,report,ballots,at >= 2),
      h('div',{class:'stack'},at >= 3 ? drawRunoff(data,report,ballots,voters) : wait(at === 1
        ? 'Pick your two finalists. Press Space to reveal them.'
        : 'Each ballot gives one vote to the finalist it scored higher. Equal scores give neither finalist a vote.'),
        at >= 4 ? h('div',{class:'note-box'},h('strong',{},'Why '+report.winner+' won'),why(report)) : null)]));
  return h('div',{},heading(data),
    h('div',{class:'cols '+(runoffLevel || ties ? 'count' : 'two')},
      h('div',{class:'stack'+(picked ? ' open' : '')},drawBallots(data,state,at >= 3 && report),picked ? drawPicked(data,state,at >= 3 && report) : null,
        data.example === 'first' && !runoffLevel && last
          ? h('a',{class:'learn',href:'?level=4',onclick:goTo({level:4,part:0,step:0})},'Follow these ballots into Level 4 →') : null,
        last && !picked ? h('p',{class:'tip'},'Compare · ',h('a',{href:'play.html?scenario='+data.example+'&report=steps',...out},'STAR Voting Lab ↗'),
          link ? [' · ',h('a',{href:link,...out},'BetterVoting results ↗')] : null) : null),
      at >= 1 ? drawScoring(data,report,ballots,at >= 2) : wait('Guess first. Then press Space to add up the stars.'),
      ties && at ? drawTie(report,checks) : null,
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

function draw({still = false, arriving = false} = {}) {
  // Removing or undoing the last scored row leaves no result to show.
  const group = onGrid() ? castBallots(table()) : null;
  if (group && place.step && !group.ballots.length) {
    place = {...place,step:0};
    picked = null;
  }
  const data = place && partData(place), focus = document.activeElement, inGrid = focus.matches?.('.cell');
  const scrolled = still && document.querySelector('.scroll')?.scrollTop;
  el('stage').classList.toggle('still',still);
  el('stage').classList.toggle('arriving',arriving);
  if (!comparing()) revealNext = null;
  if (!onBallot()) ballot = null;
  if (data) document.title = 'Level '+place.level+' · '+data.title+' · STAR Voting';
  el('stage').replaceChildren(!place ? drawList() : onBallot() ? drawBallotLevel(data) : drawCountLevel(data,group));
  drawStrip();
  drawKeys(group?.ballots.length);
  if (scrolled) document.querySelector('.scroll').scrollTop = scrolled;
  if (data?.grid) {
    markGrid();
    if (inGrid) focusCell();
  }
  // The same ballot goes back on the page after a new count. Keep its place for the keyboard.
  if (picked?.paper.node.contains(focus)) focus.focus({preventScroll:true});
}

// The open ballot is the one that came in, or the one to guess next.
function follow() {
  const {open} = guidedNow();
  picked = open === null ? null : {at:open};
}

function go(where, {push = true} = {}) {
  const moved = where?.level !== place?.level || where?.part !== place?.part, from = stepName();
  if (el('paper').open) closePaper();
  place = where;
  if (moved || onGrid()) picked = null;
  if (moved && push) history.pushState(null,'',placeLink(place));
  // Only what this step adds moves.
  if (guided()) { follow(); draw({still:true,arriving:true}); } else draw({still:from === 'style' && stepName() === 'style'});
  if (moved) scrollTo(0,0);
  // Only on the way forward. Coming back, the scores are already in their boxes.
  if (from === 'row' && stepName() === 'moved') fly(partData(place).names.map((_,i) => i));
  if (voting()) focusCell();
}

// Everything the keys and the buttons can do. Each level shows only what it can use. H, N, D, C, F and A must not mean
// one thing here and another in the Lab. A quiet key has no button at the bottom. With help: null, the other command
// for the same letter describes both.
const onBallot = () => !!(place && levels[place.level-1].ballot), counting = () => place && !onBallot() && !comparing();
function nextAction(groupSize) {
  if (place?.level === 3 && place.part === 0 && stepName() === 'finalists') return 'Try Breakfast';
  if (comparing()) return revealNext?.label ?? 'Count with your group';
  if (guided() && stepName() === 'why') return 'One ballot, two runoffs';
  if (onGrid()) return groupAction(stepName(),groupSize);
  return stepName() === 'style' && levels[place.level-1].parts[place.part].steps[place.step+1] ? 'Next style' : null;
}
function advance() {
  if (comparing() && revealNext) return revealNext.show();
  if (voting() && !castBallots(table()).ballots.length) return tell('Score at least one flavor, or press R for a random practice ballot.');
  go(nextPlace(place));
}
const commands = [
  {f:'F1',letter:'?',label:'How to play',run:() => el('help').open ? el('help').close() : el('help').showModal()},
  {f:'F3',letter:'B',label:'My ballot',help:'Add your own ballot. On level 6, show the ballot of the voter you are on',when:() => counting() && !onGrid() && !(guided() && !allDropped()),run:() => openPaper()},
  {f:'F3',letter:'B',label:'Show ballot',help:null,when:() => onGrid() && !voting(),run:() => pick(picked ? null : table().at.row)},
  {f:'F4',letter:'R',label:'Another row',help:null,when:() => stepName() === 'back',run:anotherRow},
  {f:'F4',letter:'R',label:'Random ballot',help:'Add a random ballot. With Shift, add 10. On level 2, take another row',when:() => counting() && !(guided() && !allDropped()),run:event => addRandom(event?.shiftKey ? 10 : 1)},
  {letter:'N',quiet:true,help:'Next blank ballot in the grid (level 6)',when:onGrid,run:nextBlank},
  {letter:'D',quiet:true,help:'Duplicate the previous ballot in the grid (level 6)',when:onGrid,run:duplicate},
  {letter:'C',quiet:true,help:'Copy the poll links (level 1) or the scores (level 6)',when:() => onGrid() || stepName() === 'ballot',run:() => el('copy').click()},
  {letter:'A',quiet:true,help:'Learn more: why this example, what to ask, which video',when:() => place,run:() => window.open(guideLink(place.level),'_blank','noopener')},
  {f:'F6',letter:'Space',key:' ',label:'Next step',main:true,name:nextAction,run:advance},
  {f:'F7',letter:'←',key:'ArrowLeft',hint:() => onGrid() ? 'PgUp' : '←',label:'Back',when:() => place,run:() => go(previousPlace(place))},
  {f:'F8',letter:'L',label:'Levels',when:() => place,run:() => go(null)},
  {f:'F9',letter:'U',label:'Undo',help:'Undo. Cmd or Ctrl and Z works too',when:counting,off:() => !table().past.length,run:undo},
  {f:'F10',label:'Start over',when:() => place,run:startOver},
  {label:'Full screen',when:() => document.fullscreenEnabled,
    run:() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()}
];
const allowed = command => !command.when || command.when();

function drawKeys(groupSize) {
  el('keys').replaceChildren(...commands.filter(command => allowed(command) && !command.quiet).map(command => h('button',{class:command.main ? 'main' : '',disabled:command.off?.(),onclick:event => {
    // After a mouse click, let Space mean Next step again.
    if (event.detail) event.currentTarget.blur();
    command.run(event);
  }},command.letter ? h('kbd',{},command.hint?.() ?? command.letter) : null,!place && command.main ? 'Start' : command.name?.(groupSize) ?? command.label)));
}
el('help-keys').replaceChildren(...commands.filter(({f,letter,help}) => (f || letter) && help !== null).map(({f,letter,label,help}) => h('tr',{},h('td',{},letter ? h('kbd',{},letter) : null,letter && f ? ' or ' : null,f ? h('kbd',{},f) : null),h('td',{},help ?? label))),
  h('tr',{},h('td',{},h('kbd',{},'0'),' to ',h('kbd',{},'5')),h('td',{},'Score the marked row on a ballot, or the marked box in the grid')),
  h('tr',{},h('td',{},h('kbd',{},'Enter')),h('td',{},'Next voter in the grid (level 6)')),
  h('tr',{},h('td',{},h('kbd',{},'↑'),h('kbd',{},'↓')),h('td',{},'Move down a ballot, or from voter to voter')));

function remember() {
  const state = table();
  // A digit moves the cursor. Undo should put the next score back in the same cell.
  state.past.push({ballots:state.ballots.map(row => [...row]),voters:[...state.voters],at:{...state.at}});
  return state;
}
function undo() {
  const state = table();
  Object.assign(state,state.past.pop());
  // Show the restored scores, or close the ballot if its voter is gone.
  if (picked) picked = state.ballots[picked.at] ? {at:picked.at} : null;
  state.note = null;
  if (onGrid()) state.at.row = Math.min(state.at.row,gridRows(state).rows.length-1);
  draw({still:true});
}
function startOver() {
  if (onBallot()) { own = null; practice = {at:0,scores:null}; gap = [2,2,null]; tried = new Set(); }
  else if (onGrid()) {
    // These are people's own votes, so Undo can bring them back.
    if (table().ballots.length) Object.assign(remember(),{ballots:[],voters:[]});
    Object.assign(table(),{at:{row:0,col:0},note:null});
  } else if (counting()) tables.delete(tableKey(place));
  place = {...place,step:0};
  picked = null;
  if (guided()) follow();
  draw({still:guided()});
  if (voting()) focusCell();
}
function addRandom(times) {
  const data = partData(place);
  if (table().ballots.length >= maxBallots) return say('That is the limit of '+maxBallots+' ballots.');
  const state = remember(), {length} = state.ballots;
  for (let i = 0; i < times && state.ballots.length < maxBallots; i++) {
    const isClear = scores => {
      const {winner,scoring_tiebreak,runoff_tiebreak} = count(data.names,[...castBallots(state).ballots,scores],data.lotOrder);
      return winner && !scoring_tiebreak && !runoff_tiebreak;
    };
    state.voters.push(nextVoter(state.voters));
    state.ballots.push(randomClearBallot(data.names,state.ballots.length,isClear));
  }
  // On the empty row? Stay on the empty row, below the new ballots.
  if (state.at.row >= length) state.at.row = gridRows(state).rows.length-1;
  state.note = null;
  draw();
}

// Prefill only the first personal ballot in each matching example. Saving always takes an explicit action.
let paper = null;
function openPaper() {
  const data = partData(place), state = table();
  if (state.ballots.length >= maxBallots) return say('That is the limit of '+maxBallots+' ballots.');
  const copy = state.voters.includes('You') ? null : practiceCopy(data.names,own);
  el('paper-tip').textContent = (copy ? 'These are your practice scores. Change them if you like. ' : '')
    + 'Type 0 to 5 to score each row. A blank counts as 0.';
  el('paper-error').textContent = '';
  paper = makeBallot(data.question ?? 'Which ice cream should we share?',data.names,copy ?? data.names.map(() => null),
    () => { el('paper-error').textContent = ''; });
  el('paper-ballot').replaceChildren(paper.node);
  el('paper').showModal();
  el('paper-save').focus();
}
function closePaper() {
  el('paper').close();
  // WebKit can leave focus on the hidden Save button, which then catches Space.
  if (el('paper').contains(document.activeElement)) el('stage').focus({preventScroll:true});
}
el('paper-cancel').onclick = closePaper;
el('paper').oncancel = event => { event.preventDefault(); closePaper(); };
el('paper-save').onclick = () => {
  if (!el('paper').open) return;
  const scores = markedRow(paper.scores);
  if (!scores) {
    el('paper-error').textContent = 'Pick at least one score, or cancel to go back.';
    return;
  }
  const state = remember();
  const mine = state.voters.filter(name => /^You\b/.test(name)).length;
  state.voters.push(mine ? 'You '+(mine+1) : 'You');
  state.ballots.push(scores);
  closePaper();
  draw();
};

const typing = node => node instanceof HTMLElement && (node.matches('input:not([type=radio],.cell),textarea,select') || node.isContentEditable);
let swallow = false;
addEventListener('keydown',event => {
  if (counting() && (event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'z' && !document.querySelector('dialog[open]')) {
    event.preventDefault();
    if (table().past.length) undo();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey || typing(event.target)) return;
  const done = () => event.preventDefault();
  if (el('paper').open) { if (paper.key(event)) done(); return; }
  if (el('help').open) { if (event.key === 'F1' || event.key === '?') { done(); el('help').close(); } return; }
  if (event.key === 'PageDown' || event.key === 'ArrowRight' && !event.target.matches?.('input')) { done(); return advance(); }
  if (event.key === 'PageUp') { done(); return go(previousPlace(place)); }
  if (ballot && event.key !== ' ' && ballot.key(event)) return done();
  if (counting()) {
    if (picked?.paper?.node.contains(event.target) && picked.paper.key(event)) return done();
    if (onGrid() && gridKey(event)) return done();
    // Up and down walk through the voters. Escape closes the ballot.
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const {length} = guided() ? {length:guidedNow().added} : table().ballots, down = event.key === 'ArrowDown';
      done();
      return pick(picked ? (picked.at+(down ? 1 : length-1))%length : down ? 0 : length-1);
    }
    if (event.key === 'Escape' && picked) { done(); return pick(null); }
  }
  // Space works the button or link in focus. On a scored row it means Next step.
  if (event.key === ' ') {
    if (event.target.matches?.('button,a,summary') || event.target.matches?.('input:not(.cell)') && !event.target.checked) return;
    swallow = true;
  }
  if (event.key === 'ArrowLeft' && event.target.matches?.('input')) return;
  const matches = commands.filter(({f,letter,key}) => (f && event.key === f) || (key ? event.key === key : event.key.toUpperCase() === letter));
  const command = matches.find(allowed) ?? matches[0];
  // The grid takes digits only.
  if (!command) { if (event.target.matches?.('.cell') && event.key.length === 1) done(); return; }
  done();
  if (allowed(command) && !command.off?.() && (!event.repeat || command.letter === 'R')) command.run(event);
});
addEventListener('keyup',event => { if (event.key === ' ' && swallow) { swallow = false; event.preventDefault(); } });
addEventListener('paste',event => {
  if (!onGrid() || document.querySelector('dialog[open]') || typing(event.target)) return;
  event.preventDefault();
  pasteScores(event.clipboardData.getData('text/plain'));
});
addEventListener('popstate',() => go(readPlace(location.search),{push:false}));
el('home').onclick = goTo(null);

try {
  const response = await fetch(new URL('./counter.wasm?v=3',import.meta.url));
  if (!response.ok) throw new Error('counter '+response.status);
  tally = await counter(await response.arrayBuffer());
  go(readPlace(location.search),{push:false});
  window.started = true;
} catch (error) {
  console.error(error);
  if (!window.startAgain?.()) el('stage').replaceChildren(h('p',{class:'ask'},'The vote counter did not load. Reload the page, or ',h('a',{href:'play.html'},'open the STAR Voting Lab'),'.'));
}
