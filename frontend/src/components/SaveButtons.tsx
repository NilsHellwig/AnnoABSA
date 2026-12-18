interface SaveButtonsProps {
  hasAnnotations: boolean;
  isLastItem: boolean;
  onSave: () => void;
}

/** Saves the item and moves on; with no tuples, it saves an empty list (the item has no aspects). */
export function SaveButtons({ hasAnnotations, isLastItem, onSave }: SaveButtonsProps) {
  return (
    <div className="mt-6 flex gap-3 justify-end">
      {hasAnnotations ? (
        <button
          data-testid="save-button"
          onClick={onSave}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          {isLastItem ? "Save & finish" : "Save & next annotation →"}
        </button>
      ) : (
        <button
          data-testid="save-empty-button"
          onClick={onSave}
          className="bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          {isLastItem ? "Save empty list & finish" : "Save & annotate empty list"}
        </button>
      )}
    </div>
  );
}
