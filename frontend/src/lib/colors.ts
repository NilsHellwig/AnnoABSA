// Colours of the annotations: a dot in the list and the highlighting of their phrases in the text.
import type { Annotation, Tuple } from "../types";

type Rgb = [number, number, number];

interface Color {
  name: string;
  /** Tailwind class of the dot in the list (written out in full so that Tailwind generates it). */
  dotClass: string;
  aspectRgb: Rgb;
  opinionRgb: Rgb;
}

export const PALETTE: Color[] = [
  { name: "purple", dotClass: "bg-purple-400", aspectRgb: [196, 141, 255], opinionRgb: [233, 213, 255] },
  { name: "emerald", dotClass: "bg-emerald-400", aspectRgb: [52, 211, 153], opinionRgb: [167, 243, 208] },
  { name: "orange", dotClass: "bg-orange-400", aspectRgb: [251, 146, 60], opinionRgb: [254, 215, 170] },
  { name: "pink", dotClass: "bg-pink-400", aspectRgb: [244, 114, 182], opinionRgb: [251, 207, 232] },
  { name: "cyan", dotClass: "bg-cyan-400", aspectRgb: [34, 211, 238], opinionRgb: [165, 243, 252] },
  { name: "amber", dotClass: "bg-amber-400", aspectRgb: [251, 191, 36], opinionRgb: [253, 230, 138] },
  { name: "teal", dotClass: "bg-teal-400", aspectRgb: [45, 212, 191], opinionRgb: [153, 246, 228] },
  { name: "indigo", dotClass: "bg-indigo-400", aspectRgb: [129, 140, 248], opinionRgb: [196, 181, 253] },
  { name: "lime", dotClass: "bg-lime-400", aspectRgb: [163, 230, 53], opinionRgb: [217, 249, 157] },
  { name: "rose", dotClass: "bg-rose-400", aspectRgb: [251, 113, 133], opinionRgb: [253, 164, 175] },
  { name: "violet", dotClass: "bg-violet-400", aspectRgb: [167, 139, 250], opinionRgb: [221, 214, 254] },
  { name: "fuchsia", dotClass: "bg-fuchsia-400", aspectRgb: [232, 121, 249], opinionRgb: [245, 208, 254] },
  { name: "sky", dotClass: "bg-sky-400", aspectRgb: [96, 165, 250], opinionRgb: [186, 230, 253] },
  { name: "red", dotClass: "bg-red-400", aspectRgb: [248, 113, 113], opinionRgb: [254, 202, 202] },
  { name: "yellow", dotClass: "bg-yellow-400", aspectRgb: [250, 204, 21], opinionRgb: [254, 240, 138] },
  { name: "green", dotClass: "bg-green-400", aspectRgb: [74, 222, 128], opinionRgb: [187, 247, 208] },
  { name: "slate", dotClass: "bg-slate-400", aspectRgb: [148, 163, 184], opinionRgb: [226, 232, 240] },
  { name: "zinc", dotClass: "bg-zinc-400", aspectRgb: [161, 161, 170], opinionRgb: [228, 228, 231] },
  { name: "blue", dotClass: "bg-blue-400", aspectRgb: [96, 165, 250], opinionRgb: [191, 219, 254] },
  { name: "stone", dotClass: "bg-stone-400", aspectRgb: [168, 162, 158], opinionRgb: [231, 229, 228] },
  { name: "neutral", dotClass: "bg-neutral-400", aspectRgb: [163, 163, 163], opinionRgb: [229, 229, 229] },
  { name: "gray", dotClass: "bg-gray-400", aspectRgb: [156, 163, 175], opinionRgb: [229, 231, 235] },
  { name: "red-dark", dotClass: "bg-red-500", aspectRgb: [239, 68, 68], opinionRgb: [252, 165, 165] },
  { name: "orange-dark", dotClass: "bg-orange-500", aspectRgb: [249, 115, 22], opinionRgb: [253, 186, 116] },
  { name: "emerald-dark", dotClass: "bg-emerald-500", aspectRgb: [16, 185, 129], opinionRgb: [110, 231, 183] },
];

export const colorOf = (colorIndex: number): Color => PALETTE[colorIndex % PALETTE.length];

/** A random colour that is not in `used`, or any random colour if all are used. */
export function pickColorIndex(used: Set<number>): number {
  const free = PALETTE.map((_, i) => i).filter((i) => !used.has(i));
  const candidates = free.length > 0 ? free : PALETTE.map((_, i) => i);
  return candidates[Math.floor(Math.random() * candidates.length)];
}

/** Gives each tuple a colour that differs from those of `existing` and of each other (as long as possible). */
export function withColors(tuples: (Tuple & { colorIndex?: number })[], existing: Annotation[] = []): Annotation[] {
  const used = new Set(existing.map((a) => a.colorIndex));
  return tuples.map((tuple) => {
    const colorIndex = tuple.colorIndex ?? pickColorIndex(used);
    used.add(colorIndex);
    return { ...tuple, colorIndex };
  });
}

const ASPECT_ALPHA = 0.7;
const OPINION_ALPHA = 0.5;

const mean = (colors: Rgb[], weights: number[]): Rgb => {
  const total = weights.reduce((a, b) => a + b, 0);
  return [0, 1, 2].map((c) => Math.round(colors.reduce((sum, rgb, i) => sum + rgb[c] * weights[i], 0) / total)) as Rgb;
};

/**
 * Background of a character that is part of the given aspect and opinion terms (colour indices).
 * Aspect terms are stronger than opinion terms; overlapping phrases mix their colours.
 */
export function highlightColor(
  aspectColors: number[],
  opinionColors: number[],
): { backgroundColor: string; opacity?: number } {
  const aspects = aspectColors.map((i) => colorOf(i).aspectRgb);
  const opinions = opinionColors.map((i) => colorOf(i).opinionRgb);
  if (aspects.length > 0 && opinions.length > 0) {
    const weights = [...aspects.map(() => ASPECT_ALPHA), ...opinions.map(() => OPINION_ALPHA)];
    const [r, g, b] = mean([...aspects, ...opinions], weights);
    return { backgroundColor: `rgb(${r}, ${g}, ${b})`, opacity: 0.9 };
  }
  const colors = aspects.length > 0 ? aspects : opinions;
  const alpha = aspects.length > 0 ? ASPECT_ALPHA : OPINION_ALPHA;
  const [r, g, b] = mean(
    colors,
    colors.map(() => 1),
  );
  return { backgroundColor: `rgba(${r}, ${g}, ${b}, ${alpha})` };
}
