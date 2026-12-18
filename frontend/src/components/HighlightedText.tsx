import { useMemo } from "react";
import { highlightColor } from "../lib/colors";
import { IMPLICIT, PHRASE_FIELDS, POSITION_KEYS, type Annotation } from "../types";

interface Marks {
  aspects: number[];
  opinions: number[];
}

/** For each character: colour indices of the aspect and opinion terms that contain it. */
function markCharacters(text: string, annotations: Annotation[]): Marks[] {
  const marks: Marks[] = Array.from({ length: text.length }, () => ({ aspects: [], opinions: [] }));
  for (const annotation of annotations) {
    for (const field of PHRASE_FIELDS) {
      const { start: startKey, end: endKey } = POSITION_KEYS[field];
      const start = annotation[startKey];
      const end = annotation[endKey];
      if (!annotation[field] || annotation[field] === IMPLICIT || start == null || end == null) continue;
      for (let i = Math.max(start, 0); i <= Math.min(end, text.length - 1); i++) {
        (field === "aspect_term" ? marks[i].aspects : marks[i].opinions).push(annotation.colorIndex);
      }
    }
  }
  return marks;
}

/** The text with the stored positions of the aspect and opinion terms highlighted in their colours. */
export function HighlightedText({ text, annotations }: { text: string; annotations: Annotation[] }) {
  const marks = useMemo(() => markCharacters(text, annotations), [text, annotations]);
  return (
    <>
      {text.split("").map((char, i) => {
        const { aspects, opinions } = marks[i];
        if (aspects.length === 0 && opinions.length === 0) return char;
        return (
          <span key={i} style={highlightColor(aspects, opinions)}>
            {char}
          </span>
        );
      })}
    </>
  );
}
