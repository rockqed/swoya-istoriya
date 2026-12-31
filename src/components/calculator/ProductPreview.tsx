"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ItemType, PositionId } from "@/types";
import { ProductMockup } from "./ProductMockup";

const ProductViewer3D = dynamic(() => import("./ProductViewer3D"), { ssr: false, loading: () => null });

const STORAGE_KEY = "si-calc-preview-mode";

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") || canvas.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    const lose = gl.getExtension("WEBGL_lose_context");
    lose?.loseContext();
    return true;
  } catch {
    return false;
  }
}

type Mode = "boot" | "want" | "load" | "ready" | "off";

const pillClass =
  "inline-flex h-8 items-center justify-center rounded-full border border-line bg-bg/75 px-3 text-[11px] font-bold uppercase tracking-[0.08em] text-muted shadow-sm backdrop-blur transition hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent";

export interface ProductPreviewProps {
  itemType: ItemType;
  position: PositionId | null;
  widthCm: number;
  heightCm: number;
  refUrl?: string | null;
  zoom?: number;
  className?: string;
}

/**
 * Превью изделия: сразу показывает лёгкую 2D-схему, затем (когда браузер
 * освободился) подгружает 3D-макет отдельным чанком и плавно заменяет схему.
 * Если WebGL недоступен или 3D не загрузился — остаётся 2D-схема. Кнопка
 * «2D» / «3D» в углу позволяет в любой момент переключиться вручную, выбор
 * запоминается в браузере.
 */
export function ProductPreview({
  itemType,
  position,
  widthCm,
  heightCm,
  refUrl,
  zoom = 1,
  className,
}: ProductPreviewProps) {
  const [mode, setMode] = useState<Mode>("boot");
  const [capable, setCapable] = useState(false);
  const [dark, setDark] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  // Тема + проверка WebGL + сохранённый выбор пользователя.
  useEffect(() => {
    const root = document.documentElement;
    const sync = (): void => setDark(root.classList.contains("dark"));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });

    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const ok = supportsWebGL() && !(typeof memory === "number" && memory < 1.5);
    let saved2D = false;
    try {
      saved2D = window.localStorage.getItem(STORAGE_KEY) === "2d";
    } catch {
      saved2D = false;
    }
    setCapable(ok);
    setMode(ok && !saved2D ? "want" : "off");

    return () => observer.disconnect();
  }, []);

  // Ленивая загрузка 3D: когда браузер освободился.
  useEffect(() => {
    if (mode !== "want" || !capable) return;
    const start = (): void => setMode((m) => (m === "want" ? "load" : m));
    let timer = 0;
    let idle = 0;
    if (typeof window.requestIdleCallback === "function") {
      idle = window.requestIdleCallback(start, { timeout: 1400 });
    } else {
      timer = window.setTimeout(start, 220);
    }
    return () => {
      if (timer) window.clearTimeout(timer);
      if (idle && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
    };
  }, [mode, capable]);

  const choose2D = (): void => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "2d");
    } catch {
      /* режим приватного просмотра */
    }
    setMode("off");
  };

  const choose3D = (): void => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "3d");
    } catch {
      /* ignore */
    }
    if (capable) setMode("want");
  };

  const ready = mode === "ready";
  const show3D = mode === "load" || mode === "ready";

  return (
    <div className={cn("relative mx-auto aspect-square w-full max-w-[420px] select-none", className)}>
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-500 ease-out",
          ready ? "pointer-events-none opacity-0" : "opacity-100",
        )}
        aria-hidden={ready || undefined}
      >
        <ProductMockup
          itemType={itemType}
          position={position}
          widthCm={widthCm}
          heightCm={heightCm}
          refUrl={refUrl ?? null}
          zoom={zoom}
          className="h-full w-full max-w-none"
        />
        {capable && !show3D ? (
          <button
            type="button"
            onClick={choose3D}
            title="Включить 3D-макет"
            aria-label="Включить 3D-макет"
            className={cn(pillClass, "absolute right-1.5 top-1.5")}
          >
            3D
          </button>
        ) : null}
      </div>

      {show3D ? (
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-500 ease-out",
            ready ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          <ProductViewer3D
            itemType={itemType}
            position={position}
            widthCm={widthCm}
            heightCm={heightCm}
            refUrl={refUrl ?? null}
            zoom={zoom}
            dark={dark}
            resetSignal={resetSignal}
            onReady={() => setMode((m) => (m === "load" ? "ready" : m))}
            onError={() => setMode("off")}
          />

          {ready ? (
            <>
              <span className="pointer-events-none absolute left-2 top-2 whitespace-nowrap rounded-full bg-bg/70 px-2.5 py-1 text-[10px] font-semibold text-muted shadow-sm backdrop-blur">
                Потяните, чтобы повернуть
              </span>
              <div className="absolute right-2 top-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={choose2D}
                  title="Показать 2D-схему"
                  aria-label="Показать 2D-схему"
                  className={pillClass}
                >
                  2D
                </button>
                <button
                  type="button"
                  onClick={() => setResetSignal((s) => s + 1)}
                  title="Сбросить ракурс"
                  aria-label="Сбросить ракурс"
                  className="grid h-8 w-8 place-items-center rounded-full border border-line bg-bg/75 text-muted shadow-sm backdrop-blur transition hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export default ProductPreview;
