// Live NeuroQuery ridge cortical encoding + 3D ASCII human brain renderer.
// Weights in public/data/brain-model.json come from pretrained NeuroQuery
// (13,459 human fMRI studies) projected onto 100 Schaefer-2018 parcels and
// rendered on 11,200 FreeSurfer fsaverage5 pial vertices with 6mm gyral
// curvature, sulcal depth, and an MNI-RAS cerebellum/brainstem reference.

export type YeoNetworkKey =
  | "Vis"
  | "SomMot"
  | "DorsAttn"
  | "SalVentAttn"
  | "Limbic"
  | "Cont"
  | "Default";

export type BrainViewKey = "latL" | "iso" | "dorsal" | "latR";

export interface ParcelMeta {
  code: string;
  net: YeoNetworkKey;
  label: string;
  c: [number, number, number];
}

export interface BrainModelPayload {
  meta: {
    source: string;
    surface: string;
    atlas: string;
    rank: number;
    n_vocab: number;
    fidelity_mean_r: number;
    fidelity_min_r: number;
  };
  verts_b64: string;
  n_verts: number;
  parcels: ParcelMeta[];
  terms: string[];
  syn?: Record<string, number>;
  idf: number[];
  sigma: number[];
  u_scales: number[];
  u_b64: string;
  v_scale: number;
  v_b64: string;
}

export interface BrainRuntime {
  meta: BrainModelPayload["meta"];
  rank: number;
  nVerts: number;
  vx: Float32Array;
  vy: Float32Array;
  vz: Float32Array;
  nx: Float32Array;
  ny: Float32Array;
  nz: Float32Array;
  fold: Float32Array;
  vRoi: Int16Array;
  uRaw: Int8Array;
  uScales: number[];
  vMat: Float32Array;
  idf: number[];
  sigma: number[];
  terms: string[];
  termIndex: Map<string, number>;
  parcels: ParcelMeta[];
}

export interface TopRegion {
  idx: number;
  label: string;
  shortName: string;
  code: string;
  net: YeoNetworkKey;
  z: number;
}

export interface BrainPrediction {
  z: Float32Array;
  peakIdx: number;
  peakZ: number;
  top3: TopRegion[];
  netMeans: Record<YeoNetworkKey, number>;
  matchedTerms: string[];
}

export interface BrainPreset {
  id: "vision" | "physical" | "language" | "math" | "rl" | "reading";
  prompt: string;
}

export const BRAIN_PRESETS: BrainPreset[] = [
  {
    id: "vision",
    prompt: "visual perception and computer vision object recognition",
  },
  {
    id: "physical",
    prompt: "robotic arm grasping motor control and movement",
  },
  {
    id: "language",
    prompt: "auditory speech voice listening and language comprehension",
  },
  {
    id: "math",
    prompt: "mathematical reasoning optimization and problem solving",
  },
  {
    id: "rl",
    prompt: "reinforcement learning reward decision making",
  },
  {
    id: "reading",
    prompt: "reading scientific papers text comprehension and memory",
  },
];

export const BRAIN_VIEWS: Record<BrainViewKey, { yaw: number; pitch: number }> =
  {
    latL: { yaw: -3.02, pitch: 0.14 },
    iso: { yaw: -2.55, pitch: 0.28 },
    dorsal: { yaw: -1.57, pitch: 1.28 },
    latR: { yaw: 0.12, pitch: 0.14 },
  };

export const YEO_NETWORKS: Array<{
  key: YeoNetworkKey;
  short: string;
  name: string;
}> = [
  { key: "Vis", short: "Vis", name: "Visual" },
  { key: "SomMot", short: "Motor", name: "Somatomotor" },
  { key: "DorsAttn", short: "DAttn", name: "Dorsal Attention" },
  { key: "SalVentAttn", short: "Sal", name: "Salience / Ventral Attn" },
  { key: "Limbic", short: "Limb", name: "Limbic" },
  { key: "Cont", short: "Ctrl", name: "Frontoparietal Control" },
  { key: "Default", short: "DMN", name: "Default Mode" },
];

