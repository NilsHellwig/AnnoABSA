// Selecting phrases (aspect and opinion terms) in the text.
import { IMPLICIT, POSITION_KEYS, type PhraseField, type Span, type Tuple } from "../types";

const PUNCTUATION = ".,;:!?¡¿\"'`´‘’“”„«»()[]{}";
const isPunctuation = (char: string): boolean => PUNCTUATION.includes(char);
const isWhitespace = (char: string): boolean => /\s/.test(char);

/** A selection in the phrase popup: start is clicked first, then end. */
export interface Selection {
  start: number | null;
  end: number | null;
  implicit: boolean;
}

export const emptySelection = (implicit = false): Selection => ({ start: null, end: null, implicit });

export const isComplete = (selection: Selection): selection is Selection & Span =>
  selection.start !== null && selection.end !== null;

export const phraseAt = (text: string, span: Span): string => text.substring(span.start, span.end + 1);

/** The token around `index`, delimited by whitespace and punctuation. */
export function tokenAt(text: string, index: number): Span {
  if (index < 0 || index >= text.length) return { start: index, end: index };
  const isBoundary = (char: string) => isWhitespace(char) || isPunctuation(char);
  let start = index;
  let end = index;
  while (start > 0 && !isBoundary(text[start - 1])) start--;
  while (end < text.length - 1 && !isBoundary(text[end + 1])) end++;
  return { start, end };
}

/**
 * Next selection after a click on the character at `index`: the first click sets the start, a second
 * click at or after the start sets the end, any further click starts a new selection.
 * With `snapToToken`, the start and end are extended to the token boundaries.
 */
export function clickSelection(selection: Selection, index: number, text: string, snapToToken: boolean): Selection {
  const target = snapToToken ? tokenAt(text, index) : { start: index, end: index };
  if (selection.start !== null && selection.end === null && index >= selection.start) {
    return { ...selection, end: target.end };
  }
  return { ...selection, start: target.start, end: null };
}

/**
 * The span without surrounding whitespace and, if `removePunctuation`, surrounding punctuation.
 * The result is empty (end < start) if nothing remains.
 */
export function cleanSpan(text: string, span: Span, removePunctuation: boolean): Span {
  const strip = (char: string) => isWhitespace(char) || (removePunctuation && isPunctuation(char));
  let { start, end } = span;
  while (start <= end && strip(text[start])) start++;
  while (end >= start && strip(text[end])) end--;
  return { start, end };
}

/** Where the phrase of `field` is in the text: its stored positions if they match, else its first occurrence. */
export function locatePhrase(text: string, tuple: Tuple, field: PhraseField): Span | null {
  const phrase = tuple[field];
  if (!phrase || phrase === IMPLICIT) return null;
  const keys = POSITION_KEYS[field];
  const start = tuple[keys.start];
  const end = tuple[keys.end];
  if (start != null && end != null && phraseAt(text, { start, end }) === phrase) return { start, end };
  const index = text.indexOf(phrase);
  return index === -1 ? null : { start: index, end: index + phrase.length - 1 };
}

/** The value chosen for a phrase field: the phrase (or IMPLICIT) and its position, if it has one. */
export interface PhraseValue {
  phrase: string;
  span: Span | null;
}

/** Sets phrase fields of a tuple; with `savePositions` their positions are set or removed as well. */
export function setPhrases<T extends Tuple>(
  tuple: T,
  values: Partial<Record<PhraseField, PhraseValue>>,
  savePositions: boolean,
): T {
  const result: Tuple = { ...tuple };
  for (const [field, value] of Object.entries(values) as [PhraseField, PhraseValue][]) {
    result[field] = value.phrase;
    if (!savePositions) continue;
    const keys = POSITION_KEYS[field];
    if (value.span) {
      result[keys.start] = value.span.start;
      result[keys.end] = value.span.end;
    } else {
      delete result[keys.start];
      delete result[keys.end];
    }
  }
  return result as T;
}

export const truncate = (text: string | undefined, maxLength = 20): string => {
  const trimmed = (text ?? "").trim();
  return trimmed.length <= maxLength ? trimmed : trimmed.substring(0, maxLength) + "...";
};
