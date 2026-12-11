// FROSTLINE art layer (v2): shaded storybook drawing primitives — organic
// leaves, two-tone shading with warm rim light, illustrated icons and the
// farmer character. Everything deterministic: variation comes from a seed
// hash of position, never Math.random, so dossier captures stay identical.

// ---- colour helpers ----
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}
export const hash = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, 7); ctx.fill();
}
export function circ(ctx, x, y, r, fill) { ell(ctx, x, y, r, r, fill); }
export function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}
// soft contact shadow grounding an object: ellipse #3B2A1E at 0.18
export function shadow(ctx, x, y, rx, ry = rx * 0.24, a = 0.18) {
  ell(ctx, Math.round(x), Math.round(y), rx, ry, `rgba(59,42,30,${a})`);
}
// uniform icon/plant outline: 1.5px dark brown at 1x
export const OUTLINE = '#3B2A1E';
export function outlinePath(ctx, width = 1.5) {
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = width; ctx.stroke();
}
// one shaded leaf: dark base, lit top, centre vein, warm rim on the sun side
export function leaf(ctx, x, y, len, wid, ang, color) {
  ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(ang);
  ctx.fillStyle = shade(color, 0.72);
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid, 0, 0); ctx.fill();
  outlinePath(ctx, 1.5); // crisp dark edge on every leaf
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid * 0.92, len * 0.97, -wid * 0.08);
  ctx.quadraticCurveTo(len * 0.45, wid * 0.28, 0, 0); ctx.fill();
  ctx.fillStyle = shade(color, 1.28);
  ctx.beginPath(); ctx.moveTo(len * 0.08, -wid * 0.12);
  ctx.quadraticCurveTo(len * 0.45, -wid * 0.8, len * 0.9, -wid * 0.1);
  ctx.quadraticCurveTo(len * 0.45, -wid * 0.18, len * 0.08, -wid * 0.12); ctx.fill();
  ctx.strokeStyle = shade(color, 0.55); ctx.lineWidth = Math.max(1, wid * 0.14);
  ctx.beginPath(); ctx.moveTo(1, 0); ctx.quadraticCurveTo(len * 0.5, -wid * 0.08, len * 0.94, -wid * 0.04); ctx.stroke();
  ctx.restore();
}
// round shaded fruit/berry with highlight + bounce light
export function orb(ctx, x, y, r, color) {
  circ(ctx, Math.round(x), Math.round(y), r, shade(color, 0.74));
  ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), r, 0, 7); ctx.stroke();
  circ(ctx, x - r * 0.14, y - r * 0.16, r * 0.88, color);
  ell(ctx, x - r * 0.36, y - r * 0.42, r * 0.34, r * 0.22, 'rgba(255,246,220,.75)', -0.6);
  ell(ctx, x + r * 0.3, y + r * 0.48, r * 0.4, r * 0.2, 'rgba(255,214,150,.28)', -0.4);
}
function stem(ctx, x, y, tx, ty, bend, color, wdt) {
  ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineWidth = wdt;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.quadraticCurveTo((x + tx) / 2 + bend, (y + ty) / 2, tx, ty); ctx.stroke();
  ctx.lineCap = 'butt';
}