// Lets French visitors type common neuroscience/AI terms into NeuroQuery.
const FR_TO_EN: Record<string, string> = {
  visuel: "visual",
  visuelle: "visual",
  robotique: "robotic",
  moteur: "motor",
  motrice: "motor",
  mouvement: "movement",
  langage: "language",
  parole: "speech",
  voix: "voice",
  ecoute: "listening",
  auditif: "auditory",
  auditive: "auditory",
  calcul: "calculation",
  mathematique: "mathematical",
  mathematiques: "mathematical",
  raisonnement: "reasoning",
  memoire: "memory",
  recompense: "reward",
  apprentissage: "learning",
  renforcement: "reinforcement",
  decision: "decision",
  lecture: "reading",
  musique: "music",
  emotion: "emotion",
  visage: "face",
  cerveau: "brain",
  planification: "planning",
  douleur: "pain",
  sommeil: "sleep",
};

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function decodeBrainModel(payload: BrainModelPayload): BrainRuntime {
  const rank = payload.meta.rank;
  const nVerts = payload.n_verts;
  const vertsRaw = new Int8Array(b64ToBytes(payload.verts_b64).buffer);
  const uRaw = new Int8Array(b64ToBytes(payload.u_b64).buffer);
  const vRaw = new Int16Array(b64ToBytes(payload.v_b64).buffer);

  const vx = new Float32Array(nVerts);
  const vy = new Float32Array(nVerts);
  const vz = new Float32Array(nVerts);
  const nx = new Float32Array(nVerts);
  const ny = new Float32Array(nVerts);
  const nz = new Float32Array(nVerts);
  const fold = new Float32Array(nVerts);
  const vRoi = new Int16Array(nVerts);

  for (let i = 0; i < nVerts; i++) {
    const o = i * 8;
    vx[i] = vertsRaw[o] / 120;
    vy[i] = vertsRaw[o + 1] / 120;
    vz[i] = vertsRaw[o + 2] / 120;
    nx[i] = vertsRaw[o + 3] / 120;
    ny[i] = vertsRaw[o + 4] / 120;
    nz[i] = vertsRaw[o + 5] / 120;
    fold[i] = vertsRaw[o + 6] / 120;
    vRoi[i] = vertsRaw[o + 7] - 1;
  }

  const vMat = new Float32Array(rank * 100);
  for (let i = 0; i < vMat.length; i++) vMat[i] = vRaw[i] * payload.v_scale;

  const termIndex = new Map<string, number>();
  for (let i = 0; i < payload.terms.length; i++) {
    termIndex.set(payload.terms[i], i);
  }
  if (payload.syn) {
    for (const [k, idx] of Object.entries(payload.syn)) {
      if (!termIndex.has(k)) termIndex.set(k, idx);
    }
  }

  return {
    meta: payload.meta,
    rank,
    nVerts,
    vx,
    vy,
    vz,
    nx,
    ny,
    nz,
    fold,
    vRoi,
    uRaw,
    uScales: payload.u_scales,
    vMat,
    idf: payload.idf,
    sigma: payload.sigma,
    terms: payload.terms,
    termIndex,
    parcels: payload.parcels,
  };
}

