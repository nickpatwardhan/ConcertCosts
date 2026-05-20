"use client";

import { getChartColors } from "@/lib/chart-colors";
import { useEffect, useState } from "react";

export function useChartColors() {
  const [colors, setColors] = useState(getChartColors);

  useEffect(() => {
    const update = () => setColors(getChartColors());
    update();
    window.addEventListener("theme-change", update);
    return () => window.removeEventListener("theme-change", update);
  }, []);

  return colors;
}
