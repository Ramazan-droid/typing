import type { CSSProperties } from "react";
import { ROWS, fingerOf } from "@/lib/learn";

type Props = {
  colors?: boolean;
  next?: string; // key to light up
  wrong?: string | null; // key just pressed by mistake
  hit?: { ch: string; n: number } | null; // key just pressed correctly
  focusFinger?: string | null; // dim every other finger
};

export default function KeyboardMap({ colors = true, next, wrong, hit, focusFinger }: Props) {
  const cell = (k: string) => {
    const f = fingerOf(k);
    const cls = ["key"];
    if (colors) cls.push("col");
    if (k === "f" || k === "j") cls.push("bump");
    if (k === " ") cls.push("space");
    if (next === k) cls.push("next");
    if (wrong === k) cls.push("wrong");
    if (hit?.ch === k) cls.push("hit");
    if (focusFinger && f?.id !== focusFinger) cls.push("dim");
    return (
      // The changing key remounts the pressed key so its animation replays.
      <div key={`${k}-${hit?.ch === k ? hit.n : 0}`} className={cls.join(" ")} style={{ "--h": f?.hue ?? 0 } as CSSProperties}>
        {k === " " ? "space" : k.toUpperCase()}
      </div>
    );
  };

  return (
    <div className="kbmap" role="img" aria-label="Keyboard layout coloured by finger">
      {ROWS.map((row) => (
        <div className="krow" key={row}>
          {row.split("").map(cell)}
        </div>
      ))}
      <div className="krow">{cell(" ")}</div>
    </div>
  );
}
