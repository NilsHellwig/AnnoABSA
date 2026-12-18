import { useState } from "react";
import { ArrowLineRightIcon } from "@phosphor-icons/react";

export interface NavigationProps {
  /** Displayed item (0-based). */
  index: number;
  totalCount: number;
  /** Number of annotated items; items after the first unannotated one cannot be opened with the arrows. */
  completedCount: number;
  /** Item to jump to with the "current working position" button. */
  resumeIndex: number;
  disabled: boolean;
  onGoTo: (index: number) => void;
}

const ARROW_BUTTON =
  "px-4 py-1 rounded-sm bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 dark:disabled:bg-gray-800 dark:disabled:text-gray-500 text-gray-600 dark:text-gray-300";

export function Navigation({ index, totalCount, completedCount, resumeIndex, disabled, onGoTo }: NavigationProps) {
  const [input, setInput] = useState("");
  const target = parseInt(input, 10); // 1-based
  const isValidTarget = !isNaN(target) && target >= 1 && target <= totalCount;
  const atWorkingPosition = index >= completedCount;

  const goToInput = () => {
    onGoTo(target - 1);
    setInput("");
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        <input
          data-testid="goto-index-input"
          type="number"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Index..."
          disabled={disabled}
          className="w-20 px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
          min="1"
          max={totalCount}
        />
        <button
          data-testid="goto-index-button"
          onClick={goToInput}
          disabled={!isValidTarget || disabled}
          className="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 text-white rounded-sm disabled:cursor-not-allowed"
        >
          Go to
        </button>
      </div>
      <div className="flex items-center space-x-4">
        <span data-testid="completed-count" className="text-sm text-gray-600 dark:text-gray-400">
          {completedCount} annotations completed
        </span>
        <div className="flex items-center space-x-2">
          <button
            data-testid="previous-button"
            onClick={() => onGoTo(index - 1)}
            disabled={index <= 0 || disabled}
            className={ARROW_BUTTON}
            title="Previous annotation"
          >
            ←
          </button>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {index + 1} / {totalCount} annotations
          </span>
          <button
            data-testid="next-button"
            onClick={() => onGoTo(index + 1)}
            disabled={atWorkingPosition || disabled}
            className={ARROW_BUTTON}
            title="Next annotation"
          >
            →
          </button>
          <button
            data-testid="resume-button"
            onClick={() => onGoTo(resumeIndex)}
            disabled={atWorkingPosition || disabled}
            className={ARROW_BUTTON}
            title="Jump to current working position"
          >
            <ArrowLineRightIcon size={22} weight="fill" />
          </button>
        </div>
      </div>
    </>
  );
}
