import {lessons, support, irvTrial, ranking, rankedRobin, instantRunoff} from './compare.mjs?v=4';
import {comparisons, patterns, stars, winnerLabel} from './tabulation.mjs?v=18';
import {choiceColor} from './charts.mjs?v=1';
import {closedResults, examples} from './scenarios.mjs?v=19';

const el = id => document.getElementById(id);
const library = 'https://masiarek.github.io/star-voting-library/';
const list = values => new Intl.ListFormat('en').format(values);
export const icecream = {
  ...examples.surprise,
  source:'bv2307_qfd68v',
  question:'Can you like two flavors and still have a favorite?',
  setup:'Five people vote. Two of them give these scores. For this example, 3 or more stars count as approval.',
  insight:'The same two people help Chocolate win Approval and help Vanilla win STAR and Plurality. They like both flavors and prefer Vanilla.',
  next:'nine', action:'Try nine voters →'
};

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
    row.className = 'bar '+choiceColor(names,name);
    const track = line(row,'','div');
    track.setAttribute('aria-hidden','true');
    line(track,'','div').style.width = 100*values[i]/max+'%';
    row.prepend(name);
    row.append(values[i]+' '+unit+(values[i]===1?'':'s'));
  });
}

function starReason(names, {winner,scores,finalists,preferences,scoring_tiebreak}) {
  if (!finalists) return 'The selected rule leaves a tie for a runoff spot.';
  const [a,b] = preferences;
  if (a===b) return 'The runoff ends in a '+a+'–'+b+' tie.';
  const [x,y] = finalists.map(name=>scores[names.indexOf(name)]);
  const lead = scoring_tiebreak ? 'advance after a tiebreak'
    : x===y ? 'tie at '+stars(x) : 'have the most stars';
  return list(finalists)+' '+lead+'. '+winner+' wins the runoff '+Math.max(a,b)+'–'+Math.min(a,b)+'.';
}

function showStar(names, report) {
  const {scores,counted,finalists,preferences,tiebreaks} = report;
  el('star-outcome').textContent = report.winner ? winnerLabel(report) : finalists ? 'Runoff tie' : 'Finalist tie';
  el('star-why').textContent = starReason(names,report);
  const panel = el('star-count');
  totals(panel,names,scores,5*counted,'star');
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
  const {scores,matrix,winner,ties,leaders,schulze,copeland} = rankedRobin(names,rows);
  const flag = el('schulze-check');
  flag.textContent = schulze.summary;
  flag.classList.toggle('different',schulze.different);
  el('robin-outcome').textContent = winner ? winner+' wins' : 'Tie · '+list(leaders.map(i=>names[i]));
  const why = el('robin-why');
  const top = names.indexOf(winner);
  if (ties.length) {
    why.textContent = winner ? 'The Library’s tiebreak decides a tie in matchup wins.'
      : 'The Library’s tiebreak leaves the leaders tied. This comparison has no draw order.';
  } else if (scores[top]===names.length-1) {
    const wins = matrix[top].flatMap((pair,i)=>pair ? [names[i]+' '+pair[0]+'–'+pair[2]] : []);
    why.textContent = winner+' beats '+list(wins)+' in separate matchups. No chain of wins leads back to '+winner+'.';
  } else {
    why.textContent = winner+' leads with '+scores[top]+' matchup wins, counting a draw as half a win.';
  }
  const panel = el('robin-count');
  totals(panel,names,scores,names.length-1,'win');
  for (let i=0; i<names.length; i++) {
    for (let j=i+1; j<names.length; j++) {
      const [a,equal,b] = matrix[i][j];
      const result = a===b ? names[i]+' and '+names[j]+' tie'
        : names[a>b?i:j]+' beats '+names[a>b?j:i];
      line(panel,result+' '+Math.max(a,b)+'–'+Math.min(a,b)+(equal?' · '+equal+' equal':''));
    }
  }
  line(panel,'Copeland · wins minus losses · '+copeland.map((v,i)=>names[i]+' '+v).join(', ')+'. This gives the same order before tiebreaks.');
  if (ties.length) {
    line(panel,'The Library’s tiebreak adds each leader’s margins, the votes for them minus the votes against. Compare tied leaders first, then all opponents if needed.');
    ties.forEach(({leaders,margins},i)=>{
      line(panel,(i?'Against everyone':'Among tied leaders')+' · '+leaders.map((id,k)=>names[id]+' '+margins[k]).join(', ')+'.');
    });
    if (!winner) line(panel,'We stop here. The Ranked Robin Lab uses a recorded draw or, if none is available, ballot column order.');
  }
  line(panel,'Schulze compares chains of victories in both directions. Each chain is as strong as its smallest winning vote count. A candidate wins if nobody has a stronger path back.');
  if (schulze.detail) line(panel,schulze.detail);
}

