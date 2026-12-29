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
