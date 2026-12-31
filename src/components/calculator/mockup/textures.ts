import * as THREE from "three";

/* ========================================================================== */
/*  Процедурные текстуры ткани и общие помощники геометрии                    */
/* ========================================================================== */

export type FabricKind = "heather" | "rib" | "terry" | "twill" | "linen";

// 120 делится на 3, 4 и 5 — узоры ткани (лён, рубчик, твил) сходятся без шва.
const TEX_SIZE = 120;
const baseTextures = new Map<FabricKind, THREE.CanvasTexture>();

function makeFabricCanvas(kind: FabricKind): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = TEX_SIZE;
  canvas.height = TEX_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = "#f0f0f0";
  ctx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

  if (kind === "terry") {
    for (let i = 0; i < 700; i++) {
      const x = Math.random() * TEX_SIZE;
      const y = Math.random() * TEX_SIZE;
      const r = 1.2 + Math.random() * 2.8;
      const g = 200 + Math.floor(Math.random() * 50);
      ctx.fillStyle = `rgba(${g},${g},${g},0.5)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const img = ctx.getImageData(0, 0, TEX_SIZE, TEX_SIZE);
  const d = img.data;
  for (let y = 0; y < TEX_SIZE; y++) {
    for (let x = 0; x < TEX_SIZE; x++) {
      const i = (y * TEX_SIZE + x) * 4;
      const base = d[i];
      let v = base;
      if (kind === "heather") {
        v = base + (Math.random() - 0.5) * 32 + (x % 2 === 0 ? 5 : -5);
      } else if (kind === "rib") {
        const rib = x % 4 === 0 ? -28 : x % 4 === 1 ? 12 : 0;
        v = base + rib + (Math.random() - 0.5) * 12;
      } else if (kind === "terry") {
        v = base + (Math.random() - 0.5) * 20;
      } else if (kind === "twill") {
        const diag = (x + y) % 5;
        v = base + (diag === 0 ? -24 : diag === 1 ? 10 : 0) + (Math.random() - 0.5) * 10;
      } else {
        // linen: тонкая перевязка нитей (без крупного «взвешенного» муара)
        const line = (x + y) % 4 === 0 ? -7 : 0;
        const cross = x % 4 === 0 && y % 4 === 0 ? -5 : 0;
        v = base + line + cross + (Math.random() - 0.5) * 12;
      }
      v = Math.max(120, Math.min(255, v));
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function getBaseTexture(kind: FabricKind): THREE.CanvasTexture {
  let tex = baseTextures.get(kind);
  if (!tex) {
    tex = new THREE.CanvasTexture(makeFabricCanvas(kind));
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    baseTextures.set(kind, tex);
  }
  return tex;
}

/** Карта ткани: UV геометрий считаем в сантиметрах, tileCm — размер одного «куска» ткани. */
function fabricMap(kind: FabricKind, tileCm: number): THREE.CanvasTexture {
  const tex = getBaseTexture(kind).clone();
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1 / tileCm, 1 / tileCm);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface FabricOptions {
  roughness?: number;
  side?: THREE.Side;
  tileCm?: number;
}

/** Материал ткани, который перекрашивается при смене темы (тёмная/светлая). */
export function fabricMaterial(
  kind: FabricKind,
  dark: number,
  light: number,
  opts: FabricOptions = {},
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    map: fabricMap(kind, opts.tileCm ?? 7),
    roughness: opts.roughness ?? 0.95,
    metalness: 0,
    side: opts.side ?? THREE.DoubleSide,
  });
  themed(mat, dark, light);
  return mat;
}

export function plainMaterial(
  dark: number,
  light: number,
  opts: { roughness?: number; metalness?: number; side?: THREE.Side } = {},
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    roughness: opts.roughness ?? 0.7,
    metalness: opts.metalness ?? 0,
    side: opts.side ?? THREE.DoubleSide,
  });
  themed(mat, dark, light);
  return mat;
}

function themed<T extends THREE.MeshStandardMaterial>(mat: T, dark: number, light: number): T {
  mat.userData.siTheme = { dark, light };
  mat.color.setHex(dark);
  return mat;
}

/** Перекрашивает все материалы модели под текущую тему сайта. */
export function applyThemeToObject(root: THREE.Object3D, dark: boolean): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      const th = (m.userData as { siTheme?: { dark: number; light: number } }).siTheme;
      const std = m as THREE.MeshStandardMaterial;
      if (th && std.color) std.color.setHex(dark ? th.dark : th.light);
    }
  });
}

/** Освобождает геометрию и материалы (включая карты, созданные для материала). */
export function disposeObject(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry?.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      const std = m as THREE.MeshStandardMaterial;
      if (std.map && std.map.userData?.siOwned !== false) std.map.dispose();
      m.dispose();
    }
  });
}

/* ----------------------------- геометрия ---------------------------------- */

export type Vec5 = [number, number, number, number, number];

/** Индексированная сетка из рядов и колонок; каждая вершина: [x,y,z,u,v]. */
export function gridGeometry(rows: number, cols: number, vert: (r: number, c: number) => Vec5): THREE.BufferGeometry {
  const pos = new Float32Array(rows * cols * 3);
  const uv = new Float32Array(rows * cols * 2);
  let p = 0;
  let q = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const [x, y, z, u, v] = vert(r, c);
      pos[p++] = x;
      pos[p++] = y;
      pos[p++] = z;
      uv[q++] = u;
      uv[q++] = v;
    }
  }
  const idx: number[] = [];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = a + cols;
      const e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** Центрирует выдавленную геометрию и приводит её к точным габаритам (см). */
export function normalizeExtrude(geo: THREE.BufferGeometry, width: number, height: number, depth: number): THREE.BufferGeometry {
  geo.computeBoundingBox();
  const b = geo.boundingBox;
  if (!b) return geo;
  const c = b.getCenter(new THREE.Vector3());
  const s = b.getSize(new THREE.Vector3());
  geo.translate(-c.x, -c.y, -c.z);
  geo.scale(width / Math.max(s.x, 1e-4), height / Math.max(s.y, 1e-4), depth / Math.max(s.z, 1e-4));
  geo.computeBoundingBox();
  return geo;
}

export function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.absarc(hw - r, -hh + r, r, -Math.PI / 2, 0, false);
  s.lineTo(hw, hh - r);
  s.absarc(hw - r, hh - r, r, 0, Math.PI / 2, false);
  s.lineTo(-hw + r, hh);
  s.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, -hh + r);
  s.absarc(-hw + r, -hh + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Щит для шеврона; k — масштаб контура относительно центра (0, 0). */
export function shieldShape(k = 1): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 15.6 * k);
  s.quadraticCurveTo(6.4 * k, 14.8 * k, 12.8 * k, 11.2 * k);
  s.lineTo(11.8 * k, 1.6 * k);
  s.quadraticCurveTo(10.2 * k, -9.2 * k, 0, -16 * k);
  s.quadraticCurveTo(-10.2 * k, -9.2 * k, -11.8 * k, 1.6 * k);
  s.lineTo(-12.8 * k, 11.2 * k);
  s.quadraticCurveTo(-6.4 * k, 14.8 * k, 0, 15.6 * k);
  return s;
}

export function sgnPow(v: number, e: number): number {
  return Math.sign(v) * Math.pow(Math.abs(v), e);
}

export function clampNum(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}
