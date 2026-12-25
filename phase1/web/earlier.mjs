// Some links ask for things only the earlier Lab has, such as the method comparison or a tie
// replay. They keep working by opening that page. So does a phone, because this screen is
// laid out for a computer.
export function earlierLab(search, hash, narrow) {
  const asks = new URLSearchParams(search);
  const only = /^#(compare|practice-file|balance|tie-settings)/.test(hash) || asks.has('guide') ||
    asks.get('example') === 'tie' || ['advanced','data'].includes(asks.get('report'));
  return only || narrow ? 'play-classic.html'+search+hash : null;
}
