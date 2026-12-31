import * as THREE from "three";
import { addMesh, finish, sleeveDef, torsoDef, type DecalDef, type ModelSpec } from "./model-kit";
import { Hood, Sleeve, Torso } from "./parts";
import { makePalette, type Palette } from "./palette";
import { gridGeometry } from "./textures";

/* ========================================================================== */
/*  Футболка                                                                  */
/* ========================================================================== */

export function buildTshirt(): ModelSpec {
  const p = makePalette();
  const g = new THREE.Group();

  const torso = new Torso({
    hemY: 0,
    shoulderY: 68,
    halfW: (s) =>
      s < 0.6
        ? 26.3 + 1.4 * Math.sin((Math.PI * s) / 1.2)
        : 27.7 - 3.4 * Math.pow((s - 0.6) / 0.4, 2),
    halfD: (s) => 13.4 + 1.0 * Math.sin(Math.PI * Math.min(s * 1.1, 1)),
    frontDrop: 5.4,
    backDrop: 1.0,
    neckSigma: 0.27,
    n: 2.35,
  });

  addMesh(g, torso.geometry(64, 28), p.fabric);
  addMesh(g, torso.collarGeometry(1.15, 0.15, 72), p.rib);

  const sleeveSpec = {
    x: 23.4,
    y: 61.4,
    angle: 0.74,
    length: 24,
    r0: 11.5,
    r1: 8.8,
    flat: 0.78,
  } as const;
  for (const side of [1, -1] as const) {
    const sleeve = new Sleeve({ ...sleeveSpec, side });
    addMesh(g, sleeve.geometry(16, 32), p.fabric);
    addMesh(g, sleeve.capGeometry(), p.opening, false);
  }

  // Небольшая нашивка-ярлык на подоле сбоку — лёгкая деталь для «жизни».
  const label = new THREE.BoxGeometry(4.2, 1.9, 0.25);
  const lp = torso.arcPoint(1, 22.5, 2.6, 0.3);
  label.translate(lp.x, lp.y, lp.z);
  label.rotateY(0);
  addMesh(g, label, p.accent, false);

  const sleeveR = new Sleeve({ ...sleeveSpec, side: 1 });

  const chestCenter: DecalDef = torsoDef(torso, 1, 0, 47, 0.3, { yaw: 0, pitch: 0.06, zoom: 1.08, focus: 0.55 });
  const back: DecalDef = torsoDef(torso, -1, 0, 44, 0.3, { yaw: Math.PI, pitch: 0.06, zoom: 1.1, focus: 0.55 });

  return {
    family: "tshirt",
    group: g,
    defaultView: { yaw: -0.32, pitch: 0.1, zoom: 1, focus: 0.12 },
    fallback: chestCenter,
    defs: {
      chest_left: torsoDef(torso, 1, 10.5, 50.5, 0.32, { yaw: 0.12, pitch: 0.08, zoom: 1.6, focus: 0.82 }),
      chest_right: torsoDef(torso, 1, -10.5, 50.5, 0.32, { yaw: -0.12, pitch: 0.08, zoom: 1.6, focus: 0.82 }),
      chest_center: chestCenter,
      center: chestCenter,
      back,
      sleeve: sleeveDef(sleeveR, 0.46, { yaw: 0.92, pitch: 0.1, zoom: 1.55, focus: 0.86 }),
      bottom: torsoDef(torso, 1, 0, 13.5, 0.3, { yaw: 0, pitch: 0.16, zoom: 1.25, focus: 0.78 }),
    },
  };
}

/* ========================================================================== */
/*  Худи                                                                      */
/* ========================================================================== */

function addString(
  g: THREE.Group,
  mat: THREE.Material,
  x: number,
  z: number,
  y0: number,
  y1: number,
  drift: number,
): void {
  const pts = [
    new THREE.Vector3(x, y0, z - 0.6),
    new THREE.Vector3(x + drift * 0.35, y0 - (y0 - y1) * 0.4, z + 0.8),
    new THREE.Vector3(x + drift, y1 + 2.4, z + 1.1),
    new THREE.Vector3(x + drift * 1.08, y1 + 0.4, z + 0.9),
  ];
  const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
  addMesh(g, new THREE.TubeGeometry(curve, 24, 0.32, 6, false), mat);
  const aglet = new THREE.CylinderGeometry(0.44, 0.4, 2.8, 8);
  aglet.translate(x + drift * 1.08, y1 - 0.9, z + 0.9);
  addMesh(g, aglet, mat);
}

