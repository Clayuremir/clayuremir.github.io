import * as THREE from "three";

/**
 * Half cross-section of a disc with rounded top and bottom edges, for
 * LatheGeometry. Runs bottom-centre → rim → top-centre so faces point outwards.
 */
export function roundedDiscProfile(radius: number, height: number, edge: number, segments = 8) {
  const e = Math.min(edge, height / 2, radius);
  const points: THREE.Vector2[] = [new THREE.Vector2(0, 0)];
  // bottom rim
  for (let i = 0; i <= segments; i++) {
    const a = -Math.PI / 2 + (i / segments) * (Math.PI / 2);
    points.push(new THREE.Vector2(radius - e + Math.cos(a) * e, e + Math.sin(a) * e));
  }
  // top rim
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * (Math.PI / 2);
    points.push(new THREE.Vector2(radius - e + Math.cos(a) * e, height - e + Math.sin(a) * e));
  }
  points.push(new THREE.Vector2(0, height));
  return points;
}

/**
 * Profile from a list of [radius, height] pairs, smoothed with a Catmull-Rom
 * spline — handy for vases, bowls and lamp bases.
 */
export function smoothProfile(pairs: [number, number][], divisions = 48) {
  const curve = new THREE.SplineCurve(pairs.map(([r, h]) => new THREE.Vector2(r, h)));
  return curve.getPoints(divisions);
}
