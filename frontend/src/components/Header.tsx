import { DarkModeToggle } from "./DarkModeToggle";
import { Navigation, type NavigationProps } from "./Navigation";

interface HeaderProps extends NavigationProps {
  version: string | null;
  sessionId: string | null;
  /** Average time per annotation in seconds; not shown if null or 0. */
  avgAnnotationTime: number | null;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Header({ version, sessionId, avgAnnotationTime, isDark, onToggleTheme, ...navigation }: HeaderProps) {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-xs border-b dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 data-testid="app-title" className="text-2xl font-bold text-gray-900 dark:text-white">
              AnnoABSA
            </h1>
            {version && (
              <span data-testid="app-version" className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                v{version}
              </span>
            )}
            {sessionId && (
              <span
                data-testid="session-id"
                className="ml-4 px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-sm rounded-md"
              >
                Session: {sessionId}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-4">
            {!!avgAnnotationTime && (
              <span className="text-sm text-gray-600 dark:text-gray-400">Ø {avgAnnotationTime}s per annotation</span>
            )}
            <Navigation {...navigation} />
            <DarkModeToggle isDark={isDark} onToggle={onToggleTheme} />
          </div>
        </div>
      </div>
    </header>
  );
}
