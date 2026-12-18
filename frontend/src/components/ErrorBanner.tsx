export function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      data-testid="backend-error"
      className="mb-6 p-4 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/30 text-red-800 dark:text-red-200 text-sm"
    >
      <strong className="font-semibold">Error:</strong> {message}
    </div>
  );
}