export function buildHoodie(): ModelSpec {
  const p = makePalette();
  const g = new THREE.Group();

  const hw = (s: number): number =>
    28.2 -
    3.0 * Math.pow(Math.max(0, (s - 0.62) / 0.38), 2) -
    2.6 * Math.pow(Math.max(0, (0.14 - s) / 0.14), 2);

  const torso = new Torso({
    hemY: 0,
    shoulderY: 68,
    halfW: hw,
    halfD: (s) => hw(s) * 0.5 + 0.9,
    frontDrop: 4.2,
    backDrop: 1.6,
    neckSigma: 0.3,
    n: 2.35,
  });

  addMesh(g, torso.geometry(64, 28), p.fabric);
  addMesh(g, torso.bandGeometry(0, 5.4, 0.5, 64), p.rib);
  addMesh(g, torso.collarGeometry(1.45, 0.2, 72), p.rib);

  // Карман-кенгуру.
  {
    const rows = 9;
    const cols = 13;
    const top = 31.4;
    const bottom = 15.2;
    const halfW = (v: number): number => 9.2 + 4.8 * v;
    const off = (v: number, l: number): number => 0.45 + 0.75 * Math.sin(Math.PI * Math.min(1, v * 1.08)) * (1 - 0.35 * l * l);
    const pocket = gridGeometry(rows, cols, (r, c) => {
      const v = r / (rows - 1);
      const l = (c / (cols - 1)) * 2 - 1;
      const pt = torso.arcPoint(1, l * halfW(v), bottom + (top - bottom) * v, off(v, l));
      return [pt.x, pt.y, pt.z, l * 14, bottom + (top - bottom) * v];
    });
    addMesh(g, pocket, p.fabric);
    // «рот» кармана
    const mouth = gridGeometry(2, cols, (r, c) => {
      const l = (c / (cols - 1)) * 2 - 1;
      const pt = torso.arcPoint(1, l * halfW(0), bottom - 0.4 * r, 0.06 + 0.39 * r);
      return [pt.x, pt.y, pt.z, l * 14, r * 2];
    });
    addMesh(g, mouth, p.shade, false);
    // верхний кант
    // Кант по верхнему краю и боковым сторонам кармана.
    const edgePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 6; i++) {
      const v = (i / 6) * 0.96;
      edgePts.push(torso.arcPoint(1, -halfW(v), bottom + (top - bottom) * v, off(v, -1)));
    }
    for (let i = 0; i <= 16; i++) {
      const l = -1 + (i / 16) * 2;
      edgePts.push(torso.arcPoint(1, l * halfW(1), top, off(1, l)));
    }
    for (let i = 0; i <= 6; i++) {
      const v = 0.96 - (i / 6) * 0.96;
      edgePts.push(torso.arcPoint(1, halfW(v), bottom + (top - bottom) * v, off(v, 1)));
    }
    const edgeCurve = new THREE.CatmullRomCurve3(edgePts, false, "centripetal");
    addMesh(g, new THREE.TubeGeometry(edgeCurve, 64, 0.4, 6, false), p.shade, false);
  }

  // Рукава с манжетами.
  const sleeveSpec = {
    x: 25.2,
    y: 61.2,
    angle: 0.92,
    length: 56,
    r0: 12.2,
    r1: 7.6,
    flat: 0.76,
    cuffLen: 7,
  } as const;
  const sleeveR = new Sleeve({ ...sleeveSpec, side: 1 });
  const sleeveL = new Sleeve({ ...sleeveSpec, side: -1 });
  for (const s of [sleeveR, sleeveL]) {
    addMesh(g, s.geometry(20, 32), p.fabric);
    const cuff = s.cuffGeometry();
    if (cuff) addMesh(g, cuff, p.rib);
    addMesh(g, s.capGeometry(), p.opening, false);
  }

  // Капюшон.
  const hood = new Hood(new THREE.Vector3(0, 62.2, -9.4), 0.58);
  addMesh(g, hood.geometry(), p.fabric);
  addMesh(g, hood.rimGeometry(), p.rib);

  addString(g, p.string, -2.7, 13.6, 63.4, 45.5, -0.5);
  addString(g, p.string, 2.7, 13.6, 63.4, 44.2, 0.6);

  const chestCenter: DecalDef = torsoDef(torso, 1, 0, 45.5, 0.32, { yaw: 0, pitch: 0.07, zoom: 1.1, focus: 0.55 });

  const hoodDef: DecalDef = {
    geometry: (w, h) => hood.decalGeometry(0, 0.5, w, h, 0.4),
    center: () => hood.decalCenter(0, 0.5, 0.4),
    view: { yaw: 0.02, pitch: 0.36, zoom: 1.55, focus: 0.86 },
  };

  return {
    family: "hoodie",
    group: g,
    defaultView: { yaw: -0.32, pitch: 0.1, zoom: 1, focus: 0.12 },
    fallback: chestCenter,
    defs: {
      chest_left: torsoDef(torso, 1, 11, 49.5, 0.34, { yaw: 0.12, pitch: 0.08, zoom: 1.6, focus: 0.82 }),
      chest_right: torsoDef(torso, 1, -11, 49.5, 0.34, { yaw: -0.12, pitch: 0.08, zoom: 1.6, focus: 0.82 }),
      chest_center: chestCenter,
      center: chestCenter,
      back: torsoDef(torso, -1, 0, 43.5, 0.32, { yaw: Math.PI, pitch: 0.07, zoom: 1.12, focus: 0.55 }),
      sleeve: sleeveDef(sleeveR, 0.52, { yaw: 0.88, pitch: 0.1, zoom: 1.45, focus: 0.86 }),
      hood: hoodDef,
      bottom: torsoDef(torso, 1, 0, 9.4, 0.34, { yaw: 0, pitch: 0.16, zoom: 1.35, focus: 0.8 }),
    },
  };
}

