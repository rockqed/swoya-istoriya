"use client";

import { useId, type CSSProperties } from "react";
import { clamp, cn, formatCm } from "@/lib/utils";
import type { ItemType, PositionId } from "@/types";
import { embroideryLimit, FAMILY_BY_ITEM, fitEmbroiderySize, type Family } from "./embroidery";
import { ProductArt } from "./ProductArt";

/** Точка (в единицах viewBox 0..400×400), к которой крепится центр вышивки. */
interface Spot {
  x: number;
  y: number;
  /** Поворот рамки (градусы по часовой) — для рукава */
  rot?: number;
}

/**
 * Масштаб схемы: сколько единиц viewBox приходится на 1 см изделия.
 * Подобран под пропорции рисунков, чтобы вышивка была примерно в реальном масштабе.
 */
const PX_PER_CM: Record<Family, number> = {
  tshirt: 3.0,
  hoodie: 2.8,
  robe: 2.77,
  towel: 4.3,
  pillow: 5.6,
  metric: 9.0,
  patch: 8.6,
};

/**
 * Расположение вышивки на схеме.
 * «Грудь слева» — это левая сторона того, кто носит изделие, то есть справа
 * от зрителя, смотрящего на перед. Рукав — на той же (левой для носителя) стороне.
 */
const SPOTS: Record<Family, Partial<Record<PositionId, Spot>>> = {
  tshirt: {
    chest_left: { x: 240, y: 138 },
    chest_center: { x: 200, y: 138 },
    chest_right: { x: 160, y: 138 },
    back: { x: 200, y: 140 },
    sleeve: { x: 318, y: 146, rot: 56 },
    bottom: { x: 200, y: 300 },
  },
  hoodie: {
    chest_left: { x: 240, y: 150 },
    chest_center: { x: 200, y: 150 },
    chest_right: { x: 160, y: 150 },
    back: { x: 200, y: 165 },
    sleeve: { x: 330, y: 190, rot: 78 },
    hood: { x: 200, y: 52 },
    bottom: { x: 200, y: 330 },
  },
  robe: {
    chest_left: { x: 243, y: 162 },
    chest_center: { x: 200, y: 178 },
    chest_right: { x: 157, y: 162 },
    back: { x: 200, y: 150 },
    sleeve: { x: 310, y: 176, rot: 80 },
    bottom: { x: 200, y: 322 },
  },
  towel: {
    center: { x: 200, y: 185 },
    bottom: { x: 200, y: 260 },
  },
  pillow: {
    center: { x: 200, y: 200 },
  },
  metric: {
    center: { x: 200, y: 208 },
  },
  patch: {
    center: { x: 200, y: 180 },
  },
};

function spotFor(family: Family, position: PositionId): Spot {
  const spots = SPOTS[family];
  return spots[position] ?? spots.center ?? spots.chest_center ?? { x: 200, y: 150 };
}

