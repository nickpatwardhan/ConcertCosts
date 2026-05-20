"use client";

import { useLayoutEffect, useState } from "react";

const STORAGE_KEY = "concert-costs-theme";

const RECOMMENDED = [
  "light",
  "dark",
  "cupcake",
  "synthwave",
  "forest",
  "dracula",
] as const;

const MORE = [
  "bumblebee",
  "emerald",
  "corporate",
  "retro",
  "cyberpunk",
  "valentine",
  "garden",
  "aqua",
  "lofi",
  "pastel",
  "fantasy",
  "wireframe",
  "black",
  "luxury",
  "night",
  "coffee",
  "winter",
  "dim",
  "nord",
  "sunset",
] as const;

const ALL = [...RECOMMENDED, ...MORE] as readonly string[];

function readStoredTheme(): string {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved && ALL.includes(saved) ? saved : "light";
}

export function ThemeSelector({ className }: { className?: string }) {
  const [theme, setTheme] = useState(() => readStoredTheme());

  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  function handleChange(next: string) {
    setTheme(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    window.dispatchEvent(new Event("theme-change"));
  }

  return (
    <label className={`form-control w-full max-w-xs ${className ?? ""}`}>
      <span className="label py-0">
        <span className="label-text text-xs opacity-80">Theme</span>
      </span>
      <select
        className="select select-bordered select-sm w-full"
        value={theme}
        onChange={(e) => handleChange(e.target.value)}
        aria-label="Choose daisyUI theme"
      >
        <optgroup label="Recommended">
          {RECOMMENDED.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </optgroup>
        <optgroup label="More themes">
          {MORE.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </optgroup>
      </select>
    </label>
  );
}
