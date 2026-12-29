import { $, save, note } from "./ui.js";
import { count, estimate } from "./core.js";
const defaults = [
  ["GPT-4.1", 2, 0.5, 8],
  ["GPT-4.1 mini", 0.4, 0.1, 1.6],
  ["GPT-4.1 nano", 0.1, 0.025, 0.4],
];
const usd = (x) =>
  "$" +
  x.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  });
function add(values) {
  const row = $("rates").insertRow();
  values.forEach((v, i) => {
    let input = document.createElement("input");
    input.type = i ? "number" : "text";
    input.value = v;
    input.setAttribute("aria-label", ["Model", "Input", "Cached", "Output"][i]);
    if (i) {
      input.min = 0;
      input.step = "any";
    }
    row.insertCell().append(input);
  });
  let remove = document.createElement("button");
  remove.textContent = "×";
  remove.setAttribute("aria-label", "Remove model");
  remove.className = "soft";
  remove.onclick = () => {
    row.remove();
    render();
  };
  row.insertCell().append(remove);
}
function render() {
  let panel = $("results");
  panel.replaceChildren();
  $("download").disabled = true;
  note("");
  try {
    const args = ["tokens", "output", "calls", "hits"].map(
      (id) => $(id).valueAsNumber,
    );
    const rows = Array.from($("rates").rows, (row) =>
      estimate(
        Array.from(row.querySelectorAll("input"), (e, i) =>
          i ? e.valueAsNumber : e.value,
        ),
        ...args,
      ),
    ).sort((a, b) => a.total - b.total);
    if (!rows.length) throw Error("Add a model to compare prices.");
    for (let { model, total, inputCost, outputCost, savings } of rows) {
      let card = document.createElement("div");
      card.className = "quote";
      card.innerHTML =
        '<h3></h3><div class="big"></div><div class="track"><div></div><div></div></div><small></small>';
      card.children[0].textContent = model;
      card.children[1].textContent = usd(total);
      card.querySelector(".track div").style.width =
        (100 * inputCost) / (rows.at(-1).total || 1) + "%";
      card.querySelector(".track div:last-child").style.width =
        (100 * outputCost) / (rows.at(-1).total || 1) + "%";
      card.lastChild.textContent =
        usd(inputCost) +
        " input + " +
        usd(outputCost) +
        " output · " +
        usd(total / args[2]) +
        " per call" +
        (args[3]
          ? " · " +
            usd(Math.abs(savings)) +
            (savings >= 0 ? " saved" : " extra") +
            " with caching"
          : "");
      panel.append(card);
    }
    $("download").disabled = false;
    $("download").onclick = () =>
      save(
        [
          "model,calls,input_tokens,output_tokens,cached_percent,input_rate_per_million,cached_rate_per_million,output_rate_per_million,input_usd,output_usd,total_usd,uncached_usd,savings_usd",
          ...rows.map((r) =>
            [
              '"' +
                r.model.replace(/^([\s=+@-])/, "'$1").replaceAll('"', '""') +
                '"',
              args[2],
              args[0],
              args[1],
              args[3],
              r.input,
              r.cached,
              r.output,
              r.inputCost,
              r.outputCost,
              r.total,
              r.base,
              r.savings,
            ].join(","),
          ),
        ].join("\r\n"),
        "estimates.csv",
      );
  } catch (e) {
    note(e.message);
  }
}
function recount() {
  $("tokens").value = count($("prompt").value);
  $("mode").textContent = "Counted from text";
}
$("prompt").oninput = recount;
$("tokens").oninput = () => {
  $("mode").textContent = "Manual token count";
};
document.oninput = render;
$("reset").onclick = () => location.reload();
$("add").onclick = () => {
  add(["Custom model", 1, 0.5, 3]);
  render();
};
defaults.forEach(add);
recount();
render();
