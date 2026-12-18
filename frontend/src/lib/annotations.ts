// Operations on the tuples of the current item.
import { IMPLICIT, PHRASE_FIELDS, POSITION_KEYS, type Annotation, type SentimentElement, type Tuple } from "../types";
import { pickColorIndex, withColors } from "./colors";

const isFilled = (value: unknown): boolean => typeof value === "string" && value.trim() !== "";

/** All annotated elements of the tuple are filled. */
export const isCompleteTuple = (tuple: Tuple, elements: SentimentElement[]): boolean =>
  elements.every((element) => isFilled(tuple[element]));

/** At least one annotated element of the tuple is filled. */
export const isStartedTuple = (tuple: Tuple, elements: SentimentElement[]): boolean =>
  elements.some((element) => isFilled(tuple[element]));

const isDuplicate = (tuple: Tuple, others: Tuple[], elements: SentimentElement[]): boolean =>
  others.some((other) => elements.every((element) => (other[element] ?? "") === (tuple[element] ?? "")));

/**
 * The tuple reduced to the annotated elements (in their configured order) and, if `withPositions`,
 * the positions of its explicit phrases.
 */
export function toStoredTuple(tuple: Tuple, elements: SentimentElement[], withPositions: boolean): Tuple {
  const result: Tuple = {};
  for (const element of elements) result[element] = tuple[element];
  if (!withPositions) return result;
  for (const field of PHRASE_FIELDS) {
    const { start, end } = POSITION_KEYS[field];
    if (elements.includes(field) && tuple[field] !== IMPLICIT && tuple[start] != null && tuple[end] != null) {
      result[start] = tuple[start];
      result[end] = tuple[end];
    }
  }
  return result;
}

/** The tuples as sent to the backend (without the display colour). */
export const toTuples = (annotations: Annotation[]): Tuple[] => annotations.map(({ colorIndex, ...tuple }) => tuple);

export const tuplesChanged = (before: Tuple[], after: Tuple[]): boolean =>
  JSON.stringify(before) !== JSON.stringify(after);

export function addTuple(annotations: Annotation[], tuple: Tuple): Annotation[] {
  return [...annotations, ...withColors([tuple], annotations)];
}

/** Inserts a copy (as the annotator's own tuple, with a new colour) after the tuple at `index`. */
export function duplicateAt(annotations: Annotation[], index: number): Annotation[] {
  const used = new Set(annotations.map((a) => a.colorIndex));
  const copy = { ...annotations[index], isLLMGenerated: false, colorIndex: pickColorIndex(used) };
  return [...annotations.slice(0, index + 1), copy, ...annotations.slice(index + 1)];
}

export const removeAt = (annotations: Annotation[], index: number): Annotation[] =>
  annotations.filter((_, i) => i !== index);

export const updateAt = (annotations: Annotation[], index: number, update: (a: Annotation) => Annotation) =>
  annotations.map((annotation, i) => (i === index ? update(annotation) : annotation));

/** Appends the LLM's suggestions that are not in the list yet, marked as generated. */
export function appendSuggestions(
  annotations: Annotation[],
  suggestions: Tuple[],
  elements: SentimentElement[],
): Annotation[] {
  const accepted: Tuple[] = [];
  for (const suggestion of suggestions) {
    const tuple = { ...toStoredTuple(suggestion, elements, true), isLLMGenerated: true };
    if (!isDuplicate(tuple, [...annotations, ...accepted], elements)) accepted.push(tuple);
  }
  return accepted.length > 0 ? [...annotations, ...withColors(accepted, annotations)] : annotations;
}
