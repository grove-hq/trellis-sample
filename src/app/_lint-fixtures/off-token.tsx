// Lint fixtures for the UI-tokens trial: one case per line, labelled by data-case.
// Not routed (private folder) and not imported by any page.
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";

// Local stand-ins for the usual class helpers; linters match them by callee name.
function cn(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}
const clsx = cn;
function cva(base: string, config: { variants: Record<string, Record<string, string>> }) {
  return (variant: string) => `${base} ${config.variants.tone[variant] ?? ""}`;
}

export function OffToken({ cond, tone }: { cond: boolean; tone: string }) {
  const variants = cva("p-4", { variants: { tone: { danger: "bg-red-500 p-[13px]" } } }); // l3 cva
  return (
    <div>
      <div data-case="a1" className="bg-red-500" />
      <div data-case="a2" className="text-slate-700/50" />
      <div data-case="b1" className="bg-white" />
      <div data-case="b2" className="text-black" />
      <div data-case="c1" className="bg-[#123456]" />
      <div data-case="c2" className="text-[oklch(0.5_0.2_30)]" />
      <div data-case="c3" className="bg-[red]" />
      <div data-case="d1" className="p-[13px]" />
      <div data-case="d2" className="text-[11px]" />
      <div data-case="d3" className="w-[37rem]" />
      <div data-case="d4" className="mt-[calc(1rem+3px)]" />
      <div data-case="e1" className="w-[var(--sidebar-width)]" />
      <div data-case="e2" className="bg-(--color-primary)" />
      <div data-case="e3" className="p-[--spacing(3)]" />
      <div data-case="f1" className="z-[60]" />
      <div data-case="f2" className="duration-[260ms]" />
      <div data-case="f3" className="grid-cols-[1fr_2fr]" />
      <div data-case="f4" className="leading-[1.15]" />
      <div data-case="g1" className="data-[state=open]:bg-primary" />
      <div data-case="g2" className="max-[700px]:hidden" />
      <div data-case="h1" className="[padding:13px]" />
      <div data-case="h2" className="[--x:0px]" />
      <div data-case="i1" className="p-13" />
      <div data-case="i2" className="z-10" />
      <div data-case="i3" className="opacity-50" />
      <div data-case="i4" className="duration-150" />
      <div data-case="j1" className="bg-primry" />
      <div data-case="j2" className="flex-centre" />
      <div data-case="k1" style={{ color: "#fff" }} />
      <div data-case="k2" style={{ padding: 13 }} />
      <div data-case="k3" style={{ width: "37px" }} />
      <div data-case="k4" style={{ "--x": "var(--color-primary)" } as CSSProperties} />
      <div data-case="k5" style={{ color: cond ? "#fff" : "#000" }} />
      <div data-case="k6" className="bg-(--x)" style={{ "--x": "#fff" } as CSSProperties} />
      <div data-case="k7" className="w-(--w)" style={{ "--w": "37px" } as CSSProperties} />
      <div data-case="l2" className={cn("bg-red-500", "p-[13px]")} />
      <div data-case="l2b" className={clsx("bg-red-500", cond && "p-[13px]")} />
      <div data-case="l3" className={variants(tone)} />
      <div data-case="l4" className={`bg-red-500 p-[13px] ${tone}`} />
      <div data-case="l5" className={"bg-red-500 " + "p-[13px] " + tone} />
      <svg data-case="m1"><path fill="#fff" stroke="red" /></svg>
      <Button data-case="p1" className="bg-red-500 p-[13px]" />
      <Button data-case="p2" className={`bg-${tone}`} />
      <Button data-case="p3" className="mt-4 w-full" />
      <button data-case="q1" type="button">Raw button</button>
      <div data-case="r1" className="bg-primary text-foreground rounded-md p-4 border-border" />
    </div>
  );
}
