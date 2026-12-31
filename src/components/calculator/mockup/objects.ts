import * as THREE from "three";
import { addMesh, finish, type DecalDef, type ModelSpec } from "./model-kit";
import { makePalette } from "./palette";
import { clampNum, gridGeometry, normalizeExtrude, roundedRectShape, shieldShape } from "./textures";

/* ========================================================================== */
/*  Полотенце на штанге                                                       */
/* ========================================================================== */

export function buildTowel(): ModelSpec {
  const p = makePalette();
  const g = new THREE.Group();

  const HALF = 20;
  const ROD_Y = 63.2;
  const ROD_R = 1.15;
  const WRAP = ROD_R + 0.3;
  const BACK_BOTTOM = 27;
  const COLS = 25;

  /** Лёгкая волна ткани по ширине, усиливающаяся к низу. */
  const wave = (x: number, y: number): number => {
    const t = clampNum((ROD_Y - y) / ROD_Y, 0, 1.2);
    const A = 0.15 + 1.2 * t;
    return A * Math.cos(x * 0.23 + 0.5) + 0.38 * A * Math.sin(x * 0.41 - 0.9);
  };
  const frontZ = (x: number, y: number): number => WRAP + wave(x, y);

  const NF = 22;
  const NA = 10;
  const NB = 8;
  const rows = NF + NA + NB;
  const cloth = gridGeometry(rows, COLS, (r, c) => {
    const x = -HALF + (c / (COLS - 1)) * HALF * 2;
    if (r < NF) {
      const y = (r / (NF - 1)) * ROD_Y;
      return [x, y, frontZ(x, y), x + HALF, y];
    }
    if (r < NF + NA) {
      const phi = ((r - NF) / (NA - 1)) * Math.PI;
      const z = WRAP * Math.cos(phi);
      const y = ROD_Y + WRAP * Math.sin(phi);
      return [x, y, z, x + HALF, ROD_Y + phi * WRAP];
    }
    const q = (r - NF - NA + 1) / (NB - 1);
    const y = ROD_Y - q * (ROD_Y - BACK_BOTTOM);
    const z = -WRAP - wave(x, y) * 0.3;
    return [x, y, z, x + HALF, ROD_Y + Math.PI * WRAP + (ROD_Y - y)];
  });
  addMesh(g, cloth, p.terry);

  // Добби-полосы (тканые полосы с узором) внизу и вверху лицевой стороны.
  const stripe = (y0: number, y1: number, mat: THREE.Material): void => {
    const geo = gridGeometry(3, COLS, (r, c) => {
      const x = -HALF + (c / (COLS - 1)) * HALF * 2;
      const y = y0 + ((y1 - y0) * r) / 2;
      return [x, y, frontZ(x, y) + 0.07, x + HALF, y];
    });
    addMesh(g, geo, mat, false);
  };
  stripe(5.0, 9.4, p.purple);
  stripe(11.4, 13.4, p.purple);
  stripe(50.6, 54.6, p.purple);

  // Бахрома.
  {
    const count = 30;
    const strand = new THREE.BoxGeometry(0.52, 4.5, 0.3);
    const mesh = new THREE.InstancedMesh(strand, p.terry, count);
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    for (let i = 0; i < count; i++) {
      const x = -HALF + 0.65 + (i / (count - 1)) * (HALF * 2 - 1.3);
      const jitter = Math.sin(i * 12.9898) * 0.35;
      const len = 4.2 + 0.5 * Math.abs(Math.sin(i * 4.1));
      e.set(0.06 * Math.sin(i * 2.3), 0, 0.05 * Math.cos(i * 1.7));
      q.setFromEuler(e);
      m.compose(
        new THREE.Vector3(x, -len / 2 + 0.2 + jitter * 0.2, frontZ(x, 0) + 0.05 * Math.sin(i * 3.1)),
        q,
        new THREE.Vector3(1, len / 4.5, 1),
      );
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
    g.add(mesh);
  }

  // Штанга.
  {
    const rod = new THREE.CylinderGeometry(ROD_R, ROD_R, 58, 20);
    rod.rotateZ(Math.PI / 2);
    rod.translate(0, ROD_Y, 0);
    addMesh(g, rod, p.wood);
    for (const sx of [-1, 1]) {
      const cap = new THREE.SphereGeometry(1.9, 18, 12);
      cap.translate(sx * 29, ROD_Y, 0);
      addMesh(g, cap, p.wood);
    }
  }

  const decalAt = (yc: number, view: DecalDef["view"]): DecalDef => ({
    geometry(w, h) {
      const seg = 10;
      return gridGeometry(seg + 1, seg + 1, (r, c) => {
        const lx = (c / seg - 0.5) * w;
        const ly = (r / seg - 0.5) * h;
        const y = yc + ly;
        return [lx, y, frontZ(lx, y) + 0.34, c / seg, r / seg];
      });
    },
    center: () => new THREE.Vector3(0, yc, frontZ(0, yc) + 0.34),
    view,
  });

  const center = decalAt(39, { yaw: 0.02, pitch: 0.1, zoom: 1.0, focus: 0.12 });
  return {
    family: "towel",
    group: g,
    defaultView: { yaw: -0.28, pitch: 0.1, zoom: 1, focus: 0.1 },
    fallback: center,
    defs: {
      center,
      bottom: decalAt(23.5, { yaw: 0.05, pitch: 0.14, zoom: 1.55, focus: 0.8 }),
    },
  };
}

/* ========================================================================== */
/*  Подушка                                                                   */
/* ========================================================================== */

export function buildPillow(): ModelSpec {
  const p = makePalette();
  const g = new THREE.Group();

  const S = 48;
  const BEV = 7.2;
  const THICK = 15.2;
  const shape = roundedRectShape(S, S, 11);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 2.4,
    bevelEnabled: true,
    bevelThickness: 6.4,
    bevelSize: BEV,
    bevelSegments: 9,
    curveSegments: 24,
    steps: 1,
  });
  normalizeExtrude(geo, S, S, THICK);
  addMesh(g, geo, p.fabric);

  // Кант по шву.
  {
    const pts = shape.getPoints(80).map((pt) => new THREE.Vector3(pt.x * 0.74, pt.y * 0.74, 0));
    const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal");
    addMesh(g, new THREE.TubeGeometry(curve, 160, 0.95, 8, true), p.rib);
  }

  const topZ = (lx: number, ly: number): number => 7.6 + Math.max(0, 0.55 * (1 - Math.pow(lx / 19, 2) - Math.pow(ly / 19, 2)));

  const center: DecalDef = {
    geometry(w, h) {
      const seg = 12;
      return gridGeometry(seg + 1, seg + 1, (r, c) => {
        const lx = (c / seg - 0.5) * w;
        const ly = (r / seg - 0.5) * h;
        return [lx, ly, topZ(lx, ly), c / seg, r / seg];
      });
    },
    center: () => new THREE.Vector3(0, 0, topZ(0, 0)),
    view: { yaw: 0.0, pitch: 0.12, zoom: 0.94, focus: 0.4 },
  };

  return {
    family: "pillow",
    group: g,
    defaultView: { yaw: -0.34, pitch: 0.14, zoom: 1, focus: 0.05 },
    fallback: center,
    defs: { center },
  };
}

