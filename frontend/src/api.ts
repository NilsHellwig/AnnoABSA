// Client for the AnnoABSA backend (main.py).
import type { SentimentElement, Settings, Item, Tuple } from "./types";

export const BACKEND_URL: string = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

/** A failed request; `message` is the backend's error detail or a description of the network error. */
export class ApiError extends Error {}

export const isAbortError = (error: unknown): boolean => error instanceof Error && error.name === "AbortError";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BACKEND_URL}${path}`, init);
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ApiError(`Cannot reach the backend at ${BACKEND_URL}`);
  }
  if (!response.ok) throw new ApiError(await errorDetail(response));
  return response.json();
}

async function errorDetail(response: Response): Promise<string> {
  try {
    const body = await response.json();
    return typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
  } catch {
    return `${response.status} ${response.statusText}`;
  }
}

const post = <T>(path: string, body: unknown): Promise<T> =>
  request<T>(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export async function fetchSettings(): Promise<Settings> {
  const s = await request<Record<string, any>>("/settings");
  return {
    sentimentElements: s["sentiment elements"] as SentimentElement[],
    sentimentPolarities: s["sentiment_polarity options"],
    allowImplicitAspectTerm: s["implicit_aspect_term_allowed"] === true,
    allowImplicitOpinionTerm: s["implicit_opinion_term_allowed"] === true,
    autoCleanPhrases: s["auto_clean_phrases"] !== false,
    savePhrasePositions: s["save_phrase_positions"] !== false,
    clickOnToken: s["click_on_token"] !== false,
    storeTime: s["store_time"] === true,
    showAvgAnnotationTime: s["display_avg_annotation_time"] === true,
    enablePrePrediction: s["enable_pre_prediction"] === true,
    disableAiAutomaticPrediction: s["disable_ai_automatic_prediction"] === true,
    annotationGuideline: s["annotation_guideline"] || null,
    currentIndex: s["current_index"],
    totalCount: s["total_count"],
    sessionId: s["session_id"] || null,
    version: s["version"] || null,
  };
}

export async function fetchItem(index: number): Promise<Item> {
  const data = await request<Record<string, any>>(`/data/${index}`);
  return {
    text: data.text || "",
    translation: data.translation || "",
    aspectCategories: data.aspect_category_list || [],
    annotations: parseLabel(data.label),
  };
}

/** The backend sends the stored tuples as a JSON string ("" if there are none). */
function parseLabel(label: unknown): Tuple[] {
  if (typeof label !== "string" || label === "") return [];
  try {
    const parsed = JSON.parse(label);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const saveAnnotations = (index: number, tuples: Tuple[]): Promise<unknown> =>
  post(`/annotations/${index}`, { name: "annotations", value: tuples });

/** Records how long the annotator worked on the item and whether the annotations changed. */
export const saveTiming = (index: number, duration: number, change: boolean): Promise<unknown> =>
  post(`/timing/${index}`, { duration, change });

export async function fetchAvgAnnotationTime(): Promise<number> {
  const data = await request<{ avg_annotation_time?: number }>("/avg-annotation-time");
  return data.avg_annotation_time || 0;
}

/** Tuples suggested by the LLM for the item; may contain fields that are not annotated. */
export const fetchAIPrediction = (index: number, signal: AbortSignal): Promise<Tuple[]> =>
  request<Tuple[]>(`/ai_prediction/${index}`, { signal });
