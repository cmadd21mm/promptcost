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
