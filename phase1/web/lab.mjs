import {counter} from './engine.mjs?v=2';
import {explainRunoff, liveText, runoffStats, stars, winnerLabel} from './tabulation.mjs?v=31';
import {connectComparison} from './compare-view.mjs?v=39';
import {chartLines, choiceColor, drawBars, followBallot, voterNames} from './charts.mjs?v=22';
import {closedResults, examples, matchesStartingBallots, oppositeBallots, publishedBallots, randomClearBallot, storyTurn, tieExamples} from './scenarios.mjs?v=36';
import {practiceCount} from './tiebreaks.mjs?v=10';

const el = id => document.getElementById(id);
const plural = (n,unit) => n+' '+unit+(n===1?'':'s');
el('help').onclick = () => el('instructions').showModal();
el('guide').onclick = () => {
  el('lessons').showModal();
  el('lessons').scrollTop = 0;
  updateLink('guide');
};
let names, example, localExample;
const scenarioData = key => key === 'file' ? localExample : examples[key];
// Each ballot keeps its voter through edits, removal and Undo.
let tally, ballots, voters, seen, tieMode, draw;
let followed = null, drawn = null;
const undoHistory = [];
const scenario = el('scenario');
const library = 'https://masiarek.github.io/star-voting-library/';
const libraryPages = '01_STAR/02_Examples/voting_lab/cases/cases_pages/';

for (const [key, item] of Object.entries(examples)) {
  scenario.add(new Option(item.title, key));
}

const params = new URLSearchParams(location.search);
const initialReport = params.get('report');
// Paired examples share a lesson key, never the learner’s ballots.
el('method').onchange = () => {
  const option = el('method').selectedOptions[0];
  if (option.value==='star') return;
  const target = new URL(option.dataset.url ?? el('lab-'+option.value).href);
  if ((option.value === 'plurality' && example?.plurality) ||
      (option.value === 'robin' && ['chocolate','pets'].includes(scenario.value)) ||
      (option.value === 'range' && ['lunch','dessert'].includes(scenario.value))) {
    target.searchParams.set('scenario',scenario.value);
  }
  if (el('show-charts').getAttribute('aria-pressed') === 'true') target.searchParams.set('report','steps');
  el('method').value = 'star';
  location.assign(target);
};
// The full report is gone. Its original shared link still opens the ice cream example.
const requested = params.get('scenario') ?? (initialReport === 'advanced' ? 'surprise' : null);
if (Object.hasOwn(examples,requested)) scenario.value = requested;
if (params.get('guide') === 'scenarios') el('guide').click();

// WebKit limits history writes during rapid repeats. Keep the count immediate
// and combine bursts into one address update for the most recent selection.
let pendingLink, lastLink = -Infinity;
function shareLink(url) {
  clearTimeout(pendingLink);
  // A queued change of scenario must not overwrite newer comparison navigation.
  url.hash = location.hash === '#balance' && scenario.value !== 'surprise' ? '' : location.hash;
  if (url.href === location.href) return;
  const wait = 125 - (performance.now() - lastLink);
  if (wait > 0) {
    pendingLink = setTimeout(() => shareLink(url),wait);
    return;
  }
  history.replaceState(null,'',url);
  lastLink = performance.now();
}

// Links reopen the selected example and view. Only the tab holds edited scores.
function updateLink(kind = el('transcript').hidden ? 'steps' : 'text') {
  if (scenario.disabled) return;
  const url = new URL(location.href);
  if (scenario.value === 'file') url.searchParams.delete('scenario');
  else url.searchParams.set('scenario',scenario.value);
  if (example === scenarioData(scenario.value)) url.searchParams.delete('example');
  if (kind === 'guide') url.searchParams.set('guide','scenarios');
  else {
    url.searchParams.delete('guide');
    url.searchParams.set('report',kind);
  }
  shareLink(url);
}
el('lessons').onclose = () => updateLink();

function color(label) {
  return choiceColor(names,label);
}

function neighbor(step) {
  return (scenario.selectedIndex + step + scenario.length) % scenario.length;
}

