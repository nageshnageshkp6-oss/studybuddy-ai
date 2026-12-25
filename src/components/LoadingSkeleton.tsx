import { Loader2 } from 'lucide-react';

interface LoadingSkeletonProps {
  topicLabel: string;
  onCancel: () => void;
}

export function LoadingSkeleton({ topicLabel, onCancel }: LoadingSkeletonProps) {
  const displayTopic =
    topicLabel.length > 56 ? `${topicLabel.slice(0, 56).trim()}…` : topicLabel;

  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="max-w-4xl mx-auto animate-fade-slide"
    >
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <Loader2
            className="w-5 h-5 text-[#0369A1] dark:text-[#38BDF8] animate-spin shrink-0 mt-0.5 sm:mt-0"
            aria-hidden="true"
          />
          <div>
            <h2 className="font-display font-semibold text-lg text-[#0F172A] dark:text-[#F1F5F9]">
              Building your study kit…
            </h2>
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
              Creating summary bullets, 5 flashcards, and a 5-question quiz for “{displayTopic}”.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="self-start sm:self-center px-3.5 py-2 min-h-[38px] text-sm font-medium rounded-lg border border-[#CBD5E1] dark:border-[#334155] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] dark:focus-visible:ring-[#38BDF8]"
        >
          Cancel
        </button>
      </div>

      <div className="bg-white dark:bg-[#111827] border border-[#E4E7EC] dark:border-[#1E293B] rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex gap-2 pb-5 border-b border-[#E4E7EC] dark:border-[#1E293B]">
          <div className="h-9 w-24 rounded-lg bg-[#E2E8F0] dark:bg-[#1E293B] animate-pulse" />
          <div className="h-9 w-28 rounded-lg bg-[#F1F5F9] dark:bg-[#1E293B]/60 animate-pulse" />
          <div className="h-9 w-20 rounded-lg bg-[#F1F5F9] dark:bg-[#1E293B]/60 animate-pulse" />
        </div>

        {[0, 1, 2, 3, 4].map((index) => (
          <div key={index} className="flex items-start gap-4 py-1">
            <div className="h-5 w-7 rounded bg-[#E2E8F0] dark:bg-[#1E293B] animate-pulse shrink-0 mt-0.5" />
            <div className="flex-1 space-y-2">
              <div
                className="h-4 rounded bg-[#E2E8F0] dark:bg-[#1E293B] animate-pulse"
                style={{ width: `${index % 2 === 0 ? 92 : 82}%` }}
              />
              {index % 2 === 0 && (
                <div className="h-4 w-3/5 rounded bg-[#F1F5F9] dark:bg-[#1E293B]/70 animate-pulse" />
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
