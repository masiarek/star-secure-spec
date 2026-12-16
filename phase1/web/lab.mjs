import {counter} from './engine.mjs';

import {examples} from './scenarios.mjs';

const el = id => document.getElementById(id);
el('help').onclick = () => el('instructions').showModal();
let names, example;
let tally, ballots;
const history = [];
const scenario = el('scenario');

for (const [key, item] of Object.entries(examples)) {
  scenario.add(new Option(item.title, key));
}

function color(label) {
  return 'choice-'+names.indexOf(label);
}

function reset() {
  history.length = 0;
  example = examples[scenario.value];
  names = example.names;
  ballots = structuredClone(example.rows);
  el('headings').replaceChildren();
  for (const label of ['#', ...names, 'Prefers', '']) {
    const th = document.createElement('th');
    th.textContent = label;
    if (!label) th.setAttribute('aria-label','Remove');
    el('headings').append(th);
  }
  el('tip').textContent = example.tip;
  el('try').textContent = example.next
    ? 'Load '+examples[example.next].title+' →'
    : '＋ Add '+example.add.join(' · ');
  render();
}

function edit(change) {
  history.push(structuredClone(ballots));
  if (history.length > 100) history.shift();
  change();
  render();
}

function render() {
  const record = {
    setup: {election:'demo', candidates:names},
    attempts: ballots.map((scores,i) => ({id:'B'+i, state:'CAST', scores}))
  };
  const {winner, counted, finalists, preferences, scores} = tally(record);
  el('lesson').textContent = (history.length ? 'Original example · ' : '') + example.lesson;
  el('count').textContent = counted;
  el('undo').disabled = !history.length;
  el('add').disabled = counted >= 100;
  const focus = document.activeElement.id;
  el('rows').replaceChildren();
  ballots.forEach((row,i) => {
    const tr = el('rows').insertRow();
    tr.insertCell().textContent = i+1;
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
    remove.setAttribute('aria-label','Remove ballot '+(i+1));
    remove.onclick = () => edit(() => ballots.splice(i,1));
    tr.insertCell().append(remove);
  });
  if (focus) el(focus)?.focus({preventScroll:true});

  el('winner').textContent = winner ? winner+' wins' :
    !counted ? 'No ballots' : finalists ? 'Runoff tie' : 'Finalist tie';
  el('why').textContent = winner
    ? Math.max(...preferences.slice(0,2))+' to '+Math.min(...preferences.slice(0,2))+' in the runoff'
    : !counted ? 'Add a ballot to get started.' : finalists
      ? 'Both finalists have the same number of votes.'
      : 'A tie prevents choosing two finalists.';
  bars('scores', names, scores, counted*5);
  if (finalists) bars('runoff', [...finalists,'Equal'], preferences, counted);
  else el('runoff').textContent = 'Waiting for two finalists.';
  el('try').disabled = !example.next && counted >= 100;
}

function bars(id, labels, values, max) {
  el(id).replaceChildren();
  labels.forEach((name,i) => {
    const line = document.createElement('div');
    line.className = 'bar '+color(name);
    const track = document.createElement('div');
    const fill = document.createElement('div');
    fill.style.width = (max ? values[i]/max*100 : 0)+'%';
    track.append(fill);
    line.append(name,track,String(values[i]));
    el(id).append(line);
  });
}

try {
  const response = await fetch(new URL('./counter.wasm',import.meta.url));
  if (!response.ok) throw new Error(response.status);
  tally = await counter(await response.arrayBuffer());
  scenario.onchange = el('reset').onclick = reset;
  el('undo').onclick = () => { ballots = history.pop(); render(); };
  el('add').onclick = () => {
    edit(() => ballots.push(names.map(() => 0)));
    el('score-'+(ballots.length-1)+'-0').focus();
  };
  el('try').onclick = () => {
    if (example.next) {
      scenario.value = example.next;
      reset();
    } else edit(() => ballots.push([...example.add]));
  };
  reset();
  el('loading').hidden = true;
  el('lab').hidden = scenario.disabled = el('reset').disabled = false;
} catch (err) {
  console.error(err);
  el('loading').textContent = 'Could not load the counter. Open this page over HTTP or HTTPS in a browser with WebAssembly enabled, then reload.';
}