/* ========================================================================== */
/*  Халат                                                                     */
/* ========================================================================== */

export function buildRobe(): ModelSpec {
  const p = makePalette();
  const g = new THREE.Group();

  const halfW = (s: number): number => 24.4 + 7.6 * Math.pow(1 - s, 1.25);
  const torso = new Torso({
    hemY: 0,
    shoulderY: 128,
    halfW,
    halfD: (s) => halfW(s) * 0.48 + 0.4,
    frontDrop: 7.5,
    backDrop: 1.2,
    neckSigma: 0.3,
    n: 2.4,
  });

  addMesh(g, torso.geometry(72, 36), p.fabric);
  addMesh(g, torso.collarGeometry(1.35, 0.15, 80), p.shade);

  // Длинные широкие рукава.
  const sleeveR = new Sleeve({
    side: 1,
    x: 21.6,
    y: 119.5,
    angle: 0.82,
    length: 50,
    r0: 11.6,
    r1: 13.4,
    flat: 0.52,
  });
  const sleeveL = new Sleeve({
    side: -1,
    x: 21.6,
    y: 119.5,
    angle: 0.82,
    length: 50,
    r0: 11.6,
    r1: 13.4,
    flat: 0.52,
  });
  for (const s of [sleeveR, sleeveL]) {
    addMesh(g, s.geometry(18, 32), p.fabric);
    addMesh(g, s.capGeometry(), p.opening, false);
    // обшлаг
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) pts.push(s.surface(0.955, -Math.PI + (i / 32) * Math.PI * 2, 0.3));
    pts.pop();
    const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal");
    addMesh(g, new THREE.TubeGeometry(curve, 64, 1.0, 6, true), p.shade, false);
  }

  // Лацканы: два борта, перекрещивающихся к поясу.
  addMesh(
    g,
    torso.stripGeometry((q) => ({ arc: -9.5 + 2.5 * q, y: 124 - 47 * q }), 3.1, 0.34, 16, 4),
    p.shade,
  );
  addMesh(
    g,
    torso.stripGeometry((q) => ({ arc: 9.5 - 23 * Math.pow(q, 1.05), y: 124.5 - 47.5 * q }), 3.25, 0.5, 18, 4),
    p.shade,
  );
  // Нижняя пола-запах от пояса к подолу.
  addMesh(
    g,
    torso.stripGeometry((q) => ({ arc: -13.5 + 7.5 * Math.pow(q, 0.9), y: 75 - 75 * q }), 3.3, 0.5, 20, 4),
    p.shade,
  );

  // Пояс с узлом и хвостами.
  addMesh(g, torso.bandGeometry(75.5, 82.5, 0.85, 72), p.accent);
  {
    const k = torso.arcPoint(1, 2.5, 79, 1.5);
    const knot = new THREE.SphereGeometry(2.5, 18, 12);
    knot.scale(1.15, 0.95, 0.85);
    knot.translate(k.x, k.y, k.z);
    addMesh(g, knot, p.accent);
    addMesh(g, torso.stripGeometry((q) => ({ arc: 1.2 - 3.4 * q, y: 78 - 31 * q }), 1.9, 1.0, 12, 4), p.accent);
    addMesh(g, torso.stripGeometry((q) => ({ arc: 4.4 + 1.8 * q, y: 78 - 24 * q }), 1.75, 0.95, 12, 4), p.accent);
  }

  const chestCenter: DecalDef = torsoDef(torso, 1, 0, 100, 0.34, { yaw: 0, pitch: 0.06, zoom: 1.1, focus: 0.5 });

  return {
    family: "robe",
    group: g,
    defaultView: { yaw: -0.3, pitch: 0.07, zoom: 1, focus: 0.1 },
    fallback: chestCenter,
    defs: {
      chest_left: torsoDef(torso, 1, 11.5, 105.5, 0.36, { yaw: 0.12, pitch: 0.06, zoom: 1.75, focus: 0.82 }),
      chest_right: torsoDef(torso, 1, -11.5, 105.5, 0.36, { yaw: -0.12, pitch: 0.06, zoom: 1.75, focus: 0.82 }),
      chest_center: chestCenter,
      center: chestCenter,
      back: torsoDef(torso, -1, 0, 96, 0.34, { yaw: Math.PI, pitch: 0.06, zoom: 1.0, focus: 0.42 }),
      sleeve: sleeveDef(sleeveR, 0.4, { yaw: 0.82, pitch: 0.1, zoom: 1.35, focus: 0.82 }),
      bottom: torsoDef(torso, 1, 8, 30, 0.36, { yaw: 0.08, pitch: 0.12, zoom: 1.2, focus: 0.72 }),
    },
  };
}

export function buildGarment(family: "tshirt" | "hoodie" | "robe"): ModelSpec {
  if (family === "tshirt") return buildTshirt();
  if (family === "hoodie") return buildHoodie();
  return buildRobe();
}

export type { Palette };
