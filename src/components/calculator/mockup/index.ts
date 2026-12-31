import type { PositionId } from "@/types";
import { buildGarment } from "./garments";
import { finish, type BuiltModel, type ModelSpec } from "./model-kit";
import { buildObject } from "./objects";
import type { Family } from "./spec";
import type { DecalClip } from "./decal";

export type { BuiltModel, ViewPreset } from "./model-kit";
export type { Family } from "./spec";
export { clampEmbroiderySize, embroideryLimit, FAMILY_BY_ITEM } from "./spec";
export { applyThemeToObject, disposeObject } from "./textures";
export { buildDecalCanvas } from "./decal";

/** Собирает 3D-модель изделия (ткань + описание областей вышивки). */
export function buildModel(family: Family): BuiltModel {
  const spec: ModelSpec =
    family === "tshirt" || family === "hoodie" || family === "robe" ? buildGarment(family) : buildObject(family);
  return finish(spec);
}

/** Форма «пялец» — круглая вышивка, у остальных — прямоугольная. */
export function decalClip(family: Family): DecalClip {
  return family === "metric" ? "circle" : "none";
}

export type { PositionId };
