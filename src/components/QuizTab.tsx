import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import {
  calculateQuizScore,
  getScoreFeedback,
  type QuizQuestion,
} from '../utils/studyKit';

interface QuizTabProps {
  questions: QuizQuestion[];
  selectedAnswers: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onRetake: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizTab({
  questions,
  selectedAnswers,
  onSelectAnswer,
  onRetake,
}: QuizTabProps) {
  const score = calculateQuizScore(questions, selectedAnswers);

  return (
    <div className="animate-fade-slide">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#E4E7EC] dark:border-[#1E293B]">
        <div className="flex items-baseline gap-3">
          <h2 className="font-display font-semibold text-lg text-[#0F172A] dark:text-[#F1F5F9]">
            Multiple-choice quiz
          </h2>
          <span className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
            {score.isComplete
              ? `Score: ${score.correctCount} / ${score.total}`
              : `${score.answeredCount} / ${score.total} answered`}
          </span>
        </div>

        {score.answeredCount > 0 && (
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border border-[#CBD5E1] dark:border-[#334155] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] dark:focus-visible:ring-[#38BDF8]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Retake quiz</span>
          </button>
        )}
      </div>

      <ol className="divide-y divide-[#E4E7EC] dark:divide-[#1E293B]">
        {questions.map((question, qIndex) => {
          const selectedIndex = selectedAnswers[question.id];
          const isAnswered = typeof selectedIndex === 'number';
          const isUserCorrect = isAnswered && selectedIndex === question.correctIndex;

          return (
            <li key={question.id} className="py-6 first:pt-2 last:pb-2">
              <div className="flex items-start gap-3 mb-4">
                <span className="font-mono tabular-nums text-sm font-medium text-[#0369A1] dark:text-[#38BDF8] pt-0.5 shrink-0">
                  Q{qIndex + 1}
                </span>
                <p className="font-display font-semibold text-base sm:text-[17px] leading-snug text-[#0F172A] dark:text-[#F1F5F9]">
                  {question.question}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:pl-8">
                {question.options.map((option, optIndex) => {
                  const isSelected = selectedIndex === optIndex;
                  const isRightOption = optIndex === question.correctIndex;

                  let buttonClasses =
                    'border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-[#1E293B] dark:text-[#E2E8F0] hover:border-[#0369A1] dark:hover:border-[#38BDF8] hover:bg-[#F0F9FF] dark:hover:bg-[#0C253A]/60 cursor-pointer';
                  let stateTag: 'correct' | 'incorrect' | 'answer' | null = null;

                  if (isAnswered) {
                    if (isSelected && isRightOption) {
                      buttonClasses =
                        'border-[#059669] dark:border-[#34D399] bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#065F46] dark:text-[#D1FAE5] cursor-default';
                      stateTag = 'correct';
                    } else if (isSelected && !isRightOption) {
                      buttonClasses =
                        'border-[#DC2626] dark:border-[#F87171] bg-[#FEF2F2] dark:bg-[#7F1D1D]/35 text-[#991B1B] dark:text-[#FEE2E2] cursor-default';
                      stateTag = 'incorrect';
                    } else if (isRightOption) {
                      buttonClasses =
                        'border-[#059669] dark:border-[#34D399] bg-[#ECFDF5]/70 dark:bg-[#064E3B]/30 text-[#065F46] dark:text-[#D1FAE5] cursor-default';
                      stateTag = 'answer';
                    } else {
                      buttonClasses =
                        'border-[#E4E7EC] dark:border-[#1E293B] bg-[#F8FAFC]/50 dark:bg-[#0B1120]/50 text-[#64748B] dark:text-[#64748B] cursor-default';
                    }
                  }

                  return (
                    <button
                      key={optIndex}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => onSelectAnswer(question.id, optIndex)}
                      className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] dark:focus-visible:ring-[#38BDF8] ${buttonClasses}`}
                    >
                      <span className="flex items-start gap-3">
                        <span className="font-mono text-xs font-medium pt-0.5 opacity-75 shrink-0">
                          {OPTION_LETTERS[optIndex]}
                        </span>
                        <span className="text-[15px] leading-snug">{option}</span>
                      </span>

                      {stateTag === 'correct' && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#059669] dark:text-[#34D399] whitespace-nowrap shrink-0">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>Correct</span>
                        </span>
                      )}
                      {stateTag === 'incorrect' && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#DC2626] dark:text-[#F87171] whitespace-nowrap shrink-0">
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                          <span>Incorrect</span>
                        </span>
                      )}
                      {stateTag === 'answer' && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#059669] dark:text-[#34D399] whitespace-nowrap shrink-0">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>Right answer</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div className="mt-3 sm:ml-8 px-4 py-3 rounded-xl border border-[#E4E7EC] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                  <span
                    className={`font-semibold mr-1.5 ${
                      isUserCorrect
                        ? 'text-[#059669] dark:text-[#34D399]'
                        : 'text-[#DC2626] dark:text-[#F87171]'
                    }`}
                  >
                    {isUserCorrect ? 'Nice!' : 'Not quite:'}
                  </span>
                  {question.explanation}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {score.isComplete && (
        <div
          role="status"
          aria-live="polite"
          data-testid="quiz-final-score"
          className="mt-8 p-5 sm:p-6 rounded-xl border border-[#0369A1]/30 dark:border-[#38BDF8]/30 bg-[#F0F9FF] dark:bg-[#0C253A] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-slide"
        >
          <div>
            <p className="font-display font-bold text-2xl text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
              Final score: {score.correctCount} / {score.total}
            </p>
            <p className="mt-1 text-sm text-[#334155] dark:text-[#CBD5E1]">
              {getScoreFeedback(score.correctCount, score.total)}
            </p>
          </div>
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg bg-[#0369A1] hover:bg-[#075985] text-white dark:bg-[#38BDF8] dark:hover:bg-[#7DD3FC] dark:text-[#082F49] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0369A1] dark:focus-visible:ring-[#38BDF8]"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Try again</span>
          </button>
        </div>
      )}
    </div>
  );
}