function irvReason(names, {winner,note,rounds}) {
  if (note) return note;
  const last = rounds.at(-1);
  const previous = rounds.at(-2);
  const i = names.indexOf(winner);
  const total = last.votes[i];
  if (!previous) return winner+' has '+total+' of '+last.count+' active votes on first choices.';
  const out = previous.out;
  const moved = total-previous.votes[i];
  if (last.active.length===2 && moved>0 && moved===previous.votes[out]) {
    const votes = moved===1 ? 'That vote goes' : moved===2 ? 'Both votes go' : 'All '+moved+' votes go';
    return names[out]+' drops out. '+votes+' to '+winner+', who wins '+total+'–'+(last.count-total)+'.';
  }
  return 'After '+names[out]+' drops out, '+winner+' has '+total+' of '+last.count+' active votes.';
}

function showIrv(names, rows, complete=false) {
  const result = instantRunoff(names, rows, complete);
  const {winner,rounds} = result;
  el('irv-outcome').textContent = winner ? winner+' wins' : 'Count paused';
  el('irv-why').textContent = irvReason(names,result);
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
}

function showVoters({names,rows}, key) {
  const starter = key==='icecream';
  el('voter-title').textContent = starter
    ? 'See all five ballots and check the results'
    : 'How to read '+(rows.length===1?'this ballot':'the '+rows.length+' ballots');
  el('reading-ranks').textContent = starter
    ? 'The first column says how many voters gave those stars. The last two columns show how we translated those scores into checks and single choices.'
    : 'STAR uses the number of stars. The last column shows the order those scores imply for the ranked methods. “=” means equally preferred. Each row groups identical ballots.';
  const headings = el('voter-columns');
  headings.replaceChildren();
  const columns = starter ? ['Approves','Picks one'] : ['Favorite to least favorite'];
  for (const label of ['Voters',...names,...columns]) line(headings,label,'th').scope = 'col';
  const body = el('voter-groups');
  body.replaceChildren();
  const groups = patterns(rows,{byFavorite:Boolean(key)});
  for (const [count,...scores] of groups) {
    const row = body.insertRow();
    const choices = starter
      ? [list(names.filter((_,i)=>scores[i]>=3)),names[scores.indexOf(Math.max(...scores))]]
      : [ranking(names,scores)];
    for (const value of [count,...scores,...choices]) row.insertCell().textContent = value;
  }
  const note = el('irv-assumption');
  if (starter) {
    note.textContent = 'A voter could choose a different approval cutoff. If everyone approved only 5-star flavors, Vanilla would win 3–2.';
  } else if (key==='scores') {
    note.textContent = 'The Library’s BV2225 and BV2226 give the same order for all 36 voters, including each last choice. Only Blair’s stars change.';
  } else if (key==='cycle') {
    note.textContent = 'The original rankings use Adèle. This Lab uses Adele as the candidate ID. Other score choices can change STAR without changing the rankings.';
  } else if (key) {
    const source = key==='nine' ? 'BV2151' : 'BV2150';
    note.textContent = 'The Library converted the rankings in '+source+' to 5, 3 and 1 stars. Real voters might choose different scores.'+
      (key==='equal'?' In this variation one voter gives both Andy and Beth 5 stars.':'');
  } else {
    note.textContent = 'A zero ranks last in Ranked Robin and leaves that choice off the RCV-IRV ballot. Voters might choose differently on a ranked ballot.';
  }
}

function showIceCream(report) {
  const {names,rows} = icecream;
  const sample = el('icecream-scores');
  sample.replaceChildren();
  rows[1].forEach((value,i)=>{
    const item = line(sample,names[i]+' · '+stars(value),'li');
    line(item,'★'.repeat(value)+'☆'.repeat(5-value),'span').setAttribute('aria-hidden','true');
  });
  const {totals:counts,alternatives} = comparisons(report,rows);
  for (const [method,column,unit] of [['Approval',2,'check'],['Plurality',3,'vote']]) {
    const id = method.toLowerCase();
    el(id+'-outcome').textContent = alternatives[method]+' wins';
    const panel = el(id+'-count');
    panel.replaceChildren();
    totals(panel,names,counts.map(row=>row[column]),rows.length,unit);
  }
}

