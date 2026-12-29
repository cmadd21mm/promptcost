import { $, save, note } from "./ui.js";
import sample from "./usage.csv";
let measured = null,
  source = "",
  revision = 0;
import { count, estimate, usage, priceUsage, sheet } from "./core.js";
import { audit, reportCSV } from "./core.js";
import initial from "./rates.json";
import mixed from "./mixed.csv";
const defaults = initial.rates;
let versions = [];
$("date").value = initial.date;
$("mixed").onclick = () => {
  revision++;
  load(mixed, "Mixed example");
};
$("saveHistory").onclick = () => {
  try {
    const v = readSheet();
    versions = versions.filter((s) => s.date !== v.date).concat(v);
    render();
  } catch (e) {
    note(e.message);
  }
};
$("removeHistory").onclick = () => {
  versions = [];
  render();
};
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
  summary();
  $("history").textContent = versions.length
    ? "Pinned · " +
      versions
        .map((v) => v.date)
        .sort()
        .join(", ")
    : "No earlier sheets pinned";
  $("bill").hidden = true;
  $("chartTitle").textContent = measured?.requests
    ? "What if all calls used one model?"
    : "Estimated spend";
  let panel = $("results");
  panel.replaceChildren();
  $("download").disabled = true;
  note("");
  try {
    const plan = ["tokens", "output", "calls", "hits"].map(
      (id) => $(id).valueAsNumber,
    );
    const m = measured;
    const args = m
      ? [m.input, m.output, m.calls, m.input ? (100 * m.cached) / m.input : 0]
      : plan;
    const { date, rates } = readSheet();
    if (m?.requests) {
      const run = audit(m, { date, rates }, versions);
      $("bill").hidden = false;
      $("billSummary").textContent =
        "Reconstructed " +
        usd(run.total) +
        (m.billed == null
          ? " · no billed values"
          : " · billed " +
            usd(m.billed) +
            " · billed minus expected " +
            usd(
              Math.abs(m.billed - run.total) < 5e-7 ? 0 : m.billed - run.total,
            ));
      $("largest").textContent = run.largest
        .map(
          (t) =>
            "#" +
            t.request +
            "  " +
            t.model +
            " · " +
            usd(t.expected_usd) +
            " · rates " +
            t.rate_date,
        )
        .join("\n");
      $("exportAudit").onclick = () =>
        save(reportCSV(run.entries), "invoice-review.csv");
    }
    const rows = rates
      .map((r) => (m ? priceUsage(r, m) : estimate(r, ...args)))
      .sort((a, b) => a.total - b.total);
    if (!rows.length) throw Error("Add a model to compare prices.");
    for (let {
      model,
      total,
      inputCost,
      outputCost,
      savings,
      input: rateIn,
      cached: rateCache,
      output: rateOut,
    } of rows) {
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

      const label = document.createElement("small");
      label.textContent =
        "Per million · " +
        usd(rateIn) +
        " in / " +
        usd(rateCache) +
        " cached / " +
        usd(rateOut) +
        " out";
      card.append(label);
      if (m?.billed != null && !m.requests) {
        const difference = total - m.billed;
        const delta = document.createElement("strong");
        delta.textContent =
          Math.abs(difference) < 0.0000005
            ? "Matches bill to $0.000001"
            : usd(Math.abs(difference)) +
              (difference > 0 ? " above" : " below") +
              " bill";
        card.append(delta);
      }
      panel.append(card);
    }
    $("download").disabled = false;
    $("download").onclick = () =>
      save(
        [
          "rate_sheet_date,mode,model,calls,total_input_tokens,total_output_tokens,cached_percent,input_rate_per_million,cached_rate_per_million,output_rate_per_million,input_usd,output_usd,total_usd,uncached_usd,savings_usd,billed_usd,difference_usd",
          ...rows.map((r) =>
            [
              date,
              m?.requests ? "substitution" : m ? "usage" : "estimate",
              '"' +
                r.model.replace(/^([\s=+@-])/, "'$1").replaceAll('"', '""') +
                '"',
              args[2],
              args[0] * (m ? 1 : args[2]),
              args[1] * (m ? 1 : args[2]),
              args[3],
              r.input,
              r.cached,
              r.output,
              r.inputCost,
              r.outputCost,
              r.total,
              r.base,
              r.savings,
              m?.billed ?? "",
              m?.billed != null ? r.total - m.billed : "",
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
function readSheet() {
  return sheet({
    date: $("date").value,
    rates: Array.from($("rates").rows, (row) =>
      Array.from(row.querySelectorAll("input"), (e, i) =>
        i ? e.valueAsNumber : e.value,
      ),
    ),
  });
}
function summary() {
  const m = measured;
  $("clear").hidden = !m;
  $("actual").textContent = m
    ? source +
      " · " +
      m.calls +
      " calls · " +
      m.input +
      " input (" +
      m.cached +
      " cached) · " +
      m.output +
      " output" +
      (m.billed != null ? " · billed " + usd(m.billed) : "") +
      " · " +
      (m.input / m.calls).toFixed(1) +
      " input per call vs " +
      $("tokens").value +
      " planned. Pricing uses imported counts."
    : "Pricing uses the estimate above.";
}
function load(text, label) {
  measured = usage(text);
  source = label;
  render();
}
$("demo").onclick = () => {
  revision++;
  load(sample, "Fictional sample");
};
$("clear").onclick = () => {
  revision++;
  measured = null;
  render();
};
$("template").onclick = () => save(sample, "usage.csv");
$("import").onclick = () => $("csv").click();
$("csv").onchange = async (e) => {
  const id = ++revision,
    file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    if (file.size > 10e6) throw Error("Use a CSV under 10 MB.");
    const text = await file.text();
    if (id === revision) load(text, file.name);
  } catch (err) {
    if (id === revision) note(err.message + " Previous workload retained.");
  }
};
$("saveRates").onclick = () => {
  try {
    save(
      JSON.stringify(readSheet(), null, 2),
      "rates-" + $("date").value + ".json",
    );
  } catch {
    note("Check the rate date, names and values.");
  }
};
$("openRates").onclick = () => $("sheet").click();
$("sheet").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  try {
    if (f.size > 1e6) throw Error();
    const data = sheet(JSON.parse(await f.text()));
    $("date").value = data.date;
    $("rates").replaceChildren();
    data.rates.forEach(add);
    render();
  } catch {
    note("Could not load that rate sheet. Check the date and values.");
  }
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
