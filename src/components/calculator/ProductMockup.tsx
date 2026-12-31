"use client";

import { clamp, cn, formatCm } from "@/lib/utils";
import type { ItemType, PositionId } from "@/types";
import { clampEmbroiderySize, embroideryLimit, FAMILY_BY_ITEM, type Family } from "./mockup/spec";

interface Spot {
  x: number;
  y: number;
  /** Поворот рамки вышивки, градусы (по часовой) */
  rot?: number;
}

/** Процент контейнера на 1 см изделия — чтобы вышивка на схеме была примерно в масштабе. */
const PPC: Record<Family, number> = {
  tshirt: 1.25,
  hoodie: 1.22,
  robe: 1.05,
  towel: 1.38,
  pillow: 1.62,
  metric: 1.96,
  patch: 2.45,
};

/**
 * Куда ставим вышивку на схеме (координаты в % от 400×400).
 * Помним, что «грудь слева» — это левая сторона того, кто носит изделие,
 * то есть справа от зрителя, смотрящего на перед изделия.
 */
const SPOTS: Record<Family, Partial<Record<PositionId, Spot>>> = {
  tshirt: {
    chest_left: { x: 61.5, y: 35.5 },
    chest_center: { x: 50, y: 35.5 },
    chest_right: { x: 38.5, y: 35.5 },
    back: { x: 50, y: 37 },
    sleeve: { x: 77.5, y: 37.5, rot: 36 },
    hood: { x: 50, y: 23 },
    bottom: { x: 50, y: 68.5 },
    center: { x: 50, y: 38 },
  },
  hoodie: {
    chest_left: { x: 61.5, y: 39 },
    chest_center: { x: 50, y: 39 },
    chest_right: { x: 38.5, y: 39 },
    back: { x: 50, y: 42 },
    sleeve: { x: 77.5, y: 39.5, rot: 36 },
    hood: { x: 50, y: 14.2 },
    bottom: { x: 50, y: 70 },
    center: { x: 50, y: 41 },
  },
  robe: {
    chest_left: { x: 61, y: 36.5 },
    chest_center: { x: 50, y: 39 },
    chest_right: { x: 39, y: 36.5 },
    back: { x: 50, y: 38 },
    sleeve: { x: 85.5, y: 58, rot: 72 },
    bottom: { x: 50, y: 80 },
    center: { x: 50, y: 47 },
  },
  towel: {
    center: { x: 50, y: 50 },
    bottom: { x: 50, y: 64 },
  },
  pillow: {
    center: { x: 50, y: 50 },
  },
  metric: {
    center: { x: 50, y: 49.5 },
  },
  patch: {
    center: { x: 50, y: 47 },
  },
};

function spotFor(family: Family, position: PositionId): Spot {
  const spots = SPOTS[family];
  const direct = spots[position];
  if (direct) return direct;
  return spots.center ?? spots.chest_center ?? { x: 50, y: 40 };
}

const SHAPE = "fill-primary/[0.07] stroke-primary/45 dark:fill-accent/[0.07] dark:stroke-accent/45";
const DASH = "fill-none stroke-primary/30 dark:stroke-accent/30";