// Use the Advanced report's estimates, including an unknown Plurality count
// when a ballot has two favorites. Keep tied names together in ballot order.
export function otherCounts(report, rows) {
  const {totals} = comparisons(report,rows);
  function format(column) {
    const groups = new Map();
    for (const row of totals) {
      const value = row[column];
      if (value==='—') return 'Unknown · a voter has tied favorites';
      if (!groups.has(value)) groups.set(value,[]);
      groups.get(value).push(row[0]);
    }
    if (column===3 && groups.size===1 && groups.has(0)) return 'No votes';
    return [...groups].sort(([a],[b])=>b-a)
      .map(([value,names])=>names.join(' = ')+' '+value).join(' · ');
  }
  return {plurality:format(3), score:format(1), approval:format(2)};
}

function showSources(key, source) {
  const links = el('case-links');
  links.replaceChildren();
  const rankedOnly = el('ranked-only');
  rankedOnly.hidden = key!=='nine' && key!=='eleven';
  if (!rankedOnly.hidden) rankedOnly.href = library+'05_Ranked_Robin/02_Examples/voting_lab/play.html?scenario='+key+'&compare=irv';
  else rankedOnly.removeAttribute('href');
  el('check-example').hidden = !source && key!=='cycle';
  const result = closedResults(source?.split('_')[1]);
  el('public-case').parentElement.hidden = !result;
  if (result) el('public-case').href = result;
  else el('public-case').removeAttribute('href');
  if (key==='cycle') {
    const original = line(links,'Condorcet.Vote rankings ↗','a');
    original.href = 'https://condorcet.vote/en/condorcet-ranking';
    links.append(' · ');
    line(links,'Edit the 100 rankings ↗','a').href = library+'05_Ranked_Robin/02_Examples/voting_lab/play.html?scenario=schulze';
  }
  if (!source) return;
  const [id] = source.split('_');
  links.append('STAR Voting Library · '+id.toUpperCase()+' · ');
  function link(label, path) {
    const a = line(links,label+' ↗','a');
    a.href = library+path;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  if (key==='icecream') {
    link('Original counts for all three methods','method_comparisons/ice_cream/index.html');
    el('race-order').textContent = 'show STAR first, Approval second and Plurality third.';
  } else if (key==='scores') {
    link('Compare both sets of scores','method_comparisons/preference_vs_support/index.html');
  } else {
    for (const [file,label] of [['star','STAR'],['ranked_robin','Ranked Robin'],['irv','RCV-IRV']]) {
      link(label,'method_comparisons/felsenthal_paradoxes/cases/cases_pages/'+source+'_'+file+'.html');
      links.append(' · ');
    }
    link('The No-Show paradox','07_Concepts/voting_paradoxes/no_show.html');
  }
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
    el(id+'-why').textContent = '';
  }
  el('schulze-check').textContent = '';
  el('schulze-check').classList.remove('different');
  const starter = key==='icecream';
  el('icecream-scores').hidden = !starter;
  el('approval-card').hidden = el('plurality-card').hidden = !starter;
  el('robin-card').hidden = el('irv-card').hidden = starter;
  el('other-counts').hidden = !count || starter;
  el('runoff-note').hidden = names.length!==3;
  if (count) {
    const report = countScores(names,rows,policy);
    showStar(names,report);
    if (starter) showIceCream(report);
    else {
      showRobin(names,rows);
      showIrv(names,rows,key==='scores');
      for (const [id,total] of Object.entries(otherCounts(report,rows))) {
        el(id+'-total').textContent = total;
      }
    }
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
  let lastHash;
  el('irv-choice').onchange = event => showIrv(lessons.equal.names,irvTrial(event.target.value));
  el('blair-choice').onchange = event => display('scores',support(Number(event.target.value)),countScores);
  function navigate() {
    if (lastHash===location.hash) return;
    lastHash = location.hash;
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
    const example = key==='icecream' ? icecream : key==='scores' ? support(1) : lessons[key];
    display(key,example ?? getCurrent(),countScores);
    document.title = 'Compare voting methods · '+selected.textContent;
    if (entering) el('compare-title').focus({preventScroll:true});
    else selected.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  // Back can change both the scenario query and the fragment after a rapid
  // edit. WebKit sends only popstate in that case. Handle each change once.
  window.addEventListener('popstate',navigate);
  window.addEventListener('hashchange',navigate);
  navigate();
}
