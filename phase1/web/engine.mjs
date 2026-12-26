// The counter's IDs take only letters, digits, _ and -. A choice with any other name is counted
// under a plain ID, and the report gets the real names back.
const plain = /^[A-Za-z0-9_-]{1,64}$/;
function withIds(record) {
  const {setup} = record, names = setup?.candidates;
  const readable = Array.isArray(names) && names.every(name => typeof name === 'string' && name.trim() && name.length <= 64);
  if (!readable || names.every(name => plain.test(name))) return {record, back:report => report};
  const id = name => names.includes(name) ? 'choice-'+names.indexOf(name) : name, name = id => names[Number(id.slice(7))];
  const {tie_policy:policy} = setup, order = policy?.lot_order;
  return {
    record:{...record,setup:{...setup,candidates:names.map(id),...(order ? {tie_policy:{...policy,lot_order:order.map(id)}} : {})}},
    back:report => ({...report,setup,...(report.finalists ? {finalists:report.finalists.map(name)} : {}),...(report.winner ? {winner:name(report.winner)} : {})})
  };
}

export async function counter(bytes) {
  const {instance} = await WebAssembly.instantiate(bytes);
  const {prepare, calculate, output, memory} = instance.exports;
  return given => {
    const {record, back} = withIds(given);
    const data = new TextEncoder().encode(JSON.stringify(record));
    const start = prepare(data.length);
    new Uint8Array(memory.buffer, start, data.length).set(data);
    const length = calculate();
    const result = new Uint8Array(memory.buffer, output(), length);
    const report = JSON.parse(new TextDecoder().decode(result));
    if (report.error) throw new Error(report.error);
    return back(report);
  };
}
