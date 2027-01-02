// The Charts view. Each star total is built from one piece per ballot and each
// runoff bar from one tile per ballot, so a learner can trace a single voter.
import {runoffStats, scoreOrder, stars} from './tabulation.mjs?v=31';

const plural = (n,unit) => n+' '+unit+(n===1?'':'s');

// Short names for the people behind the practice ballots, in A to Z order.
export const voterNames = ['Abby','Ben','Cara','Dan','Ella','Finn','Gwen','Hugo','Iris','Jack','Kate','Leo','Mona',
  'Nick','Olga','Paul','Quinn','Ruth','Sam','Tess','Uma','Vic','Wes','Xena','Yuri','Zoe'];

// Which color a choice gets. A color that suits the name comes first, such as brown for Chocolate, so a flavor
// looks the same in every scenario. Any other choice uses the color of its column, or the first one that is free.
const own = {Chocolate:0,Coconut:0,Vanilla:1,Blue:1,Mint:2,'Chocolate Mint':2,Pistachio:2,Lime:2,Pear:2,Green:2,Strawberry:3,Berry:3,Apple:3,Pink:3,
  Coffee:4,Purple:4,'Chocolate Fudge':4,Fudge:4,Rocky:5,'Rocky Road':5,Peach:5,Orange:5,Mango:5,Lemon:5,'Chocolate Chip':5,Milk:'milk','Milk Chocolate':'milk',Dark:'dark','Dark Chocolate':'dark'};
export function choiceColor(names, name) {
  const colors = new Map(), taken = new Set(), take = (who,color) => { colors.set(who,color); taken.add(color); };
  for (const who of names) if (Object.hasOwn(own,who) && !taken.has(own[who])) take(who,own[who]);
  names.forEach((who,i) => {
    if (colors.has(who)) return;
    let color = i;
    if (taken.has(color)) for (color = 0; taken.has(color);) color++;
    take(who,color);
  });
  return 'choice-'+(colors.get(name) ?? -1);
}

// The text report in pieces, each with its class. Section names stand out. In a row with columns a choice's name
// has the color of its bar, and sentences stay plain. The draw order is the one line of a tie that doesn't come
// from the ballots, so it has a band behind it. The Library's Labs use the same rules (voting_lab/words.mjs).
// Beside the title of each round, a small link opens the Library's page about it. The rule under the title stays plain.
const learnPages = 'https://masiarek.github.io/star-voting-library/01_STAR/01_Learn/', countPages = learnPages+'the_count/';
export const roundPages = {
  '[Scoring round]':countPages+'STAR_Scoring_Round.html#what-the-round-does',
  '[Automatic runoff]':countPages+'STAR_Automatic_Runoff.html#first-the-whole-idea-on-one-ballot'
};
// The line that says BetterVoting breaks this tie differently has the same small link, to the page that compares the two rules.
export const rulePages = {
  'Tie rule · the STAR Voting Library’s. BetterVoting’s is different when three or more tie.':learnPages+'Tie_Breaking_STAR/three_way_tie_rules.html'
};
export function reportParts(text, names) {
  const exact = [...names].sort((a,b) => b.length-a.length).map(name => name.replace(/[\\^$.*+?()[\]{}|]/g,'\\$&'));
  const choice = new RegExp('(?<![\\p{L}\\p{N}])('+exact.join('|')+')(?![\\p{L}\\p{N}])','u');
  return text.split(/(\n)/).flatMap(line => /^\[.+\]$/.test(line) ? [[line,'section']]
    : names.length && line.startsWith('Draw · ') ? line.split(new RegExp(choice,'gu')).map((part,i) => [part,i%2 ? 'draw '+choiceColor(names,part) : 'draw'])
    : names.length && line.includes('  —  ') ? line.split(choice).map((part,i) => [part,i%2 ? choiceColor(names,part) : '']) : [[line,'']]).filter(([part]) => part);
}
export const paintReport = (box, text, names) => box.replaceChildren(...reportParts(text,names).flatMap(([part,kind]) => {
  const piece = kind ? Object.assign(document.createElement('b'),{className:kind,textContent:part}) : part;
  const round = kind === 'section' && roundPages[part], href = round || rulePages[part];
  if (!href) return [piece];
  const link = Object.assign(document.createElement('a'),{className:'learn-more',textContent:'learn more',href,target:'_blank',rel:'noopener',title:round ? 'How this round works, in the STAR Library' : 'The two tie rules on the same ballots, in the STAR Library'});
  link.setAttribute('aria-label','Learn more about '+(round ? 'the '+part.slice(1,-1).toLowerCase() : 'the two tie rules'));
  return [piece,link];
}));

const smallCount = 24; // Above this, single pieces are too narrow to follow.

