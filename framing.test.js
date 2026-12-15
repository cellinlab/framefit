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
test("Day 375 too close", () => {
  const a = check({ width: 0.242 });
  assert.ok(a.width > 0.76 && a.width < 0.77);
  assert.match(a.warning, /远/);
});
test("target, offset, top and chin", () => {
  assert.equal(check({}).warning, "");
  for (const p of [{ x: 0.6 }, { top: 0.18 }, { chin: 0.72 }, { width: 0.08 }])
    assert.ok(check(p).warning);
});
