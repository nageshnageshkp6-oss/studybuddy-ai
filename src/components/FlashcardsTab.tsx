import { RotateCw } from 'lucide-react';
import type { Flashcard } from '../utils/studyKit';

interface FlashcardsTabProps {
  cards: Flashcard[];
  flippedIds: Record<string, boolean>;
  onToggleFlip: (id: string) => void;
  onFlipAll: () => void;
  onResetAll: () => void;
}

export function FlashcardsTab({
  cards,
  flippedIds,
  onToggleFlip,
  onFlipAll,
  onResetAll,
}: FlashcardsTabProps) {
  const flippedCount = cards.filter((card) => flippedIds[card.id]).length;
  const allFlipped = flippedCount === cards.length && cards.length > 0;

  return (
    <div className="animate-fade-slide">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E4E7EC] dark:border-[#1E293B]">
        <div className="flex items-baseline gap-3">
          <h2 className="font-display font-semibold text-lg text-[#0F172A] dark:text-[#F1F5F9]">
            Flashcards
          </h2>
          <span className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
            {flippedCount} / {cards.length} flipped
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!allFlipped && (
            <button
              type="button"
              onClick={onFlipAll}
              className="px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-[#CBD5E1] dark:border-[#334155] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] dark:focus-visible:ring-[#38BDF8]"
            >
              Flip all
            </button>
          )}
          {flippedCount > 0 && (
            <button
              type="button"
              onClick={onResetAll}
              className="px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-[#CBD5E1] dark:border-[#334155] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] dark:focus-visible:ring-[#38BDF8]"
            >
              Reset cards
            </button>
          )}
        </div>
      </div>

      {/* Balanced 2 + 3 grid on large screens so 5 cards leave no empty trailing slot */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 sm:gap-5">
        {cards.map((card, index) => {
          const isFlipped = Boolean(flippedIds[card.id]);
          const gridSpanClass =
            index < 2
              ? 'lg:col-span-3'
              : index === 4
                ? 'sm:col-span-2 lg:col-span-2'
                : 'lg:col-span-2';

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onToggleFlip(card.id)}
              aria-pressed={isFlipped}
              aria-label={`Flashcard ${index + 1} of ${cards.length}: ${
                isFlipped ? `Answer — ${card.answer}` : `Question — ${card.question}`
              }. Click to flip.`}
              className={`group text-left flashcard-perspective min-h-[220px] rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] dark:focus-visible:ring-[#38BDF8] cursor-pointer ${gridSpanClass}`}
            >
              <div
                className={`flashcard-inner relative w-full h-full min-h-[220px] grid ${
                  isFlipped ? 'is-flipped' : ''
                }`}
              >
                {/* Front Face (Question) */}
                <div className="flashcard-face col-start-1 row-start-1 flex flex-col justify-between p-5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] group-hover:border-[#0369A1] dark:group-hover:border-[#38BDF8] transition-colors">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    <span className="font-medium text-[#0369A1] dark:text-[#38BDF8]">Question</span>
                    <span className="font-mono tabular-nums">
                      {String(index + 1).padStart(2, '0')} / {String(cards.length).padStart(2, '0')}
                    </span>
                  </div>

                  <p className="my-5 font-display font-semibold text-[16px] leading-snug text-[#0F172A] dark:text-[#F1F5F9]">
                    {card.question}
                  </p>

                  <div className="flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tap to flip for answer</span>
                  </div>
                </div>

                {/* Back Face (Answer) */}
                <div className="flashcard-face flashcard-back col-start-1 row-start-1 flex flex-col justify-between p-5 rounded-xl border border-[#0369A1]/40 dark:border-[#38BDF8]/40 bg-[#F0F9FF] dark:bg-[#0C253A]">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#0369A1] dark:text-[#7DD3FC]">
                    <span className="font-medium">Answer</span>
                    <span className="font-mono tabular-nums">
                      {String(index + 1).padStart(2, '0')} / {String(cards.length).padStart(2, '0')}
                    </span>
                  </div>

                  <p className="my-5 text-[15px] leading-relaxed text-[#0F172A] dark:text-[#F1F5F9]">
                    {card.answer}
                  </p>

                  <div className="flex items-center gap-1.5 text-xs text-[#0369A1] dark:text-[#7DD3FC]">
                    <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tap to return to question</span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
