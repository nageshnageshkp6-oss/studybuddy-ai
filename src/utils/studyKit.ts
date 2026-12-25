export interface Flashcard {
  id: string;
  question: string;
  answer: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface StudyKit {
  title: string;
  summary: string[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
}

export type ThemeMode = 'light' | 'dark';

export const SAMPLE_TOPICS = [
  {
    id: 'python-loops',
    label: 'Python Loops Basics',
    prompt: 'Python Loops Basics',
  },
  {
    id: 'matrix-multiplication',
    label: 'Matrix Multiplication',
    prompt: 'Matrix Multiplication',
  },
] as const;

export const MAX_INPUT_LENGTH = 15000;
export const MIN_INPUT_LENGTH = 3;

export interface InputValidationResult {
  valid: boolean;
  value: string;
  error?: string;
}

export function validateStudyInput(raw: unknown): InputValidationResult {
  if (typeof raw !== 'string') {
    return {
      valid: false,
      value: '',
      error: 'Enter a topic or paste your lecture notes first.',
    };
  }

  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return {
      valid: false,
      value: '',
      error: 'Enter a topic or paste your lecture notes first.',
    };
  }

  if (trimmed.length < MIN_INPUT_LENGTH) {
    return {
      valid: false,
      value: trimmed,
      error: 'Please enter at least 3 characters so we can build a useful study kit.',
    };
  }

  if (trimmed.length > MAX_INPUT_LENGTH) {
    return {
      valid: false,
      value: trimmed.slice(0, MAX_INPUT_LENGTH),
      error: `Notes are too long. Please keep your input under ${MAX_INPUT_LENGTH.toLocaleString()} characters.`,
    };
  }

  return { valid: true, value: trimmed };
}

function asNonEmptyString(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const cleaned = val.trim();
  return cleaned.length > 0 ? cleaned : null;
}

export function parseStudyKitResponse(rawJson: string): StudyKit {
  let parsed: unknown;
  try {
    // Strip accidental markdown code fences if a model emits them
    const cleaned = rawJson
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error('Could not read the generated study kit. Please try again.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Generated study kit format was invalid. Please try again.');
  }

  const record = parsed as Record<string, unknown>;
  const title = asNonEmptyString(record.title) ?? 'Study Kit';

  const rawSummary = Array.isArray(record.summary) ? record.summary : [];
  const summary = rawSummary
    .map((item) => asNonEmptyString(item))
    .filter((item): item is string => item !== null)
    .slice(0, 5);

  if (summary.length < 5) {
    throw new Error('The generated summary was incomplete. Please try again.');
  }

  const rawFlashcards = Array.isArray(record.flashcards) ? record.flashcards : [];
  const flashcards: Flashcard[] = rawFlashcards
    .map((card, idx) => {
      if (!card || typeof card !== 'object') return null;
      const c = card as Record<string, unknown>;
      const question = asNonEmptyString(c.question);
      const answer = asNonEmptyString(c.answer);
      if (!question || !answer) return null;
      return {
        id: `fc-${idx + 1}`,
        question,
        answer,
      };
    })
    .filter((item): item is Flashcard => item !== null)
    .slice(0, 5);

  if (flashcards.length < 5) {
    throw new Error('The generated flashcards were incomplete. Please try again.');
  }

  const rawQuiz = Array.isArray(record.quiz) ? record.quiz : [];
  const quiz: QuizQuestion[] = rawQuiz
    .map((item, idx) => {
      if (!item || typeof item !== 'object') return null;
      const q = item as Record<string, unknown>;
      const question = asNonEmptyString(q.question);
      const explanation = asNonEmptyString(q.explanation);
      const rawOptions = Array.isArray(q.options) ? q.options : [];
      const options = rawOptions
        .map((opt) => asNonEmptyString(opt))
        .filter((opt): opt is string => opt !== null);

      const rawCorrect = q.correctIndex;
      const correctIndex =
        typeof rawCorrect === 'number' && Number.isInteger(rawCorrect)
          ? rawCorrect
          : -1;

      if (
        !question ||
        !explanation ||
        options.length !== 4 ||
        correctIndex < 0 ||
        correctIndex > 3
      ) {
        return null;
      }

      return {
        id: `q-${idx + 1}`,
        question,
        options: [options[0], options[1], options[2], options[3]] as [
          string,
          string,
          string,
          string,
        ],
        correctIndex,
        explanation,
      };
    })
    .filter((item): item is QuizQuestion => item !== null)
    .slice(0, 5);

  if (quiz.length < 5) {
    throw new Error('The generated quiz was incomplete. Please try again.');
  }

  return {
    title,
    summary,
    flashcards,
    quiz,
  };
}

export interface QuizScoreSummary {
  answeredCount: number;
  correctCount: number;
  total: number;
  isComplete: boolean;
}

export function calculateQuizScore(
  questions: QuizQuestion[],
  selectedAnswers: Record<string, number>,
): QuizScoreSummary {
  const total = questions.length;
  let answeredCount = 0;
  let correctCount = 0;

  for (const question of questions) {
    const choice = selectedAnswers[question.id];
    if (typeof choice === 'number' && choice >= 0 && choice < question.options.length) {
      answeredCount += 1;
      if (choice === question.correctIndex) {
        correctCount += 1;
      }
    }
  }

  return {
    answeredCount,
    correctCount,
    total,
    isComplete: total > 0 && answeredCount === total,
  };
}

export function getScoreFeedback(correctCount: number, total: number): string {
  if (total === 0) return '';
  const ratio = correctCount / total;
  if (ratio === 1) return 'Perfect score. You have a solid grasp of this material.';
  if (ratio >= 0.8) return 'Great work. Review the missed explanation to lock it in.';
  if (ratio >= 0.6) return 'Good start. Flip through the flashcards once more to reinforce weak spots.';
  return 'Keep practicing. Re-read the summary bullets and try the quiz again.';
}

export function resolveInitialTheme(stored: string | null, prefersDark: boolean): ThemeMode {
  if (stored === 'dark' || stored === 'light') {
    return stored;
  }
  return prefersDark ? 'dark' : 'light';
}

export function nextTheme(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}
