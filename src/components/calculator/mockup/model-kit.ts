import * as THREE from "three";
import type { PositionId } from "@/types";
import { clampEmbroiderySize, type Family } from "./spec";
import type { Sleeve, Torso } from "./parts";
import { gridGeometry } from "./textures";

export interface ViewPreset {
  yaw: number;
  pitch: number;
  zoom: number;
  target: THREE.Vector3;
}

export interface DecalBuild {
  geometry: THREE.BufferGeometry;
  center: THREE.Vector3;
  preset: ViewPreset;
}

export interface BuiltModel {
  family: Family;
  /** Группа изделия (ткань + сюда добавляется декаль); стоит на y = 0. */
  root: THREE.Group;
  width: number;
  height: number;
  depth: number;
  center: THREE.Vector3;
  defaultView: ViewPreset;
  buildDecal(position: PositionId | null, w: number, h: number): DecalBuild;
}

export interface DecalView {
  yaw: number;
  pitch: number;
  zoom: number;
  focus?: number;
}

export interface DecalDef {
  geometry(w: number, h: number): THREE.BufferGeometry;
  center(): THREE.Vector3;
  view: DecalView;
}

export interface ModelSpec {
  family: Family;
  group: THREE.Group;
  defs: Partial<Record<PositionId, DecalDef>>;
  fallback: DecalDef;
  defaultView: DecalView;
}

export function addMesh(
  group: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  cast = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

/** Декаль на переде (side = 1) или спине (side = -1) корпуса. */
export function torsoDef(
  torso: Torso,
  side: 1 | -1,
  arc: number,
  y: number,
  offset: number,
  view: DecalView,
): DecalDef {
  const seg = 12;
  return {
    geometry(w, h) {
      return gridGeometry(seg + 1, seg + 1, (r, c) => {
        const lx = (c / seg - 0.5) * w;
        const ly = (r / seg - 0.5) * h;
        const p = torso.arcPoint(side, arc + lx, y + ly, offset);
        return [p.x, p.y, p.z, c / seg, r / seg];
      });
    },
    center: () => torso.arcPoint(side, arc, y, offset),
    view,
  };
}

/** Декаль на рукаве (вдоль оси рукава). */
export function sleeveDef(sleeve: Sleeve, f0: number, view: DecalView): DecalDef {
  return {
    geometry: (w, h) => sleeve.decalGeometry(f0, w, h),
    center: () => sleeve.decalCenter(f0),
    view,
  };
}

/** Плоская декаль на лицевой поверхности (полотенце, подушка, пяльцы, шеврон). */
export function flatDef(z: number, y: number, view: DecalView, x = 0): DecalDef {
  return {
    geometry(w, h) {
      const g = new THREE.PlaneGeometry(w, h);
      g.translate(x, y, z);
      return g;
    },
    center: () => new THREE.Vector3(x, y, z),
    view,
  };
}

/** Ставит изделие на пол, считает габариты и собирает функцию построения декали. */
export function finish(spec: ModelSpec): BuiltModel {
  const box = new THREE.Box3().setFromObject(spec.group);
  const shiftY = -box.min.y;
  spec.group.position.y = shiftY;
  const size = box.getSize(new THREE.Vector3());
  const c = box.getCenter(new THREE.Vector3());
  const center = new THREE.Vector3(c.x, c.y + shiftY, c.z);
  const shift = new THREE.Vector3(0, shiftY, 0);

  const defaultCenter = spec.fallback.center().add(shift);
  const defaultView: ViewPreset = {
    yaw: spec.defaultView.yaw,
    pitch: spec.defaultView.pitch,
    zoom: spec.defaultView.zoom,
    target: center.clone().lerp(defaultCenter, spec.defaultView.focus ?? 0.1),
  };

  return {
    family: spec.family,
    root: spec.group,
    width: size.x,
    height: size.y,
    depth: size.z,
    center,
    defaultView,
    buildDecal(position, w, h) {
      const sizeC = clampEmbroiderySize(spec.family, position, w, h);
      const def = (position && spec.defs[position]) || spec.fallback;
      const geometry = def.geometry(sizeC.w, sizeC.h);
      // Геометрия изделия после сборки поднята на shiftY — поднимаем и вышивку.
      if (shiftY) geometry.translate(0, shiftY, 0);
      const centerWorld = def.center().add(shift);
      const target = center.clone().lerp(centerWorld, def.view.focus ?? 0.6);
      return {
        geometry,
        center: centerWorld,
        preset: { yaw: def.view.yaw, pitch: def.view.pitch, zoom: def.view.zoom, target },
      };
    },
  };
}
