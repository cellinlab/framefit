import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { boxFrom, cropCheck, identify, note, sheet } from "./notes.js";

const row = {
  at: 0,
  end: null,
  kind: "layout",
  text: "  左侧留白  ",
  box: null,
};
test("reverse drag and tap", () => {
  assert.deepEqual(boxFrom([0.75, 0.5], [0.25, 0.25]), [0.25, 0.25, 0.5, 0.25]);
  assert.equal(boxFrom([0, 0], [0, 0.2]), null);
});
test("crop advice follows the horizontal anchor", () => {
  const box = [0.42, 0.2, 0.13, 0.3];
  assert.equal(cropCheck(box, 16 / 9, 0.5), "竖裁保留全部选区");
  assert.equal(cropCheck(box, 16 / 9, 0), "选区在竖裁之外");
  assert.equal(cropCheck(box, 16 / 9, 0.25), "竖裁会切掉部分选区");
});
test("mark ranges are half-open and protections require an interval", () => {
  for (const extra of [
    { at: 2 },
    { at: -1 },
    { end: 0 },
    { end: 2.1 },
    { text: " " },
    { box: [0.8, 0, 0.3, 0.3] },
    { kind: "keep" },
    { kind: "pace" },
    { kind: "other" },
  ]) {
    assert.throws(() => note({ ...row, ...extra }, 2));
  }
  assert.equal(note({ ...row, kind: "pace", end: 2 }, 2).end, 2);
});
test("stream the entire input without retaining the name or embedding media", async () => {
  const bytes = new Uint8Array(500001).fill(13);
  const file = new File([bytes], "do-not-include.mp4");
  const sha = await identify(file);
  assert.equal(sha, createHash("sha256").update(bytes).digest("hex"));
  const doc = sheet(
    [{ ...row, file: file.name, image: "hidden", url: "hidden" }],
    sha,
    1,
  );
  assert.deepEqual(doc, {
    format: "frameflow.notes/v1",
    version: null,
    rows: [{ ...row, text: "左侧留白", sha }],
  });
  assert.throws(() => sheet([], sha, 1));
  assert.throws(() => sheet([row], "bad", 1));
});
test("cancel stale reads and reject empty input", async () => {
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(identify(new Blob(["data"]), null, controller.signal));
  await assert.rejects(identify(new Blob([])));
});
