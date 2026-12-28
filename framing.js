export function crop(aspect, anchor) {
  const w = 9 / 16 / aspect;
  return { x: (1 - w) * anchor, w };
}
export function estimate(f) {
  const eyes = (f[33].y + f[263].y) / 2,
    chin = f[152].y;
  return {
    x: (f[234].x + f[454].x) / 2,
    width: Math.abs(f[454].x - f[234].x) * 1.11,
    top: eyes - (chin - eyes) * 1.16,
    eye: eyes,
    chin,
  };
}
export function assess(face, window, target, diary) {
  const width = face.width / window.w,
    center = (face.x - window.x) / window.w;
  const limit = diary ? 0.25 : 0.09;
  let warning = "";
  if (width > target + 0.04) warning = "离镜头远一点";
  else if (width < target - 0.04) warning = "靠近镜头一点";
  else if (Math.abs(center - 0.5) > 0.09)
    warning = center > 0.5 ? "往画面左边移动" : "往画面右边移动";
  else if (face.top < limit) warning = "头顶偏高，镜头稍向上仰";
  else if (face.chin > 0.69) warning = "下巴接近字幕，镜头稍向下俯";
  else if (face.eye < (diary ? 0.41 : 0.32) || face.eye > (diary ? 0.49 : 0.46))
    warning = "微调机位，让眼睛靠近参考框中线";
  return { warning, width, ratio: width / target, center };
}

// Keep sparse measurements only for this check. Never retain images or landmarks.
export const motions = ["坐直说话", "自然前倾", "回位做手势"];
export const phaseAt = (seconds) => (seconds < 3 ? 0 : seconds < 7 ? 1 : 2);

export function summarize(samples) {
  return motions.map((name, i) => {
    const group = samples.filter((s) => phaseAt(s.elapsed) === i);
    const hits = group.filter((s) => Number.isFinite(s.width));
    const risks = hits.filter((s) => s.warning);
    const peak = (rows) => rows.reduce(
      (a, b) => (!a || b.width > a.width ? b : a), null,
    );
    const enough = hits.length >= 4 && hits.length >= group.length * 0.8;
    const point = peak(risks) || peak(hits);
    return {
      name, enough, total: group.length, valid: hits.length,
      warnings: risks.length, maxWidth: peak(hits)?.width,
      second: point?.second, reason: point?.warning,
    };
  });
}
