import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  PUBLIC_VIGNETTES,
  selectVignetteForConfig,
} from './src/shared/vignettesPublic.ts';
import type {
  CaseCategorySelection,
  CaseConfiguration,
  CaseFormat,
  ConcealmentLevel,
  PublicVignette,
  ReferenceManual,
  RoundRecord,
  StudentSubmissionInput,
} from './src/shared/types.ts';
import {
  checkAndReserveQuota,
  createNewSession,
  getCaseFromSession,
  getOrValidateSession,
  registerCaseInSession,
  releaseInFlight,
} from './src/server/sessionStore.ts';
import {
  generateFinalRubricEvaluation,
  generateSocraticAndRoundEvaluation,
  generateVignetteWavAudio,
  mapGeminiErrorToUserMessage,
} from './src/server/geminiService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

const VALID_CATEGORIES = new Set<CaseCategorySelection>([
  'sustancias',
  'juego_patologico',
  'videojuegos',
  'conducta_sexual',
  'mixto_ciego',
]);

const VALID_MANUALS = new Set<ReferenceManual>([
  'DSM-5-TR',
  'CIE-11',
  'Contraste DSM-5-TR / CIE-11',
]);

const VALID_CONCEALMENT = new Set<ConcealmentLevel>([
  'racionalizacion_leve',
  'defensa_moderada',
  'presentacion_somatica',
]);

const VALID_FORMATS = new Set<CaseFormat>([
  'audio_autorregistro',
  'video_nota_clinica',
  'multimodal_completo',
]);

function isAllowedOrigin(originHeader: string | undefined, req: Request): boolean {
  if (!originHeader) return true; // Same-origin or server-side curl
  try {
    const parsed = new URL(originHeader);
    const reqHost = req.get('x-forwarded-host') || req.get('host') || '';
    if (reqHost && parsed.host === reqHost) return true;

    if (process.env.APP_URL) {
      try {
        const appUrl = new URL(process.env.APP_URL);
        if (parsed.origin === appUrl.origin) return true;
      } catch {
        // Ignore malformed APP_URL
      }
    }

    if (process.env.ALLOWED_ORIGINS) {
      const allowedList = process.env.ALLOWED_ORIGINS.split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (allowedList.includes(parsed.origin)) return true;
    }

    // Brightspace / D2L LTI iframe compatibility
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname.endsWith('.brightspace.com') ||
        parsed.hostname.endsWith('.d2l.com') ||
        parsed.hostname.endsWith('.run.app'))
    ) {
      return true;
    }

    return parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch {
    return false;
  }
}

