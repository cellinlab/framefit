import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";
import { crop } from "./framing.js";

export function boxFrom(a, b) {
  const [x, y] = a.map((v, i) => Math.min(v, b[i]));
  const [w, h] = a.map((v, i) => Math.abs(v - b[i]));
  return Math.min(w, h) >= 0.005 ? [x, y, w, h] : null;
}

export function cropCheck(box, aspect, anchor) {
  if (!box) return "";
  const { x, w } = crop(aspect, anchor);
  if (box[0] >= x && box[0] + box[2] <= x + w) return "竖裁保留全部选区";
  return box[0] >= x + w || box[0] + box[2] <= x
    ? "选区在竖裁之外"
    : "竖裁会切掉部分选区";
}

export function note({ at, end, box, kind, text }, seconds) {
  if (
    !Number.isFinite(seconds) ||
    !(at >= 0 && at < seconds) ||
    (end !== null && !(end > at && end <= seconds))
  )
    throw Error("请检查当前时间和结束秒数");
  if (!["layout", "comment", "keep", "pace"].includes(kind))
    throw Error("请选择类型");
  if (kind === "keep" || kind === "pace") {
    if (end === null) throw Error("保护片段或锁定节奏需要结束秒数");
  }
  if (
    box &&
    (box.length !== 4 ||
      !box.every(Number.isFinite) ||
      box[0] < 0 ||
      box[1] < 0 ||
      box[2] <= 0 ||
      box[3] <= 0 ||
      box[0] + box[2] > 1.000001 ||
      box[1] + box[3] > 1.000001)
  )
    throw Error("请重新框选");
  if (!text.trim() || text.trim().length > 1200)
    throw Error("请写下需要复看的内容");
  return { at, end, box: box?.slice() ?? null, kind, text: text.trim() };
}

// Read incrementally, only on request. Do not persist the clip, name or bitmap.
export async function identify(blob, progress, signal) {
  const reader = blob.stream().getReader();
  const hash = sha256.create();
  let total = 0;
  try {
    for (;;) {
      signal?.throwIfAborted();
      const { value, done } = await reader.read();
      if (done) break;
      hash.update(value);
      total += value.length;
      progress?.(total / blob.size);
    }
    if (!total || total !== blob.size) throw Error("未读取完整视频");
    return bytesToHex(hash.digest());
  } finally {
    await reader.cancel();
    hash.destroy();
  }
}

export function sheet(rows, sha, duration) {
  if (!/^[0-9a-f]{64}$/.test(sha) || !rows.length || rows.length > 500)
    throw Error("每次可导出 1 到 500 条批注");
  return {
    format: "frameflow.notes/v1",
    version: null,
    rows: rows.map((row) => ({ ...note(row, duration), sha })),
  };
}
