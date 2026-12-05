import { useCallback, useEffect, useState } from 'react';
import { Award, Download, Loader2, RotateCcw } from 'lucide-react';
import type {
  ActiveCaseSession,
  CaseConfiguration,
  FinalEvaluationPayload,
  RoundRecord,
  StudentSubmissionInput,
} from './shared/types.ts';
import {
  CONCEALMENT_LABELS,
  FORMAT_LABELS,
  MANUAL_LABELS,
} from './shared/vignettesPublic.ts';
import { TopBar, type ActiveView } from './components/TopBar.tsx';
import { CaseConfigForm } from './components/CaseConfigForm.tsx';
import { MultimodalPlayer } from './components/MultimodalPlayer.tsx';
import { ClinicalDocumentsPanel } from './components/ClinicalDocumentsPanel.tsx';
import { AnalysisForm } from './components/AnalysisForm.tsx';
import { RoundHistoryTimeline } from './components/RoundHistoryTimeline.tsx';
import { RubricEvaluationPanel } from './components/RubricEvaluationPanel.tsx';
import { MethodologyGuide } from './components/MethodologyGuide.tsx';
import { downloadInterventionHtmlReport } from './utils/exportHtml.ts';

const EMPTY_FORM: StudentSubmissionInput = {
  timestampRef: '',
  documentQuote: '',
  cognitiveManifestation: '',
  emotionalManifestation: '',
  behavioralManifestation: '',
  diagnosticHypothesis: '',
};

