import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { analyzeUrlLocally } from './src/utils/urlAnalyzer.ts';
import {
  generateTrackingId,
  inferReportSeverity,
  SEEDED_REPORTS,
  validateReportInput,
  type IncidentCategory,
  type ThreatReport,
} from './src/utils/reportHelpers.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), '.data');
const REPORTS_FILE = path.resolve(DATA_DIR, 'reports.json');

function getGeminiClient(): GoogleGenAI | null {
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

function loadServerReports(): ThreatReport[] {
  try {
    if (!fs.existsSync(REPORTS_FILE)) {
      return [...SEEDED_REPORTS];
    }
    const raw = fs.readFileSync(REPORTS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as ThreatReport[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return [...SEEDED_REPORTS];
  } catch {
    return [...SEEDED_REPORTS];
  }
}

function saveServerReports(reports: ThreatReport[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(REPORTS_FILE, JSON.stringify(reports.slice(0, 100), null, 2), 'utf-8');
  } catch (err) {
    console.error('Could not persist reports to disk:', err);
  }
}

function sanitizeText(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  let reportsStore: ThreatReport[] = loadServerReports();

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'cyber-shield' });
  });

  // Module 2: Phishing & URL Analyzer with Gemini AI explanation + automatic local fallback
  app.post('/api/analyze-url', async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url : '';
    let localResult;
    try {
      localResult = analyzeUrlLocally(rawUrl);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid URL provided.';
      return res.status(400).json({ error: message });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.json(localResult);
    }

    try {
      const redFlagSummary =
        localResult.redFlags.length > 0
          ? localResult.redFlags.map((f) => `- ${f.label}: ${f.detail}`).join('\n')
          : 'No phishing red flags detected.';

      const prompt = [
        `URL Hostname: ${localResult.hostname}`,
        `Protocol: ${localResult.protocol}`,
        `Heuristic Risk Score: ${localResult.riskScore}/100`,
        `Verdict: ${localResult.verdict}`,
        `Findings:\n${redFlagSummary}`,
        '',
        'Write a clear, calm, plain-English cybersecurity explanation in 2 to 3 short sentences for students, senior citizens, and Indian banking customers. Explain why this URL received this verdict and state one concrete safe next step (mentioning 1930 / cybercrime.gov.in if High Risk). Do not use markdown formatting or bullet points.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a public-interest cybersecurity educator for Cyber Shield. Keep explanations accurate, empathetic, concise (2-3 plain sentences), and easy for non-technical users and senior citizens to understand. Never tell users to click a suspicious link.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const aiText = response.text?.trim();
      if (aiText && aiText.length > 20) {
        return res.json({
          ...localResult,
          explanation: aiText,
          aiSource: 'gemini',
        });
      }
      return res.json(localResult);
    } catch (err) {
      console.warn('Gemini explanation unavailable, serving local heuristic fallback:', err instanceof Error ? err.message : err);
      return res.json(localResult);
    }
  });

  // Module 6: Live Community Threat Alert Feed
  app.get('/api/reports', (_req, res) => {
    res.json({ reports: reportsStore });
  });

  app.post('/api/reports', (req, res) => {
    const category = typeof req.body?.category === 'string' ? (req.body.category.trim() as IncidentCategory) : ('' as IncidentCategory);
    const indicator = typeof req.body?.indicator === 'string' ? sanitizeText(req.body.indicator) : '';
    const description = typeof req.body?.description === 'string' ? sanitizeText(req.body.description) : '';

    const validation = validateReportInput({ category, indicator, description });
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    let id = generateTrackingId();
    while (reportsStore.some((r) => r.id === id)) {
      id = generateTrackingId();
    }

    const newReport: ThreatReport = {
      id,
      category,
      indicator,
      description,
      severity: inferReportSeverity(category, description),
      reportedAt: new Date().toISOString(),
      source: 'server',
    };

    reportsStore = [newReport, ...reportsStore].slice(0, 100);
    saveServerReports(reportsStore);

    return res.status(201).json({
      report: newReport,
      reports: reportsStore,
    });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cyber Shield server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Cyber Shield server:', err);
  process.exit(1);
});
