export type DiagnosticArea =
  | 'sustancias'
  | 'juego_patologico'
  | 'videojuegos'
  | 'conducta_sexual';

export type CaseCategorySelection = DiagnosticArea | 'mixto_ciego';

export type ReferenceManual = 'DSM-5-TR' | 'CIE-11' | 'Contraste DSM-5-TR / CIE-11';

export type ConcealmentLevel =
  | 'racionalizacion_leve'
  | 'defensa_moderada'
  | 'presentacion_somatica';

export type CaseFormat =
  | 'audio_autorregistro'
  | 'video_nota_clinica'
  | 'multimodal_completo';

export interface TranscriptSegment {
  id: string;
  startSec: number;
  endSec: number;
  timestampLabel: string;
  speaker: 'Terapeuta' | 'Paciente';
  utterance: string;
  paralinguisticCue?: string;
  methodologicalCaution: string;
}

export interface ClinicalNoteData {
  header: string;
  reasonForConsultation: string;
  clinicalObservations: string;
  concealmentFraming: Record<ConcealmentLevel, string>;
  collateralInfo: string;
}

export interface SelfReportEntry {
  day: string;
  reportedContext: string;
  reportedIntensity: string;
  patientThought: string;
  discrepancyHint: string;
}

export interface PublicVignette {
  id: string;
  code: string;
  title: string;
  areaLabel: string;
  patientAlias: string;
  age: number;
  occupation: string;
  durationSec: number;
  imageUrl: string;
  imageAlt: string;
  summary: string;
  transcript: TranscriptSegment[];
  clinicalNote: ClinicalNoteData;
  selfReport: SelfReportEntry[];
}

export interface CaseConfiguration {
  categorySelection: CaseCategorySelection;
  manual: ReferenceManual;
  concealmentLevel: ConcealmentLevel;
  format: CaseFormat;
  maxRounds: number;
  blindMode: boolean;
}

export interface ActiveCaseSession {
  caseSessionId: string;
  config: CaseConfiguration;
  vignette: PublicVignette;
  createdAt: string;
}

export interface StudentSubmissionInput {
  timestampRef: string;
  documentQuote: string;
  cognitiveManifestation: string;
  emotionalManifestation: string;
  behavioralManifestation: string;
  diagnosticHypothesis: string;
}

export interface SocraticResponsePayload {
  openingObservation: string;
  evidenceAudit: string;
  tripartiteProbe: string;
  socraticQuestions: string[];
  methodologicalReminder: string;
}

export interface FormativeRoundFeedbackPayload {
  roundQualitySummary: string;
  anchoringCheck: string;
  tripartiteClarity: string;
  nextStepHint: string;
}

export interface RoundRecord {
  roundNumber: number;
  submittedAt: string;
  studentInput: StudentSubmissionInput;
  socraticSupervisor: SocraticResponsePayload;
  formativeEvaluator: FormativeRoundFeedbackPayload;
}

export type RubricScore = 1 | 2 | 3 | 4;

export interface RubricDimensionEvaluation {
  dimensionId:
    | 'evidencia_anclaje'
    | 'discriminacion_tripartita'
    | 'precision_nosologica'
    | 'sensibilidad_paralinguistica'
    | 'rigor_etico';
  dimensionName: string;
  score: RubricScore;
  levelLabel: 'Insuficiente / Inicial' | 'En desarrollo' | 'Competente' | 'Destacado';
  evidenceObserved: string;
  feedback: string;
}

export interface FinalEvaluationPayload {
  evaluatedAt: string;
  overallScoreAverage: number;
  overallLevelLabel: string;
  dimensions: RubricDimensionEvaluation[];
  clinicalSynthesis: string;
  nosologicalContrastDisclosure: {
    identifiedAreaLabel: string;
    dsm5trSummary: string;
    cie11Summary: string;
    differentialKeyPoints: string;
    ethicalAndValidityNotes: string;
  };
  deliberatePracticeRecommendations: string[];
}
