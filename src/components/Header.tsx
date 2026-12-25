import { BookOpen, Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../utils/studyKit';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  showNewKitAction: boolean;
  onNewKit: () => void;
}

export function Header({
  theme,
  onToggleTheme,
  showNewKitAction,
  onNewKit,
}: HeaderProps) {
  return (
    <header className="w-full border-b border-[#E4E7EC] dark:border-[#1E293B] bg-[#F7F8FA]/90 dark:bg-[#0B1120]/90 backdrop-blur-sm sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            if (showNewKitAction) {
              e.preventDefault();
              onNewKit();
            }
          }}
          className="inline-flex items-center gap-2.5 text-[#0F172A] dark:text-[#F1F5F9] hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] dark:focus-visible:ring-[#38BDF8] rounded-md"
        >
          <BookOpen className="w-5 h-5 text-[#0369A1] dark:text-[#38BDF8]" aria-hidden="true" />
          <span className="font-display font-bold text-lg tracking-tight">StudyBuddy AI</span>
        </a>

        <div className="flex items-center gap-3 shrink-0">
          {showNewKitAction && (
            <button
              type="button"
              onClick={onNewKit}
              className="px-3.5 py-2 text-sm font-medium text-[#334155] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#E2E8F0]/60 dark:hover:bg-[#1E293B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] dark:focus-visible:ring-[#38BDF8]"
            >
              New topic
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#E4E7EC] dark:border-[#1E293B] bg-white dark:bg-[#111827] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] dark:focus-visible:ring-[#38BDF8]"
          >
            {theme === 'dark' ? (
              <Sun className="w-4.5 h-4.5" aria-hidden="true" />
            ) : (
              <Moon className="w-4.5 h-4.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
