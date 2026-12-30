"use client";

import Image, { type ImageProps } from "next/image";
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { cx } from "@/lib/utils";

/**
 * Day / night lighting. Photos follow the visitor's clock: by day they show as shot, after sunset the
 * room dims and the lamps come on. One shared setting, so every photo on the page changes together;
 * the toggle lets a visitor preview the other mode.
 */
export type Mode = "day" | "night";
const NIGHT_FROM = 18.5; // 6:30 pm
const NIGHT_TO = 6; // 6:00 am

let override: Mode | null = null;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function byClock(): Mode {
  const d = new Date();
  const h = d.getHours() + d.getMinutes() / 60;
  return h >= NIGHT_FROM || h < NIGHT_TO ? "night" : "day";
}
const current = () => override ?? byClock();
function subscribe(fn: () => void) {
  listeners.add(fn);
  timer ??= setInterval(() => listeners.forEach((l) => l()), 60_000);
  return () => {
    listeners.delete(fn);
    if (!listeners.size) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}
export function setMode(m: Mode | null) {
  override = m;
  listeners.forEach((l) => l());
}
export const useDayNight = (): Mode => useSyncExternalStore(subscribe, current, () => "day");

/** Where a lamp sits in the photo (centre x / y and reach, all in % of the photo). */
export type Light = { x: number; y: number; rx: number; ry: number };

/**
 * A photo that changes with the time of day. With `nightSrc` it cross-fades to a real lights-on photo;
 * without one, the room is dimmed and each lamp in `lights` glows, lighting the area around it.
 */
export function DayNightImage({ lights = [], nightSrc, className, alt, ...img }: ImageProps & { lights?: Light[]; nightSrc?: string }) {
  const night = useDayNight() === "night";
  const fade = cx("pointer-events-none absolute inset-0 transition-opacity duration-[1800ms] ease-lux motion-reduce:transition-none", night ? "opacity-100" : "opacity-0");
  // The dimming layer is cut away around each lamp, so what the lamp lights stays bright.
  const holes = lights.map((l) => `radial-gradient(ellipse ${l.rx}% ${l.ry}% at ${l.x}% ${l.y}%, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.5) 48%, #000 100%)`).join(", ");
  const glow = lights.map((l) => `radial-gradient(ellipse ${l.rx * 0.9}% ${l.ry * 0.9}% at ${l.x}% ${l.y}%, rgba(255,196,120,0.55) 0%, rgba(255,180,100,0.22) 45%, rgba(255,180,100,0) 100%)`).join(", ");

  return (
    <>
      <Image alt={alt} className={className} {...img} />
      {nightSrc ? (
        <Image alt="" aria-hidden className={cx(className, fade)} {...img} src={nightSrc} priority={false} />
      ) : (
        <>
          <span
            aria-hidden
            className={cx(fade, "bg-[#4b5578] mix-blend-multiply")}
            style={holes ? { maskImage: holes, WebkitMaskImage: holes, maskComposite: "intersect", WebkitMaskComposite: "source-in" } : undefined}
          />
          {glow && <span aria-hidden className={cx(fade, "mix-blend-soft-light")} style={{ backgroundImage: glow }} />}
        </>
      )}
    </>
  );
}

/** Small sun / moon switch to preview the other lighting. */
export function DayNightToggle({ className }: { className?: string }) {
  const mode = useDayNight();
  return (
    <div role="group" aria-label="Lighting" className={cx("inline-flex items-center rounded-full bg-ivory/85 p-1 text-ink shadow-[0_10px_30px_-14px_rgba(43,40,37,0.5)] backdrop-blur", className)}>
      {(["day", "night"] as Mode[]).map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={mode === m}
          onClick={() => setMode(m)}
          className={cx(
            "flex h-8 items-center gap-1.5 rounded-full px-3 text-[0.62rem] tracking-[0.2em] uppercase transition-colors duration-500 cursor-pointer",
            mode === m ? "bg-ink text-ivory" : "hover:bg-stone-100",
          )}
        >
          {m === "day" ? <Sun size={13} strokeWidth={1.5} /> : <Moon size={13} strokeWidth={1.5} />}
          {m}
        </button>
      ))}
    </div>
  );
}