// Validate into a separate draft. A failed check, Cancel or a stale file read
// must never replace an edit, a scenario or its Undo history.
const picker = el('practice-picker');
const sample = examples.snacks;
el('sample-file').href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(
  ['voting_method: STAR','num_winners: 1','ballots: |-',
    ...[sample.names,...sample.rows].map(row => '  '+row.join(','))].join('\n')+'\n'
);
let pendingFile;
function clearFile() {
  picker.value = '';
  pendingFile = null;
  el('file-actions').hidden = true;
  el('file-check').textContent = '';
  el('file-check').removeAttribute('data-error');
}
el('cancel-file').onclick = () => { clearFile(); picker.focus(); };
picker.onchange = async () => {
  const file = picker.files[0];
  pendingFile = null;
  el('file-actions').hidden = true;
  const status = el('file-check');
  status.removeAttribute('data-error');
  if (!file) return clearFile();
  status.textContent = 'Checking all rows…';
  try {
    const {readPractice} = await import('./practice-file.mjs?v=2');
    const {choices,rows,draw:order} = await readPractice(file,'lab');
    if (picker.files[0] !== file) return;
    // Check the same WASM boundary as edits, before changing the live editor.
    countScores(choices,rows,order ? {rule:'STAR',lot_order:order} : {rule:'STOP'});
    pendingFile = {
      title:'Practice file · Starting ballots', names:choices, rows,
      lotOrder:order ?? choices, initialTieMode:order ? 'draw' : 'stop',
      objective:'Explore the scores in your file. Reloading clears this local example.',
      tip:'Practice file', lesson:'Change one score, then check who advances and who wins. Use Undo to reverse the edit.',
      add:choices.map((_,i) => i === 0 ? 5 : 0)
    };
    status.textContent = 'Ready to load '+plural(rows.length,'ballot')+' for '+choices.join(', ')+'. '+
      (order ? 'The final tie draw lists '+order.join(', ')+' in that order.' :
        'No draw was supplied. The Lab will stop at a tie that needs a decision. You can change this in Tiebreak settings.');
    el('file-actions').hidden = false;
  } catch (error) {
    if (picker.files[0] !== file) return;
    status.setAttribute('data-error','');
    status.textContent = (error.constructor === Error ? error.message : 'Could not read the practice file. Check the format and try again.')+
      ' Your current ballots are unchanged.';
    picker.value = '';
  }
};
el('load-file').onclick = () => {
  if (!pendingFile) return;
  localExample = pendingFile;
  if (!scenario.querySelector('[value="file"]')) scenario.add(new Option(localExample.title,'file'));
  scenario.value = 'file';
  reset();
  el('practice-file').open = false;
  el('rows').closest('.grid').scrollTop = 0;
  el('score-0-0').focus({preventScroll:true});
  el('editor').scrollIntoView({block:'start'});
};

function reset(replay = false) {
  clearFile();
  undoHistory.length = 0;
  el('sums').open = false;
  el('live-text').scrollTop = 0;
  example = (replay && tieExamples[scenario.value]) || scenarioData(scenario.value);
  for (const option of scenario.options) option.text = scenarioData(option.value).title;
  updateLink();
  document.querySelector('#newer a').href = 'play.html'+(example === localExample ? '' : '?scenario='+scenario.value);
  const position = scenario.selectedIndex + 1;
  el('position').textContent = position+' of '+scenario.length;
  el('objective').textContent = example.objective;
  el('references').open = false;
  const result = closedResults(example.betterVotingId);
  el('bettervoting').hidden = !result;
  if (result) el('bettervoting').href = result;
  else el('bettervoting').removeAttribute('href');
  el('public-note').textContent = example.publicNote ?? 'Both reports use the starting ballots.';
  if (example === localExample) el('hastings').removeAttribute('href');
  else el('hastings').href = library+(example.libraryPath ?? libraryPages+example.libraryCase)+'.html#what-the-engine-says';
  el('previous').title = 'Previous · '+scenario.options[neighbor(-1)].label;
  el('next').title = 'Next · '+scenario.options[neighbor(1)].label;
  names = example.names;
  ballots = structuredClone(example.rows);
  voters = [];
  seen = 0;
  drawn = null;
  nameVoters();
  followed = voters[example.follow]?.id ?? null;
  el('tie-settings').open = false;
  restoreDraw();
  el('draw-positions').replaceChildren(...names.map((_,i) => {
    const label = document.createElement('label');
    label.textContent = ['First','Second','Third','Fourth','Fifth'][i];
    const select = document.createElement('select');
    for (const name of names) select.add(new Option(name,name));
    select.onchange = () => edit(() => {
      const j = draw.indexOf(select.value);
      [draw[i],draw[j]] = [draw[j],draw[i]];
    });
    label.append(select);
    return label;
  }));
  el('headings').replaceChildren();
  for (const label of [example === localExample ? '#' : 'Voter', ...names, 'Prefers', '']) {
    const th = document.createElement('th');
    th.textContent = label;
    if (!label) th.setAttribute('aria-label','Remove');
    el('headings').append(th);
  }
  if (example.plurality) {
    const link = new URL(el('method').querySelector('[value="plurality"]').dataset.url);
    link.searchParams.set('scenario',scenario.value);
    el('compare-plurality').href = link;
    el('comparison').textContent = example.plurality;
  }
  render();
}