function cleanTextField(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function extractBearerToken(req: Request): string | undefined {
  const auth = req.get('authorization');
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return auth.slice('Bearer '.length).trim();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Brightspace-friendly origin validation & security headers
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const origin = req.get('origin');
    if (origin && !isAllowedOrigin(origin, req)) {
      res.status(403).json({
        error: 'Origen no autorizado para acceder a los servicios clínicos de esta aplicación.',
      });
      return;
    }

    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // 1. Ephemeral zero-config session bootstrap
  app.post('/api/session', (_req: Request, res: Response) => {
    const { token } = createNewSession();
    res.json({
      sessionToken: token,
      maxRoundsDefault: 5,
      quotaLimitPerHour: 45,
    });
  });

  // 2. Start a configured clinical case
  app.post('/api/cases', (req: Request, res: Response) => {
    const session = getOrValidateSession(extractBearerToken(req));
    if (!session) {
      res.status(401).json({
        error: 'Tu sesión expiró o no es válida. Recarga o inicia una nueva sesión clínica.',
      });
      return;
    }

    const body = req.body ?? {};
    const categorySelection = VALID_CATEGORIES.has(body.categorySelection)
      ? (body.categorySelection as CaseCategorySelection)
      : 'mixto_ciego';
    const manual = VALID_MANUALS.has(body.manual)
      ? (body.manual as ReferenceManual)
      : 'Contraste DSM-5-TR / CIE-11';
    const concealmentLevel = VALID_CONCEALMENT.has(body.concealmentLevel)
      ? (body.concealmentLevel as ConcealmentLevel)
      : 'defensa_moderada';
    const format = VALID_FORMATS.has(body.format)
      ? (body.format as CaseFormat)
      : 'multimodal_completo';

    const rawRounds = Number(body.maxRounds);
    const maxRounds = Number.isInteger(rawRounds) && rawRounds >= 5 && rawRounds <= 7 ? rawRounds : 5;
    const blindMode = categorySelection === 'mixto_ciego' || Boolean(body.blindMode);

    const config: CaseConfiguration = {
      categorySelection,
      manual,
      concealmentLevel,
      format,
      maxRounds,
      blindMode,
    };

    const rawVignette = selectVignetteForConfig(config);
    // Strip identifying category label in blind mode so the client cannot inspect the diagnosis
    const clientVignette: PublicVignette = blindMode
      ? {
          ...rawVignette,
          areaLabel: 'Diagnóstico reservado (Modo mixto / ciego)',
        }
      : rawVignette;

    const caseSession = registerCaseInSession(session, config, rawVignette);
    res.json({
      caseSession: {
        ...caseSession,
        vignette: clientVignette,
      },
    });
  });

  // 3. Synthesize or stream cached WAV clinical interview audio
  app.get('/api/vignettes/:vignetteId/audio', async (req: Request, res: Response) => {
    const session = getOrValidateSession(extractBearerToken(req));
    if (!session) {
      res.status(401).json({
        error: 'Sesión no válida para reproducir el audio clínico.',
      });
      return;
    }

    const vignetteId = String(req.params.vignetteId || '');
    const vignette = PUBLIC_VIGNETTES[vignetteId];
    if (!vignette) {
      res.status(404).json({ error: 'Viñeta clínica no encontrada.' });
      return;
    }

    try {
      const wavBuffer = await generateVignetteWavAudio(vignette);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.setHeader('Cache-Control', 'private, max-age=3600');
      res.send(wavBuffer);
    } catch (err) {
      const mapped = mapGeminiErrorToUserMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 4. Submit a student round (triggers Socratic Supervisor + Formative Round Evaluator)
  app.post('/api/cases/:caseSessionId/rounds', async (req: Request, res: Response) => {
    const session = getOrValidateSession(extractBearerToken(req));
    if (!session) {
      res.status(401).json({
        error: 'Tu sesión clínica expiró. Conserva tu texto, recarga la página o inicia un nuevo caso.',
      });
      return;
    }

    const caseSessionId = String(req.params.caseSessionId || '');
    const storedCase = getCaseFromSession(session, caseSessionId);
    if (!storedCase) {
      res.status(404).json({ error: 'No se encontró el expediente activo de este caso.' });
      return;
    }

    if (storedCase.finalEvaluation) {
      res.status(400).json({
        error: 'Este caso ya fue cerrado con dictamen final. Inicia un «Nuevo caso» para continuar practicando.',
      });
      return;
    }

    const nextRoundNumber = storedCase.rounds.length + 1;
    if (nextRoundNumber > storedCase.caseSession.config.maxRounds) {
      res.status(400).json({
        error: `Se alcanzó el máximo de ${storedCase.caseSession.config.maxRounds} rondas. Solicita la evaluación final con rúbrica (1–4).`,
      });
      return;
    }

    const body = req.body ?? {};
    const studentInput: StudentSubmissionInput = {
      timestampRef: cleanTextField(body.timestampRef, 80),
      documentQuote: cleanTextField(body.documentQuote, 1200),
      cognitiveManifestation: cleanTextField(body.cognitiveManifestation, 1800),
      emotionalManifestation: cleanTextField(body.emotionalManifestation, 1800),
      behavioralManifestation: cleanTextField(body.behavioralManifestation, 1800),
      diagnosticHypothesis: cleanTextField(body.diagnosticHypothesis, 2000),
    };

    if (
      !studentInput.cognitiveManifestation ||
      !studentInput.emotionalManifestation ||
      !studentInput.behavioralManifestation ||
      !studentInput.diagnosticHypothesis
    ) {
      res.status(400).json({
        error:
          'Completa los tres planos de discriminación (cognitivo, emocional y conductual) y tu hipótesis diagnóstica antes de enviar.',
      });
      return;
    }

    if (!studentInput.timestampRef && !studentInput.documentQuote) {
      res.status(400).json({
        error:
          'Toda hipótesis debe anclarse en evidencia observable: selecciona un timestamp o incluye una cita de la nota/autorregistro.',
      });
      return;
    }

    const quota = checkAndReserveQuota(session);
    if (!quota.allowed) {
      res.status(429).json({
        error: quota.reason,
        retryAfterSec: quota.retryAfterSec,
      });
      return;
    }

    try {
      const aiOutputs = await generateSocraticAndRoundEvaluation({
        config: storedCase.caseSession.config,
        vignette: storedCase.caseSession.vignette,
        history: storedCase.rounds,
        studentInput,
        currentRound: nextRoundNumber,
      });

      const roundRecord: RoundRecord = {
        roundNumber: nextRoundNumber,
        submittedAt: new Date().toISOString(),
        studentInput,
        socraticSupervisor: aiOutputs.socraticSupervisor,
        formativeEvaluator: aiOutputs.formativeEvaluator,
      };

      storedCase.rounds.push(roundRecord);

      res.json({
        round: roundRecord,
        remainingQuota: quota.remainingQuota,
        isFinalRoundReached: nextRoundNumber >= storedCase.caseSession.config.maxRounds,
      });
    } catch (err) {
      const mapped = mapGeminiErrorToUserMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    } finally {
      releaseInFlight(session);
    }
  });

  // 5. Trigger Final Rubric Evaluation (1-4) and Diagnostic Disclosure
  app.post('/api/cases/:caseSessionId/evaluate', async (req: Request, res: Response) => {
    const session = getOrValidateSession(extractBearerToken(req));
    if (!session) {
      res.status(401).json({
        error: 'Tu sesión expiró. Por favor reinicia la sesión.',
      });
      return;
    }

    const caseSessionId = String(req.params.caseSessionId || '');
    const storedCase = getCaseFromSession(session, caseSessionId);
    if (!storedCase) {
      res.status(404).json({ error: 'Caso clínico no encontrado en la sesión actual.' });
      return;
    }

    if (storedCase.rounds.length === 0) {
      res.status(400).json({
        error: 'Envía al menos una ronda de análisis semiológico antes de solicitar la evaluación con rúbrica.',
      });
      return;
    }

    if (storedCase.finalEvaluation) {
      res.json({ evaluation: storedCase.finalEvaluation });
      return;
    }

    const quota = checkAndReserveQuota(session);
    if (!quota.allowed) {
      res.status(429).json({
        error: quota.reason,
        retryAfterSec: quota.retryAfterSec,
      });
      return;
    }

    try {
      const evaluation = await generateFinalRubricEvaluation({
        config: storedCase.caseSession.config,
        vignette: storedCase.caseSession.vignette,
        rounds: storedCase.rounds,
      });
      storedCase.finalEvaluation = evaluation;
      res.json({ evaluation, remainingQuota: quota.remainingQuota });
    } catch (err) {
      const mapped = mapGeminiErrorToUserMessage(err);
      res.status(mapped.status).json({ error: mapped.message });
    } finally {
      releaseInFlight(session);
    }
  });

  // Vite middleware in development; static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Clínica de Semiología Oculta ejecutándose en http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Error fatal al iniciar el servidor:', err);
  process.exit(1);
});
