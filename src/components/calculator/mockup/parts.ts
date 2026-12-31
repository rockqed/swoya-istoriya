import * as THREE from "three";
import { clampNum, gridGeometry } from "./textures";

/* ========================================================================== */
/*  Параметрические поверхности изделий (единицы — сантиметры)                */
/* ========================================================================== */

export interface TorsoSpec {
  hemY: number;
  shoulderY: number;
  halfW: (s: number) => number;
  halfD: (s: number) => number;
  /** Насколько опущена горловина спереди и сзади, см */
  frontDrop: number;
  backDrop: number;
  neckSigma: number;
  /** Показатель суперэллипса поперечного сечения: 2 — овал, больше — «подушка» */
  n: number;
}

interface ArcTable {
  thetas: number[];
  arcs: number[];
}

const arcTables = new Map<string, ArcTable>();

function arcTable(a: number, b: number, n: number): ArcTable {
  const key = `${Math.round(a * 20)}_${Math.round(b * 20)}_${n}`;
  const cached = arcTables.get(key);
  if (cached) return cached;
  const p = 2 / n;
  const thetas: number[] = [0];
  const arcs: number[] = [0];
  let x0 = 0;
  let z0 = b;
  const steps = 56;
  const thetaMax = 1.5;
  for (let i = 1; i <= steps; i++) {
    const th = (i / steps) * thetaMax;
    const x = a * Math.pow(Math.sin(th), p);
    const z = b * Math.pow(Math.cos(th), p);
    thetas.push(th);
    arcs.push(arcs[i - 1] + Math.hypot(x - x0, z - z0));
    x0 = x;
    z0 = z;
  }
  const table = { thetas, arcs };
  arcTables.set(key, table);
  return table;
}

/** Угол θ (в радианах от центра переда/спины) для дуги заданной длины (см). */
function thetaForArc(arc: number, a: number, b: number, n: number): number {
  const t = arcTable(a, b, n);
  const maxArc = t.arcs[t.arcs.length - 1];
  const abs = Math.min(Math.abs(arc), maxArc * 0.985);
  let i = 1;
  while (i < t.arcs.length - 1 && t.arcs[i] < abs) i++;
  const a0 = t.arcs[i - 1];
  const a1 = t.arcs[i];
  const f = a1 > a0 ? (abs - a0) / (a1 - a0) : 0;
  const theta = t.thetas[i - 1] + (t.thetas[i] - t.thetas[i - 1]) * f;
  return arc < 0 ? -theta : theta;
}

/** Корпус изделия: суперэллипс в сечении, вырез горловины сверху. */
export class Torso {
  constructor(public readonly spec: TorsoSpec) {}

  at(s: number): { a: number; b: number } {
    const c = clampNum(s, 0, 1);
    return { a: this.spec.halfW(c), b: this.spec.halfD(c) };
  }

  /** Высота верхнего края в точке t (t = 0 — центр переда, t = ±π — центр спины). */
  topY(t: number): number {
    const wrapped = Math.atan2(Math.sin(t), Math.cos(t));
    const front = Math.exp(-Math.pow(wrapped / this.spec.neckSigma, 2));
    const backAngle = Math.PI - Math.abs(wrapped);
    const back = Math.exp(-Math.pow(backAngle / (this.spec.neckSigma * 0.85), 2));
    return this.spec.shoulderY - this.spec.frontDrop * front - this.spec.backDrop * back;
  }

  private coords(t: number, y: number): { x: number; z: number; a: number; b: number } {
    const top = this.topY(t);
    const s = clampNum((y - this.spec.hemY) / Math.max(top - this.spec.hemY, 1), 0, 1);
    const { a, b } = this.at(s);
    const p = 2 / this.spec.n;
    const st = Math.sin(t);
    const ct = Math.cos(t);
    const x = a * Math.sign(st) * Math.pow(Math.abs(st), p);
    const z = b * Math.sign(ct) * Math.pow(Math.abs(ct), p);
    return { x, z, a, b };
  }

