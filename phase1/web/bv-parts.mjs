// The bars and the pie that the Lab and Report à la BV share, and the star on a ballot. Each page sets the size in its own CSS.
const svgSpace = 'http://www.w3.org/2000/svg';
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key,value] of Object.entries(props)) if (value) node.setAttribute(key,value);
  node.append(...children.filter(Boolean));
  return node;
}

// One bar per choice, with its stars at the end. size is the bar's length as a share of the longest bar.
// Report à la BV puts the total in the bar. In the Lab it always follows the bar.
export const scoringBars = (choices, after = false) => choices.map(({name,n,size,color}) => {
  const bar = h('i',{class:color}), number = h('span',{},String(n),h('span',{class:'unseen'},n === 1 ? ' star' : ' stars'));
  bar.style.width = after ? 'calc((100% - 2.6rem)*'+size.toFixed(5)+')' : (size*100).toFixed(3)+'%';
  // A short bar has no room for its number.
  const inside = !after && size >= .3;
  if (inside) bar.append(number);
  return h('div',{},h('strong',{class:color},name),h('p',{},bar,!inside && number));
});

// The winner comes first. Its part starts at the top and goes left, as on BetterVoting.
// Labels sit reach away from the middle. A slice below the smallest share has none. The key has every number.
export function pie(parts, {smallest = 0, reach = 68} = {}) {
  const at = (turn,r) => [110-r*Math.sin(2*Math.PI*turn),110-r*Math.cos(2*Math.PI*turn)].map(v => v.toFixed(2)).join(' ');
  const svg = document.createElementNS(svgSpace,'svg');
  const draw = (tag,props,text = '') => {
    const node = document.createElementNS(svgSpace,tag);
    for (const [key,value] of Object.entries(props)) node.setAttribute(key,value);
    node.textContent = text;
    svg.append(node);
  };
  svg.setAttribute('viewBox','0 0 220 220');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',parts.map(({name,label}) => name+' '+label).join(', '));
  let from = 0;
  // A finalist with no votes has no slice. BetterVoting writes its 0% on the other finalist's color, which misleads.
  const shown = parts.filter(({part}) => part).map(slice => ({...slice,from,to:from += slice.part}));
  for (const {part,from,to,color} of shown) {
    if (part === 1) draw('circle',{cx:110,cy:110,r:100,class:color});
    else draw('path',{d:'M110 110L'+at(from,100)+'A100 100 0 '+(part > .5 ? 1 : 0)+' 0 '+at(to,100)+'Z',class:color});
  }
  for (const {part,from,label,color} of shown) {
    if (part < smallest) continue;
    // A narrow slice has more room near its edge, for smaller numbers.
    const narrow = part < .2, [x,y] = part === 1 ? [110,110] : at(from+part/2,narrow ? 68 : reach).split(' ');
    draw('text',{x,y,class:color+(narrow ? ' narrow' : '')},label);
  }
  return svg;
}

// BetterVoting's chart has only percentages. The key gives the votes too. text says something else than votes,
// and a line without a color has no slice.
export const pieKey = parts => h('ul',{},...parts.map(({name,n,label,color,chosen,text},i) => h('li',{class:chosen && 'chosen'},h('i',{class:color || 'none'}),
  h('strong',{class:color},(i || text ? '' : '⭐ ')+name),h('span',{},(text ?? n+(n === 1 ? ' vote' : ' votes'))+' · '+label))));

// A star like the ones at the top of a BetterVoting ballot.
export function star() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg'), path = document.createElementNS('http://www.w3.org/2000/svg','path');
  svg.setAttribute('viewBox','-28 -28 56 56');
  svg.setAttribute('aria-hidden','true');
  path.setAttribute('d','M0-26 7.6-8.7 26-7 12 5.4 15.7 24 0 14 -16.2 23.3 -12.4 5.4 -26-7 -7.6-8.7Z');
  svg.append(path);
  return svg;
}
