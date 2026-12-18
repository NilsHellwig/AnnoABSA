import { BackspaceIcon, CopyIcon, SparkleIcon } from "@phosphor-icons/react";
import { colorOf } from "../lib/colors";
import { truncate } from "../lib/phrases";
import type { Annotation, PhraseField, SentimentElement } from "../types";
import { Card, CardTitle, OptionSelect } from "./ui";

interface AnnotationListProps {
  annotations: Annotation[];
  elements: SentimentElement[];
  categories: string[];
  polarities: string[];
  isDark: boolean;
  onEditPhrase: (index: number, field: PhraseField) => void;
  onChange: (index: number, element: "aspect_category" | "sentiment_polarity", value: string) => void;
  onDuplicate: (index: number) => void;
  onDelete: (index: number) => void;
  onDeleteAll: () => void;
}

export function AnnotationList({ annotations, onDeleteAll, ...rowProps }: AnnotationListProps) {
  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <CardTitle>Added annotations ({annotations.length})</CardTitle>
        {annotations.length > 0 && (
          <button
            onClick={onDeleteAll}
            className="px-3 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            Delete all annotations ({annotations.length})
            <div className="bg-red-50/30 px-2 py-1 rounded-lg border text-center">
              <BackspaceIcon size={20} />
            </div>
          </button>
        )}
      </div>

      {annotations.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-center py-8">No annotations available</p>
      ) : (
        <div className="space-y-3">
          {annotations.map((annotation, index) => (
            <AnnotationRow key={index} annotation={annotation} index={index} {...rowProps} />
          ))}
        </div>
      )}
    </Card>
  );
}

type AnnotationRowProps = Omit<AnnotationListProps, "annotations" | "onDeleteAll"> & {
  annotation: Annotation;
  index: number;
};

const PHRASE_CLASS =
  "flex-1 p-2 border border-gray-200 dark:border-gray-600 rounded-sm bg-white dark:bg-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-600 text-sm text-gray-900 dark:text-gray-100";
const SELECT_CLASS =
  "flex-1 p-2 border border-gray-200 dark:border-gray-600 rounded-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 cursor-pointer";

function AnnotationRow(props: AnnotationRowProps) {
  const { annotation, index, elements, categories, polarities, isDark } = props;
  const shows = (element: SentimentElement) => elements.includes(element);
  const rowClass = annotation.isLLMGenerated
    ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700"
    : "bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600";

  const phrase = (field: PhraseField, testId: string) => (
    <div data-testid={testId} className={PHRASE_CLASS} onClick={() => props.onEditPhrase(index, field)}>
      <span className="truncate">{truncate(annotation[field]) || "Select phrase"}</span>
    </div>
  );

  return (
    <div data-testid="annotation-item" className={`border rounded-lg p-3 flex items-center gap-3 ${rowClass}`}>
      {/* Sparkle marks LLM suggestions; a transparent one keeps the rows aligned */}
      <SparkleIcon
        size={16}
        weight="fill"
        color={annotation.isLLMGenerated ? (isDark ? "white" : "black") : "#00000000"}
      />
      <div className={`w-6 h-6 rounded-full ${colorOf(annotation.colorIndex).dotClass} shrink-0`}></div>
      {shows("aspect_term") && phrase("aspect_term", "annotation-item-aspect-term")}
      {shows("opinion_term") && phrase("opinion_term", "annotation-item-opinion-term")}
      {shows("aspect_category") && (
        <OptionSelect
          testId="annotation-item-category"
          value={annotation.aspect_category ?? ""}
          options={categories}
          onChange={(value) => props.onChange(index, "aspect_category", value)}
          className={SELECT_CLASS}
        />
      )}
      {shows("sentiment_polarity") && (
        <OptionSelect
          testId="annotation-item-polarity"
          value={annotation.sentiment_polarity ?? ""}
          options={polarities}
          onChange={(value) => props.onChange(index, "sentiment_polarity", value)}
          className={SELECT_CLASS}
        />
      )}
      <button
        onClick={() => props.onDuplicate(index)}
        className="flex justify-center items-center w-8 h-8 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 rounded-sm shrink-0 border border-blue-200 dark:border-blue-800"
        title="Duplicate"
      >
        <CopyIcon size={16} />
      </button>
      <button
        onClick={() => props.onDelete(index)}
        className="w-8 h-8 bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 rounded-sm shrink-0 border border-red-200 dark:border-red-800"
        title="Delete"
      >
        🗑️
      </button>
    </div>
  );
}