// ---- crops: 80 species x 6 stages, organic and distinct ----
// stage 0 seed · 1 sprout · 2 leafy · 3 flowering · 4 ripe · 5 gone to seed
export function drawCropRich(ctx, crop, stage, x, y, s = 1, seed = 0) {
  const L = crop.leaf, F = crop.fruit, j = (k) => (hash(seed, k) - 0.5);
  shadow(ctx, x, y + 2 * s, 15 * s, 4 * s, 0.2);
  if (stage === 5) { // gone to seed: ripe plant + dry seed head + fallen seed
    drawCropRich(ctx, crop, 4, x, y, s, seed);
    stem(ctx, x, y - 18 * s, x + 6 * s, y - 52 * s, 4 * s, '#a87c4c', 2.6 * s);
    for (let i = 0; i < 7; i++) ell(ctx, x + 6 * s + (i % 2 ? 4 : -4) * s, y - (52 - i * 3.4) * s, 3.6 * s, 2.4 * s, i % 2 ? '#c9a45c' : '#e8c766', i % 2 ? 0.5 : -0.5);
    for (const dx of [-14, -5, 9, 17]) ell(ctx, x + dx * s, y + 1 * s, 3.2 * s, 2 * s, '#a87c4c');
    return;
  }
  if (stage === 0) { // seed: husk in a furrow mound, first crack of green
    ell(ctx, x, y - 1 * s, 13 * s, 4.6 * s, '#5f3820');
    ell(ctx, x, y - 3 * s, 9 * s, 3.6 * s, '#7a4a2a');
    ell(ctx, x, y - 5 * s, 5.2 * s, 3.6 * s, '#c9a45c', -0.3);
    ell(ctx, x - 1.6 * s, y - 6.4 * s, 2.2 * s, 1.4 * s, '#f2e2b8', -0.4);
    stem(ctx, x + 2 * s, y - 6 * s, x + 5 * s, y - 13 * s, 2 * s, shade(L, 1.1), 2.2 * s);
    leaf(ctx, x + 5 * s, y - 13 * s, 8 * s, 3.4 * s, -0.5, shade(L, 1.2));
    return;
  }
  if (stage === 1) { // sprout: seed husk + two cotyledons + first true leaf
    ell(ctx, x, y - 1 * s, 4.4 * s, 3 * s, '#a87c4c');
    stem(ctx, x, y - 2 * s, x, y - 11 * s, j(1) * 3 * s, shade(L, 0.85), 2.4 * s);
    leaf(ctx, x, y - 10 * s, 11 * s, 4.6 * s, -2.75 + j(2) * 0.3, L);
    leaf(ctx, x, y - 11 * s, 11 * s, 4.6 * s, -0.4 + j(3) * 0.3, shade(L, 1.12));
    leaf(ctx, x, y - 12 * s, 8 * s, 3.4 * s, -1.55, shade(L, 1.22));
    return;
  }
  const grow = [0, 0.4, 0.62, 0.82, 1, 1][stage];
  const H = 42 * s * grow;
  const leafFan = (n, len, baseY, spread = 1) => {
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1), ang = (-2.9 + t * 2.7) * spread + j(i + 4) * 0.22;
      const lx = x + Math.cos(ang) * 4 * s, ly = baseY + Math.sin(ang) * 3 * s;
      leaf(ctx, lx, ly, len * (0.8 + hash(seed, i + 9) * 0.4), len * 0.34, ang, i % 2 ? shade(L, 1.1) : L);
    }
  };
  if (crop.kind === 'grain') { // barley / wheat: tillering stalks, bearded ears
    for (let i = 0; i < 7; i++) {
      const dx = (i - 3) * 5.4 * s + j(i) * 3 * s, top = y - H * (0.82 + hash(seed, i + 20) * 0.3);
      stem(ctx, x + dx * 0.4, y, x + dx, top, dx * 0.35, shade(L, 0.9), 2.2 * s);
      if (stage >= 2) leaf(ctx, x + dx * 0.7, y - H * 0.42, 15 * s * grow, 3.6 * s, dx < 0 ? -2.5 : -0.65, L);
      if (stage >= 3) { // ear: stacked grains + awns
        const ripe = stage >= 4, ec = ripe ? F : shade(L, 1.25);
        for (let g = 0; g < 6; g++) {
          const gy = top + g * 3.4 * s, gw = (4.6 - Math.abs(g - 2.5) * 0.7) * s * (ripe ? 1 : 0.72);
          ell(ctx, x + dx - gw * 0.55, gy, gw * 0.62, 2.6 * s, shade(ec, 0.88), -0.5);
          ell(ctx, x + dx + gw * 0.55, gy, gw * 0.62, 2.6 * s, ec, 0.5);
        }
        ctx.strokeStyle = shade(ec, 1.15); ctx.lineWidth = 1.1 * s;
        for (const a of [-0.5, -0.2, 0.1, 0.4]) {
          ctx.beginPath(); ctx.moveTo(x + dx, top - 2 * s);
          ctx.lineTo(x + dx + Math.sin(a) * 13 * s, top - 15 * s); ctx.stroke();
        }
      }
    }
    return;
  }
  if (crop.id === 'sunflower') {
    stem(ctx, x, y, x + j(5) * 4 * s, y - H, 3 * s, shade(L, 0.8), 4.4 * s);
    leaf(ctx, x, y - H * 0.4, 20 * s * grow, 8 * s, -2.85, L);
    leaf(ctx, x, y - H * 0.58, 18 * s * grow, 7.4 * s, -0.3, shade(L, 1.12));
    leaf(ctx, x, y - H * 0.22, 15 * s * grow, 6 * s, -0.55, shade(L, 0.92));
    if (stage >= 3) {
      const cy = y - H - 6 * s, R = (stage >= 4 ? 15 : 10.5) * s;
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * Math.PI * 2;
        leaf(ctx, x + Math.cos(a) * R * 0.55, cy + Math.sin(a) * R * 0.55, R * 0.95, R * 0.3, a, i % 2 ? F : shade(F, 1.14));
      }
      circ(ctx, x, cy, R * 0.62, '#6b4426');
      circ(ctx, x - R * 0.1, cy - R * 0.12, R * 0.52, '#7d5330');
      for (let i = 0; i < 9; i++) circ(ctx, x + j(i + 30) * R * 0.8, cy + j(i + 40) * R * 0.8, 1.7 * s, '#54341c');
      ell(ctx, x - R * 0.3, cy - R * 0.38, R * 0.3, R * 0.16, 'rgba(255,240,200,.5)', -0.6);
    } else leafFan(3, 13 * s, y - H * 0.85, 0.7);
    return;
  }
  if (crop.id === 'saffron') { // crocus: grass blades + violet goblet flowers
    for (let i = 0; i < 8; i++) {
      const dx = (i - 3.5) * 4.6 * s;
      stem(ctx, x + dx * 0.5, y, x + dx * 1.5, y - H * (0.7 + hash(seed, i) * 0.35), dx * 0.5, shade(L, 0.95), 2 * s);
    }
    if (stage >= 3) for (const dx of [-11, 0, 11]) {
      const fy = y - H * 0.62 - Math.abs(dx) * -0.2 * s;
      stem(ctx, x + dx * 0.5 * s, y, x + dx * s, fy + 8 * s, 2 * s, shade(L, 0.8), 2.4 * s);
      for (let p = 0; p < 6; p++) {
        const a = -Math.PI / 2 + (p - 2.5) * 0.42;
        leaf(ctx, x + dx * s, fy + 8 * s, 13 * s, 4.6 * s, a, p % 2 ? F : shade(F, 1.18));
      }
      ctx.strokeStyle = '#e8842c'; ctx.lineWidth = 1.8 * s; // the red-gold stigmas
      for (const a of [-0.4, 0, 0.4]) {
        ctx.beginPath(); ctx.moveTo(x + dx * s, fy + 4 * s);
        ctx.quadraticCurveTo(x + (dx + a * 8) * s, fy - 4 * s, x + (dx + a * 11) * s, fy - 8 * s); ctx.stroke();
        circ(ctx, x + (dx + a * 11) * s, fy - 8 * s, 1.9 * s, '#d93a3a');
      }
    }
    return;
  }
  if (crop.kind === 'head' && crop.id !== 'pumpkin') { // cabbage / cauliflower head
    leafFan(6, 21 * s * grow, y - 4 * s);
    if (stage >= 2) {
      const R = (stage >= 4 ? 15.5 : 11) * s;
      circ(ctx, x, y - R * 0.72, R, shade(F, 0.8));
      circ(ctx, x - R * 0.12, y - R * 0.86, R * 0.9, F);
      ctx.strokeStyle = shade(L, 0.95); ctx.lineWidth = 2 * s;
      for (const t of [0.72, 0.5, 0.3]) { ctx.beginPath(); ctx.arc(x, y - R * 0.8, R * t, 0.3, Math.PI - 0.3); ctx.stroke(); }
      ell(ctx, x - R * 0.4, y - R * 1.25, R * 0.36, R * 0.2, 'rgba(255,255,240,.65)', -0.5);
    }
    return;
  }
  if (crop.id === 'pumpkin') { // sprawling vine, lobed fruit
    ctx.strokeStyle = shade(L, 0.85); ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 20 * s, y - 2 * s);
    ctx.quadraticCurveTo(x - 4 * s, y - 10 * s, x + 14 * s, y - 4 * s);
    ctx.quadraticCurveTo(x + 24 * s, y - 1 * s, x + 27 * s, y - 9 * s); ctx.stroke(); ctx.lineCap = 'butt';
    leaf(ctx, x - 14 * s, y - 6 * s, 19 * s * grow, 9 * s, -2.6, L);
    leaf(ctx, x + 2 * s, y - 9 * s, 20 * s * grow, 9.4 * s, -1.9, shade(L, 1.1));
    leaf(ctx, x + 16 * s, y - 6 * s, 17 * s * grow, 8 * s, -0.75, L);
    if (stage >= 3) { // yellow trumpet flower
      for (let p = 0; p < 5; p++) leaf(ctx, x - 18 * s, y - 12 * s, 9 * s, 4.4 * s, -1.57 + (p - 2) * 0.55, '#f2b01e');
    }
    if (stage >= 3) {
      const R = (stage >= 4 ? 14.5 : 9.5) * s, px = x + 8 * s, py = y - R * 0.66;
      for (const [dx, f] of [[-0.62, 0.78], [-0.3, 0.92], [0, 1.05], [0.3, 0.92], [0.62, 0.78]])
        ell(ctx, px + dx * R, py, R * 0.52, R * 0.8, shade(F, f));
      ell(ctx, px - R * 0.34, py - R * 0.42, R * 0.3, R * 0.18, 'rgba(255,236,200,.6)', -0.5);
      stem(ctx, px, py - R * 0.78, px + 3 * s, py - R * 1.18, 2 * s, shade(L, 0.8), 3.4 * s);
    }
    return;
  }
  if (crop.kind === 'root') { // potato / carrot / beet: tops + shoulders at the soil
    if (crop.id === 'carrot') {
      for (let i = 0; i < 7; i++) {
        const a = -1.57 + (i - 3) * 0.34;
        stem(ctx, x, y - 4 * s, x + Math.cos(a) * H * 0.85, y - 4 * s + Math.sin(a) * H * 0.85, (i - 3) * 2 * s, shade(L, 0.95), 2 * s);
        leaf(ctx, x + Math.cos(a) * H * 0.6, y - 4 * s + Math.sin(a) * H * 0.6, 11 * s * grow, 3.2 * s, a - 0.5, L);
        leaf(ctx, x + Math.cos(a) * H * 0.6, y - 4 * s + Math.sin(a) * H * 0.6, 11 * s * grow, 3.2 * s, a + 0.5, shade(L, 1.14));
      }
    } else leafFan(crop.id === 'beet' ? 6 : 7, 19 * s * grow, y - 5 * s);
    if (stage >= 3) {
      const R = (stage >= 4 ? 1 : 0.66);
      if (crop.id === 'carrot') {
        ell(ctx, x, y - 3 * s, 8 * s * R + 2, 5 * s * R + 1.6, F);
        ell(ctx, x - 2.6 * s, y - 5 * s, 4.4 * s * R, 2.4 * s * R, shade(F, 1.22));
        if (stage >= 4) ell(ctx, x + 13 * s, y - 2.4 * s, 5.4 * s, 3.6 * s, shade(F, 0.92));
      } else if (crop.id === 'beet') {
        orb(ctx, x, y - 5 * s, 9.5 * s * R + 2, F);
        if (stage >= 4) orb(ctx, x + 14 * s, y - 3.4 * s, 6 * s, shade(F, 0.9));
      } else { // potato: tubers peeking
        ell(ctx, x - 7 * s, y - 3 * s, 8.4 * s * R + 2, 6 * s * R + 1.6, F);
        ell(ctx, x + 7 * s, y - 2.6 * s, 7.4 * s * R + 2, 5.4 * s * R + 1.6, shade(F, 1.1));
        for (const [dx, dy] of [[-10, -5], [-4, -3], [5, -5], [10, -3]]) circ(ctx, x + dx * s, y + dy * s, 1.5 * s, shade(F, 0.7));
        if (stage >= 4) for (const dx of [-6, 6]) orb(ctx, x + dx * s, y - H * 0.82, 3.6 * s, '#f2e6f5'); // potato blossom
      }
    }
    return;
  }
  if (crop.id === 'berry') { // strawberry: trifoliate mound, white blossom, red fruit
    for (let i = 0; i < 7; i++) {
      const a = -2.85 + i * 0.42 + j(i) * 0.15, lx = x + Math.cos(a) * 9 * s, ly = y - 8 * s + Math.sin(a) * 5 * s;
      for (const da of [-0.55, 0, 0.55]) leaf(ctx, lx, ly, 13.5 * s * grow, 6.4 * s, a + da, i % 2 ? shade(L, 1.1) : L);
    }
    if (stage >= 3) for (const [dx, dy] of [[-13, -16], [2, -21], [14, -15]]) {
      for (let p = 0; p < 5; p++) {
        const a = p / 5 * Math.PI * 2;
        ell(ctx, x + dx * s + Math.cos(a) * 3.6 * s, y + dy * s + Math.sin(a) * 3.6 * s, 3.2 * s, 2.2 * s, '#fffaf0', a);
      }
      circ(ctx, x + dx * s, y + dy * s, 2.2 * s, '#f2b01e');
    }
    if (stage >= 4) for (const [dx, dy] of [[-16, -10], [-5, -15], [7, -11], [17, -16], [1, -6]]) {
      ctx.fillStyle = shade(F, 0.8);
      ctx.beginPath(); ctx.moveTo(x + (dx - 6.2) * s, y + dy * s);
      ctx.quadraticCurveTo(x + dx * s, y + (dy + 12.4) * s, x + (dx + 6.2) * s, y + dy * s);
      ctx.quadraticCurveTo(x + dx * s, y + (dy - 4.4) * s, x + (dx - 6.2) * s, y + dy * s); ctx.fill();
      ctx.fillStyle = F;
      ctx.beginPath(); ctx.moveTo(x + (dx - 5.2) * s, y + dy * s);
      ctx.quadraticCurveTo(x + dx * s, y + (dy + 10.6) * s, x + (dx + 5.2) * s, y + dy * s);
      ctx.quadraticCurveTo(x + dx * s, y + (dy - 3.8) * s, x + (dx - 5.2) * s, y + dy * s); ctx.fill();
      ell(ctx, x + (dx - 1.6) * s, y + (dy + 1.4) * s, 1.5 * s, 2.4 * s, 'rgba(255,230,220,.8)', 0.3);
      for (const da of [-0.7, 0, 0.7]) leaf(ctx, x + dx * s, y + (dy - 2) * s, 5.4 * s, 2.2 * s, -1.57 + da, shade(L, 1.05));
    }
    return;
  }

  if (crop.kind === 'fruit') { // apple / plum: young orchard tree, laden boughs
    stem(ctx, x, y, x + j(6) * 4 * s, y - H * 0.62, 3 * s, '#6b4426', 5.4 * s);
    stem(ctx, x, y - H * 0.4, x - 13 * s, y - H * 0.78, -4 * s, '#6b4426', 3.4 * s);
    stem(ctx, x, y - H * 0.48, x + 14 * s, y - H * 0.84, 4 * s, '#6b4426', 3.4 * s);
    for (const [dx, dy, r] of [[-14, -0.86, 13], [0, -1.02, 15], [14, -0.9, 13], [-6, -0.72, 11], [8, -0.7, 11]])
      ell(ctx, x + dx * s, y + dy * H, r * s * grow + 3, r * 0.78 * s * grow + 2.4, shade(L, 0.92));
    for (const [dx, dy, r] of [[-15, -0.92, 10], [-1, -1.1, 12], [13, -0.97, 10]])
      ell(ctx, x + dx * s, y + dy * H, r * s * grow + 2.4, r * 0.74 * s * grow + 2, L);
    ell(ctx, x - 8 * s, y - H * 1.08, 9 * s, 4.6 * s, shade(L, 1.24), -0.5); // lit crown
    if (stage >= 3) for (let i = 0; i < 9; i++) {
      const dx = j(i + 60) * 30 * s, dy = -H * (0.72 + hash(seed, i + 70) * 0.42);
      if (stage === 3) { for (let p = 0; p < 5; p++) ell(ctx, x + dx + Math.cos(p * 1.26) * 3 * s, y + dy + Math.sin(p * 1.26) * 3 * s, 2.7 * s, 1.9 * s, '#fff0f4', p * 1.26); circ(ctx, x + dx, y + dy, 1.8 * s, '#f2b01e'); }
      else orb(ctx, x + dx, y + dy, 4.8 * s, i % 3 ? F : shade(F, 1.18));
    }
    return;
  }
  if (crop.kind === 'bulb') { // onion / garlic / leek: strap leaves, shoulder bulb
    for (let i = 0; i < 7; i++) {
      const a = -1.57 + (i - 3) * 0.3;
      stem(ctx, x, y - 5 * s, x + Math.cos(a) * H * 0.92, y - 5 * s + Math.sin(a) * H * 0.92, (i - 3) * 2.4 * s, i % 2 ? shade(L, 1.1) : L, 3.6 * s);
    }
    if (stage >= 3) {
      const R = (stage >= 4 ? 1 : 0.64);
      ell(ctx, x, y - 5 * s, 10.5 * s * R + 2, 8 * s * R + 1.6, shade(F, 0.9));
      ell(ctx, x - 2.4 * s, y - 7.4 * s, 8 * s * R, 6 * s * R, F);
      ctx.strokeStyle = shade(F, 0.72); ctx.lineWidth = 1.7 * s;
      for (const dx of [-5.4, -1.8, 1.8, 5.4]) { ctx.beginPath(); ctx.arc(x + dx * s * R, y - 5 * s, 6.4 * s * R, -1.9, -1.2); ctx.stroke(); }
      ell(ctx, x - 4.4 * s, y - 10.4 * s, 3.6 * s, 2 * s, 'rgba(255,255,246,.8)', -0.5);
      if (stage >= 4) { ell(ctx, x + 15 * s, y - 3.4 * s, 6.4 * s, 4.8 * s, shade(F, 0.94)); ell(ctx, x - 15 * s, y - 3 * s, 5.6 * s, 4.2 * s, F); }
    }
    return;
  }
  // leafy greens / herb sprigs
  if (crop.kind === 'leafy') { // kale / spinach / chard ruffle
    for (let i = 0; i < 8; i++) {
      const a = -2.9 + i * 0.4 + j(i) * 0.14;
      leaf(ctx, x + Math.cos(a) * 5 * s, y - 6 * s, 20 * s * grow, 8.6 * s, a, i % 2 ? shade(L, 1.14) : L);
      leaf(ctx, x + Math.cos(a) * 5 * s, y - 6 * s, 15 * s * grow, 6.4 * s, a + 0.34, shade(F, 1.05));
    }
    if (stage >= 4) leafFan(4, 13 * s, y - H * 0.55, 0.8);
    return;
  }
  for (let i = 0; i < 9; i++) { // thyme
    const dx = (i - 4) * 4.4 * s, top = y - H * (0.66 + hash(seed, i + 50) * 0.4);
    stem(ctx, x + dx * 0.5, y, x + dx, top, dx * 0.3, shade(L, 0.85), 1.9 * s);
    for (let k = 1; k <= 3; k++) {
      const t = k / 3.4, px = x + dx * (0.5 + t * 0.5), py = y + (top - y) * t;
      leaf(ctx, px, py, 6.4 * s, 2.8 * s, -2.7, L); leaf(ctx, px, py, 6.4 * s, 2.8 * s, -0.45, shade(L, 1.14));
    }
    if (stage >= 3) for (let b = 0; b < 4; b++)
      circ(ctx, x + dx + j(i * 4 + b) * 5 * s, top - b * 2.6 * s, 2.3 * s, b % 2 ? F : shade(F, 1.15));
  }
}

