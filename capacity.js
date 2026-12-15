// Illustrative object counts only. The bounds limit the calculator, not elections.
const panel = document.getElementById("capacity");
panel.innerHTML = `
  <fieldset style="border:1px solid #97b6bc;border-radius:10px;padding:1rem">
    <legend>Precomputed pairwise comparisons</legend>
    <div style="display:flex;gap:1rem;flex-wrap:wrap">
      <label>Candidates (N)<br><input type="number" min="2" max="1000" value="61" style="font:inherit;width:7em"></label>
      <label>Encrypted ballots (B)<br><input type="number" min="1" max="100000000" value="302" style="font:inherit;width:9em"></label>
    </div>
    <p><button type="button">61 × 302</button> <button type="button">61 × 319</button>
    <button type="button">10 × 100,000</button> <button type="button">1,000 × 302</button></p>
    <output style="display:block;white-space:pre-line;font-variant-numeric:tabular-nums" aria-live="polite"></output>
  </fieldset>`;
const [candidates, ballots] = panel.querySelectorAll("input");
const output = panel.querySelector("output");
const fmt = new Intl.NumberFormat("en-US").format;
function calculate() {
  const n = candidates.valueAsNumber, b = ballots.valueAsNumber;
  if (![n,b].every(Number.isInteger) || !candidates.validity.valid || !ballots.validity.valid) {
    output.value = "Enter 2–1,000 candidates and 1–100,000,000 encrypted ballots in whole numbers.";
    return;
  }
  const pairs = n * (n - 1) / 2;
  output.value = [
    "Each ballot has " + fmt(pairs) + " pairs and " + fmt(n*n) + " ciphertexts.",
    "All ballots together have " + fmt(b*pairs) + " pair checks and " + fmt(b*n*n) + " ciphertexts."
  ].join("\n");
}
panel.addEventListener("input", calculate);
const sizes = [[61,302], [61,319], [10,100000], [1000,302]];
panel.querySelectorAll("button").forEach((button, i) => {
  button.style.cssText = "font:inherit;cursor:pointer;padding:.25rem .6rem;margin:.15rem;border:1px solid #005e77;border-radius:6px;background:#e6f7f3;color:#103a48";
  button.onclick = () => {
    [candidates.value, ballots.value] = sizes[i];
    calculate();
  };
});
calculate();
