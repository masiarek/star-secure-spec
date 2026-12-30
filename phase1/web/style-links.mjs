// Report styles on trial, linked beside the Full report. Each one opens the same ballots.
export const styles = [
  ['lh','LH style','Every step under its own heading, after the Library’s version of Larry Hastings’ starvote report'],
  ['short','Short','The result in a few lines'],
  ['story','Story','The count in plain sentences'],
  ['tables','Tables','Only tables, ready to paste into a document or a spreadsheet'],
  ['bv','BetterVoting','Bars, a pie and tables, laid out like a BetterVoting results page']
];
// The Full report's link has the ballots after its #. The BetterVoting page takes a blank as 0.
export function styleLink(key, hash) {
  const ballots = hash.replace(/^[^#]*#/,'');
  if (key !== 'bv') return 'report-style.html?style='+key+'#'+ballots;
  const link = new URLSearchParams(ballots);
  link.set('rows',(link.get('rows') ?? '').replaceAll('-','0'));
  return 'report-bv.html#'+link;
}
