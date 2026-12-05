import React from 'react';

interface MethodologyGuideProps {
  onBackToSetup: () => void;
}

const RUBRIC_ROWS = [
  {
    dimension: '1. Identificación y anclaje de evidencia semiológica',
    d1: 'Afirmaciones generales sin citar timestamp ni fragmentos documentales.',
    d2: 'Citas parciales o imprecisas sin contrastar entrevista con registro escrito.',
    d3: 'Anclaje consistente en timestamps y citas textuales relevantes.',
    d4: 'Integración precisa entre timestamps, transcripción, nota clínica y discrepancias del autorregistro.',
  },
  {
    dimension: '2. Discriminación fenomenológica (cognitivo, emocional, conductual)',
    d1: 'Confunde sistemáticamente pensamientos, emociones y acciones.',
    d2: 'Separa los planos de forma general, con solapamientos ocasionales.',
    d3: 'Diferencia claramente cognición, afecto y conducta observable en la mayoría de rondas.',
    d4: 'Precisión tripartita ejemplar que identifica racionalizaciones, tonalidad afectiva y patrones motores/evitativos.',
  },
  {
    dimension: '3. Precisión nosológica y diagnóstico diferencial (DSM-5-TR vs. CIE-11)',
    d1: 'Etiquetado prematuro o confusión grave entre manuales.',
    d2: 'Menciona criterios generales sin distinguir convergencias ni diferenciales.',
    d3: 'Aplica adecuadamente DSM-5-TR o CIE-11 y plantea al menos un diagnóstico diferencial pertinente.',
    d4: 'Contraste riguroso DSM-5-TR vs. CIE-11 (incluyendo categorías ausentes o Sección III) y diferencial fundamentado.',
  },
  {
    dimension: '4. Sensibilidad paralingüística y no verbal',
    d1: 'Ignora rasgos prosódicos/no verbales o los interpreta como certeza absoluta de engaño.',
    d2: 'Describe señales paralingüísticas con tendencia a sobreinferir.',
    d3: 'Considera pausas, tono o postura como hipótesis orientativas sujetas a contraste.',
    d4: 'Lectura paralingüística fina, explícitamente consciente de sesgos expresivos, encuadre y límites de validez.',
  },
  {
    dimension: '5. Rigor ético y prevención de patologización / estigma',
    d1: 'Lenguaje moralizante o patologización de hábitos no clínicos o conflicto moral.',
    d2: 'Tono neutral irregular con omisión de factores contextuales o éticos.',
    d3: 'Lenguaje clínico respetuoso que distingue deterioro funcional de uso recreativo o norma cultural.',
    d4: 'Rigor ético sobresaliente; discrimina malestar moral/normativo de pérdida de control clínicamente relevante.',
  },
];

export const MethodologyGuide: React.FC<MethodologyGuideProps> = ({ onBackToSetup }) => {
  return (
    <main className="mx-auto max-w-[1120px] px-6 py-10 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-sky-700">
            Marco pedagógico y criterios de evaluación
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-slate-900">
            Principios clínicos y rúbrica de evaluación (1–4)
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Este entorno está diseñado para posgrado en Psicología Clínica bajo integración directa
            con Brightspace, sin configuración previa ni exposición de credenciales en el navegador.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToSetup}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          Volver a configuración
        </button>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            title: '01. No-revelación socrática',
            body: 'El Supervisor Socrático IA interroga tus hipótesis con preguntas de contraste sin entregar nunca el diagnóstico ni el criterio correcto durante la indagación.',
          },
          {
            title: '02. Anclaje fenomenológico',
            body: 'Toda atribución debe vincularse a un timestamp observable de audio o video y contrastarse con citas literales de la nota clínica o el autorregistro.',
          },
          {
            title: '03. Discriminación tripartita',
            body: 'Exige separar explícitamente pensamientos y racionalizaciones (cognitivo), estados afectivos (emocional) y conductas observables (conductual).',
          },
          {
            title: '04. Cautela multimodal',
            body: 'Las pausas, inflexiones vocales y gestos se consideran indicios contextuales; se evita sobreinferir por estilo expresivo, acento o calidad técnica.',
          },
          {
            title: '05. Rigor ético y desestigmatización',
            body: 'Se promueve lenguaje clínico respetuoso y se diferencia el malestar moral o uso recreativo de la pérdida de control con deterioro funcional.',
          },
          {
            title: '06. Contraste DSM-5-TR y CIE-11',
            body: 'Entrena las divergencias críticas en conductas adictivas, como el Trastorno por uso de videojuegos (CIE-11 6C51 vs. Sección III) y Conducta sexual compulsiva (CIE-11 6C72).',
          },
        ].map((item) => (
          <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-sans text-sm font-semibold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.body}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold text-slate-900">
          Matriz de rúbrica analítica (escala 1 a 4)
        </h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                <th className="p-3.5 font-semibold w-1/5">Dimensión</th>
                <th className="p-3.5 font-semibold w-1/5">1 · Insuficiente / Inicial</th>
                <th className="p-3.5 font-semibold w-1/5">2 · En desarrollo</th>
                <th className="p-3.5 font-semibold w-1/5">3 · Competente</th>
                <th className="p-3.5 font-semibold w-1/5">4 · Destacado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {RUBRIC_ROWS.map((row) => (
                <tr key={row.dimension} className="align-top">
                  <td className="p-3.5 font-semibold text-slate-900">{row.dimension}</td>
                  <td className="p-3.5 leading-relaxed">{row.d1}</td>
                  <td className="p-3.5 leading-relaxed">{row.d2}</td>
                  <td className="p-3.5 leading-relaxed">{row.d3}</td>
                  <td className="p-3.5 leading-relaxed">{row.d4}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
};