export function predictCortex(
  runtime: BrainRuntime,
  text: string,
): BrainPrediction {
  const normalized = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ");
  const rawToks = normalized.split(/\s+/).filter(Boolean);
  const toks = rawToks.map((t) => FR_TO_EN[t] ?? t);
  const counts = new Map<number, number>();

  for (let i = 0; i < toks.length - 1; i++) {
    const bg = `${toks[i]} ${toks[i + 1]}`;
    const idx = runtime.termIndex.get(bg);
    if (idx !== undefined) counts.set(idx, (counts.get(idx) ?? 0) + 1);
  }
  for (const tok of toks) {
    let idx = runtime.termIndex.get(tok);
    if (idx === undefined && tok.endsWith("s")) {
      idx = runtime.termIndex.get(tok.slice(0, -1));
    }
    if (idx === undefined && tok.endsWith("ing")) {
      idx = runtime.termIndex.get(tok.slice(0, -3));
    }
    if (idx === undefined && tok.endsWith("ed")) {
      idx = runtime.termIndex.get(tok.slice(0, -2));
    }
    if (idx !== undefined) counts.set(idx, (counts.get(idx) ?? 0) + 1);
  }

  const z = new Float32Array(100);
  const netMeans: Record<YeoNetworkKey, number> = {
    Vis: 0,
    SomMot: 0,
    DorsAttn: 0,
    SalVentAttn: 0,
    Limbic: 0,
    Cont: 0,
    Default: 0,
  };
  const matchedTerms: string[] = [];
  if (counts.size === 0) {
    return { z, peakIdx: 0, peakZ: 0, top3: [], netMeans, matchedTerms };
  }

  let wSum2 = 0;
  counts.forEach((cnt, idx) => {
    const w = cnt * runtime.idf[idx];
    wSum2 += w * w;
    matchedTerms.push(runtime.terms[idx]);
  });
  const wNorm = Math.sqrt(Math.max(wSum2, 1e-12));

  const h = new Float32Array(runtime.rank);
  let sig2 = 0;
  counts.forEach((cnt, idx) => {
    const w = (cnt * runtime.idf[idx]) / wNorm;
    const base = idx * runtime.rank;
    for (let k = 0; k < runtime.rank; k++) {
      h[k] += w * (runtime.uRaw[base + k] * runtime.uScales[k]);
    }
    const s = w * runtime.sigma[idx];
    sig2 += s * s;
  });

  const invDenom = 1 / Math.sqrt(Math.max(sig2, 1e-24));
  let peakIdx = 0;
  let peakZ = -1e9;
  const netAcc: Record<YeoNetworkKey, number> = { ...netMeans };
  const netCnt: Record<YeoNetworkKey, number> = { ...netMeans };

  for (let r = 0; r < 100; r++) {
    let acc = 0;
    for (let k = 0; k < runtime.rank; k++) {
      acc += h[k] * runtime.vMat[k * 100 + r];
    }
    const val = acc * invDenom;
    z[r] = val;
    if (val > peakZ) {
      peakZ = val;
      peakIdx = r;
    }
    const nk = runtime.parcels[r].net;
    netAcc[nk] += val;
    netCnt[nk] += 1;
  }

  for (const n of YEO_NETWORKS) {
    netMeans[n.key] = netCnt[n.key] ? netAcc[n.key] / netCnt[n.key] : 0;
  }

  const order = Array.from({ length: 100 }, (_, i) => i).sort(
    (a, b) => z[b] - z[a],
  );
  const seen = new Set<string>();
  const top3: TopRegion[] = [];
  for (const idx of order) {
    const shortName = runtime.parcels[idx].label.split(" (")[0];
    if (seen.has(shortName)) continue;
    seen.add(shortName);
    top3.push({
      idx,
      label: runtime.parcels[idx].label,
      shortName,
      code: runtime.parcels[idx].code,
      net: runtime.parcels[idx].net,
      z: z[idx],
    });
    if (top3.length === 3) break;
  }

  return { z, peakIdx, peakZ, top3, netMeans, matchedTerms };
}

export interface GridBuffers {
  cols: number;
  rows: number;
  zBuf: Float32Array;
  foldBuf: Float32Array;
  shadeBuf: Float32Array;
  rimBuf: Float32Array;
  actBuf: Float32Array;
  roiBuf: Int16Array;
  hitBuf: Uint8Array;
  smoothFold: Float32Array;
  smoothShade: Float32Array;
}

