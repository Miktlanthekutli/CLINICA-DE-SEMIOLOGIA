import type { PublicVignette, CaseConfiguration, ConcealmentLevel, CaseFormat, ReferenceManual } from './types.ts';

export const CATEGORY_LABELS: Record<string, string> = {
  sustancias: 'Trastorno por uso de sustancias',
  juego_patologico: 'Juego patológico',
  videojuegos: 'Trastorno por juego (videojuegos)',
  conducta_sexual: 'Trastorno de conducta sexual compulsiva',
  mixto_ciego: 'Modo mixto / ciego (diagnóstico reservado)',
};

export const MANUAL_LABELS: Record<ReferenceManual, string> = {
  'DSM-5-TR': 'DSM-5-TR',
  'CIE-11': 'CIE-11',
  'Contraste DSM-5-TR / CIE-11': 'Contraste DSM-5-TR / CIE-11',
};

export const CONCEALMENT_LABELS: Record<ConcealmentLevel, string> = {
  racionalizacion_leve: 'Racionalización leve',
  defensa_moderada: 'Defensa moderada',
  presentacion_somatica: 'Presentación somática / comórbida',
};

export const FORMAT_LABELS: Record<CaseFormat, string> = {
  audio_autorregistro: 'Audio + autorregistro',
  video_nota_clinica: 'Video + nota clínica',
  multimodal_completo: 'Multimodal completo',
};

