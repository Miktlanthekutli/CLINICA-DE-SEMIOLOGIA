import React, { useState } from 'react';
import { ClipboardList, FileText, MessageSquareQuote, Quote } from 'lucide-react';
import type { CaseFormat, ConcealmentLevel, PublicVignette } from '../shared/types.ts';
import { CONCEALMENT_LABELS } from '../shared/vignettesPublic.ts';

interface ClinicalDocumentsPanelProps {
  vignette: PublicVignette;
  format: CaseFormat;
  concealmentLevel: ConcealmentLevel;
  onQuoteEvidence: (quote: string, timestampLabel?: string) => void;
}

type DocTab = 'nota' | 'autorregistro' | 'transcripcion';

export const ClinicalDocumentsPanel: React.FC<ClinicalDocumentsPanelProps> = ({
  vignette,
  format,
  concealmentLevel,
  onQuoteEvidence,
}) => {
  const defaultTab: DocTab =
    format === 'audio_autorregistro' ? 'autorregistro' : 'nota';
  const [activeTab, setActiveTab] = useState<DocTab>(defaultTab);

  const showNote = format === 'video_nota_clinica' || format === 'multimodal_completo';
  const showSelfReport = format === 'audio_autorregistro' || format === 'multimodal_completo';

  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <h2 className="font-sans text-sm font-semibold text-slate-900">
          Expediente y registros de contraste
        </h2>
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {showNote && (
            <button
              type="button"
              onClick={() => setActiveTab('nota')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'nota'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nota clínica</span>
            </button>
          )}
          {showSelfReport && (
            <button
              type="button"
              onClick={() => setActiveTab('autorregistro')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'autorregistro'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Autorregistro</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('transcripcion')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              activeTab === 'transcripcion'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Transcripción</span>
          </button>
        </div>
      </div>

      <div className="p-5">
        {activeTab === 'nota' && showNote && (
          <div className="space-y-4 text-sm leading-relaxed text-slate-700">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 text-xs text-slate-500">
              <span>{vignette.clinicalNote.header}</span>
              <span>Encubrimiento: {CONCEALMENT_LABELS[concealmentLevel]}</span>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900">Motivo de consulta</h3>
              <p className="mt-1">{vignette.clinicalNote.reasonForConsultation}</p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900">Observaciones semiológicas</h3>
              <p className="mt-1">{vignette.clinicalNote.clinicalObservations}</p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900">
                Presentación defensiva en entrevista
              </h3>
              <p className="mt-1">{vignette.clinicalNote.concealmentFraming[concealmentLevel]}</p>
            </div>

            <div className="rounded-lg bg-slate-50 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-900">Información colateral</h3>
                <button
                  type="button"
                  onClick={() => onQuoteEvidence(vignette.clinicalNote.collateralInfo)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-900"
                >
                  <Quote className="h-3 w-3" aria-hidden="true" />
                  <span>Citar en análisis</span>
                </button>
              </div>
              <p className="mt-1 text-xs text-slate-600">{vignette.clinicalNote.collateralInfo}</p>
            </div>
          </div>
        )}

        {activeTab === 'autorregistro' && showSelfReport && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">
              Contrasta los pensamientos y contexto registrados por {vignette.patientAlias} con su discurso en
              entrevista.
            </p>
            <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
              {vignette.selfReport.map((entry, idx) => (
                <div key={idx} className="p-3.5 text-xs leading-relaxed">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">{entry.day}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onQuoteEvidence(
                          `${entry.day}: ${entry.reportedIntensity} — Pensamiento: ${entry.patientThought}`
                        )
                      }
                      className="inline-flex items-center gap-1 font-medium text-sky-700 hover:text-sky-900"
                    >
                      <Quote className="h-3 w-3" aria-hidden="true" />
                      <span>Citar registro</span>
                    </button>
                  </div>
                  <p className="mt-1 text-slate-700">
                    <strong>Contexto:</strong> {entry.reportedContext}
                  </p>
                  <p className="mt-0.5 text-slate-700">
                    <strong>Registro:</strong> {entry.reportedIntensity}
                  </p>
                  <p className="mt-0.5 italic text-slate-600">
                    <strong>Pensamiento anotado:</strong> {entry.patientThought}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'transcripcion' && (
          <div className="space-y-3">
            {vignette.transcript.map((seg) => (
              <div
                key={seg.id}
                className="rounded-lg border border-slate-200 p-3.5 text-xs leading-relaxed"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tabular font-semibold text-sky-800">
                      {seg.timestampLabel}
                    </span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-900">{seg.speaker}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onQuoteEvidence(seg.utterance, seg.timestampLabel)}
                    className="inline-flex items-center gap-1 font-medium text-sky-700 hover:text-sky-900"
                  >
                    <Quote className="h-3 w-3" aria-hidden="true" />
                    <span>Citar segmento</span>
                  </button>
                </div>
                <p className="mt-1.5 text-slate-800">«{seg.utterance}»</p>
                {seg.paralinguisticCue && (
                  <p className="mt-1.5 text-slate-600">
                    <strong>Observación paralingüística / no verbal:</strong> {seg.paralinguisticCue}
                  </p>
                )}
                <p className="mt-1 text-[11px] text-slate-500">
                  <strong>Cautela:</strong> {seg.methodologicalCaution}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