// Everything the bars show, without touching the page.
export function chartLines(report, ballots, voters, room = ballots.length) {
  const {scores, finalists} = report;
  const names = report.setup.candidates;
  const small = ballots.length <= smallCount;
  const slots = Math.max(room,ballots.length,1);
  const top = (finalists ?? []).map(name => names.indexOf(name));
  const order = [...top,...scoreOrder(scores).filter(i => !top.includes(i))];
  const starLines = order.map(i => ({
    name:names[i], color:choiceColor(names,names[i]), caption:stars(scores[i]), out:!!finalists && !top.includes(i),
    size:ballots.length/slots,
    parts:small ? ballots.map((row,b) => ({id:voters[b].id, size:row[i]/(5*slots), text:ballots.length <= 12 && row[i] ? String(row[i]) : ''}))
      : [{id:'all', size:scores[i]/(5*slots), text:''}]
  }));
  const stats = runoffStats(report);
  if (!stats) return {starLines, voteLines:[]};
  const {expressed,equal,rows} = stats;
  const [a,b] = top;
  const side = row => row[a] === row[b] ? 2 : row[a] > row[b] ? 0 : 1;
  const voteLines = [0,1,2].filter(s => s < 2 || equal).map(s => {
    const [, count,,share] = rows[s];
    return {
      name:s < 2 ? finalists[s] : 'Equal Support', color:s < 2 ? choiceColor(names,finalists[s]) : 'choice--1',
      caption:s < 2 ? plural(count,'vote')+(expressed ? ' · '+share.replace('.0%','%') : '') : plural(count,'ballot'),
      size:s < 2 ? expressed/slots : 0, half:s < 2 && expressed > 0,
      parts:small ? ballots.flatMap((row,n) => side(row) === s ?
        [{id:voters[n].id, size:1/slots, text:ballots.length <= 9 && voters[n].name || (ballots.length <= 12 ? String(n+1) : '')}] : [])
        : [{id:'all', size:count/slots, text:''}]
    };
  });
  return {starLines, voteLines};
}

// Moving a node in the page normally stops its motion. Newer browsers can keep it.
const place = (box,node,next) => node.parentNode === box && box.moveBefore ? box.moveBefore(node,next) : box.insertBefore(node,next);

const percent = size => (size*100).toFixed(4)+'%';

// Reuse the rows and pieces already on the page. CSS then moves each one from
// its old size to its new size, so a learner sees which piece changed.
export function drawBars(box, lines, animate) {
  const live = animate && box.offsetParent !== null && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!live) box.replaceChildren();
  const before = new Map([...box.children].map(row => [row,row.getBoundingClientRect().top]));
  const old = new Map([...box.children].map(row => [row.dataset.name,row]));
  const rows = lines.map(({name,color,caption,out,size,half,parts}) => {
    let row = old.get(name);
    if (!row) {
      row = document.createElement('div');
      row.dataset.name = name;
      const track = document.createElement('div');
      track.className = 'track';
      track.setAttribute('aria-hidden','true');
      track.append(document.createElement('div'));
      row.append(name,track,document.createElement('span'));
    }
    row.className = 'bar stack '+color+(out ? ' out' : '')+(half ? ' half' : '');
    row.lastChild.textContent = caption;
    const track = row.querySelector('.track');
    track.firstChild.className = 'reach';
    track.firstChild.style.width = percent(size);
    const pieces = new Map([...track.querySelectorAll('.piece:not(.gone)')].map(p => [p.dataset.id,p]));
    let added = false, spot = track.firstChild.nextSibling;
    for (const {id,size,text} of parts) {
      let piece = pieces.get(String(id));
      pieces.delete(String(id));
      if (!piece) {
        piece = document.createElement('div');
        piece.className = 'piece';
        piece.dataset.id = id;
        piece.append(document.createElement('b'));
        if (live) piece.style.width = '0%';
        added = true;
      }
      // Leave a piece alone when it is already in ballot order.
      while (spot?.classList.contains('gone') || (spot && !parts.some(p => String(p.id) === spot.dataset.id))) spot = spot.nextSibling;
      if (spot === piece) spot = spot.nextSibling;
      else place(track,piece,spot);
      // Keep the old number while a piece shrinks to nothing.
      if (text || !live) piece.firstChild.textContent = text;
      piece.dataset.size = percent(size);
    }
    for (const piece of pieces.values()) {
      piece.classList.add('gone');
      piece.dataset.size = '0%';
      if (!live || !piece.offsetWidth) piece.remove();
      for (const end of ['transitionend','transitioncancel']) piece.addEventListener(end,() => piece.remove());
    }
    if (live && added) row.offsetWidth; // Start new pieces from zero.
    for (const piece of track.querySelectorAll('.piece')) piece.style.width = piece.dataset.size;
    return row;
  });
  for (const row of [...box.children]) if (!rows.includes(row)) row.remove();
  // Move a row only when its place changed. Re-adding it would stop its motion.
  rows.forEach((row,i) => { if (box.children[i] !== row) place(box,row,box.children[i] ?? null); });
  if (!live) return;
  for (const row of rows) {
    const from = before.get(row), to = row.getBoundingClientRect().top;
    if (from !== undefined && Math.abs(from-to) > 1) {
      row.animate([{transform:'translateY('+(from-to)+'px)'},{transform:'none'}],{duration:450,easing:'ease-in-out'});
    }
  }
}

// One ballot in words, for the voter whose name was selected.
export function followBallot(report, row, who) {
  const names = report.setup.candidates;
  const list = names.map((name,i) => name+' '+row[i]);
  const gave = who+' gave '+list.slice(0,-1).join(', ')+' and '+list.at(-1)+'.';
  if (!report.finalists) return gave+' There is no runoff yet.';
  const [a,b] = report.finalists.map(name => names.indexOf(name));
  if (row[a] === row[b]) return gave+' Both finalists have the same score, so this ballot shows equal support. Neither finalist gets a runoff vote from it.';
  const [high,low] = row[a] > row[b] ? [a,b] : [b,a];
  return gave+' In the runoff, '+names[high]+' has more stars than '+names[low]+' here, so '+names[high]+' gets this vote.';
}
