import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  CaseConfiguration,
  FinalEvaluationPayload,
  FormativeRoundFeedbackPayload,
  PublicVignette,
  RoundRecord,
  SocraticResponsePayload,
  StudentSubmissionInput,
} from '../shared/types.ts';
import { VIGNETTE_ANSWER_KEYS } from './vignetteAnswerKeys.ts';
import {
  buildFinalRubricEvaluatorSystemPrompt,
  buildFormativeRoundEvaluatorSystemPrompt,
  buildSocraticSupervisorSystemPrompt,
  formatStudentTurnForModel,
} from './prompts.ts';

let sharedAiClient: GoogleGenAI | null = null;
let sharedTtsClient: GoogleGenAI | null = null;

const audioWavCache = new Map<string, Buffer>();

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  if (!sharedAiClient) {
    sharedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return sharedAiClient;
}

function getTtsClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  if (!sharedTtsClient) {
    sharedTtsClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return sharedTtsClient;
}

export function mapGeminiErrorToUserMessage(err: unknown): { status: number; message: string } {
  const rawMsg = err instanceof Error ? err.message : String(err);

  if (rawMsg.includes('MISSING_GEMINI_API_KEY')) {
    return {
      status: 503,
      message:
        'El servicio de IA aún no tiene configurada la clave GEMINI_API_KEY en el servidor institucional. Verifica la configuración en Settings > Secrets.',
    };
  }
  if (rawMsg.includes('429') || rawMsg.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'El servicio de IA está recibiendo demasiadas solicitudes en este momento. Conserva tu texto e intenta nuevamente en unos segundos.',
    };
  }
  if (rawMsg.includes('403') || rawMsg.includes('PERMISSION_DENIED') || rawMsg.includes('API_KEY_INVALID')) {
    return {
      status: 502,
      message:
        'No fue posible autenticar la petición ante el servicio de IA en el servidor. Revisa la configuración de secretos.',
    };
  }
  if (rawMsg.includes('404') || rawMsg.includes('NOT_FOUND')) {
    return {
      status: 502,
      message: 'El modelo clínico solicitado no está disponible en este entorno. Intenta de nuevo más tarde.',
    };
  }

  return {
    status: 500,
    message:
      'Ocurrió una interrupción al procesar la respuesta clínica de IA. Tu análisis escrito se conserva; pulsa reintentar.',
  };
}

