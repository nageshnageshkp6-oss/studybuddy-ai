import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateStudyInput,
  parseStudyKitResponse,
  calculateQuizScore,
  getScoreFeedback,
  resolveInitialTheme,
  nextTheme,
  MAX_INPUT_LENGTH,
} from './studyKit';

const VALID_SAMPLE_JSON = JSON.stringify({
  title: 'Python Loops Basics',
  summary: [
    'A for loop iterates over each item in a sequence like a list or range.',
    'A while loop repeats a block of code as long as its condition stays true.',
    'The range() function generates a sequence of numbers for counting loops.',
    'Use break to exit a loop early when a condition is met.',
    'Use continue to skip the rest of the current iteration and move to the next.',
  ],
  flashcards: [
    { question: 'What does a for loop do?', answer: 'It iterates over each element in a sequence.' },
    { question: 'When does a while loop stop?', answer: 'When its boolean condition evaluates to False.' },
    { question: 'What does range(3) produce?', answer: 'The sequence of integers 0, 1, and 2.' },
    { question: 'What does break do?', answer: 'It terminates the nearest enclosing loop immediately.' },
    { question: 'What does continue do?', answer: 'It skips to the next iteration of the loop.' },
  ],
  quiz: [
    {
      question: 'Which keyword skips to the next loop iteration?',
      options: ['stop', 'continue', 'pass', 'return'],
      correctIndex: 1,
      explanation: 'The continue statement skips the remaining code in the current pass and starts the next iteration.',
    },
    {
      question: 'What numbers does range(1, 4) yield?',
      options: ['1, 2, 3, 4', '0, 1, 2, 3', '1, 2, 3', '2, 3, 4'],
      correctIndex: 2,
      explanation: 'range(start, stop) includes the start value and stops just before the stop value.',
    },
    {
      question: 'Which loop checks a condition before each pass?',
      options: ['while', 'for-each', 'repeat', 'switch'],
      correctIndex: 0,
      explanation: 'A while loop evaluates its condition before running the loop body each time.',
    },
    {
      question: 'What exits a loop immediately?',
      options: ['skip', 'exit', 'break', 'end'],
      correctIndex: 2,
      explanation: 'The break keyword immediately stops the loop and moves to the statement after it.',
    },
    {
      question: 'What can cause an infinite while loop?',
      options: [
        'Using range()',
        'Never updating the loop condition variable',
        'Using break inside the loop',
        'Printing inside the loop',
      ],
      correctIndex: 1,
      explanation: 'If the condition never becomes False, the while loop keeps running indefinitely.',
    },
  ],
});

test('validateStudyInput rejects empty, short, and oversized inputs', () => {
  assert.equal(validateStudyInput('').valid, false);
  assert.equal(validateStudyInput('   \n  ').valid, false);
  assert.equal(validateStudyInput('hi').valid, false);
  assert.equal(validateStudyInput(null).valid, false);
  assert.equal(validateStudyInput('a'.repeat(MAX_INPUT_LENGTH + 1)).valid, false);
});

test('validateStudyInput trims and accepts valid topics and notes', () => {
  const result = validateStudyInput('  Matrix Multiplication  ');
  assert.equal(result.valid, true);
  assert.equal(result.value, 'Matrix Multiplication');
});

test('parseStudyKitResponse parses valid JSON with 5 items per section', () => {
  const kit = parseStudyKitResponse(VALID_SAMPLE_JSON);
  assert.equal(kit.title, 'Python Loops Basics');
  assert.equal(kit.summary.length, 5);
  assert.equal(kit.flashcards.length, 5);
  assert.equal(kit.quiz.length, 5);
  assert.equal(kit.quiz[0].options.length, 4);
  assert.equal(kit.quiz[0].correctIndex, 1);
  assert.equal(kit.flashcards[0].id, 'fc-1');
  assert.equal(kit.quiz[4].id, 'q-5');
});

test('parseStudyKitResponse strips markdown fences', () => {
  const wrapped = '```json\n' + VALID_SAMPLE_JSON + '\n```';
  const kit = parseStudyKitResponse(wrapped);
  assert.equal(kit.summary.length, 5);
});

test('parseStudyKitResponse rejects malformed or incomplete JSON', () => {
  assert.throws(() => parseStudyKitResponse('{invalid'));
  assert.throws(() =>
    parseStudyKitResponse(
      JSON.stringify({
        title: 'Incomplete',
        summary: ['only one'],
        flashcards: [],
        quiz: [],
      }),
    ),
  );
});

test('calculateQuizScore tracks answered count, accuracy, and completion', () => {
  const kit = parseStudyKitResponse(VALID_SAMPLE_JSON);

  const partial = calculateQuizScore(kit.quiz, {
    'q-1': 1, // correct
    'q-2': 0, // wrong
  });
  assert.equal(partial.answeredCount, 2);
  assert.equal(partial.correctCount, 1);
  assert.equal(partial.total, 5);
  assert.equal(partial.isComplete, false);

  const full = calculateQuizScore(kit.quiz, {
    'q-1': 1,
    'q-2': 2,
    'q-3': 0,
    'q-4': 2,
    'q-5': 1,
  });
  assert.equal(full.answeredCount, 5);
  assert.equal(full.correctCount, 5);
  assert.equal(full.isComplete, true);
});

test('getScoreFeedback returns appropriate plain-language messages', () => {
  assert.match(getScoreFeedback(5, 5), /Perfect/i);
  assert.match(getScoreFeedback(4, 5), /Great work/i);
  assert.match(getScoreFeedback(3, 5), /Good start/i);
  assert.match(getScoreFeedback(1, 5), /Keep practicing/i);
});

test('theme helpers resolve stored preference and toggle cleanly', () => {
  assert.equal(resolveInitialTheme('dark', false), 'dark');
  assert.equal(resolveInitialTheme('light', true), 'light');
  assert.equal(resolveInitialTheme(null, true), 'dark');
  assert.equal(resolveInitialTheme(null, false), 'light');
  assert.equal(nextTheme('dark'), 'light');
  assert.equal(nextTheme('light'), 'dark');
});
