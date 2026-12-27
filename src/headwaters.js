// Genesis 2:10–14 (BSB): "Now a river flowed out of Eden to water the garden, and from there it branched into four headwaters."
// Shared shapes for the four southern headwaters (Pishon, Gihon, Tigris, Euphrates), used by the 3D river fork and the Level 1 Map.
import { getRiverCenterX } from './terrain.js';

export const FORK_START_Z = 73;   // branches leave the River of Eden here
export const MAIN_RIVER_END_Z = 80; // the single River of Eden is drawn up to here, then splits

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
  const p1 = [p0[0] + (slope / dl) * 11, p0[1] + (1 / dl) * 11];
  const specs = [
    { name: 'Pishon', end: [-66, 117], ctrl: [-52, 99] },
    { name: 'Gihon', end: [-30, 119], ctrl: [-24, 102] },
    { name: 'Tigris', end: [17, 119], ctrl: [12, 102] },
    { name: 'Euphrates', end: [62, 117], ctrl: [50, 99] },
  ];
  const N = 64;
  cache = specs.map((s) => {
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const [x, z] = bez(p0, p1, s.ctrl, s.end, t);
      const hw = 4.6 - 1.5 * Math.min(1, t * 1.6);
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
