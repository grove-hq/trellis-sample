"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

const themes = ["system", "light", "dark"] as const;
type Theme = (typeof themes)[number];
const icons = { system: Monitor, light: Sun, dark: Moon };

function stored(): Theme {
  return themes.find((theme) => theme === localStorage.getItem("theme")) ?? "system";
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

/** Cycles system → light → dark. The script in layout.tsx applies the choice before first paint. */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, stored, () => "system" as const);
  const next = themes[(themes.indexOf(theme) + 1) % themes.length];
  const Icon = icons[theme];

  function choose() {
    if (next === "system") localStorage.removeItem("theme");
    else localStorage.setItem("theme", next);
    const dark = next === "dark" || (next === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    // localStorage fires "storage" only in other tabs, so tell this one too.
    window.dispatchEvent(new StorageEvent("storage"));
  }

  return (
    <Button variant="ghost" size="icon-sm" onClick={choose} aria-label={`Theme: ${theme}. Switch to ${next}.`} title={`Theme: ${theme}`}>
      <Icon />
    </Button>
  );
}
