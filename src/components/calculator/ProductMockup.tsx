"use client";

import { clamp, cn, formatCm } from "@/lib/utils";
import type { ItemType, PositionId } from "@/types";

type Family = "tshirt" | "hoodie" | "robe" | "towel" | "pillow" | "metric" | "patch";

const FAMILY: Record<ItemType, Family> = {
  tshirt: "tshirt",
  hoodie: "hoodie",
  robe: "robe",
  towel: "towel",
  pillow: "pillow",
  metric: "metric",
  patch: "patch",
  custom: "tshirt",
};

/** Насколько «см» вышивки увеличиваются на схеме (доля контейнера на 1 см) */
const SCALE: Record<Family, number> = {
  tshirt: 0.78,
  hoodie: 0.74,
  robe: 0.72,
  towel: 1.0,
  pillow: 1.2,
  metric: 1.35,
  patch: 2.1,
};

const MAX_BOX: Record<Family, number> = {
  tshirt: 34,
  hoodie: 34,
  robe: 30,
  towel: 46,
  pillow: 44,
  metric: 38,
  patch: 38,
};

type Point = [number, number];

const TOP_ANCHORS: Record<PositionId, Point> = {
  chest_left: [38.5, 35],
  chest_center: [50, 35],
  chest_right: [61.5, 35],
  back: [50, 35],
  sleeve: [15.2, 33],
  hood: [50, 14.5],
  bottom: [50, 61],
  center: [50, 37],
};

const HOODIE_ANCHORS: Record<PositionId, Point> = {
  ...TOP_ANCHORS,
  chest_left: [38.5, 37.5],
  chest_center: [50, 37.5],
  chest_right: [61.5, 37.5],
  back: [50, 37.5],
  sleeve: [15.2, 36],
  hood: [50, 14],
  bottom: [50, 63],
};

const ROBE_ANCHORS: Record<PositionId, Point> = {
  chest_left: [38, 34],
  chest_center: [50, 34],
  chest_right: [62, 34],
  back: [50, 34],
  sleeve: [12.5, 55],
  hood: [50, 14],
  bottom: [50, 70],
  center: [50, 46],
};

const ANCHORS: Record<Family, Record<PositionId, Point>> = {
  tshirt: TOP_ANCHORS,
  hoodie: HOODIE_ANCHORS,
  robe: ROBE_ANCHORS,
  towel: { ...TOP_ANCHORS, center: [50, 46], bottom: [50, 60] },
  pillow: { ...TOP_ANCHORS, center: [50, 50], bottom: [50, 62] },
  metric: { ...TOP_ANCHORS, center: [50, 49] },
  patch: { ...TOP_ANCHORS, center: [50, 48] },
};

const SHAPE = "fill-primary/[0.07] stroke-primary/45 dark:fill-accent/[0.07] dark:stroke-accent/45";
const DASH = "fill-none stroke-primary/30 dark:stroke-accent/30";

function Silhouette({ family }: { family: Family }) {
  if (family === "tshirt") {
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        <g className={SHAPE} strokeWidth={5}>
          <path d="M152 46 L80 76 L40 132 L88 176 L124 144 L124 350 Q200 372 276 350 L276 144 L312 176 L360 132 L320 76 L248 46 C232 88 168 88 152 46 Z" />
          <path d="M152 46 C168 88 232 88 248 46" fill="none" strokeWidth={7} />
        </g>
        <g className={DASH} strokeWidth={3} strokeDasharray="7 7">
          <path d="M124 336 Q200 356 276 336" />
          <path d="M88 176 L102 160 M312 176 L298 160" />
        </g>
      </g>
    );
  }

  if (family === "hoodie") {
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        <g className={SHAPE} strokeWidth={5}>
          <path d="M148 84 L74 114 L34 170 L80 204 L120 164 L120 350 Q200 370 280 350 L280 164 L320 204 L366 170 L326 114 L252 84 Z" />
          <path d="M148 86 C132 30 162 12 200 12 C238 12 268 30 252 86 C228 104 172 104 148 86 Z" />
          <path d="M150 86 C172 104 228 104 250 86" fill="none" strokeWidth={7} />
        </g>
        <g className={DASH} strokeWidth={3} strokeDasharray="7 7">
          <path d="M120 336 Q200 356 280 336" />
          <path d="M172 104 C170 140 168 160 170 182 M228 104 C230 140 232 160 230 182" />
        </g>
      </g>
    );
  }

  if (family === "robe") {
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        <g className={SHAPE} strokeWidth={5}>
          <path d="M152 46 C112 62 86 94 68 152 L24 300 C20 320 42 330 54 310 L102 200 L112 352 Q200 372 288 352 L298 200 L346 310 C358 330 380 320 376 300 L332 152 C314 94 288 62 248 46 Z" />
          <path d="M152 46 L200 136 L248 46" fill="none" strokeWidth={6} />
        </g>
        <g className={DASH} strokeWidth={3} strokeDasharray="7 7">
          <path d="M112 352 Q200 372 288 352" />
          <path d="M112 226 H288 M112 250 H288" />
          <path d="M70 154 L100 202 M330 154 L300 202" />
        </g>
        <rect x="186" y="220" width="28" height="36" rx="8" className="fill-accent/70 stroke-none" />
      </g>
    );
  }

  if (family === "towel") {
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        <g className={SHAPE} strokeWidth={5}>
          <rect x="44" y="112" width="312" height="176" rx="34" />
          <path d="M44 152 H356 M44 248 H356" fill="none" strokeWidth={5} />
        </g>
        <g className={DASH} strokeWidth={3} strokeDasharray="8 8">
          <path d="M70 170 H330 M70 230 H330" />
        </g>
      </g>
    );
  }

  if (family === "pillow") {
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        <g className={SHAPE} strokeWidth={5}>
          <rect x="78" y="92" width="244" height="216" rx="56" />
        </g>
        <g className={DASH} strokeWidth={3} strokeDasharray="8 8">
          <rect x="96" y="110" width="208" height="180" rx="44" />
        </g>
      </g>
    );
  }

  if (family === "metric") {
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        <g className={SHAPE}>
          <circle cx="200" cy="198" r="140" fill="none" strokeWidth={22} />
          <circle cx="200" cy="198" r="116" />
        </g>
        <g className={DASH} strokeWidth={3} strokeDasharray="8 8">
          <circle cx="200" cy="198" r="100" />
          <path d="M200 36 V14 M184 14 H216" />
        </g>
      </g>
    );
  }

  // patch
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <g className={SHAPE} strokeWidth={5}>
        <path d="M200 54 L318 94 L308 206 C296 268 246 314 200 334 C154 314 104 268 92 206 L82 94 Z" />
      </g>
      <g className={DASH} strokeWidth={3} strokeDasharray="8 8">
        <path d="M200 78 L296 110 L288 202 C278 252 240 290 200 308 C160 290 122 252 112 202 L104 110 Z" />
      </g>
    </g>
  );
}

