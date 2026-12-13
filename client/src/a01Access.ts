import type { Path, Vec2, WorldData } from "@wc/shared";

// Lester garage apron and downhill roll-up door. Google satellite and M3cpOE1GPyIu1zIiAVhXFQ,
// May 2025. The OSM centreline continues through the door to the elevated rear parking deck.
export const LESTER_RAMP: [Vec2, Vec2] = [[878.37, 66.53], [864.31, 55.25]];

// Google satellite, A01. The three western drives end at the sidewalk in the source data.
// Continue each across the verge to the Lester centreline, including the shared fork at 201.
const LESTER_DRIVES: [Vec2, Vec2][] = [
  [LESTER_RAMP[0], [885.23, 72.03]],
  [[833.75, 122.25], [841.8, 128.72]],
  [[790.45, 175.82], [798.09, 181.98]],
];

// Use the same paths for terrain grading, rendering, furniture clearance and both maps.
export function withA01Access(world: WorldData): WorldData {
  const same = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.12;
  const paths: Path[] = [];
  const connected = new Set<Vec2>();
  for (const path of world.paths) {
    const [a, b] = path.points;
    if (path.kind !== "service" || !b) {
      paths.push(path);
      continue;
    }
    // The short spur south of Woolwich is lawn in satellite imagery and rPVhwSO0b0qtuyhQD3TYvg (May 2025).
    if (same(a, [731.77, -48.93]) && same(path.points[path.points.length - 1], [765.13, -32.83])) continue;
    const drive = LESTER_DRIVES.find(([end]) => same(end, a));
    if (!drive) {
      paths.push(path);
      continue;
    }
    const [end, road] = drive;
    const points = same(b, [857.92, 50.12]) ? LESTER_RAMP : path.points;
    paths.push(connected.has(end) ? path : { ...path, points: [road, ...points] });
    connected.add(end);
  }
  return { ...world, paths };
}
