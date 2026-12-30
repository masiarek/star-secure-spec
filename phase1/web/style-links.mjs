// Two shorter ways to read the count, linked beside the Full report. Each one opens the same ballots.
export const styles = [
  ['lh','LH style','Every step under its own heading, after the Library’s version of Larry Hastings’ starvote report'],
  ['short','Short','The result in a few lines']
];
// The Full report's link has the ballots after its #.
export const styleLink = (key, hash) => 'report-style.html?style='+key+'#'+hash.replace(/^[^#]*#/,'');
