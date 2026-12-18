/** An element of a sentiment tuple, named as in the config and the data file. */
export type SentimentElement = "aspect_term" | "aspect_category" | "sentiment_polarity" | "opinion_term";

/** The elements that are phrases of the text and are selected in the phrase popup. */
export type PhraseField = "aspect_term" | "opinion_term";
export const PHRASE_FIELDS: PhraseField[] = ["aspect_term", "opinion_term"];

/** Value of an implicit aspect or opinion term. */
export const IMPLICIT = "NULL";

/** Keys under which the character positions (inclusive) of a phrase are stored. */
export const POSITION_KEYS = {
  aspect_term: { start: "at_start", end: "at_end" },
  opinion_term: { start: "ot_start", end: "ot_end" },
} as const;

export const ELEMENT_LABELS: Record<SentimentElement, string> = {
  aspect_term: "Aspect term",
  aspect_category: "Aspect category",
  sentiment_polarity: "Sentiment polarity",
  opinion_term: "Opinion term",
};

/** A sentiment tuple as stored in the data file (`label`). */
export interface Tuple {
  aspect_term?: string;
  aspect_category?: string;
  sentiment_polarity?: string;
  opinion_term?: string;
  at_start?: number;
  at_end?: number;
  ot_start?: number;
  ot_end?: number;
  /** Suggested by the LLM and not created by the annotator. */
  isLLMGenerated?: boolean;
}

/** A tuple in the list of the current item, with the colour its phrases are highlighted in. */
export interface Annotation extends Tuple {
  colorIndex: number;
}

/** Character range in the text, both ends inclusive. */
export interface Span {
  start: number;
  end: number;
}

/** Settings sent by the backend (GET /settings). */
export interface Settings {
  sentimentElements: SentimentElement[];
  sentimentPolarities: string[];
  allowImplicitAspectTerm: boolean;
  allowImplicitOpinionTerm: boolean;
  autoCleanPhrases: boolean;
  savePhrasePositions: boolean;
  clickOnToken: boolean;
  storeTime: boolean;
  showAvgAnnotationTime: boolean;
  enablePrePrediction: boolean;
  disableAiAutomaticPrediction: boolean;
  annotationGuideline: string | null;
  /** Index of the first item without annotation (= number of annotated items). */
  currentIndex: number;
  totalCount: number;
  sessionId: string | null;
  version: string | null;
}

/** An item of the data file (GET /data/{index}). */
export interface Item {
  text: string;
  translation: string;
  aspectCategories: string[];
  annotations: Tuple[];
}
