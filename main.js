import { bindReview } from "./review.js";
import { createIcons, ImagePlus, Video, Maximize } from "lucide";
import { crop, assess, estimate, phaseAt, motions, summarize } from "./framing";
createIcons({ icons: { ImagePlus, Video, Maximize } });
const $ = (id) => document.getElementById(id),
  v = $("video"),
  wide = $("wide"),
  tall = $("tall");
const buf = document.createElement("canvas"),
  ctx = buf.getContext("2d");
// Keep the subtitle language independent of orientation.
const bilingual = new Set(["小红书", "B 站", "YouTube", "X"]);
const platforms = ["视频号", "抖音", "小红书", "B 站", "YouTube", "X"].map(
  (name, i) => {
    const f = document.createElement("figure"),
      c = document.createElement("canvas");
    c.width = i < 3 ? 270 : 640;
    c.height = i < 3 ? 480 : 360;
    c.dataset.bilingual = String(bilingual.has(name));
    f.append(c);
    const label = document.createElement("figcaption");
    label.textContent =
      name +
      " · " +
      (i < 3 ? "9:16" : "16:9") +
      (bilingual.has(name) ? " · 中英" : " · 中文");
    f.append(label);
    $("grid").append(f);
    return c;
  },
);
const on = (id) => $(id).getAttribute("aria-pressed") === "true",
  pct = (x) => (Number.isFinite(x) ? (x * 100).toFixed(1) + "%" : "—");
let mode = "demo",
  stream,
  url,
  front = true,
  model,
  loading,
  face,
  manual,
  points = null,
  job,
  seq = 0,
  last = 0,
  spoken = "",
  speakAt = 0,
  problem = "",
  measured;
