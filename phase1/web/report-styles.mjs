// The same count, told in two ways. A report is a list of parts: a heading, a list of facts, bars, or text in columns. The page draws them, and Copy writes them as plain text.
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
function facts({names}, report) {
  const {scores,finalists,winner,preferences:[x,y,equal],tieSteps,drawnFinalists} = report;
  const order = names.map((_,i) => i).sort((a,b) => scores[b]-scores[a]), other = finalists.find(name => name !== winner);
  const votes = Object.fromEntries(finalists.map((name,i) => [name,[x,y][i]])), pair = [winner,other], cutoff = scores[order[1]];
  const rank = (i,group = order,value = j => scores[j]) => ({at:1+group.filter(j => value(j) > value(i)).length, tied:group.filter(j => value(j) === value(i)).length > 1});
  // Who was still tied when the draw decided, and who it picked.
  const drew = steps => { const at = steps?.findIndex(({said}) => said) ?? -1, last = steps?.[at-1]; return at < 1 ? null : last.group.filter(i => !(last.through ?? []).includes(i) && !(last.out ?? []).includes(i)); };
  return {names,scores,finalists,winner,other,pair,votes,equal,expressed:x+y,order,rank,cutoff,
    scoring:tieSteps?.scoring ?? [], runoff:tieSteps?.runoff ?? [], lot:report.setup.tie_policy.lot_order,
    scoringDraw:drew(tieSteps?.scoring) && {group:drew(tieSteps.scoring),picked:drawnFinalists.names},
    runoffDraw:drew(tieSteps?.runoff) && {group:drew(tieSteps.runoff),picked:[winner]},
    safe:order.filter(i => scores[i] > cutoff).length};
}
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
  // The count comes first and the tables for checking it come last. In a table the names stay dark, like the headings above them.
  return [{plain:true,columns:text([['[STAR Voting]','Tabulating '+plural(given.rows.length,'ballot')+'.',line(names),...cells.map(line)]])},
    {columns:text([scoring,...steps(f.scoring,'Scoring round',f.scoringDraw,f.safe),runoff,...steps(f.runoff,'Automatic runoff',f.runoffDraw,0),['[Winner]',f.winner]])},
    {plain:true,columns:text([[matrix],[distribution]])}];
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

const make = {lh,short};
export const styled = (key, given, report) => ({title:given.title || 'Practice ballots',result:headline(report),why:why(report),parts:(make[key] ?? lh)(given,report)});
export function styledText({title,result,why:reason,parts}) {
  return [[title,result,reason].filter(Boolean).join('\n'),...parts.map(({heading,facts:pairs,bars,columns}) => [
    ...heading ? [heading] : [],
    ...pairs ? pairs.map(([name,value]) => name+' · '+value) : [],...bars ? [bars.map(({name,n}) => name+' '+n).join(', ')] : [],...columns ? [columns.trimEnd()] : []].join('\n'))].join('\n\n')+'\n';
}
