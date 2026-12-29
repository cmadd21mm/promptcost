import { encode } from "gpt-tokenizer/encoding/o200k_base";
export const count = (text) =>
  encode(text, { disallowedSpecial: new Set() }).length;
export function estimate(
  [model, input, cached, output],
  tokens,
  out,
  calls,
  hits,
) {
  if (
    !model.trim() ||
    ![input, cached, output, tokens, out, calls, hits].every(
      (x) => Number.isFinite(x) && x >= 0 && x <= 1e10,
    ) ||
    ![tokens, out, calls].every(Number.isInteger) ||
    calls < 1 ||
    hits > 100
  )
    throw Error(
      "Check rates, model names and request counts. Cache percentage must be between 0 and 100.",
    );
  const base = ((tokens * input + out * output) * calls) / 1e6;
  const total =
    ((tokens * ((1 - hits / 100) * input + (hits / 100) * cached) +
      out * output) *
      calls) /
    1e6;
  const outputCost = (out * output * calls) / 1e6;
  return {
    model,
    total,
    base,
    input,
    cached,
    output,
    outputCost,
    inputCost: total - outputCost,
    savings: base - total,
  };
}

import Papa from "papaparse";
export function usage(csv) {
  const { errors, data, meta } = Papa.parse(csv, {
    header: true,
    delimiter: ",",
    skipEmptyLines: "greedy",
    transformHeader: (h) => h.trim(),
  });
  const required = ["input_tokens", "cached_tokens", "output_tokens"];
  if (
    errors.length ||
    !data.length ||
    data.length > 100000 ||
    required.some((k) => !meta.fields.includes(k)) ||
    Object.keys(meta.renamedHeaders ?? {}).length
  )
    throw Error("Use the sample CSV headers and 1–100,000 requests.");
  const billed = meta.fields.includes("billed_usd");
  const result = {
    input: 0,
    cached: 0,
    output: 0,
    billed: billed ? 0 : null,
    calls: data.length,
  };
  data.forEach((row, i) => {
    const [input, cached, output] = required.map((k) =>
      /^\d+$/.test(row[k].trim()) ? Number(row[k]) : NaN,
    );
    if (
      ![input, cached, output].every(
        (v) => Number.isSafeInteger(v) && v <= 1e10,
      ) ||
      cached > input ||
      (billed &&
        (!/^\d+(?:\.\d+)?$/.test(row.billed_usd.trim()) ||
          Number(row.billed_usd) > 1e10))
    )
      throw Error(
        "Check counts and billing on request " +
          (i + 1) +
          ". Cached tokens must be included in input.",
      );
    result.input += input;
    result.cached += cached;
    result.output += output;
    if (billed) result.billed += Number(row.billed_usd);
  });
  return result;
}
export function priceUsage(rate, run) {
  const [, regular, cached, out] = rate;
  const row = estimate(rate, 0, 0, 1, 0);
  const inputCost =
    ((run.input - run.cached) * regular + run.cached * cached) / 1e6;
  const outputCost = (run.output * out) / 1e6,
    total = inputCost + outputCost,
    base = (run.input * regular) / 1e6 + outputCost;
  return { ...row, inputCost, outputCost, total, base, savings: base - total };
}
export function sheet({ date, rates }) {
  if (
    !/^\d{4}-\d\d-\d\d$/.test(date) ||
    new Date(date).toISOString().slice(0, 10) !== date ||
    !Array.isArray(rates) ||
    !rates.length ||
    rates.length > 100
  )
    throw Error("Invalid rate sheet");
  for (const row of rates) {
    if (
      !Array.isArray(row) ||
      row.length !== 4 ||
      typeof row[0] !== "string" ||
      row[0].length > 100
    )
      throw Error("Check the model name.");
    estimate(row, 0, 0, 1, 0);
  }
  return { date, rates };
}