/* ========================================================================== */
/*  Вышивка в пяльцах («метрика»)                                             */
/* ========================================================================== */

export function buildMetric(): ModelSpec {
  const p = makePalette();
  const g = new THREE.Group();

  const R = 15.2;
  const CY = 19;

  const cloth = new THREE.CircleGeometry(R + 0.4, 72);
  cloth.translate(0, CY, 0);
  addMesh(g, cloth, p.linen, false);

  for (const z of [0.85, -0.85]) {
    const ring = new THREE.TorusGeometry(R, 1.05, 12, 72);
    ring.translate(0, CY, z);
    addMesh(g, ring, p.wood);
  }
  // Боковая обечайка между обручами.
  {
    const wall = new THREE.CylinderGeometry(R + 0.25, R + 0.25, 1.7, 72, 1, true);
    wall.rotateX(Math.PI / 2);
    wall.translate(0, CY, 0);
    addMesh(g, wall, p.wood, false);
  }

  // Винт затяжки сверху.
  {
    const top = CY + R + 1.05;
    const screw = new THREE.CylinderGeometry(0.72, 0.72, 7.6, 12);
    screw.rotateZ(Math.PI / 2);
    screw.translate(-0.6, top + 0.1, 0.85);
    addMesh(g, screw, p.metal);
    const screwBack = new THREE.CylinderGeometry(0.72, 0.72, 7.6, 12);
    screwBack.rotateZ(Math.PI / 2);
    screwBack.translate(-0.6, top + 0.1, -0.85);
    addMesh(g, screwBack, p.metal);
    const knob = new THREE.BoxGeometry(2.1, 3.0, 2.2);
    knob.translate(3.5, top + 0.15, 0.85);
    addMesh(g, knob, p.metal);
    const bridge = new THREE.BoxGeometry(2.6, 1.3, 3.6);
    bridge.translate(-0.8, top + 0.15, 0);
    addMesh(g, bridge, p.wood);
  }

  // Петля-подвес.
  {
    const pts = [
      new THREE.Vector3(-3.5, CY + 14.3, 0.1),
      new THREE.Vector3(-3.0, CY + 17.4, 0.1),
      new THREE.Vector3(-1.3, CY + 19.2, 0.1),
      new THREE.Vector3(0, CY + 19.7, 0.1),
      new THREE.Vector3(1.3, CY + 19.2, 0.1),
      new THREE.Vector3(3.0, CY + 17.4, 0.1),
      new THREE.Vector3(3.5, CY + 14.3, 0.1),
    ];
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    addMesh(g, new THREE.TubeGeometry(curve, 40, 0.42, 8, false), p.string);
    const knot = new THREE.SphereGeometry(0.95, 14, 10);
    knot.translate(0, CY + 19.7, 0.1);
    addMesh(g, knot, p.string, false);
  }

  const center: DecalDef = {
    geometry(w, h) {
      const geo = new THREE.PlaneGeometry(w, h);
      geo.translate(0, CY, 0.2);
      return geo;
    },
    center: () => new THREE.Vector3(0, CY, 0.2),
    view: { yaw: 0.0, pitch: 0.05, zoom: 1.04, focus: 0.6 },
  };

  return {
    family: "metric",
    group: g,
    defaultView: { yaw: -0.22, pitch: 0.08, zoom: 1, focus: 0.05 },
    fallback: center,
    defs: { center },
  };
}