function edit(change) {
  undoHistory.push(structuredClone({ballots,voters,seen,tieMode,draw}));
  if (undoHistory.length > 100) undoHistory.shift();
  change();
  nameVoters();
  render();
}

// New ballots join at the end. A name is never handed to a second person.
function nameVoters() {
  voters.length = Math.min(voters.length,ballots.length);
  while (voters.length < ballots.length) {
    voters.push({id:seen, name:example === localExample ? '' : voterNames[seen] ?? ''});
    seen++;
  }
}

function addBallot(scores) {
  edit(() => ballots.push(scores));
  const grid = el('rows').closest('.grid');
  grid.scrollTop = grid.scrollHeight;
}

// Would the count name a winner without a tiebreak if this ballot joined?
function isClear(scores) {
  const {winner,scoring_tiebreak,runoff_tiebreak} = countScores(names,[...ballots,scores],tiePolicy());
  return winner && !scoring_tiebreak && !runoff_tiebreak;
}

// Phones use this layout. Use the same questions, answers and stopping points
// as the main Lab, but leave practice files and alternate tie replays independent.
function drawLesson(turn, full) {
  const button = el('try'), guided = example === examples[scenario.value];
  const openLesson = key => { scenario.value = key; reset(); scenario.scrollIntoView({block:'nearest'}); };
  const compare = el('compare-lesson');
  compare.hidden = !turn?.compare;
  if (turn?.compare) {
    compare.textContent = 'Compare with '+examples[turn.compare].title.split(' · ')[0];
    compare.onclick = () => openLesson(turn.compare);
  }
  const arrival = el('arrival');
  arrival.hidden = !turn?.step;
  arrival.textContent = turn?.step ? voterNames[seen-1]+'’s ballot is in the table above.' : '';
  el('tip').textContent = turn ? turn.tip : guided ? 'Your own count' : example.tip;
  el('lesson').textContent = turn ? turn.lesson : guided
    ? 'Explore your result. Use Undo to go back one change or Reset to start the example again.' : example.lesson;
  button.hidden = guided ? !turn || !!turn.pending : example.follow !== undefined;
  // The phone layout has no blank grid. Continue with the first advanced lesson.
  const next = turn?.next === 'blank' ? 'second' : turn?.next;
  if (turn?.next === 'blank') arrival.textContent += ' You’ve finished the basics.';
  if (button.hidden) {
    button.textContent = '';
    button.onclick = null;
    return;
  }
  const scores = guided ? turn.scores : example.add;
  button.disabled = !!scores && full;
  if (scores) {
    button.textContent = '＋ Add '+(guided ? voterNames[seen]+' · ' : '')+scores.join(' · ');
    button.onclick = () => addBallot([...scores]);
  } else if (next && examples[next]) {
    button.textContent = 'Next · '+examples[next].title.split(' · ')[0];
    button.onclick = () => openLesson(next);
  } else {
    button.textContent = 'Why these scenarios?';
    button.onclick = () => el('guide').click();
  }
}

function restoreDraw() {
  tieMode = example.initialTieMode ?? 'draw';
  draw = [...example.lotOrder];
}

function tiePolicy() {
  if (tieMode === 'stop') return {rule:'STOP'};
  if (tieMode === 'column') return {rule:'STAR'};
  return {rule:'STAR',lot_order:draw};
}

