import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleAiError(res: Response, err: unknown) {
  console.error('Gemini API error:', err);
  const message =
    err instanceof Error ? err.message : 'Unexpected upstream AI error';
  const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
    ? 429
    : message.includes('403') || message.includes('API_KEY_INVALID')
      ? 403
      : 502;
  return res.status(status).json({
    error: message,
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, aiConfigured: Boolean(getAiClient()) });
  });

  // Module 25: Bilingual Conversational Civic Assistant & Natural-Language Search
  app.post('/api/ai/assistant', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured in the server environment. Please configure it in Settings > Secrets.',
      });
    }

    const { query, language = 'bn', contextSummary, userRole = 'member' } = req.body ?? {};
    if (typeof query !== 'string' || !query.trim() || query.length > 2000) {
      return res.status(400).json({ error: 'Valid query string (1-2000 chars) is required.' });
    }

    const safeContext =
      typeof contextSummary === 'string' ? contextSummary.slice(0, 6000) : '';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `User role: ${String(userRole)}\nPreferred language: ${language === 'en' ? 'English' : 'Bengali (বাংলা)'}\n\nPlatform public context:\n${safeContext}\n\nUser request:\n${query.trim()}`,
        config: {
          systemInstruction: `You are the AI National Civic Assistant for "হ্যালো! সবার আগে বাংলাদেশ" (Hello! Bangladesh First).
STRICT GOVERNANCE RULES:
1. Reply primarily in ${language === 'en' ? 'English' : 'natural, clear Bengali (বাংলা)'}.
2. Remain 100% politically neutral, citizen-focused, and inclusive. Never make political judgments or partisan recommendations.
3. NEVER claim to approve/reject members, suspend accounts, or execute sensitive administrative changes autonomously. If an administrative action is relevant, propose it in "suggestedAction" with "requiresHumanApproval: true".
4. NEVER access or fabricate private member data, NID numbers, phone numbers, or private messages.
5. Clearly cite which platform module/record supports your answer in "sources", and explicitly note that AI guidance is advisory.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: { type: Type.STRING },
              recommendedScreen: { type: Type.STRING },
              sources: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              suggestedAction: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  requiresHumanApproval: { type: Type.BOOLEAN },
                },
              },
              disclaimer: { type: Type.STRING },
            },
            required: ['answer', 'recommendedScreen', 'sources', 'disclaimer'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // Module 21: AI-Assisted National Intelligence Insights
  app.post('/api/ai/insights', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
    }

    const { aggregatedMetrics, language = 'bn' } = req.body ?? {};
    if (!aggregatedMetrics || typeof aggregatedMetrics !== 'object') {
      return res.status(400).json({ error: 'Aggregated metrics object is required.' });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Analyze these aggregated, anonymized civic metrics from Bangladesh:\n${JSON.stringify(aggregatedMetrics).slice(0, 5000)}`,
        config: {
          systemInstruction: `Generate civic decision-support insights in ${language === 'en' ? 'English' : 'Bengali (বাংলা)'}.
Distinguish verified observed figures from AI-estimated emerging trends. Never present predictions as established facts. Remain strictly non-partisan.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              emergingConcerns: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              methodologyNote: { type: Type.STRING },
            },
            required: ['summary', 'emergingConcerns', 'recommendations', 'methodologyNote'],
          },
        },
      });

      return res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // Module 25: Civic Issue Categorization, Duplicate Detection & Smart Form Completion
  app.post('/api/ai/triage-issue', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
    }

    const { draftText, existingIssues = [], language = 'bn' } = req.body ?? {};
    if (typeof draftText !== 'string' || !draftText.trim() || draftText.length > 2000) {
      return res.status(400).json({ error: 'Draft issue description is required.' });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Draft issue: ${draftText.trim()}\nExisting issue titles/districts: ${JSON.stringify(existingIssues).slice(0, 4000)}`,
        config: {
          systemInstruction: `Categorize this Bangladeshi civic issue into one of these exact categories: "সড়ক ও পরিবহন", "পানি ও পয়ঃনিষ্কাশন", "স্বাস্থ্যসেবা", "শিক্ষা অবকাঠামো", "বিদ্যুৎ ও জ্বালানি", "পরিবেশ ও নদী রক্ষা".
Suggest scope ("স্থানীয়", "আঞ্চলিক", or "জাতীয়"), a concise Bengali title, district if mentioned, and check for possible duplicates among existingIssues. Respond in ${language === 'en' ? 'English' : 'Bengali'}.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestedTitle: { type: Type.STRING },
              category: { type: Type.STRING },
              subCategory: { type: Type.STRING },
              scope: { type: Type.STRING },
              district: { type: Type.STRING },
              possibleDuplicateTitle: { type: Type.STRING },
              duplicateReason: { type: Type.STRING },
            },
            required: ['suggestedTitle', 'category', 'subCategory', 'scope'],
          },
        },
      });

      return res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // Module 25: Summarization, Language Simplification & Bengali <-> English Translation
  app.post('/api/ai/summarize', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
    }

    const { text, mode = 'summarize', targetLanguage = 'bn' } = req.body ?? {};
    if (typeof text !== 'string' || !text.trim() || text.length > 5000) {
      return res.status(400).json({ error: 'Text (1-5000 chars) is required.' });
    }

    const modePrompt =
      mode === 'translate'
        ? `Translate accurately and naturally into ${targetLanguage === 'en' ? 'English' : 'Bengali (বাংলা)'}.`
        : mode === 'simplify'
          ? `Rewrite in simple, accessible ${targetLanguage === 'en' ? 'English' : 'Bengali (বাংলা)'} for everyday citizens.`
          : `Summarize key points, decisions, and civic action items concisely in ${targetLanguage === 'en' ? 'English' : 'Bengali (বাংলা)'}.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `${modePrompt}\n\nSource text:\n${text.trim()}`,
      });
      return res.json({ result: (response.text ?? '').trim() });
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // Module 23: AI-Powered Transparent Expertise Discovery
  app.post('/api/ai/discover-experts', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
    }

    const { challenge, experts = [], language = 'bn' } = req.body ?? {};
    if (typeof challenge !== 'string' || !challenge.trim()) {
      return res.status(400).json({ error: 'Challenge description is required.' });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Civic challenge: ${challenge.trim()}\nDeclared consenting experts:\n${JSON.stringify(experts).slice(0, 5000)}`,
        config: {
          systemInstruction: `Recommend up to 3 relevant experts strictly from the provided consenting list based on their declared skills and professions.
Explain transparently WHY each expert matches. Never assign mandatory responsibility. Reply in ${language === 'en' ? 'English' : 'Bengali'}.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              rationaleSummary: { type: Type.STRING },
              matches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    memberId: { type: Type.STRING },
                    matchReason: { type: Type.STRING },
                  },
                  required: ['memberId', 'matchReason'],
                },
              },
            },
            required: ['rationaleSummary', 'matches'],
          },
        },
      });

      return res.json(JSON.parse((response.text ?? '{}').trim()));
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  // Module 25: Administrative Executive Report Generator
  app.post('/api/ai/admin-report', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
    }

    const { snapshot, language = 'bn' } = req.body ?? {};
    if (!snapshot || typeof snapshot !== 'object') {
      return res.status(400).json({ error: 'Snapshot data is required.' });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Create a structured administrative governance & civic impact report from this anonymized snapshot:\n${JSON.stringify(snapshot).slice(0, 6000)}`,
        config: {
          systemInstruction: `Write a neutral, factual administrative review summary in ${language === 'en' ? 'English' : 'Bengali (বাংলা)'}. Clearly state that all moderation or policy actions require authorized human review.`,
        },
      });
      return res.json({ report: (response.text ?? '').trim() });
    } catch (err) {
      return handleAiError(res, err);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
