import {lessons, support, irvTrial, ranking, rankedRobin, instantRunoff} from './compare.mjs?v=3';
import {patterns, stars, winnerLabel} from './tabulation.mjs?v=16';

const el = id => document.getElementById(id);
const library = 'https://masiarek.github.io/star-voting-library/';
const list = values => new Intl.ListFormat('en').format(values);

function line(parent, text, tag='p') {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
}

// All three cards use the same colors for the same candidates, in ballot order.
function totals(parent, names, values, max, unit) {
  names.forEach((name,i)=>{
    const row = line(parent,'','div');
    row.className = 'bar choice-'+i;
    const track = line(row,'','div');
    track.setAttribute('aria-hidden','true');
    line(track,'','div').style.width = 100*values[i]/max+'%';
    row.prepend(name);
    row.append(unit==='stars' ? stars(values[i]) : values[i]+(values[i]===1?' win':' wins'));
  });
}

function showStar(names, report) {
  const {scores,counted,finalists,preferences,tiebreaks} = report;
  el('star-outcome').textContent = report.winner ? winnerLabel(report) : finalists ? 'Runoff tie' : 'Finalist tie';
  const panel = el('star-count');
  totals(panel,names,scores,5*counted,'stars');
  if (!report.winner) line(panel,'The selected rule stops at a tie.');
  if (!finalists) return;
  const [a,b,equal] = preferences;
  line(panel,'Runoff votes · '+finalists[0]+' '+a+', '+finalists[1]+' '+b+'.');
  line(panel,'Equal support · '+equal);
  if (tiebreaks) {
    const details = line(panel,'','details');
    line(details,'See the STAR tiebreak','summary');
    for (const step of [...tiebreaks.scoring,...tiebreaks.runoff]) line(details,step);
  }
}

function showRobin(names, rows) {
  const {scores,matrix,winner,ties,leaders} = rankedRobin(names,rows);
  el('robin-outcome').textContent = winner ? winner+' wins' : 'Tie · '+list(leaders.map(i=>names[i]));
  const panel = el('robin-count');
  totals(panel,names,scores,names.length-1,'wins');
  for (let i=0; i<names.length; i++) {
    for (let j=i+1; j<names.length; j++) {
      const [a,equal,b] = matrix[i][j];
      const result = a===b ? names[i]+' and '+names[j]+' tie'
        : names[a>b?i:j]+' beats '+names[a>b?j:i];
      line(panel,result+' '+Math.max(a,b)+'–'+Math.min(a,b)+(equal?' · '+equal+' equal':''));
    }
  }
  if (ties.length) {
    line(panel,'To break the tie, add votes for minus votes against in each matchup.');
    ties.forEach(({leaders,margins},i)=>{
      line(panel,(i?'Against everyone':'Among tied leaders')+' · '+leaders.map((id,k)=>names[id]+' '+margins[k]).join(', ')+'.');
    });
    if (!winner) line(panel,'Still tied. This example has no draw order for Ranked Robin.');
  }
}

function showIrv(names, rows, complete=false) {
  const {winner,note,rounds} = instantRunoff(names, rows, complete);
  el('irv-outcome').textContent = winner ? winner+' wins' : 'Count paused';
  const panel = el('irv-count');
  panel.replaceChildren();
  rounds.forEach(({active,votes,count,out},index)=>{
    const next = rounds[index+1];
    const round = line(panel,'','div');
    line(round,'Round '+(index+1),'strong');
    line(round,active.map(i=>names[i]+' '+votes[i]).join(' · '));
    if (count<rows.length) line(round,(rows.length-count)+' with no remaining choice.');
    if (out!==undefined) {
      const transfers = [];
      if (next) {
        for (const i of next.active) {
          const change = next.votes[i]-votes[i];
          if (change) transfers.push(change+' to '+names[i]);
        }
        if (count>next.count) transfers.push((count-next.count)+' with no remaining choice');
      }
      line(round,names[out]+' drops out.'+(transfers.length?' Transfers · '+list(transfers)+'.':''));
    }
  });
  if (note) line(panel,note);
  if (winner) {
    const last = rounds.at(-1);
    line(panel,winner+' has '+last.votes[names.indexOf(winner)]+' of '+last.count+' active votes.');
  }
}

