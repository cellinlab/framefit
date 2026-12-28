import { boxFrom, cropCheck, identify, note, sheet } from "./notes.js";

export function bindReview(video, pause) {
  const $ = (id) => document.getElementById(id);
  const panel = $("review"),
    layer = $("selection"),
    area = $("region");
  const memo = $("memo"),
    end = $("until"),
    kind = $("kind"),
    seek = $("seek");
  const save = $("mark"),
    download = $("notes"),
    list = $("marks");
  const tell = (text) => ($("feedback").textContent = text);
  let file,
    sha,
    start,
    box,
    controller,
    dirty = false,
    rows = [];

  function draw() {
    area.hidden = !box;
    if (box) {
      const [x, y, w, h] = box.map((n) => n * 100 + "%");
      Object.assign(area.style, { left: x, top: y, width: w, height: h });
    }
    $("cropCheck").textContent = cropCheck(
      box,
      video.videoWidth / video.videoHeight,
      +$("anchor").value / 100,
    );
  }
  function clock() {
    if (!file) return;
    seek.value = video.currentTime;
    $("now").textContent =
      video.currentTime.toFixed(3) + " / " + video.duration.toFixed(2) + " s";
  }
  function clear() {
    start = box = null;
    draw();
  }
  function move(sec) {
    pause();
    clear();
    video.currentTime = sec;
    clock();
  }
  function bounds(event) {
    const r = layer.getBoundingClientRect();
    return [
      (event.clientX - r.x) / r.width,
      (event.clientY - r.y) / r.height,
    ].map((n) => Math.max(0, Math.min(1, n)));
  }
  function refresh() {
    download.disabled = !rows.length || !!controller;
    save.disabled = rows.length >= 500 || !!controller;
    list.replaceChildren();
    rows.forEach((row, i) => {
      const li = document.createElement("li");
      const label = kind.querySelector(
        'option[value="' + row.kind + '"]',
      ).textContent;
      const jump = document.createElement("button"),
        remove = document.createElement("button");
      jump.textContent =
        row.at.toFixed(2) +
        (row.end === null ? "" : "–" + row.end.toFixed(2)) +
        " s · " +
        label;
      jump.onclick = () => {
        move(row.at);
        box = row.box;
        draw();
      };
      remove.textContent = "删除";
      remove.disabled = !!controller;
      remove.setAttribute("aria-label", "删除第 " + (i + 1) + " 条批注");
      remove.onclick = () => {
        rows.splice(i, 1);
        dirty = !!rows.length;
        refresh();
        tell("");
      };
      const text = document.createElement("span");
      text.textContent = row.text;
      li.append(jump, text, remove);
      list.append(li);
    });
  }
  function toggle() {
    layer.hidden = !file || !panel.open;
    if (panel.open && file) pause();
    if (layer.hidden) clear();
  }
  panel.ontoggle = toggle;
  layer.onpointerdown = (e) => {
    pause();
    layer.setPointerCapture(e.pointerId);
    start = bounds(e);
  };
  layer.onpointermove = (e) => {
    if (!start) return;
    box = boxFrom(start, bounds(e));
    draw();
  };
  layer.onpointerup = (e) => {
    layer.onpointermove(e);
    start = null;
  };
  layer.onpointercancel = clear;
  $("unbox").onclick = clear;
  $("anchor").addEventListener("input", draw);
  video.addEventListener("timeupdate", clock);
  video.addEventListener("play", clear);
  seek.oninput = () => move(+seek.value);
  save.onclick = () => {
    pause();
    if (video.seeking || video.readyState < 2)
      return tell("等画面定位完成后再记一条");
    try {
      rows.push(
        note(
          {
            at: Math.floor(video.currentTime * 1000) / 1000,
            end: end.value === "" ? null : +end.value,
            box,
            kind: kind.value,
            text: memo.value,
          },
          video.duration,
        ),
      );
      dirty = true;
      memo.value = end.value = "";
      clear();
      refresh();
      tell("已记录 " + rows.length + " 条，切换文件或关闭前请导出");
    } catch (error) {
      tell(error.message);
    }
  };
  download.onclick = async () => {
    const task = (controller = new AbortController());
    refresh();
    try {
      let percent = -1;
      const digest =
        sha ??
        (await identify(
          file,
          (p) => {
            if (controller === task && Math.floor(p * 100) !== percent) {
              percent = Math.floor(p * 100);
              tell("正在本机核对视频 " + percent + "%");
            }
          },
          task.signal,
        ));
      if (controller !== task) return;
      sha = digest;
      const payload = sheet(rows, sha, video.duration);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(payload, null, 2)], {
          type: "application/json",
        }),
      );
      a.download = "framefit-notes.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 12000);
      dirty = false;
      tell(
        "已请求下载，请确认文件已保存。批注文字和视频指纹只交给可信任的人。",
      );
    } catch {
      if (controller === task)
        tell("导出失败，请确认原文件仍可读取。批注仍在当前页面。");
    } finally {
      if (controller === task) {
        controller = null;
        refresh();
      }
    }
  };
  function unsaved() {
    return dirty || !!memo.value.trim();
  }
  window.addEventListener("beforeunload", (e) => {
    if (unsaved()) {
      e.preventDefault();
      e.returnValue = true;
    }
  });
  return {
    maySwitch: () =>
      !unsaved() || confirm("有未保存的批注。切换将清空当前批注，确定继续吗？"),
    close() {
      panel.open = false;
      clear();
    },
    move,
    reset(next) {
      controller?.abort();
      controller = null;
      file = next;
      rows = [];
      dirty = false;
      sha = null;
      memo.value = end.value = "";
      kind.value = "layout";
      panel.hidden = !file;
      panel.open = false;
      layer.hidden = true;
      if (file) seek.max = video.duration;
      tell("");
      clear();
      refresh();
      clock();
    },
  };
}
