import {counter} from './engine.mjs';
import {comparisons, tabulation, tabulatedText} from './tabulation.mjs?v=7';
import {examples} from './scenarios.mjs?v=9';

const el = id => document.getElementById(id);
el('help').onclick = () => el('instructions').showModal();
el('guide').onclick = () => {
  el('lessons').showModal();
  el('lessons').scrollTop = 0;
};
let names, example;
let tally, ballots;
const history = [];
const scenario = el('scenario');
const libraryPages = 'https://masiarek.github.io/star-voting-library/01_STAR/02_Examples/voting_lab/cases/cases_pages/';

for (const [key, item] of Object.entries(examples)) {
  scenario.add(new Option(item.title, key));
}

const params = new URLSearchParams(location.search);
// Keep the original shared advanced-report link on its ice cream example.
const requested = params.get('scenario') ?? (params.get('report') === 'advanced' ? 'surprise' : null);
if (Object.hasOwn(examples,requested)) scenario.value = requested;
if (params.get('guide') === 'scenarios') el('guide').click();

function color(label) {
  return 'choice-'+names.indexOf(label);
}

function reset() {
  history.length = 0;
  example = examples[scenario.value];
  const position = scenario.selectedIndex + 1;
  el('position').textContent = position+' of '+scenario.length;
  el('objective').textContent = example.objective;
  // Only the public demo ID leaves this page. Practice scores stay in the Lab.
  const name = example.title.split(' · ')[0];
  el('bettervoting').href = 'https://bettervoting.com/'+example.betterVotingId+'/results';
  el('public-label').textContent = 'View '+name+' results on BetterVoting';
  el('public-note').textContent = (example.publicNote ?? 'Public votes can change the charts.')+' Your edits stay in the Lab.';
  el('hastings').href = libraryPages+example.libraryCase+'.html#what-the-engine-says';
  el('hastings-source').textContent = name+' · '+(example.rows.length ? 'Starting ballots' : 'Worked example');
  const next = scenario.options[position];
  el('next').textContent = next ? 'Next · '+next.label.split(' · ')[0]+' →' : '↺ Back to Snacks';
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
    ? 'Compare with '+examples[example.next].title.split(' · ')[0]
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
  const report = tally(record);
  const {winner, counted, finalists, preferences, scores} = report;
  for (const kind of ['summary','steps','data','advanced']) {
    el(kind).disabled = false;
    el(kind).onclick = () => openReport(kind, report);
  }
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
  el('next').onclick = () => {
    scenario.selectedIndex = (scenario.selectedIndex+1) % scenario.length;
    reset();
    scenario.focus({preventScroll:true});
    scenario.scrollIntoView({block:'center'});
  };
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
  el('lab').hidden = scenario.disabled = el('reset').disabled = el('next').disabled = false;
  if (params.get('report') === 'advanced' && !el('lessons').open) el('advanced').click();
} catch (err) {
  console.error(err);
  el('loading').textContent = 'Could not load the counter. Open this page over HTTP or HTTPS in a browser with WebAssembly enabled, then reload.';
}

// Build reports only when requested, from the current Rust result and its rows.
function openReport(kind, report) {
  const {scores, finalists, preferences, counted, winner} = report;
  const dialog = el('report');
  dialog.classList.toggle('advanced', kind === 'advanced');
  const details = el('details');
  details.replaceChildren();
  el('report-title').textContent = el(kind).textContent;
  function add(tag, text, parent = details) {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  }
  function table(headers, rows, parent = details) {
    const grid = add('div', '', parent);
    grid.className = 'grid';
    const table = add('table','',grid);
    if (parent !== details) {
      table.setAttribute('aria-labelledby', parent.firstChild.id);
      if (headers[0] === 'Method') table.className = 'methods';
      grid.tabIndex = 0;
    }
    const header = table.createTHead().insertRow();
    for (const title of headers) add('th', title, header).scope = 'col';
    const body = table.createTBody();
    for (const row of rows) {
      const tr = body.insertRow();
      add('th', row[0], tr).scope = 'row';
      for (const value of row.slice(1)) tr.insertCell().textContent = value;
    }
  }
  if (kind === 'advanced') advancedReport();
  else basicReport();
  if (!dialog.open) dialog.showModal();
  else dialog.querySelector('button').focus({preventScroll:true});
  dialog.scrollTop = details.scrollTop = 0;

  function advancedReport() {
    const sections = tabulation(example.title, report, ballots);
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
  }

  function basicReport() {
    if (kind === 'data') {
      const more = add('button','Advanced · Full tabulation →');
      more.className = 'more';
      more.onclick = () => openReport('advanced',report);
    }
    add('h3', el('winner').textContent);
    if (!counted) {
      add('p','Choose Add ballot, then give each choice a score. Try giving your favorite 5 stars and your second choice 3. Open this report again to see how the ballot counts.');
    } else {
      add('p', counted + (counted === 1 ? ' practice ballot.' : ' practice ballots.'));
      if (kind === 'steps') {
        add('h3','1 · Add each column');
        for (const [i,name] of names.entries()) {
          add('p',name+'  ·  '+ballots.map(row=>row[i]).join(' + ')+' = '+scores[i]+' points');
        }
      }
      if (!finalists) {
        const cutoff = [...scores].sort((a,b)=>b-a)[1];
        const tied = names.filter((_,i)=>scores[i]===cutoff);
        add('p',tied.join(', ')+' each scored '+cutoff+'. The lab leaves the tie unresolved. Try changing one of their scores.');
      } else {
        const [a,b] = finalists;
        const [x,y,equal] = preferences;
        if (kind === 'steps') add('h3','2 · Compare the finalists on each ballot');
        const [pointsA,pointsB] = finalists.map(name => scores[names.indexOf(name)]);
        add('p',a+' reached the runoff with '+pointsA+' points and '+b+' with '+pointsB+'. Each ballot gives one vote to the finalist it scored higher, regardless of the point gap.');
        if (kind === 'steps') {
          const list = add('ol','');
          for (const row of ballots) {
            const left = row[names.indexOf(a)], right = row[names.indexOf(b)];
            add('li',a+' '+left+' · '+b+' '+right+' → '+(left===right?'Equal scores, no preference':left>right?a:b),list);
          }
        }
        const outcome = winner
          ? winner+' won the runoff '+Math.max(x,y)+' to '+Math.min(x,y)+'.'
          : 'Both finalists got '+x+' runoff '+(x===1?'vote':'votes')+'. The tie stands.';
        add('p',outcome+(equal ? ' Equal scores on '+equal+' '+(equal===1?'ballot.':'ballots.') : ''));
      }
      if (kind === 'data') {
        add('h3','How would other methods count these scores?');
        add('p','These are simulations. Voters might choose differently on another kind of ballot. Ties stay unresolved.');
        const {rows, totals} = comparisons(report,ballots);
        table(['Method','Outcome','Rule or assumption'],rows);
        add('h3','Candidate totals');
        table(['Choice','Points','Approvals','First choices'],totals);
        add('h3','All practice ballots');
        table(['#',...names,'Prefers'],ballots.map((row,i)=>[i+1,...row,el('rows').rows[i].cells[names.length+1].textContent]));
      }
    }
  }
}
