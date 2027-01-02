import {counter} from './engine.mjs?v=2';
import {closedResults, examples, matchesStartingBallots, menu as groups, publishedBallots, randomClearBallot, storyTurn} from './scenarios.mjs?v=37';
import {practiceCount} from './tiebreaks.mjs?v=10';
import {choiceColor, paintReport} from './charts.mjs?v=23';
import {ballotTitle, castBallots, copyTable, nextVoter, pasteRows, readPaste, runoffVote, runoffWords, scenarioLink, voterName, why} from './levels.mjs?v=57';
import {markLines} from './count-text.mjs?v=1';
import {irvPick} from './tabulation.mjs?v=31';
import {earlierLab} from './earlier.mjs?v=1';
import {ballotInWords} from './ballot-words.mjs?v=2';
import {pie, pieKey, scoringBars, star} from './bv-parts.mjs?v=7';
import {keyButtons, notice} from './key-buttons.mjs?v=1';
import {countView, fullReport, glance, headline, tiebreakNote} from './glance.mjs?v=24';
import {signs} from './full-report.mjs?v=35';
import {maxBallots, scoreGrid} from './score-grid.mjs?v=58';
import {ballotsHash, layoutLink, linkedBallots, linkedLayout} from './lab-link.mjs?v=28';
import {surpriseBallots} from './surprise.mjs?v=1';
import {choicesFor, fewest, flavorNames, gridLink, most, pastedHeading, readChoices, rename, resize, startingNames} from './blank-grid.mjs?v=10';

const el = id => document.getElementById(id);
const library = 'https://masiarek.github.io/star-voting-library/';
const rcvName = library+'06_Other/RCV_IRV/concepts/RCV-IRV-confusing-name.html';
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

// The Lab's scenarios, and an empty grid with two to ten choices of your own.
const lessons = {...examples, blank:{title:'Blank grid · Your own group', objective:'Score your own choices with your own group.', ...choicesFor(startingNames(location.search,location.hash)), rows:[]}};
const group = (label,keys) => el('scenario').append(h('optgroup',{label},...keys.map(key => new Option(lessons[key].title,key))));
for (const [label,keys] of Object.entries(groups)) group(label,keys);
for (let n = fewest; n <= most; n++) el('choices').append(new Option(n));
// From seven choices up, the ballots get the full width and the reports move below them.
const manyChoices = 7;

