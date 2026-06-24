import * as THREE from 'three';

/**
 * Generates a high-fidelity planet texture using domain-warped noise.
 * Each planet gets its own palette and atmospheric style.
 */

const W = 2048;
const H = 1024;

interface Palette {
  poles: string[];       // pole colours (dark → mid)
  equator: string[];     // equatorial belt colours
  bands: string[][];     // band colour pairs
  stormColor?: string;   // optional storm spot colour
  stormPos?: [number, number]; // UV position of storm
}

const PALETTES: Record<string, Palette> = {
  shosha: {
    poles: ['#04000E', '#120430', '#2C0868'],
    equator: ['#7B2FD0', '#A050F0', '#6020B0'],
    bands: [
      ['#9040E8', '#5018A0'],
      ['#C090FF', '#7030D0'],
      ['#4010880', '#8040C0'],
    ],
  },
  polygon: {
    poles: ['#010509', '#02101A', '#042830'],
    equator: ['#0A7060', '#159080', '#0A5848'],
    bands: [
      ['#18B890', '#086848'],
      ['#20D0A0', '#0A7858'],
      ['#12988070', '#0E7060'],
    ],
  },
  builtattic: {
    poles: ['#0E0200', '#2A0600', '#5A1000'],
    equator: ['#C84810', '#E86020', '#A83808'],
    bands: [
      ['#FF8030', '#C04010'],
      ['#FFA840', '#D06018'],
      ['#FF6020', '#B03008'],
      ['#FFCA60', '#D07020'],
      ['#E05010', '#982808'],
    ],
    stormColor: '#CC3800',
    stormPos: [0.38, 0.52],
  },
  artryst: {
    poles: ['#080008', '#180818', '#380828'],
    equator: ['#A82850', '#D84070', '#882040'],
    bands: [
      ['#FF70A0', '#C03060'],
      ['#E85080', '#A02848'],
      ['#FF90B0', '#D04870'],
    ],
  },
  emotion: {
    poles: ['#010308', '#020818', '#040E28'],
    equator: ['#183870', '#204890', '#102860'],
    bands: [
      ['#3070B8', '#183880'],
      ['#50A0D8', '#2858A0'],
      ['#284898', '#1030608'],
    ],
  },
  seo: {
    poles: ['#020304', '#040810', '#08101C'],
    equator: ['#142030', '#1C3048', '#0E1828'],
    bands: [
      ['#243850', '#101E30'],
      ['#2C4860', '#182838'],
      ['#304060', '#1A2840'],
    ],
  },
};

