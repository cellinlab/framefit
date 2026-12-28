import test from "node:test";
import assert from "node:assert/strict";
import { crop, assess } from "./framing.js";
const area = crop(16 / 9, 0.5);
const f = { x: 0.5, width: 0.15, top: 0.26, chin: 0.64, eye: 0.45 };
const check = (p) => assess({ ...f, ...p }, area, 0.48, true);
test("16:9 and original anchor", () => {
  assert.equal(area.w, 81 / 256);
  assert.equal(crop(16 / 9, 0.45).x, (175 / 256) * 0.45);
});
test("portrait crop too close", () => {
  const a = check({ width: 0.242 });
  assert.ok(a.width > 0.76 && a.width < 0.77);
  assert.match(a.warning, /远/);
});
test("target, offset, top and chin", () => {
  assert.equal(check({}).warning, "");
  for (const p of [{ x: 0.6 }, { top: 0.18 }, { chin: 0.72 }, { width: 0.08 }])
    assert.ok(check(p).warning);
});

import { summarize, phaseAt } from "./framing.js";
const samples = () => Array.from({ length: 100 }, (_, i) =>
  ({ elapsed: i / 10, second: 21 + i / 10, width: 0.45 }));
test("phase boundaries, source seconds and peak risk", () => {
  assert.deepEqual([0, 3, 7, 10].map(phaseAt), [0, 1, 2, 2]);
  const rows = samples();
  Object.assign(rows[42], { width: 0.7, warning: "back" });
  rows[54].width = 0.8;
  const result = summarize(rows);
  assert.ok(result.every((s) => s.enough));
  assert.equal(result[1].second, 25.2);
  assert.equal(result[1].maxWidth, 0.8);
  assert.equal(result[1].warnings, 1);
});
test("a missed gesture cannot hide inside a high aggregate hit rate", () => {
  const rows = samples();
  rows.slice(80, 90).forEach((s) => delete s.width);
  assert.deepEqual(summarize(rows).map((s) => s.enough), [true, true, false]);
  assert.equal(summarize([])[2].second, undefined);
  assert.ok(summarize(rows.slice(0, 3)).every((s) => !s.enough));
});
