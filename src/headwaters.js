// Genesis 2:10–14 (BSB): "Now a river flowed out of Eden to water the garden, and from there it branched into four headwaters."
// Shared shapes for the four southern headwaters (Pishon, Gihon, Tigris, Euphrates), used by the 3D river fork,
// the carved delta basin + valley passes in terrain.js, and the Level 1 Map.
import { getRiverCenterX } from './terrain.js';

// The split sits at the southern end of the walkable River of Eden canyon (the pilgrim can now walk out to radius 132),
// so standing at the end of the canyon you look straight into the open delta where the river divides.
export const FORK_START_Z = 84;     // branches leave the River of Eden here
export const MAIN_RIVER_END_Z = 90; // the single River of Eden is drawn up to here, then splits
export const DELTA_CENTER_Z = 89;   // centre of the open delta basin

function bez(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
}

let cache = null;

// Returns [{ name, pts: [[x, z, halfWidth], ...] }] ordered west -> east
export function getHeadwaterBranches() {
  if (cache) return cache;
  const z0 = FORK_START_Z;
  const p0 = [getRiverCenterX(z0), z0];
  const slope = (getRiverCenterX(z0 + 0.5) - getRiverCenterX(z0 - 0.5));
  const dl = Math.hypot(slope, 1);
  const p1 = [p0[0] + (slope / dl) * 9, p0[1] + (1 / dl) * 9];
  // Fan gently southward so all four channels stay in view from the end of the canyon
  // v28: all four headwaters run on far south toward the terrain edge (~z = 170), well past the
  // gentle southern stop at z = 112, so from the split they stretch away between the mountains.
  const specs = [
    { name: 'Pishon', end: [-50, 168], ctrl: [-26, 99] },
    { name: 'Gihon', end: [-19, 171], ctrl: [-10, 101] },
    { name: 'Tigris', end: [11, 171], ctrl: [5, 101] },
    { name: 'Euphrates', end: [40, 168], ctrl: [19, 99] },
  ];
  const N = 110;
  cache = specs.map((s) => {
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const [x, z] = bez(p0, p1, s.ctrl, s.end, t);
      const hw = 4.0 - 0.6 * Math.min(1, t * 1.8);
      pts.push([x, z, hw]);
    }
    return { name: s.name, pts };
  });
  return cache;
}

// Distance from (x, z) to a branch polyline, plus the branch half-width there
export function branchDistance(branch, x, z) {
  let best = Infinity, hw = 3;
  const pts = branch.pts;
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i][0], az = pts[i][1], bx = pts[i + 1][0], bz = pts[i + 1][1];
    const dx = bx - ax, dz = bz - az;
    const L2 = dx * dx + dz * dz || 1e-6;
    let t = ((x - ax) * dx + (z - az) * dz) / L2;
    t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(x - (ax + dx * t), z - (az + dz * t));
    if (d < best) { best = d; hw = pts[i][2] + (pts[i + 1][2] - pts[i][2]) * t; }
  }
  return { dist: best, hw };
}

// Point and tangent direction at fraction t along a branch
export function branchPointAt(branch, t) {
  const pts = branch.pts;
  const f = Math.max(0, Math.min(1, t)) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(f));
  const u = f - i;
  const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u;
  const z = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u;
  const tx = pts[i + 1][0] - pts[i][0], tz = pts[i + 1][1] - pts[i][1];
  return { x, z, tx, tz, hw: pts[i][2] };
}

// How strongly (x, z) lies inside the southern delta: 0 = untouched land, 1 = carved riverbed.
//  - an open, flat delta basin around the split junction
//  - four shallow riverbeds following the headwater curves, with the mountain ridges left standing between them
export function getDeltaCarve(x, z) {
  if (z < FORK_START_Z - 14) return 0;
  const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  // fade the whole delta in south of the canyon so nothing upstream changes
  const fadeIn = smooth((z - (FORK_START_Z - 12)) / 10);

  // Open basin at the junction: wide, reaching well south so the split into four channels is seen from the canyon end
  const jx = getRiverCenterX(DELTA_CENTER_Z);
  const dzs = z - DELTA_CENTER_Z;
  const rz = dzs < 0 ? 12 : 9; // v28: shorter basin so the four channels separate clearly just south of the split
  const ex = (x - jx) / 17, ez = dzs / rz;
  const e = Math.hypot(ex, ez);
  let basin = 1 - smooth((e - 0.66) / 0.34);

  let chan = 0;
  for (const br of getHeadwaterBranches()) {
    const bd = branchDistance(br, x, z);
    const bank = bd.hw + 2.8;
    if (bd.dist < bank) chan = Math.max(chan, 1 - smooth((bd.dist - bd.hw * 0.8) / (bank - bd.hw * 0.8)));
  }
  return Math.max(basin, chan) * fadeIn;
}
