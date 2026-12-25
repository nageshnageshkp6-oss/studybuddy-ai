import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  validateStudyInput,
  parseStudyKitResponse,
} from './src/utils/studyKit.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const STUDY_KIT_SCHEMA = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: 'A short, clean title for the study topic (2 to 6 words).',
    },
    summary: {
      type: 'array',
      description: 'Exactly 5 short, beginner-friendly bullet points.',
      items: { type: 'string' },
    },
    flashcards: {
      type: 'array',
      description: 'Exactly 5 question-and-answer flashcards.',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string', description: 'Short front-of-card question.' },
          answer: { type: 'string', description: 'Clear, concise back-of-card answer.' },
        },
        required: ['question', 'answer'],
      },
    },
    quiz: {
      type: 'array',
      description: 'Exactly 5 multiple-choice questions.',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string', description: 'Clear multiple-choice question.' },
          options: {
            type: 'array',
            description: 'Exactly 4 distinct answer choices.',
            items: { type: 'string' },
          },
          correctIndex: {
            type: 'integer',
            description: 'Zero-based index (0, 1, 2, or 3) of the correct option.',
          },
          explanation: {
            type: 'string',
            description: 'Exactly one concise sentence explaining why the correct option is right.',
          },
        },
        required: ['question', 'options', 'correctIndex', 'explanation'],
      },
    },
  },
  required: ['title', 'summary', 'flashcards', 'quiz'],
};

const SYSTEM_INSTRUCTION = [
  'You are StudyBuddy AI, a clear, supportive college tutor.',
  'Given either a topic name or pasted lecture notes, produce a complete beginner-friendly study kit in strict JSON matching the requested schema.',
  'Rules:',
  '- title: concise 2-6 word heading.',
  '- summary: exactly 5 short bullet points (each 1 clear sentence, no bullet symbols at the start, no markdown).',
  '- flashcards: exactly 5 clickable study cards with a focused question and a crisp 1-2 sentence answer.',
  '- quiz: exactly 5 multiple-choice questions, each with exactly 4 plausible options, one correctIndex (0-3), and a 1-sentence explanation.',
  '- Double-check EVERY quiz question so that options[correctIndex] is 100% factually correct and strictly agrees with its explanation.',
  '- Spread correctIndex values naturally across 0, 1, 2, and 3.',
  '- Base facts on the pasted notes whenever notes are provided.',
  '- Keep language direct, accurate, and easy for a college student to scan quickly.',
].join('\n');

function extractErrorMessage(err: unknown): { status: number; message: string } {
  const errObj = err as { status?: number; message?: string } | undefined;
  const rawMessage = typeof errObj?.message === 'string' ? errObj.message : '';
  const status = typeof errObj?.status === 'number' ? errObj.status : 500;

  if (status === 403 || /PERMISSION_DENIED|API_KEY_INVALID/i.test(rawMessage)) {
    return {
      status: 403,
      message: 'Your Gemini API key appears invalid or missing permissions. Check it in Settings > Secrets.',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(rawMessage)) {
    return {
      status: 429,
      message: 'Study kit generation is temporarily rate limited. Please wait a moment and try again.',
    };
  }
  if (status === 400 && /API key/i.test(rawMessage)) {
    return {
      status: 400,
      message: 'Your Gemini API key could not be verified. Check it in Settings > Secrets.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage && !/key|secret|token/i.test(rawMessage) && rawMessage.length < 180
      ? rawMessage
      : 'Unable to generate your study kit right now. Please try again.',
  };
}

async function createStudyKitWithRetry(ai: GoogleGenAI, promptText: string) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: promptText,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: STUDY_KIT_SCHEMA,
        },
      });
      const outputText = interaction.output_text;
      if (!outputText) {
        throw new Error('The AI returned an empty response. Please try again.');
      }
      return parseStudyKitResponse(outputText);
    } catch (err) {
      lastError = err;
      const errObj = err as { status?: number } | undefined;
      const retryable = errObj?.status === 503 || errObj?.status === 502 || errObj?.status === 504;
      if (!retryable || attempt === 1) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const ai = process.env.GEMINI_API_KEY
    ? new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      })
    : null;

  app.post('/api/study-kit', async (req, res) => {
    const validation = validateStudyInput(req.body?.input);
    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const activeClient =
      ai ??
      (process.env.GEMINI_API_KEY
        ? new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY,
            httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
          })
        : null);

    if (!activeClient) {
      res.status(503).json({
        error: 'Gemini API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    try {
      const promptText =
        validation.value.length < 120 && !validation.value.includes('\n')
          ? `Create a college-level beginner-friendly Study Kit for the topic:\n\n${validation.value}`
          : `Create a college-level beginner-friendly Study Kit from these lecture notes:\n\n${validation.value}`;

      const studyKit = await createStudyKitWithRetry(activeClient, promptText);
      res.json({ studyKit });
    } catch (err) {
      console.error('[api/study-kit] error:', err);
      const { status, message } = extractErrorMessage(err);
      res.status(status).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StudyBuddy AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
