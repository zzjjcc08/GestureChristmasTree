// 树形骨架：分层下垂的枝条。针叶线段、枝梢霜晶、灯串都从同一套枝条采样，
// 所以树身的每一层粒子落在同一棵“树”上，而不是各自一个圆锥。
// 分层枝条 + 沿枝散布短针的造树方法改编自用户提供的参考页面 christmas-tree.html（作者与许可未知，
// 详见 THIRD_PARTY_NOTICES.md）；坐标、参数、生长动画和与本项目粒子的衔接为本项目实现。
import { TREE_BASE_Y, TREE_HEIGHT, TREE_BASE_R, TREE_FOLIAGE } from './config.js';

// 可复现的随机数：同一个种子每次生成同一棵树。
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// 归一化高度 h（0 树底 → 1 树顶）处的外轮廓半径。
export const envelopeRadius = (h) => TREE_BASE_R * (1 - Math.min(1, Math.max(0, h))) + 0.22;
export const heightOf = (y) => (y - TREE_BASE_Y) / TREE_HEIGHT;

export function buildBranches(rand, style = TREE_FOLIAGE) {
  const branches = [];
  let totalLength = 0;
  for (let i = 0; i < style.tiers; i++) {
    const f = i / (style.tiers - 1);
    const reach = TREE_BASE_R * Math.pow(1 - f * 0.97, 1.04) + 0.14;
    const tierY = TREE_BASE_Y + TREE_HEIGHT * (style.skirt + (0.955 - style.skirt) * Math.pow(f, 0.95))
      + (rand() - 0.5) * style.tierJitter;
    const count = Math.max(4, Math.round((7 + 15 * (1 - f)) * (0.8 + rand() * 0.4)));
    const offset = rand() * Math.PI * 2;
    for (let b = 0; b < count; b++) {
      const angle = offset + ((b + rand() * 0.85) / count) * Math.PI * 2;
      const length = reach * (0.7 + rand() * 0.35);
      branches.push({
        angle, length, f,
        y: tierY + (rand() - 0.5) * (0.3 + style.tierJitter * 0.5),
        droop: style.droop[0] + rand() * (style.droop[1] - style.droop[0]),
      });
      totalLength += length;
    }
  }
  // 累积长度表：按枝长加权随机取枝。
  let acc = 0;
  for (const br of branches) { acc += br.length / totalLength; br.cumulative = acc; }
  return { branches, totalLength };
}

// 枝条中线上 s∈[0,1] 处的点（s=0 靠树干，s=1 枝梢）。
export function spinePoint(br, s, out, style = TREE_FOLIAGE) {
  const r = style.trunkGap + s * br.length;
  out[0] = Math.cos(br.angle) * r;
  out[1] = br.y - br.length * (0.06 * s + br.droop * s * s);
  out[2] = Math.sin(br.angle) * r;
  return out;
}

export function pickBranch(form, rand) {
  const u = rand(), list = form.branches;
  let low = 0, high = list.length - 1;
  while (low < high) { const mid = (low + high) >> 1; if (list[mid].cumulative < u) low = mid + 1; else high = mid; }
  return list[low];
}

// 枝条周围扁平体积内的一个点；返回 [x, y, z, s, 亮度 0..1]。
export function foliagePoint(br, s, rand, out, style = TREE_FOLIAGE) {
  spinePoint(br, s, out, style);
  const width = (0.06 + 0.32 * s) * br.length * style.spread;
  const lateral = (rand() * 2 - 1) * width, vertical = (rand() * 2 - 1) * width * 0.35;
  out[0] += -Math.sin(br.angle) * lateral;
  out[2] += Math.cos(br.angle) * lateral;
  out[1] += vertical;
  const radial = Math.min(1, Math.hypot(out[0], out[2]) / envelopeRadius(heightOf(out[1])));
  const raw = (0.45 + 0.55 * s) * (0.7 + 0.3 * radial) * (0.8 + 0.35 * rand()) + vertical * 0.4;
  out[3] = s;
  out[4] = Math.min(1, Math.max(0, 0.6 + (raw - 0.6) * style.contrast));
  return out;
}
