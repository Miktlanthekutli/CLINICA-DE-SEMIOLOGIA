import React from 'react';
import { ClipboardCheck, Compass, UserCheck } from 'lucide-react';
import type { ReferenceManual, RoundRecord } from '../shared/types.ts';

interface RoundHistoryTimelineProps {
  rounds: RoundRecord[];
  maxRounds: number;
  manual: ReferenceManual;
}

export const RoundHistoryTimeline: React.FC<RoundHistoryTimelineProps> = ({
  rounds,
  maxRounds,
  manual,
}) => {
  if (rounds.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-6 text-center">
        <p className="text-sm font-medium text-slate-800">
          Historial de supervisión vacío
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Captura un timestamp de la entrevista o cita un fragmento documental y envía tu primera ronda
          para recibir las preguntas de contraste del Supervisor Socrático IA y la retroalimentación del
          Evaluador Formativo IA.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-6" aria-label="Historial de rondas clínicas">
      <div className="flex items-center justify-between">
        <h2 className="font-sans text-sm font-semibold text-slate-900">
          Historial diferenciado de rondas ({rounds.length} / {maxRounds})
        </h2>
        <span className="font-mono-tabular text-xs text-slate-500">{manual}</span>
      </div>

      {[...rounds].reverse().map((round) => (
        <article
          key={round.roundNumber}
          className="space-y-3 border-b border-slate-200 pb-6 last:border-b-0 last:pb-0"
        >
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono-tabular font-semibold text-slate-900">
              Ronda {round.roundNumber} de {maxRounds}
            </span>
            <span className="font-mono-tabular">
              {new Date(round.submittedAt).toLocaleTimeString('es-MX', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          {/* 1. Intervención del estudiante */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <UserCheck className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>Intervención del estudiante</span>
            </div>

            <div className="text-xs text-slate-600">
              <strong className="text-slate-800">Anclaje:</strong>{' '}
              <span className="font-mono-tabular text-slate-900">
                {round.studentInput.timestampRef || 'Sin timestamp'}
              </span>
              {round.studentInput.documentQuote && (
                <span> · «{round.studentInput.documentQuote}»</span>
              )}
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              <div className="rounded-lg bg-slate-50 p-2.5 text-xs">
                <div className="font-semibold text-indigo-800">Cognitivo</div>
                <p className="mt-1 leading-relaxed text-slate-700">
                  {round.studentInput.cognitiveManifestation}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5 text-xs">
                <div className="font-semibold text-amber-800">Emocional</div>
                <p className="mt-1 leading-relaxed text-slate-700">
                  {round.studentInput.emotionalManifestation}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5 text-xs">
                <div className="font-semibold text-teal-800">Conductual</div>
                <p className="mt-1 leading-relaxed text-slate-700">
                  {round.studentInput.behavioralManifestation}
                </p>
              </div>
            </div>

            <div className="text-xs leading-relaxed text-slate-700">
              <strong className="text-slate-900">Hipótesis y justificación:</strong>{' '}
              {round.studentInput.diagnosticHypothesis}
            </div>
          </div>

          {/* 2. Supervisor Socrático IA */}
          <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-900">
              <Compass className="h-4 w-4 text-sky-700" aria-hidden="true" />
              <span>Supervisor Socrático IA</span>
              <span className="font-normal text-sky-700">· Indagación sin revelación</span>
            </div>

            <p className="text-xs leading-relaxed text-slate-800">
              {round.socraticSupervisor.openingObservation}
            </p>

            <div className="space-y-1.5 text-xs leading-relaxed text-slate-700">
              <p>
                <strong className="text-slate-900">Auditoría de evidencia:</strong>{' '}
                {round.socraticSupervisor.evidenceAudit}
              </p>
              <p>
                <strong className="text-slate-900">Contraste tripartito:</strong>{' '}
                {round.socraticSupervisor.tripartiteProbe}
              </p>
            </div>

            <div className="rounded-lg bg-white/80 p-3 text-xs">
              <div className="font-semibold text-sky-900 mb-1.5">
                Preguntas socráticas para la siguiente ronda:
              </div>
              <ol className="list-decimal space-y-1.5 pl-4 text-slate-800 leading-relaxed">
                {round.socraticSupervisor.socraticQuestions.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ol>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-600">
              <strong>Cautela metodológica:</strong> {round.socraticSupervisor.methodologicalReminder}
            </p>
          </div>

          {/* 3. Evaluador Formativo IA */}
          <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-950">
              <ClipboardCheck className="h-4 w-4 text-violet-700" aria-hidden="true" />
              <span>Evaluador Formativo IA</span>
              <span className="font-normal text-violet-700">· Retroalimentación de ronda</span>
            </div>

            <p className="text-xs leading-relaxed text-slate-800">
              {round.formativeEvaluator.roundQualitySummary}
            </p>
            <div className="grid gap-2 pt-1 text-xs leading-relaxed text-slate-700 sm:grid-cols-2">
              <div className="rounded-lg bg-white/80 p-2.5">
                <strong className="text-slate-900">Anclaje observado:</strong>{' '}
                {round.formativeEvaluator.anchoringCheck}
              </div>
              <div className="rounded-lg bg-white/80 p-2.5">
                <strong className="text-slate-900">Claridad tripartita:</strong>{' '}
                {round.formativeEvaluator.tripartiteClarity}
              </div>
            </div>
            <p className="text-xs leading-relaxed text-violet-950">
              <strong>Foco para avanzar:</strong> {round.formativeEvaluator.nextStepHint}
            </p>
          </div>
        </article>
      ))}
    </section>
  );
};