// Simple seeded pseudo-random
function rand(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

// Smooth 2D value noise
function smoothNoise(x: number, y: number, scale: number): number {
  const sx = x * scale;
  const sy = y * scale;
  const ix = Math.floor(sx);
  const iy = Math.floor(sy);
  const fx = sx - ix;
  const fy = sy - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = rand(ix + iy * 57);
  const b = rand(ix + 1 + iy * 57);
  const c = rand(ix + (iy + 1) * 57);
  const d = rand(ix + 1 + (iy + 1) * 57);
  return (a + ux * (b - a)) * (1 - uy) + (c + ux * (d - c)) * uy;
}

// FBM (fractal brownian motion)
function fbm(x: number, y: number, octaves = 6): number {
  let val = 0, amp = 0.5, freq = 1, max = 0;
  for (let i = 0; i < octaves; i++) {
    val += smoothNoise(x, y, freq) * amp;
    max += amp;
    amp *= 0.5;
    freq *= 2.1;
  }
  return val / max;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '').padEnd(6, '0');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function lerpColor(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `rgb(${r},${g},${bl})`;
}

export function createPlanetTexture(id: string): THREE.CanvasTexture {
  const palette = PALETTES[id] ?? PALETTES['seo'];
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const data = ctx.createImageData(W, H);
  const pixels = data.data;

  for (let py = 0; py < H; py++) {
    const v = py / H; // 0=top, 1=bottom (south to north pole for equirect)
    const lat = v; // 0=south pole, 1=north pole

    for (let px = 0; px < W; px++) {
      const u = px / W;

      // ── Domain warping ──────────────────────────────────────────────────
      // Warp #1: coarse flow
      const w1x = fbm(u * 1.5, v * 3.0 + 0.1, 5);
      const w1y = fbm(u * 1.5 + 5.2, v * 3.0 + 1.3, 5);
      // Warp #2: finer detail using warp #1 as input
      const w2x = fbm(u * 2.0 + w1x * 0.6, v * 4.0 + w1y * 0.6 + 2.5, 4);
      const w2y = fbm(u * 2.0 + w1x * 0.6 + 1.7, v * 4.0 + w1y * 0.6 + 9.2, 4);

      const warpedV = lat + (w2x - 0.5) * 0.18 + (w1y - 0.5) * 0.09;
      const warpedU = u + (w2y - 0.5) * 0.05;

      // ── Latitude-based base colour ───────────────────────────────────────
      const poleT = 1 - Math.sin(lat * Math.PI); // 0 at equator, 1 at poles
      const poleIdx = Math.floor(poleT * (palette.poles.length - 1));
      const poleFrac = poleT * (palette.poles.length - 1) - poleIdx;
      const poleColor = lerpColor(
        palette.poles[poleIdx] ?? palette.poles[palette.poles.length - 1],
        palette.poles[Math.min(poleIdx + 1, palette.poles.length - 1)],
        poleFrac,
      );

      const eqT = Math.sin(lat * Math.PI); // 0 at poles, 1 at equator
      const eqIdx = Math.floor(fbm(u * 0.7, v * 2.0, 4) * (palette.equator.length - 1));
      const eqColor = palette.equator[Math.min(eqIdx, palette.equator.length - 1)];

      let [r, g, b] = hexToRgb(lerpColor(poleColor, eqColor, eqT * 0.85));

      // ── Atmospheric bands ────────────────────────────────────────────────
      if (palette.bands.length > 0) {
        const numBands = 12;
        const bandFloat = warpedV * numBands;
        const bandIdx = Math.floor(bandFloat) % palette.bands.length;
        const bandFrac = bandFloat - Math.floor(bandFloat);
        // Soft band edges using smoothstep
        const bandEdge = Math.min(bandFrac, 1 - bandFrac) / 0.12;
        const bandT = Math.max(0, Math.min(1, bandEdge)) * eqT * 0.55;

        // Per-band noise variation
        const bandDetail = fbm(warpedU * 4.0 + bandIdx, warpedV * 8.0, 4);
        const bandColor = lerpColor(
          palette.bands[bandIdx % palette.bands.length][0],
          palette.bands[bandIdx % palette.bands.length][1] ?? palette.bands[bandIdx % palette.bands.length][0],
          bandDetail,
        );
        const [br_, bg_, bb_] = hexToRgb(bandColor);
        r = Math.round(r + (br_ - r) * bandT);
        g = Math.round(g + (bg_ - g) * bandT);
        b = Math.round(b + (bb_ - b) * bandT);
      }

      // ── Storm spot (e.g. Builtattic/Jupiter) ──────────────────────────────
      if (palette.stormColor && palette.stormPos) {
        const [su, sv] = palette.stormPos;
        const du = (u - su) * 2.5;
        const dv = (v - sv) * 1.2;
        const dist = Math.sqrt(du * du + dv * dv);
        const stormT = Math.max(0, 1 - dist / 0.12) * eqT;
        const stormNoise = fbm(u * 15.0, v * 15.0, 3);
        const [sr, sg, sb] = hexToRgb(palette.stormColor);
        r = Math.round(r + (sr - r) * stormT * (0.6 + stormNoise * 0.4));
        g = Math.round(g + (sg - g) * stormT * (0.6 + stormNoise * 0.4));
        b = Math.round(b + (sb - b) * stormT * (0.6 + stormNoise * 0.4));
      }

      // ── Subtle cloud wisps overlay ──────────────────────────────────────
      const cloudNoise = fbm(u * 8.0 + 10, v * 4.0 + 20, 5);
      const cloudT = Math.max(0, cloudNoise - 0.6) * 2.5 * eqT * 0.25;
      r = Math.min(255, Math.round(r + (255 - r) * cloudT * 0.3));
      g = Math.min(255, Math.round(g + (255 - g) * cloudT * 0.3));
      b = Math.min(255, Math.round(b + (255 - b) * cloudT * 0.3));

      // Write pixel
      const i = (py * W + px) * 4;
      pixels[i]     = Math.max(0, Math.min(255, r));
      pixels[i + 1] = Math.max(0, Math.min(255, g));
      pixels[i + 2] = Math.max(0, Math.min(255, b));
      pixels[i + 3] = 255;
    }
  }

  ctx.putImageData(data, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
