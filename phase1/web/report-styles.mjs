// The same count, told in four ways. A report is a list of parts: a heading, paragraphs, a table, a list of
// facts, bars, or text in columns. The page draws them, and Copy writes them as plain text.
import {choiceColor} from './charts.mjs?v=16';
import {glance, headline} from './glance.mjs?v=19';
import {why} from './levels.mjs?v=43';
import {textReport} from './text-report.mjs?v=21';

const list = names => new Intl.ListFormat('en').format(names);
const plural = (n,word) => n+' '+word+(n === 1 ? '' : 's');
const share = (n,all) => (100*n/all).toFixed(1).replace('.0','')+'%';
const place = ['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'];
const spell = ['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const capital = text => text[0].toUpperCase()+text.slice(1);
const wayTie = n => (n === 8 || n === 11 ? 'an ' : 'a ')+spell[n]+'-way tie for ';
const advance = names => list(names)+(names.length === 1 ? ' advances' : ' advance');

// What every style needs, worked out once.
function facts({names,rows}, report) {
  const {scores,finalists,winner,preferences:[x,y,equal],tieSteps,drawnFinalists} = report, total = name => scores[names.indexOf(name)];
  const order = names.map((_,i) => i).sort((a,b) => scores[b]-scores[a]), other = finalists.find(name => name !== winner);
  const votes = Object.fromEntries(finalists.map((name,i) => [name,[x,y][i]])), pair = [winner,other], cutoff = scores[order[1]];
  const rank = (i,group = order,value = j => scores[j]) => ({at:1+group.filter(j => value(j) > value(i)).length, tied:group.filter(j => value(j) === value(i)).length > 1});
  // Who was still tied when the draw decided, and who it picked.
  const drew = steps => { const at = steps?.findIndex(({said}) => said) ?? -1, last = steps?.[at-1]; return at < 1 ? null : last.group.filter(i => !(last.through ?? []).includes(i) && !(last.out ?? []).includes(i)); };
  return {names,rows,scores,finalists,winner,other,pair,votes,equal,expressed:x+y,total,order,rank,cutoff,
    scoring:tieSteps?.scoring ?? [], runoff:tieSteps?.runoff ?? [], lot:report.setup.tie_policy.lot_order,
    scoringDraw:drew(tieSteps?.scoring) && {group:drew(tieSteps.scoring),picked:drawnFinalists.names},
    runoffDraw:drew(tieSteps?.runoff) && {group:drew(tieSteps.runoff),picked:[winner]},
    decidedBy:report.decidedBy, safe:order.filter(i => scores[i] > cutoff).length};
}
const same = ({group,values}) => group.every(i => values[i] === values[group[0]]);
const best = ({kind,group,values}) => [...group].sort((a,b) => kind === 'lost' ? values[a]-values[b] : values[b]-values[a]);

// LH style. A heading and a rule for each step, a row for each choice, and a sentence that says where it stands.
function lh(given, report) {
  const f = facts(given,report), {names} = f, width = Math.max('Equal Support'.length,...names.map(name => name.length));
  const row = (name,n,note) => '   '+name.padEnd(width)+'  —  '+String(n).padStart(3)+(note ? '  —  '+note : '');
  const spot = ({at,tied}) => tied ? 'Tied for '+place[at]+' place' : capital(place[at])+' place';
  const tie = (n,at,still = '') => 'There’s '+still+wayTie(n)+place[at]+'.';
  const [matrix,distribution] = textReport(given,report).audit.trimEnd().split(/\n\n(?=\[)/);
  const cells = given.cells.map(line => line.map(score => String(score ?? '-'))), sizes = names.map(name => name.length);
  const line = values => ' '+values.map((value,i) => value.padStart(sizes[i])).join('  ');
  const scoring = ['[Scoring round]','The two choices with the most stars advance.',...f.order.map(i => row(names[i],f.scores[i],spot(f.rank(i))))];
  const group = f.order.filter(i => f.scores[i] === f.cutoff), open = 2-f.safe;
  scoring.push(group.length > open ? (f.safe ? advance([names[f.order[0]]])+', but there’s '+wayTie(group.length)+'second.' : tie(group.length,1)) : advance(f.finalists)+'.');
  const rules = {lost:'Compare the tied choices one on one.\nWhoever lost the fewest matchups comes first.',votes:'Compare the tied choices one on one.\nThe one with more votes advances.',
    fives:'Count the five-star ratings. More is better.',stars:'Compare the total stars. The finalist with more stars wins.'};
  function steps(all, round, draw, seated) {
    const blocks = [], number = {lost:'First',votes:'First',stars:'First',fives:'Second'};
    let gone = seated;
    for (const step of all) {
      if (step.said) {
        blocks.push(['['+round+' · The draw]','The ballots don’t break this tie, so the order drawn in advance decides.','Draw · '+f.lot.join(', ')+'.','Still tied · '+list(draw.group.map(i => names[i]))+'.',(round === 'Scoring round' ? advance(draw.picked) : draw.picked[0]+' wins')+' by lot.']);
        continue;
      }
      const {kind,group,values,through = [],out = []} = step, title = '['+round+' · '+number[kind]+' tiebreaker]', left = group.filter(i => !through.includes(i) && !out.includes(i));
      const value = i => kind === 'lost' ? -values[i] : values[i], at = i => { const {at,tied} = f.rank(i,group,value); return {at:at+gone,tied}; };
      const lines = best(step).map(i => row(names[i],values[i]+(kind === 'lost' ? ' lost' : ''),out.includes(i) ? '' : spot(at(i))));
      if (kind === 'votes') lines.push(row('Equal Support',step.equal));
      const again = blocks.at(-1)?.[0] === title;
      gone += through.length;
      const who = through.map(i => names[i]), end = left.length ? who.length ? advance(who)+', but there’s still '+wayTie(left.length)+place[gone+1]+'.'
        : out.length ? list(out.map(i => names[i]))+(out.length === 1 ? ' is' : ' are')+' out, but there’s still '+wayTie(left.length)+place[gone+1]+'.' : tie(left.length,gone+1,'still ')
        : round === 'Scoring round' ? advance(f.finalists)+'.' : who[0]+' wins.';
      if (again) blocks.at(-1).push('Compare those still tied again.',...lines,end);
      else blocks.push([title,rules[kind],...lines,end]);
    }
    return blocks;
  }
  const top = f.votes[f.winner] === f.votes[f.other];
  const runoff = ['[Automatic runoff]','Each ballot is one vote for the finalist it scored higher.',...f.pair.map((name,i) => row(name,f.votes[name],top ? 'Tied for first place' : i ? 'Second place' : 'First place')),row('Equal Support',f.equal),
    top ? tie(2,1) : f.winner+' wins.',...f.expressed ? [plural(f.expressed,'ballot')+' with a preference · '+f.pair.map(name => name+' '+share(f.votes[name],f.expressed)).join(', ')+'.'] : []];
  const text = blocks => blocks.map(block => block.join('\n')).join('\n\n')+'\n';
  // The tables for checking come first, as in the Library. Their names stay dark, like the headings above them.
  return [{plain:true,columns:text([['[STAR Voting]','Tabulating '+plural(given.rows.length,'ballot')+'.',line(names),...cells.map(line)],[matrix],[distribution]])},
    {columns:text([scoring,...steps(f.scoring,'Scoring round',f.scoringDraw,f.safe),runoff,...steps(f.runoff,'Automatic runoff',f.runoffDraw,0),['[Winner]',f.winner]])}];
}

// The whole result at a glance. The bars have every star total.
function short(given, report) {
  const f = facts(given,report), bars = glance(report).scoring.map(line => ({...line,color:choiceColor(f.names,line.name)}));
  const how = (steps,draw) => draw ? 'by the draw' : {lost:'one on one',votes:'one on one',fives:'by five-star ratings',stars:'by total stars'}[steps.at(-1).kind];
  const ties = [...f.scoring.length ? ['Who reaches the runoff was settled '+how(f.scoring,f.scoringDraw)+'.'] : [],...f.runoff.length ? ['Who wins was settled '+how(f.runoff,f.runoffDraw)+'.'] : []];
  return [{facts:[
    ['Ballots',String(given.rows.length)],
    ['Finalists',list(bars.filter(({out}) => !out).map(({name}) => name))],
    ['Runoff votes',f.pair.map(name => name+' '+f.votes[name]).join(', ')+', Equal Support '+f.equal],
    ...ties.length ? [[ties.length > 1 ? 'Ties' : 'Tie',ties.join(' ')]] : [],
    ...f.scoringDraw || f.runoffDraw ? [['Draw order',f.lot.join(', ')]] : []
  ]},{heading:'Stars',bars}];
}

function story(given, report) {
  const f = facts(given,report), {names} = f, n = given.rows.length, out = f.order.map(i => names[i]).filter(name => !f.finalists.includes(name));
  const groups = [...new Set(f.order.map(i => f.scores[i]))].map(stars => [stars,f.order.filter(i => f.scores[i] === stars).map(i => names[i])]);
  const totals = groups.map(([stars,who]) => list(who)+(who.length > 2 ? ' each have ' : who.length > 1 ? ' both have ' : ' has ')+(stars ? plural(stars,'star') : 'none')).join('. ')+'.';
  function tie(steps) {
    let seen = false;
    return steps.map(step => {
      const {kind,group,values,equal,through = [],out = [],said} = step, who = best(step.said ? {group:[],values:[]} : step).map(i => names[i]), first = values?.[group[0]];
      if (said) return 'They are still tied, so the order drawn in advance decides. '+said[1];
      const again = seen; seen = true;
      const start = kind === 'lost' || kind === 'votes' ? (again ? 'One on one again, ' : 'One on one, ') : '', all = group.length === 2 ? 'both' : 'all '+spell[group.length];
      if (same(step)) return {lost:start+(first ? 'each of them lost '+plural(first,'matchup') : 'nobody lost a matchup'),votes:start+list(who)+' tie '+first+' to '+first+(equal ? ', and '+plural(equal,'voter')+' scored them the same' : ''),
        fives:first ? capital(all)+' have '+plural(first,'five-star rating') : (group.length === 2 ? 'Neither' : 'None of them')+' has a five-star rating',stars:'Both have '+plural(first,'star')+' in total'}[kind]+'.';
      const end = through.length ? ' '+(step.runoff ? names[through[0]]+' wins' : advance(through.map(i => names[i])))+'.' : ' '+list(out.map(i => names[i]))+(out.length === 1 ? ' is out.' : ' are out.');
      if (kind === 'votes') return start+who[0]+' beats '+who[1]+' '+values[names.indexOf(who[0])]+' to '+values[names.indexOf(who[1])]+'.'+end;
      if (kind === 'lost') return start+list(best(step).map((i,n) => names[i]+(n ? ' ' : ' lost ')+(n ? values[i] : values[i] ? plural(values[i],'matchup') : 'no matchup')))+'.'+end;
      return list(best(step).map(i => names[i]+' has '+(values[i] ? plural(values[i],kind === 'fives' ? 'five-star rating' : 'star') : 'none')))+'.'+end;
    }).join(' ');
  }
  const [a,b] = f.pair, higher = name => f.votes[name] === 1 ? '1 voter scored '+name+' higher' : (f.votes[name] || 'No')+' voters scored '+name+' higher';
  const open = 2-f.safe, tied = f.order.filter(i => f.scores[i] === f.cutoff);
  return [
    {heading:'The ballots',text:[(n === 1 ? 'One person' : capital(spell[n] ?? String(n))+' people')+' scored '+spell[names.length]+' choices from 0 to 5 stars.']},
    {heading:'The stars',text:[totals,'The two choices with the most stars go to the runoff. '+(f.scoring.length ? (f.safe ? names[f.order[0]]+' is in. ' : '')+capital(spell[tied.length])+' choices are tied for '+(open === 1 ? 'the other spot.' : 'the two spots.')
      : 'That is '+list(f.finalists)+'.')]},
    ...f.scoring.length ? [{heading:'Breaking the tie',text:[tie(f.scoring),'So '+list(f.finalists)+' go to the runoff.']}] : [],
    {heading:'The runoff',text:['Now each ballot is one vote for the finalist it scored higher. '+(f.expressed ? higher(a)+', and '+higher(b).replace(/^No/,'no')+'. ' : '')+(f.equal ? (f.expressed ? plural(f.equal,'voter') : n === 1 ? 'The only voter' : 'Every voter')+' gave both the same score. That is Equal Support'+(f.expressed ? '.' : ', so neither gets a vote.') : ''),
      ...f.runoff.length ? ['The runoff is a tie. '+tie(f.runoff)] : []]},
    {heading:'The winner',text:[f.winner+' wins'+(report.decidedBy ? report.decidedBy === 'lot order' ? ' by lot' : ' on '+report.decidedBy : ' '+f.votes[a]+' to '+f.votes[b])+'.'+(out.length && !report.decidedBy && f.total(b) > f.total(a) ? ' '+b+' has more stars, but more voters prefer '+a+'.' : '')]}
  ];
}

function tables(given, report) {
  const f = facts(given,report), {names} = f, {ballots} = textReport(given,report);
  const label = {lost:'One on one, matchups lost',votes:'One on one, votes',fives:'Five-star ratings',stars:'Total stars'};
  const tie = (heading,steps,draw) => {
    const all = steps[0].group;
    return {heading,table:{head:['Step',...all.map(i => names[i]),'Equal Support','Result'],body:steps.map(step => {
      if (step.said) return ['Place in the draw',...all.map(i => draw.group.includes(i) ? f.lot.indexOf(names[i])+1 : '—'),'',(step.runoff || steps === f.runoff ? draw.picked[0]+' wins' : advance(draw.picked))];
      const {kind,group,values,equal,through = [],out = []} = step;
      return [label[kind],...all.map(i => group.includes(i) ? values[i] : '—'),kind === 'votes' ? equal : '',
        through.length ? steps === f.runoff ? names[through[0]]+' wins' : advance(through.map(i => names[i])) : out.length ? list(out.map(i => names[i]))+(out.length === 1 ? ' is out' : ' are out') : 'Still tied'];
    })}};
  };
  // The column for Equal Support is there only if a step uses it.
  const trim = part => { const at = part.table.head.indexOf('Equal Support'); return part.table.body.some(row => row[at] !== '') ? part : {...part,table:{head:part.table.head.filter((_,c) => c !== at),body:part.table.body.map(row => row.filter((_,c) => c !== at))}}; };
  const count = (i,j) => given.rows.filter(row => row[i] > row[j]).length;
  return [
    {heading:'Ballots',table:{head:ballots.head,body:ballots.body,foot:ballots.total}},
    {heading:'Scoring round',table:{cut:f.names.length > 2,head:['Place','Choice','Stars','Result'],body:[...f.order.filter(i => f.finalists.includes(names[i])),...f.order.filter(i => !f.finalists.includes(names[i]))].map(i => { const {at,tied} = f.rank(i); return [at+(tied ? ' (tie)' : ''),names[i],f.scores[i],f.finalists.includes(names[i]) ? 'Finalist' : 'Out']; })}},
    ...f.scoring.length ? [trim(tie('Tie for the runoff',f.scoring,f.scoringDraw))] : [],
    {heading:'Automatic runoff',table:{numbers:true,head:['','Votes','Percent of all ballots','Percent with a preference'],body:[...f.pair.map(name => [name,f.votes[name],share(f.votes[name],given.rows.length),f.expressed ? share(f.votes[name],f.expressed) : '—']),['Equal Support',f.equal,share(f.equal,given.rows.length),'—']]}},
    ...f.runoff.length ? [trim(tie('Tie in the runoff',f.runoff,f.runoffDraw))] : [],
    {heading:'Every pair, one on one',text:['Read each row from left to right: ballots for the row – Equal Support – ballots for the column.'],
      table:{numbers:true,head:['',...names],body:names.map((name,i) => [name,...names.map((_,j) => i === j ? '—' : [count(i,j),given.rows.length-count(i,j)-count(j,i),count(j,i)].join('–'))])}}
  ];
}

const make = {lh,short,story,tables};
export const styled = (key, given, report) => ({title:given.title || 'Practice ballots',result:headline(report),why:why(report),parts:(make[key] ?? lh)(given,report)});
export function styledText({title,result,why:reason,parts}) {
  const cells = row => row.join('\t');
  return [[title,result,reason].filter(Boolean).join('\n'),...parts.map(({heading,text,table,facts:pairs,bars,columns}) => [
    ...heading ? [heading] : [],...text ?? [],...table ? [table.head,...table.body,...table.foot ? [table.foot] : []].map(cells) : [],
    ...pairs ? pairs.map(([name,value]) => name+' · '+value) : [],...bars ? [bars.map(({name,n}) => name+' '+n).join(', ')] : [],...columns ? [columns.trimEnd()] : []].join('\n'))].join('\n\n')+'\n';
}