function showVoters({names,rows}, key) {
  el('voter-title').textContent = 'How to read '+(rows.length===1?'this ballot':'the '+rows.length+' ballots');
  el('reading-ranks').textContent = 'STAR uses the number of stars. The last column shows the order those scores imply for the ranked methods. “=” means equally preferred. Each row groups identical ballots.';
  const headings = el('voter-columns');
  headings.replaceChildren();
  for (const label of ['Voters',...names,'Favorite to least favorite']) line(headings,label,'th').scope = 'col';
  const body = el('voter-groups');
  body.replaceChildren();
  const groups = patterns(rows);
  // Keep the same rows lined up as the two extra voters join.
  if (key) groups.sort((a,b)=>b[1]-a[1] || b[2]-a[2]);
  for (const [count,...scores] of groups) {
    const row = body.insertRow();
    for (const value of [count,...scores,ranking(names,scores)]) row.insertCell().textContent = value;
  }
  el('irv-assumption').textContent = key
    ? 'These examples use the same order for both ranked methods. A preference order alone cannot tell us how many stars a voter would give.'
    : 'For this comparison, a zero ranks last in Ranked Robin and leaves that choice off the RCV-IRV ballot. If RCV-IRV needs an order between equally rated choices, the count pauses. Voters might choose differently on a ranked ballot.';
}

function showSources(key, source) {
  const links = el('case-links');
  links.replaceChildren();
  el('check-example').hidden = !source;
  if (!source) {
    el('public-case').removeAttribute('href');
    return;
  }
  const [id,bv] = source.split('_');
  links.append('STAR Voting Library · '+id.toUpperCase()+' · ');
  function link(label, path) {
    const a = line(links,label+' ↗','a');
    a.href = library+path;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  if (key==='scores') {
    link('Compare both sets of scores','method_comparisons/preference_vs_support/index.html');
    el('race-order').textContent = 'show STAR first, RCV-IRV second and Ranked Robin third.';
  } else {
    for (const [file,label] of [['star','STAR'],['ranked_robin','Ranked Robin'],['irv','RCV-IRV']]) {
      link(label,'method_comparisons/felsenthal_paradoxes/cases/cases_pages/'+source+'_'+file+'.html');
      links.append(' · ');
    }
    link('Edit the rankings','05_Ranked_Robin/02_Examples/voting_lab/play.html?scenario='+key+'&compare=irv');
    el('race-order').textContent = 'show RCV-IRV first, Ranked Robin second and STAR third.';
  }
  el('public-case').href = 'https://bettervoting.com/'+bv+'/results';
}

function display(key, data, countScores) {
  const {names,rows,title,policy,source} = data;
  const count = rows.length;
  el('example-question').textContent = data.question ?? title;
  el('example-setup').textContent = data.setup ?? (count
    ? 'All three counts use '+(count===1?'your practice ballot':'your '+count+' practice ballots')+'. STAR adds stars. Ranked Robin and RCV-IRV use the order of your choices.'
    : 'Add a ballot in the STAR Voting Lab or try the nine-voter example.');
  el('example-insight').textContent = data.insight ?? 'Try the same three methods with nine voters, then add two more. Will the winners change?';
  el('next-example').textContent = data.action ?? 'Start with nine voters →';
  el('next-example').href = '#compare-'+(data.next ?? 'nine');
  el('blair-choice').hidden = key!=='scores';
  el('irv-choice').hidden = key!=='equal';
  el('irv-choice').querySelector('input').checked = true;
  for (const id of ['star','robin','irv']) {
    el(id+'-count').replaceChildren();
    el(id+'-outcome').textContent = 'No ballots';
  }
  if (count) {
    showStar(names,countScores(names,rows,policy));
    showRobin(names,rows);
    showIrv(names,rows,key==='scores');
  }
  document.querySelector('.comparison-input').hidden = !count;
  if (count) showVoters(data,key);
  showSources(key,source);
}

// A fragment opens a shareable lesson without reloading the editor. The
// current scores stay in this tab, even when the user visits a worked example.
export function connectComparison(countScores, getCurrent) {
  const title = document.title;
  const comparison = el('method-comparison');
  const tabs = comparison.querySelectorAll('nav a');
  el('irv-choice').onchange = event => showIrv(lessons.equal.names,irvTrial(event.target.value));
  el('blair-choice').onchange = event => display('scores',support(Number(event.target.value)),countScores);
  function navigate() {
    const selected = [...tabs].find(tab=>tab.hash===location.hash);
    const entering = comparison.hidden;
    if (!selected && entering) return;
    comparison.hidden = !selected;
    el('star-lab').hidden = Boolean(selected);
    if (!selected) {
      document.title = title;
      el('compare-methods').focus();
      return;
    }
    el('instructions').close();
    for (const tab of tabs) tab.removeAttribute('aria-current');
    selected.setAttribute('aria-current','page');
    const key = selected.hash.split('-')[1];
    el('blair-choice').querySelector('input').checked = true;
    display(key,key==='scores' ? support(1) : lessons[key] ?? getCurrent(),countScores);
    document.title = 'Compare voting methods · '+selected.textContent;
    if (entering) el('compare-title').focus({preventScroll:true});
    else selected.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',navigate);
  navigate();
}
