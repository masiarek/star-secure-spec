// The Step by step report, once called LH style. Its layout follows the Library's version of Larry Hastings' starvote.
// It has three parts: the ballots, the count and the tables for checking. The page draws them, and Copy writes them as
// plain text. It took over what only the Full report had, so the Lab has one report.
import {headline} from './glance.mjs?v=23';
import {why} from './levels.mjs?v=53';
import {ballotTable, ballotText, checkTables, linkText, tieRule} from './text-report.mjs?v=32';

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

// The page marks some lines of the count: gold for the winner, purple for the other finalist, and a box around the
// sentence that settles the scoring round. A badge stands on the row where the count decides, so a tied choice has none yet.
const mark = (line,role,badge = '') => ({line,role,badge});

// A heading and a rule for each step, a row for each choice, and a sentence that says where it stands.
function lh(given, report) {
  const f = facts(given,report), {names} = f, width = Math.max('Equal Support'.length,...names.map(name => name.length));
  const row = (name,n,note) => '   '+name.padEnd(width)+'  —  '+String(n).padStart(3)+(note ? '  —  '+note : '');
  const spot = ({at,tied}) => tied ? 'Tied for '+place[at]+' place' : capital(place[at])+' place';
  const tie = (n,at,still = '') => 'There’s '+still+wayTie(n)+place[at]+'.';
  const role = name => name === f.winner ? 'winner' : 'finalist', group = f.order.filter(i => f.scores[i] === f.cutoff), open = 2-f.safe;
  const through = (i,line,yes) => yes ? mark(line,role(names[i]),'Finalist (Advances)') : line;
  const scoring = ['[Scoring round]','The two choices with the most stars advance.',...f.order.map(i => through(i,row(names[i],f.scores[i],spot(f.rank(i))),f.scores[i] > f.cutoff || f.scores[i] === f.cutoff && group.length === open))];
  scoring.push(group.length > open ? (f.safe ? advance([names[f.order[0]]])+', but there’s '+wayTie(group.length)+'second.' : tie(group.length,1)) : mark(advance(f.finalists)+'.','settled'));
  const rules = {lost:'Compare the tied choices one on one.\nThe choice with the fewest matchups lost comes first.',votes:'Compare the tied choices one on one.\nThe one with more votes advances.',
    fives:'Count the five-star ratings. More is better.',stars:'Compare the total stars. The finalist with more stars wins.'};
  function steps(all, round, draw, seated) {
    const blocks = [], first = round === 'Scoring round', number = {lost:'First',votes:'First',stars:'First',fives:'Second'};
    let gone = seated;
    for (const step of all) {
      if (step.said) {
        const same = !first && f.scoringDraw;
        blocks.push(['['+round+' · The draw]','The ballots don’t break this tie, so the '+(same ? 'same draw decides.' : 'order drawn in advance decides.'),...same ? [] : ['Draw · '+f.lot.join(', ')+'.'],'Still tied · '+list(draw.group.map(i => names[i]))+'.',first ? mark(advance(draw.picked)+' by lot.','settled') : draw.picked[0]+' wins by lot.']);
        continue;
      }
      const {kind,group,values,through:ahead = [],out = []} = step, title = '['+round+' · '+number[kind]+' tiebreaker]', left = group.filter(i => !ahead.includes(i) && !out.includes(i));
      const value = i => kind === 'lost' ? -values[i] : values[i], at = i => { const {at,tied} = f.rank(i,group,value); return {at:at+gone,tied}; };
      const lines = best(step).map(i => {
        const line = row(names[i],values[i]+(kind === 'lost' ? ' lost' : ''),out.includes(i) && first ? 'Out' : spot(at(i)));
        return first ? through(i,line,ahead.includes(i)) : mark(line,role(names[i]),ahead.includes(i) ? 'Winner' : 'Finalist');
      });
      if (kind === 'votes') lines.push(row('Equal Support',step.equal));
      const again = blocks.at(-1)?.[0] === title;
      gone += ahead.length;
      const who = ahead.map(i => names[i]), end = left.length ? who.length ? advance(who)+', but there’s still '+wayTie(left.length)+place[gone+1]+'.'
        : out.length ? list(out.map(i => names[i]))+(out.length === 1 ? ' is' : ' are')+' out, but there’s still '+wayTie(left.length)+place[gone+1]+'.' : tie(left.length,gone+1,'still ')
        : first ? mark(advance(f.finalists)+'.','settled') : who[0]+' wins.';
      if (again) blocks.at(-1).push('Now compare only '+list(group.map(i => names[i]))+', on the same ballots.',...lines,end);
      else blocks.push([title,rules[kind],...lines,end]);
    }
    return blocks;
  }
  const top = f.votes[f.winner] === f.votes[f.other];
  const runoff = ['[Automatic runoff]','Each ballot gives one vote to the finalist it scored higher.','Equal scores give neither finalist a vote.',...f.pair.map((name,i) => mark(row(name,f.votes[name],top ? 'Tied for first place' : i ? 'Second place' : 'First place'),role(name),top || i ? 'Finalist' : 'Winner')),row('Equal Support',f.equal),
    top ? tie(2,1) : f.winner+' wins.',...f.expressed ? [(f.equal ? 'Of the '+plural(f.expressed,'ballot')+' with a preference ('+(f.expressed+f.equal)+' in all) · ' : plural(f.expressed,'ballot')+' with a preference · ')+f.pair.map(name => name+' '+share(f.votes[name],f.expressed)).join(', ')+'.'] : []];
  // The first tie says whose rule breaks it, because other programs can pick another winner.
  const first = steps(f.scoring,'Scoring round',f.scoringDraw,f.safe), second = steps(f.runoff,'Automatic runoff',f.runoffDraw,0);
  [...first,...second][0]?.splice(1,0,tieRule(f.scores));
  // The count comes first and the tables for checking it come last. In a table the names stay dark, like the
  // headings above them. Only the finalists' headings over the ballots have their colors.
  const lines = [scoring,...first,runoff,...second,['[Winner]',mark(f.winner,'elected')]].flatMap((block,i) => i ? ['',...block] : block).flatMap(one => one.line ? one : one.split('\n'));
  return {count:lines.map(one => one.line ?? one).join('\n')+'\n',marks:lines.flatMap(({role,badge},at) => role ? {at,role,badge} : []),
    roles:names.map(name => f.finalists.includes(name) ? role(name) : ''),tables:checkTables(given,report)};
}

export const lhReport = (given, report) => ({title:given.title || 'Practice ballots',result:headline(report),why:why(report),ballots:ballotTable(given,report),...lh(given,report)});
export const lhText = ({title,result,why:reason,ballots,count,tables}, link) => [[title,result,reason].filter(Boolean).join('\n'),...[ballotText(ballots),count,tables].map(part => part.trimEnd())].join('\n\n')+'\n'+linkText(link);
