// The Step by step report, once called LH style. Its layout follows the Library's version of Larry Hastings' starvote.
// It has three parts: the ballots, the count and the tables for checking. The page draws them, and Copy writes them as
// plain text.
import {headline} from './glance.mjs?v=22';
import {why} from './levels.mjs?v=52';
import {linkText, textReport, tieRule} from './text-report.mjs?v=29';

const list = names => new Intl.ListFormat('en').format(names);
const plural = (n,word) => n+' '+word+(n === 1 ? '' : 's');
const share = (n,all) => (100*n/all).toFixed(1).replace('.0','')+'%';
const place = ['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'];
const spell = ['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const capital = text => text[0].toUpperCase()+text.slice(1);
const wayTie = n => (n === 8 || n === 11 ? 'an ' : 'a ')+spell[n]+'-way tie for ';
const advance = names => list(names)+(names.length === 1 ? ' advances' : ' advance');

// What the report needs, worked out once.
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

// A heading and a rule for each step, a row for each choice, and a sentence that says where it stands.
function lh(given, report) {
  const f = facts(given,report), {names} = f, width = Math.max('Equal Support'.length,...names.map(name => name.length));
  const row = (name,n,note) => '   '+name.padEnd(width)+'  —  '+String(n).padStart(3)+(note ? '  —  '+note : '');
  const spot = ({at,tied}) => tied ? 'Tied for '+place[at]+' place' : capital(place[at])+' place';
  const tie = (n,at,still = '') => 'There’s '+still+wayTie(n)+place[at]+'.';
  const {audit,ballots} = textReport(given,report), [matrix,distribution] = audit.trimEnd().split(/\n\n(?=\[)/);
  const cells = given.cells.map(line => line.map(score => String(score ?? '-'))), sizes = names.map(name => name.length);
  const line = values => ' '+values.map((value,i) => value.padStart(sizes[i])).join('  ');
  const scoring = ['[Scoring round]','The two choices with the most stars advance.',...f.order.map(i => row(names[i],f.scores[i],spot(f.rank(i))))];
  const group = f.order.filter(i => f.scores[i] === f.cutoff), open = 2-f.safe;
  scoring.push(group.length > open ? (f.safe ? advance([names[f.order[0]]])+', but there’s '+wayTie(group.length)+'second.' : tie(group.length,1)) : advance(f.finalists)+'.');
  const rules = {lost:'Compare the tied choices one on one.\nThe choice with the fewest matchups lost comes first.',votes:'Compare the tied choices one on one.\nThe one with more votes advances.',
    fives:'Count the five-star ratings. More is better.',stars:'Compare the total stars. The finalist with more stars wins.'};
  function steps(all, round, draw, seated) {
    const blocks = [], number = {lost:'First',votes:'First',stars:'First',fives:'Second'};
    let gone = seated;
    for (const step of all) {
      if (step.said) {
        const same = round !== 'Scoring round' && f.scoringDraw;
        blocks.push(['['+round+' · The draw]','The ballots don’t break this tie, so the '+(same ? 'same draw decides.' : 'order drawn in advance decides.'),...same ? [] : ['Draw · '+f.lot.join(', ')+'.'],'Still tied · '+list(draw.group.map(i => names[i]))+'.',(round === 'Scoring round' ? advance(draw.picked) : draw.picked[0]+' wins')+' by lot.']);
        continue;
      }
      const {kind,group,values,through = [],out = []} = step, title = '['+round+' · '+number[kind]+' tiebreaker]', left = group.filter(i => !through.includes(i) && !out.includes(i));
      const value = i => kind === 'lost' ? -values[i] : values[i], at = i => { const {at,tied} = f.rank(i,group,value); return {at:at+gone,tied}; };
      const lines = best(step).map(i => row(names[i],values[i]+(kind === 'lost' ? ' lost' : ''),out.includes(i) && round === 'Scoring round' ? 'Out' : spot(at(i))));
      if (kind === 'votes') lines.push(row('Equal Support',step.equal));
      const again = blocks.at(-1)?.[0] === title;
      gone += through.length;
      const who = through.map(i => names[i]), end = left.length ? who.length ? advance(who)+', but there’s still '+wayTie(left.length)+place[gone+1]+'.'
        : out.length ? list(out.map(i => names[i]))+(out.length === 1 ? ' is' : ' are')+' out, but there’s still '+wayTie(left.length)+place[gone+1]+'.' : tie(left.length,gone+1,'still ')
        : round === 'Scoring round' ? advance(f.finalists)+'.' : who[0]+' wins.';
      if (again) blocks.at(-1).push('Now compare only '+list(group.map(i => names[i]))+', on the same ballots.',...lines,end);
      else blocks.push([title,rules[kind],...lines,end]);
    }
    return blocks;
  }
  const top = f.votes[f.winner] === f.votes[f.other];
  const runoff = ['[Automatic runoff]','Each ballot gives one vote to the finalist it scored higher.','Equal scores give neither finalist a vote.',...f.pair.map((name,i) => row(name,f.votes[name],top ? 'Tied for first place' : i ? 'Second place' : 'First place')),row('Equal Support',f.equal),
    top ? tie(2,1) : f.winner+' wins.',...f.expressed ? [plural(f.expressed,'ballot')+' with a preference · '+f.pair.map(name => name+' '+share(f.votes[name],f.expressed)).join(', ')+'.'] : []];
  const text = blocks => blocks.map(block => block.join('\n')).join('\n\n')+'\n';
  // The first tie says whose rule breaks it, because other programs can pick another winner.
  const first = steps(f.scoring,'Scoring round',f.scoringDraw,f.safe), second = steps(f.runoff,'Automatic runoff',f.runoffDraw,0);
  [...first,...second][0]?.splice(1,0,tieRule(f.scores));
  // The count comes first and the tables for checking it come last. In a table the names stay dark, like the headings above them.
  return [{plain:true,columns:text([['[STAR Voting]','Tabulating '+ballots.summary,line(names),...cells.map(line)]])},
    {columns:text([scoring,...first,runoff,...second,['[Winner]',f.winner]])},
    {plain:true,columns:text([[matrix],[distribution]])}];
}

export const lhReport = (given, report) => ({title:given.title || 'Practice ballots',result:headline(report),why:why(report),parts:lh(given,report)});
export const lhText = ({title,result,why:reason,parts}, link) => [[title,result,reason].filter(Boolean).join('\n'),...parts.map(({columns}) => columns.trimEnd())].join('\n\n')+'\n'+linkText(link);
