import * as THREE from "three";
import { groundShadow, Joint } from "./joint";

const TIRE = 0x19212c, RIM = 0xc0c6ca, PAINT = 0x229f9b, GOLD = 0xffbd37;
const tire = new THREE.TorusGeometry(0.314, 0.031, 6, 28).rotateY(Math.PI / 2);
const rim = new THREE.TorusGeometry(0.287, 0.013, 5, 28).rotateY(Math.PI / 2);
const sprocket = new THREE.TorusGeometry(0.082, 0.014, 5, 18).rotateY(Math.PI / 2);
const axle = 0.345;
const crankY = 0.315;

/** The saddle, handlebar and moving pedals are the anchors used by the rider's joints. */
export class Bicycle {
  readonly frame: Joint;
  readonly wheels: Joint[] = [];
  readonly pedals: Joint[] = [];
  private crank: Joint;
  private turn = 0;

  constructor(parent: THREE.Group) {
    const f = this.frame = new Joint(parent);
    f.visible = false;
    for (const z of [-0.54, 0.54]) {
      groundShadow(f, 0.165, 0.285).position.z = z;
      const wheel = new Joint(f, 0, axle, z);
      wheel.shape(tire, TIRE, [0, 0, 0], [1, 1, 1]);
      wheel.shape(rim, RIM, [0, 0, 0], [1, 1, 1]);
      for (let i = 0; i < 8; i++) {
        const y = Math.cos(i * Math.PI / 8) * 0.29;
        const d = Math.sin(i * Math.PI / 8) * 0.29;
        wheel.rod(RIM, [0, -y, -d], [0, y, d], 0.004);
      }
      wheel.rod(TIRE, [-0.08, 0, 0], [0.08, 0, 0], 0.035);
      wheel.box(GOLD, [0, 0.21, 0], [0.02, 0.038, 0.081]);
      this.wheels.push(wheel);
    }

    const seat: THREE.Vector3Tuple = [0, 0.755, 0.145];
    const head: THREE.Vector3Tuple = [0, 0.815, -0.425];
    const base: THREE.Vector3Tuple = [0, crankY, -0.025];
    f.rod(PAINT, seat, base, 0.031);
    f.rod(PAINT, base, [0, 0.70, -0.45], 0.036);
    f.rod(PAINT, head, seat, 0.03);
    f.rod(PAINT, head, [0, 0.68, -0.455], 0.04);
    f.rod(TIRE, seat, [0, 0.87, 0.18], 0.02);
    f.box(TIRE, [0, 0.86, 0.17], [0.18, 0.067, 0.27]);
    f.rod(TIRE, head, [0, 1.065, -0.41], 0.022);
    f.rod(TIRE, [-0.335, 1.065, -0.41], [0.335, 1.065, -0.41], 0.018);
    f.box(0xfff8cf, [0, 0.955, -0.455], [0.09, 0.062, 0.06]);
    f.box(0xff5841, [0, 0.78, 0.213], [0.075, 0.04, 0.05]);

    this.crank = new Joint(f, ...base);
    this.crank.shape(sprocket, TIRE, [0.09, 0, 0], [1, 1, 1]);
    for (const side of [-1, 1]) {
      const hub: THREE.Vector3Tuple = [side * 0.064, axle, 0.54];
      f.rod(PAINT, hub, seat, 0.016);
      f.rod(PAINT, hub, base, 0.02);
      f.rod(PAINT, [side * 0.064, axle, -0.54], [side * 0.044, 0.7, -0.45], 0.023);
      f.rod(GOLD, [side * 0.225, 1.065, -0.41], [side * 0.34, 1.065, -0.41], 0.026);
      this.crank.rod(RIM, [side * 0.102, 0, 0], [side * 0.102, side * 0.157, 0], 0.015);
      const pedal = new Joint(f, side * 0.14, crankY, base[2]);
      pedal.box(TIRE, [0, -0.016, 0], [0.115, 0.032, 0.105]);
      this.pedals.push(pedal);
    }
    f.finish();
    this.roll(0);
  }

  roll(metres: number): void {
    this.turn -= metres / axle;
    for (const wheel of this.wheels) wheel.rotation.x = this.turn;
    const angle = this.crank.rotation.x = this.turn / 2.65;
    this.pedals.forEach((pedal, i) => {
      const offset = i ? 0.157 : -0.157;
      pedal.position.y = crankY + Math.cos(angle) * offset;
      pedal.position.z = this.crank.position.z + Math.sin(angle) * offset;
    });
  }
}