export interface ProductMockupProps {
  itemType: ItemType;
  position: PositionId | null;
  widthCm: number;
  heightCm: number;
  refUrl?: string | null;
  zoom?: number;
  className?: string;
}

/**
 * Схема изделия с областью вышивки. Размер области пропорционален введённым
 * сантиметрам, а внутрь подставляется загруженный референс с учётом зума.
 */
export function ProductMockup({
  itemType,
  position,
  widthCm,
  heightCm,
  refUrl,
  zoom = 1,
  className,
}: ProductMockupProps) {
  const family = FAMILY[itemType];
  const pos = position ?? "chest_center";
  const anchors = ANCHORS[family];

  let k = SCALE[family];
  let maxW = MAX_BOX[family];
  let maxH = MAX_BOX[family];

  if (pos === "sleeve") {
    k *= 0.42;
    maxW = family === "robe" ? 11 : 14;
    maxH = 18;
  } else if (pos === "hood") {
    k *= 0.5;
    maxW = 26;
    maxH = 15;
  } else if (family === "metric" || family === "patch" || family === "pillow") {
    maxH = maxW * 1.08;
  } else if (family === "towel" || family === "robe") {
    maxH = 30;
  }

  const safeW = widthCm > 0 ? widthCm : 10;
  const safeH = heightCm > 0 ? heightCm : 10;
  const boxW = clamp(safeW * k, 4, maxW);
  const boxH = clamp(safeH * k, 4, maxH);

  const [anchorX, anchorY] = anchors[pos] ?? [50, 36];
  const left = clamp(anchorX - boxW / 2, 1, 99 - boxW);
  const top = clamp(anchorY - boxH / 2, 1, 99 - boxH);
  const showLabel = !refUrl && boxW >= 11 && boxH >= 8;

  return (
    <div
      className={cn("relative mx-auto aspect-square w-full max-w-[420px] select-none", className)}
      role="img"
      aria-label={`Схема: ${widthCm > 0 && heightCm > 0 ? `вышивка ${formatCm(widthCm)} на ${formatCm(heightCm)} см` : "область вышивки"}`}
    >
      <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
        <Silhouette family={family} />
      </svg>

      <div
        className="absolute overflow-hidden rounded-xl border-2 border-dashed border-accent-600 bg-accent/15 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.35)] dark:border-accent dark:bg-accent/10"
        style={{
          left: `${left}%`,
          top: `${top}%`,
          width: `${boxW}%`,
          height: `${boxH}%`,
        }}
      >
        {refUrl ? (
          <img
            src={refUrl}
            alt=""
            className="h-full w-full object-cover transition-transform duration-200 ease-out"
            style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
          />
        ) : (
          <div className="grid h-full w-full place-items-center px-1 text-center">
            {showLabel ? (
              <span className="text-[9px] font-bold uppercase leading-tight tracking-[0.12em] text-primary dark:text-accent">
                Вышивка
              </span>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
