// Adapted from the user-supplied christmas-tree.html overlay (renderLine/draw).
// Its custom-code license is unidentified; see THIRD_PARTY_NOTICES.md.
export const TITLE_STYLE = {
  text: 'Merry Christmas', color: '#e2e5e9', glow: 'rgba(174, 195, 220, 0.32)',
  delayAfterCrown: 1.532, duration: 3.2,
};
const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const stack = (family) => `"${family}", "LongCang", "STKaiti", "KaiTi", cursive`;
function renderLine(text, px, palette, family) {
  const font = `${px}px ${stack(family)}`;
  const pad = Math.ceil(px * 0.5);
  const m = document.createElement('canvas').getContext('2d');
  m.font = font;
  const w = Math.max(1, Math.ceil(m.measureText(text).width) + pad * 2);
  const h = Math.ceil(px * 1.6) + pad;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.font = font;
  g.textBaseline = 'middle';
  g.fillStyle = palette.text;
  g.shadowColor = palette.glow;
  g.shadowBlur = px * 0.1;
  g.globalAlpha = 0.65;
  g.fillText(text, pad, h / 2);
  g.globalAlpha = 1;
  g.shadowBlur = px * 0.03;
  g.fillText(text, pad, h / 2);
  // per column: ink centre, so the glint can sit on the strokes at the reveal edge
  const d = g.getImageData(0, 0, w, h).data;
  const inkY = new Float32Array(w).fill(-1);
  for (let x = 0; x < w; x++) {
    let sy = 0, n = 0;
    for (let y = 0; y < h; y++) if (d[(y * w + x) * 4 + 3] > 200) { sy += y; n++; }
    if (n) inkY[x] = sy / n;
  }
  const work = document.createElement('canvas');
  work.width = w; work.height = h;
  return { canvas: c, work, inkY, w, h, pad };
}

class ReferenceTitle {
  draw(ctx, t) {
    const u = this.unit;
    for (const l of this.lines || []) {
      const raw = (t - l.t0) / (l.t1 - l.t0);
      if (raw <= 0) continue;
      const W = l.w * l.scale, Hh = l.h * l.scale, X = l.x, Y = l.y - Hh / 2;
      if (raw >= 1) { ctx.drawImage(l.canvas, X, Y, W, Hh); continue; }
      const p = easeInOut(raw);
      const soft = l.w * 0.035;
      const edge = l.pad + (l.w - 2 * l.pad + soft) * p;
      const g = l.work.getContext('2d');
      g.globalCompositeOperation = 'copy';
      g.drawImage(l.canvas, 0, 0);
      g.globalCompositeOperation = 'destination-in';
      const gr = g.createLinearGradient(edge - soft, 0, edge, 0);
      gr.addColorStop(0, 'rgba(0,0,0,1)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, l.w, l.h);
      g.globalCompositeOperation = 'source-over';
      ctx.drawImage(l.work, X, Y, W, Hh);
      // small glint on the ink at the reveal edge
      const gx = Math.round(edge - soft * 0.6);
      let iy = -1;
      for (let dx = 0; dx < 12 && iy < 0; dx++) iy = l.inkY[Math.min(l.w - 1, Math.max(0, gx - dx))];
      if (iy >= 0) {
        const px = X + gx * l.scale, py = Y + iy * l.scale, r = 7 * u;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const rg = ctx.createRadialGradient(px, py, 0, px, py, r);
        rg.addColorStop(0, 'rgba(242,247,255,0.78)');
        rg.addColorStop(0.3, 'rgba(190,211,235,0.24)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(px - r, py - r, r * 2, r * 2);
        ctx.restore();
      }
    }
  }

}
export function createGreetingTitle() {
  const host = document.querySelector('.christmas-title');
  const canvas = host.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const overlay = new ReferenceTitle();
  let ready = false, dirty = true, lastRaw = -1, revealStart = null, previousTime = -1;
  document.fonts.load('64px Tangerine').then(() => {
    ready = document.fonts.check('64px Tangerine');
    if (ready) { host.classList.add('title-ready'); dirty = true; }
  }).catch(() => { host.classList.add('title-font-failed'); });
  const observer = new ResizeObserver(() => { dirty = true; });
  observer.observe(host);
  return { update(time, crowned) {
    if (!ready) return;
    if (time < previousTime) { revealStart = null; dirty = true; }
    previousTime = time;
    if (revealStart === null) { revealStart = Math.max(time, crowned + TITLE_STYLE.delayAfterCrown); dirty = true; }
    const start = revealStart;
    const raw = Math.max(0, Math.min(1, (time - start) / TITLE_STYLE.duration));
    if (!dirty && raw === lastRaw) return;
    if (dirty) {
      const box = host.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.ceil(box.width * dpr); canvas.height = Math.ceil(box.height * dpr);
      const px = parseFloat(getComputedStyle(host).fontSize) * dpr;
      const palette = { text: TITLE_STYLE.color, glow: TITLE_STYLE.glow };
      const line = renderLine(TITLE_STYLE.text, px, palette, 'Tangerine');
      const scale = Math.min(1, canvas.width / line.w, canvas.height / line.h);
      overlay.unit = Math.max(1, innerHeight / 1080) * dpr;
      overlay.lines = [{ ...line, scale, x: (canvas.width-line.w*scale)/2,
        y: canvas.height/2, t0: start, t1: start+TITLE_STYLE.duration }];
      dirty = false;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    overlay.draw(ctx, time);
    lastRaw = raw;
  } };
}
