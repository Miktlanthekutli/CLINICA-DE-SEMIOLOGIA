import React from 'react';
import { Loader2, Send } from 'lucide-react';
import type { ReferenceManual, StudentSubmissionInput } from '../shared/types.ts';

interface AnalysisFormProps {
  currentRound: number;
  maxRounds: number;
  manual: ReferenceManual;
  formState: StudentSubmissionInput;
  isSubmitting: boolean;
  errorMessage: string | null;
  onChange: (updated: StudentSubmissionInput) => void;
  onSubmit: () => void;
}

export const AnalysisForm: React.FC<AnalysisFormProps> = ({
  currentRound,
  maxRounds,
  manual,
  formState,
  isSubmitting,
  errorMessage,
  onChange,
  onSubmit,
}) => {
  const handleField = (field: keyof StudentSubmissionInput, value: string) => {
    onChange({
      ...formState,
      [field]: value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-5 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="font-sans text-base font-semibold text-slate-900">
            Análisis semiológico — Ronda {currentRound} de {maxRounds}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Ancla cada plano en evidencia observable antes de formular tu hipótesis.
          </p>
        </div>
        <span className="font-mono-tabular text-xs font-medium text-slate-600">{manual}</span>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-red-800"
        >
          {errorMessage}
        </div>
      )}

      {/* Evidencia anclada */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="timestamp-ref"
            className="block text-xs font-semibold text-slate-800"
          >
            Timestamp de audio/video
          </label>
          <input
            id="timestamp-ref"
            type="text"
            placeholder="Ej. 00:23–00:39"
            value={formState.timestampRef}
            onChange={(e) => handleField('timestampRef', e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono-tabular text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-700 focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <label
            htmlFor="document-quote"
            className="block text-xs font-semibold text-slate-800"
          >
            Cita textual o fragmento de nota / autorregistro
          </label>
          <input
            id="document-quote"
            type="text"
            placeholder="Fragmento literal observado o contraste entre fuentes..."
            value={formState.documentQuote}
            onChange={(e) => handleField('documentQuote', e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-700 focus:outline-none"
          />
        </div>
      </div>

      {/* Discriminación tripartita explícita */}
      <div className="space-y-3.5">
        <div className="text-xs font-semibold text-slate-900">
          Discriminación fenomenológica tripartita
        </div>

        <div>
          <label
            htmlFor="cognitive-field"
            className="flex items-center justify-between text-xs font-semibold text-indigo-800"
          >
            <span>Manifestación Cognitiva</span>
            <span className="font-normal text-slate-500">Pensamientos, creencias, racionalizaciones</span>
          </label>
          <textarea
            id="cognitive-field"
            rows={2}
            required
            placeholder="Identifica creencias, sesgos de control, permisos o racionalizaciones sustentadas en la cita..."
            value={formState.cognitiveManifestation}
            onChange={(e) => handleField('cognitiveManifestation', e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="emotional-field"
            className="flex items-center justify-between text-xs font-semibold text-amber-800"
          >
            <span>Manifestación Emocional</span>
            <span className="font-normal text-slate-500">Estados afectivos y tonalidad emocional</span>
          </label>
          <textarea
            id="emotional-field"
            rows={2}
            required
            placeholder="Describe estados afectivos (ansiedad, irritabilidad, vergüenza, vacío) sin confundirlos con pensamientos..."
            value={formState.emotionalManifestation}
            onChange={(e) => handleField('emotionalManifestation', e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-amber-600 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="behavioral-field"
            className="flex items-center justify-between text-xs font-semibold text-teal-800"
          >
            <span>Manifestación Conductual</span>
            <span className="font-normal text-slate-500">Acciones observables y patrones de ejecución</span>
          </label>
          <textarea
            id="behavioral-field"
            rows={2}
            required
            placeholder="Especifica conductas concretas (pérdida de límite, ocultamiento, abandono de roles, evitación)..."
            value={formState.behavioralManifestation}
            onChange={(e) => handleField('behavioralManifestation', e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Hipótesis diagnóstica y justificación */}
      <div>
        <label
          htmlFor="hypothesis-field"
          className="block text-xs font-semibold text-slate-800"
        >
          Hipótesis de criterio diagnóstico, contraste {manual} y diagnóstico diferencial
        </label>
        <textarea
          id="hypothesis-field"
          rows={3}
          required
          placeholder="Vincula la evidencia observada con criterios del manual elegido, posibles diagnósticos diferenciales y consideraciones éticas no estigmatizantes..."
          value={formState.diagnosticHypothesis}
          onChange={(e) => handleField('diagnosticHypothesis', e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-sky-700 focus:outline-none"
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Consultando Supervisor y Evaluador IA...</span>
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Enviar análisis de ronda {currentRound}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