export async function generateSocraticAndRoundEvaluation(params: {
  config: CaseConfiguration;
  vignette: PublicVignette;
  history: RoundRecord[];
  studentInput: StudentSubmissionInput;
  currentRound: number;
}): Promise<{
  socraticSupervisor: SocraticResponsePayload;
  formativeEvaluator: FormativeRoundFeedbackPayload;
}> {
  const ai = getAiClient();
  const answerKey = VIGNETTE_ANSWER_KEYS[params.vignette.id];
  if (!answerKey) {
    throw new Error(`Clave clínica no encontrada para ${params.vignette.id}`);
  }

  const userContent = formatStudentTurnForModel(
    params.vignette,
    params.config,
    params.history,
    params.studentInput,
    params.currentRound
  );

  const socraticSystem = buildSocraticSupervisorSystemPrompt({
    config: params.config,
    vignette: params.vignette,
    answerKey,
    currentRound: params.currentRound,
  });

  const formativeSystem = buildFormativeRoundEvaluatorSystemPrompt({
    config: params.config,
    vignette: params.vignette,
    answerKey,
    currentRound: params.currentRound,
  });

  const [socraticRes, formativeRes] = await Promise.all([
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: userContent,
      config: {
        systemInstruction: socraticSystem,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            openingObservation: {
              type: Type.STRING,
              description: 'Observación clínica inicial breve dirigida al estudiante (sin revelar diagnóstico).',
            },
            evidenceAudit: {
              type: Type.STRING,
              description: 'Contraste entre lo afirmado por el estudiante y los timestamps / registros escritos del caso.',
            },
            tripartiteProbe: {
              type: Type.STRING,
              description:
                'Señalamiento sobre si separó adecuadamente lo cognitivo, emocional y conductual o si mezcló planos.',
            },
            socraticQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Entre 2 y 3 preguntas socráticas de contraste y diagnóstico diferencial.',
            },
            methodologicalReminder: {
              type: Type.STRING,
              description:
                'Recordatorio breve de cautela paralingüística/no verbal o ética no estigmatizante.',
            },
          },
          required: [
            'openingObservation',
            'evidenceAudit',
            'tripartiteProbe',
            'socraticQuestions',
            'methodologicalReminder',
          ],
        },
      },
    }),
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: userContent,
      config: {
        systemInstruction: formativeSystem,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            roundQualitySummary: {
              type: Type.STRING,
              description: 'Síntesis formativa breve del nivel de análisis mostrado en esta ronda.',
            },
            anchoringCheck: {
              type: Type.STRING,
              description: 'Valoración del anclaje en timestamps y citas del autorregistro o nota clínica.',
            },
            tripartiteClarity: {
              type: Type.STRING,
              description: 'Valoración de la claridad entre planos cognitivo, emocional y conductual.',
            },
            nextStepHint: {
              type: Type.STRING,
              description: 'Orientación formativa concreta para la siguiente ronda sin revelar el diagnóstico.',
            },
          },
          required: ['roundQualitySummary', 'anchoringCheck', 'tripartiteClarity', 'nextStepHint'],
        },
      },
    }),
  ]);

  const socraticParsed = JSON.parse((socraticRes.text ?? '{}').trim()) as SocraticResponsePayload;
  const formativeParsed = JSON.parse((formativeRes.text ?? '{}').trim()) as FormativeRoundFeedbackPayload;

  return {
    socraticSupervisor: socraticParsed,
    formativeEvaluator: formativeParsed,
  };
}

