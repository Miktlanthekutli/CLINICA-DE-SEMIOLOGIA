import React, { useState } from 'react';
import { ArrowRight, BookOpen, EyeOff, Layers, ShieldCheck } from 'lucide-react';
import type {
  CaseCategorySelection,
  CaseConfiguration,
  CaseFormat,
  ConcealmentLevel,
  ReferenceManual,
} from '../shared/types.ts';

interface CaseConfigFormProps {
  isSubmitting: boolean;
  errorMessage: string | null;
  onStartCase: (config: CaseConfiguration) => void;
}

const CATEGORY_OPTIONS: { value: CaseCategorySelection; title: string; detail: string }[] = [
  {
    value: 'mixto_ciego',
    title: 'Modo mixto / ciego',
    detail: 'Caso asignado sin etiqueta diagnóstica visible para entrenar inferencia semiológica inductiva.',
  },
  {
    value: 'sustancias',
    title: 'Trastorno por uso de sustancias',
    detail: 'Exploración de tolerancia, pérdida de control y minimización en contexto laboral/relacional.',
  },
  {
    value: 'juego_patologico',
    title: 'Juego patológico',
    detail: 'Persecución de pérdidas, ocultamiento financiero e irritabilidad ante suspensión.',
  },
  {
    value: 'videojuegos',
    title: 'Trastorno por juego (videojuegos)',
    detail: 'Priorización sobre sueño/área académica y contraste entre DSM-5-TR (Sección III) y CIE-11.',
  },
  {
    value: 'conducta_sexual',
    title: 'Trastorno de conducta sexual compulsiva',
    detail: 'Pérdida persistente de control vs. malestar moral aislado; contraste CIE-11 6C72 y DSM-5-TR.',
  },
];

const MANUAL_OPTIONS: { value: ReferenceManual; label: string; note: string }[] = [
  {
    value: 'Contraste DSM-5-TR / CIE-11',
    label: 'Contraste DSM-5-TR / CIE-11',
    note: 'Recomendado para nivel maestría: exige comparar criterios convergentes y divergentes.',
  },
  {
    value: 'DSM-5-TR',
    label: 'DSM-5-TR',
    note: 'Énfasis en criterios categóricos, umbrales temporales y diagnósticos diferenciales.',
  },
  {
    value: 'CIE-11',
    label: 'CIE-11',
    note: 'Énfasis en pautas descriptivas, deterioro funcional y exclusiones ético-clínicas.',
  },
];

const CONCEALMENT_OPTIONS: { value: ConcealmentLevel; label: string; note: string }[] = [
  {
    value: 'racionalizacion_leve',
    label: 'Racionalización leve',
    note: 'El consultante normaliza la conducta como hábito social o estrategia de afrontamiento.',
  },
  {
    value: 'defensa_moderada',
    label: 'Defensa moderada',
    note: 'Discrepancias claras entre el relato verbal, los registros escritos y la información colateral.',
  },
  {
    value: 'presentacion_somatica',
    label: 'Presentación somática / comórbida',
    note: 'Demanda centrada en insomnio, fatiga o tensión muscular que encubre la conducta adictiva.',
  },
];

const FORMAT_OPTIONS: { value: CaseFormat; label: string; note: string }[] = [
  {
    value: 'multimodal_completo',
    label: 'Multimodal completo',
    note: 'Video simulado con audio, transcripción, nota clínica y autorregistro.',
  },
  {
    value: 'audio_autorregistro',
    label: 'Audio + autorregistro',
    note: 'Enfoque en análisis paralingüístico y contraste con el autorregistro semanal.',
  },
  {
    value: 'video_nota_clinica',
    label: 'Video + nota clínica',
    note: 'Observación audiovisual cautelosa contrastada con la nota de entrevista.',
  },
];

