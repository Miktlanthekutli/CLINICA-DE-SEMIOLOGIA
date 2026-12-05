import crypto from 'node:crypto';
import type {
  ActiveCaseSession,
  CaseConfiguration,
  FinalEvaluationPayload,
  RoundRecord,
} from '../shared/types.ts';

interface StoredSessionData {
  sessionId: string;
  createdAtMs: number;
  aiRequestTimestamps: number[];
  inFlight: boolean;
  cases: Map<
    string,
    {
      caseSession: ActiveCaseSession;
      rounds: RoundRecord[];
      finalEvaluation: FinalEvaluationPayload | null;
    }
  >;
}

const SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours
const RATE_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_AI_CALLS_PER_HOUR = 45;
const MIN_INTERVAL_MS = 1200;

const SIGNING_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const sessions = new Map<string, StoredSessionData>();

function signSessionId(sessionId: string): string {
  const hmac = crypto.createHmac('sha256', SIGNING_SECRET).update(sessionId).digest('hex');
  return `${sessionId}.${hmac}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [sessionId, sig] = parts;
  if (!sessionId || !sig || sessionId.length > 80 || sig.length !== 64) return null;

  const expected = crypto.createHmac('sha256', SIGNING_SECRET).update(sessionId).digest('hex');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return sessionId;
}

export function createNewSession(): { token: string; sessionId: string } {
  cleanupExpiredSessions();
  const sessionId = crypto.randomUUID();
  sessions.set(sessionId, {
    sessionId,
    createdAtMs: Date.now(),
    aiRequestTimestamps: [],
    inFlight: false,
    cases: new Map(),
  });
  return { token: signSessionId(sessionId), sessionId };
}

export function getOrValidateSession(token: string | undefined): StoredSessionData | null {
  const sessionId = verifySessionToken(token);
  if (!sessionId) return null;
  const existing = sessions.get(sessionId);
  if (!existing) return null;
  if (Date.now() - existing.createdAtMs > SESSION_TTL_MS) {
    sessions.delete(sessionId);
    return null;
  }
  return existing;
}

export function checkAndReserveQuota(session: StoredSessionData): {
  allowed: boolean;
  reason?: string;
  retryAfterSec?: number;
  remainingQuota: number;
} {
  const now = Date.now();
  session.aiRequestTimestamps = session.aiRequestTimestamps.filter((ts) => now - ts < RATE_WINDOW_MS);

  if (session.inFlight) {
    return {
      allowed: false,
      reason: 'Hay una consulta clínica en proceso. Espera a que concluya antes de enviar otra.',
      retryAfterSec: 2,
      remainingQuota: Math.max(0, MAX_AI_CALLS_PER_HOUR - session.aiRequestTimestamps.length),
    };
  }

  const lastTs = session.aiRequestTimestamps[session.aiRequestTimestamps.length - 1];
  if (lastTs && now - lastTs < MIN_INTERVAL_MS) {
    return {
      allowed: false,
      reason: 'Por favor espera un momento antes de enviar una nueva intervención.',
      retryAfterSec: 2,
      remainingQuota: Math.max(0, MAX_AI_CALLS_PER_HOUR - session.aiRequestTimestamps.length),
    };
  }

  if (session.aiRequestTimestamps.length >= MAX_AI_CALLS_PER_HOUR) {
    return {
      allowed: false,
      reason:
        'Se alcanzó el límite temporal de consultas de IA para esta sesión (45 por hora). Descarga tu informe o inicia una nueva sesión más tarde.',
      retryAfterSec: 60,
      remainingQuota: 0,
    };
  }

  session.inFlight = true;
  session.aiRequestTimestamps.push(now);
  return {
    allowed: true,
    remainingQuota: MAX_AI_CALLS_PER_HOUR - session.aiRequestTimestamps.length,
  };
}

export function releaseInFlight(session: StoredSessionData): void {
  session.inFlight = false;
}

export function registerCaseInSession(
  session: StoredSessionData,
  config: CaseConfiguration,
  vignette: ActiveCaseSession['vignette']
): ActiveCaseSession {
  const caseSessionId = crypto.randomUUID();
  const caseSession: ActiveCaseSession = {
    caseSessionId,
    config,
    vignette,
    createdAt: new Date().toISOString(),
  };

  session.cases.set(caseSessionId, {
    caseSession,
    rounds: [],
    finalEvaluation: null,
  });

  return caseSession;
}

export function getCaseFromSession(session: StoredSessionData, caseSessionId: string) {
  return session.cases.get(caseSessionId) ?? null;
}

function cleanupExpiredSessions(): void {
  const now = Date.now();
  for (const [id, data] of sessions.entries()) {
    if (now - data.createdAtMs > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
}