export const PUBLIC_VIGNETTES: Record<string, PublicVignette> = {
  caso_sustancias_01: {
    id: 'caso_sustancias_01',
    code: 'CASO-01',
    title: 'Viñeta clínica: «Solo es para bajar el ritmo de la oficina»',
    areaLabel: 'Trastorno por uso de sustancias',
    patientAlias: 'Mateo R.',
    age: 38,
    occupation: 'Consultor financiero senior',
    durationSec: 54,
    imageUrl: '/src/assets/images/vignette_sustancias_entrevista_1796439362324.jpg',
    imageAlt: 'Entrevista clínica simulada con adulto de 38 años en consultorio psicológico',
    summary:
      'Paciente de 38 años acude tras un conflicto de pareja por discusiones reiteradas al regresar de reuniones laborales nocturnas. Refiere control pleno y consumo meramente social.',
    transcript: [
      {
        id: 's1',
        startSec: 0,
        endSec: 9,
        timestampLabel: '00:00–00:09',
        speaker: 'Terapeuta',
        utterance:
          'Mateo, mencionabas que tu pareja insistió en esta consulta después de la discusión del viernes. ¿Qué ocurrió exactamente durante esa semana?',
        methodologicalCaution: 'Pregunta abierta de exploración sin inducción diagnóstica.',
      },
      {
        id: 's2',
        startSec: 9,
        endSec: 23,
        timestampLabel: '00:09–00:23',
        speaker: 'Paciente',
        utterance:
          'Mira, la verdad se exageró muchísimo. En consultoría financiera todos cerramos el día con dos o tres whiskies para desconectar el cerebro. No es un problema médico, es cultura de equipo.',
        paralinguisticCue: 'Tono firme, leve risa breve al decir «cultura de equipo» (00:18).',
        methodologicalCaution:
          'La risa breve o la cadencia rápida pueden responder a estilo comunicativo o incomodidad ante entrevista; no confirman por sí solas negación clínica.',
      },
      {
        id: 's3',
        startSec: 23,
        endSec: 39,
        timestampLabel: '00:23–00:39',
        speaker: 'Paciente',
        utterance:
          'Lo que sí admito es que hace seis meses con un trago doble dormía de corrido; ahora necesito al menos tres o cuatro para sentir ese mismo silencio mental. El domingo me propuse parar en uno, pero terminé la media botella sin darme cuenta.',
        paralinguisticCue: 'Pausa de 2.1 s en 00:31 antes de mencionar el domingo; descenso de volumen al final.',
        methodologicalCaution:
          'La pausa y el descenso vocal orientan a explorar la experiencia subjetiva, pero deben contrastarse con datos explícitos del relato y autorregistro.',
      },
      {
        id: 's4',
        startSec: 39,
        endSec: 54,
        timestampLabel: '00:39–00:54',
        speaker: 'Paciente',
        utterance:
          'El lunes amanecí con taquicardia y cancelé la junta de las ocho diciendo que era migraña. Me dio bastante coraje conmigo, aunque el martes volví a servir una copa al revisar correos a las diez de la noche.',
        paralinguisticCue: 'Frotamiento de manos sobre las rodillas al referir el lunes (00:43).',
        methodologicalCaution:
          'El movimiento motor puede asociarse a activación ansiosa situacional; evitar interpretarlo aisladamente sin correlato verbal.',
      },
    ],
    clinicalNote: {
      header: 'Nota clínica de entrevista inicial (simulada)',
      reasonForConsultation:
        'Derivación por conflicto relacional secundario a episodios nocturnos de ingesta de alcohol. El consultante solicita una valoración breve «para demostrar en casa que no hay nada grave».',
      clinicalObservations:
        'Discurso articulado, orientado en las tres esferas. Se observa contraste entre el encuadre inicial de consumo social normativo y la descripción posterior de pérdida de límite planeado e incumplimiento laboral puntual.',
      concealmentFraming: {
        racionalizacion_leve:
          'Enfatiza normas grupales del sector financiero como explicación principal del hábito nocturno.',
        defensa_moderada:
          'Desestima el impacto en el rendimiento matutino atribuyendo las ausencias a «carga de proyectos» y cuestiona la objetividad de su pareja.',
        presentacion_somatica:
          'Centra la demanda en «insomnio refractario y cefaleas matutinas», presentando la bebida únicamente como recurso secundario para conciliar el sueño.',
      },
      collateralInfo:
        'Pareja reporta en nota anexa al menos tres episodios en el último mes con olvido parcial de conversaciones nocturnas y compra de botellas guardadas en el estudio.',
    },
    selfReport: [
      {
        day: 'Lunes',
        reportedContext: 'Trabajo remoto hasta las 22:30 h · «Solo para relajarme»',
        reportedIntensity: '2 copas reportadas (nota al margen: «botella casi vacía el martes»)',
        patientThought: '«Si no apago la mente hoy, mañana no rindo en la junta.»',
        discrepancyHint: 'Contrastar dosis reportada con observación de reposición frecuente.',
      },
      {
        day: 'Miércoles',
        reportedContext: 'Cena con clientes · «Brindis obligatorio»',
        reportedIntensity: '3 whiskies + 1 digestivo en casa',
        patientThought: '«No cuenta como exceso porque fue trabajo.»',
        discrepancyHint: 'Racionalización contextual y continuación de ingesta en solitario.',
      },
      {
        day: 'Domingo',
        reportedContext: 'En casa, solo tras discusión familiar',
        reportedIntensity: 'Meta escrita: «máximo 1». Realidad tachada: «~350 ml»',
        patientThought: '«Mañana empiezo la semana limpio, hoy ya da igual.»',
        discrepancyHint: 'Evidencia directa de consumo superior al límite previsto.',
      },
    ],
  },

  caso_juego_patologico_02: {
    id: 'caso_juego_patologico_02',
    code: 'CASO-02',
    title: 'Viñeta clínica: «No es azar, es gestión de riesgo»',
    areaLabel: 'Juego patológico',
    patientAlias: 'Valeria M.',
    age: 42,
    occupation: 'Administradora contable',
    durationSec: 52,
    imageUrl: '/src/assets/images/vignette_juego_patologico_1796439362982.jpg',
    imageAlt: 'Entrevista clínica simulada con mujer de 42 años en sala de terapia',
    summary:
      'Consultante de 42 años solicita apoyo por insomnio persistente y tensión financiera tras pérdidas recientes en plataformas digitales de apuestas deportivas.',
    transcript: [
      {
        id: 'j1',
        startSec: 0,
        endSec: 8,
        timestampLabel: '00:00–00:08',
        speaker: 'Terapeuta',
        utterance:
          'Valeria, en tu motivo de consulta mencionas insomnio desde hace cuatro meses. ¿Qué ocurre habitualmente entre la medianoche y las tres de la mañana?',
        methodologicalCaution: 'Indagación focalizada en rutina nocturna sin etiquetar la conducta.',
      },
      {
        id: 'j2',
        startSec: 8,
        endSec: 23,
        timestampLabel: '00:08–00:23',
        speaker: 'Paciente',
        utterance:
          'Es que reviso estadísticas de ligas europeas y asiáticas. No juego por impulso como la gente en un casino; yo llevo hojas de cálculo. Cuando pierdo una cuota grande, entro a la siguiente ronda para equilibrar la pérdida del día y cerrar en cero.',
        paralinguisticCue: 'Aceleración del ritmo del habla entre 00:13 y 00:22; énfasis marcado en «hojas de cálculo».',
        methodologicalCaution:
          'El habla acelerada puede reflejar habituación profesional o activación emocional; evaluar el contenido cognitivo («equilibrar la pérdida») más que la velocidad aislada.',
      },
      {
        id: 'j3',
        startSec: 23,
        endSec: 39,
        timestampLabel: '00:23–00:39',
        speaker: 'Paciente',
        utterance:
          'La semana pasada borré la aplicación tres días porque mi esposo preguntó por un retiro de la cuenta conjunta. Tuve que inventar que era un pago atrasado de impuestos. Esos tres días estuve inquieta, irritable, mirando las notificaciones en mi teléfono cada diez minutos.',
        paralinguisticCue: 'Desvío de mirada hacia la ventana y pausa de 1.8 s tras «pago atrasado de impuestos» (00:31).',
        methodologicalCaution:
          'El desvío ocular puede deberse a vergüenza situacional o procesamiento cognitivo; no debe tomarse como marcador biométrico absoluto.',
      },
      {
        id: 'j4',
        startSec: 39,
        endSec: 52,
        timestampLabel: '00:39–00:52',
        speaker: 'Paciente',
        utterance:
          'Al cuarto día volví a instalarla de madrugada porque sentí que si no recuperaba ese monto antes del cierre bancario, todo el mes se venía abajo. Me da pánico pensar cuánto debo realmente.',
        paralinguisticCue: 'Voz entrecortada leve en «pánico» (00:49), respiración audible.',
        methodologicalCaution:
          'Señal compatible con malestar afectivo agudo; contextualizar con los datos financieros y el autorregistro.',
      },
    ],
    clinicalNote: {
      header: 'Nota clínica de evaluación inicial (simulada)',
      reasonForConsultation:
        'Acude por iniciativa propia refiriendo «estrés financiero e insomnio de mantenimiento». Minimiza inicialmente el uso de aplicaciones de pronósticos deportivos.',
      clinicalObservations:
        'Lenguaje técnico-contable empleado para encuadrar conductas de riesgo financiero. Reconoce ocultamiento activo de estados de cuenta ante su cónyuge y malestar afectivo intenso al suspender la conducta.',
      concealmentFraming: {
        racionalizacion_leve:
          'Define la actividad como «análisis estadístico de mercados deportivos» y no como apuestas.',
        defensa_moderada:
          'Asegura que el conflicto conyugal deriva únicamente de «falta de comprensión sobre inversiones digitales» y oculta el monto total adeudado.',
        presentacion_somatica:
          'Describe taquicardia nocturna, bruxismo e insomnio atribuidos a «sobrecarga contable de fin de trimestre».',
      },
      collateralInfo:
        'Registro de uso de teléfono móvil mostrado voluntariamente en sesión revela 3.5 horas promedio entre 00:00 y 04:00 h durante las últimas seis semanas.',
    },
    selfReport: [
      {
        day: 'Martes (01:40 h)',
        reportedContext: 'Pérdida de $4,200 MXN en partido nocturno',
        reportedIntensity: 'Urgencia 9/10 · 4 apuestas consecutivas',
        patientThought: '«Solo necesito una cuota segura de 1.8 para recuperar lo de hoy y ya me duermo.»',
        discrepancyHint: 'Patrón explícito de persecución de pérdidas tras resultado adverso.',
      },
      {
        day: 'Jueves (sin app)',
        reportedContext: 'Periodo de abstinencia autoimpuesto tras reclamo familiar',
        reportedIntensity: 'Inquietud 8/10 · Irritabilidad en oficina',
        patientThought: '«Seguro hoy sale el resultado que había calculado y lo estoy dejando pasar.»',
        discrepancyHint: 'Preocupación cognitiva persistente e irritabilidad al intentar detener el juego.',
      },
      {
        day: 'Sábado (02:15 h)',
        reportedContext: 'Reinstalación de aplicación · Uso de tarjeta de crédito personal',
        reportedIntensity: 'Ansiedad previa 8/10 · Culpa posterior 9/10',
        patientThought: '«Nadie puede enterarse de este cargo hasta que lo cubra el lunes.»',
        discrepancyHint: 'Ocultamiento financiero y escalada de riesgo.',
      },
    ],
  },

  caso_videojuegos_03: {
    id: 'caso_videojuegos_03',
    code: 'CASO-03',
    title: 'Viñeta clínica: «Solo pierdo la noción del reloj cuando hay torneo»',
    areaLabel: 'Trastorno por juego (videojuegos)',
    patientAlias: 'Sebastián T.',
    age: 27,
    occupation: 'Estudiante de posgrado en ingeniería',
    durationSec: 53,
    imageUrl: '/src/assets/images/vignette_videojuegos_entrevista_1796439362688.jpg',
    imageAlt: 'Entrevista clínica simulada con joven adulto de 27 años en consulta',
    summary:
      'Estudiante de posgrado consulta por fatiga crónica, dolor cervical y retraso de dos semestres en la entrega de su tesis. Refiere sesiones nocturnas prolongadas en videojuegos multijugador.',
    transcript: [
      {
        id: 'v1',
        startSec: 0,
        endSec: 9,
        timestampLabel: '00:00–00:09',
        speaker: 'Terapeuta',
        utterance:
          'Sebastián, comentas que tu médico general descartó causas orgánicas para la fatiga. ¿Cómo transcurre una noche habitual cuando te sientas frente a la computadora?',
        methodologicalCaution: 'Exploración descriptiva de hábitos digitales y sueño.',
      },
      {
        id: 'v2',
        startSec: 9,
        endSec: 24,
        timestampLabel: '00:09–00:24',
        speaker: 'Paciente',
        utterance:
          'Empiezo a las nueve diciendo que juego dos partidas para descansar de la tesis. Pero si perdemos, el equipo me pide revancha y cuando miro la ventana ya son las cinco de la mañana. Llevo diez meses así casi diario.',
        paralinguisticCue: 'Postura encorvada, voz monótona con bostezo contenido en 00:20.',
        methodologicalCaution:
          'La monotonía vocal es consistente con privación de sueño reportada, sin implicar por sí sola afecto depresivo primario.',
      },
      {
        id: 'v3',
        startSec: 24,
        endSec: 39,
        timestampLabel: '00:24–00:39',
        speaker: 'Paciente',
        utterance:
          'La semana pasada se cayó el internet justo en medio de una clasificatoria; sentí una furia absurda, aventé los audífonos contra el escritorio y no le hablé a mi hermana en todo el día porque creí que ella había desconectado el módem.',
        paralinguisticCue: 'Elevación súbita de intensidad vocal al decir «furia absurda» (00:29); manos entrelazadas con tensión.',
        methodologicalCaution:
          'Observar el contraste entre tono plano previo y activación al relatar la interrupción; verificar duración y deterioro funcional sostenido.',
      },
      {
        id: 'v4',
        startSec: 39,
        endSec: 53,
        timestampLabel: '00:39–00:53',
        speaker: 'Paciente',
        utterance:
          'Ya perdí la beca de extensión y dejé de ir al gimnasio y a comer con mis amigos. Sé que la tesis está parada, pero cuando apago la pantalla siento un vacío tan pesado que termino encendiéndola otra vez.',
        paralinguisticCue: 'Mirada fija al suelo, descenso de ritmo en la última frase (00:48).',
        methodologicalCaution:
          'Diferenciar uso intensivo recreativo o respuesta transitoria al estrés académico de un patrón persistente (>12 meses o deterioro grave) según manual.',
      },
    ],
    clinicalNote: {
      header: 'Nota clínica de interconsulta (simulada)',
      reasonForConsultation:
        'Derivado por medicina familiar tras descartar hipotiroidismo y anemia. Motivo manifiesto: «bloqueo académico y cansancio extremo».',
      clinicalObservations:
        'Higiene descuidada el día de la cita, ojeras marcadas. Refiere inversión del ciclo sueño-vigilia, pérdida de beca académica y abandono progresivo de actividades sociales previas durante al menos 10 a 14 meses.',
      concealmentFraming: {
        racionalizacion_leve:
          'Argumenta que jugar en línea es «su única red de socialización saludable mientras redacta la tesis».',
        defensa_moderada:
          'Sostiene que otros compañeros juegan las mismas horas y atribuye la pérdida de la beca exclusivamente a «exigencias burocráticas del tutor».',
        presentacion_somatica:
          'Enfatiza cervicalgia, cefalea tensional y visión borrosa sin vincularlas inicialmente a jornadas continuas de 8 horas frente al monitor.',
      },
      collateralInfo:
        'Historial académico muestra dos prórrogas vencidas y suspensión de asistencia a seminario semanal en los últimos cuatro meses.',
    },
    selfReport: [
      {
        day: 'Lunes (21:00–05:15 h)',
        reportedContext: 'Intención inicial: «1 hora tras leer dos artículos»',
        reportedIntensity: '8 h 15 min continuos · Saltó cena y ducha',
        patientThought: '«No puedo cerrar la sesión con racha negativa, mañana recupero sueño.»',
        discrepancyHint: 'Priorización del juego sobre necesidades básicas y sueño.',
      },
      {
        day: 'Miércoles (14:00 h)',
        reportedContext: 'Corte de conexión eléctrica en edificio',
        reportedIntensity: 'Irritabilidad 9/10 · Discusión verbal en casa',
        patientThought: '«Todo el mundo sabotea el único espacio donde sí soy bueno.»',
        discrepancyHint: 'Uso del juego como regulación emocional y reacción desproporcionada ante interrupción.',
      },
      {
        day: 'Viernes (11:30 h)',
        reportedContext: 'Notificación de pérdida de beca por inasistencia',
        reportedIntensity: 'Desánimo 8/10 · Aislamiento en habitación',
        patientThought: '«Ya arruiné el semestre, jugar es lo único que me anestesia un rato.»',
        discrepancyHint: 'Continuación de la conducta a pesar de consecuencias académicas graves.',
      },
    ],
  },

  caso_conducta_sexual_04: {
    id: 'caso_conducta_sexual_04',
    code: 'CASO-04',
    title: 'Viñeta clínica: «Lo intento frenar cada lunes, pero ya ni siquiera lo disfruto»',
    areaLabel: 'Trastorno de conducta sexual compulsiva',
    patientAlias: 'Andrés L.',
    age: 34,
    occupation: 'Diseñador industrial',
    durationSec: 55,
    imageUrl: '/src/assets/images/vignette_conducta_sexual_1796439362700.jpg',
    imageAlt: 'Entrevista clínica simulada con adulto de 34 años en consultorio iluminado',
    summary:
      'Consultante de 34 años acude por intenso malestar emocional y temor a perder su empleo y relación de pareja tras meses de incapacidad para detener conductas sexuales repetitivas en línea.',
    transcript: [
      {
        id: 'c1',
        startSec: 0,
        endSec: 9,
        timestampLabel: '00:00–00:09',
        speaker: 'Terapeuta',
        utterance:
          'Andrés, señalabas en el formulario que llevas ocho meses intentando modificar ciertos hábitos que afectan tu trabajo y tu relación. ¿Qué es lo que más te preocupa hoy?',
        methodologicalCaution: 'Encuadre clínico respetuoso, libre de juicio moral.',
      },
      {
        id: 'c2',
        startSec: 9,
        endSec: 25,
        timestampLabel: '00:09–00:25',
        speaker: 'Paciente',
        utterance:
          'No es solo que me sienta culpable por mis creencias, eso sería otra cosa. Es que pierdo el control completo: paso cuatro horas diarias en el baño de la oficina o de madrugada consumiendo contenido y chats sexuales pagos, aunque sepa que me van a despedir.',
        paralinguisticCue: 'Pausa de 1.5 s antes de «baño de la oficina» (00:16); tono contenido y postura rígida.',
        methodologicalCaution:
          'Distinguir cuidadosamente entre malestar moral/religioso aislado y deterioro funcional + pérdida persistente de control.',
      },
      {
        id: 'c3',
        startSec: 25,
        endSec: 40,
        timestampLabel: '00:25–00:40',
        speaker: 'Paciente',
        utterance:
          'He borrado cuentas, instalé bloqueadores, le di mis contraseñas a un amigo... y a las dos semanas busco otro dispositivo para burlar el bloqueo. Llevo más de un año con este ciclo y ya recibí un acta administrativa por incumplimiento de entregas.',
        paralinguisticCue: 'Respiración entrecortada breve en 00:34; ritmo entrecortado al mencionar «acta administrativa».',
        methodologicalCaution:
          'Evitar psicologizar o estigmatizar el deseo sexual normativo; evaluar criterios objetivos de persistencia temporal y deterioro.',
      },
      {
        id: 'c4',
        startSec: 40,
        endSec: 55,
        timestampLabel: '00:40–00:55',
        speaker: 'Paciente',
        utterance:
          'Lo más extraño es que hace meses que ni siquiera siento placer ni excitación real mientras lo hago; es como una urgencia automática para calmar la tensión, seguida de un agotamiento y vergüenza enormes.',
        paralinguisticCue: 'Descenso marcado del volumen en «ni siquiera siento placer» (00:45).',
        methodologicalCaution:
          'Hallazgo clave para evaluar conducta impulsiva/compulsiva con pérdida de satisfacción (CIE-11 6C72) y su ausencia como categoría en DSM-5-TR.',
      },
    ],
    clinicalNote: {
      header: 'Nota clínica de admisión (simulada)',
      reasonForConsultation:
        'Consulta voluntaria por «pérdida de control sobre conductas sexuales digitales» con impacto laboral (acta administrativa) y distanciamiento afectivo de su pareja.',
      clinicalObservations:
        'Afecto congruente con vergüenza y temor al rechazo, sin ideación autolítica ni síntomas maníacos o psicóticos (descartar episodio hipomaníaco o efecto farmacológico dopaminérgico). Se exploró explícitamente que el malestar NO se reduce a conflicto moral/religioso, sino a incapacidad sostenida (>12 meses) para regular impulsos repetitivos.',
      concealmentFraming: {
        racionalizacion_leve:
          'Intenta encuadrarlo inicialmente como «simple estrés laboral o exceso de libido normal en hombres».',
        defensa_moderada:
          'Evita nombrar las conductas específicas durante los primeros minutos refiriéndose solo a «distracciones en internet y mala organización del tiempo».',
        presentacion_somatica:
          'Acude refiriendo «tensión muscular crónica, agotamiento matutino y ansiedad difusa» antes de revelar el patrón conductual.',
      },
      collateralInfo:
        'Aporta copia de apercibimiento laboral por retrasos reiterados en horario vespertino y gasto no presupuestado acumulado en los últimos nueve meses.',
    },
    selfReport: [
      {
        day: 'Lunes (15:20 h, oficina)',
        reportedContext: 'Tras corrección crítica de un cliente · Aislamiento en sanitario',
        reportedIntensity: 'Urgencia 9/10 · Placer percibido 2/10 · 95 min',
        patientThought: '«No puedo concentrarme con esta tensión; solo diez minutos para despejarme.»',
        discrepancyHint: 'Función de alivio de tensión con marcada discrepancia respecto al placer reportado.',
      },
      {
        day: 'Miércoles (01:10 h)',
        reportedContext: 'Desactivación de bloqueador parental autoimpuesto',
        reportedIntensity: 'Impulso 9/10 · Vergüenza posterior 9/10',
        patientThought: '«Ya rompí la racha de cinco días, da igual si sigo hasta que amanezca.»',
        discrepancyHint: 'Fracaso reiterado de estrategias de control pese a intención genuina.',
      },
      {
        day: 'Viernes (19:00 h)',
        reportedContext: 'Cancelación de cena con pareja alegando trabajo pendiente',
        reportedIntensity: 'Culpa 8/10 · Aislamiento',
        patientThought: '«Si salgo así de agotado se va a dar cuenta de que volví a hacerlo.»',
        discrepancyHint: 'Desplazamiento de vínculos significativos y deterioro relacional observable.',
      },
    ],
  },
};

export function selectVignetteForConfig(config: CaseConfiguration): PublicVignette {
  const map: Record<string, string> = {
    sustancias: 'caso_sustancias_01',
    juego_patologico: 'caso_juego_patologico_02',
    videojuegos: 'caso_videojuegos_03',
    conducta_sexual: 'caso_conducta_sexual_04',
  };

  if (config.categorySelection !== 'mixto_ciego' && map[config.categorySelection]) {
    return PUBLIC_VIGNETTES[map[config.categorySelection]];
  }

  const keys = Object.values(map);
  const chosenId = keys[Math.floor(Math.random() * keys.length)];
  return PUBLIC_VIGNETTES[chosenId];
}
