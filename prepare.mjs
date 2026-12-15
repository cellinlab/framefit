import {
  cpSync,
  existsSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
} from "node:fs";
import { createHash } from "node:crypto";
const file = "public/models/face.task";
const url =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
mkdirSync("public/models", { recursive: true });
const bytes = existsSync(file)
  ? readFileSync(file)
  : Buffer.from(await (await fetch(url)).arrayBuffer());
if (
  createHash("sha256").update(bytes).digest("hex") !==
  "64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff"
)
  throw Error("Model checksum mismatch");
writeFileSync(file, bytes);
cpSync("node_modules/@mediapipe/tasks-vision/wasm", "public/wasm", {
  recursive: true,
});