const review = bindReview(v, () => {
  v.pause();
  $("play").textContent = "播放";
  if (job) finish("已暂停，请重新开始");
  if (manual || points) {
    manual = points = null;
    $("measure").textContent = "手动量头宽";
    tick.time = null;
  }
});
const config = () => ({
  anchor: +$("anchor").value / 100,
  target: +$("target").value / 100,
  diary: $("preset").value === "diary",
});
function say(msg) {
  if (
    !$("voice").checked ||
    !window.speechSynthesis ||
    msg === spoken ||
    Date.now() - speakAt < 3500
  )
    return;
  spoken = msg;
  speakAt = Date.now();
  const u = new SpeechSynthesisUtterance(msg);
  u.lang = "zh-CN";
  speechSynthesis.speak(u);
}
function demo() {
  buf.width = 1280;
  buf.height = 720;
  const g = ctx.createLinearGradient(0, 0, 1280, 600);
  g.addColorStop(0, "#486262");
  g.addColorStop(1, "#2b413e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = "#b8d6bc19";
  for (let i = 0; i < 6; i++) ctx.fillRect(42 + i * 55, 0, 41, 720);
  ctx.fillStyle = "#203732";
  ctx.fillRect(957, 181, 244, 539);
  ctx.fillStyle = "#779086";
  ctx.fillRect(972, 196, 214, 242);
  ctx.fillStyle = "#e2d3ac";
  ctx.beginPath();
  ctx.arc(1080, 297, 55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#a8bba7";
  ctx.fill(
    new Path2D(
      "M405 720 Q405 535 527 519 L591 494 L591 400 H689 V494 L753 519 Q875 535 875 720Z",
    ),
  );
  ctx.fillStyle = "#ddba98";
  ctx.beginPath();
  ctx.ellipse(640, 325, 96, 131, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#1d302e";
  ctx.fill(
    new Path2D(
      "M546 329 Q504 184 642 187 Q763 179 735 329 L701 247 Q599 294 569 267Z",
    ),
  );
  for (const x of [605, 675]) {
    ctx.beginPath();
    ctx.arc(x, 325, 6, 0, 7);
    ctx.fill();
  }
  ctx.strokeStyle = "#794d38";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(640, 370, 25, 0.35, 2.8);
  ctx.stroke();
}
function draw(c, vertical, i = -1) {
  const g = c.getContext("2d"),
    w = c.width,
    h = c.height,
    { anchor, target, diary } = config(),
    win = crop(buf.width / buf.height, anchor);
  let z = i >= 3 && on("zoom") ? 1.2 : 1,
    sw = vertical ? (buf.height * 9) / 16 : buf.width / z,
    sh = buf.height / z;
  g.drawImage(
    buf,
    vertical ? win.x * buf.width : (buf.width - sw) / 2,
    (buf.height - sh) * 0.7,
    sw,
    sh,
    0,
    0,
    w,
    h,
  );
  g.save();
  g.scale(h / 720, h / 720);
  const W = (w * 720) / h,
    L = vertical ? 0 : win.x * W;
  if (i < 0 && on("guides")) {
    if (!vertical) {
      g.fillStyle = "#061c1a66";
      g.fillRect(0, 0, L, 720);
      g.fillRect(L + 405, 0, W, 720);
      g.strokeStyle = "#62ebd4";
      g.lineWidth = 3;
      g.strokeRect(L, 1, 405, 718);
    }
    g.strokeStyle = "#bafa85";
    g.lineWidth = 2;
    g.setLineDash([10, 6]);
    g.strokeRect(
      L + 202.5 - target * 202.5,
      diary ? 180 : 105,
      target * 405,
      diary ? 300 : 375,
    );
    g.setLineDash([]);
    if (face || manual) {
      const a = manual || face,
        x = vertical ? ((a.x - win.x) / win.w) * 405 : a.x * W,
        b = vertical ? (a.width / win.w) * 405 : a.width * W;
      g.strokeStyle = "#ffc276";
      g.lineWidth = 4;
      g.beginPath();
      for (const d of [-1, 1]) {
        g.moveTo(x + (d * b) / 2, 720 * (face?.eye ?? 0.45) - 24);
        g.lineTo(x + (d * b) / 2, 720 * (face?.eye ?? 0.45) + 24);
      }
      g.stroke();
    }
  }
  if (points?.length && !vertical) {
    g.fillStyle = "#ffc276";
    g.fillRect(points[0] * W, 0, 3, 720);
  }
  if (on("overlay") && (vertical || i >= 0)) {
    g.textAlign = "center";
    g.font = "bold 26px system-ui";
    g.fillStyle = "#07131088";
    if (diary) {
      g.fillRect(
        vertical ? 22 : 32,
        vertical ? 78 : 32,
        vertical ? 361 : 300,
        vertical ? 98 : 72,
      );
      g.fillStyle = "#fff";
      g.fillText("造 物 日 记", vertical ? 203 : 182, vertical ? 137 : 78);
    }
    g.fillStyle = "#111a";
    const dual = c.dataset.bilingual === "true";
    const baseline = vertical ? 542 : 588;
    g.fillRect(W / 2 - 144, baseline - 32, 288, dual ? 73 : 50);
    g.fillStyle = "#fff";
    g.fillText("这是口播字幕示例", W / 2, baseline);
    if (dual) {
      g.font = "600 19px system-ui";
      g.fillText("Sample subtitles", W / 2, baseline + 27);
    }
  }
  if (i >= 0 && on("mask")) {
    g.fillStyle = "#1019188a";
    g.fillRect(0, 720 - [88, 110, 102, 50, 64, 52][i], W, 115);
    if (vertical) {
      g.fillRect(0, 0, W, 48);
      for (let j = 0; j < 4; j++) {
        g.beginPath();
        g.arc(W - 26, 312 + j * 62, 19, 0, 7);
        g.fill();
      }
    }
  }
  g.restore();
}
function render() {
  const { anchor, target, diary } = config(),
    win = crop(buf.width / buf.height, anchor);
  $("pos").value = Math.round(anchor * 100) + "%";
  $("aim").value = Math.round(target * 100) + "%";
  draw(wide, false);
  draw(tall, true);
  platforms.forEach((c, i) => draw(c, i < 3, i));
  const a = manual || face,
    r = a && assess({ ...face, ...a }, win, target, diary);
  measured = r;
  for (const k of ["top", "eye", "chin"]) $(k).textContent = pct(face?.[k]);
  $("width").textContent = pct(r?.width);
  $("dist").textContent = r ? r.ratio.toFixed(2) + "×" : "—";
  let msg =
    problem ||
    (mode === "demo"
      ? "示意图 · 开启摄像头，或导入横拍原片"
      : !model
        ? "首次加载约 7 MB，稍候即可自动检测。也可先手动量头宽。"
        : "请让一个人正对镜头");
  if (r)
    msg =
      (manual ? "手动头宽" : "自动估算") +
      " · " +
      (r.warning ||
        (face
          ? "头部在参考范围内，请复核发梢与手势"
          : "头宽与位置合适，高度请目测"));
  if (points)
    msg = points.length
      ? "点击横图中头部另一侧的最宽处"
      : "点击横图中头发或耳朵的最左侧";
  if ($("advice").textContent !== msg) $("advice").textContent = msg;
  $("advice").className = r?.warning || problem ? "warn" : "";
  if (r && !points) say(r.warning || "位置合适");
  $("run").disabled =
    !model ||
    !["camera", "video"].includes(mode) ||
    !!job ||
    !!points ||
    !!manual;
}
async function load() {
  if (!loading)
    loading = (async () => {
      const { FaceLandmarker, FilesetResolver } =
        await import("@mediapipe/tasks-vision");
      const files = await FilesetResolver.forVisionTasks(
        new URL("wasm", document.baseURI).href,
      );
      return FaceLandmarker.createFromOptions(files, {
        baseOptions: {
          modelAssetPath: new URL("models/face.task", document.baseURI).href,
        },
        runningMode: "IMAGE",
        numFaces: 2,
      });
    })();
  try {
    model = await loading;
  } catch {
    loading = null;
    problem = "模型加载失败，可手动量头宽或重新打开文件";
  }
}
function analyze() {
  if (!model) return;
  try {
    let faces = model.detect(buf).faceLandmarks;
    face = faces.length === 1 ? estimate(faces[0]) : null;
    problem = faces.length > 1 ? "检测到多人，请单人入镜" : "";
  } catch {
    face = null;
    problem = "识别失败，请手动量头宽";
  }
}
function snapshot(src, w, h) {
  if (w < h) throw Error("请横拍或导入横屏素材，再检查竖裁效果");
  const next = Math.round((720 * w) / h);
  if (buf.width !== next || buf.height !== 720) {
    buf.width = next;
    buf.height = 720;
    wide.width = next;
  }
  ctx.drawImage(src, 0, 0, buf.width, 720);
}
function tick(t) {
  if (
    ["camera", "video"].includes(mode) &&
    !points &&
    !manual &&
    v.readyState >= 2 &&
    t - last > 100
  ) {
    last = t;
    if (v.videoWidth < v.videoHeight) {
      if (job) finish("请横屏后重试");
      problem = "请将设备横过来，再重新打开镜头";
      face = null;
      render();
    } else if (!v.paused || v.currentTime !== tick.time) {
      tick.time = v.currentTime;
      snapshot(v, v.videoWidth, v.videoHeight);
      analyze();
      render();
      if (job) {
        const elapsed = mode === "video"
          ? Math.max(0, v.currentTime - job.offset)
          : (t - job.start) / 1000;
        const prompt = motions[phaseAt(elapsed)];
        $("report").textContent = prompt + " · 剩余 " +
          Math.ceil(Math.max(0, 10 - elapsed)) + " 秒";
        if (elapsed <= 10) job.samples.push({
          elapsed, second: mode === "video" ? v.currentTime : undefined,
          width: face && measured?.width, warning: measured?.warning,
        });
        if (elapsed >= 10 ||
          (mode === "video" && v.duration - v.currentTime < 0.14 && elapsed >= 9.75))
          completeCheck();
      }
    }
  }
  requestAnimationFrame(tick);
}
function completeCheck() {
  const rows = summarize(job.samples);
  finish(rows.every((r) => r.enough)
    ? "检测完成，手势和发梢请目测。"
    : "有阶段样本不足，每段需至少 4 个有效样本且占比达 80%。请重测。");
  if (mode === "video") {
    v.pause();
    $("play").textContent = "播放";
  }
  for (const r of rows) {
    const row = document.createElement("p");
    row.textContent = r.name + " · " + r.valid + "/" + r.total +
      (r.enough ? " 有效 · 最大头宽 " + pct(r.maxWidth) +
        " · " + r.warnings + " 次提醒" : " · 样本不足");
    if (r.reason) row.append(" · " + r.reason);
    if (Number.isFinite(r.second)) {
      const link = document.createElement("button");
      link.textContent = "回看 " + r.second.toFixed(2) + " 秒";
      link.onclick = () => {
        v.pause();
        $("play").textContent = "播放";
        review.move(r.second);
      };
      row.append(" ", link);
    }
    $("phases").append(row);
  }
}
function finish(s) {
  $("phases").replaceChildren();
  job = null;
  $("report").textContent = s;
  render();
}
function stop() {
  review.reset(null);
  seq++;
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  v.onended = null;
  v.pause();
  v.srcObject = null;
  v.removeAttribute("src");
  v.load();
  if (url) URL.revokeObjectURL(url);
  url = null;
  $("flip").hidden = $("play").hidden = true;
  $("camera").textContent = "开启摄像头";
  $("measure").textContent = "手动量头宽";
  tick.time = null;
  face = manual = points = job = null;
  mode = "demo";
  problem = "";
  wide.width = 1280;
  demo();
  finish("");
  window.speechSynthesis?.cancel();
}
function label() {
  $("source").textContent =
    { camera: "实时", image: "图片", video: "视频", demo: "示意图" }[mode] +
    " · " +
    (mode === "image" || mode === "demo"
      ? (buf.width / 720).toFixed(2) + "∶1"
      : v.videoWidth + " × " + v.videoHeight);
}
async function start(file) {
  if (!review.maySwitch()) return;
  stop();
  let id = seq;
  try {
    if (file) {
      url = URL.createObjectURL(file);
      if (file.type.startsWith("image/")) {
        let img = new Image();
        img.src = url;
        await img.decode();
        if (seq !== id) return;
        snapshot(img, img.naturalWidth, img.naturalHeight);
        mode = "image";
      } else {
        v.src = url;
        mode = "video";
        $("play").hidden = false;
        $("play").textContent = "暂停";
      }
    } else {
      if (!navigator.mediaDevices)
        throw Error("请通过 HTTPS 在系统浏览器中打开");
      let s = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          facingMode: front ? "user" : "environment",
        },
        audio: false,
      });
      if (seq !== id) {
        s.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = s;
      v.srcObject = s;
      mode = "camera";
      $("flip").hidden = false;
      $("camera").textContent = "关闭摄像头";
    }
    if (mode !== "image") {
      await v.play();
      if (id !== seq) return;
      if (mode === "video" && v.videoWidth < v.videoHeight)
        throw Error("请导入横屏视频");
      if (mode === "video") {
        v.pause();
        review.reset(file);
        snapshot(v, v.videoWidth, v.videoHeight);
        $("play").textContent = "播放";
      }
      v.onended = () => {
        if (job && v.duration - job.offset >= 10) completeCheck();
        else if (job) finish("视频结束，未完成十秒检测");
        $("play").textContent = "重播";
      };
    }
    label();
    render();
    await load();
    if (seq !== id) return;
    if (mode === "image" || v.paused) analyze();
    tick.time = null;
    render();
  } catch (e) {
    if (id !== seq) return;
    stop();
    label();
    problem =
      e.name === "Error"
        ? e.message
        : file
          ? "文件无法解码，请换用 JPG 或 MP4"
          : "摄像头不可用，请检查权限和占用，或导入截图";
    render();
  }
}
$("camera").onclick = () => {
  if (stream) {
    stop();
    label();
  } else start();
};
$("flip").onclick = () => {
  front = !front;
  start();
};
$("upload").onclick = () => $("file").click();
$("file").onchange = (e) => {
  if (e.target.files[0]) start(e.target.files[0]);
  e.target.value = "";
};
$("play").onclick = () => {
  if (manual || points) {
    manual = points = null;
    $("measure").textContent = "手动量头宽";
  }
  if (v.paused) {
    v.play();
    $("play").textContent = "暂停";
  } else {
    v.pause();
    $("play").textContent = "播放";
    if (job) finish("已暂停，请重新开始");
  }
};
$("measure").onclick = () => {
  review.close();
  if (mode === "demo") {
    problem = "请先开启摄像头或导入素材";
    return render();
  }
  if (mode === "video" && !v.paused) {
    v.pause();
    $("play").textContent = "播放";
  }
  finish("");
  if (points || manual) {
    points = manual = null;
    $("measure").textContent = "手动量头宽";
  } else {
    points = [];
    $("measure").textContent = "返回自动";
  }
  render();
};
wide.onclick = (e) => {
  if (!points) return;
  points.push(e.offsetX / wide.clientWidth);
  if (points.length === 2 && Math.abs(points[0] - points[1]) < 0.01)
    points.pop();
  if (points.length === 2) {
    manual = {
      x: (points[0] + points[1]) / 2,
      width: Math.abs(points[0] - points[1]),
    };
    points = null;
  }
  render();
};
$("run").onclick = () => {
  review.close();
  if (mode === "video" && v.duration - v.currentTime < 10.2) {
    if (v.duration < 10) return finish("片段不足十秒，请换用更长的视频。");
    v.currentTime = 0;
  }
  if (v.paused) {
    v.play().catch(() => finish("播放受限，请先点击播放。"));
    $("play").textContent = "暂停";
  }
  $("phases").replaceChildren();
  job = { start: performance.now(), offset: v.currentTime, samples: [] };
  $("report").textContent = "检测中…";
  render();
};
for (const id of ["guides", "overlay", "zoom", "mask"])
  $(id).onclick = () => {
    $(id).setAttribute("aria-pressed", !on(id));
    render();
  };
$("full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : $("panel").requestFullscreen?.();
for (const id of ["anchor", "target", "preset"])
  $(id).oninput = () => finish("");
function restore(o) {
  $("anchor").value = o.anchor * 100;
  $("target").value = o.target * 100;
  $("preset").value = o.diary ? "diary" : "talk";
  finish("");
}
$("reset").onclick = () => restore({ anchor: 0.5, target: 0.48, diary: true });
$("save").onclick = () => {
  try {
    localStorage.setItem("framefit", JSON.stringify(config()));
    $("report").textContent = "设置已保存在此浏览器";
  } catch {
    $("report").textContent = "当前浏览器禁止存储";
  }
};
$("export").onclick = () => {
  const a = document.createElement("a");
  a.href =
    "data:application/json;charset=utf-8," +
    encodeURIComponent(
      JSON.stringify(
        {
          version: 1,
          ...config(),
          aspect: buf.width / buf.height,
          headWidth: measured?.width,
          manual: !!manual,
        },
        null,
        2,
      ),
    );
  a.download = "framefit.json";
  a.click();
};
window.addEventListener("pagehide", stop);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && stream) {
    stop();
    label();
  }
});
demo();
try {
  const saved = localStorage.getItem("framefit");
  if (saved) restore(JSON.parse(saved));
} catch {}
render();
requestAnimationFrame(tick);
if (!document.fullscreenEnabled) $("full").hidden = true;
$("voice").onchange = () => {
  if (!$("voice").checked) window.speechSynthesis?.cancel();
};
