import { formatCm } from "@/lib/utils";

export type DecalClip = "none" | "circle" | "shield";

export interface DecalCanvasInput {
  refUrl?: string | null;
  zoom: number;
  /** Ширина и высота вышивки на макете, см (уже с учётом предела изделия) */
  w: number;
  h: number;
  dark: boolean;
  clip: DecalClip;
}

/** Загружает картинку-референс (data URL или blob URL). */
function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = url;
  });
}

function clipPath(ctx: CanvasRenderingContext2D, W: number, H: number, clip: DecalClip): void {
  ctx.beginPath();
  if (clip === "circle") {
    const r = Math.min(W, H) * 0.493;
    ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
  } else if (clip === "shield") {
    const k = Math.min(W / 25.6, H / 31.6) * 0.98;
    const cx = W / 2;
    const cy = H / 2;
    const X = (x: number): number => cx + x * k;
    const Y = (y: number): number => cy - y * k;
    ctx.moveTo(X(0), Y(15.6));
    ctx.quadraticCurveTo(X(6.4), Y(14.8), X(12.8), Y(11.2));
    ctx.lineTo(X(11.8), Y(1.6));
    ctx.quadraticCurveTo(X(10.2), Y(-9.2), X(0), Y(-16));
    ctx.quadraticCurveTo(X(-10.2), Y(-9.2), X(-11.8), Y(1.6));
    ctx.lineTo(X(-12.8), Y(11.2));
    ctx.quadraticCurveTo(X(-6.4), Y(14.8), X(0), Y(15.6));
    ctx.closePath();
  } else {
    ctx.rect(0, 0, W, H);
  }
  ctx.clip();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxH: number, weight: number): number {
  const font = Math.max(12, Math.floor(maxH));
  ctx.font = `${weight} ${font}px "Inter Variable", Inter, system-ui, sans-serif`;
  const width = ctx.measureText(text).width || 1;
  if (width <= maxW) return font;
  return Math.max(10, Math.floor((font * maxW) / width));
}

/**
 * Рисует текстуру вышивки: либо референс (как object-cover + зум), либо
 * аккуратную пунктирную рамку с подписью и размером.
 */
export async function buildDecalCanvas(input: DecalCanvasInput): Promise<HTMLCanvasElement> {
  const { refUrl, zoom, w, h, dark, clip } = input;
  const ratio = w / Math.max(h, 0.01);
  const long = 1024;
  const W = ratio >= 1 ? long : Math.max(160, Math.round(long * ratio));
  const H = ratio >= 1 ? Math.max(160, Math.round(long / ratio)) : long;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  let img: HTMLImageElement | null = null;
  if (refUrl) {
    try {
      img = await loadImage(refUrl);
    } catch {
      img = null;
    }
  }

  ctx.save();
  clipPath(ctx, W, H, clip);

  if (img) {
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const cover = Math.max(W / iw, H / ih);
    const scale = cover * Math.max(1, zoom);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
  } else {
    const color = dark ? "#b5e74d" : "#7b2cbf";
    const soft = dark ? "rgba(181, 231, 77, 0.16)" : "rgba(123, 44, 191, 0.1)";
    const m = Math.min(W, H);
    const pad = m * 0.085;
    const rx = pad;
    const ry = pad;
    const rw = W - pad * 2;
    const rh = H - pad * 2;
    const radius = Math.min(rw, rh) * 0.12;

    ctx.fillStyle = soft;
    roundRect(ctx, rx, ry, rw, rh, radius);
    ctx.fill();

    ctx.lineWidth = Math.max(3, m / 58);
    ctx.strokeStyle = color;
    ctx.setLineDash([Math.max(8, m / 30), Math.max(6, m / 44)]);
    ctx.lineCap = "round";
    roundRect(ctx, rx, ry, rw, rh, radius);
    ctx.stroke();
    ctx.setLineDash([]);

    const label = "Вышивка";
    const sizeText = `${formatCm(w)} × ${formatCm(h)} см`;
    const availW = rw * 0.86;
    const f1 = fitFont(ctx, label, availW, Math.min(rh * 0.24, m * 0.22), 800);
    const f2 = fitFont(ctx, sizeText, availW, Math.min(rh * 0.15, f1 * 0.64), 650);
    const gap = f1 * 0.22;
    const total = f1 + gap + f2;
    const top = H / 2 - total / 2;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.font = `800 ${f1}px "Inter Variable", Inter, system-ui, sans-serif`;
    ctx.fillText(label, W / 2, top + f1 / 2);
    ctx.globalAlpha = 0.82;
    ctx.font = `650 ${f2}px "Inter Variable", Inter, system-ui, sans-serif`;
    ctx.fillText(sizeText, W / 2, top + f1 + gap + f2 / 2);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
  return canvas;
}
