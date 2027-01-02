// A table of scores to type in or paste into. Level 6 of levels.html works the same way.
import {longest} from './blank-grid.mjs?v=10';
import {pickList} from './pick-list.mjs?v=2';
import {castBallots, duplicateBallot, nextBlankRow, nextVoter, pasteRows, readPaste} from './levels.mjs?v=57';

export const maxBallots = 100;
const options = [...[5,4,3,2,1,0].map(n => ({value:n,text:String(n),stars:n,note:{0:'Worst',5:'Best'}[n],label:n+(n === 1 ? ' star' : ' stars')})),{value:null,text:'Blank',note:'counts as 0'}];
const node = (tag,props = {},...children) => {
  const made = Object.assign(document.createElement(tag),props);
  made.append(...children);
  return made;
};

// commit(change) saves the ballots for Undo, runs the change and draws the page again.
export function scoreGrid(box, {commit, tell, onPick, onRow, onRename, color}) {
  let names = [], state = null, renaming = null, pressed = false, at = {row:0,col:0}, typed = false;
  const head = node('tr'), body = node('tbody'), sums = node('tr'), table = node('table',{},node('thead',{},head),body,node('tfoot',{},sums));
  const sample = (kind,text) => node('b',{className:kind},text);
  const marks = node('p',{className:'tip marks',hidden:true},node('span',{},sample('voted','5'),' Runoff vote'),node('span',{},sample('level','3'),sample('level','3'),' Equal Support'));
  box.append(table);
  box.after(marks);
  // The runoff vote has a column of its own, however many choices there are. If the table is too wide, the space between
  // the columns shrinks, then the headings do, and then a name can break. The column goes last, and from then on a filled score is the runoff vote.
  let fit = 0;
  const sizes = ['','snug','snug small','snug small cut','snug','snug small cut'], wide = () => fit > 3, tooWide = () => box.scrollWidth > box.clientWidth+1;
  const rowsNow = () => state.ballots.length < maxBallots
    ? {rows:[...state.ballots,names.map(() => null)],who:[...state.voters,nextVoter(state.voters)]} : {rows:state.ballots,who:state.voters};

  // Keeps the runoff vote's column wide enough for any vote, so that no vote changes the layout.
  const room = () => {
    const cell = node('td',{className:'room'});
    cell.dataset.votes = [...names,'Equal Support'].join('\n');
    return cell;
  };
  const heading = i => {
    const button = node('button',{className:'rename',tabIndex:-1,title:'Type your own name'},names[i]);
    button.dataset.rename = i;
    return button;
  };

  // canRename turns the choices in the heading into buttons. Tab still goes straight to the scores,
  // and the up arrow reaches the heading from the first row.
  function draw(next, votes, picked, totals, finalists, canRename) {
    const inGrid = body.contains(document.activeElement);
    if (state !== next) {
      at = {row:0,col:0};
      box.scrollTop = 0;
    }
    state = next;
    if (names !== state.names) {
      names = state.names;
      at.col = Math.min(at.col,names.length-1);
      fit = 0;
    }
    table.className = sizes[fit];
    marks.hidden = !wide();
    // Every choice has its color. Without the Runoff vote column, only the two finalists keep theirs.
    const tone = name => wide() && finalists && !finalists.includes(name) ? 'out' : color(names,name);
    head.replaceChildren(node('th',{scope:'col'},'Voter'),
      ...names.map((name,i) => node('th',{scope:'col',className:tone(name)},canRename ? heading(i) : name,...(finalists?.includes(name) ? [node('span',{className:'unseen'},', finalist')] : []))),
      ...(wide() ? [] : [node('th',{scope:'col'},'Runoff vote')]),node('th',{},node('span',{className:'unseen'},'Remove')));
    const {rows,who} = rowsNow(), counted = castBallots(state).at;
    // An open ballot is the row in use, also when it came from a link.
    if (picked !== null && !inGrid) at = {row:picked,col:0};
    at.row = Math.min(at.row,rows.length-1);
    body.replaceChildren(...rows.map((row,r) => {
      const vote = votes[r] ?? '', name = node('button',{className:'who',tabIndex:-1,title:'Show this ballot (B key)'},who[r]);
      const line = node('tr',{className:(counted.includes(r) ? '' : 'waiting')+(picked === r ? ' picked' : '')},node('td',{},name));
      name.dataset.pick = r;
      name.setAttribute('aria-pressed',String(picked === r));
      row.forEach((score,c) => {
        const mark = !wide() ? '' : vote === names[c] ? 'voted' : vote === 'Equal Support' && finalists.includes(names[c]) ? 'level' : '';
        const cell = node('input',{className:('cell '+mark+(mark === 'voted' ? ' '+color(names,vote) : '')).trim(),type:'text',inputMode:'numeric',autocomplete:'off',value:score ?? ''});
        cell.setAttribute('aria-label',who[r]+', '+names[c]+(mark === 'voted' ? ', runoff vote' : mark ? ', Equal Support' : ''));
        Object.assign(cell.dataset,{r,c});
        line.append(node('td',{},cell));
      });
      if (!wide()) line.append(node('td',{className:'vote '+(vote === 'Equal Support' ? 'equal' : vote && color(names,vote))},vote));
      const remove = node('button',{className:'remove',tabIndex:-1,title:'Remove '+who[r]+' (Shift and Delete in the row)'},'×');
      remove.setAttribute('aria-label','Remove '+who[r]);
      remove.dataset.remove = r;
      line.append(node('td',{},...(r < state.ballots.length ? [remove] : [])));
      return line;
    }));
    sums.replaceChildren(node('th',{scope:'row'},'Total'),...names.map((name,i) => node('td',{className:tone(name)},String(totals[i]))),...(wide() ? [] : [room()]),node('td'));
    if (inGrid) focus();
    if (fit < sizes.length-1 && tooWide()) {
      fit++;
      draw(next,votes,picked,totals,finalists,canRename);
    }
  }
  function focus(row = at.row, col = at.col) {
    const line = body.children[row], cell = line?.querySelectorAll('.cell')[col];
    cell?.focus({preventScroll:true});
    line?.scrollIntoView({block:'nearest'});
  }

  // Save the name being typed. False means the name can't be used.
  function saveName() {
    const {field,col} = renaming;
    renaming = null;
    return onRename(col,field.value);
  }
  function editName(col) {
    if (renaming) saveName();
    const cell = head.children[col+1], field = node('input',{className:'rename',type:'text',autocomplete:'off',size:1,maxLength:longest,value:names[col]});
    field.setAttribute('aria-label','Name of choice '+(col+1));
    cell.replaceChildren(field);
    renaming = {field,col};
    field.focus();
    field.select();
    // Drawing the table again would swallow a click, so a click comes first.
    field.onblur = () => {
      const save = () => { if (renaming?.field === field) saveName(); };
      if (pressed) for (const end of ['pointerup','pointercancel']) addEventListener(end,() => setTimeout(save),{once:true});
      else setTimeout(save);
    };
    field.onkeydown = event => {
      event.stopPropagation();
      const {key} = event;
      if (key === 'Escape') {
        renaming = null;
        cell.replaceChildren(heading(col));
        cell.firstChild.focus();
      }
      if (key !== 'Enter' && key !== 'Tab') return;
      event.preventDefault();
      const typed = field.value;
      // A name that can't be used stays open, ready for another try.
      if (!saveName()) {
        editName(col);
        renaming.field.value = typed;
        return renaming.field.select();
      }
      const to = col+(event.shiftKey ? -1 : 1);
      if (to >= names.length) focus(0,0);
      else if (to < 0) head.children[1].firstChild.focus();
      else editName(to);
    };
    field.onpaste = event => event.stopPropagation();
  }
  addEventListener('pointerdown',({target}) => { pressed = !target.closest?.('select'); },true);
  for (const end of ['pointerup','pointercancel']) addEventListener(end,() => { pressed = false; },true);

  const rowInUse = () => body.contains(document.activeElement) ? at.row : null;
  function nextBlank() {
    const row = nextBlankRow(rowsNow().rows,rowInUse() ?? undefined);
    if (row !== null) focus(row,0);
  }
  function duplicate() {
    const copy = duplicateBallot(state,rowInUse());
    if (!copy) return tell('There is no previous ballot to duplicate.',true);
    const {ballots,voters,to,here} = copy;
    if (to >= maxBallots) return tell('The limit is '+maxBallots+' ballots.',true);
    commit(next => Object.assign(next,{ballots,voters}));
    // Like a typed ballot, the copy leaves the cursor in the next row, ready for another one.
    if (here) focus(Math.min(to+1,rowsNow().rows.length-1),0);
    else end();
  }
  const end = () => { box.scrollTop = box.scrollHeight; };

  // The empty last row turns into a voter with its first score, and back again.
  function setScore(row, col, score) {
    if ((state.ballots[row]?.[col] ?? null) === score) return;
    commit(next => {
      if (row === next.ballots.length) {
        next.voters.push(nextVoter(next.voters));
        next.ballots.push(names.map(() => null));
      }
      next.ballots[row][col] = score;
      if (row === next.ballots.length-1 && next.ballots[row].every(value => value === null)) { next.ballots.pop(); next.voters.pop(); }
    });
  }
  function step(by) {
    const last = rowsNow().rows.length*names.length-1, next = Math.min(Math.max(at.row*names.length+at.col+by,0),last);
    at = {row:Math.floor(next/names.length),col:next%names.length};
    focus();
  }
  function enter(score) {
    setScore(at.row,at.col,score);
    if (score !== null) step(1);
    typed = score !== null;
  }
  function paste(text) {
    const inGrid = body.contains(document.activeElement);
    // With no box in use, new rows join at the end.
    const from = inGrid ? at : {row:Math.min(state.ballots.length,maxBallots-1),col:0};
    const pasted = readPaste(text,names,from.col);
    if (pasted.error) return tell(pasted.error,true);
    const {length} = pasted.rows;
    if (from.row+length > maxBallots) return tell('That would be '+(from.row+length)+' ballots. The limit is '+maxBallots+'. Nothing was pasted.',true);
    commit(next => Object.assign(next,pasteRows(next,pasted,from.row,names)));
    if (inGrid && (length > 1 || pasted.rows[0].scores.length > 1)) focus(Math.min(from.row+length,rowsNow().rows.length-1),0);
    else body.children[from.row+length-1]?.scrollIntoView({block:'nearest'});
    tell('Pasted '+length+(length === 1 ? ' row' : ' rows')+'. Undo takes '+(length === 1 ? 'it' : 'them')+' back.');
  }

  function removeBallot(row) {
    if (row >= state.ballots.length) return tell('This row has no ballot yet.');
    const name = state.voters[row];
    commit(next => { next.ballots.splice(row,1); next.voters.splice(row,1); },row);
    tell(name+' is removed. Undo brings the ballot back.');
  }

  box.addEventListener('focusin',({target}) => {
    if (!target.matches('.cell')) return;
    at = {row:Number(target.dataset.r),col:Number(target.dataset.c)};
    target.select();
    onRow(at.row);
  });
  // Keys are handled below. This is for dictation and other ways to fill a box.
  box.addEventListener('input',({target}) => {
    if (!target.matches('.cell')) return;
    const last = target.value.trim().slice(-1);
    if (last && !/[0-5]/.test(last)) { target.value = state.ballots[at.row]?.[at.col] ?? ''; tell('Scores go from 0 to 5.',true); }
    else enter(last ? Number(last) : null);
  });
  box.addEventListener('click',({target}) => {
    const {pick,remove,rename} = target.dataset;
    if (rename !== undefined) return editName(Number(rename));
    if (pick !== undefined) {
      at = {row:Number(pick),col:0};
      onPick(at.row);
    }
    if (remove !== undefined) removeBallot(Number(remove));
  });
  // A right click lists what the box can hold. With Shift, the browser shows its own menu.
  box.addEventListener('contextmenu',event => {
    if (!event.target.matches('.cell') || event.shiftKey) return;
    event.preventDefault();
    const row = Number(event.target.dataset.r), col = Number(event.target.dataset.c);
    focus(row,col);
    const {rows,who} = rowsNow();
    pickList(body.children[row].querySelectorAll('.cell')[col],{label:who[row]+', '+names[col],now:rows[row][col] ?? null,options:options,
      pick:score => setScore(row,col,score),leave:() => focus(row,col)});
  });
  box.addEventListener('keydown',event => {
    const {key} = event, after = typed, {rename} = event.target.dataset;
    if (rename !== undefined && /^Arrow(Left|Right|Down)$/.test(key)) {
      event.preventDefault();
      const col = Number(rename);
      if (key === 'ArrowDown') focus(0,col);
      else head.children[col+(key === 'ArrowLeft' ? 0 : 2)]?.querySelector('.rename')?.focus();
    }
    if (event.ctrlKey || event.metaKey || event.altKey || !event.target.matches('.cell')) return;
    if (key !== 'Shift') typed = false;
    const last = rowsNow().rows.length-1;
    if (event.shiftKey && (key === 'Delete' || key === 'Backspace')) {
      // The next ballot moves up into this row, and the cursor stays. A held key removes only one.
      if (!event.repeat) removeBallot(at.row);
      focus(Math.min(at.row,rowsNow().rows.length-1));
    } else if (/^[0-5]$/.test(key)) enter(Number(key));
    // A digit has already moved on, so the Tab or Enter many people press next stays put.
    else if (after && !event.shiftKey && (key === 'Tab' || key === 'Enter' && !at.col)) { /* already there */ }
    else if (key === 'ArrowLeft' || key === 'ArrowRight') step(key === 'ArrowLeft' ? -1 : 1);
    else if (key === 'ArrowUp' && !at.row && head.querySelector('.rename')) head.children[at.col+1].firstChild.focus();
    else if (key === 'ArrowUp') focus(Math.max(at.row-1,0));
    else if (key === 'ArrowDown') focus(Math.min(at.row+1,last));
    else if (key === 'Enter') focus(Math.min(at.row+1,last),0);
    else if (key === 'Delete' || key === 'Backspace' && (state.ballots[at.row]?.[at.col] ?? null) !== null) enter(null);
    else if (key === 'Backspace') step(-1);
    else if (/^[6-9]$/.test(key)) tell('Scores go from 0 to 5.',true);
    else if (key.length !== 1 || /[abncderfghlmstw?]/i.test(key) || event.shiftKey && /^Digit/.test(event.code)) return; // The page's own shortcuts.
    event.preventDefault();
  });
  // Another voter's row is chosen without the cursor.
  const show = row => body.children[row]?.scrollIntoView({block:'nearest'});
  return {draw, show, paste, refit:() => { fit = 0; }, setScore, nextBlank, duplicate, end, row:() => at.row};
}
