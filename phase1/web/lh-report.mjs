// The Step by step report, once called LH style. Its layout follows the Library's version of Larry Hastings' starvote.
// It has three parts: the ballots, the count and the tables for checking. The page draws them, and Copy writes them as
// plain text. It took over what only the Full report had, so the Lab has one report.
import {countView, headline} from './glance.mjs?v=24';
import {why} from './levels.mjs?v=55';
import {ballotTable, ballotText, checkTables, linkText} from './text-report.mjs?v=34';

// The count comes first and the tables for checking it come last. In a table the names stay dark, like the
// headings above them. Only the finalists' headings over the ballots have their colors.
export function lhReport(given, report) {
  const {text:count,marks} = countView(report,true);
  return {title:given.title || 'Practice ballots',result:headline(report),why:why(report),ballots:ballotTable(given,report),count,marks,
    roles:given.names.map(name => name === report.winner ? 'winner' : report.finalists.includes(name) ? 'finalist' : ''),tables:checkTables(given,report)};
}
export const lhText = ({title,result,why:reason,ballots,count,tables}, link) => [[title,result,reason].filter(Boolean).join('\n'),...[ballotText(ballots),count,tables].map(part => part.trimEnd())].join('\n\n')+'\n'+linkText(link);
