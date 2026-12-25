import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ListChecks, Layers, HelpCircle } from 'lucide-react';
import { Header } from './components/Header';
import { StudyComposer } from './components/StudyComposer';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { SummaryTab } from './components/SummaryTab';
import { FlashcardsTab } from './components/FlashcardsTab';
import { QuizTab } from './components/QuizTab';
import {
  validateStudyInput,
  resolveInitialTheme,
  nextTheme,
  type StudyKit,
  type ThemeMode,
} from './utils/studyKit';

type StudyTabKey = 'summary' | 'flashcards' | 'quiz';

const TABS: Array<{ key: StudyTabKey; label: string; icon: typeof ListChecks }> = [
  { key: 'summary', label: 'Summary', icon: ListChecks },
  { key: 'flashcards', label: 'Flashcards', icon: Layers },
  { key: 'quiz', label: 'Quiz', icon: HelpCircle },
];

const THEME_STORAGE_KEY = 'studybuddy-theme';

function getInitialTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    return resolveInitialTheme(stored, prefersDark);
  } catch {
    return 'light';
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [input, setInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTopicLabel, setActiveTopicLabel] = useState('');
  const [studyKit, setStudyKit] = useState<StudyKit | null>(null);
  const [activeTab, setActiveTab] = useState<StudyTabKey>('summary');
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const tabRefs = useRef<Record<StudyTabKey, HTMLButtonElement | null>>({
    summary: null,
    flashcards: null,
    quiz: null,
  });
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((current) => nextTheme(current));
  };

  const handleClearErrors = () => {
    setValidationError(null);
    setApiError(null);
  };

  const handleGenerate = async (overrideValue?: string) => {
    const candidate = overrideValue !== undefined ? overrideValue : input;
    const validation = validateStudyInput(candidate);
    if (!validation.valid) {
      setValidationError(validation.error ?? 'Enter a topic or paste your lecture notes first.');
      setApiError(null);
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setValidationError(null);
    setApiError(null);
    setIsLoading(true);
    setActiveTopicLabel(validation.value);
    setStudyKit(null);

    try {
      const response = await fetch('/api/study-kit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: validation.value }),
        signal: controller.signal,
      });

      let payload: { studyKit?: StudyKit; error?: string } = {};
      try {
        payload = (await response.json()) as { studyKit?: StudyKit; error?: string };
      } catch {
        payload = {};
      }

      if (!response.ok || !payload.studyKit) {
        throw new Error(
          payload.error ?? 'Unable to generate your study kit right now. Please try again.',
        );
      }

      if (controller.signal.aborted) {
        return;
      }

      setStudyKit(payload.studyKit);
      setActiveTab('summary');
      setFlippedIds({});
      setSelectedAnswers({});
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to generate your study kit right now. Please try again.';
      setApiError(message);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    }
  };

  const handleCancelGenerate = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsLoading(false);
  };

  const handleNewKit = () => {
    setStudyKit(null);
    setApiError(null);
    setValidationError(null);
  };

  const handleToggleFlip = (cardId: string) => {
    setFlippedIds((prev) => ({
      ...prev,
      [cardId]: !prev[cardId],
    }));
  };

  const handleFlipAll = () => {
    if (!studyKit) return;
    const all: Record<string, boolean> = {};
    for (const card of studyKit.flashcards) {
      all[card.id] = true;
    }
    setFlippedIds(all);
  };

  const handleResetCards = () => {
    setFlippedIds({});
  };

  const handleSelectAnswer = (questionId: string, optionIndex: number) => {
    setSelectedAnswers((prev) => {
      if (typeof prev[questionId] === 'number') {
        return prev;
      }
      return { ...prev, [questionId]: optionIndex };
    });
  };

  const handleRetakeQuiz = () => {
    setSelectedAnswers({});
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % TABS.length;
    if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + TABS.length) % TABS.length;
    if (e.key === 'Home') nextIdx = 0;
    if (e.key === 'End') nextIdx = TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const targetKey = TABS[nextIdx].key;
      setActiveTab(targetKey);
      tabRefs.current[targetKey]?.focus();
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F7F8FA] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9] transition-colors duration-200">
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        showNewKitAction={Boolean(studyKit)}
        onNewKit={handleNewKit}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {isLoading ? (
          <LoadingSkeleton topicLabel={activeTopicLabel} onCancel={handleCancelGenerate} />
        ) : studyKit ? (
          <section className="max-w-4xl mx-auto animate-fade-slide">
            <div className="mb-6">
              <button
                type="button"
                onClick={handleNewKit}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors mb-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] dark:focus-visible:ring-[#38BDF8] rounded"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Edit notes or topic</span>
              </button>

              <h1 className="font-display font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight text-2xl sm:text-3xl text-balance">
                {studyKit.title}
              </h1>
              <p className="mt-1.5 text-sm text-[#64748B] dark:text-[#94A3B8]">
                5 summary points · 5 flashcards · 5 quiz questions
              </p>
            </div>

            <div className="bg-white dark:bg-[#111827] border border-[#E4E7EC] dark:border-[#1E293B] rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none">
              <div
                role="tablist"
                aria-label="Study kit sections"
                className="flex items-center gap-1 p-1 rounded-xl bg-[#F1F5F9] dark:bg-[#0B1120] border border-[#E4E7EC] dark:border-[#1E293B] mb-7 overflow-x-auto"
              >
                {TABS.map((tab, idx) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      ref={(el) => {
                        tabRefs.current[tab.key] = el;
                      }}
                      id={`tab-${tab.key}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={`panel-${tab.key}`}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => setActiveTab(tab.key)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className={`flex-1 inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 min-h-[42px] text-sm font-medium rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] dark:focus-visible:ring-[#38BDF8] ${
                        isActive
                          ? 'bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F1F5F9] shadow-[0_1px_2px_rgba(15,23,42,0.06)] dark:shadow-none'
                          : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div
                id="panel-summary"
                role="tabpanel"
                aria-labelledby="tab-summary"
                hidden={activeTab !== 'summary'}
              >
                {activeTab === 'summary' && <SummaryTab items={studyKit.summary} />}
              </div>

              <div
                id="panel-flashcards"
                role="tabpanel"
                aria-labelledby="tab-flashcards"
                hidden={activeTab !== 'flashcards'}
              >
                {activeTab === 'flashcards' && (
                  <FlashcardsTab
                    cards={studyKit.flashcards}
                    flippedIds={flippedIds}
                    onToggleFlip={handleToggleFlip}
                    onFlipAll={handleFlipAll}
                    onResetAll={handleResetCards}
                  />
                )}
              </div>

              <div
                id="panel-quiz"
                role="tabpanel"
                aria-labelledby="tab-quiz"
                hidden={activeTab !== 'quiz'}
              >
                {activeTab === 'quiz' && (
                  <QuizTab
                    questions={studyKit.quiz}
                    selectedAnswers={selectedAnswers}
                    onSelectAnswer={handleSelectAnswer}
                    onRetake={handleRetakeQuiz}
                  />
                )}
              </div>
            </div>
          </section>
        ) : (
          <StudyComposer
            value={input}
            onChange={setInput}
            onSubmit={handleGenerate}
            validationError={validationError}
            apiError={apiError}
            isLoading={isLoading}
            onClearError={handleClearErrors}
          />
        )}
      </main>

      <footer className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-xs text-[#64748B] dark:text-[#64748B]">
        StudyBuddy AI · Built for quick review before class and exams
      </footer>
    </div>
  );
}