function countScores(names, ballots, policy = {rule:'STAR'}) {
  const record = {
    setup: {election:'demo', candidates:names, tie_policy:policy},
    attempts: ballots.map((scores,i) => ({id:'B'+i, state:'CAST', scores}))
  };
  return practiceCount(tally(record),ballots);
}

const pairedIceCream = {rows:[...examples.surprise.rows,...oppositeBallots]};
for (const [i,name] of examples.surprise.names.entries()) {
  const row = el('opposite-scores').insertRow();
  const label = document.createElement('th');
  label.scope = 'row';
  label.textContent = name;
  row.append(label);
  const [a,b] = oppositeBallots.map(ballot => ballot[i]);
  for (const value of [a,b,a+b]) row.insertCell().textContent = value;
}

function showBalance(report) {
  const box = el('balance');
  box.hidden = example !== examples.surprise;
  if (box.hidden) {
    box.open = false;
    return;
  }
  const start = matchesStartingBallots(example,ballots);
  const paired = matchesStartingBallots(pairedIceCream,ballots);
  const button = el('add-opposites');
  button.disabled = !start && !paired;
  button.textContent = paired ? 'Remove both ballots' : 'Add both ballots';
  button.onclick = () => edit(() => {
    if (paired) ballots.splice(-2);
    else ballots.push(...structuredClone(oppositeBallots));
  });
  const result = el('balance-result');
  if (paired) {
    const [chocolate,vanilla] = report.preferences;
    result.textContent = 'Every flavor gains 5 stars. Each finalist gains one runoff vote. Vanilla wins '+
      vanilla+'–'+chocolate+', still by one vote.';
  } else {
    result.textContent = start ? '' : 'This experiment uses the five starting ballots. Undo your changes or choose Reset to start over.';
  }
}

function render() {
  const report = countScores(names,ballots,tiePolicy());
  const {counted, finalists} = report;
  const originalRule = tieMode === (example.initialTieMode ?? 'draw') && draw.every((name,i) => name === example.lotOrder[i]);
  el('tie-mode').value = tieMode;
  el('tie-rule-note').textContent = {
    draw:'If the STAR tests still leave a tie, the first tied name in this list takes priority.',
    column:'If the STAR tests still leave a tie, use the leftmost tied name. This practice fallback uses no draw.',
    stop:'If too many choices tie for the last finalist spot or the runoff ties, leave the result open.'
  }[tieMode];
  el('draw-settings').hidden = tieMode !== 'draw';
  el('draw-positions').querySelectorAll('select').forEach((select,i) => select.value = draw[i]);
  el('restore-draw').disabled = originalRule;
  const usual = seen === ballots.length && voters.every(({id},i) => i === id);
  const turn = example === examples[scenario.value] && originalRule && usual ? storyTurn(scenario.value,ballots) : null;
  const original = originalRule && matchesStartingBallots(example,ballots);
  const title = original || turn ? example.title : example.title.split(' · ')[0]+(originalRule ? ' · Edited ballots' : ' · Custom tie rule');
  scenario.selectedOptions[0].text = title;
  el('paired').hidden = !original || !example.plurality;
  el('references').hidden = example === localExample || !originalRule || !matchesStartingBallots(publishedBallots(examples[scenario.value]),ballots);
  const [moreText,morePath] = example.more ?? [];
  el('more').hidden = !morePath;
  el('more').textContent = moreText ?? '';
  if (morePath) el('more').href = library+morePath;
  else el('more').removeAttribute('href');
  el('count').textContent = counted;
  showBalance(report);
  el('undo').disabled = !undoHistory.length;
  const full = counted >= 100;
  el('add-random').disabled = full;
  drawLesson(turn,full);
  const focus = document.activeElement.id;
  el('rows').replaceChildren();
  ballots.forEach((row,i) => {
    const tr = el('rows').insertRow();
    const {id,name:person} = voters[i];
    const voter = document.createElement('button');
    voter.id = 'voter-'+id;
    voter.className = 'voter';
    const number = document.createElement('small');
    number.textContent = i+1;
    voter.append(number,person ? ' '+person : '');
    voter.title = 'Follow this ballot';
    voter.setAttribute('aria-label','Follow ballot '+(i+1)+(person ? ', '+person : ''));
    voter.setAttribute('aria-pressed',String(followed === id));
    voter.onclick = () => { followed = followed === id ? null : id; render(); };
    tr.insertCell().append(voter);
    tr.classList.toggle('followed',followed === id);
    row.forEach((value,j) => {
      const select = document.createElement('select');
      select.id = 'score-'+i+'-'+j;
      select.setAttribute('aria-label', 'Ballot '+(i+1)+' '+names[j]);
      for (let n=5;n>=0;n--) {
        const label = n === 0 ? '0  Worst' : n+'  '+'★'.repeat(n)+(n === 5 ? '  Best' : '');
        select.add(new Option(label,n,false,n===value));
      }
      select.onchange = () => edit(() => row[j] = Number(select.value));
      // Keep the closed score compact while the native menu shows the full scale.
      const control = document.createElement('span');
      control.className = 'score';
      const number = document.createElement('span');
      number.setAttribute('aria-hidden','true');
      number.textContent = value;
      control.append(number,select);
      tr.insertCell().append(control);
    });
    const pref = tr.insertCell();
    if (finalists) {
      const [a,b] = finalists.map(name => names.indexOf(name));
      pref.textContent = row[a] === row[b] ? 'Equal Support' : names[row[a]>row[b]?a:b];
      pref.className = color(pref.textContent);
    } else pref.textContent = '—';
    const remove = document.createElement('button');
    remove.textContent = '×';
    remove.id = 'remove-'+i;
    remove.title = 'Remove '+(person ? person+'’s ballot' : 'ballot '+(i+1));
    remove.setAttribute('aria-label',remove.title);
    remove.onclick = () => edit(() => { ballots.splice(i,1); voters.splice(i,1); });
    tr.insertCell().append(remove);
  });
  if (focus) el(focus)?.focus({preventScroll:true});
  const chosen = voters.findIndex(v => v.id === followed);
  const note = el('follow');
  note.hidden = chosen < 0;
  if (chosen >= 0) note.textContent = followBallot(report,ballots[chosen],voters[chosen].name || 'Ballot '+(chosen+1));

  updateWalkthrough(title,report);
}