// Edits stay with their scenario while the page is open.
const tables = new Map();
let tally, key, example, state, close = '', picked = null, message = null;
const hiddenParts = () => ['text','graph'].filter(part => document.body.classList.contains('no-'+part));
const lay = hide => { for (const part of ['text','graph']) if (hiddenParts().includes(part) !== hide.includes(part)) flips[part](); };
let before = null;
function open(name) {
  key = Object.hasOwn(lessons,name) ? name : 'one';
  example = lessons[key];
  if (!tables.has(key)) tables.set(key,{names:example.names,...fresh(),past:[],undone:[]});
  state = tables.get(key);
  message = null;
  picked = example.reading ? 0 : null;
  // Voting styles opens with one ballot in words. The next scenario gets the text and the graph back.
  if (example.reading && !before) { before = hiddenParts(); lay(['text','graph']); }
  if (!example.reading && before) { lay(before); before = null; }
  // An example that left the menu still opens from a link.
  if (!el('scenario').querySelector('[value="'+key+'"]')) group('From a link',[key]);
  el('scenario').value = key;
  el('size').hidden = key !== 'blank';
  render();
}
// An empty grid is ready for typing. The left and right arrows would then move between its boxes instead of the
// scenarios, so open() doesn't do this.
const startTyping = () => { if (key === 'blank' && !castBallots(state).ballots.length) grid.nextBlank(); };
// The scenario, the names of a blank grid's choices, the layout, and the ballots once somebody changes them.
function address() {
  const url = new URL(location.href), {at,voters} = castBallots(state);
  const {search,hash} = key === 'blank' ? gridLink(state.names) : {search:'',hash:''};
  let layout = layoutLink(document.body.classList,at.indexOf(picked));
  // Voting styles hides both on its own, so its address says when they show.
  if (example.reading) layout = inWords() ? layout.replace('&hide=text,graph','') : (hiddenParts().length ? '' : '&hide=none')+layout;
  url.search = '?scenario='+key+search+layout;
  url.hash = ballotsHash(example,at.map(row => state.ballots[row]),voters,voterName) || hash;
  return url.href;
}
// Safari refuses a page that changes its address too often, so a refused change waits for a while.
let later;
function showLink() {
  clearTimeout(later);
  const url = address();
  if (url === location.href) return;
  try { history.replaceState(null,'',url); } catch { later = setTimeout(showLink,3000); }
}
const fresh = () => ({ballots:example.rows.map(row => [...row]),voters:example.rows.map((_,i) => voterName(i))});
const saved = () => ({names:state.names,baseline:state.baseline,...structuredClone({ballots:state.ballots,voters:state.voters})});
function commit(change, removed) {
  state.past.push(saved());
  // Keep the last guided result across subsequent free edits, Undo and redo.
  if (example.lesson) {
    const {ballots} = castBallots(state);
    if (guidedTurn(ballots) || shared()) state.baseline = ballots;
  }
  if (state.past.length > 200) state.past.shift();
  state.undone = [];
  message = null;
  change(state);
  if (removed !== undefined && picked !== null) picked = picked === removed ? null : picked-(picked > removed);
  render();
}
// Undo and redo take a state from one list and leave the present one in the other.
function step(from, to, text) {
  if (!from.length) return false;
  to.push(saved());
  Object.assign(state,from.pop());
  picked = null;
  message = text ? {text} : null;
  render();
  return true;
}
const undo = () => step(state.past,state.undone,'Undone. The down arrow brings it back.');
const redo = () => step(state.undone,state.past);
// With nothing to bring back, the down arrow adds the yellow box's next ballot.
function forward() {
  const add = document.querySelector('#try.adds:enabled');
  if (redo()) return true;
  add?.click();
  return !!add;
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
// A key that can't change anything says so beside what it would have changed.
function nothing(name, why, box = 'note') {
  message = {name,why,box};
  showNote();
}
function showNote() {
  el('runoff').querySelector('.nothing')?.remove();
  el('note').textContent = message?.box === 'note' ? '' : message?.text ?? '5 is best and 0 is worst. A blank counts as 0.'+(close ? '\n'+close : key === 'blank' && !state.ballots.length ? '\nClick a choice to type your own name.' : '');
  el('note').classList.toggle('bad',!!message?.bad);
  if (message?.box) notice(el(message.box),message.name,message.why);
}

const grid = scoreGrid(el('grid'),{commit, tell, color:choiceColor, onPick:row => { picked = picked === row ? null : row; render(); },
  // An open ballot follows the cursor from row to row.
  onRow:row => { if (picked !== null && picked !== row) { picked = row; render(); } },
  onRename:(col,text) => {
    const {names,error} = rename(state.names,col,text);
    if (names && names[col] !== state.names[col]) commit(now => { now.names = names; });
    else render();
    if (error) tell(error,true);
    return !error;
  }});

function render() {
  // The blank grid can change its choices, and Undo can change them back.
  if (example.names !== state.names) example = {...example,...choicesFor(state.names)};
  showLink();
  el('board').className = state.names.length < 5 ? '' : state.names.length < manyChoices ? 'some' : 'many';
  el('choices').value = state.names.length;
  const cast = castBallots(state), {ballots} = cast, {names} = example, report = count(ballots);
  const turn = example.lesson && guidedTurn(ballots);
  const title = turn || key === 'blank' ? example.title : example.title.split(' · ')[0]+' · Edited ballots';
  const votes = [];
  if (report.finalists && ballots.length) cast.at.forEach((row,i) => { votes[row] = runoffVote(report,ballots[i]); });
  close = tiebreakNote(report);
  grid.draw(state,votes,picked,report.scores,ballots.length ? report.finalists : null,key === 'blank');
  el('count').textContent = ballots.length;
  el('undo').disabled = !state.past.length;
  el('add-random').disabled = state.ballots.length >= maxBallots;
  el('copy').disabled = !ballots.length;
  if (message?.box) message = null;
  showNote();
  el('result').textContent = headline(report);
  el('why').textContent = !ballots.length ? 'Type a score to start.' : report.winner ? why(report) : '';
  const irv = ballots.length ? irvPick(report,ballots) : null;
  el('flag').hidden = !irv;
  el('flag').replaceChildren(...(irv ? [h('a',{href:rcvName,target:'_blank',rel:'noopener'},'RCV-IRV ↗'),' would pick '+irv.name+' from the same order of choices. '+irv.words] : []));
  const {text,marks} = countView(report);
  paintReport(el('text'),text,names);
  markLines(el('text'),marks);
  el('earlier').href = 'play-classic.html'+(ballots.length ? '?ballots=mine' : '');
  for (const id of ['full','compare-star']) el(id).hidden = !ballots.length;
  // The public reports describe the starting ballots, so they go away after an edit.
  const saved = example.libraryPath ?? (example.libraryCase && '01_STAR/02_Examples/voting_lab/cases/cases_pages/'+example.libraryCase);
  const same = !!saved && matchesStartingBallots(publishedBallots(example),ballots), results = same && closedResults(example.betterVotingId);
  el('original').hidden = !same;
  el('bettervoting').hidden = !results;
  el('full').href = fullReport({title,names,lotOrder:example.lotOrder,cells:cast.at.map(row => state.ballots[row]),voters:cast.voters,id:results && example.betterVotingId},voterName);
  // A sign for each reason to open the report. It goes to the part about other methods, which is the last one.
  el('signs').replaceChildren(...(ballots.length ? signs(report,ballots) : []).map(({kind,sign,words}) => h('a',{class:'sign '+kind,href:el('full').href.replace('#','?see=others#'),target:'_blank',rel:'noopener',title:words,'aria-label':words},sign)));
  el('compare-star').href = 'report-bv.html?rule=compare'+new URL(el('full').href).hash;
  el('plurality').hidden = !example.plurality;
  if (results) el('bettervoting').href = results;
  if (same) el('hastings').href = library+saved+'.html#what-the-engine-says';
  if (example.plurality) el('plurality').href = other('plurality');
  const mine = picked === null ? -1 : cast.at.indexOf(picked);
  drawGlance(report,mine < 0 ? null : ballots[mine]);
  const onTry = document.activeElement?.id === 'try';
  const used = document.activeElement?.closest('#side') && document.activeElement.getAttribute('aria-label');
  el('side').replaceChildren(picked === null ? example.lesson ? lesson(report,ballots,turn) : ownBallots(ballots.length,report) : paper(report,mine < 0 ? null : ballots[mine]));
  if (onTry) (el('side').querySelector('#try') ?? el('side').querySelector('h3:not(.spare)'))?.focus({preventScroll:true});
  if (used) el('side').querySelector('[aria-label="'+CSS.escape(used)+'"]')?.focus();
  drawWords(report,mine < 0 ? null : ballots[mine]);
}

// With the text and the graph hidden, the open ballot is explained in plain words in the empty space.
const inWords = () => hiddenParts().length === 2;
function drawWords(report, row) {
  const {names} = example, inUse = el('words').contains(document.activeElement);
  if (picked === null) return el('words').replaceChildren(h('p',{},state.ballots.length ? 'Choose a voter’s name to read that ballot in plain words.' : 'Score a ballot to read it in plain words.'));
  // Voting styles is about reading the ballot. The runoff comes with the full count in the next scenario.
  const votes = row && report.finalists && !example.reading ? [{label:'Runoff vote',pair:report.finalists}] : [];
  const next = picked < lastReader() && h('button',{id:'next-voter',title:'Read the next ballot (down arrow key)',onclick:() => read(1)},'Next voter · '+nameAt(picked+1));
  const words = ballotInWords({h, color:choiceColor, names, votes, scores:state.ballots[picked] ?? names.map(() => null), who:nameAt(picked)});
  if (example.reading) words.push(h('p',{},next ? 'Which flavors does this voter like equally?' : 'You’ve reached the last ballot. How do the scores pick a winner?'));
  if (next) words.push(next);
  if (example.reading) words.push(nextLesson(example.next));
  el('words').replaceChildren(...words);
  if (inUse) el('words').querySelector('button')?.focus();
}
// Voting styles ends with the last voter. Free entry elsewhere includes a blank row.
const lastReader = () => Math.min(state.ballots.length-(example.reading ? 1 : 0),maxBallots-1);
function read(by) {
  const to = picked+by;
  if (to < 0 || to > lastReader()) return false;
  picked = to;
  render();
  grid.show(to);
  return true;
}
const reading = () => inWords() && picked !== null;

// The bars and the pie follow BetterVoting's results page. The text report beside them has the other percentages.
// What happens in each round, in the words of the text report. It shows only while that report is hidden.
const rule = text => h('p',{class:'rule'},text);
// The chosen voter's runoff vote is outlined.
let shown = null;
function drawGlance(report, row) {
  const view = shown = glance(report), {names} = example, vote = row && view?.runoff ? runoffVote(report,row) : null;
  el('key').hidden = !vote;
  if (vote) el('key').textContent = 'Outlined: '+nameAt(picked)+'’s '+(vote === 'Equal Support' ? vote : 'runoff vote')+'.';
  if (!view) {
    el('scoring').replaceChildren(h('p',{class:'tip'},'The bars appear with the first score.'));
    return el('runoff').replaceChildren();
  }
  const {scoring,runoff} = view, cut = scoring.findIndex(({out}) => out);
  const lines = scoringBars(scoring.map(line => ({...line,color:choiceColor(names,line.name)})),true);
  // Each side of the line says which choices it means.
  if (cut > 0) lines.splice(cut,0,h('p',{class:'cut'},'↑ These two advance'),h('p',{class:'below'},'↓ Out after the scoring round'));
  el('scoring').style.setProperty('--n',names.length);
  el('scoring').replaceChildren(rule('The two choices with the most stars advance.'),...lines);
  if (!runoff) return el('runoff').replaceChildren();
  // The pie counts every ballot, with Equal Support as its own slice, so no ballot seems to be left out.
  // The switch keeps only the ballots with a preference. Their percentages are the ones in the text report.
  const {expressed,votes,equal} = runoff, whole = equal && !(expressed && document.body.classList.contains('equal-out'));
  const parts = votes.map(line => ({...line,part:whole ? line.all.part : line.part,label:whole ? line.all.share : line.share,color:choiceColor(names,line.name),chosen:vote === line.name}));
  const even = equal && {name:'Equal Support',text:whole ? equal.n+' of '+plural(report.counted,'voter') : plural(equal.n,'ballot'),part:equal.part,label:whole ? equal.share : 'no slice',color:whole && 'equal',chosen:vote === 'Equal Support'};
  const every = report.counted < 3 ? ['the one ballot','both ballots'][report.counted-1] : 'all '+report.counted+' ballots';
  const tied = votes[0].n === votes[1].n, used = !!equalSwitch() && document.activeElement === equalSwitch();
  el('runoff').replaceChildren(...[h('h2',{},'Automatic runoff'),
    rule('Each ballot gives one vote to the finalist it scored higher. '+(tied ? 'The votes tie, so a tiebreak decides.' : 'The finalist with more votes wins.')),
    !expressed && h('p',{class:'tip'},'Every ballot shows Equal Support, so neither finalist gets a vote.'),
    // Both finalists start at the top, and Equal Support lies between them at the bottom.
    h('div',{class:'pie'},pie(whole ? [parts[0],even,parts[1]] : parts,{smallest:.16,reach:58}),pieKey([...parts,even].filter(Boolean))),
    even && h('p',{class:'counts'},h('span',{},'The pie counts '+(whole ? every : 'the '+plural(expressed,'ballot')+' with a preference')+'.'),
      expressed > 0 && h('button',{class:'small',title:(whole ? 'Take Equal Support out of the pie' : 'Put Equal Support back in the pie')+' (E key)',onclick:flipEqual},
        whole ? 'Only the '+expressed+' with a preference' : every[0].toUpperCase()+every.slice(1)),
      expressed > 0 && h('a',{href:whyTwo,target:'_blank',rel:'noopener',title:'The same votes as a share of every ballot, and of the ballots with a preference'},'Why two percentages? ↗'))].filter(Boolean));
  if (used) equalSwitch()?.focus();
}
const equalSwitch = () => el('runoff').querySelector('.counts button');
const whyTwo = 'https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/the_count/runoff_percentages.html#the-short-version-percent-of-whom';
// E takes Equal Support out of the pie, or puts it back. The choice stays for every scenario, and in the address.
const flipEqual = () => {
  if (document.body.classList.contains('no-graph')) return nothing('E','The graph is hidden. G brings it back.');
  if (!equalSwitch()) {
    const [a,b] = shown?.runoff?.votes ?? [];
    return nothing('E',!a ? 'There’s no runoff to show yet.' : shown.runoff.equal ? 'Every ballot shows Equal Support, so the pie has nothing else to show.'
      : 'No ballot gives '+a.name+' and '+b.name+' the same score, so there’s no Equal Support to take out.','runoff');
  }
  document.body.classList.toggle('equal-out');
  render();
};
// B shows the ballot of the row in use, or hides the open one.
const flipBallot = () => { picked = picked === null ? grid.row() : null; render(); };
const nameAt = row => state.voters[row] ?? nextVoter(state.voters);

// One voter's ballot, with the stars that head the ballot in level 1 and on BetterVoting. A second click clears a score.
function paper(report, row) {
  const {names} = example, at = picked, scores = state.ballots[at] ?? names.map(() => null);
  return h('div',{class:'paper'},
    h('div',{class:'line'},h('h3',{},ballotTitle(nameAt(at))),h('button',{class:'small',title:'Hide this ballot (B key)',onclick:() => { picked = null; render(); }},'Close')),
    h('table',{},h('tr',{},h('td'),[0,1,2,3,4,5].map(n => h('th',{},n === 0 ? 'Worst' : n === 5 ? 'Best' : ''))),
      h('tr',{'aria-hidden':'true'},h('td'),[0,1,2,3,4,5].map(n => h('td',{},h('span',{class:'star'},n ? star() : null,h('b',{},String(n)))))),
      names.map((name,i) => h('tr',{class:'choice'},h('th',{scope:'row',class:choiceColor(names,name)},name),[0,1,2,3,4,5].map(n =>
        h('td',{},h('button',{'aria-pressed':String(scores[i] === n),'aria-label':name+', '+plural(n,'star'),
          onclick:() => grid.setScore(at,i,scores[i] === n ? null : n)},String(n))))))),
    h('p',{class:'tip'},row && report.finalists ? runoffWords(report,row) : 'Click a score, or type in the row above.'));
}

// Somebody who opens a link hasn't changed anything yet.
const shared = () => !!state.linked && !state.past.length;
// Every added ballot gets its own story. After other changes, compare the count with the one before them.
function changed(report, ballots) {
  if (!ballots.length) return 'Type a score to start, or choose Reset to bring the example back.';
  const planned = state.baseline ?? example.rows;
  const before = headline(count(planned)), now = headline(report), loser = report.finalists?.find(name => name !== report.winner);
  const stars = name => report.scores[example.names.indexOf(name)];
  const [alike,first,then] = shared() ? ['The result is the same as in the example. ','In the example, ','. Here '] : ['The result is the same with your changes. ','Before your changes, ','. Now '];
  return (before === now ? alike+now+'.' : first+before.replace(' wins ',' won ')+then+now+'.')
    +(report.winner && stars(loser) > stars(report.winner) ? ' '+loser+' has more stars and still loses.' : '')+' Reset brings the example back.';
}
const nextLesson = (name,label = 'Next · ') => h('button',{onclick:() => { open(name); startTyping(); }},label+lessons[name].title.split(' · ')[0]+' →');
// The choice with the most stars, when it loses the runoff without any tie.
function upset({winner,finalists,scores,decidedBy,drawnFinalists,setup:{candidates:names}}) {
  const stars = name => scores[names.indexOf(name)], loser = winner && !decidedBy && !drawnFinalists && finalists.find(name => name !== winner);
  return loser && stars(loser) > stars(winner) ? loser : null;
}
function ownBallots(size, report) {
  const loser = size && !shared() ? upset(report) : null;
  return h('div',{class:'lesson'},
    h('div',{class:'line'},h('h3',{},loser ? 'Runoff surprise' : size ? shared() ? 'Ballots from a link' : 'Your own ballots' : 'End of the basics'),size ? linkButton() : null),
    h('p',{},loser ? loser+' has the most stars. Why does it lose the runoff? Look at each ballot’s runoff vote.'
      : size ? 'Save or share these ballots with a link, or try the next example.' : 'Type your own scores here, or go on to Nine friends to see how second choices count.'),
    loser ? h('button',{title:'Make another one (W key)',onclick:surprise},'Another surprise') : null,nextLesson('second'));
}
function guidedTurn(ballots) {
  // Scores alone can’t identify a story about Cara if the names or rows have changed.
  const usual = state.voters.length === ballots.length && state.voters.every((name,i) => name === voterName(i));
  return usual ? storyTurn(key,ballots) : null;
}
function lesson(report, ballots, turn) {
  const stories = [[example.tip,example.lesson],...example.then ?? []];
  const shown = turn?.step ?? stories.push(turn ? [turn.tip,turn.lesson]
    : [shared() ? 'Ballots from a link' : 'You changed the ballots',changed(report,ballots)])-1;
  // The box is as tall as its longest story, so the button stays in place.
  const stack = (part,make) => h('div',{class:'stack'},stories.map((story,i) => make(i === shown ? {} : {class:'spare','aria-hidden':'true'},story[part])));
  const about = scenarioLink(key), {scores,next} = turn ?? {};
  const add = scores && h('button',{id:'try',class:'adds',title:'Add this ballot (down arrow key)','aria-keyshortcuts':'ArrowDown',
    disabled:state.ballots.length >= maxBallots,onclick:() => {
      commit(now => { now.voters.push(nextVoter(now.voters)); now.ballots.push([...scores]); });
      grid.end();
    }},'＋ Add '+nextVoter(state.voters)+' · '+scores.join(' · '));
  // Put the next question below the answer. A second click in the old spot or ↓
  // should never take the learner away from the result.
  const finish = scores || turn?.pending ? null : !turn ? h('button',{onclick:() => el('reset').click()},'Restart lesson')
    : next ? nextLesson(next)
    : h('button',{onclick:() => el('guide').click()},'All scenarios');
  return h('div',{class:'lesson'},h('div',{class:'line'},stack(0,(props,text) => h('h3',{...props,tabindex:-1},text)),add),
    stack(1,(props,text) => h('p',props,text,' ',!turn && !props.class ? [linkButton(),' '] : null,about ? h('span',{class:'about'},h('a',{href:about,title:'For students and teachers (A key)',target:'_blank',rel:'noopener noreferrer'},'About this scenario ↗'),
      example.plurality ? [' · ',h('a',{href:other('plurality'),title:'The same voters, with one vote each',target:'_blank',rel:'noopener noreferrer'},'Same voters in Plurality ↗')] : null) : null)),
    finish,turn?.compare ? nextLesson(turn.compare,'Compare with ') : null);
}

// Another voting method. A few examples have a twin there with the same voters.
function other(method) {
  const target = new URL(el('method').querySelector('[value="'+method+'"]').dataset.url);
  const twins = {plurality:!!example.plurality,bloc:['first','chocolate'].includes(key),robin:['chocolate','pets'].includes(key),range:['lunch','dessert'].includes(key)};
  // The other single-winner Labs call the five friends of Runoff surprise friends.
  if (key === 'surprise' && method !== 'bloc') target.searchParams.set('scenario','friends');
  else if (twins[method]) target.searchParams.set('scenario',key);
  return target.href;
}
el('method').onchange = () => {
  const {value} = el('method');
  el('method').value = 'star';
  if (value !== 'star') location.assign(other(value));
};
// The earlier Lab opens in a new tab and counts the ballots that are on the screen here.
const keepForEarlier = (names,lotOrder,rows,ballot) => sessionStorage.setItem('star-lab-ballots',JSON.stringify({names,lotOrder,rows,ballot}));
for (const link of document.querySelectorAll('.mine')) link.onclick = () => keepForEarlier(example.names,example.lotOrder,castBallots(state).ballots);
const menu = el('more');
menu.onclick = ({target}) => { if (target.matches('a')) menu.open = false; };
addEventListener('pointerdown',({target}) => { from = null; if (!menu.contains(target)) menu.open = false; });
// A menu used with the mouse lets go of the keyboard after a choice, so that the one-letter keys work at once.
let clicked = null;
addEventListener('pointerdown',({target}) => { clicked = target.closest?.('select') ?? null; });
addEventListener('change',({target}) => { if (target === clicked) { target.blur(); startTyping(); } });
menu.onkeydown = event => {
  if (event.key !== 'Escape' || !menu.open) return;
  event.stopPropagation();
  more();
};
// M opens the menu, so Tab reaches its links. Closing it with a key goes back to the box you were in.
let from = null;
function more() {
  const top = menu.querySelector('summary');
  menu.open = !menu.open;
  if (menu.open) from = document.activeElement;
  (!menu.open && from?.isConnected && from.matches('.cell') ? from : top).focus();
}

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
el('choices').onchange = () => setChoices(Number(el('choices').value));
function setChoices(n) {
  // Shift and a number works everywhere, so it says why nothing happens.
  if (key !== 'blank') return tell('This scenario keeps its choices. In the Blank grid you can have 2 to 10.');
  if (n < 2) return tell('The grid can have 2 to 10 choices.');
  if (n === state.names.length) return;
  const {lost,...next} = resize(state,n);
  picked = null;
  commit(now => Object.assign(now,next));
  if (lost) tell('The grid has '+n+' choices now. Undo brings the others and their scores back.');
}
el('reset').onclick = () => { picked = example.reading ? 0 : null; commit(now => Object.assign(now,fresh())); tell('Back to the starting ballots. Undo brings your scores back.'); startTyping(); };
el('undo').onclick = undo;
el('help').onclick = () => el('how').showModal();
// T hides the text report and G hides the graph. T used to be H, and H still works.
// The other one gets the room, and the ballots stay where they are.
// The buttons that bring them back are in the part that still shows, or in the empty graph panel.
const flip = part => () => {
  const hidden = document.body.classList;
  el('show-'+part).hidden = !hidden.toggle('no-'+part);
  if (hidden.contains('no-graph') && !hidden.contains('no-text')) el('full').before(el('shows'));
  else el('glance').prepend(el('shows'));
  if (state) render();
};
const flipText = flip('text'), flipGraph = flip('graph'), flips = {text:flipText,graph:flipGraph};
el('show-text').onclick = flipText;
el('show-graph').onclick = flipGraph;
// Every scenario with what it shows. A choice opens here, and the ballots of the others stay as they are.
el('guide').onclick = () => {
  const ballotsIn = ({rows,arrivals = []}) => arrivals.length ? rows.length+' to '+(rows.length+arrivals.length) : rows.length;
  const go = name => event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    open(name);
    el('lessons').close();
    startTyping();
  };
  el('sequence').replaceChildren(h('tr',{},['Scenario','What it shows','Choices','Ballots'].map(text => h('th',{scope:'col'},text))),
    ...Object.entries(groups).flatMap(([label,keys]) => [h('tr',{},h('th',{class:'group',colspan:4,scope:'colgroup'},label)),...keys.map(name => {
      const {title,objective,names} = lessons[name], blank = name === 'blank';
      return h('tr',{'aria-current':name === key && 'true'},h('td',{},h('a',{href:'?scenario='+name,onclick:go(name)},title)),h('td',{},objective),
        h('td',{},blank ? fewest+' to '+most : names.length),h('td',{},blank ? 'Yours' : ballotsIn(lessons[name])));
    })]));
  el('lessons').showModal();
};
el('add-random').onclick = () => {
  const {ballots} = castBallots(state), isClear = scores => {
    const {winner,scoring_tiebreak,runoff_tiebreak} = count([...ballots,scores]);
    return winner && !scoring_tiebreak && !runoff_tiebreak;
  };
  const scores = randomClearBallot(example.names,state.ballots.length,isClear);
  commit(now => { now.voters.push(nextVoter(now.voters)); now.ballots.push(scores); });
  grid.end();
};
// W makes a small election where the choice with the most stars loses. It goes into the blank grid, so the scenarios keep
// their ballots. Your own names stay if there are three or more. Otherwise it has the usual three flavors.
function surprise() {
  const from = key === 'blank' ? null : example.title.split(' · ')[0];
  if (from) open('blank');
  const had = state.ballots.length, names = state.names.length > 2 && gridLink(state.names).hash ? state.names : flavorNames(3);
  const ballots = surpriseBallots(names,state.ballots);
  picked = null;
  // Out of the boxes, so that the up arrow is Undo.
  if (document.activeElement?.matches('.cell')) document.activeElement.blur();
  commit(now => Object.assign(now,{names,ballots,voters:ballots.map((_,i) => voterName(i))}));
  tell('A new runoff surprise. '+(from ? 'Your ballots in '+from+' are still there.' : had ? 'Undo brings the last ballots back.' : 'Press W for another one.'));
}
el('copy').onclick = async () => {
  const {at} = castBallots(state);
  try {
    await navigator.clipboard.writeText(copyTable(example.names,{ballots:at.map(i => state.ballots[i]),voters:at.map(i => state.voters[i])}));
    tell('Copied '+plural(at.length,'ballot')+'. Paste into Google Sheets or Excel.');
  } catch { tell('This browser did not allow copying.',true); }
};
const usualVoters = new Set(Array.from({length:2*maxBallots},(_,i) => voterName(i)));
async function copyLink() {
  const link = address(), {ballots,voters} = castBallots(state), own = link.includes('rows='), laid = /[?&](hide|equal|ballot)=/.test(link);
  try {
    await navigator.clipboard.writeText(link);
    for (const button of document.querySelectorAll('.copy-link')) button.textContent = 'Copied ✓';
    tell('Copied. The link opens '+(laid ? 'the Lab just as you see it.' : own ? 'the Lab with '+(ballots.length === 1 ? 'this ballot.' : 'these '+ballots.length+' ballots.') : 'this scenario.')
      +(own && voters.some(name => !usualVoters.has(name)) ? ' It includes the voters’ names.' : ''));
  } catch { tell('This browser did not allow copying.',true); }
}
const linkButton = () => h('button',{class:'copy-link',title:'Copy a link that opens the Lab just as you see it (L key)',onclick:copyLink},'Copy link');
addEventListener('resize',() => {
  if (!state || document.activeElement?.matches('input.rename')) return;
  grid.refit();
  render();
});
// Up and down go through the changes. With a ballot in plain words, they go from voter to voter.
const up = () => reading() ? read(-1) : undo(), down = () => reading() ? read(1) : forward();
// The one-letter keys. A key without anything to do says so.
const press = {a:about,b:flipBallot,n:() => grid.nextBlank(),d:() => grid.duplicate(),t:flipText,h:flipText,g:flipGraph,e:flipEqual,m:more,r:() => el('add-random').click(),s:startOver,w:surprise,c:copy,l:copyLink,f:report,'?':() => el('help').click()};
function about() {
  const page = scenarioLink(key);
  if (page) window.open(page,'_blank','noopener');
  else nothing('A','This scenario doesn’t have its own page.');
}
function startOver() {
  if (JSON.stringify(state.ballots) === JSON.stringify(example.rows)) nothing('S',key === 'blank' ? 'The grid is already empty.' : 'These are already the starting ballots.');
  else el('reset').click();
}
function copy() {
  if (el('copy').disabled) nothing('C','There are no ballots to copy yet.');
  else el('copy').click();
}
function report() {
  if (el('full').hidden) nothing('F','There are no ballots to report yet.');
  else el('full').click();
}
keyButtons(el('how'),{...press,'←':() => move(-1),'→':() => move(1),
  '↑':() => up() || nothing('↑',reading() ? 'This is the first voter.' : 'There’s nothing to undo.'),
  '↓':() => down() || nothing('↓',reading() ? 'This is the last voter.' : 'There’s nothing to bring back, and no ballot to add.')});