  normalAt(t: number, y: number): THREE.Vector3 {
    const { x, z, a, b } = this.coords(t, y);
    const n = this.spec.n;
    const gx = (Math.sign(x) * Math.pow(Math.abs(x) / a, n - 1)) / a;
    const gz = (Math.sign(z) * Math.pow(Math.abs(z) / b, n - 1)) / b;
    const len = Math.hypot(gx, gz) || 1;
    return new THREE.Vector3(gx / len, 0, gz / len);
  }

  point(t: number, y: number, offset = 0): THREE.Vector3 {
    const { x, z } = this.coords(t, y);
    const v = new THREE.Vector3(x, y, z);
    if (offset) v.addScaledVector(this.normalAt(t, y), offset);
    return v;
  }

  /**
   * Точка на переде (side = 1) или спине (side = -1) со смещением по дуге от центра
   * (см, положительное — вправо от зрителя, то есть левая сторона изделия).
   */
  arcPoint(side: 1 | -1, arc: number, y: number, offset = 0): THREE.Vector3 {
    const sRef = clampNum((y - this.spec.hemY) / (this.spec.shoulderY - this.spec.hemY), 0, 1);
    const { a, b } = this.at(sRef);
    const theta = thetaForArc(arc, a, b, this.spec.n);
    const t = side > 0 ? theta : Math.PI - theta;
    return this.point(t, y, offset);
  }

  /** Передняя точка по координате x (см от центра) на высоте y. */
  frontPointAtX(x: number, y: number, offset = 0): THREE.Vector3 {
    const sRef = clampNum((y - this.spec.hemY) / (this.spec.shoulderY - this.spec.hemY), 0, 1);
    const { a } = this.at(sRef);
    const ratio = clampNum(x / a, -0.985, 0.985);
    const s = Math.sign(ratio) * Math.pow(Math.abs(ratio), this.spec.n / 2);
    const t = Math.asin(clampNum(s, -1, 1));
    return this.point(t, y, offset);
  }

  geometry(segT = 60, segY = 26): THREE.BufferGeometry {
    const { hemY } = this.spec;
    return gridGeometry(segY + 1, segT + 1, (r, c) => {
      const s = r / segY;
      const t = -Math.PI + (2 * Math.PI * c) / segT;
      const top = this.topY(t);
      const y = hemY + s * (top - hemY);
      const { a, b } = this.at(s);
      const p = 2 / this.spec.n;
      const st = Math.sin(t);
      const ct = Math.cos(t);
      const x = a * Math.sign(st) * Math.pow(Math.abs(st), p);
      const z = b * Math.sign(ct) * Math.pow(Math.abs(ct), p);
      return [x, y, z, t * (a + b) * 0.5, y];
    });
  }

  /** Ворот-резинка по верхнему краю изделия. */
  collarGeometry(radius = 1.2, lift = 0.1, segT = 72): THREE.TubeGeometry {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < segT; i++) {
      const t = -Math.PI + (2 * Math.PI * i) / segT;
      const p = this.point(t, this.topY(t) + lift, 0);
      p.x *= 1.035;
      p.z *= 1.035;
      pts.push(p);
    }
    const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal");
    return new THREE.TubeGeometry(curve, 96, radius, 8, true);
  }

  /** Пояс-резинка (например, на худи): замкнутая лента по низу. */
  bandGeometry(y0: number, y1: number, radiusOffset: number, segT = 60): THREE.BufferGeometry {
    const ys = [y0, (y0 + y1) / 2, y1];
    const offs = [radiusOffset * 0.75, radiusOffset, radiusOffset * 0.75];
    return gridGeometry(ys.length, segT + 1, (r, c) => {
      const t = -Math.PI + (2 * Math.PI * c) / segT;
      const p = this.point(t, ys[r], offs[r]);
      return [p.x, p.y, p.z, t * 24, ys[r]];
    });
  }

  /** Произвольная лента (лацкан, хвост пояса), идущая по переду в координатах (дуга, высота). */
  stripGeometry(
    pathFn: (p: number) => { arc: number; y: number },
    halfWidth: number,
    offset: number,
    segP = 14,
    segW = 3,
  ): THREE.BufferGeometry {
    return gridGeometry(segP + 1, segW + 1, (r, c) => {
      const p = r / segP;
      const l = (c / segW - 0.5) * 2; // -1..1
      const ctr = pathFn(p);
      const pos = this.arcPoint(1, ctr.arc + l * halfWidth, ctr.y, offset);
      return [pos.x, pos.y, pos.z, l * halfWidth, p * 30];
    });
  }
}

