import test from "node:test";
import assert from "node:assert/strict";
import { estimate, count } from "../core.js";
test("counts tokenizer input", () => assert.equal(count("hello world"), 2));
test("cache applies only to input", () =>
  assert.equal(estimate(["a", 2, 0.5, 8], 1000000, 100000, 2, 50).total, 4.1));
test("rejects impossible hits", () =>
  assert.throws(() => estimate(["a", 1, 1, 1], 1, 1, 1, 101)));

test("separates completion cost from cached input savings", () => {
  const r = estimate(["test", 2, 0.5, 8], 10000, 400, 10000, 75);
  assert.equal(r.inputCost, 87.5);
  assert.equal(r.outputCost, 32);
  assert.equal(r.savings, 112.5);
  assert.equal(r.total, 119.5);
});

import { readFileSync } from "node:fs";
import { usage, priceUsage, sheet } from "../core.js";
const fixture = readFileSync(new URL("../usage.csv", import.meta.url), "utf8");
test("reconcile partial hits using summed tokens", () => {
  const m = usage(fixture);
  assert.equal(m.input, 13000);
  assert.equal(m.cached, 6000);
  const row = priceUsage(["test", 2, 0.5, 8], m);
  assert.ok(Math.abs(row.total - 0.029) < 1e-12);
  assert.ok(Math.abs(m.billed - row.total) < 1e-12);
  assert.equal(
    usage(
      fixture
        .split("\n")
        .filter(Boolean)
        .map((s) => s.slice(0, s.lastIndexOf(",")))
        .join("\n"),
    ).billed,
    null,
  );
});
test("reject impossible counts, incomplete bills and invalid dates", () => {
  for (const val of ["10001", "-1", "2.5"])
    assert.throws(() => usage(fixture.replace("4000", val)));
  assert.throws(() => usage(fixture.replace("0.022", "")));
  assert.throws(() => sheet({ date: "2026-02-29", rates: [["A", 1, 2, 3]] }));
});

import { audit } from "../core.js";
import rates from "../rates.json" with { type: "json" };
test("mixed models and effective dates", () => {
  const m = usage(
    readFileSync(new URL("../mixed.csv", import.meta.url), "utf8"),
  );
  const r = audit(m, rates);
  assert.ok(Math.abs(r.total - 0.0235) < 1e-12);
  assert.ok(Math.abs(m.billed - r.total - 0.0001) < 1e-12);
  m.requests[0].date = "2026-01-01";
  assert.throws(() => audit(m, rates), /Missing rate/);
  const earlier = { date: "2026-01-01", rates: [["GPT-4.1", 0, 0, 0]] };
  assert.equal(audit(m, rates, [earlier]).entries[0].expected_usd, 0);
  m.requests[0].model = "unknown";
  assert.throws(() => audit(m, rates, [earlier]));
});
