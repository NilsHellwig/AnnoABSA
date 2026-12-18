import { cleanSpan, clickSelection, isComplete, phraseAt, type Selection } from "../lib/phrases";
import { ELEMENT_LABELS, type PhraseField } from "../types";
import { CustomCheckbox } from "./CustomCheckbox";

export interface PhraseOptions {
  /** Remove punctuation around the selected phrase. */
  autoClean: boolean;
  /** Show the character positions that will be saved. */
  showPositions: boolean;
  /** Extend clicks to the start and end of the token. */
  snapToToken: boolean;
}

interface PhraseSelectorProps extends PhraseOptions {
  field: PhraseField;
  text: string;
  selection: Selection;
  onChange: (selection: Selection) => void;
  allowImplicit: boolean;
}

const CHAR_BASE = "cursor-pointer hover:bg-blue-200 dark:hover:bg-blue-700 text-gray-900 dark:text-gray-100";
const CHAR_SELECTED = " bg-blue-300 dark:bg-blue-600 text-black dark:text-white";

/**
 * Highlighting of a character: a complete selection is shown as it will be saved (cleaned, if
 * `autoClean`); otherwise the start (green) and end (red) are marked as well.
 */
function charClass(index: number, selection: Selection, text: string, autoClean: boolean): string {
  let classes = CHAR_BASE;
  if (isComplete(selection)) {
    const shown = autoClean ? cleanSpan(text, selection, true) : selection;
    if (index >= shown.start && index <= shown.end) classes += CHAR_SELECTED;
    if (autoClean) return classes;
  }
  if (index === selection.start) classes += " bg-green-300";
  else if (index === selection.end) classes += " bg-red-300";
  return classes;
}

/** Selection of one phrase (aspect or opinion term) by clicking its first and last character. */
export function PhraseSelector(props: PhraseSelectorProps) {
  const { field, text, selection, onChange, allowImplicit, autoClean, showPositions, snapToToken } = props;
  const label = ELEMENT_LABELS[field];
  const kind = field === "aspect_term" ? "aspect" : "opinion";
  const { implicit } = selection;

  return (
    <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h4 className="font-medium text-gray-700 dark:text-gray-300">{label}</h4>
        {allowImplicit && (
          <CustomCheckbox
            checked={implicit}
            onChange={(checked) => onChange({ ...selection, implicit: checked })}
            label={`Implicit ${kind}`}
          />
        )}
      </div>

      {implicit ? (
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 italic">
          Text display (selection disabled for implicit {kind}):
        </p>
      ) : (
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
          Click on the start and end characters for the {label.toLowerCase()}:
        </p>
      )}
      {autoClean && !implicit && (
        <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
          <span className="bg-blue-600 px-2 py-1 mr-1 rounded-sm text-white">Blue highlight</span>: Selected phrase
          (cleaned automatically if needed)
        </div>
      )}
      <div
        data-testid={`phrase-text-${field}`}
        className="text-lg leading-relaxed p-4 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
      >
        {text.split("").map((char, index) =>
          implicit ? (
            <span key={index} style={{ cursor: "default" }}>
              {char}
            </span>
          ) : (
            <span
              key={index}
              onClick={() => onChange(clickSelection(selection, index, text, snapToToken))}
              className={charClass(index, selection, text, autoClean)}
            >
              {char}
            </span>
          ),
        )}
      </div>
      {!implicit && (
        <SelectionDetails text={text} selection={selection} autoClean={autoClean} showPositions={showPositions} />
      )}
    </div>
  );
}

function SelectionDetails({
  text,
  selection,
  autoClean,
  showPositions,
}: { text: string; selection: Selection } & Pick<PhraseOptions, "autoClean" | "showPositions">) {
  if (!isComplete(selection)) {
    return (
      <div className="mt-3 space-y-2 text-gray-900 dark:text-gray-100">
        <div>
          <strong>Selected text:</strong>
        </div>
        {showPositions && <div className="text-sm text-gray-600 dark:text-gray-400">Saved positions:</div>}
      </div>
    );
  }
  const selected = phraseAt(text, selection);
  const cleaned = cleanSpan(text, selection, autoClean);
  const cleanedPhrase = phraseAt(text, cleaned);
  return (
    <div className="mt-3 space-y-2 text-gray-900 dark:text-gray-100">
      <div>
        <strong>Selected text:</strong> "{selected}"
      </div>
      {cleanedPhrase !== selected && (
        <div>
          <strong>Cleaned phrase:</strong> "<span className="text-green-600 dark:text-green-400">{cleanedPhrase}</span>"
        </div>
      )}
      {showPositions && (
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Saved positions: {cleaned.start} - {cleaned.end}
        </div>
      )}
    </div>
  );
}