/** Область вышивки: прямоугольник со скруглением, кроме метрики (овал). */
const SHAPE: Record<Family, "oval" | "rounded"> = {
  tshirt: "rounded",
  hoodie: "rounded",
  robe: "rounded",
  towel: "rounded",
  pillow: "rounded",
  metric: "oval",
  patch: "rounded",
};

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
 * 2D-схема изделия с областью вышивки. Рисунок — векторный (SVG), в цветах темы;
 * вышивка ставится по центру выбранного места с учётом масштаба изделия и
 * предельного размера для этого места.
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
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const gradientId = `si-fabric-${uid}`;
  const clipId = `si-emb-${uid}`;

  const family = FAMILY_BY_ITEM[itemType];
  const fallbackPos: PositionId =
    family === "pillow" || family === "metric" || family === "patch"
      ? "center"
      : family === "towel"
        ? "center"
        : "chest_center";
  const pos = position ?? fallbackPos;
  const isBack = pos === "back" && (family === "tshirt" || family === "hoodie" || family === "robe");
  const spot = spotFor(family, pos);

  // Вписываем введённый размер в предел места с сохранением пропорций.
  const fitted = fitEmbroiderySize(family, pos, widthCm, heightCm);
  const limit = embroideryLimit(family, pos);
  const displayW = Math.min(fitted.w, limit.maxW);
  const displayH = Math.min(fitted.h, limit.maxH);

  const ppc = PX_PER_CM[family];
  const boxW = clamp(displayW * ppc, 14, 320);
  const boxH = clamp(displayH * ppc, 14, 320);

  // Центр рамки не даём увести за пределы рисунка.
  const cx = clamp(spot.x, 8 + boxW / 2, 392 - boxW / 2);
  const cy = clamp(spot.y, 8 + boxH / 2, 392 - boxH / 2);
  const left = cx - boxW / 2;
  const top = cy - boxH / 2;

  const oval = SHAPE[family] === "oval";
  const radius = oval ? 0 : family === "patch" ? Math.min(boxW, boxH) * 0.16 : Math.min(9, boxW * 0.1, boxH * 0.1);

  // Всё внутри SVG масштабируется вместе со схемой. Надпись «ВЫШИВКА» с разрядкой
  // занимает по ширине ≈ 6 × размер шрифта (проверено по getBBox), поэтому
  // показываем её только в рамках от 70 единиц (≈ 17% превью), где она читается
  // и гарантированно помещается; в маленьких рамках — аккуратная звёздочка,
  // чтобы область не выглядела пустой.
  const showLabel = !refUrl && boxW >= 70 && boxH >= 30;
  const labelSize = Math.min(12, boxW / 6.8);
  const sizeSize = Math.min(10, boxW / 6.9);
  const showSize = showLabel && boxH >= labelSize + 3 + sizeSize + 6;
  const showIcon = !refUrl && !showLabel && boxW >= 18 && boxH >= 15;
  const iconScale = (Math.min(boxW, boxH) * 0.3) / 6;
  const labelY = showSize ? cy - (sizeSize + 3) / 2 : cy;
  const sizeY = labelY + labelSize / 2 + 3 + sizeSize / 2;
  const labelDy = "0.36em";

  const center = (left + boxW / 2).toFixed(2);
  const middle = (top + boxH / 2).toFixed(2);
  const imageTransform = `translate(${center} ${middle}) scale(${zoom}) translate(${-Number(center)} ${-Number(middle)})`;

  const frame = oval ? (
    <ellipse
      cx={center}
      cy={middle}
      rx={boxW / 2}
      ry={boxH / 2}
      fill="none"
      className="si-emb-stroke"
      strokeWidth={2.2}
      strokeDasharray="6 5"
      strokeLinecap="round"
    />
  ) : (
    <rect
      x={left}
      y={top}
      width={boxW}
      height={boxH}
      rx={radius}
      fill="none"
      className="si-emb-stroke"
      strokeWidth={2.2}
      strokeDasharray="6 5"
      strokeLinecap="round"
    />
  );

  const clipShape = oval ? (
    <ellipse cx={center} cy={middle} rx={boxW / 2} ry={boxH / 2} />
  ) : (
    <rect x={left} y={top} width={boxW} height={boxH} rx={radius} />
  );

  const FabricDefs = (
    <defs>
      <radialGradient id={gradientId} cx="50%" cy="34%" r="78%">
        <stop offset="0%" stopColor="var(--si-fabric-a)" />
        <stop offset="100%" stopColor="var(--si-fabric-b)" />
      </radialGradient>
      <clipPath id={clipId}>{clipShape}</clipPath>
    </defs>
  );

  return (
    <div
      className={cn("si-mockup relative mx-auto aspect-square w-full max-w-[420px] select-none", className)}
      style={{ "--si-fabric-fill": `url(#${gradientId})` } as CSSProperties}
      role="img"
      aria-label={`Схема: ${
        widthCm > 0 && heightCm > 0 ? `вышивка ${formatCm(widthCm)} × ${formatCm(heightCm)} см` : "область вышивки"
      }`}
    >
      <svg viewBox="0 0 400 400" className="h-full w-full overflow-visible" aria-hidden="true">
        {FabricDefs}
        <ProductArt family={family} back={isBack} />

        <g transform={spot.rot ? `rotate(${spot.rot} ${center} ${middle})` : undefined}>
          {refUrl ? (
            <>
              <g clipPath={`url(#${clipId})`}>
                <image
                  href={refUrl}
                  x={left}
                  y={top}
                  width={boxW}
                  height={boxH}
                  preserveAspectRatio="xMidYMid slice"
                  transform={imageTransform}
                />
              </g>
              {frame}
            </>
          ) : (
            <>
              {oval ? (
                <ellipse cx={center} cy={middle} rx={boxW / 2} ry={boxH / 2} className="si-emb-fill" />
              ) : (
                <rect x={left} y={top} width={boxW} height={boxH} rx={radius} className="si-emb-fill" />
              )}
              {frame}
              {showIcon ? (
                <g transform={`translate(${center} ${middle}) scale(${iconScale.toFixed(3)})`} className="si-emb-text">
                  <path
                    d="M 0 -6 C 0.7 -2.1 2.1 -0.7 6 0 C 2.1 0.7 0.7 2.1 0 6 C -0.7 2.1 -2.1 0.7 -6 0 C -2.1 -0.7 -0.7 -2.1 0 -6 Z"
                    opacity={0.85}
                  />
                  <circle cx="7.4" cy="-5.4" r="1.5" opacity={0.55} />
                </g>
              ) : null}
              {showLabel ? (
                <>
                  <text
                    x={center}
                    y={labelY}
                    dy={labelDy}
                    textAnchor="middle"
                    className="si-emb-text"
                    style={{
                      fontFamily: "var(--font-sans)",
                      fontSize: labelSize.toFixed(2),
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                    }}
                  >
                    ВЫШИВКА
                  </text>
                  {showSize ? (
                    <text
                      x={center}
                      y={sizeY}
                      dy={labelDy}
                      textAnchor="middle"
                      className="si-emb-text"
                      style={{
                        fontFamily: "var(--font-sans)",
                        fontSize: sizeSize.toFixed(2),
                        fontWeight: 600,
                        opacity: 0.8,
                      }}
                    >
                      {formatCm(displayW)} × {formatCm(displayH)} см
                    </text>
                  ) : null}
                </>
              ) : null}
            </>
          )}
        </g>
      </svg>

      {isBack ? (
        <span className="absolute left-1 top-1 inline-flex items-center rounded-full border border-line bg-surface/80 px-2 py-0.5 text-[10px] font-semibold text-muted backdrop-blur-sm">
          Вид со спины
        </span>
      ) : null}
    </div>
  );
}

export default ProductMockup;