function Silhouette({ family, back }: { family: Family; back: boolean }) {
  if (family === "tshirt") {
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        <g className={SHAPE} strokeWidth={5}>
          <path d="M152 46 L80 76 L40 132 L88 176 L124 144 L124 350 Q200 372 276 350 L276 144 L312 176 L360 132 L320 76 L248 46 C232 88 168 88 152 46 Z" />
          <path
            d={back ? "M154 48 C176 66 224 66 246 48" : "M152 46 C168 88 232 88 248 46"}
            fill="none"
            strokeWidth={7}
          />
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
          <path
            d={back ? "M150 86 C172 98 228 98 250 86" : "M150 86 C172 104 228 104 250 86"}
            fill="none"
            strokeWidth={7}
          />
        </g>
        <g className={DASH} strokeWidth={3} strokeDasharray="7 7">
          <path d="M120 336 Q200 356 280 336" />
          {!back ? <path d="M172 104 C170 140 168 160 170 182 M228 104 C230 140 232 160 230 182" /> : null}
        </g>
      </g>
    );
  }

  if (family === "robe") {
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        <g className={SHAPE} strokeWidth={5}>
          <path d="M152 46 C112 62 86 94 68 152 L24 300 C20 320 42 330 54 310 L102 200 L112 352 Q200 372 288 352 L298 200 L346 310 C358 330 380 320 376 300 L332 152 C314 94 288 62 248 46 Z" />
          {back ? (
            <path d="M156 50 C178 66 222 66 244 50" fill="none" strokeWidth={7} />
          ) : (
            <path d="M152 46 L200 136 L248 46" fill="none" strokeWidth={6} />
          )}
        </g>
        <g className={DASH} strokeWidth={3} strokeDasharray="7 7">
          <path d="M112 352 Q200 372 288 352" />
          <path d="M112 226 H288 M112 250 H288" />
          <path d="M70 154 L100 202 M330 154 L300 202" />
        </g>
        {!back ? <rect x="186" y="220" width="28" height="36" rx="8" className="fill-accent/70 stroke-none" /> : null}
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
 * 2D-схема изделия с областью вышивки. Используется как мгновенная заглушка,
 * пока грузится 3D-просмотрщик, и как запасной вариант, если WebGL недоступен.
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
  const family = FAMILY_BY_ITEM[itemType];
  const pos = position ?? (family === "pillow" || family === "metric" || family === "patch" ? "center" : "chest_center");
  const side = pos === "back" ? "back" : "front";
  const isBack = side === "back" && (family === "tshirt" || family === "hoodie" || family === "robe");
  const spot = spotFor(family, pos);

  const size = clampEmbroiderySize(family, pos, widthCm, heightCm);
  const limit = embroideryLimit(family, pos);
  const ppc = PPC[family];
  // Если ввели размер больше физического предела изделия — показываем максимум.
  const displayW = Math.min(size.w, limit.maxW);
  const displayH = Math.min(size.h, limit.maxH);
  const boxW = clamp(displayW * ppc, 4.5, 62);
  const boxH = clamp(displayH * ppc, 4.5, 62);

  const left = clamp(spot.x - boxW / 2, 1, 99 - boxW);
  const top = clamp(spot.y - boxH / 2, 1, 99 - boxH);
  // Подписи показываем только когда рамка достаточно крупная, чтобы текст влез целиком;
  // размер шрифта масштабируется вместе с рамкой (контейнер до 420px, boxW — % от него).
  const showLabel = !refUrl && boxW >= 13 && boxH >= 8.5;
  const showSize = !refUrl && boxW >= 18 && boxH >= 12.5;
  const labelPx = Math.min(9, boxW * 0.5);
  const sizePx = Math.min(8, boxW * 0.42);

  return (
    <div
      className={cn("relative mx-auto aspect-square w-full max-w-[420px] select-none", className)}
      role="img"
      aria-label={`Схема: ${widthCm > 0 && heightCm > 0 ? `вышивка ${formatCm(widthCm)} на ${formatCm(heightCm)} см` : "область вышивки"}`}
    >
      <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
        <Silhouette family={family} back={isBack} />
      </svg>

      {isBack ? (
        <span className="absolute left-1 top-1 inline-flex items-center rounded-full border border-line bg-surface/80 px-2 py-0.5 text-[10px] font-semibold text-muted">
          Вид со спины
        </span>
      ) : null}

      <div
        className="absolute overflow-hidden rounded-xl border-2 border-dashed border-accent-600 bg-accent/15 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.35)] dark:border-accent dark:bg-accent/10"
        style={{
          left: `${left}%`,
          top: `${top}%`,
          width: `${boxW}%`,
          height: `${boxH}%`,
          transform: spot.rot ? `rotate(${spot.rot}deg)` : undefined,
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
          <div className="grid h-full w-full place-items-center text-center">
            {showLabel ? (
              <span className="flex flex-col items-center gap-0.5 whitespace-nowrap leading-tight text-primary dark:text-accent">
                <span
                  className="font-bold uppercase tracking-[0.08em]"
                  style={{ fontSize: `${labelPx.toFixed(2)}px` }}
                >
                  Вышивка
                </span>
                {showSize ? (
                  <span
                    className="font-semibold tabular-nums opacity-75"
                    style={{ fontSize: `${sizePx.toFixed(2)}px` }}
                  >
                    {formatCm(displayW)} × {formatCm(displayH)} см
                  </span>
                ) : null}
              </span>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