export const CaseConfigForm: React.FC<CaseConfigFormProps> = ({
  isSubmitting,
  errorMessage,
  onStartCase,
}) => {
  const [categorySelection, setCategorySelection] = useState<CaseCategorySelection>('mixto_ciego');
  const [manual, setManual] = useState<ReferenceManual>('Contraste DSM-5-TR / CIE-11');
  const [concealmentLevel, setConcealmentLevel] = useState<ConcealmentLevel>('defensa_moderada');
  const [format, setFormat] = useState<CaseFormat>('multimodal_completo');
  const [maxRounds, setMaxRounds] = useState<number>(5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    onStartCase({
      categorySelection,
      manual,
      concealmentLevel,
      format,
      maxRounds,
      blindMode: categorySelection === 'mixto_ciego',
    });
  };

  return (
    <main className="mx-auto max-w-[1120px] px-6 py-10">
      <div className="mb-10 max-w-3xl">
        <p className="text-xs font-semibold tracking-wide text-sky-700">
          Maestría en Psicología Clínica · Entrenamiento semiológico multimodal
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Decodificador fenomenológico de semiología oculta
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Configura los parámetros de la viñeta simulada. Analizarás evidencia audiovisual y documental
          para discriminar manifestaciones cognitivas, emocionales y conductuales bajo supervisión
          socrática sin revelación diagnóstica prematura.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* 1. Categoría diagnóstica o modo ciego */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <EyeOff className="h-4 w-4 text-sky-700" aria-hidden="true" />
            <h2 className="font-sans text-base font-semibold text-slate-900">
              1. Categoría diagnóstica o modo ciego
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_OPTIONS.map((opt) => {
              const selected = categorySelection === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setCategorySelection(opt.value)}
                  className={`flex flex-col items-start rounded-lg border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                    selected
                      ? 'border-sky-700 bg-sky-50/70'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <span className="text-sm font-semibold text-slate-900">{opt.title}</span>
                  <span className="mt-1.5 text-xs leading-relaxed text-slate-600">{opt.detail}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Manual, encubrimiento y formato */}
        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-sky-700" aria-hidden="true" />
              <h2 className="font-sans text-base font-semibold text-slate-900">
                2. Manual de referencia
              </h2>
            </div>
            <div className="space-y-2.5">
              {MANUAL_OPTIONS.map((opt) => {
                const selected = manual === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setManual(opt.value)}
                    className={`w-full rounded-lg border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                      selected
                        ? 'border-sky-700 bg-sky-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900">{opt.label}</div>
                    <div className="mt-1 text-xs leading-relaxed text-slate-600">{opt.note}</div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-sky-700" aria-hidden="true" />
              <h2 className="font-sans text-base font-semibold text-slate-900">
                3. Encubrimiento clínico
              </h2>
            </div>
            <div className="space-y-2.5">
              {CONCEALMENT_OPTIONS.map((opt) => {
                const selected = concealmentLevel === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setConcealmentLevel(opt.value)}
                    className={`w-full rounded-lg border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                      selected
                        ? 'border-sky-700 bg-sky-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900">{opt.label}</div>
                    <div className="mt-1 text-xs leading-relaxed text-slate-600">{opt.note}</div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <Layers className="h-4 w-4 text-sky-700" aria-hidden="true" />
              <h2 className="font-sans text-base font-semibold text-slate-900">
                4. Formato y rondas
              </h2>
            </div>
            <div className="space-y-2.5">
              {FORMAT_OPTIONS.map((opt) => {
                const selected = format === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setFormat(opt.value)}
                    className={`w-full rounded-lg border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
                      selected
                        ? 'border-sky-700 bg-sky-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900">{opt.label}</div>
                    <div className="mt-1 text-xs leading-relaxed text-slate-600">{opt.note}</div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-700">
                <span>Ciclo de indagación socrática</span>
                <span className="font-mono-tabular text-slate-900">{maxRounds} rondas</span>
              </div>
              <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-100 p-1">
                {[5, 6, 7].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setMaxRounds(r)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      maxRounds === r
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {r} rondas{r === 5 ? ' (MVP)' : ''}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-slate-500 max-w-xl">
            Todas las viñetas corresponden a simulaciones clínicas con fines docentes. El entorno opera sin
            claves en el navegador para integración directa con Brightspace.
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            <span>{isSubmitting ? 'Preparando viñeta clínica...' : 'Iniciar análisis clínico'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </main>
  );
};
