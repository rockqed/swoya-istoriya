"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { ItemType, PositionId } from "@/types";
import {
  applyThemeToObject,
  buildDecalCanvas,
  buildModel,
  clampEmbroiderySize,
  decalClip,
  disposeObject,
  FAMILY_BY_ITEM,
  type BuiltModel,
  type Family,
  type ViewPreset,
} from "./mockup";

export interface ProductViewer3DProps {
  itemType: ItemType;
  position: PositionId | null;
  widthCm: number;
  heightCm: number;
  refUrl?: string | null;
  zoom?: number;
  dark: boolean;
  /** Изменение числа — сбросить ракурс к текущей области вышивки */
  resetSignal?: number;
  onReady?: () => void;
  onError?: () => void;
}

interface ViewState {
  yaw: number;
  pitch: number;
  zoom: number;
  target: THREE.Vector3;
}

interface Tween {
  from: ViewState;
  to: ViewState;
  t0: number;
  dur: number;
}

interface DragState {
  id: number;
  x: number;
  y: number;
  t: number;
}

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
const easeInOutCubic = (k: number): number => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

class Engine {
  private readonly container: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly groundMat: THREE.ShadowMaterial;
  private readonly decalMat: THREE.MeshStandardMaterial;
  private readonly decalMesh: THREE.Mesh;
  private readonly resizeObserver: ResizeObserver;
  private readonly intersectionObserver: IntersectionObserver;
  private readonly reducedMotion: boolean;

  private props: ProductViewer3DProps;
  private model: BuiltModel | null = null;
  private family: Family | null = null;
  private preset: ViewPreset | null = null;
  private view: ViewState = { yaw: 0, pitch: 0.1, zoom: 1, target: new THREE.Vector3(0, 30, 0) };
  private tween: Tween | null = null;
  private inertia: { vy: number; vp: number } | null = null;
  private drag: DragState | null = null;
  private velYaw = 0;
  private velPitch = 0;

  private raf = 0;
  private lastT = 0;
  private visible = true;
  private disposed = false;
  private readyFired = false;
  private texToken = 0;
  private dragCleanup: Array<() => void> = [];