// Leave room for one more voter, so adding a ballot extends the bars in place.
// Start here leaves room for every friend, so its bars grow into Five friends.
function showBars(report) {
  const {starLines,voteLines} = chartLines(report,ballots,voters,publishedBallots(example).rows.length+1);
  const animate = drawn === example;
  drawBars(el('point-bars'),starLines,animate);
  drawBars(el('vote-bars'),voteLines,animate);
  drawn = example;
  const on = voters.some(v => v.id === followed);
  for (const id of ['point-bars','vote-bars']) {
    el(id).classList.toggle('following',on);
    for (const piece of el(id).querySelectorAll('.piece')) piece.classList.toggle('chosen',on && piece.dataset.id === String(followed));
  }
}

// Both views use the same editor and Undo history.
const walkthrough = el('walkthrough');
el('show-charts').onclick = () => showView('steps');
el('show-text').onclick = () => showView('text');

function showView(kind) {
  const text = kind === 'text';
  walkthrough.classList.toggle('text', text);
  el('show-charts').setAttribute('aria-pressed',String(!text));
  el('show-text').setAttribute('aria-pressed',String(text));
  el('charts').hidden = el('math').hidden = text;
  el('transcript').hidden = !text;
  updateLink(kind);
}

// Leave the text download identical to what the reader sees.
function showReportText(node, text) {
  const parts = text.split(/(The order drawn in advance decides\.\n[^\n]+|RCV-IRV|\[Ranked Robin and Schulze\])/g);
  node.replaceChildren(...parts.map((part,i) => {
    if (i % 2 === 0) return part;
    if (part === '[Ranked Robin and Schulze]') {
      const link = document.createElement('a');
      const pets = scenario.value === 'pets' && !el('references').hidden;
      link.href = library+(pets ? 'method_comparisons/pet_poll_four_methods/index.html#why-schulze-chooses-cat'
        : 'method_comparisons/robin_star/index.html');
      link.textContent = part;
      link.title = pets ? 'See how the 22 pet ballots compare in the STAR Voting Library' : 'Compare the rules in the STAR Voting Library';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      return link;
    }
    if (part === 'RCV-IRV') {
      const link = document.querySelector('.method-cards .rcv-name').cloneNode(false);
      link.textContent = part;
      return link;
    }
    const draw = document.createElement('strong');
    draw.className = 'draw';
    draw.textContent = part;
    return draw;
  }));
}