/* ------------------------------ рукав ------------------------------------- */

export interface SleeveSpec {
  side: 1 | -1;
  x: number;
  y: number;
  z?: number;
  /** Угол наклона вниз от горизонтали, рад */
  angle: number;
  /** Длина рукава, см */
  length: number;
  r0: number;
  r1: number;
  flat?: number;
  /** Длина манжеты, см (0 — без манжеты) */
  cuffLen?: number;
}

export class Sleeve {
  readonly start: THREE.Vector3;
  readonly D: THREE.Vector3;
  readonly e1: THREE.Vector3;
  readonly e2 = new THREE.Vector3(0, 0, 1);
  readonly flat: number;

  constructor(public readonly spec: SleeveSpec) {
    this.flat = spec.flat ?? 0.84;
    const s = spec.side;
    this.start = new THREE.Vector3(spec.x * s, spec.y, spec.z ?? 0);
    this.D = new THREE.Vector3(s * Math.cos(spec.angle), -Math.sin(spec.angle), 0);
    this.e1 = new THREE.Vector3(s * Math.sin(spec.angle), Math.cos(spec.angle), 0);
  }

  rAt(f: number): number {
    return this.spec.r0 + (this.spec.r1 - this.spec.r0) * clampNum(f, 0, 1);
  }

  center(f: number): THREE.Vector3 {
    return this.start.clone().addScaledVector(this.D, f * this.spec.length);
  }

  surface(f: number, phi: number, offset = 0): THREE.Vector3 {
    const r = this.rAt(f) + offset;
    return this.center(f)
      .addScaledVector(this.e1, r * Math.sin(phi))
      .addScaledVector(this.e2, r * this.flat * Math.cos(phi));
  }

  geometry(segF = 12, segPhi = 28): THREE.BufferGeometry {
    const avgR = (this.spec.r0 + this.spec.r1) / 2;
    return gridGeometry(segF + 1, segPhi + 1, (r, c) => {
      const f = r / segF;
      const phi = -Math.PI + (2 * Math.PI * c) / segPhi;
      const p = this.surface(f, phi, 0);
      return [p.x, p.y, p.z, phi * avgR, f * this.spec.length];
    });
  }

  cuffGeometry(): THREE.BufferGeometry | null {
    const len = this.spec.cuffLen ?? 0;
    if (!len) return null;
    const f0 = 1 - len / this.spec.length;
    const profile: [number, number][] = [
      [f0, 0.02],
      [f0, 0.6],
      [f0 + 0.02, 0.68],
      [1 - 0.02, 0.68],
      [1, 0.6],
      [1, 0.02],
    ];
    return gridGeometry(profile.length, 29, (r, c) => {
      const [f, off] = profile[r];
      const phi = -Math.PI + (2 * Math.PI * (c / 28));
      const p = this.surface(f, phi, off);
      return [p.x, p.y, p.z, phi * 8, r * 3];
    });
  }