// ---- farmer: the character (bigger than kiencx's figure, face, layers) ----
export function drawFarmerRich(ctx, x, y, s, tool, swing) {
  const sw = swing > 0 ? Math.sin(swing * Math.PI) : 0;
  shadow(ctx, x + 4 * s, y + 3 * s, 30 * s, 7 * s, 0.3);
  const lean = -sw * 0.16;
  ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.scale(s, s);
  // legs: trousers with cuffs, boots with soles and highlights
  for (const [lx, ph] of [[-13, 0], [5, 1]]) {
    ctx.fillStyle = ph ? '#54648a' : '#46587c';
    rr(ctx, lx, -40, 13, 34, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,210,.18)'; ctx.fillRect(lx + 2, -40, 3.4, 30);
    ctx.fillStyle = '#6b7fa6'; ctx.fillRect(lx, -13, 13, 6); // cuff
    ctx.fillStyle = '#4a2e18'; rr(ctx, lx - 2, -8, 17, 8, 3); ctx.fill(); // boot
    ctx.fillStyle = '#6e4525'; rr(ctx, lx - 2, -8, 17, 3.4, 2); ctx.fill();
    ctx.fillStyle = '#2e1c0e'; ctx.fillRect(lx - 2, -1.6, 17, 2);
  }
  // coat: shaded body, fur collar, belt, apron, buttons, pocket
  const coat = ctx.createLinearGradient(-20, -92, 22, -34);
  coat.addColorStop(0, '#c95f43'); coat.addColorStop(0.55, '#b5533c'); coat.addColorStop(1, '#93402b');
  ctx.fillStyle = coat; rr(ctx, -20, -92, 42, 58, 13); ctx.fill();
  ctx.fillStyle = 'rgba(255,226,180,.35)'; rr(ctx, -20, -92, 9, 58, 5); ctx.fill(); // rim light
  ctx.fillStyle = '#f0dcb4'; rr(ctx, -12, -66, 27, 32, 6); ctx.fill(); // apron
  ctx.fillStyle = '#e2c896'; rr(ctx, -12, -66, 27, 7, 3); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 1.8; rr(ctx, -6, -52, 15, 13, 3); ctx.stroke(); // pocket
  ctx.fillStyle = '#d93a3a'; circ(ctx, 1.5, -46, 3.4, '#d93a3a'); // berry in pocket
  ctx.fillStyle = '#5b3a1f'; ctx.fillRect(-20, -40, 42, 7); // belt
  ctx.fillStyle = '#e8a81c'; rr(ctx, -3, -39.4, 9, 5.6, 2); ctx.fill();
  for (const by of [-84, -76]) circ(ctx, 15, by, 2.2, '#f2d8a8');
  // scarf with tail
  ctx.fillStyle = '#4d9a94'; rr(ctx, -13, -98, 30, 10, 5); ctx.fill();
  ctx.fillStyle = '#357a76'; rr(ctx, -13, -92, 30, 4, 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(12, -90); ctx.quadraticCurveTo(24 + sw * 6, -76, 18 + sw * 8, -62);
  ctx.lineTo(9, -64); ctx.quadraticCurveTo(12, -78, 6, -88); ctx.closePath();
  ctx.fillStyle = '#43918b'; ctx.fill();
  ctx.strokeStyle = '#f7ecd2'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(10, -66); ctx.lineTo(17 + sw * 8, -64); ctx.stroke();
  // far arm (behind, holding basket strap when harvesting)
  ctx.strokeStyle = '#9c4630'; ctx.lineCap = 'round'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(16, -84); ctx.quadraticCurveTo(30, -66, 27, -48); ctx.stroke();
  circ(ctx, 27, -46, 6, '#e8b48a');
  // head: big, face, hair bun, ears, cheeks
  circ(ctx, 2, -112, 17, '#e8b48a');
  ell(ctx, -3, -118, 11, 9, '#f2c49c'); // lit side
  circ(ctx, -15, -110, 4.6, '#e0a878'); circ(ctx, 19, -110, 4.6, '#e0a878'); // ears
  circ(ctx, 16, -128, 7.5, '#6b3a22'); // bun
  ctx.fillStyle = '#7d4729';
  ctx.beginPath(); ctx.arc(2, -114, 17, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); // hair cap
  ctx.beginPath(); ctx.arc(-6, -124, 8, Math.PI, Math.PI * 1.9); ctx.fill();
  // eyes looking down-left at the work, brows, nose, smile, cheeks
  for (const ex of [-6, 7]) {
    ell(ctx, ex, -110, 3.4, 4.2, '#fffaf0');
    circ(ctx, ex - 1.2, -108.6, 2.1, '#33241a');
    circ(ctx, ex - 1.9, -109.6, 0.8, '#fff');
    ctx.strokeStyle = '#5b3a22'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ex, -116, 4.4, Math.PI * 1.15, Math.PI * 1.8); ctx.stroke();
  }
  ctx.strokeStyle = '#c98a5e'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(1, -108); ctx.quadraticCurveTo(-1.5, -103, 1.5, -101.5); ctx.stroke();
  ctx.strokeStyle = '#9c5638'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(1, -100, 6.4, 0.25, Math.PI - 0.7); ctx.stroke();
  ell(ctx, -11, -102, 4.6, 3, 'rgba(232,120,110,.55)');
  ell(ctx, 13, -102, 4.6, 3, 'rgba(232,120,110,.45)');
  // wide straw hat with band, weave rings, underside shade
  ell(ctx, 2, -124, 30, 8.5, '#c9a45c');
  ell(ctx, 2, -126.5, 30, 8.5, '#e8c766');
  ctx.strokeStyle = 'rgba(160,120,50,.55)'; ctx.lineWidth = 1.6;
  for (const t of [0.72, 0.5]) { ctx.beginPath(); ctx.ellipse(2, -126.5, 30 * t + 8, 8.5 * t + 2.4, 0, 0.15, Math.PI - 0.15); ctx.stroke(); }
  ctx.fillStyle = '#dcb95e'; rr(ctx, -14, -144, 32, 19, 8); ctx.fill();
  ell(ctx, 2, -144, 16, 5, '#eccf7e');
  ctx.fillStyle = '#c63a2e'; ctx.fillRect(-14, -131, 32, 6.4);
  ctx.fillStyle = '#e05244'; ctx.fillRect(-14, -131, 32, 2.4);
  circ(ctx, 14, -128, 3.6, '#f2a7c3'); circ(ctx, 14, -128, 1.6, '#f2b01e'); // hat flower
  // near arm + tool, mid-swing
  const hx = -34 - sw * 16, hy = -30 + sw * 14;
  ctx.strokeStyle = '#b5533c'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-14, -84); ctx.quadraticCurveTo(-30, -62, hx + 20, hy - 18); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,226,180,.4)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-16, -86); ctx.quadraticCurveTo(-31, -64, hx + 19, hy - 20); ctx.stroke();
  circ(ctx, hx + 19, hy - 17, 6.4, '#e8b48a'); // hand
  ctx.lineCap = 'butt';
  if (tool === 'scythe') {
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx + 34, hy - 52); ctx.lineTo(hx - 6, hy + 14); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,190,.5)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(hx + 32, hy - 52); ctx.lineTo(hx - 7, hy + 12); ctx.stroke();
    const blade = ctx.createLinearGradient(hx - 44, hy, hx + 30, hy - 48);
    blade.addColorStop(0, '#f4f8fb'); blade.addColorStop(0.6, '#c3ccd6'); blade.addColorStop(1, '#8d99a6');
    ctx.strokeStyle = blade; ctx.lineWidth = 8.4;
    ctx.beginPath(); ctx.arc(hx + 6, hy - 26, 40, -2.62, -0.42); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(hx + 6, hy - 26, 43.4, -2.5, -0.62); ctx.stroke(); ctx.lineCap = 'butt';
    if (sw > 0.25) { // cut stalks flying
      ctx.strokeStyle = '#e8c766'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.moveTo(hx - 26 - i * 6, hy + 8 - i * 3);
        ctx.lineTo(hx - 36 - i * 6, hy - 2 - i * 4); ctx.stroke();
      }
      ctx.lineCap = 'butt';
    }
  } else if (tool === 'basket') {
    drawBasketIcon(ctx, hx + 8, hy - 2, 1.5);
  } else { // hand plough: twin handles, steel share, soil ribbon turning
    const px = hx - 6, py = hy + 16; // share point in the furrow
    // turned-earth ribbon curling off the mouldboard
    ctx.fillStyle = '#4a2c17';
    ctx.beginPath(); ctx.moveTo(px + 4, py);
    ctx.quadraticCurveTo(px - 30, py - 16 - sw * 8, px - 52, py + 2);
    ctx.quadraticCurveTo(px - 28, py + 6, px + 2, py + 5);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,150,.8)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px + 2, py - 2);
    ctx.quadraticCurveTo(px - 28, py - 15 - sw * 8, px - 50, py); ctx.stroke();
    // wooden frame: beam + two handles up to the hands
    ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(px + 26, py - 4); ctx.lineTo(px - 2, py); ctx.stroke();
    ctx.lineWidth = 5.6;
    ctx.beginPath(); ctx.moveTo(px + 8, py - 2); ctx.lineTo(hx + 26, hy - 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + 16, py - 3); ctx.lineTo(hx + 34, hy - 26); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,190,.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(px + 7, py - 4); ctx.lineTo(hx + 25, hy - 35); ctx.stroke();
    // steel share + mouldboard
    const steel = ctx.createLinearGradient(px - 26, py - 14, px + 14, py + 6);
    steel.addColorStop(0, '#eef2f6'); steel.addColorStop(0.55, '#b9c4d0'); steel.addColorStop(1, '#7e8b99');
    ctx.fillStyle = steel;
    ctx.beginPath(); ctx.moveTo(px - 30, py + 3); ctx.lineTo(px + 6, py - 12);
    ctx.lineTo(px + 16, py - 2); ctx.lineTo(px - 8, py + 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,84,98,.7)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.lineCap = 'butt';
    if (sw > 0.2) { // clods flying off the share
      for (let i = 0; i < 7; i++)
        circ(ctx, px - 18 - i * 6, py - 6 - Math.sin(i * 1.3) * 9 * sw, 3 - i * 0.26, i % 2 ? '#5d3a20' : '#38200f');
    }
  }
  ctx.restore();
}

