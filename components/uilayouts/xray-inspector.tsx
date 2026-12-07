"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

interface BoxSides {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

interface InspectedElement {
  tag: string;
  label: string | null;
  note: string | null;
  rect: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
  padding: BoxSides;
  margin: BoxSides;
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
  display: string;
  gap: string;
  radius: string;
  color: string;
  backgroundColor: string | null;
}

function cleanFontName(raw: string): string {
  const first = raw.split(",")[0]?.replace(/['"]/g, "").trim() || "system-ui";
  if (/fraunces/i.test(first)) return "Fraunces";
  if (/google\s*sans/i.test(first)) return "Google Sans";
  return first.replace(/^__/, "").replace(/_[a-f0-9]+$/i, "");
}

function rgbToHex(color: string): string {
  const match = color.match(
    /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/
  );
  if (!match) return color;
  const [, r, g, b, a] = match;
  if (a !== undefined && parseFloat(a) === 0) return "transparent";
  const toHex = (n: string) =>
    Number(n).toString(16).padStart(2, "0").toUpperCase();
  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  if (a !== undefined && parseFloat(a) < 1) {
    return `${hex} (${Math.round(parseFloat(a) * 100)}%)`;
  }
  return hex;
}

function formatSides(s: BoxSides): string {
  const t = Math.round(s.top);
  const r = Math.round(s.right);
  const b = Math.round(s.bottom);
  const l = Math.round(s.left);
  if (t === 0 && r === 0 && b === 0 && l === 0) return "0";
  if (t === r && r === b && b === l) return `${t}px`;
  if (t === b && r === l) return `${t}px ${r}px`;
  return `${t} ${r} ${b} ${l}px`;
}

function findAnnotation(el: HTMLElement): {
  label: string | null;
  note: string | null;
} {
  let curr: HTMLElement | null = el;
  let depth = 0;
  let label: string | null = null;
  let note: string | null = null;

  while (curr && depth < 5) {
    if (!label && curr.dataset.xrayLabel) {
      label = curr.dataset.xrayLabel;
    }
    if (!note && curr.dataset.xrayNote) {
      note = curr.dataset.xrayNote;
    }
    if (label && note) break;
    curr = curr.parentElement;
    depth++;
  }

  return { label, note };
}

function readElementMetrics(el: HTMLElement): InspectedElement {
  const rect = el.getBoundingClientRect();
  const cs = window.getComputedStyle(el);

  const padding: BoxSides = {
    top: parseFloat(cs.paddingTop) || 0,
    right: parseFloat(cs.paddingRight) || 0,
    bottom: parseFloat(cs.paddingBottom) || 0,
    left: parseFloat(cs.paddingLeft) || 0,
  };

  const margin: BoxSides = {
    top: parseFloat(cs.marginTop) || 0,
    right: parseFloat(cs.marginRight) || 0,
    bottom: parseFloat(cs.marginBottom) || 0,
    left: parseFloat(cs.marginLeft) || 0,
  };

  const bg = rgbToHex(cs.backgroundColor);
  const { label, note } = findAnnotation(el);

  const rawGap = cs.gap && cs.gap !== "normal" && cs.gap !== "0px" ? cs.gap : "";
  const rawRadius =
    cs.borderRadius && cs.borderRadius !== "0px" ? cs.borderRadius : "0";

  return {
    tag: el.tagName.toLowerCase(),
    label,
    note,
    rect: {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    },
    padding,
    margin,
    fontFamily: cleanFontName(cs.fontFamily),
    fontSize: `${Math.round(parseFloat(cs.fontSize))}px`,
    fontWeight: cs.fontWeight,
    display: cs.display,
    gap: rawGap,
    radius: rawRadius,
    color: rgbToHex(cs.color),
    backgroundColor: bg === "transparent" ? null : bg,
  };
}

export default function XRayInspector() {
  const [active, setActive] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [inspected, setInspected] = useState<InspectedElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (min-width: 768px)");
    const update = () => {
      setIsDesktop(mq.matches);
      if (!mq.matches) setActive(false);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!isDesktop) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "x" || e.key === "X") {
        e.preventDefault();
        setActive((prev) => !prev);
      } else if (e.key === "Escape") {
        setActive(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDesktop]);

  useEffect(() => {
    if (active) {
      document.documentElement.dataset.xray = "active";
    } else {
      delete document.documentElement.dataset.xray;
      setInspected(null);
    }

    return () => {
      delete document.documentElement.dataset.xray;
    };
  }, [active]);

  const inspectAtPointer = useCallback(() => {
    rafRef.current = null;
    const pos = pointerRef.current;
    if (!pos) return;

    const el = document.elementFromPoint(pos.x, pos.y) as HTMLElement | null;
    if (
      !el ||
      el === document.documentElement ||
      el === document.body ||
      el.closest("[data-xray-ignore]")
    ) {
      setInspected(null);
      return;
    }

    setInspected(readElementMetrics(el));
  }, []);

  useEffect(() => {
    if (!active) return;

    const scheduleInspect = () => {
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(inspectAtPointer);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
      scheduleInspect();
    };

    const handleScroll = () => {
      if (pointerRef.current) {
        scheduleInspect();
      }
    };

    const handleMouseLeave = () => {
      setInspected(null);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mouseleave", handleMouseLeave);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [active, inspectAtPointer]);

  if (!isDesktop) return null;

  const hasPadding =
    inspected &&
    (inspected.padding.top > 0 ||
      inspected.padding.right > 0 ||
      inspected.padding.bottom > 0 ||
      inspected.padding.left > 0);

  const hasMargin =
    inspected &&
    (inspected.margin.top > 0 ||
      inspected.margin.right > 0 ||
      inspected.margin.bottom > 0 ||
      inspected.margin.left > 0);

  const badgeAbove = inspected ? inspected.rect.top > 28 : true;

  return (
    <>
      {/* Top-Right Inspect Toggle Pill */}
      <button
        type="button"
        data-xray-ignore
        onClick={() => setActive((prev) => !prev)}
        aria-pressed={active}
        title="Toggle X-Ray Layout Inspector (Press X)"
        className={`fixed top-5 right-5 z-[9990] hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-google_sans font-medium tracking-wide border backdrop-blur-md transition-all duration-300 shadow-xs ${
          active
            ? "bg-gunmetal text-soft-linen border-sky-surge/60 shadow-lg"
            : "bg-soft-linen/80 text-gunmetal/80 border-khaki-beige/35 hover:border-gunmetal/40 hover:text-gunmetal"
        }`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
            active
              ? "bg-sky-surge shadow-[0_0_8px_#5db7de]"
              : "bg-khaki-beige"
          }`}
        />
        <span>{active ? "X-Ray On" : "Inspect"}</span>
        <kbd
          className={`px-1.5 py-0.5 text-[10px] font-mono rounded border leading-none ${
            active
              ? "bg-white/10 text-soft-linen/80 border-white/15"
              : "bg-gunmetal/5 text-gunmetal/60 border-khaki-beige/30"
          }`}
        >
          X
        </kbd>
      </button>

      {/* Architectural 12-Column Grid Overlay */}
      <AnimatePresence>
        {active && (
          <motion.div
            data-xray-ignore
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none fixed inset-0 z-[9980]"
          >
            <div className="h-full max-w-5xl mx-auto px-5 md:px-8 lg:px-0">
              <div className="grid grid-cols-12 gap-4 h-full border-x border-sky-surge/25">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-full border-x border-sky-surge/10 bg-sky-surge/[0.02]"
                  />
                ))}
              </div>
            </div>
            <div className="fixed top-5 left-5 px-2.5 py-1 rounded-md bg-gunmetal/90 text-soft-linen/80 text-[10px] font-mono tracking-wider uppercase border border-khaki-beige/20">
              max-w-5xl · 12-col blueprint
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Box-Model Highlight Overlays */}
      {active && inspected && (
        <div
          data-xray-ignore
          className="pointer-events-none fixed inset-0 z-[9985]"
        >
          {/* Margin Box */}
          {hasMargin && (
            <div
              className="fixed border border-dashed border-khaki-beige/60 bg-khaki-beige/10"
              style={{
                top: inspected.rect.top - inspected.margin.top,
                left: inspected.rect.left - inspected.margin.left,
                width:
                  inspected.rect.width +
                  inspected.margin.left +
                  inspected.margin.right,
                height:
                  inspected.rect.height +
                  inspected.margin.top +
                  inspected.margin.bottom,
              }}
            />
          )}

          {/* Element Border / Padding Box */}
          <div
            className="fixed border border-sky-surge bg-sky-surge/10 transition-[top,left,width,height] duration-75 ease-out"
            style={{
              top: inspected.rect.top,
              left: inspected.rect.left,
              width: inspected.rect.width,
              height: inspected.rect.height,
            }}
          >
            {/* Inner Content Box */}
            {hasPadding && (
              <div
                className="absolute border border-dashed border-sky-surge/50 bg-soft-linen/10"
                style={{
                  top: inspected.padding.top,
                  right: inspected.padding.right,
                  bottom: inspected.padding.bottom,
                  left: inspected.padding.left,
                }}
              />
            )}

            {/* Element Tag + Dimension Pill */}
            <div
              className={`absolute left-0 px-2 py-0.5 rounded bg-gunmetal text-soft-linen text-[10px] font-mono whitespace-nowrap shadow-md flex items-center gap-1.5 ${
                badgeAbove ? "-top-6" : "top-1 left-1"
              }`}
            >
              <span className="text-sky-surge font-semibold">
                {inspected.label ?? `<${inspected.tag}>`}
              </span>
              <span className="text-soft-linen/60">·</span>
              <span className="tabular-nums">
                {Math.round(inspected.rect.width)} ×{" "}
                {Math.round(inspected.rect.height)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Spec HUD */}
      <AnimatePresence>
        {active && (
          <motion.aside
            data-xray-ignore
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed bottom-5 left-5 z-[9990] w-[300px] rounded-2xl bg-gunmetal/95 text-soft-linen backdrop-blur-md border border-khaki-beige/25 shadow-2xl p-4 font-google_sans"
          >
            {inspected ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-khaki-beige/20">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-sky-surge shrink-0" />
                    <span className="text-xs font-mono font-semibold text-soft-linen truncate">
                      {inspected.label
                        ? `${inspected.label} (${inspected.tag})`
                        : `<${inspected.tag}>`}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-soft-linen/60 tabular-nums shrink-0">
                    {Math.round(inspected.rect.width)}×
                    {Math.round(inspected.rect.height)}
                  </span>
                </div>

                {inspected.note && (
                  <div className="rounded-lg bg-sky-surge/15 border border-sky-surge/30 px-2.5 py-2 text-[11px] leading-relaxed text-soft-linen/95">
                    <span className="text-sky-surge font-mono uppercase tracking-wider text-[9px] block mb-0.5">
                      Engineering Note
                    </span>
                    {inspected.note}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
                  <div>
                    <div className="text-[9px] font-mono uppercase tracking-wider text-khaki-beige">
                      Typography
                    </div>
                    <div className="text-soft-linen/90 truncate">
                      {inspected.fontFamily} · {inspected.fontSize} /{" "}
                      {inspected.fontWeight}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] font-mono uppercase tracking-wider text-khaki-beige">
                      Layout
                    </div>
                    <div className="text-soft-linen/90 truncate font-mono">
                      {inspected.display}
                      {inspected.gap ? ` · gap ${inspected.gap}` : ""}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] font-mono uppercase tracking-wider text-khaki-beige">
                      Padding / Radius
                    </div>
                    <div className="text-soft-linen/90 font-mono truncate">
                      {formatSides(inspected.padding)} · r:{inspected.radius}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] font-mono uppercase tracking-wider text-khaki-beige">
                      Color
                    </div>
                    <div className="flex items-center gap-1.5 text-soft-linen/90 font-mono truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/25 shrink-0"
                        style={{ backgroundColor: inspected.color }}
                      />
                      <span className="truncate">
                        {inspected.backgroundColor ?? inspected.color}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sky-surge animate-pulse" />
                  <span className="text-xs font-semibold tracking-wide">
                    X-Ray Inspector Active
                  </span>
                </div>
                <p className="text-[11px] text-soft-linen/70 leading-relaxed">
                  Hover any element to inspect its box model, typography,
                  spacing, and behind-the-scenes engineering notes.
                </p>
              </div>
            )}

            <div className="mt-3 pt-2 border-t border-khaki-beige/15 flex items-center justify-between text-[10px] font-mono text-soft-linen/50">
              <span>blue: padding · sand: margin</span>
              <span>ESC to exit</span>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
