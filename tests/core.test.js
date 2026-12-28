import test from "node:test";
import assert from "node:assert/strict";
import { estimate, count } from "../core.js";
test("counts tokenizer input", () => assert.equal(count("hello world"), 2));
test("cache applies only to input", () =>
  assert.equal(estimate(["a", 2, 0.5, 8], 1000000, 100000, 2, 50).total, 4.1));
test("rejects impossible hits", () =>
  assert.throws(() => estimate(["a", 1, 1, 1], 1, 1, 1, 101)));
