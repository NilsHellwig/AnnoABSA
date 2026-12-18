import { SparkleIcon } from "@phosphor-icons/react";
import type { Annotation } from "../types";
import { HighlightedText } from "./HighlightedText";
import { Card, CardTitle } from "./ui";

interface TextCardProps {
  text: string;
  translation: string;
  annotations: Annotation[];
  /** Show the button that requests LLM suggestions. */
  showAIButton: boolean;
  isPredicting: boolean;
  onPredict: () => void;
  onTextClick: () => void;
}

export function TextCard({
  text,
  translation,
  annotations,
  showAIButton,
  isPredicting,
  onPredict,
  onTextClick,
}: TextCardProps) {
  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <CardTitle>Text to annotate</CardTitle>
        {showAIButton && (
          <button
            data-testid="ai-button"
            onClick={onPredict}
            disabled={isPredicting}
            className="px-3 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors duration-200 border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Get AI predictions"
          >
            {isPredicting ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm">AI thinking...</span>
              </div>
            ) : (
              <span className="flex items-center gap-1 text-sm">
                <SparkleIcon size={16} weight="fill" /> AI
              </span>
            )}
          </button>
        )}
      </div>
      <div
        className="text-xl text-center bg-gray-100 dark:bg-gray-700 p-4 rounded-xl leading-relaxed text-gray-900 dark:text-gray-100 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
        data-testid="annotation-text"
        onClick={onTextClick}
        title="Click to add annotation"
      >
        <HighlightedText text={text} annotations={annotations} />
      </div>

      {translation && (
        <div className="mt-4">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Translation</h3>
          <div className="text-lg text-center bg-blue-50 dark:bg-blue-900/30 p-4 rounded-xl text-gray-700 dark:text-gray-300 italic">
            {translation}
          </div>
        </div>
      )}
    </Card>
  );
}