export default function App() {
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState<boolean>(true);

  const [activeView, setActiveView] = useState<ActiveView>('config');
  const [activeCase, setActiveCase] = useState<ActiveCaseSession | null>(null);
  const [rounds, setRounds] = useState<RoundRecord[]>([]);
  const [finalEvaluation, setFinalEvaluation] = useState<FinalEvaluationPayload | null>(null);

  const [formState, setFormState] = useState<StudentSubmissionInput>(EMPTY_FORM);
  const [isStartingCase, setIsStartingCase] = useState<boolean>(false);
  const [startCaseError, setStartCaseError] = useState<string | null>(null);

  const [isSubmittingRound, setIsSubmittingRound] = useState<boolean>(false);
  const [roundError, setRoundError] = useState<string | null>(null);

  const [isEvaluatingFinal, setIsEvaluatingFinal] = useState<boolean>(false);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);

  const initSession = useCallback(async (): Promise<string | null> => {
    setIsBootstrapping(true);
    setSessionError(null);
    try {
      const res = await fetch('/api/session', { method: 'POST' });
      if (!res.ok) {
        throw new Error('No se pudo inicializar la sesión segura del entorno clínico.');
      }
      const data = await res.json();
      setSessionToken(data.sessionToken);
      return data.sessionToken as string;
    } catch (err) {
      setSessionError(
        err instanceof Error
          ? err.message
          : 'Error de conexión con el servidor institucional.'
      );
      return null;
    } finally {
      setIsBootstrapping(false);
    }
  }, []);

  useEffect(() => {
    initSession();
  }, [initSession]);

  const handleStartCase = async (config: CaseConfiguration) => {
    setIsStartingCase(true);
    setStartCaseError(null);
    try {
      let token = sessionToken;
      if (!token) {
        token = await initSession();
      }
      if (!token) {
        throw new Error('No fue posible establecer una sesión activa.');
      }

      const res = await fetch('/api/cases', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(config),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'No se pudo configurar el caso clínico.');
      }

      setActiveCase(data.caseSession);
      setRounds([]);
      setFinalEvaluation(null);
      setFormState(EMPTY_FORM);
      setRoundError(null);
      setEvaluationError(null);
      setActiveView('workspace');
    } catch (err) {
      setStartCaseError(
        err instanceof Error ? err.message : 'Error inesperado al crear el caso.'
      );
    } finally {
      setIsStartingCase(false);
    }
  };

  const handleSubmitRound = async () => {
    if (!activeCase || !sessionToken || isSubmittingRound) return;
    setIsSubmittingRound(true);
    setRoundError(null);

    try {
      const res = await fetch(`/api/cases/${encodeURIComponent(activeCase.caseSessionId)}/rounds`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify(formState),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'No se pudo procesar esta ronda de análisis.');
      }

      setRounds((prev) => [...prev, data.round as RoundRecord]);
      setFormState(EMPTY_FORM);
    } catch (err) {
      // Preserve formState on error so the student never loses typed text
      setRoundError(
        err instanceof Error
          ? err.message
          : 'Error al consultar la supervisión IA. Tu texto se conserva para reintentar.'
      );
    } finally {
      setIsSubmittingRound(false);
    }
  };

  const handleTriggerEvaluation = async () => {
    if (!activeCase || !sessionToken || isEvaluatingFinal || rounds.length === 0) return;
    setIsEvaluatingFinal(true);
    setEvaluationError(null);

    try {
      const res = await fetch(
        `/api/cases/${encodeURIComponent(activeCase.caseSessionId)}/evaluate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${sessionToken}`,
          },
        }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'No se pudo generar la evaluación con rúbrica.');
      }

      setFinalEvaluation(data.evaluation as FinalEvaluationPayload);
    } catch (err) {
      setEvaluationError(
        err instanceof Error
          ? err.message
          : 'Error al generar el dictamen final. Intenta nuevamente.'
      );
    } finally {
      setIsEvaluatingFinal(false);
    }
  };

  const handleCaptureTimestamp = (timestampLabel: string, suggestedQuote?: string) => {
    setFormState((prev) => ({
      ...prev,
      timestampRef: timestampLabel,
      documentQuote: prev.documentQuote || suggestedQuote || '',
    }));
  };

  const handleQuoteEvidence = (quote: string, timestampLabel?: string) => {
    setFormState((prev) => ({
      ...prev,
      timestampRef: timestampLabel || prev.timestampRef,
      documentQuote: quote,
    }));
  };

  const handleDownloadHtml = () => {
    if (!activeCase) return;
    downloadInterventionHtmlReport({
      caseSession: activeCase,
      rounds,
      finalEvaluation,
    });
  };

  const currentRoundNumber = rounds.length + 1;
  const maxRounds = activeCase?.config.maxRounds ?? 5;
  const isCycleCompleted = rounds.length >= maxRounds;

  const turnStatusLabel = finalEvaluation
    ? 'Ciclo cerrado con dictamen final'
    : isSubmittingRound
      ? 'Evaluando intervención...'
      : isCycleCompleted
        ? 'Rondas completadas · Listo para evaluación'
        : `Turno del estudiante · Ronda ${currentRoundNumber} de ${maxRounds}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar
        activeView={activeView}
        hasActiveCase={Boolean(activeCase)}
        onNavigate={setActiveView}
        onNewCase={() => setActiveView('config')}
      />

      {isBootstrapping && !sessionToken && (
        <div className="mx-auto max-w-[1120px] px-6 py-12 flex items-center gap-3 text-sm text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin text-sky-700" aria-hidden="true" />
          <span>Inicializando entorno clínico seguro...</span>
        </div>
      )}

      {sessionError && !sessionToken && (
        <div className="mx-auto max-w-[1120px] px-6 py-10">
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 flex flex-wrap items-center justify-between gap-4">
            <span>{sessionError}</span>
            <button
              type="button"
              onClick={initSession}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-800 hover:bg-red-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reintentar conexión
            </button>
          </div>
        </div>
      )}

      {activeView === 'config' && (
        <CaseConfigForm
          isSubmitting={isStartingCase}
          errorMessage={startCaseError}
          onStartCase={handleStartCase}
        />
      )}

      {activeView === 'guide' && (
        <MethodologyGuide
          onBackToSetup={() => setActiveView(activeCase ? 'workspace' : 'config')}
        />
      )}

      {activeView === 'workspace' && activeCase && sessionToken && (
        <main className="mx-auto max-w-[1440px] px-6 py-6 space-y-6">
          {/* Context Header Strip — clean unboxed metadata with · separators */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="font-mono-tabular font-semibold text-slate-900">
                  {activeCase.vignette.code}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeCase.vignette.areaLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{MANUAL_LABELS[activeCase.config.manual]}</span>
                <span aria-hidden="true">·</span>
                <span>{CONCEALMENT_LABELS[activeCase.config.concealmentLevel]}</span>
                <span aria-hidden="true">·</span>
                <span>{FORMAT_LABELS[activeCase.config.format]}</span>
              </div>
              <h1 className="mt-1.5 font-display text-2xl font-semibold text-slate-900">
                {activeCase.vignette.title}
              </h1>
              <p className="mt-1 text-xs text-slate-600 max-w-3xl">
                {activeCase.vignette.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="text-right mr-2">
                <div className="font-mono-tabular text-xs font-semibold text-slate-900">
                  {turnStatusLabel}
                </div>
                <div className="text-[11px] text-slate-500">
                  {rounds.length} de {maxRounds} rondas registradas
                </div>
              </div>

              <button
                type="button"
                onClick={handleTriggerEvaluation}
                disabled={rounds.length === 0 || isEvaluatingFinal || Boolean(finalEvaluation)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-700 bg-white px-4 py-2 text-xs font-semibold text-violet-800 transition-colors hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
              >
                {isEvaluatingFinal ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Evaluando rúbrica...</span>
                  </>
                ) : (
                  <>
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Evaluar con rúbrica (1–4)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadHtml}
                disabled={rounds.length === 0 && !finalEvaluation}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Descargar HTML</span>
              </button>
            </div>
          </div>

          {evaluationError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex flex-wrap items-center justify-between gap-2"
            >
              <span>{evaluationError}</span>
              <button
                type="button"
                onClick={handleTriggerEvaluation}
                className="rounded border border-red-300 bg-white px-3 py-1 font-semibold text-red-800 hover:bg-red-100"
              >
                Reintentar evaluación
              </button>
            </div>
          )}

          {/* Two-Column Responsive Workspace */}
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Left Zone: Multimodal Evidence & Clinical Documents */}
            <div className="lg:col-span-6 space-y-6">
              <MultimodalPlayer
                vignette={activeCase.vignette}
                format={activeCase.config.format}
                sessionToken={sessionToken}
                onCaptureTimestamp={handleCaptureTimestamp}
              />

              <ClinicalDocumentsPanel
                vignette={activeCase.vignette}
                format={activeCase.config.format}
                concealmentLevel={activeCase.config.concealmentLevel}
                onQuoteEvidence={handleQuoteEvidence}
              />
            </div>

            {/* Right Zone: Analysis Form, Socratic Timeline & Rubric Evaluation */}
            <div className="lg:col-span-6 space-y-6">
              {finalEvaluation && (
                <RubricEvaluationPanel
                  evaluation={finalEvaluation}
                  onDownloadHtml={handleDownloadHtml}
                />
              )}

              {!finalEvaluation && !isCycleCompleted && (
                <AnalysisForm
                  currentRound={currentRoundNumber}
                  maxRounds={maxRounds}
                  manual={activeCase.config.manual}
                  formState={formState}
                  isSubmitting={isSubmittingRound}
                  errorMessage={roundError}
                  onChange={setFormState}
                  onSubmit={handleSubmitRound}
                />
              )}

              {!finalEvaluation && isCycleCompleted && (
                <section className="rounded-xl border border-violet-200 bg-violet-50/60 p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-sans text-sm font-semibold text-violet-950">
                      Ciclo de {maxRounds} rondas completado
                    </h2>
                    <p className="mt-1 text-xs text-slate-700">
                      Solicita la evaluación automática con rúbrica (1–4) para obtener el dictamen final y
                      el contraste nosológico completo.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleTriggerEvaluation}
                    disabled={isEvaluatingFinal}
                    className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-800 disabled:opacity-60 whitespace-nowrap"
                  >
                    {isEvaluatingFinal ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>Generando dictamen...</span>
                      </>
                    ) : (
                      <>
                        <Award className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Generar dictamen y rúbrica (1–4)</span>
                      </>
                    )}
                  </button>
                </section>
              )}

              <RoundHistoryTimeline
                rounds={rounds}
                maxRounds={maxRounds}
                manual={activeCase.config.manual}
              />
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
