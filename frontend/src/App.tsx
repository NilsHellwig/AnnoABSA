import { useState } from "react";
import { AddAspectForm } from "./components/AddAspectForm";
import { AnnotationList } from "./components/AnnotationList";
import { ErrorBanner } from "./components/ErrorBanner";
import { GuidelinesCard } from "./components/GuidelinesCard";
import { Header } from "./components/Header";
import { PhrasePopup, type PhraseValues } from "./components/PhrasePopup";
import { SaveButtons } from "./components/SaveButtons";
import { TextCard } from "./components/TextCard";
import { resumeIndex, useAnnotationSession } from "./hooks/useAnnotationSession";
import { useDarkMode } from "./hooks/useDarkMode";
import { addTuple, duplicateAt, isStartedTuple, removeAt, toStoredTuple, updateAt } from "./lib/annotations";
import { setPhrases } from "./lib/phrases";
import { PHRASE_FIELDS, type PhraseField, type Tuple } from "./types";

/** The phrase popup and the tuple it edits: the "Add aspect" form (null) or an annotation in the list. */
interface PopupState {
  fields: PhraseField[];
  annotationIndex: number | null;
}

const DISCARD_DRAFT_MESSAGE =
  'The annotation you started in the form has not been added (click "Add aspect" to keep it) ' +
  "and will be discarded. Continue anyway?";

function App() {
  const { isDark, toggleTheme } = useDarkMode();
  const [draft, setDraft] = useState<Tuple>({});
  const [popup, setPopup] = useState<PopupState | null>(null);
  const session = useAnnotationSession(() => setDraft({}));
  const { settings, item, annotations, setAnnotations } = session;
  const elements = settings.sentimentElements;
  const phraseFields = PHRASE_FIELDS.filter((field) => elements.includes(field));

  // If both aspect and opinion term are annotated, they are always selected together
  const openPopup = (field: PhraseField, annotationIndex: number | null = null) =>
    setPopup({ fields: phraseFields.length > 1 ? phraseFields : [field], annotationIndex });

  const applyPhrases = (values: PhraseValues) => {
    if (!popup) return;
    const { annotationIndex } = popup;
    if (annotationIndex === null) {
      setDraft((d) => setPhrases(d, values, settings.savePhrasePositions));
    } else {
      setAnnotations((list) =>
        updateAt(list, annotationIndex, (a) => setPhrases(a, values, settings.savePhrasePositions)),
      );
    }
    setPopup(null);
  };

  const addDraft = () => {
    setAnnotations((list) => addTuple(list, toStoredTuple(draft, elements, settings.savePhrasePositions)));
    setDraft({});
  };

  // A tuple in the form is only kept after "Add aspect"; ask before discarding it
  const save = () => {
    if (isStartedTuple(draft, elements) && !window.confirm(DISCARD_DRAFT_MESSAGE)) return;
    void session.saveAndNext(annotations);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Header
        version={settings.version}
        sessionId={settings.sessionId}
        avgAnnotationTime={settings.showAvgAnnotationTime ? session.avgAnnotationTime : null}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        index={session.index}
        totalCount={settings.totalCount}
        completedCount={settings.currentIndex}
        resumeIndex={resumeIndex(settings)}
        disabled={session.isLoading}
        onGoTo={(index) => void session.goTo(index)}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {session.error && <ErrorBanner message={session.error} />}

        <div className="space-y-6">
          {settings.annotationGuideline && <GuidelinesCard url={settings.annotationGuideline} />}

          <TextCard
            text={item.text}
            translation={item.translation}
            annotations={annotations}
            showAIButton={settings.enablePrePrediction}
            isPredicting={session.isPredicting}
            onPredict={() => void session.predict()}
            onTextClick={() => phraseFields.length > 0 && openPopup(phraseFields[0])}
          />

          <AddAspectForm
            elements={elements}
            draft={draft}
            onChange={setDraft}
            categories={item.aspectCategories}
            polarities={settings.sentimentPolarities}
            onSelectPhrase={(field) => openPopup(field)}
            onAdd={addDraft}
          />

          <AnnotationList
            annotations={annotations}
            elements={elements}
            categories={item.aspectCategories}
            polarities={settings.sentimentPolarities}
            isDark={isDark}
            onEditPhrase={(index, field) => openPopup(field, index)}
            onChange={(index, element, value) =>
              setAnnotations((list) => updateAt(list, index, (a) => ({ ...a, [element]: value })))
            }
            onDuplicate={(index) => setAnnotations((list) => duplicateAt(list, index))}
            onDelete={(index) => setAnnotations((list) => removeAt(list, index))}
            onDeleteAll={() => setAnnotations([])}
          />

          <SaveButtons
            hasAnnotations={annotations.length > 0}
            isLastItem={session.index + 1 === settings.totalCount}
            onSave={save}
          />
        </div>

        {popup && (
          <PhrasePopup
            text={item.text}
            fields={popup.fields}
            tuple={popup.annotationIndex === null ? draft : annotations[popup.annotationIndex]}
            allowImplicit={{
              aspect_term: settings.allowImplicitAspectTerm,
              opinion_term: settings.allowImplicitOpinionTerm,
            }}
            autoClean={settings.autoCleanPhrases}
            showPositions={settings.savePhrasePositions}
            snapToToken={settings.clickOnToken}
            onSave={applyPhrases}
            onClose={() => setPopup(null)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
