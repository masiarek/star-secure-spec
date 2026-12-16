export async function counter(bytes) {
  const {instance} = await WebAssembly.instantiate(bytes);
  const {prepare, calculate, output, memory} = instance.exports;
  return record => {
    const data = new TextEncoder().encode(JSON.stringify(record));
    const start = prepare(data.length);
    new Uint8Array(memory.buffer, start, data.length).set(data);
    const length = calculate();
    const result = new Uint8Array(memory.buffer, output(), length);
    const report = JSON.parse(new TextDecoder().decode(result));
    if (report.error) throw new Error(report.error);
    return report;
  };
}
