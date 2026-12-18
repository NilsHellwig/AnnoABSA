import { Card, CardTitle } from "./ui";

/** Collapsible annotation guideline, shown in an iframe. */
export function GuidelinesCard({ url }: { url: string }) {
  return (
    <Card>
      <details className="group">
        <summary className="flex justify-between items-center cursor-pointer list-none">
          <CardTitle>Guidelines</CardTitle>
          <svg
            className="w-5 h-5 text-gray-500 dark:text-gray-400 group-open:rotate-180 transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </summary>
        <div className="mt-4">
          <iframe
            src={url}
            className="w-full h-[1200px] border border-gray-200 dark:border-gray-600 rounded-lg"
            title="Annotation Guidelines"
          />
        </div>
      </details>
    </Card>
  );
}
