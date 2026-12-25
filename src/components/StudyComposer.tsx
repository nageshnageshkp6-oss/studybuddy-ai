import { ArrowRight, AlertCircle } from 'lucide-react';
import {
  SAMPLE_TOPICS,
  MAX_INPUT_LENGTH,
} from '../utils/studyKit';

interface StudyComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (overrideValue?: string) => void;
  validationError: string | null;
  apiError: string | null;
  isLoading: boolean;
  onClearError: () => void;
}

export function StudyComposer({
  value,
  onChange,
  onSubmit,
  validationError,
  apiError,
  isLoading,
  onClearError,
}: StudyComposerProps) {
  const errorMessage = validationError ?? apiError;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isLoading) {
        onSubmit();
      }
    }
  };

  return (
    <section className="max-w-3xl mx-auto animate-fade-slide">
      <div className="text-center mb-8 sm:mb-10">
        <h1 className="font-display font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-tight text-balance text-[clamp(2rem,4vw,3.125rem)] leading-[1.12]">
          Turn lecture notes into a complete study kit.
        </h1>
        <p className="mt-4 text-base sm:text-lg text-[#475569] dark:text-[#94A3B8] max-w-xl mx-auto leading-relaxed text-balance">
          Paste your notes or type any college topic to generate a 5-point summary, flip flashcards, and a graded quiz.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="bg-white dark:bg-[#111827] border border-[#E4E7EC] dark:border-[#1E293B] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none"
      >
        <div className="flex items-baseline justify-between gap-4 mb-2.5">
          <label
            htmlFor="study-input"
            className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]"
          >
            Topic or lecture notes
          </label>
          <span className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8] whitespace-nowrap shrink-0">
            {value.length.toLocaleString()} / {MAX_INPUT_LENGTH.toLocaleString()}
          </span>
        </div>

        <textarea
          id="study-input"
          name="study-input"
          rows={6}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (errorMessage) {
              onClearError();
            }
          }}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          maxLength={MAX_INPUT_LENGTH}
          placeholder="Paste lecture notes from class, or enter a topic like 'Supply and Demand' or 'Big O Notation'..."
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? 'study-input-error' : 'study-input-hint'}
          className="w-full min-h-[168px] resize-y rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] px-4 py-3.5 text-[15px] leading-relaxed text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#0369A1] dark:focus:ring-[#38BDF8] focus:border-transparent transition-shadow disabled:opacity-60"
        />

        {errorMessage ? (
          <div
            id="study-input-error"
            role="alert"
            className="mt-3 flex items-start gap-2 text-sm text-[#DC2626] dark:text-[#F87171]"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : (
          <p
            id="study-input-hint"
            className="mt-2.5 text-xs text-[#64748B] dark:text-[#94A3B8]"
          >
            Tip: Press Ctrl+Enter (or Cmd+Enter) to generate right away.
          </p>
        )}

        <div className="mt-5 pt-5 border-t border-[#E4E7EC] dark:border-[#1E293B] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#64748B] dark:text-[#94A3B8] mr-1 whitespace-nowrap">
              Try a sample:
            </span>
            {SAMPLE_TOPICS.map((topic) => (
              <button
                key={topic.id}
                type="button"
                disabled={isLoading}
                onClick={() => {
                  onClearError();
                  onChange(topic.prompt);
                  onSubmit(topic.prompt);
                }}
                className="px-3 py-2 text-xs sm:text-[13px] font-medium rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] text-[#334155] dark:text-[#CBD5E1] hover:border-[#0369A1] dark:hover:border-[#38BDF8] hover:text-[#0369A1] dark:hover:text-[#38BDF8] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] dark:focus-visible:ring-[#38BDF8]"
              >
                {topic.label}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg bg-[#0369A1] hover:bg-[#075985] text-white dark:bg-[#38BDF8] dark:hover:bg-[#7DD3FC] dark:text-[#082F49] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0369A1] dark:focus-visible:ring-[#38BDF8] dark:focus-visible:ring-offset-[#111827]"
          >
            <span>{isLoading ? 'Generating...' : 'Generate Study Kit'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </section>
  );
}