export async function generateFinalRubricEvaluation(params: {
  config: CaseConfiguration;
  vignette: PublicVignette;
  rounds: RoundRecord[];
}): Promise<FinalEvaluationPayload> {
  const ai = getAiClient();
  const answerKey = VIGNETTE_ANSWER_KEYS[params.vignette.id];
  if (!answerKey) {
    throw new Error(`Clave clínica no encontrada para ${params.vignette.id}`);
  }

  const systemInstruction = buildFinalRubricEvaluatorSystemPrompt({
    config: params.config,
    vignette: params.vignette,
    answerKey,
    rounds: params.rounds,
  });

  const roundsDump = params.rounds
    .map(
      (r) => `--- RONDA ${r.roundNumber} ---
Timestamp y cita: ${r.studentInput.timestampRef} | "${r.studentInput.documentQuote}"
Cognitivo: ${r.studentInput.cognitiveManifestation}
Emocional: ${r.studentInput.emotionalManifestation}
Conductual: ${r.studentInput.behavioralManifestation}
Hipótesis y justificación: ${r.studentInput.diagnosticHypothesis}
Preguntas recibidas del Supervisor: ${r.socraticSupervisor.socraticQuestions.join(' | ')}`
    )
    .join('\n\n');

  const prompt = `Evalúa el desempeño completo del estudiante en el caso ${params.vignette.code} (${params.rounds.length} rondas completadas de ${params.config.maxRounds} configuradas).
Manual de referencia elegido: ${params.config.manual}.
Nivel de encubrimiento: ${params.config.concealmentLevel}.

REGISTRO COMPLETO DE INTERVENCIONES DEL ESTUDIANTE:
${roundsDump}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallScoreAverage: {
            type: Type.NUMBER,
            description: 'Promedio numérico de las 5 dimensiones en escala de 1.0 a 4.0.',
          },
          overallLevelLabel: {
            type: Type.STRING,
            description: 'Nivel global: Insuficiente / Inicial, En desarrollo, Competente o Destacado.',
          },
          dimensions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                dimensionId: {
                  type: Type.STRING,
                  description:
                    'Uno de: evidencia_anclaje, discriminacion_tripartita, precision_nosologica, sensibilidad_paralinguistica, rigor_etico',
                },
                dimensionName: { type: Type.STRING },
                score: { type: Type.INTEGER, description: 'Entero entre 1 y 4' },
                levelLabel: {
                  type: Type.STRING,
                  description: 'Insuficiente / Inicial | En desarrollo | Competente | Destacado',
                },
                evidenceObserved: {
                  type: Type.STRING,
                  description: 'Evidencia concreta tomada de las rondas del estudiante.',
                },
                feedback: {
                  type: Type.STRING,
                  description: 'Retroalimentación formativa específica para esta dimensión.',
                },
              },
              required: [
                'dimensionId',
                'dimensionName',
                'score',
                'levelLabel',
                'evidenceObserved',
                'feedback',
              ],
            },
          },
          clinicalSynthesis: {
            type: Type.STRING,
            description: 'Dictamen final integrador del razonamiento clínico mostrado por el estudiante.',
          },
          nosologicalContrastDisclosure: {
            type: Type.OBJECT,
            properties: {
              identifiedAreaLabel: { type: Type.STRING },
              dsm5trSummary: { type: Type.STRING },
              cie11Summary: { type: Type.STRING },
              differentialKeyPoints: { type: Type.STRING },
              ethicalAndValidityNotes: { type: Type.STRING },
            },
            required: [
              'identifiedAreaLabel',
              'dsm5trSummary',
              'cie11Summary',
              'differentialKeyPoints',
              'ethicalAndValidityNotes',
            ],
          },
          deliberatePracticeRecommendations: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2 a 3 recomendaciones concretas de práctica deliberada.',
          },
        },
        required: [
          'overallScoreAverage',
          'overallLevelLabel',
          'dimensions',
          'clinicalSynthesis',
          'nosologicalContrastDisclosure',
          'deliberatePracticeRecommendations',
        ],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as Omit<FinalEvaluationPayload, 'evaluatedAt'>;
  return {
    ...parsed,
    evaluatedAt: new Date().toISOString(),
  };
}

export async function generateVignetteWavAudio(vignette: PublicVignette): Promise<Buffer> {
  const cached = audioWavCache.get(vignette.id);
  if (cached) {
    return cached;
  }

  const ttsAi = getTtsClient();

  const patientVoiceByVignette: Record<string, string> = {
    caso_sustancias_01: 'Fenrir',
    caso_juego_patologico_02: 'Kore',
    caso_videojuegos_03: 'Puck',
    caso_conducta_sexual_04: 'Charon',
  };

  const parts = vignette.transcript.map((seg) => {
    const isTherapist = seg.speaker === 'Terapeuta';
    return {
      text: `${seg.speaker}: ${seg.utterance}`,
      speechMetadata: {
        speaker: seg.speaker,
        style: isTherapist
          ? 'Psicóloga clínica en español latinoamericano neutro, tono sereno, empático y pausado.'
          : 'Paciente adulto en consulta psicológica en español latinoamericano natural, con ligeras pausas reflexivas y tono realista sin sobreactuación.',
      },
    };
  });

  const response = await ttsAi.models.generateContent({
    model: 'gemini-3.8-flash-tts',
    contents: [
      {
        role: 'user',
        parts,
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        multiSpeakerVoiceConfig: {
          speakerVoiceConfigs: [
            {
              speaker: 'Terapeuta',
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Zephyr' },
              },
            },
            {
              speaker: 'Paciente',
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: patientVoiceByVignette[vignette.id] ?? 'Fenrir',
                },
              },
            },
          ],
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error('No se recibió audio WAV desde el sintetizador clínico.');
  }

  const wavBuffer = Buffer.from(base64Audio, 'base64');
  audioWavCache.set(vignette.id, wavBuffer);
  return wavBuffer;
}