  /** Тёмный «проём» на конце рукава, чтобы рукав не выглядел полым. */
  capGeometry(): THREE.BufferGeometry {
    const radius = this.rAt(1) * 0.95;
    const g = new THREE.CircleGeometry(radius, 24);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), this.D));
    const c = this.center(0.965);
    g.translate(c.x, c.y, c.z);
    return g;
  }

  decalGeometry(f0: number, w: number, h: number, offset = 0.32): THREE.BufferGeometry {
    const segX = 12;
    const segY = 10;
    const L = this.spec.length;
    return gridGeometry(segY + 1, segX + 1, (r, c) => {
      const lx = (c / segX - 0.5) * w;
      const ly = (r / segY - 0.5) * h;
      const f = clampNum(f0 + lx / L, 0.02, 0.985);
      const rr = this.rAt(f);
      const phi = clampNum(ly / Math.max(rr, 1), -1.15, 1.15);
      const p = this.surface(f, phi, offset);
      return [p.x, p.y, p.z, c / segX, r / segY];
    });
  }

  decalCenter(f0: number, offset = 0.32): THREE.Vector3 {
    return this.surface(f0, 0, offset);
  }
}

/* ------------------------------ капюшон ----------------------------------- */

/** Капюшон, лежащий за горловиной: панель-«яйцо» с округлым выступом. */
export class Hood {
  readonly ex = new THREE.Vector3(1, 0, 0);
  readonly ey: THREE.Vector3;
  readonly en: THREE.Vector3;
  readonly HW = 15.4;
  readonly HH = 24;
  readonly B = 6.2;

  constructor(
    public readonly origin: THREE.Vector3,
    tilt: number,
  ) {
    this.ey = new THREE.Vector3(0, Math.cos(tilt), -Math.sin(tilt));
    this.en = new THREE.Vector3(0, Math.sin(tilt), Math.cos(tilt));
  }

  hw(v: number): number {
    const vv = clampNum(v, 0, 1);
    return this.HW * Math.pow(Math.max(0, 1 - Math.pow(vv, 2.2)), 0.55);
  }

  point(u: number, v: number, offset = 0): THREE.Vector3 {
    const vv = clampNum(v, 0, 1);
    const uu = clampNum(u, -1, 1);
    const shape = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(uu), 2.2)), 0.6);
    const elev = Math.pow(Math.max(0, Math.sin(Math.PI * clampNum(0.08 + 0.84 * vv, 0, 1))), 0.8);
    const bulge = this.B * shape * elev;
    return this.origin
      .clone()
      .addScaledVector(this.ex, uu * this.hw(vv))
      .addScaledVector(this.ey, vv * this.HH)
      .addScaledVector(this.en, 1.2 + bulge + offset);
  }

  geometry(): THREE.BufferGeometry {
    return gridGeometry(20, 25, (r, c) => {
      const v = r / 19;
      const u = -1 + (c / 24) * 2;
      const p = this.point(u, v, 0);
      return [p.x, p.y, p.z, u * this.HW, v * this.HH];
    });
  }

  rimGeometry(): THREE.TubeGeometry {
    const pts: THREE.Vector3[] = [];
    const steps = 14;
    const maxV = 0.965;
    for (let i = 0; i <= steps; i++) pts.push(this.point(-1, (i / steps) * maxV, 0.2));
    for (let i = steps; i >= 0; i--) {
      if (i === steps) continue;
      pts.push(this.point(1, (i / steps) * maxV, 0.2));
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    return new THREE.TubeGeometry(curve, 72, 1.25, 8, false);
  }

  decalGeometry(u0: number, v0: number, w: number, h: number, offset = 0.35): THREE.BufferGeometry {
    const segX = 12;
    const segY = 8;
    const hw0 = Math.max(this.hw(v0), 4);
    return gridGeometry(segY + 1, segX + 1, (r, c) => {
      const lx = (c / segX - 0.5) * w;
      const ly = (r / segY - 0.5) * h;
      const v = clampNum(v0 + ly / this.HH, 0.08, 0.92);
      const u = clampNum(u0 + lx / hw0, -0.94, 0.94);
      const p = this.point(u, v, offset);
      return [p.x, p.y, p.z, c / segX, r / segY];
    });
  }

  decalCenter(u0: number, v0: number, offset = 0.35): THREE.Vector3 {
    return this.point(u0, v0, offset);
  }
}