  constructor(container: HTMLElement, props: ProductViewer3DProps) {
    this.container = container;
    this.props = props;
    this.reducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this.canvas = document.createElement("canvas");
    this.canvas.style.cssText =
      "display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;";
    this.canvas.setAttribute("aria-hidden", "true");
    container.appendChild(this.canvas);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    const gl = this.renderer.getContext();
    if (!gl || gl.isContextLost()) throw new Error("WebGL context unavailable");

    this.renderer.setClearColor(0x000000, 0);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.16;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 2, 2000);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x6f7885, 1.3);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffaf2, 2.95);
    key.position.set(36, 96, 58);
    key.target.position.set(0, 24, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -58;
    key.shadow.camera.right = 58;
    key.shadow.camera.top = 64;
    key.shadow.camera.bottom = -38;
    key.shadow.camera.near = 20;
    key.shadow.camera.far = 260;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.5;
    key.shadow.radius = 5;
    this.scene.add(key);
    this.scene.add(key.target);

    const rim = new THREE.DirectionalLight(0xdbe6ff, 1.25);
    rim.position.set(-52, 46, -48);
    this.scene.add(rim);

    const fill = new THREE.DirectionalLight(0xffffff, 0.42);
    fill.position.set(-34, 16, 62);
    this.scene.add(fill);

    const groundGeo = new THREE.PlaneGeometry(600, 600);
    groundGeo.rotateX(-Math.PI / 2);
    groundGeo.translate(0, -0.02, 0);
    this.groundMat = new THREE.ShadowMaterial({ opacity: props.dark ? 0.32 : 0.2, color: 0x000000 });
    const ground = new THREE.Mesh(groundGeo, this.groundMat);
    ground.receiveShadow = true;
    ground.renderOrder = -1;
    this.scene.add(ground);

    this.decalMat = new THREE.MeshStandardMaterial({
      transparent: true,
      roughness: 0.74,
      metalness: 0,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      depthWrite: false,
      alphaTest: 0.01,
    });
    this.decalMesh = new THREE.Mesh(new THREE.BufferGeometry(), this.decalMat);
    this.decalMesh.renderOrder = 3;
    this.decalMesh.frustumCulled = false;
    this.scene.add(this.decalMesh);

    this.resize();
    this.rebuildModel(FAMILY_BY_ITEM[props.itemType]);
    this.rebuildDecalGeometry(true, true);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        this.visible = entry ? entry.isIntersecting : true;
        if (this.visible) this.request();
      },
      { threshold: 0.02 },
    );
    this.intersectionObserver.observe(container);

    this.bindEvents();
    this.rebuildTexture();
    this.request();
  }

  /* ------------------------------ события ------------------------------- */

  private bindEvents(): void {
    const c = this.canvas;
    const onDown = (e: PointerEvent): void => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      try {
        c.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
      this.tween = null;
      this.inertia = null;
      this.velYaw = 0;
      this.velPitch = 0;
      c.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent): void => {
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      const now = performance.now();
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      const dt = Math.max(now - d.t, 1);
      const dyaw = -dx * 0.0092;
      const dpitch = dy * 0.0064;
      this.view.yaw += dyaw;
      this.view.pitch = clamp(this.view.pitch + dpitch, -0.24, 1.05);
      this.velYaw = this.velYaw * 0.55 + (dyaw / dt) * 1000 * 0.45;
      this.velPitch = this.velPitch * 0.55 + (dpitch / dt) * 1000 * 0.45;
      d.x = e.clientX;
      d.y = e.clientY;
      d.t = now;
      this.request();
    };
    const onUp = (e: PointerEvent): void => {
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      this.drag = null;
      c.style.cursor = "grab";
      try {
        c.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      const fresh = performance.now() - d.t < 90;
      if (fresh && (Math.abs(this.velYaw) > 0.08 || Math.abs(this.velPitch) > 0.05)) {
        this.inertia = {
          vy: clamp(this.velYaw, -6.5, 6.5),
          vp: clamp(this.velPitch, -3, 3),
        };
        this.request();
      } else {
        this.inertia = null;
      }
    };
    const onVisibility = (): void => {
      if (!document.hidden) {
        this.lastT = 0;
        this.request();
      }
    };
    c.addEventListener("pointerdown", onDown);
    c.addEventListener("pointermove", onMove);
    c.addEventListener("pointerup", onUp);
    c.addEventListener("pointercancel", onUp);
    c.addEventListener("lostpointercapture", onUp);
    document.addEventListener("visibilitychange", onVisibility);
    this.dragCleanup.push(
      () => c.removeEventListener("pointerdown", onDown),
      () => c.removeEventListener("pointermove", onMove),
      () => c.removeEventListener("pointerup", onUp),
      () => c.removeEventListener("pointercancel", onUp),
      () => c.removeEventListener("lostpointercapture", onUp),
      () => document.removeEventListener("visibilitychange", onVisibility),
    );
  }

  /* ------------------------------ геометрия ------------------------------ */

  private rebuildModel(family: Family): void {
    if (this.model) {
      this.scene.remove(this.model.root);
      disposeObject(this.model.root);
      this.model = null;
    }
    this.family = family;
    const built = buildModel(family);
    this.model = built;
    this.container.dataset.model = `${built.width.toFixed(1)}x${built.height.toFixed(1)}x${built.depth.toFixed(1)}`;
    this.scene.add(built.root);
    applyThemeToObject(built.root, this.props.dark);
  }

  private rebuildDecalGeometry(moveCamera: boolean, instant = false): void {
    const model = this.model;
    const family = this.family;
    if (!model || !family) return;
    const { position, widthCm, heightCm } = this.props;
    const built = model.buildDecal(position, widthCm, heightCm);
    this.decalMesh.geometry.dispose();
    this.decalMesh.geometry = built.geometry;
    this.preset = built.preset;
    if (moveCamera) this.tweenTo(built.preset, instant ? 0 : 680);
    this.request();
  }

  private rebuildTexture(): void {
    const model = this.model;
    const family = this.family;
    if (!model || !family) return;
    const { refUrl, zoom = 1, widthCm, heightCm, dark, position } = this.props;
    const size = clampEmbroiderySize(family, position, widthCm, heightCm);
    const token = ++this.texToken;
    buildDecalCanvas({
      refUrl,
      zoom,
      w: size.w,
      h: size.h,
      dark,
      clip: decalClip(family),
    })
      .then((canvas) => {
        if (this.disposed || token !== this.texToken) return;
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
        tex.needsUpdate = true;
        const prev = this.decalMat.map;
        this.decalMat.map = tex;
        this.decalMat.needsUpdate = true;
        if (prev) prev.dispose();
        this.request();
      })
      .catch(() => {
        /* оставляем прошлую текстуру */
      });
  }

  /* -------------------------------- камера ------------------------------- */

  private fitDistance(): number {
    const m = this.model;
    if (!m) return 160;
    const tanV = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const aspect = Math.max(this.camera.aspect, 0.45);
    const dH = (m.height * 0.5) / tanV;
    const dW = (m.width * 0.5) / (tanV * aspect);
    return Math.max(dH * 0.9, dW) * 1.13;
  }

  private extendedTarget(preset: ViewPreset): ViewState {
    return { yaw: preset.yaw, pitch: preset.pitch, zoom: preset.zoom, target: preset.target.clone() };
  }

  private tweenTo(preset: ViewPreset, dur: number): void {
    const to = this.extendedTarget(preset);
    const twoPi = Math.PI * 2;
    to.yaw = preset.yaw + Math.round((this.view.yaw - preset.yaw) / twoPi) * twoPi;
    if (dur <= 0 || this.reducedMotion) {
      this.tween = null;
      this.inertia = null;
      this.view = to;
      this.applyCamera();
      return;
    }
    this.inertia = null;
    this.tween = {
      from: { ...this.view, target: this.view.target.clone() },
      to,
      t0: performance.now(),
      dur,
    };
    this.request();
  }

  private applyCamera(): void {
    const dist = this.fitDistance() / Math.max(this.view.zoom, 0.3);
    const cp = Math.cos(this.view.pitch);
    const t = this.view.target;
    this.camera.position.set(
      t.x + dist * Math.sin(this.view.yaw) * cp,
      t.y + dist * Math.sin(this.view.pitch),
      t.z + dist * Math.cos(this.view.yaw) * cp,
    );
    this.camera.lookAt(t);
    this.camera.updateMatrixWorld();
    this.container.dataset.view = `${this.view.yaw.toFixed(2)}|${this.view.pitch.toFixed(2)}|${this.view.zoom.toFixed(2)}`;
  }

  /* ------------------------------- рендер -------------------------------- */

  private request(): void {
    if (this.raf || this.disposed || !this.visible || document.hidden) return;
    this.raf = requestAnimationFrame(this.frame);
  }

  private readonly frame = (t: number): void => {
    this.raf = 0;
    if (this.disposed) return;
    const dt = this.lastT ? clamp((t - this.lastT) / 1000, 0, 0.05) : 0.016;
    this.lastT = t;
    let animating = false;

    if (this.tween) {
      const tw = this.tween;
      const k = clamp((performance.now() - tw.t0) / tw.dur, 0, 1);
      const e = easeInOutCubic(k);
      this.view.yaw = tw.from.yaw + (tw.to.yaw - tw.from.yaw) * e;
      this.view.pitch = tw.from.pitch + (tw.to.pitch - tw.from.pitch) * e;
      this.view.zoom = tw.from.zoom + (tw.to.zoom - tw.from.zoom) * e;
      this.view.target.lerpVectors(tw.from.target, tw.to.target, e);
      if (k >= 1) this.tween = null;
      animating = this.tween !== null;
    } else if (this.inertia && !this.drag) {
      const inert = this.inertia;
      this.view.yaw += inert.vy * dt;
      this.view.pitch = clamp(this.view.pitch + inert.vp * dt, -0.24, 1.05);
      const decay = Math.exp(-dt * 4.2);
      inert.vy *= decay;
      inert.vp *= decay;
      if (Math.abs(inert.vy) < 0.02 && Math.abs(inert.vp) < 0.02) this.inertia = null;
      animating = this.inertia !== null;
    }

    this.applyCamera();
    this.renderer.render(this.scene, this.camera);

    if (!this.readyFired) {
      this.readyFired = true;
      this.props.onReady?.();
    }
    if (animating) this.request();
  };

  private resize(): void {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w < 2 || h < 2) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.request();
  }

  /* ------------------------------- обновление ---------------------------- */

  update(next: ProductViewer3DProps): void {
    const prev = this.props;
    this.props = next;
    if (this.disposed) return;
    const prevFamily = FAMILY_BY_ITEM[prev.itemType];
    const family = FAMILY_BY_ITEM[next.itemType];
    const familyChanged = prevFamily !== family;
    const posChanged = prev.position !== next.position || familyChanged;
    const sizeChanged = prev.widthCm !== next.widthCm || prev.heightCm !== next.heightCm;

    if (familyChanged) {
      this.rebuildModel(family);
    }
    if (posChanged) {
      this.rebuildDecalGeometry(true);
    } else if (sizeChanged) {
      this.rebuildDecalGeometry(false);
    }

    if (prev.dark !== next.dark) {
      this.groundMat.opacity = next.dark ? 0.32 : 0.2;
      if (this.model) applyThemeToObject(this.model.root, next.dark);
    }
    if (sizeChanged || prev.refUrl !== next.refUrl || prev.zoom !== next.zoom || prev.dark !== next.dark || familyChanged) {
      this.rebuildTexture();
    }
    this.request();
  }

  /** Сбросить ракурс к текущей области вышивки. */
  resetView(): void {
    if (this.preset) this.tweenTo(this.preset, 560);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.texToken++;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    for (const off of this.dragCleanup) off();
    this.dragCleanup = [];
    if (this.model) {
      this.scene.remove(this.model.root);
      disposeObject(this.model.root);
      this.model = null;
    }
    this.decalMesh.geometry.dispose();
    if (this.decalMat.map) this.decalMat.map.dispose();
    this.decalMat.dispose();
    this.groundMat.dispose();
    this.renderer.dispose();
    try {
      this.renderer.forceContextLoss();
    } catch {
      /* ignore */
    }
    this.canvas.remove();
  }
}