export function createGridBuffers(cols = 110, rows = 62): GridBuffers {
  const n = cols * rows;
  return {
    cols,
    rows,
    zBuf: new Float32Array(n),
    foldBuf: new Float32Array(n),
    shadeBuf: new Float32Array(n),
    rimBuf: new Float32Array(n),
    actBuf: new Float32Array(n),
    roiBuf: new Int16Array(n),
    hitBuf: new Uint8Array(n),
    smoothFold: new Float32Array(n),
    smoothShade: new Float32Array(n),
  };
}

function projectPoint(
  x: number,
  y: number,
  z: number,
  cy: number,
  sy: number,
  cp: number,
  sp: number,
): [number, number, number] {
  const rx = -y * cy + x * sy;
  const rz0 = x * cy + y * sy;
  const ry = z * cp - rz0 * sp;
  const depth = z * sp + rz0 * cp;
  return [rx, ry, depth];
}

// Screen-space tangent glyph (/ \ | = ~) perpendicular to gradient (gx, gy), +y down.
function tangentGlyph(gx: number, gy: number, deep: boolean): string {
  const ang = Math.atan2(gx, -gy);
  const a = ((((ang * 180) / Math.PI + 180) % 180) + 180) % 180;
  if (a < 22 || a >= 158) return deep ? "=" : "~";
  if (a < 67) return "\\";
  if (a < 113) return deep ? "|" : ":";
  return "/";
}

const GYRI_RAMP = " ·.,:-~=+";
const FOLIA_RAMP = " ·-:~==#";
const STEM_RAMP = " ·:|;|#";
const HOT_RAMP = "+*#%@";
const LIGHT_X = -0.32;
const LIGHT_Y = 0.56;
const LIGHT_Z = 0.76;

export interface RenderParams {
  ctx: CanvasRenderingContext2D;
  runtime: BrainRuntime;
  buf: GridBuffers;
  cw: number;
  ch: number;
  dpr: number;
  yaw: number;
  pitch: number;
  currentZ: Float32Array;
  peakIdx: number;
  pillW: number;
  pillH: number;
  hoverCol: number;
  hoverRow: number;
  highlightHover: boolean;
}

export interface RenderResult {
  cellW: number;
  cellH: number;
  hoverRoi: number;
}

