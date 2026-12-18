import { isCompleteTuple } from "../lib/annotations";
import { truncate } from "../lib/phrases";
import { ELEMENT_LABELS, type PhraseField, type SentimentElement, type Tuple } from "../types";
import { Card, CardTitle, FieldLabel, OptionSelect } from "./ui";

interface AddAspectFormProps {
  elements: SentimentElement[];
  draft: Tuple;
  onChange: (draft: Tuple) => void;
  categories: string[];
  polarities: string[];
  onSelectPhrase: (field: PhraseField) => void;
  onAdd: () => void;
}

const SELECT_CLASS =
  "w-full p-3 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 cursor-pointer";

/** Form for a new tuple; the fields are shown in a fixed order, independent of the configured one. */
export function AddAspectForm({
  elements,
  draft,
  onChange,
  categories,
  polarities,
  onSelectPhrase,
  onAdd,
}: AddAspectFormProps) {
  const shows = (element: SentimentElement) => elements.includes(element);
  const filled = (element: SentimentElement) => !!draft[element]?.trim();

  const phraseField = (field: PhraseField, testId: string) => (
    <div>
      <FieldLabel label={ELEMENT_LABELS[field]} filled={filled(field)} />
      <div
        data-testid={testId}
        className="w-full p-3 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100"
        onClick={() => onSelectPhrase(field)}
      >
        {truncate(draft[field]) || "Select phrase"}
      </div>
    </div>
  );

  return (
    <Card>
      <CardTitle className="mb-4">Add aspect</CardTitle>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        {shows("aspect_term") && phraseField("aspect_term", "new-aspect-term")}
        {shows("opinion_term") && phraseField("opinion_term", "new-opinion-term")}
        {shows("aspect_category") && (
          <div>
            <FieldLabel label={ELEMENT_LABELS.aspect_category} filled={filled("aspect_category")} />
            <OptionSelect
              testId="new-aspect-category"
              value={draft.aspect_category ?? ""}
              options={categories}
              placeholder="Select aspect..."
              onChange={(aspect_category) => onChange({ ...draft, aspect_category })}
              className={SELECT_CLASS}
            />
          </div>
        )}
        {shows("sentiment_polarity") && (
          <div>
            <FieldLabel label={ELEMENT_LABELS.sentiment_polarity} filled={filled("sentiment_polarity")} />
            <OptionSelect
              testId="new-sentiment-polarity"
              value={draft.sentiment_polarity ?? ""}
              options={polarities}
              placeholder="Select sentiment..."
              onChange={(sentiment_polarity) => onChange({ ...draft, sentiment_polarity })}
              className={SELECT_CLASS}
            />
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          data-testid="add-aspect-button"
          onClick={onAdd}
          disabled={!isCompleteTuple(draft, elements)}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          Add aspect
        </button>
      </div>
    </Card>
  );
}