/**
 * 3D-просмотрщик изделия с вышивкой (three.js). Загружается лениво отдельным
 * чанком: пока он едет, пользователь видит 2D-схему. Управление — перетаскивание
 * мышью или пальцем по горизонтали; при выборе позиции камера сама доворачивается
 * к нужной области.
 */
export function ProductViewer3D(props: ProductViewer3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const latest = useRef(props);
  latest.current = props;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let engine: Engine;
    try {
      engine = new Engine(container, latest.current);
    } catch {
      latest.current.onError?.();
      return;
    }
    engineRef.current = engine;
    return () => {
      engineRef.current = null;
      engine.dispose();
    };
  }, []);

  const { itemType, position, widthCm, heightCm, refUrl, zoom, dark, resetSignal } = props;
  useEffect(() => {
    engineRef.current?.update({
      itemType,
      position,
      widthCm,
      heightCm,
      refUrl,
      zoom,
      dark,
      onReady: latest.current.onReady,
      onError: latest.current.onError,
    });
  }, [itemType, position, widthCm, heightCm, refUrl, zoom, dark]);

  useEffect(() => {
    if (resetSignal) engineRef.current?.resetView();
  }, [resetSignal]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      role="img"
      aria-label="3D-макет изделия с вышивкой — потяните, чтобы повернуть"
    />
  );
}

export default ProductViewer3D;
