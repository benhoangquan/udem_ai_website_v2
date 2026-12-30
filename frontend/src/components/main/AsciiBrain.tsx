import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  BRAIN_PRESETS,
  BRAIN_VIEWS,
  BrainModelPayload,
  BrainPrediction,
  BrainRuntime,
  BrainViewKey,
  YEO_NETWORKS,
  createGridBuffers,
  decodeBrainModel,
  predictCortex,
  renderBrainCanvas,
} from "@/lib/brainModel";

/**
 * Interactive 3D ASCII human brain driven by NeuroQuery ridge predictions.
 * Shows only the rotating cortex and peak callout by default; clicking opens
 * the prompt controls, camera views, Yeo network bars, and model details.
 */
const AsciiBrain: React.FC = () => {
  const t = useTranslations("hero.brain");

  const stageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);

  const runtimeRef = useRef<BrainRuntime | null>(null);
  const gridRef = useRef(createGridBuffers());
  const currentZRef = useRef(new Float32Array(100));
  const targetZRef = useRef(new Float32Array(100));
  const peakIdxRef = useRef(0);

  const yawRef = useRef(BRAIN_VIEWS.latL.yaw);
  const pitchRef = useRef(BRAIN_VIEWS.latL.pitch);
  const targetYawRef = useRef<number | null>(null);
  const targetPitchRef = useRef<number | null>(null);
  const autoSpinRef = useRef(true);
  const draggingRef = useRef(false);
  const movedDistRef = useRef(0);
  const lastPtrRef = useRef({ x: 0, y: 0 });
  const hoverCellRef = useRef({ col: -1, row: -1 });
  const cellSizeRef = useRef({ w: 4.9, h: 7.1 });
  const lastHoverRoiRef = useRef(-99);
  const drawerOpenRef = useRef(false);
  const userPickedRef = useRef(false);

  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [activeView, setActiveView] = useState<BrainViewKey>("latL");
  const [activePreset, setActivePreset] = useState(0);
  const [prompt, setPrompt] = useState(BRAIN_PRESETS[0].prompt);
  const [prediction, setPrediction] = useState<BrainPrediction | null>(null);
  const [hoverLabel, setHoverLabel] = useState("");
  const [dragging, setDragging] = useState(false);

  const syncDrawer = useCallback((open: boolean) => {
    drawerOpenRef.current = open;
    setDrawerOpen(open);
    if (open) userPickedRef.current = true;
  }, []);

  const applyPrompt = useCallback((text: string, snap = false) => {
    const rt = runtimeRef.current;
    if (!rt) return;
    const res = predictCortex(rt, text);
    targetZRef.current.set(res.z);
    if (snap) currentZRef.current.set(res.z);
    peakIdxRef.current = res.peakIdx;
    setPrediction(res);
  }, []);

  // Load packed model weights once from /data/brain-model.json.
  useEffect(() => {
    let cancelled = false;
    fetch("/data/brain-model.json")
      .then((res) => res.json() as Promise<BrainModelPayload>)
      .then((payload) => {
        if (cancelled) return;
        const rt = decodeBrainModel(payload);
        runtimeRef.current = rt;
        setReady(true);
        applyPrompt(BRAIN_PRESETS[0].prompt, true);
      })
      .catch(() => {
        // Keep silent fallback if static asset fails to load.
      });
    return () => {
      cancelled = true;
    };
  }, [applyPrompt]);

  // Close drawer on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && drawerOpenRef.current) syncDrawer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [syncDrawer]);

  // Cycle through sample topics while idle and drawer is closed.
  useEffect(() => {
    if (!ready) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const id = window.setInterval(() => {
      if (drawerOpenRef.current || userPickedRef.current || reduced.matches) {
        return;
      }
      setActivePreset((prev) => {
        const next = (prev + 1) % BRAIN_PRESETS.length;
        const nextPrompt = BRAIN_PRESETS[next].prompt;
        setPrompt(nextPrompt);
        applyPrompt(nextPrompt);
        return next;
      });
    }, 7500);
    return () => window.clearInterval(id);
  }, [ready, applyPrompt]);

  // Animation loop: writes directly to canvas and pauses off-screen or under reduced motion.
  useEffect(() => {
    if (!ready) return;
    const viewport = viewportRef.current;
    const canvas = canvasRef.current;
    if (!viewport || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) {
      autoSpinRef.current = false;
      setAutoSpin(false);
    }

    let cw = 0;
    let ch = 0;
    let dpr = 1;
    const resize = () => {
      const rect = viewport.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = Math.max(260, Math.floor(rect.width));
      ch = Math.max(260, Math.floor(rect.height));
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
    };
    resize();

    let visible = true;
    let rafId = 0;

    const draw = (advance: boolean) => {
      const rt = runtimeRef.current;
      if (!rt) return;

      const cur = currentZRef.current;
      const tgt = targetZRef.current;
      for (let r = 0; r < 100; r++) {
        cur[r] += (tgt[r] - cur[r]) * 0.14;
      }

      if (advance) {
        if (targetYawRef.current !== null && targetPitchRef.current !== null) {
          let dy = targetYawRef.current - yawRef.current;
          while (dy > Math.PI) dy -= 2 * Math.PI;
          while (dy < -Math.PI) dy += 2 * Math.PI;
          yawRef.current += dy * 0.14;
          pitchRef.current +=
            (targetPitchRef.current - pitchRef.current) * 0.14;
          if (
            Math.abs(dy) < 0.005 &&
            Math.abs(targetPitchRef.current - pitchRef.current) < 0.005
          ) {
            targetYawRef.current = null;
            targetPitchRef.current = null;
          }
        } else if (
          autoSpinRef.current &&
          !draggingRef.current &&
          !reduced.matches
        ) {
          yawRef.current += 0.0036;
        }
      }

      const pill = pillRef.current;
      const res = renderBrainCanvas({
        ctx,
        runtime: rt,
        buf: gridRef.current,
        cw,
        ch,
        dpr,
        yaw: yawRef.current,
        pitch: pitchRef.current,
        currentZ: cur,
        peakIdx: peakIdxRef.current,
        pillW: pill?.offsetWidth || 175,
        pillH: pill?.offsetHeight || 26,
        hoverCol: hoverCellRef.current.col,
        hoverRow: hoverCellRef.current.row,
        highlightHover: drawerOpenRef.current,
      });

      cellSizeRef.current = { w: res.cellW, h: res.cellH };

      if (res.hoverRoi !== lastHoverRoiRef.current) {
        lastHoverRoiRef.current = res.hoverRoi;
        if (res.hoverRoi >= 0) {
          const parcel = rt.parcels[res.hoverRoi];
          const zv = cur[res.hoverRoi];
          const sign = zv >= 0 ? "+" : "";
          setHoverLabel(`${parcel.label} · ${sign}${zv.toFixed(1)}σ`);
        } else if (res.hoverRoi === -2) {
          setHoverLabel(t("cerebellum"));
        } else if (res.hoverRoi === -3) {
          setHoverLabel(t("brainstem"));
        } else if (res.hoverRoi === -1) {
          setHoverLabel(t("medialWall"));
        } else {
          setHoverLabel("");
        }
      }
    };

    const tick = () => {
      if (!visible) return;
      draw(true);
      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      window.cancelAnimationFrame(rafId);
      draw(false);
      if (visible) rafId = window.requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(() => {
      resize();
      draw(false);
    });
    ro.observe(viewport);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else window.cancelAnimationFrame(rafId);
    });
    if (stageRef.current) io.observe(stageRef.current);

    start();

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [ready, t]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    setDragging(true);
    movedDistRef.current = 0;
    lastPtrRef.current = { x: e.clientX, y: e.clientY };
    targetYawRef.current = null;
    targetPitchRef.current = null;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    hoverCellRef.current = {
      col: Math.floor((e.clientX - rect.left) / cellSizeRef.current.w),
      row: Math.floor((e.clientY - rect.top) / cellSizeRef.current.h),
    };
    if (!draggingRef.current) return;
    const dx = e.clientX - lastPtrRef.current.x;
    const dy = e.clientY - lastPtrRef.current.y;
    movedDistRef.current += Math.hypot(dx, dy);
    lastPtrRef.current = { x: e.clientX, y: e.clientY };
    yawRef.current += dx * 0.008;
    pitchRef.current = Math.max(
      -1.32,
      Math.min(1.38, pitchRef.current + dy * 0.008),
    );
  };

  const handlePointerUp = () => {
    if (draggingRef.current && movedDistRef.current < 6) {
      syncDrawer(!drawerOpenRef.current);
    }
    draggingRef.current = false;
    setDragging(false);
  };

  const handlePointerLeave = () => {
    hoverCellRef.current = { col: -1, row: -1 };
    lastHoverRoiRef.current = -99;
    setHoverLabel("");
  };

  const selectView = (view: BrainViewKey) => {
    setActiveView(view);
    targetYawRef.current = BRAIN_VIEWS[view].yaw;
    targetPitchRef.current = BRAIN_VIEWS[view].pitch;
    autoSpinRef.current = false;
    setAutoSpin(false);
  };

  const toggleSpin = () => {
    const next = !autoSpinRef.current;
    autoSpinRef.current = next;
    targetYawRef.current = null;
    targetPitchRef.current = null;
    setAutoSpin(next);
  };

  const peakParcel =
    prediction && runtimeRef.current
      ? runtimeRef.current.parcels[prediction.peakIdx]
      : null;

  const peakText =
    prediction && prediction.matchedTerms.length > 0 && peakParcel
      ? `${peakParcel.label.split(" (")[0]} · +${Math.max(0, prediction.peakZ).toFixed(1)}σ`
      : prediction
        ? t("noMatch")
        : t("loading");

  const topNetKey = prediction
    ? YEO_NETWORKS.reduce(
        (best, n) =>
          (prediction.netMeans[n.key] ?? -99) >
          (prediction.netMeans[best] ?? -99)
            ? n.key
            : best,
        YEO_NETWORKS[0].key,
      )
    : null;

  const maxRef = Math.max(prediction?.peakZ ?? 1, 1);

  return (
    <div
      ref={stageRef}
      className="flex w-full min-w-0 flex-col items-stretch gap-2"
    >
      <div
        ref={viewportRef}
        role="button"
        tabIndex={0}
        aria-label={t("aria")}
        aria-expanded={drawerOpen}
        onClick={(e) => {
          // Keyboard Enter/Space fires click with detail === 0.
          if (e.detail === 0) syncDrawer(!drawerOpenRef.current);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            syncDrawer(!drawerOpenRef.current);
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          draggingRef.current = false;
          setDragging(false);
        }}
        onPointerLeave={handlePointerLeave}
        className={`relative h-[340px] w-full select-none touch-pan-y sm:h-[410px] lg:h-[465px] ${
          dragging ? "cursor-grabbing" : "cursor-pointer"
        }`}
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
        <div
          ref={pillRef}
          className="pointer-events-none absolute right-1 top-1 z-10 inline-flex items-center gap-1.5 whitespace-nowrap rounded border-[1.5px] border-navy bg-marker px-2.5 py-1 text-xs font-bold leading-none text-navy shadow-[2px_2px_0_rgba(10,26,51,0.28)]"
        >
          <span className="inline-block h-2 w-2 shrink-0 border-2 border-navy bg-marker" />
          <span>{peakText}</span>
        </div>
      </div>

      {!drawerOpen && (
        <button
          type="button"
          onClick={() => syncDrawer(true)}
          className="self-center px-2 py-0.5 font-mono text-[11px] text-navy/70 underline-offset-4 transition-colors hover:text-navy hover:underline"
        >
          {t("hint")}
        </button>
      )}

      {drawerOpen && (
        <div
          role="region"
          aria-label={t("panelLabel")}
          className="flex flex-col gap-2.5 rounded-lg border-[1.5px] border-navy bg-white/95 p-3.5 text-navy shadow-[4px_4px_0_rgba(10,26,51,0.22)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy/15 pb-2">
            <div className="inline-flex items-center gap-1">
              {(["latL", "iso", "dorsal", "latR"] as BrainViewKey[]).map(
                (v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => selectView(v)}
                    className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors ${
                      activeView === v
                        ? "border-navy bg-navy text-white"
                        : "border-navy/20 bg-navy/5 text-navy hover:bg-navy/15"
                    }`}
                  >
                    {t(`views.${v}`)}
                  </button>
                ),
              )}
            </div>
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleSpin}
                className="rounded border border-navy/20 bg-navy/5 px-2 py-0.5 font-mono text-[11px] font-semibold text-navy hover:bg-navy/15"
              >
                {autoSpin ? t("pause") : t("spin")}
              </button>
              <button
                type="button"
                onClick={() => syncDrawer(false)}
                className="rounded border border-navy/25 px-2 py-0.5 font-mono text-[11px] font-bold text-navy hover:bg-navy hover:text-white"
              >
                × {t("close")}
              </button>
            </div>
          </div>

          <div className="truncate rounded border border-navy/15 bg-sky/20 px-2.5 py-1 font-mono text-[11px] text-navy">
            {hoverLabel || t("hoverDefault")}
          </div>

          <input
            type="text"
            value={prompt}
            onChange={(e) => {
              userPickedRef.current = true;
              setActivePreset(-1);
              setPrompt(e.target.value);
              applyPrompt(e.target.value);
            }}
            aria-label={t("inputLabel")}
            placeholder={t("placeholder")}
            className="w-full min-w-0 rounded-md border-[1.5px] border-navy/25 bg-white px-2.5 py-1.5 text-sm text-navy outline-none focus:border-navy"
          />

          <div className="flex flex-wrap gap-1.5">
            {BRAIN_PRESETS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  userPickedRef.current = true;
                  setActivePreset(idx);
                  setPrompt(p.prompt);
                  applyPrompt(p.prompt);
                }}
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                  activePreset === idx
                    ? "border-navy bg-navy text-marker"
                    : "border-navy/20 bg-sky/20 text-navy hover:bg-sky/40"
                }`}
              >
                {t(`presets.${p.id}`)}
              </button>
            ))}
          </div>

          {prediction && prediction.top3.length > 0 && (
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
              {prediction.top3.map((item) => {
                const pct = Math.max(
                  8,
                  Math.min(
                    100,
                    Math.round((Math.max(0, item.z) / maxRef) * 100),
                  ),
                );
                return (
                  <div
                    key={item.code}
                    className="rounded border border-navy/15 bg-white px-2 py-1.5"
                  >
                    <div
                      className="truncate text-[11px] font-bold text-navy"
                      title={item.code}
                    >
                      {item.shortName}
                    </div>
                    <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] text-slate">
                      <span>{item.code.split("_").slice(0, 2).join(" ")}</span>
                      <span>+{Math.max(0, item.z).toFixed(1)}σ</span>
                    </div>
                    <div className="mt-1 h-[3px] overflow-hidden rounded bg-navy/15">
                      <div
                        className="h-full rounded bg-navy transition-[width] duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {prediction && (
            <div
              className="grid grid-cols-4 gap-1 sm:grid-cols-7"
              aria-label={t("networksLabel")}
            >
              {YEO_NETWORKS.map((n) => {
                const val = prediction.netMeans[n.key] ?? 0;
                const isHot = n.key === topNetKey && val > 0.25;
                const sign = val >= 0 ? "+" : "";
                return (
                  <div
                    key={n.key}
                    title={n.name}
                    className={`rounded border px-1 py-1 text-center font-mono ${
                      isHot
                        ? "border-navy bg-marker text-navy"
                        : "border-navy/15 bg-navy/5 text-navy"
                    }`}
                  >
                    <span className="block truncate text-[10px] font-bold">
                      {n.short}
                    </span>
                    <span className="block text-[10px] text-slate">
                      {sign}
                      {val.toFixed(1)}σ
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[11px] text-slate">
            <span>
              {prediction && prediction.matchedTerms.length > 0
                ? t("matched", {
                    count: prediction.matchedTerms.length,
                    terms: prediction.matchedTerms.slice(0, 5).join(", "),
                  })
                : t("tryTerms")}
            </span>
            <span>
              r=
              {(runtimeRef.current?.meta.fidelity_mean_r ?? 0.95).toFixed(
                2,
              )}{" "}
              {t("vsFull")}
            </span>
          </div>

          <p className="border-t border-navy/15 pt-2 text-xs leading-relaxed text-slate">
            <strong className="text-navy">{t("howTitle")}</strong>{" "}
            {t("howBody")}
          </p>
        </div>
      )}
    </div>
  );
};

export default AsciiBrain;
