import * as THREE from "three";
import { fabricMaterial, plainMaterial } from "./textures";

/** Набор материалов макета. Цвета заданы парой [тёмная тема, светлая тема]. */
export interface Palette {
  fabric: THREE.MeshStandardMaterial;
  shade: THREE.MeshStandardMaterial;
  rib: THREE.MeshStandardMaterial;
  terry: THREE.MeshStandardMaterial;
  twill: THREE.MeshStandardMaterial;
  linen: THREE.MeshStandardMaterial;
  accent: THREE.MeshStandardMaterial;
  purple: THREE.MeshStandardMaterial;
  string: THREE.MeshStandardMaterial;
  opening: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  metal: THREE.MeshStandardMaterial;
}

export function makePalette(): Palette {
  return {
    fabric: fabricMaterial("heather", 0xf4f3ef, 0xe4e8ef, { tileCm: 8 }),
    shade: fabricMaterial("heather", 0xe6e4df, 0xd3d8e1, { tileCm: 8 }),
    rib: fabricMaterial("rib", 0xeeece7, 0xdde1e8, { tileCm: 5, roughness: 0.92 }),
    terry: fabricMaterial("terry", 0xf0ece2, 0xe4dfd3, { tileCm: 6, side: THREE.DoubleSide }),
    twill: fabricMaterial("twill", 0xe9e2d0, 0xd9d2c1, { tileCm: 3.2, side: THREE.DoubleSide }),
    linen: fabricMaterial("linen", 0xf1e8d4, 0xe6dcc4, { tileCm: 3 }),
    accent: plainMaterial(0xb5e74d, 0x98cc32, { roughness: 0.82 }),
    purple: plainMaterial(0x9d5ce0, 0x7b2cbf, { roughness: 0.82 }),
    string: plainMaterial(0xf3f1ec, 0xd6dbe4, { roughness: 0.9 }),
    opening: plainMaterial(0x262a31, 0x7c8492, { roughness: 0.9, side: THREE.DoubleSide }),
    wood: plainMaterial(0xc18b58, 0xb07a48, { roughness: 0.55 }),
    metal: plainMaterial(0xd7dade, 0x9aa1ab, { roughness: 0.3, metalness: 0.85 }),
  };
}
