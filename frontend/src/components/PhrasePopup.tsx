import { useState, type KeyboardEvent } from "react";
import {
  cleanSpan,
  emptySelection,
  isComplete,
  locatePhrase,
  phraseAt,
  type PhraseValue,
  type Selection,
} from "../lib/phrases";
import { ELEMENT_LABELS, IMPLICIT, type PhraseField, type Tuple } from "../types";
import { PhraseSelector, type PhraseOptions } from "./PhraseSelector";

export type PhraseValues = Partial<Record<PhraseField, PhraseValue>>;

interface PhrasePopupProps extends PhraseOptions {
  text: string;
  /** The phrase fields to select: aspect term, opinion term or both. */
  fields: PhraseField[];
  /** The tuple whose phrases are pre-selected. */
  tuple: Tuple;
  allowImplicit: Record<PhraseField, boolean>;
  onSave: (values: PhraseValues) => void;
  onClose: () => void;
}

function initialSelection(text: string, tuple: Tuple, field: PhraseField): Selection {
  if (tuple[field] === IMPLICIT) return emptySelection(true);
  return { ...emptySelection(), ...locatePhrase(text, tuple, field) };
}

/** The chosen value, or null if the selection is not complete (or nothing remains after cleaning). */
function valueOf(text: string, selection: Selection, autoClean: boolean): PhraseValue | null {
  if (selection.implicit) return { phrase: IMPLICIT, span: null };
  if (!isComplete(selection)) return null;
  const span = cleanSpan(text, selection, autoClean);
  return span.end < span.start ? null : { phrase: phraseAt(text, span), span };
}

/** Modal for selecting the aspect and/or opinion term of a tuple in the text. */
export function PhrasePopup({ text, fields, tuple, allowImplicit, onSave, onClose, ...options }: PhrasePopupProps) {
  const [selections, setSelections] = useState(
    () =>
      Object.fromEntries(fields.map((f) => [f, initialSelection(text, tuple, f)])) as Record<PhraseField, Selection>,
  );

  const values = fields.map((field) => [field, valueOf(text, selections[field], options.autoClean)] as const);
  const isValid = values.every(([, value]) => value !== null);

  const save = () => {
    if (isValid) onSave(Object.fromEntries(values) as PhraseValues);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter") save();
    else if (e.key === "Escape") onClose();
  };

  const title =
    fields.length > 1
      ? "Select phrases for aspect term and opinion term"
      : `Select phrase for ${ELEMENT_LABELS[fields[0]]}`;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div
        data-testid="phrase-popup"
        className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto"
        onKeyDown={onKeyDown}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">{title}</h3>
        <div className="space-y-6">
          {fields.map((field) => (
            <PhraseSelector
              key={field}
              field={field}
              text={text}
              selection={selections[field]}
              onChange={(selection) => setSelections((s) => ({ ...s, [field]: selection }))}
              allowImplicit={allowImplicit[field]}
              {...options}
            />
          ))}
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
          <button
            data-testid="phrase-done-button"
            onClick={save}
            disabled={!isValid}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
