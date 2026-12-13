import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const rounded = new RoundedBoxGeometry(1, 1, 1, 1, 0.23);
const sphere = new THREE.SphereGeometry(0.5, 12, 8);
const cylinder = new THREE.CylinderGeometry(1, 1, 1, 8);
const cloth = new THREE.MeshLambertMaterial({ vertexColors: true });
const axisY = new THREE.Vector3(0, 1, 0);
type Point = THREE.Vector3Tuple;

// A wheel or a shoe can be narrower than a single sun-shadow texel.
const contact = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
const tint = new THREE.BufferAttribute(new Float32Array(contact.getAttribute("position").count * 4), 4);
tint.setXYZW(0, 0.01, 0.02, 0.04, 0.44);
contact.setAttribute("color", tint);
const occlusion = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });

export function groundShadow(parent: THREE.Group, width: number, depth: number): THREE.Mesh {
  const shadow = new THREE.Mesh(contact, occlusion);
  shadow.scale.set(width, 1, depth);
  shadow.position.y = 0.024;
  parent.add(shadow);
  return shadow;
}

/** Bake the fixed pieces on each moving joint into a single vertex-coloured mesh. */
export class Joint extends THREE.Group {
  private pieces: THREE.BufferGeometry[] = [];

  constructor(parent: THREE.Object3D, x = 0, y = 0, z = 0) {
    super();
    this.position.set(x, y, z);
    parent.add(this);
  }

  shape(base: THREE.BufferGeometry, tint: number, pos: Point, scale: Point, rotation?: THREE.Quaternion): void {
    const part = base.index ? base.toNonIndexed() : base.clone();
    part.scale(...scale);
    if (rotation) part.applyQuaternion(rotation);
    part.translate(...pos);
    const color = new THREE.Color(tint), count = part.getAttribute("position").count;
    const colors = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    for (let i = 0; i < count; i++) colors.setXYZ(i, color.r, color.g, color.b);
    part.setAttribute("color", colors);
    part.deleteAttribute("uv");
    this.pieces.push(part);
  }

  box(color: number, pos: Point, size: Point, angleX = 0, angleZ = 0): void {
    this.shape(rounded, color, pos, size, new THREE.Quaternion().setFromEuler(new THREE.Euler(angleX, 0, angleZ)));
  }

  oval(color: number, pos: Point, size: Point): void {
    this.shape(sphere, color, pos, size);
  }

  rod(color: number, a: Point, b: Point, radius: number): void {
    const from = new THREE.Vector3(...a);
    const axis = new THREE.Vector3(...b).sub(from);
    const centre = from.addScaledVector(axis, 0.5);
    const size: Point = [radius, axis.length(), radius];
    this.shape(cylinder, color, centre.toArray(), size, new THREE.Quaternion().setFromUnitVectors(axisY, axis.normalize()));
  }

  finish(): void {
    if (this.pieces.length) {
      const mesh = new THREE.Mesh(mergeGeometries(this.pieces), cloth);
      mesh.castShadow = true;
      this.add(mesh);
      this.pieces = [];
    }
    for (const child of this.children) if (child instanceof Joint) child.finish();
  }
}