// ---- illustrated icons (tools, basket, medal, weather, coin) ----
export function drawBasketIcon(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  orb(ctx, -8, -13, 6.4, '#d93a3a'); orb(ctx, 5, -15, 6.8, '#e8c766'); orb(ctx, 13, -11, 5.4, '#e8842c');
  leaf(ctx, -8, -18, 9, 3.6, -2.2, '#5d9247'); leaf(ctx, 5, -20, 9, 3.6, -0.9, '#6aa84f');
  const body = ctx.createLinearGradient(-19, 0, 19, 0);
  body.addColorStop(0, '#c99a5b'); body.addColorStop(0.5, '#b5854a'); body.addColorStop(1, '#8f6535');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(-19, -8); ctx.lineTo(19, -8); ctx.lineTo(13, 16); ctx.lineTo(-13, 16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,58,28,.65)'; ctx.lineWidth = 2;
  for (const wy of [-1, 6, 12]) { ctx.beginPath(); ctx.moveTo(-18 + (wy + 8) * 0.24, wy); ctx.lineTo(18 - (wy + 8) * 0.24, wy); ctx.stroke(); }
  for (const wx of [-11, -4, 3, 10]) { ctx.beginPath(); ctx.moveTo(wx, -8); ctx.lineTo(wx * 0.72, 16); ctx.stroke(); }
  ctx.fillStyle = '#8a5a33'; rr(ctx, -20, -11, 40, 5.4, 2.6); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -9, 14, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); ctx.lineCap = 'butt';
  ctx.restore();
}
export function drawToolIconRich(ctx, id, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const wood = ctx.createLinearGradient(-16, 16, 16, -16);
  wood.addColorStop(0, '#a06a38'); wood.addColorStop(0.5, '#8a5a33'); wood.addColorStop(1, '#6e4525');
  const steel = ctx.createLinearGradient(-18, 0, 18, 0);
  steel.addColorStop(0, '#eef2f6'); steel.addColorStop(0.55, '#c3ccd6'); steel.addColorStop(1, '#8d99a6');
  ctx.lineCap = 'round';
  if (id === 'plough' || id === 'hoe') {
    // hand plough icon: twin handles, beam, steel share in dark furrow
    ctx.strokeStyle = '#4a2c17'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-20, 17); ctx.quadraticCurveTo(0, 12, 20, 17); ctx.stroke();
    ctx.strokeStyle = wood; ctx.lineWidth = 5.4;
    ctx.beginPath(); ctx.moveTo(-4, 12); ctx.lineTo(16, -16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, 13); ctx.lineTo(21, -9); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,190,.55)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-5, 10); ctx.lineTo(15, -16); ctx.stroke();
    ctx.fillStyle = steel;
    ctx.beginPath(); ctx.moveTo(-20, 14); ctx.lineTo(2, 2); ctx.lineTo(8, 10); ctx.lineTo(-8, 17); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,84,98,.6)'; ctx.lineWidth = 1.6; ctx.stroke();
  } else if (id === 'seed') {
    const sack = ctx.createLinearGradient(-15, 0, 15, 0);
    sack.addColorStop(0, '#dcbc7e'); sack.addColorStop(0.55, '#c9a45c'); sack.addColorStop(1, '#a87f42');
    ctx.fillStyle = sack;
    ctx.beginPath(); ctx.moveTo(-9, -8);
    ctx.quadraticCurveTo(-17, 2, -14, 12); ctx.quadraticCurveTo(-12, 18, 0, 18);
    ctx.quadraticCurveTo(12, 18, 14, 12); ctx.quadraticCurveTo(17, 2, 9, -8);
    ctx.quadraticCurveTo(0, -12, -9, -8); ctx.fill();
    ctx.fillStyle = '#8a6a33'; rr(ctx, -10, -13, 20, 7, 3); ctx.fill();
    ctx.fillStyle = '#a8843f'; rr(ctx, -10, -13, 20, 3, 2); ctx.fill();
    leaf(ctx, 0, -13, 13, 5, -2.5, '#6aa84f'); leaf(ctx, 0, -13, 13, 5, -0.65, '#7fae4c');
    ell(ctx, 0, 6, 7.6, 6.4, 'rgba(247,236,210,.85)');
    leaf(ctx, -1, 8, 8.6, 3.6, -1.9, '#5d9247'); leaf(ctx, 1, 8, 8.6, 3.6, -1.2, '#7fae4c');
    ctx.strokeStyle = 'rgba(122,90,40,.5)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-13, 12); ctx.quadraticCurveTo(0, 16, 13, 12); ctx.stroke();
  } else if (id === 'water') {
    const can = ctx.createLinearGradient(-14, 0, 14, 0);
    can.addColorStop(0, '#63b5ae'); can.addColorStop(0.55, '#4d9a94'); can.addColorStop(1, '#357a76');
    ctx.fillStyle = can; rr(ctx, -14, -7, 25, 22, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.3)'; rr(ctx, -14, -7, 7, 22, 4); ctx.fill();
    ctx.fillStyle = '#2c6660'; rr(ctx, -9, -13, 14, 7, 3); ctx.fill();
    ctx.strokeStyle = '#357a76'; ctx.lineWidth = 5.4;
    ctx.beginPath(); ctx.moveTo(10, -3); ctx.lineTo(22, -15); ctx.stroke();
    ctx.fillStyle = '#2c6660'; ell(ctx, 23, -16, 5.4, 3.6, '#2c6660', -0.7);
    ctx.strokeStyle = '#357a76'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(-8, -8, 8, Math.PI * 0.9, Math.PI * 1.95); ctx.stroke();
    for (const [dx, dy, r] of [[19, -6, 2.8], [25, -1, 2.3], [16, 1, 2]]) {
      ctx.fillStyle = '#7fc4e8';
      ctx.beginPath(); ctx.moveTo(dx, dy - r * 1.7);
      ctx.quadraticCurveTo(dx + r, dy, dx, dy + r); ctx.quadraticCurveTo(dx - r, dy, dx, dy - r * 1.7); ctx.fill();
      circ(ctx, dx - r * 0.3, dy, r * 0.34, 'rgba(255,255,255,.85)');
    }
    leaf(ctx, -2, 9, 10, 4.2, -1.85, 'rgba(247,236,210,.9)');
  } else if (id === 'scythe') {
    ctx.strokeStyle = wood; ctx.lineWidth = 5.6;
    ctx.beginPath(); ctx.moveTo(-15, 17); ctx.lineTo(9, -15); ctx.stroke();
    ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-4, 3); ctx.lineTo(4, 6); ctx.stroke(); // grip
    ctx.strokeStyle = steel; ctx.lineWidth = 6.4;
    ctx.beginPath(); ctx.arc(1, -7, 18, -2.35, -0.35); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(1, -7, 20.4, -2.2, -0.6); ctx.stroke();
  } else drawBasketIcon(ctx, 0, 1, 1.02);
  ctx.lineCap = 'butt';
  ctx.restore();
}
export function drawMedal(ctx, x, y, won, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [dx, c] of [[-6, '#c63a2e'], [6, '#e05244']]) {
    ctx.fillStyle = won ? c : '#a8936e';
    ctx.beginPath(); ctx.moveTo(dx - 4.4, -20); ctx.lineTo(dx + 4.4, -20);
    ctx.lineTo(dx + 2, -6); ctx.lineTo(dx, -10); ctx.lineTo(dx - 2, -6); ctx.closePath(); ctx.fill();
  }
  const g = ctx.createRadialGradient(-5, -5, 2, 0, 0, 16);
  if (won) { g.addColorStop(0, '#ffe9a8'); g.addColorStop(0.55, '#f2c14e'); g.addColorStop(1, '#c98f16'); }
  else { g.addColorStop(0, '#d8c9a4'); g.addColorStop(1, '#9a8a68'); }
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.fill();
  ctx.strokeStyle = won ? '#8a5f08' : '#7a6a4c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 11.4, 0, 7); ctx.strokeStyle = won ? 'rgba(168,120,16,.55)' : 'rgba(169,154,124,.6)'; ctx.stroke();
  ctx.fillStyle = won ? '#7a5206' : '#7a6a4c';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.4 : 9.4;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ell(ctx, -5.4, -7, 4.6, 2.6, won ? 'rgba(255,250,220,.8)' : 'rgba(255,255,255,.4)', -0.6);
  ctx.restore();
}
export function drawWeatherRich(ctx, id, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (id === 'sun') {
    ctx.strokeStyle = '#e8a81c'; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2, long = i % 2 === 0;
      ctx.lineWidth = long ? 3.6 : 2.6;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 12.4, Math.sin(a) * 12.4);
      ctx.lineTo(Math.cos(a) * (long ? 18 : 15.6), Math.sin(a) * (long ? 18 : 15.6)); ctx.stroke();
    }
    ctx.lineCap = 'butt';
    const g = ctx.createRadialGradient(-3, -3, 1, 0, 0, 11);
    g.addColorStop(0, '#ffe9a8'); g.addColorStop(0.6, '#f6c453'); g.addColorStop(1, '#e8a81c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 10.4, 0, 7); ctx.fill();
    circ(ctx, -3.4, -3.6, 3, 'rgba(255,252,230,.9)');
    return ctx.restore();
  }
  const dark = id === 'storm';
  const g = ctx.createLinearGradient(0, -14, 0, 12);
  g.addColorStop(0, dark ? '#9a968a' : '#f4f7f8'); g.addColorStop(1, dark ? '#6e6a5e' : '#bcc9ce');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(-9, 3, 11, 8, 0, 0, 7); ctx.ellipse(2, -3, 13.4, 10.4, 0, 0, 7);
  ctx.ellipse(12, 3.4, 10, 7.4, 0, 0, 7); ctx.fill();
  ell(ctx, -3, -8, 8, 4.4, dark ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.9)');
  if (id === 'rain' || dark) {
    for (const dx of [-10, -1, 8]) {
      ctx.fillStyle = '#5a9ac6';
      ctx.beginPath(); ctx.moveTo(dx, 11);
      ctx.quadraticCurveTo(dx + 3, 16, dx - 1, 19); ctx.quadraticCurveTo(dx - 5, 16, dx, 11); ctx.fill();
    }
  }
  if (dark) {
    const bolt = ctx.createLinearGradient(0, 6, 0, 30);
    bolt.addColorStop(0, '#ffe9a8'); bolt.addColorStop(1, '#e8a81c');
    ctx.fillStyle = bolt;
    ctx.beginPath(); ctx.moveTo(4, 7); ctx.lineTo(-5, 21); ctx.lineTo(2, 21);
    ctx.lineTo(-3, 32); ctx.lineTo(10, 17); ctx.lineTo(2.6, 17); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(138,90,16,.7)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  if (id === 'snow') for (const dx of [-10, 0, 10]) {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI / 3;
      ctx.beginPath(); ctx.moveTo(dx - Math.cos(a) * 4.4, 16 - Math.sin(a) * 4.4);
      ctx.lineTo(dx + Math.cos(a) * 4.4, 16 + Math.sin(a) * 4.4); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  ctx.restore();
}
export function drawCoin(ctx, x, y, r = 10) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 1, x, y, r);
  g.addColorStop(0, '#ffe9a8'); g.addColorStop(0.6, '#f2c14e'); g.addColorStop(1, '#c98f16');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#a87810'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(x, y, r - 0.9, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, 7); ctx.strokeStyle = 'rgba(168,120,16,.6)'; ctx.stroke();
  ctx.fillStyle = '#8a5f08'; // crown glyph
  const s = r / 10;
  ctx.beginPath();
  ctx.moveTo(x - 4.6 * s, y + 3.4 * s); ctx.lineTo(x - 4.6 * s, y - 2.4 * s);
  ctx.lineTo(x - 1.6 * s, y + 0.6 * s); ctx.lineTo(x, y - 3.8 * s);
  ctx.lineTo(x + 1.6 * s, y + 0.6 * s); ctx.lineTo(x + 4.6 * s, y - 2.4 * s);
  ctx.lineTo(x + 4.6 * s, y + 3.4 * s); ctx.closePath(); ctx.fill();
  ell(ctx, x - r * 0.38, y - r * 0.44, r * 0.3, r * 0.17, 'rgba(255,252,230,.85)', -0.6);
}
