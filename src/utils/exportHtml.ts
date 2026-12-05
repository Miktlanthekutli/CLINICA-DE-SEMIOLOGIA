import type {
  ActiveCaseSession,
  FinalEvaluationPayload,
  RoundRecord,
} from '../shared/types.ts';
import {
  CATEGORY_LABELS,
  CONCEALMENT_LABELS,
  FORMAT_LABELS,
  MANUAL_LABELS,
} from '../shared/vignettesPublic.ts';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function downloadInterventionHtmlReport(params: {
  caseSession: ActiveCaseSession;
  rounds: RoundRecord[];
  finalEvaluation: FinalEvaluationPayload | null;
}): void {
  const { caseSession, rounds, finalEvaluation } = params;
  const { config, vignette } = caseSession;
  const generatedDate = new Date().toLocaleString('es-MX', {
    dateStyle: 'long',
    timeStyle: 'short',
  });

  const roundsHtml = rounds
    .map(
      (r) => `
      <section class="round-block">
        <div class="round-header">
          <span class="round-num">Ronda ${r.roundNumber} de ${config.maxRounds}</span>
          <span class="meta-sep">·</span>
          <span class="mono">${escapeHtml(new Date(r.submittedAt).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }))}</span>
        </div>

        <div class="panel student-panel">
          <h3>Intervención del estudiante</h3>
          <p class="evidence-line">
            <strong>Timestamp:</strong> <span class="mono">${escapeHtml(r.studentInput.timestampRef || 'No especificado')}</span>
            ${
              r.studentInput.documentQuote
                ? ` · <strong>Cita documental:</strong> «${escapeHtml(r.studentInput.documentQuote)}»`
                : ''
            }
          </p>
          <div class="tripartite-grid">
            <div class="tri-cell">
              <div class="tri-label cog">Cognitivo</div>
              <p>${escapeHtml(r.studentInput.cognitiveManifestation)}</p>
            </div>
            <div class="tri-cell">
              <div class="tri-label emo">Emocional</div>
              <p>${escapeHtml(r.studentInput.emotionalManifestation)}</p>
            </div>
            <div class="tri-cell">
              <div class="tri-label con">Conductual</div>
              <p>${escapeHtml(r.studentInput.behavioralManifestation)}</p>
            </div>
          </div>
          <p class="hypothesis"><strong>Hipótesis y justificación (${escapeHtml(config.manual)}):</strong> ${escapeHtml(r.studentInput.diagnosticHypothesis)}</p>
        </div>

        <div class="panel socratic-panel">
          <h3>Supervisor Socrático IA</h3>
          <p>${escapeHtml(r.socraticSupervisor.openingObservation)}</p>
          <p><strong>Auditoría de evidencia:</strong> ${escapeHtml(r.socraticSupervisor.evidenceAudit)}</p>
          <p><strong>Contraste tripartito:</strong> ${escapeHtml(r.socraticSupervisor.tripartiteProbe)}</p>
          <ul>
            ${r.socraticSupervisor.socraticQuestions.map((q) => `<li>${escapeHtml(q)}</li>`).join('')}
          </ul>
          <p class="caution"><strong>Cautela metodológica:</strong> ${escapeHtml(r.socraticSupervisor.methodologicalReminder)}</p>
        </div>

        <div class="panel formative-panel">
          <h3>Evaluador Formativo IA (Ronda ${r.roundNumber})</h3>
          <p>${escapeHtml(r.formativeEvaluator.roundQualitySummary)}</p>
          <p><strong>Anclaje:</strong> ${escapeHtml(r.formativeEvaluator.anchoringCheck)}</p>
          <p><strong>Claridad tripartita:</strong> ${escapeHtml(r.formativeEvaluator.tripartiteClarity)}</p>
          <p><strong>Orientación para avanzar:</strong> ${escapeHtml(r.formativeEvaluator.nextStepHint)}</p>
        </div>
      </section>`
    )
    .join('\n');

  const evaluationHtml = finalEvaluation
    ? `
      <section class="final-section">
        <h2>Dictamen Final y Rúbrica de Evaluación (Escala 1–4)</h2>
        <div class="summary-strip">
          <div><strong>Promedio global:</strong> <span class="mono">${finalEvaluation.overallScoreAverage.toFixed(1)} / 4.0</span></div>
          <div><strong>Nivel alcanzado:</strong> ${escapeHtml(finalEvaluation.overallLevelLabel)}</div>
          <div><strong>Área nosológica del caso:</strong> ${escapeHtml(finalEvaluation.nosologicalContrastDisclosure.identifiedAreaLabel)}</div>
        </div>

        <table class="rubric-table">
          <thead>
            <tr>
              <th>Dimensión evaluada</th>
              <th>Puntaje</th>
              <th>Nivel</th>
              <th>Evidencia y retroalimentación</th>
            </tr>
          </thead>
          <tbody>
            ${finalEvaluation.dimensions
              .map(
                (d) => `
              <tr>
                <td><strong>${escapeHtml(d.dimensionName)}</strong></td>
                <td class="mono score-cell">${d.score} / 4</td>
                <td>${escapeHtml(d.levelLabel)}</td>
                <td>
                  <p><em>Evidencia:</em> ${escapeHtml(d.evidenceObserved)}</p>
                  <p>${escapeHtml(d.feedback)}</p>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>

        <div class="panel synthesis-panel">
          <h3>Síntesis clínica del evaluador</h3>
          <p>${escapeHtml(finalEvaluation.clinicalSynthesis)}</p>
          <h4>Contraste nosológico DSM-5-TR / CIE-11</h4>
          <p><strong>DSM-5-TR:</strong> ${escapeHtml(finalEvaluation.nosologicalContrastDisclosure.dsm5trSummary)}</p>
          <p><strong>CIE-11:</strong> ${escapeHtml(finalEvaluation.nosologicalContrastDisclosure.cie11Summary)}</p>
          <p><strong>Diagnóstico diferencial:</strong> ${escapeHtml(finalEvaluation.nosologicalContrastDisclosure.differentialKeyPoints)}</p>
          <p><strong>Rigor ético y validez multimodal:</strong> ${escapeHtml(finalEvaluation.nosologicalContrastDisclosure.ethicalAndValidityNotes)}</p>
          <h4>Recomendaciones de práctica deliberada</h4>
          <ul>
            ${finalEvaluation.deliberatePracticeRecommendations.map((rec) => `<li>${escapeHtml(rec)}</li>`).join('')}
          </ul>
        </div>
      </section>`
    : `
      <section class="final-section">
        <h2>Estado de evaluación final</h2>
        <p>El estudiante descargó este registro antes de solicitar el dictamen final con rúbrica (1–4).</p>
      </section>`;

  const htmlDocument = `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Informe Clínico — ${escapeHtml(vignette.code)} (${escapeHtml(vignette.patientAlias)})</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      background: #f8fafc;
      line-height: 1.55;
      margin: 0;
      padding: 32px 20px;
    }
    .container {
      max-width: 920px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 36px;
    }
    header {
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 20px;
      margin-bottom: 28px;
    }
    h1 {
      font-family: Georgia, serif;
      font-size: 24px;
      margin: 0 0 8px 0;
      color: #0f172a;
    }
    h2 {
      font-family: Georgia, serif;
      font-size: 20px;
      margin: 28px 0 12px 0;
      color: #0f172a;
    }
    h3 {
      font-size: 14px;
      text-transform: none;
      margin: 0 0 10px 0;
      color: #0f172a;
    }
    h4 {
      font-size: 13px;
      margin: 14px 0 6px 0;
      color: #334155;
    }
    .meta-line {
      font-size: 13px;
      color: #475569;
    }
    .meta-sep {
      margin: 0 6px;
      color: #94a3b8;
    }
    .mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-variant-numeric: tabular-nums;
    }
    .round-block {
      margin-bottom: 28px;
      padding-bottom: 24px;
      border-bottom: 1px solid #e2e8f0;
    }
    .round-header {
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 12px;
      color: #0369a1;
    }
    .panel {
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 12px;
    }
    .student-panel { background: #ffffff; }
    .socratic-panel { background: #f0f9ff; border-color: #bae6fd; }
    .formative-panel { background: #f5f3ff; border-color: #ddd6fe; }
    .synthesis-panel { background: #f8fafc; }
    .tripartite-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin: 12px 0;
    }
    @media (max-width: 720px) {
      .tripartite-grid { grid-template-columns: 1fr; }
    }
    .tri-cell {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 10px;
      font-size: 13px;
    }
    .tri-label {
      font-size: 12px;
      font-weight: 700;
      margin-bottom: 4px;
    }
    .cog { color: #4338ca; }
    .emo { color: #b45309; }
    .con { color: #0f766e; }
    .caution {
      font-size: 13px;
      color: #475569;
      margin-top: 8px;
    }
    .summary-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      padding: 14px 16px;
      background: #f1f5f9;
      border-radius: 8px;
      margin-bottom: 16px;
      font-size: 14px;
    }
    .rubric-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
      font-size: 13px;
    }
    .rubric-table th, .rubric-table td {
      border: 1px solid #e2e8f0;
      padding: 10px 12px;
      text-align: left;
      vertical-align: top;
    }
    .rubric-table th {
      background: #f8fafc;
      font-weight: 600;
    }
    .score-cell {
      font-weight: 600;
      white-space: nowrap;
      color: #0369a1;
    }
    ul { margin: 8px 0 0 18px; padding: 0; }
    li { margin-bottom: 4px; }
    footer {
      margin-top: 28px;
      font-size: 12px;
      color: #64748b;
      border-top: 1px solid #e2e8f0;
      padding-top: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>Clínica de Semiología Oculta — Registro de Análisis Fenomenológico</h1>
      <div class="meta-line">
        <span><strong>Caso:</strong> ${escapeHtml(vignette.code)} (${escapeHtml(vignette.patientAlias)}, ${vignette.age} años)</span>
        <span class="meta-sep">·</span>
        <span><strong>Categoría configurada:</strong> ${escapeHtml(CATEGORY_LABELS[config.categorySelection] || config.categorySelection)}</span>
        <span class="meta-sep">·</span>
        <span><strong>Manual:</strong> ${escapeHtml(MANUAL_LABELS[config.manual])}</span>
        <span class="meta-sep">·</span>
        <span><strong>Encubrimiento:</strong> ${escapeHtml(CONCEALMENT_LABELS[config.concealmentLevel])}</span>
        <span class="meta-sep">·</span>
        <span><strong>Formato:</strong> ${escapeHtml(FORMAT_LABELS[config.format])}</span>
      </div>
      <div class="meta-line" style="margin-top:6px;">
        <span><strong>Fecha de generación:</strong> ${escapeHtml(generatedDate)}</span>
        <span class="meta-sep">·</span>
        <span><strong>Rondas completadas:</strong> ${rounds.length} de ${config.maxRounds}</span>
      </div>
    </header>

    <h2>Desarrollo por rondas de indagación</h2>
    ${roundsHtml || '<p>No se registraron rondas completadas.</p>'}

    ${evaluationHtml}

    <footer>
      Documento formativo generado con viñetas clínicas simuladas para Maestría en Psicología Clínica. No sustituye la supervisión clínica presencial ni constituye diagnóstico sobre personas reales.
    </footer>
  </div>
</body>
</html>`;

  const blob = new Blob([htmlDocument], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `semiologia-oculta-${vignette.code.toLowerCase()}-${dateStamp}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