addEventListener('keydown',event => {
  if (document.querySelector('dialog[open]')) return;
  if (state && (event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'z') { event.preventDefault(); (event.shiftKey ? redo : undo)(); }
  if (event.key === 'Escape') {
    // A yellow notice goes first. The next Esc closes the open ballot.
    if (message?.box) {
      event.preventDefault();
      message = null;
      return showNote();
    }
    if (picked !== null) { picked = null; render(); }
    else if (document.activeElement.matches('.cell')) document.activeElement.blur();
  }
  // The grid has already used the arrows that move between score boxes.
  if (!state || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey && event.key.length > 1) return;
  const by = {ArrowLeft:-1,ArrowRight:1}[event.key], back = {ArrowUp:up,ArrowDown:down}[event.key], {target} = event, text = el('text');
  if (by && !target.closest('input,select:not(#scenario)')) {
    event.preventDefault();
    if (!event.repeat) move(by);
  }
  // Shift and a number sets how many choices the blank grid has, with 0 for 10. On a keyboard that needs Shift
  // to type a number, the number stays a score.
  const digit = event.shiftKey && !/^\d$/.test(event.key) && /^Digit(\d)$/.exec(event.code)?.[1];
  if (digit && (target.matches('.cell') || !target.closest('input,select'))) {
    event.preventDefault();
    if (!event.repeat) setChoices(Number(digit) || 10);
    return;
  }
  // One-letter keys also work in the score boxes. A menu or a name being typed keeps its letters.
  const run = press[event.key.toLowerCase()];
  if (run && (target.matches('.cell') || !target.closest('input,select'))) {
    event.preventDefault();
    if (!event.repeat) run();
  }
  // Up and down keep scrolling the text report after a click in it, and the page in a window too small for the whole Lab.
  const long = box => box.scrollHeight > box.clientHeight+1, scrolls = long(document.documentElement) || target === text && long(text);
  if (back && !event.repeat && !scrolls && !target.closest('input,select,#more') && back()) event.preventDefault();
});
// A table with its own heading row names the choices of an empty grid.
function pasteTable(text) {
  const found = key === 'blank' ? pastedHeading(text) : null, here = state.names.join('\n').toLowerCase();
  if (found?.error) return tell(found.error,true);
  if (!found || found.names.join('\n').toLowerCase() === here) return grid.paste(text);
  if (state.ballots.length) return tell('That table has other choices. Reset the grid, then paste it again.',true);
  const {names,table} = found, pasted = table ? readPaste(table,names) : {start:0,rows:[]}, {length} = pasted.rows ?? [];
  if (pasted.error) return tell(pasted.error,true);
  if (length > maxBallots) return tell('That would be '+length+' ballots. The limit is '+maxBallots+'. Nothing was pasted.',true);
  commit(now => Object.assign(now,{names},pasteRows({ballots:[],voters:[]},pasted,0,names)));
  tell('Pasted '+plural(names.length,'choice')+(length ? ' and '+plural(length,'ballot') : '')+'. Undo takes them back.');
}
addEventListener('paste',event => {
  if (document.querySelector('dialog[open]')) return;
  event.preventDefault();
  pasteTable(event.clipboardData.getData('text/plain'));
});

// The ballots in the link, read before the address changes. Another link in the same tab starts again.
const asked = new URLSearchParams(location.search), sent = linkedBallots(location.hash,lessons[asked.get('scenario')],maxBallots), layout = linkedLayout(location.search);
addEventListener('hashchange',() => location.reload());
const instead = earlierLab(location.search,location.hash,matchMedia('(max-width:700px)').matches);
if (instead) {
  if (sent?.ballots) keepForEarlier(sent.names,sent.lotOrder,castBallots(sent).ballots,layout.ballot);
  location.replace(sent?.ballots ? 'play-classic.html?ballots=mine' : instead);
} else try {
  if (!lessons[asked.get('scenario')]?.reading) lay(layout.hide);
  document.body.classList.toggle('equal-out',layout.noEqual);
  const response = await fetch(new URL('./counter.wasm?v=3',import.meta.url));
  if (!response.ok) throw new Error('counter '+response.status);
  tally = await counter(await response.arrayBuffer());
  const many = readChoices(location.search);
  open(asked.get('scenario') ?? (many && 'blank'));
  if (sent?.ballots) {
    Object.assign(state,{ballots:sent.ballots,voters:sent.voters,linked:true});
    render();
  } else if (sent) tell(sent.error,true);
  if (example.reading && asked.has('hide')) lay(layout.hide);
  picked = sent?.error ? null : castBallots(state).at[layout.ballot] ?? (example.reading ? 0 : null);
  if (picked !== null) render();
  if (key === 'blank' && many && Number(asked.get('choices')) !== many) tell('The blank grid takes '+fewest+' to '+most+' choices.');
  startTyping();
  window.started = true;
} catch (error) {
  console.error(error);
  if (!window.startAgain?.()) el('result').textContent = 'The Lab did not start. Reload the page.';
}
