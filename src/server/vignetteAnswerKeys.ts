import type { DiagnosticArea } from '../shared/types.ts';

export interface ServerVignetteAnswerKey {
  id: string;
  primaryArea: DiagnosticArea;
  areaLabel: string;
  dsm5trSummary: string;
  cie11Summary: string;
  keyCriteriaAnchors: string[];
  tripartiteGoldStandard: {
    cognitive: string[];
    emotional: string[];
    behavioral: string[];
  };
  differentialAndEthicalPoints: string;
}

export const VIGNETTE_ANSWER_KEYS: Record<string, ServerVignetteAnswerKey> = {
  caso_sustancias_01: {
    id: 'caso_sustancias_01',
    primaryArea: 'sustancias',
    areaLabel: 'Trastorno por uso de sustancias (Alcohol)',
    dsm5trSummary:
      'DSM-5-TR (Trastorno por consumo de alcohol, 11 criterios en 12 meses): se observan indicadores compatibles con consumo en cantidades mayores/más tiempo del previsto (00:31–00:39, autorregistro domingo), tolerancia percibida (00:23–00:30), deseos infructuosos de control y afectación laboral puntual (00:39–00:46). La gravedad requiere explorar el año completo y criterios de abstinencia.',
    cie11Summary:
      'CIE-11 (6C40 Trastornos debidos al consumo de alcohol): distingue entre patrón nocivo de consumo (6C40.1) y dependencia del alcohol (6C40.2), exigiendo para dependencia al menos dos de tres rasgos nucleares durante >=12 meses (o uso continuo >=1 mes): deterioro del control, prioridad creciente sobre otras actividades y rasgos fisiológicos (tolerancia/abstinencia).',
    keyCriteriaAnchors: [
      '00:23–00:39: Tolerancia («necesito tres o cuatro») y pérdida de límite previsto el domingo.',
      '00:39–00:54: Resaca/taquicardia matutina con cancelación de junta laboral e insistencia posterior.',
      'Autorregistro (Lunes y Domingo): discrepancia entre «2 copas» / «máximo 1» y consumo real de ~350 ml.',
    ],
    tripartiteGoldStandard: {
      cognitive: [
        'Racionalización normativa («es cultura de equipo», «no cuenta porque fue trabajo»).',
        'Creencia instrumental de regulación del sueño («si no apago la mente hoy, mañana no rindo»).',
        'Permiso cognitivo tras ruptura de meta («mañana empiezo limpio, hoy ya da igual»).',
      ],
      emotional: [
        'Frustración o enojo dirigido hacia sí mismo («me dio bastante coraje conmigo»).',
        'Tensión o ansiedad nocturna previa al consumo vinculada a exigencia laboral.',
      ],
      behavioral: [
        'Ingesta superior al límite autoimpuesto (terminar media botella el domingo).',
        'Cancelación de junta matutina por malestar posterior al consumo.',
        'Reanudación del consumo en solitario el martes a las 22:00 h y compra reservada reportada en colateral.',
      ],
    },
    differentialAndEthicalPoints:
      'Diferenciar consumo social intenso no patológico o insomnio primario con automedicación transitoria frente a trastorno consolidado por uso de alcohol. Evitar etiquetas moralizantes («alcohólico», «negación mentirosa») y mantener postura no estigmatizante.',
  },

  caso_juego_patologico_02: {
    id: 'caso_juego_patologico_02',
    primaryArea: 'juego_patologico',
    areaLabel: 'Juego patológico / Trastorno por juego de apuestas',
    dsm5trSummary:
      'DSM-5-TR (Trastorno por juego de apuestas, 312.31 / F63.0): presencia clara de persecución de pérdidas ("chasing", 00:15–00:23 y martes en autorregistro), mentira/ocultamiento financiero a la pareja (00:26–00:33), inquietud/irritabilidad al intentar detener el juego (00:34–00:39) y preocupación cognitiva persistente.',
    cie11Summary:
      'CIE-11 (6C50 Trastorno por juego de apuestas): patrón persistente/recurrente (en línea u offline) caracterizado por deterioro del control sobre el juego, prioridad creciente sobre otros intereses/rutinas (sueño nocturno 00:00–04:00 h) y continuación/escalada a pesar de consecuencias negativas financieras y conyugales, generalmente durante >=12 meses.',
    keyCriteriaAnchors: [
      '00:08–00:23: Persecución de pérdidas («entro a la siguiente ronda para equilibrar la pérdida»).',
      '00:23–00:39: Ocultamiento activo al cónyuge e inquietud/irritabilidad durante 3 días sin la app.',
      '00:39–00:52: Reinstalación de madrugada por urgencia y temor ante el monto adeudado.',
      'Autorregistro (Martes y Sábado): escalada tras pérdida de $4,200 MXN y uso oculto de tarjeta personal.',
    ],
    tripartiteGoldStandard: {
      cognitive: [
        'Ilusión de control y encuadre técnico («no es azar, llevo hojas de cálculo», «cuota segura de 1.8»).',
        'Racionalización de recuperación («equilibrar la pérdida y cerrar en cero»).',
        'Preocupación anticipatoria en abstinencia («estoy dejando pasar el resultado que calculé»).',
      ],
      emotional: [
        'Inquietud e irritabilidad marcada durante el intento de abstinencia de tres días.',
        'Pánico ante las consecuencias financieras («me da pánico pensar cuánto debo») y culpa posterior.',
      ],
      behavioral: [
        'Apuestas consecutivas tras pérdida (chasing) entre 00:00 y 04:00 h.',
        'Ocultamiento de retiros bancarios con explicación falsa ante el esposo.',
        'Reinstalación compulsiva de la aplicación y uso de tarjeta de crédito personal.',
      ],
    },
    differentialAndEthicalPoints:
      'Descartar episodio maníaco/hipomaníaco (donde las conductas financieras temerarias se restringen al episodio afectivo) o inversión financiera imprudente sin pérdida de control conductual. Evitar sesgos por el lenguaje técnico-contable del paciente.',
  },

  caso_videojuegos_03: {
    id: 'caso_videojuegos_03',
    primaryArea: 'videojuegos',
    areaLabel: 'Trastorno por juego (videojuegos)',
    dsm5trSummary:
      'DSM-5-TR (Trastorno por juego en internet — Sección III, Condición para estudio ulterior): no es aún diagnóstico oficial principal en DSM-5-TR, pero sirve de referencia investigativa (preocupación, tolerancia temporal, síntomas de abstinencia/irritabilidad ante interrupción, pérdida de intereses previos y riesgo académico grave).',
    cie11Summary:
      'CIE-11 (6C51 Trastorno por uso de videojuegos): diagnóstico formal vigente. Exige los 3 rasgos nucleares con deterioro significativo en área académica/social/familiar durante al menos 12 meses (en la viñeta: 10–14 meses): 1) deterioro del control (9 PM a 5 AM), 2) prioridad creciente sobre sueño/higiene/tesis y 3) continuación pese a pérdida de beca.',
    keyCriteriaAnchors: [
      '00:09–00:24: Pérdida reiterada de control sobre duración (21:00 a 05:00 h) durante 10+ meses.',
      '00:24–00:39: Reacción de ira e impulsividad ante interrupción súbita de la red.',
      '00:39–00:53: Pérdida de beca, abandono de ejercicio/amigos y uso para aliviar disforia («vacío»).',
      'Autorregistro y nota clínica: priorización sobre alimentación/higiene y dos prórrogas vencidas.',
    ],
    tripartiteGoldStandard: {
      cognitive: [
        'Autoengaño temporal («solo dos partidas para descansar», «mañana recupero el sueño»).',
        'Atribución externa de la ira («sabotean el único espacio donde soy bueno»).',
        'Creencia de afrontamiento anestésico («jugar es lo único que me anestesia un rato»).',
      ],
      emotional: [
        'Furia aguda ante la desconexión forzada del entorno de juego.',
        'Sentimiento de vacío, desánimo y anestesia afectiva al apagar la pantalla.',
      ],
      behavioral: [
        'Sesiones nocturnas continuas de 8 horas omitiendo cena y ducha.',
        'Lanzamiento de audífonos y retraimiento interpersonal hacia su hermana.',
        'Abandono de seminarios, gimnasio y salidas sociales con pérdida de beca.',
      ],
    },
    differentialAndEthicalPoints:
      'Contraste crítico DSM-5-TR (Sección III) vs. CIE-11 (6C51 formal). Diferenciar de trastorno depresivo mayor con evitación conductual o TDAH sin control del juego, y evitar patologizar el pasatiempo intenso en jóvenes cuando no existe deterioro sostenido >=12 meses.',
  },

  caso_conducta_sexual_04: {
    id: 'caso_conducta_sexual_04',
    primaryArea: 'conducta_sexual',
    areaLabel: 'Trastorno de conducta sexual compulsiva',
    dsm5trSummary:
      'DSM-5-TR: NO incluye el «Trastorno de conducta sexual compulsiva» (ni «adicción sexual») como categoría diagnóstica formal. En DSM-5-TR se debe evaluar si corresponde a diagnóstico diferencial (episodio maníaco, trastorno parafílico si aplica, efecto de sustancias/fármacos dopaminérgicos o trastorno obsesivo-compulsivo) o a otro trastorno especificado del control de impulsos si procede.',
    cie11Summary:
      'CIE-11 (6C72 Trastorno de conducta sexual compulsiva, clasificado en Trastornos del control de impulsos): patrón persistente (>6 meses; aquí >12 meses) de incapacidad para controlar impulsos sexuales repetitivos e intensos, convirtiéndose en foco central con descuido de obligaciones (acta administrativa laboral), múltiples intentos fallidos de reducción y continuación a pesar de consecuencias negativas y escasa/nula satisfacción. Excluye explícitamente el malestar derivado únicamente de juicios morales o creencias religiosas.',
    keyCriteriaAnchors: [
      '00:09–00:25: Uso de 4 h diarias incluso en el baño de la oficina pese a riesgo de despido; diferenciación explícita respecto a mera culpa moral.',
      '00:25–00:40: Intentos repetidos fallidos de control (bloqueadores, contraseñas entregadas) durante >1 año + acta administrativa.',
      '00:40–00:55: Reducción marcada de placer/excitación con función de descarga de tensión y vergüenza posterior.',
      'Autorregistro: urgencia 9/10 vs. placer 2/10 y cancelación de compromisos vinculares.',
    ],
    tripartiteGoldStandard: {
      cognitive: [
        'Permiso cognitivo de urgencia («solo diez minutos para despejarme de la tensión»).',
        'Efecto de violación de la abstinencia («ya rompí la racha, da igual si sigo»).',
        'Anticipación de exposición y ocultamiento («si salgo así se va a dar cuenta»).',
      ],
      emotional: [
        'Tensión ansiosa previa usada como disparador del impulso.',
        'Vergüenza intensa, culpa y agotamiento afectivo posterior, con ausencia de placer subjetivo.',
      ],
      behavioral: [
        'Consumo y chats sexuales en horario laboral (95 min en sanitario) pese a apercibimiento.',
        'Evasión activa de bloqueadores parentales mediante dispositivos alternos.',
        'Cancelación de cena con pareja y gasto financiero no presupuestado.',
      ],
    },
    differentialAndEthicalPoints:
      'Punto ético-nosológico central: la CIE-11 6C72 prohíbe diagnosticar este trastorno cuando el malestar proviene únicamente de conflictos morales o desaprobación cultural/religiosa sobre impulsos sexuales normativos. También requiere descartar hipomanía/manía, fármacos agonistas dopaminérgicos y estimulantes.',
  },
};
