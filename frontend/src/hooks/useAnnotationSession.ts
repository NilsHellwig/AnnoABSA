// State shared with the backend: settings, the current item and its annotations, navigation and saving.
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import * as api from "../api";
import { appendSuggestions, toTuples, tuplesChanged } from "../lib/annotations";
import { withColors } from "../lib/colors";
import type { Annotation, Item, Settings } from "../types";

const DEFAULT_SETTINGS: Settings = {
  sentimentElements: [],
  sentimentPolarities: [],
  allowImplicitAspectTerm: false,
  allowImplicitOpinionTerm: false,
  autoCleanPhrases: true,
  savePhrasePositions: true,
  clickOnToken: true,
  storeTime: false,
  showAvgAnnotationTime: false,
  enablePrePrediction: false,
  disableAiAutomaticPrediction: false,
  annotationGuideline: null,
  currentIndex: 0,
  totalCount: 0,
  sessionId: null,
  version: null,
};

const EMPTY_ITEM: Item = { text: "", translation: "", aspectCategories: [], annotations: [] };

const errorMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** Index to resume at: the first item without annotation, or the last item if all are annotated. */
export const resumeIndex = (settings: Settings): number =>
  settings.totalCount > 0 && settings.currentIndex >= settings.totalCount
    ? settings.totalCount - 1
    : settings.currentIndex;

/** LLM suggestions are requested automatically for an item not annotated yet. */
const shouldAutoPredict = (settings: Settings, index: number, annotations: Annotation[]): boolean =>
  settings.enablePrePrediction &&
  !settings.disableAiAutomaticPrediction &&
  index >= settings.currentIndex &&
  annotations.length === 0;

export interface AnnotationSession {
  settings: Settings;
  error: string | null;
  /** Index of the displayed item (0-based). */
  index: number;
  item: Item;
  annotations: Annotation[];
  setAnnotations: Dispatch<SetStateAction<Annotation[]>>;
  isLoading: boolean;
  isPredicting: boolean;
  avgAnnotationTime: number;
  /** Shows the item at `index` without saving the current one. */
  goTo: (index: number) => Promise<void>;
  /** Saves `annotations` for the current item and moves to the next one. */
  saveAndNext: (annotations: Annotation[]) => Promise<void>;
  /** Requests LLM suggestions for the current item. */
  predict: () => Promise<void>;
}

/** `onItemLoaded` is called whenever another item is shown. */
export function useAnnotationSession(onItemLoaded: () => void): AnnotationSession {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [item, setItem] = useState<Item>(EMPTY_ITEM);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isPredicting, setIsPredicting] = useState(false);
  const [avgAnnotationTime, setAvgAnnotationTime] = useState(0);

  const shownSince = useRef(Date.now());
  const prediction = useRef<AbortController | null>(null);

  /** Loads the settings; null (and an error message) if that fails. */
  async function refreshSettings(): Promise<Settings | null> {
    try {
      const fresh = await api.fetchSettings();
      setSettings(fresh);
      setError(null);
      if (fresh.showAvgAnnotationTime) {
        setAvgAnnotationTime(await api.fetchAvgAnnotationTime().catch(() => 0));
      }
      return fresh;
    } catch (e) {
      setError(errorMessage(e));
      return null;
    }
  }

  function abortPrediction(): void {
    prediction.current?.abort();
    prediction.current = null;
    setIsPredicting(false);
  }

  async function predictFor(target: number, current: Settings): Promise<void> {
    abortPrediction();
    const controller = new AbortController();
    prediction.current = controller;
    setIsPredicting(true);
    try {
      const suggestions = await api.fetchAIPrediction(target, controller.signal);
      setAnnotations((list) => appendSuggestions(list, suggestions, current.sentimentElements));
    } catch (e) {
      if (!api.isAbortError(e)) setError(`AI prediction failed: ${errorMessage(e)}`);
    } finally {
      if (prediction.current === controller) {
        prediction.current = null;
        setIsPredicting(false);
      }
    }
  }

  async function loadItem(target: number, current: Settings): Promise<void> {
    abortPrediction();
    setIsLoading(true);
    try {
      const loaded = await api.fetchItem(target);
      const list = withColors(loaded.annotations);
      setIndex(target);
      setItem(loaded);
      setAnnotations(list);
      shownSince.current = Date.now();
      onItemLoaded();
      if (shouldAutoPredict(current, target, list)) void predictFor(target, current);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setIsLoading(false);
    }
  }

  async function goTo(target: number): Promise<void> {
    await loadItem(target, (await refreshSettings()) ?? settings);
  }

  async function saveAndNext(list: Annotation[]): Promise<void> {
    abortPrediction();
    const tuples = toTuples(list);
    if (settings.storeTime) {
      const duration = (Date.now() - shownSince.current) / 1000;
      // Timings are optional: a failure must not prevent saving the annotations
      await api.saveTiming(index, duration, tuplesChanged(item.annotations, tuples)).catch(() => {});
    }
    try {
      await api.saveAnnotations(index, tuples);
    } catch (e) {
      setError(`Saving failed: ${errorMessage(e)}`);
      return;
    }
    setError(null);
    const current = (await refreshSettings()) ?? settings;
    if (index + 1 < current.totalCount) await loadItem(index + 1, current);
  }

  // Load the settings and the item to resume at (once, also under React.StrictMode)
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      const current = await refreshSettings();
      if (current) await loadItem(resumeIndex(current), current);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    settings,
    error,
    index,
    item,
    annotations,
    setAnnotations,
    isLoading,
    isPredicting,
    avgAnnotationTime,
    goTo,
    saveAndNext,
    predict: () => predictFor(index, settings),
  };
}