export function renderBrainCanvas(p: RenderParams): RenderResult {
  const { ctx, runtime, buf, cw, ch, dpr, yaw, pitch, currentZ, peakIdx } = p;
  const cellW = cw < 440 ? 4.5 : 4.9;
  const cellH = cw < 440 ? 6.5 : 7.1;
  const gCols = Math.max(54, Math.floor(cw / cellW));
  const gRows = Math.max(34, Math.floor(ch / cellH));

  if (buf.cols !== gCols || buf.rows !== gRows) {
    const n = gCols * gRows;
    buf.cols = gCols;
    buf.rows = gRows;
    buf.zBuf = new Float32Array(n);
    buf.foldBuf = new Float32Array(n);
    buf.shadeBuf = new Float32Array(n);
    buf.rimBuf = new Float32Array(n);
    buf.actBuf = new Float32Array(n);
    buf.roiBuf = new Int16Array(n);
    buf.hitBuf = new Uint8Array(n);
    buf.smoothFold = new Float32Array(n);
    buf.smoothShade = new Float32Array(n);
  }

  const {
    zBuf,
    foldBuf,
    shadeBuf,
    rimBuf,
    actBuf,
    roiBuf,
    hitBuf,
    smoothFold,
    smoothShade,
  } = buf;

  zBuf.fill(-999);
  hitBuf.fill(0);
  roiBuf.fill(-99);

  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);

  const scale = Math.min(cw * 0.48, ch * 0.54);
  const cx = cw * 0.49;
  const cyScr = ch * 0.525;

  let curMax = 0.6;
  for (let r = 0; r < 100; r++) if (currentZ[r] > curMax) curMax = currentZ[r];

  const { vx, vy, vz, nx, ny, nz, fold, vRoi, nVerts } = runtime;
  for (let i = 0; i < nVerts; i++) {
    const [sx, sy3, depth] = projectPoint(vx[i], vy[i], vz[i], cy, sy, cp, sp);
    const [rnx, rny, rnz] = projectPoint(nx[i], ny[i], nz[i], cy, sy, cp, sp);

    const persp = 1 / (1 - depth * 0.17);
    const px = cx + sx * scale * persp;
    const py = cyScr - sy3 * scale * persp;

    const col = Math.round(px / cellW);
    const row = Math.round(py / cellH);
    if (col < 0 || col >= gCols || row < 0 || row >= gRows) continue;

    const idx = row * gCols + col;
    if (depth > zBuf[idx]) {
      zBuf[idx] = depth;
      hitBuf[idx] = 1;
      const roi = vRoi[i];
      roiBuf[idx] = roi;

      const ndotl = Math.max(0, rnx * LIGHT_X + rny * LIGHT_Y + rnz * LIGHT_Z);
      shadeBuf[idx] = 1 - ndotl;
      rimBuf[idx] = Math.pow(1 - Math.max(0, Math.min(1, rnz)), 2.2);
      foldBuf[idx] = fold[i];

      let act = 0;
      if (roi >= 0) {
        const zv = currentZ[roi];
        if (zv > 0.35) {
          act = Math.max(0, Math.min(1, (zv - 0.35) / (curMax * 0.86)));
        }
      }
      actBuf[idx] = act;
    }
  }

  for (let r = 1; r < gRows - 1; r++) {
    for (let c = 1; c < gCols - 1; c++) {
      const idx = r * gCols + c;
      if (hitBuf[idx]) continue;
      const n1 = hitBuf[idx - 1];
      const n2 = hitBuf[idx + 1];
      const n3 = hitBuf[idx - gCols];
      const n4 = hitBuf[idx + gCols];
      if (n1 + n2 + n3 + n4 >= 3) {
        const cnt = n1 + n2 + n3 + n4;
        hitBuf[idx] = 2;
        zBuf[idx] =
          (n1 * zBuf[idx - 1] +
            n2 * zBuf[idx + 1] +
            n3 * zBuf[idx - gCols] +
            n4 * zBuf[idx + gCols]) /
          cnt;
        foldBuf[idx] =
          (n1 * foldBuf[idx - 1] +
            n2 * foldBuf[idx + 1] +
            n3 * foldBuf[idx - gCols] +
            n4 * foldBuf[idx + gCols]) /
          cnt;
        shadeBuf[idx] =
          (n1 * shadeBuf[idx - 1] +
            n2 * shadeBuf[idx + 1] +
            n3 * shadeBuf[idx - gCols] +
            n4 * shadeBuf[idx + gCols]) /
          cnt;
        rimBuf[idx] =
          (n1 * rimBuf[idx - 1] +
            n2 * rimBuf[idx + 1] +
            n3 * rimBuf[idx - gCols] +
            n4 * rimBuf[idx + gCols]) /
          cnt;
        actBuf[idx] =
          (n1 * actBuf[idx - 1] +
            n2 * actBuf[idx + 1] +
            n3 * actBuf[idx - gCols] +
            n4 * actBuf[idx + gCols]) /
          cnt;
        roiBuf[idx] = n1 ? roiBuf[idx - 1] : roiBuf[idx + 1];
      }
    }
  }

  smoothFold.set(foldBuf);
  smoothShade.set(shadeBuf);
  for (let r = 1; r < gRows - 1; r++) {
    for (let c = 1; c < gCols - 1; c++) {
      const idx = r * gCols + c;
      if (!hitBuf[idx]) continue;
      const z0 = zBuf[idx];
      const isCtx = roiBuf[idx] >= -1;
      let af = foldBuf[idx] * 2.0;
      let as = shadeBuf[idx] * 2.0;
      let ws = 2.0;
      const nbs = [idx - 1, idx + 1, idx - gCols, idx + gCols];
      for (let k = 0; k < 4; k++) {
        const ni = nbs[k];
        if (
          hitBuf[ni] &&
          Math.abs(zBuf[ni] - z0) < 0.08 &&
          roiBuf[ni] >= -1 === isCtx
        ) {
          af += foldBuf[ni] * 0.75;
          as += shadeBuf[ni] * 0.75;
          ws += 0.75;
        }
      }
      smoothFold[idx] = af / ws;
      smoothShade[idx] = as / ws;
    }
  }

  let hoverRoi = -99;
  if (
    p.hoverCol >= 0 &&
    p.hoverCol < gCols &&
    p.hoverRow >= 0 &&
    p.hoverRow < gRows
  ) {
    const hi = p.hoverRow * gCols + p.hoverCol;
    if (hitBuf[hi]) hoverRoi = roiBuf[hi];
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  ctx.font = `600 ${cw < 440 ? 7.2 : 7.8}px ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let r = 1; r < gRows - 1; r++) {
    const py = (r + 0.5) * cellH;
    for (let c = 1; c < gCols - 1; c++) {
      const idx = r * gCols + c;
      if (!hitBuf[idx]) continue;

      const bgL = !hitBuf[idx - 1] ? 1 : 0;
      const bgR = !hitBuf[idx + 1] ? 1 : 0;
      const bgU = !hitBuf[idx - gCols] ? 1 : 0;
      const bgD = !hitBuf[idx + gCols] ? 1 : 0;
      const bgCnt = bgL + bgR + bgU + bgD;
      if (bgCnt === 4) continue;

      const px = (c + 0.5) * cellW;
      const roi = roiBuf[idx];
      const f = smoothFold[idx];
      const sh = smoothShade[idx];
      const rim = rimBuf[idx];
      const act = actBuf[idx];
      const isHovered = p.highlightHover && hoverRoi >= 0 && roi === hoverRoi;
      const isEdge = bgCnt > 0;
      const depthStep =
        (hitBuf[idx - 1] && zBuf[idx] - zBuf[idx - 1] > 0.16) ||
        (hitBuf[idx + 1] && zBuf[idx] - zBuf[idx + 1] > 0.16) ||
        (hitBuf[idx - gCols] && zBuf[idx] - zBuf[idx - gCols] > 0.16) ||
        (hitBuf[idx + gCols] && zBuf[idx] - zBuf[idx + gCols] > 0.16);

      const foldDark = 1 / (1 + Math.exp(-4.8 * (f - 0.14)));
      const dark = Math.max(
        0.04,
        Math.min(1, 0.56 * foldDark + 0.28 * sh + 0.22 * rim),
      );

      if (roi >= 0 && act > 0.34) {
        const intensity = (act - 0.34) / 0.66;
        ctx.fillStyle = isHovered
          ? "rgba(255, 255, 255, 0.94)"
          : `rgba(255, 232, 105, ${(0.3 + 0.68 * intensity).toFixed(2)})`;
        ctx.fillRect(px - cellW * 0.5, py - cellH * 0.48, cellW, cellH * 0.96);

        let glyph: string;
        if (f > 0.38) {
          const gx = smoothFold[idx + 1] - smoothFold[idx - 1];
          const gy = smoothFold[idx + gCols] - smoothFold[idx - gCols];
          glyph = f > 0.6 ? "#" : tangentGlyph(gx, gy, true);
        } else {
          const gi = Math.min(
            HOT_RAMP.length - 1,
            Math.floor((0.48 * intensity + 0.52 * dark) * HOT_RAMP.length),
          );
          glyph = HOT_RAMP[gi];
        }
        ctx.fillStyle = "#0A1A33";
        ctx.fillText(glyph, px, py);
      } else {
        if (isHovered) {
          ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
          ctx.fillRect(
            px - cellW * 0.5,
            py - cellH * 0.48,
            cellW,
            cellH * 0.96,
          );
        }

        if (roi === -2) {
          const foliaDark = Math.max(
            0.08,
            Math.min(1, 0.64 * foldDark + 0.26 * sh + 0.22 * rim),
          );
          const gi = Math.min(
            FOLIA_RAMP.length - 1,
            Math.max(1, Math.floor(foliaDark * FOLIA_RAMP.length)),
          );
          ctx.fillStyle = `rgba(10, 26, 51, ${(0.44 + 0.52 * foliaDark).toFixed(2)})`;
          ctx.fillText(
            isEdge ? tangentGlyph(bgR - bgL, bgD - bgU, false) : FOLIA_RAMP[gi],
            px,
            py,
          );
        } else if (roi === -3) {
          const stemDark = Math.max(
            0.08,
            Math.min(1, 0.45 * foldDark + 0.35 * sh + 0.25 * rim),
          );
          const gi = Math.min(
            STEM_RAMP.length - 1,
            Math.max(1, Math.floor(stemDark * STEM_RAMP.length)),
          );
          ctx.fillStyle = `rgba(10, 26, 51, ${(0.38 + 0.46 * stemDark).toFixed(2)})`;
          ctx.fillText(isEdge ? "|" : STEM_RAMP[gi], px, py);
        } else if (isEdge) {
          ctx.fillStyle = "rgba(10, 26, 51, 0.94)";
          ctx.fillText(tangentGlyph(bgR - bgL, bgD - bgU, true), px, py);
        } else if (depthStep || f > 0.42) {
          const gx = smoothFold[idx + 1] - smoothFold[idx - 1];
          const gy = smoothFold[idx + gCols] - smoothFold[idx - gCols];
          const glyph =
            f > 0.64 || depthStep
              ? "#"
              : f > 0.53
                ? "%"
                : tangentGlyph(gx, gy, true);
          ctx.fillStyle = `rgba(10, 26, 51, ${(0.78 + 0.22 * foldDark).toFixed(2)})`;
          ctx.fillText(glyph, px, py);
        } else {
          const gi = Math.min(
            GYRI_RAMP.length - 1,
            Math.max(1, Math.floor(dark * GYRI_RAMP.length)),
          );
          ctx.fillStyle = `rgba(10, 26, 51, ${(0.24 + 0.54 * dark).toFixed(2)})`;
          ctx.fillText(GYRI_RAMP[gi], px, py);
        }
      }
    }
  }

  // Editorial bg-marker callout in top-right margin connected via elbow leader to peak parcel.
  const pc = runtime.parcels[peakIdx].c;
  const [psx, psy3, pdepth] = projectPoint(pc[0], pc[1], pc[2], cy, sy, cp, sp);
  const pPersp = 1 / (1 - pdepth * 0.17);
  const anchorX = Math.max(18, Math.min(cw - 18, cx + psx * scale * pPersp));
  const anchorY = Math.max(
    36,
    Math.min(ch - 18, cyScr - psy3 * scale * pPersp),
  );

  const pillLeft = Math.max(8, cw - p.pillW - 4);
  const pillTop = 4;
  const pillTargetY = pillTop + p.pillH * 0.5;

  ctx.save();
  ctx.strokeStyle = "#0A1A33";
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = pdepth >= -0.05 ? 0.9 : 0.4;
  if (pdepth < -0.05) ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(anchorX, anchorY);
  if (anchorX < pillLeft - 10) {
    ctx.lineTo(anchorX, pillTargetY);
    ctx.lineTo(pillLeft, pillTargetY);
  } else {
    ctx.lineTo(anchorX, pillTop + p.pillH);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#FFE869";
  ctx.strokeStyle = "#0A1A33";
  ctx.lineWidth = 2;
  ctx.fillRect(anchorX - 4.5, anchorY - 4.5, 9, 9);
  ctx.strokeRect(anchorX - 4.5, anchorY - 4.5, 9, 9);
  ctx.restore();

  return { cellW, cellH, hoverRoi };
}
