import {counter} from './engine.mjs';

const el = id => document.getElementById(id);
const names = ['Ash', 'Birch', 'Cedar'];
const examples = [
  [[5,0,0],[5,4,1],[5,4,1],[0,5,2],[0,5,2]],
  [[5,4,0],[5,4,0],[0,3,0]],
  [[5,5,0],[5,5,0],[0,1,0]],
  []
];
let tally, ballots;
const history = [];
const scenario = el('scenario');

function reset() {
  history.length = 0;
  ballots = structuredClone(examples[scenario.selectedIndex]);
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
      for (let n=0;n<=5;n++) select.add(new Option(n,n,false,n===value));
      select.onchange = () => edit(() => row[j] = Number(select.value));
      tr.insertCell().append(select);
    });
    const pref = tr.insertCell();
    if (finalists) {
      const [a,b] = finalists.map(name => names.indexOf(name));
      pref.textContent = row[a] === row[b] ? 'Equal' : names[row[a]>row[b]?a:b];
      pref.className = pref.textContent;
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
  const compare = [1,2].includes(scenario.selectedIndex);
  el('tip').textContent = compare ? 'Same points, different winner' : 'Try a Birch ballot';
  el('lesson').textContent = compare
    ? 'Switch between the original examples. Both give Ash 10 and Birch 11. Watch the first two preferences.'
    : 'Add a ballot scoring only Birch 5 points. From the original example, one ties the runoff and two flip the winner.';
  el('try').textContent = compare ? 'Load example '+(scenario.selectedIndex===1?'B':'A')+' →' : '＋ Add 0 · 5 · 0';
  el('try').disabled = !compare && counted >= 100;
}

function bars(id, labels, values, max) {
  el(id).replaceChildren();
  labels.forEach((name,i) => {
    const line = document.createElement('div');
    line.className = 'bar '+name;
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
    edit(() => ballots.push([0,0,0]));
    el('score-'+(ballots.length-1)+'-0').focus();
  };
  el('try').onclick = () => {
    if ([1,2].includes(scenario.selectedIndex)) {
      scenario.selectedIndex = 3-scenario.selectedIndex;
      reset();
    } else edit(() => ballots.push([0,5,0]));
  };
  reset();
  el('loading').hidden = true;
  el('lab').hidden = scenario.disabled = el('reset').disabled = false;
} catch (err) {
  console.error(err);
  el('loading').textContent = 'Could not load the counter. Open this page over HTTP or HTTPS in a browser with WebAssembly enabled, then reload.';
}
