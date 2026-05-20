"use client";

/** Read daisyUI theme colors from CSS variables for Recharts. */
export function getChartColors(): {
  primary: string;
  secondary: string;
  accent: string;
  info: string;
} {
  if (typeof window === "undefined") {
    return {
      primary: "#6366f1",
      secondary: "#a855f7",
      accent: "#22c55e",
      info: "#f97316",
    };
  }
  const style = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => {
    const v = style.getPropertyValue(name).trim();
    if (!v) return fallback;
    if (v.startsWith("oklch")) return v;
    return `oklch(${v})`;
  };
  return {
    primary: read("--p", "#6366f1"),
    secondary: read("--s", "#a855f7"),
    accent: read("--a", "#22c55e"),
    info: read("--in", "#f97316"),
  };
}