function explainTie(report) {
  const {winner,finalists,tiebreaks} = report;
  const steps = [];
  if (tiebreaks.scoring.length) {
    steps.push(...tiebreaks.scoring,finalists.join(' and ')+' advance to the runoff.');
  }
  steps.push(...explainRunoff(report,ballots));
  el('tie-title').textContent = report.decidedBy ? 'Why did '+winner+' win?' : 'How did the finalists advance?';
  el('tie-steps').replaceChildren(...steps.map(line => {
    const p = document.createElement('p');
    p.textContent = line;
    return p;
  }));
  el('tie-help').showModal();
  el('tie-help').scrollTop = 0;
}

function showOutcome(node, text, report) {
  if (!report.decidedBy) return showReportText(node,text);
  const label = winnerLabel(report);
  const at = text.lastIndexOf(label);
  const link = document.createElement('button');
  link.className = 'tie-link';
  link.textContent = label;
  link.title = 'What broke the tie?';
  link.setAttribute('aria-label',label+' · Explain this tiebreak');
  link.setAttribute('aria-haspopup','dialog');
  link.setAttribute('aria-controls','tie-help');
  link.onclick = () => explainTie(report);
  showReportText(node,text.slice(0,at));
  node.append(link,text.slice(at+label.length));
}

function updateWalkthrough(title,report) {
  const {counted,scores,finalists,preferences,tiebreaks,winner} = report;
  const stats = runoffStats(report);
  el('scale').textContent = counted
    ? 'Each choice can earn up to '+stars(counted*5)+(counted===1?' on one ballot.':' across '+counted+' ballots.')
    : 'Give each choice 0 to 5 stars per ballot.';
  const [x,y] = preferences ?? [];
  const outcome = !counted ? 'No ballots' : !finalists ? 'Finalist tie' : !winner ? 'Runoff tie '+x+'–'+y : winnerLabel(report)+
    (report.decidedBy ? '' : ' '+Math.max(x,y)+'–'+Math.min(x,y));
  showOutcome(el('walk-title'),outcome,report);
  el('tie-info').hidden = !tiebreaks;
  el('explain-tie').onclick = () => explainTie(report);
  for (const round of ['scoring','runoff']) {
    const lines = tiebreaks?.[round] ?? [];
    el(round+'-tie').hidden = !lines.length;
    showReportText(el(round+'-tie'),lines.join('\n'));
  }
  // Percentages and the halfway marks say nothing about a single ballot.
  walkthrough.classList.toggle('guided',!!example.arrivals);
  walkthrough.classList.toggle('solo',!!example.arrivals && counted === 1);
  const text = liveText(title,report,ballots,scenario.value === 'pets');
  showOutcome(el('live-text'),text,report);
  el('save-text').href = 'data:text/plain;charset=utf-8,'+encodeURIComponent(text);
  el('save-text').download = scenario.value+'_live.txt';
  el('sums').hidden = !counted;
  el('equations').replaceChildren(...names.map((name,i) => {
    const line = document.createElement('p');
    line.textContent = name+' · '+ballots.map(row=>row[i]).join(' + ')+' = '+stars(scores[i]);
    return line;
  }));
  showBars(report);
  el('score-note').textContent = finalists ? finalists.join(' and ')+' advance.' :
    counted ? 'The stop rule leaves a finalist spot tied.' : 'Add a ballot to start the count.';
  el('shares').replaceChildren();
  el('math-title').textContent = stats ? 'Runoff math' : counted ? 'Finalist tie' : 'Try a first ballot';
  el('math').querySelector('.grid').hidden = !stats;
  if (!stats) {
    el('vote-rule').textContent = 'No runoff. The count needs two finalists.';
    el('vote-note').textContent = '';
    el('equation').textContent = counted ? 'Choose STAR under Tiebreak settings to continue.' :
      'Give your favorite 5 stars and your next choice 3 to see how one ballot counts.';
    el('majority').textContent = '';
    return;
  }
  const {expressed,equal,majority,rows} = stats;
  el('vote-rule').textContent = 'Each ballot is one vote for the finalist it gave more stars. The same score for both finalists shows equal support.';
  el('vote-note').textContent = expressed
    ? 'The marks in the middle show 50% of '+plural(expressed,'preference')+'.' : 'No ballot favored either finalist.';
  el('equation').textContent = plural(counted,'ballot')+' − '+equal+' with Equal Support = '+plural(expressed,'preference');
  el('majority').textContent = expressed
    ? 'Majority · '+plural(majority,'vote')+(report.decidedBy ? ' · Neither finalist reached it' : '')
    : 'Majority and preference shares are unavailable.';
  el('all-label').textContent = '% of '+plural(counted,'ballot');
  el('expressed-label').textContent = '% of '+plural(expressed,'preference');
  for (const [name,...values] of rows) {
    const row = el('shares').insertRow();
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = name;
    row.append(label);
    for (const value of values) row.insertCell().textContent = value;
    if (name === winner) row.className = 'winner';
  }
}