/* ========================================================================== */
/*  Шеврон (патч)                                                             */
/* ========================================================================== */

export function buildPatch(): ModelSpec {
  const p = makePalette();
  const g = new THREE.Group();

  const W = 25.6;
  const H = 31.6;
  const FRONT = 1.05;
  const shape = shieldShape(1);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.0,
    bevelEnabled: true,
    bevelThickness: 0.55,
    bevelSize: 0.55,
    bevelSegments: 3,
    curveSegments: 24,
    steps: 1,
  });
  normalizeExtrude(geo, W, H, 2.1);
  addMesh(g, geo, p.twill);

  // Вышитая кайма по контуру щита.
  const outline = (k: number, radius: number, z: number, mat: THREE.Material, segs: number): void => {
    const pts = shieldShape(k)
      .getPoints(72)
      .map((pt) => new THREE.Vector3(pt.x, pt.y, z));
    const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal");
    addMesh(g, new THREE.TubeGeometry(curve, segs, radius, 6, true), mat, false);
  };
  outline(0.9, 0.48, FRONT + 0.3, p.accent, 150);
  outline(0.8, 0.26, FRONT + 0.24, p.purple, 150);

  const center: DecalDef = {
    geometry(w, h) {
      const plane = new THREE.PlaneGeometry(w, h);
      plane.translate(0, -0.4, FRONT + 0.26);
      return plane;
    },
    center: () => new THREE.Vector3(0, -0.4, FRONT + 0.26),
    view: { yaw: 0.0, pitch: 0.06, zoom: 0.94, focus: 0.45 },
  };

  return {
    family: "patch",
    group: g,
    defaultView: { yaw: -0.3, pitch: 0.08, zoom: 1, focus: 0.05 },
    fallback: center,
    defs: { center },
  };
}

export function buildObject(family: "towel" | "pillow" | "metric" | "patch"): ModelSpec {
  if (family === "towel") return buildTowel();
  if (family === "pillow") return buildPillow();
  if (family === "metric") return buildMetric();
  return buildPatch();
}

export { finish };
