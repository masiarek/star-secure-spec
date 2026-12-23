import {counter} from './engine.mjs';
import {explainRunoff, liveText, runoffStats, stars, tabulation, tabulatedText, winnerLabel} from './tabulation.mjs?v=19';
import {connectComparison} from './compare-view.mjs?v=9';
import {chartLines, choiceColor, drawBars, followBallot, voterNames} from './charts.mjs?v=1';
import {closedResults, examples, matchesStartingBallots, nextArrival, oppositeBallots, publishedBallots, randomBallot, tieExamples} from './scenarios.mjs?v=19';
import {practiceCount} from './tiebreaks.mjs?v=3';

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
// Keep the original shared advanced-report link on its ice cream example.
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
el('report').onclose = el('lessons').onclose = () => updateLink();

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
  followed = drawn = null;
  nameVoters();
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

// Start here brings in one named friend at a time, then leads on to Five friends.
function tryLabel() {
  const friend = nextArrival(example,seen);
  if (friend) return '＋ Add '+voterNames[seen]+' · '+friend.join(' · ');
  if (example.next) return (example.arrivals ? 'Next · ' : 'Compare with ')+examples[example.next].title.split(' · ')[0];
  return '＋ Add '+example.add.join(' · ');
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
  // Friends joining in order are part of the lesson, not an edit.
  const planned = example.arrivals ? {rows:publishedBallots(example).rows.slice(0,ballots.length)} : example;
  const original = originalRule && ballots.length >= example.rows.length && matchesStartingBallots(planned,ballots);
  const title = original ? example.title : example.title.split(' · ')[0]+(originalRule ? ' · Edited ballots' : ' · Custom tie rule');
  scenario.selectedOptions[0].text = title;
  el('advanced').disabled = false;
  el('advanced').onclick = () => openAdvanced(title,report);
  el('paired').hidden = !original || !example.plurality;
  el('references').hidden = example === localExample || !originalRule || !matchesStartingBallots(publishedBallots(examples[scenario.value]),ballots);
  el('tip').textContent = (original || example.arrivals ? '' : 'Original example · ') + example.tip;
  el('lesson').textContent = example.lesson;
  const [moreText,morePath] = example.more ?? [];
  el('more').hidden = !morePath;
  el('more').textContent = moreText ?? '';
  if (morePath) el('more').href = library+morePath;
  else el('more').removeAttribute('href');
  el('count').textContent = counted;
  showBalance(report);
  el('undo').disabled = !undoHistory.length;
  const full = counted >= 100;
  el('add').disabled = el('add-random').disabled = full;
  el('try').textContent = tryLabel();
  el('try').disabled = full && (!example.next || !!nextArrival(example,seen));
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
      pref.textContent = row[a] === row[b] ? 'Equal' : names[row[a]>row[b]?a:b];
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
  const parts = text.split(/(Recorded lot order · [^\n]+|RCV-IRV|\[Ranked Robin and Schulze\])/g);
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
  el('equation').textContent = plural(counted,'ballot')+' − '+equal+' with equal scores = '+plural(expressed,'preference');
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
  el('add').onclick = () => {
    addBallot(names.map(() => 0));
    el('score-'+(ballots.length-1)+'-0').focus();
  };
  el('add-random').onclick = () => addBallot(randomBallot(names));
  el('try').onclick = () => {
    const friend = nextArrival(example,seen);
    if (friend) addBallot([...friend]);
    else if (example.next) {
      scenario.value = example.next;
      reset();
    } else addBallot([...example.add]);
  };
  // A first visit starts with the picture. Older scenario links keep the text report.
  showView(initialReport === 'steps' || (!initialReport && scenario.value === 'one') ? 'steps' : 'text');
  reset(params.get('example') === 'tie');
  el('loading').hidden = true;
  el('show-text').disabled = el('show-charts').disabled = false;
  el('lab').hidden = scenario.disabled = el('reset').disabled = false;
  el('previous').disabled = el('next').disabled = false;
  if (location.hash === '#practice-file') {
    el('practice-file').open = true;
    el('practice-file').scrollIntoView({block:'center'});
  }
  if (location.hash === '#balance' && !el('balance').hidden) {
    el('balance').open = true;
    el('balance').scrollIntoView({block:'center'});
  }
  // Old report links still open the same scenario, with its live result or full count.
  connectComparison(countScores, () => ({
    names, rows:ballots, policy:tiePolicy(), title:scenario.selectedOptions[0].text
  }));
  if (!el('lessons').open && el('method-comparison').hidden) {
    if (initialReport === 'summary') updateLink('text');
    if (initialReport === 'advanced' || initialReport === 'data') el('advanced').click();
  }
} catch (err) {
  console.error(err);
  el('loading').textContent = 'Could not load the counter. Open this page over HTTP or HTTPS in a browser with WebAssembly enabled, then reload.';
}

// Build the full tabulation on demand from the current Rust result and scores.
function openAdvanced(title,report) {
  updateLink('advanced');
  const dialog = el('report');
  const details = el('details');
  details.replaceChildren();
  el('report-title').textContent = el('advanced').textContent;
  function add(tag, text, parent = details) {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }
  function table(headers, rows, parent) {
    const grid = add('div', '', parent);
    grid.className = 'grid';
    const table = add('table','',grid);
    table.setAttribute('aria-labelledby', parent.firstChild.id);
    if (headers[0] === 'Method') table.className = 'methods';
    grid.tabIndex = 0;
    const header = table.createTHead().insertRow();
    for (const title of headers) add('th', title, header).scope = 'col';
    const body = table.createTBody();
    for (const row of rows) {
      const tr = body.insertRow();
      add('th', row[0], tr).scope = 'row';
      for (const value of row.slice(1)) tr.insertCell().textContent = value;
    }
  }
  const sections = tabulation(title, report, ballots);
  const tools = add('div','');
  tools.className = 'line tools';
  const jump = add('select','',tools);
  jump.setAttribute('aria-label','Jump to report section');
  jump.add(new Option('Jump to section…',''));
  const download = add('a','Download .txt',tools);
  download.download = scenario.value+'_tabulated.txt';
  download.href = 'data:text/plain;charset=utf-8,'+encodeURIComponent(tabulatedText(sections));
  sections.forEach(({heading,blocks},i) => {
    const section = add('section','');
    const h = add('h3',heading,section);
    h.id = 'section-'+i;
    h.tabIndex = -1;
    jump.add(new Option(heading,h.id));
    for (const block of blocks) {
      if (Array.isArray(block)) table(block[0],block.slice(1),section);
      else add('p',block,section);
    }
  });
  jump.onchange = () => {
    if (!jump.value) return;
    const heading = el(jump.value);
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:'start'});
    jump.value = '';
  };
  const library = add('a','See tabulated examples in the STAR Voting Library');
  library.href = 'https://github.com/masiarek/star-voting-library/tree/b613fe3b8b9ac40ca82a7290f918a962031ad1e9/01_STAR/02_Examples/cases/cases_tabulated';
  library.target = '_blank';
  library.rel = 'noopener';
  dialog.showModal();
  dialog.scrollTop = details.scrollTop = 0;
}