try {
  const response = await fetch(new URL('./counter.wasm?v=3',import.meta.url));
  if (!response.ok) throw new Error(response.status);
  tally = await counter(await response.arrayBuffer());
  // The new Lab sends the ballots on its screen here for the comparison and the tie rules.
  const sent = params.get('ballots') === 'mine' && JSON.parse(sessionStorage.getItem('star-lab-ballots'));
  if (sent) {
    // A small screen opens the same ballot as the desktop link. This layout
    // numbers the rows, so don't rely on a particular name being present.
    const follow = Number.isInteger(sent.ballot) && sent.rows[sent.ballot] ? sent.ballot : undefined;
    localExample = {
      title:'Your ballots · From the Lab', names:sent.names, rows:sent.rows, lotOrder:sent.lotOrder, follow,
      objective:'Compare methods or tie rules with the ballots you had on screen.',
      tip:'Your ballots from the Lab', lesson:follow === undefined ? 'Changes here stay in this tab. Your other tab keeps its own ballots.'
        : 'Select a row number to follow that ballot through both rounds. Edit a score to see what changes.',
      add:sent.names.map((_,i) => i === 0 ? 5 : 0)
    };
    scenario.add(new Option(localExample.title,'file'));
    scenario.value = 'file';
  }
  scenario.onchange = el('reset').onclick = () => reset();
  for (const [id,step] of [['previous',-1],['next',1]]) {
    el(id).onclick = () => {
      scenario.selectedIndex = neighbor(step);
      reset();
    };
  }
  el('undo').onclick = () => { ({ballots,voters,seen,tieMode,draw} = undoHistory.pop()); render(); };
  el('tie-mode').onchange = () => edit(() => tieMode = el('tie-mode').value);
  el('restore-draw').onclick = () => edit(restoreDraw);
  el('add-random').onclick = () => addBallot(randomClearBallot(names,seen,isClear));
  // A first visit starts with the picture. Older scenario links keep the text report.
  showView(initialReport === 'steps' || (!initialReport && scenario.value === 'one') ? 'steps' : 'text');
  reset(params.get('example') === 'tie');
  el('loading').hidden = true;
  el('show-text').disabled = el('show-charts').disabled = false;
  el('lab').hidden = scenario.disabled = el('reset').disabled = false;
  el('previous').disabled = el('next').disabled = false;
  for (const id of ['practice-file','tie-settings']) if (location.hash === '#'+id) {
    el(id).open = true;
    el(id).scrollIntoView({block:'center'});
  }
  if (location.hash === '#balance' && !el('balance').hidden) {
    el('balance').open = true;
    el('balance').scrollIntoView({block:'center'});
  }
  // Old report links still open the same scenario, with its live result or the method comparison.
  connectComparison(countScores, () => ({
    names, rows:ballots, policy:tiePolicy(), title:scenario.selectedOptions[0].text
  }));
  if (!el('lessons').open && el('method-comparison').hidden) {
    if (initialReport === 'summary') updateLink('text');
    if (initialReport === 'advanced' || initialReport === 'data') {
      updateLink();
      location.hash = 'compare';
    }
  }
  window.started = true;
} catch (err) {
  console.error(err);
  if (!window.startAgain?.()) el('loading').textContent = 'Could not load the counter. Open this page over HTTP or HTTPS in a browser with WebAssembly enabled, then reload.';
}
