import React from 'react';
import { Award, Download, CheckCircle2, AlertCircle } from 'lucide-react';
import type { FinalEvaluationPayload } from '../shared/types.ts';

interface RubricEvaluationPanelProps {
  evaluation: FinalEvaluationPayload;
  onDownloadHtml: () => void;
}

function getScoreStyle(score: number): string {
  if (score >= 4) return 'text-emerald-800 bg-emerald-50 border-emerald-200';
  if (score === 3) return 'text-sky-800 bg-sky-50 border-sky-200';
  if (score === 2) return 'text-amber-800 bg-amber-50 border-amber-200';
  return 'text-red-800 bg-red-50 border-red-200';
}

export const RubricEvaluationPanel: React.FC<RubricEvaluationPanelProps> = ({
  evaluation,
  onDownloadHtml,
}) => {
  return (
    <section
      aria-label="Dictamen final y rúbrica 1 a 4"
      className="rounded-xl border border-slate-200 bg-white p-6 space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-violet-800">
            <Award className="h-4 w-4" aria-hidden="true" />
            <span>Evaluador Formativo IA · Dictamen Final</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-semibold text-slate-900">
            Evaluación con rúbrica clínica (1–4)
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Área identificada del caso:{' '}
            <strong className="text-slate-900">
              {evaluation.nosologicalContrastDisclosure.identifiedAreaLabel}
            </strong>
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="font-mono-tabular text-2xl font-semibold text-slate-900">
              {evaluation.overallScoreAverage.toFixed(1)} / 4.0
            </div>
            <div className="text-xs font-medium text-slate-600">
              {evaluation.overallLevelLabel}
            </div>
          </div>
          <button
            type="button"
            onClick={onDownloadHtml}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Descargar HTML</span>
          </button>
        </div>
      </div>

      {/* 5 Dimensions Table / Cards */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-slate-900">
          Desglose por dimensión de competencia
        </h3>
        <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
          {evaluation.dimensions.map((dim) => (
            <div key={dim.dimensionId} className="p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-semibold text-slate-900">{dim.dimensionName}</div>
                <div
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${getScoreStyle(
                    dim.score
                  )}`}
                >
                  {dim.score >= 3 ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span className="font-mono-tabular">{dim.score} / 4</span>
                  <span aria-hidden="true">·</span>
                  <span>{dim.levelLabel}</span>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                <strong className="text-slate-800">Evidencia observada:</strong> {dim.evidenceObserved}
              </p>
              <p className="text-xs leading-relaxed text-slate-800">{dim.feedback}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Clinical synthesis & DSM-5-TR / CIE-11 disclosure */}
      <div className="rounded-lg bg-slate-50 p-5 space-y-4 text-xs leading-relaxed text-slate-700">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Síntesis del desempeño</h3>
          <p className="mt-1.5">{evaluation.clinicalSynthesis}</p>
        </div>

        <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
          <div>
            <h4 className="font-semibold text-slate-900">Criterio DSM-5-TR</h4>
            <p className="mt-1">{evaluation.nosologicalContrastDisclosure.dsm5trSummary}</p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900">Pautas CIE-11</h4>
            <p className="mt-1">{evaluation.nosologicalContrastDisclosure.cie11Summary}</p>
          </div>
        </div>

        <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
          <div>
            <h4 className="font-semibold text-slate-900">Diagnóstico diferencial clave</h4>
            <p className="mt-1">{evaluation.nosologicalContrastDisclosure.differentialKeyPoints}</p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900">Rigor ético y validez multimodal</h4>
            <p className="mt-1">{evaluation.nosologicalContrastDisclosure.ethicalAndValidityNotes}</p>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-4">
          <h4 className="font-semibold text-slate-900">Recomendaciones de práctica deliberada</h4>
          <ul className="mt-1.5 list-disc space-y-1 pl-4">
            {evaluation.deliberatePracticeRecommendations.map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
