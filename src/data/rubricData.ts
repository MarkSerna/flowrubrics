import { 
  RubricCriterion, 
  ScaleLevel, 
  ScaleLevelId, 
  Student, 
  StudentGrade, 
  TeacherUser, 
  AuditLogEntry, 
  SecuritySettings, 
  PushNotification,
  PracticeRubric,
  StudentEmailMessage,
  PsychologyField,
  PracticeAgency,
  FinalRubricProductWeight,
  FinalSemesterRubricConfig,
  StudentFinalSemesterEvaluation,
  PracticeProjectEvaluation,
  ProjectActivityRow
} from '../types';

export interface PsychologyFieldInfo {
  id: PsychologyField;
  label: string;
  badgeBg: string;
  badgeText: string;
  borderColor: string;
  dotColor: string;
  description: string;
}

export const PSYCHOLOGY_FIELDS: PsychologyFieldInfo[] = [
  {
    id: 'Organizacional',
    label: 'Organizacional',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-900',
    borderColor: 'border-blue-300',
    dotColor: 'bg-blue-600',
    description: 'Gestión del talento humano, clima laboral, evaluación del desempeño y bienestar en organizaciones.'
  },
  {
    id: 'Jurídica',
    label: 'Jurídica',
    badgeBg: 'bg-purple-100',
    badgeText: 'text-purple-900',
    borderColor: 'border-purple-300',
    dotColor: 'bg-purple-600',
    description: 'Psicología forense, evaluación pericial, penitenciaria y mediación de conflictos judiciales.'
  },
  {
    id: 'Deportiva',
    label: 'Deportiva',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-900',
    borderColor: 'border-emerald-300',
    dotColor: 'bg-emerald-600',
    description: 'Preparación mental, alto rendimiento, motivación, cohesión de equipo y rehabilitación deportiva.'
  },
  {
    id: 'Social-Comunitaria',
    label: 'Social-Comunitaria',
    badgeBg: 'bg-orange-100',
    badgeText: 'text-orange-950',
    borderColor: 'border-orange-300',
    dotColor: 'bg-orange-600',
    description: 'Intervención psicosocial, desarrollo comunitario, redes de apoyo, prevención y derechos humanos.'
  },
  {
    id: 'Clínica',
    label: 'Clínica',
    badgeBg: 'bg-rose-100',
    badgeText: 'text-rose-950',
    borderColor: 'border-rose-300',
    dotColor: 'bg-rose-600',
    description: 'Evaluación psicodiagnóstica, psicopatología, psicoterapia individual, familiar e intervención clínica.'
  },
  {
    id: 'Educativa',
    label: 'Educativa',
    badgeBg: 'bg-fuchsia-100',
    badgeText: 'text-fuchsia-950',
    borderColor: 'border-fuchsia-300',
    dotColor: 'bg-fuchsia-600',
    description: 'Orientación escolar, procesos de aprendizaje, necesidades educativas especiales e inclusión pedagógica.'
  },
  {
    id: 'De la Salud',
    label: 'De la Salud',
    badgeBg: 'bg-cyan-100',
    badgeText: 'text-cyan-950',
    borderColor: 'border-cyan-300',
    dotColor: 'bg-cyan-600',
    description: 'Promoción de estilos de vida saludables, prevención de la enfermedad, psicooncología y cuidados paliativos.'
  }
];

export const getPsychologyFieldInfo = (field?: string): PsychologyFieldInfo => {
  if (!field) return PSYCHOLOGY_FIELDS[4];
  const found = PSYCHOLOGY_FIELDS.find((f) => f.id.toLowerCase() === field.toLowerCase());
  if (found) return found;
  if (field.toLowerCase().includes('clínica') || field.toLowerCase().includes('clinica')) {
    return PSYCHOLOGY_FIELDS.find((f) => f.id === 'Clínica')!;
  }
  if (field.toLowerCase().includes('salud')) {
    return PSYCHOLOGY_FIELDS.find((f) => f.id === 'De la Salud')!;
  }
  if (field.toLowerCase().includes('educativ')) {
    return PSYCHOLOGY_FIELDS.find((f) => f.id === 'Educativa')!;
  }
  if (field.toLowerCase().includes('organiza')) {
    return PSYCHOLOGY_FIELDS.find((f) => f.id === 'Organizacional')!;
  }
  if (field.toLowerCase().includes('jurídic') || field.toLowerCase().includes('juridic') || field.toLowerCase().includes('forense')) {
    return PSYCHOLOGY_FIELDS.find((f) => f.id === 'Jurídica')!;
  }
  if (field.toLowerCase().includes('deport')) {
    return PSYCHOLOGY_FIELDS.find((f) => f.id === 'Deportiva')!;
  }
  if (field.toLowerCase().includes('social') || field.toLowerCase().includes('comunit')) {
    return PSYCHOLOGY_FIELDS.find((f) => f.id === 'Social-Comunitaria')!;
  }
  return PSYCHOLOGY_FIELDS[4]; // Default Clínica
};

export const SCALE_LEVELS: ScaleLevel[] = [
  {
    id: 'EXCELLENT',
    label: 'EXCELENTE 5.0 - 4.6',
    shortLabel: 'Excelente',
    scoreRange: '5.0 - 4.6',
    nominalScore: 5.0,
    points: 10,
    color: 'text-emerald-800',
    bgColor: 'bg-emerald-50 border-emerald-300'
  },
  {
    id: 'OUTSTANDING',
    label: 'SOBRESALIENTE 4.5 - 4.0',
    shortLabel: 'Sobresaliente',
    scoreRange: '4.5 - 4.0',
    nominalScore: 4.3,
    points: 8,
    color: 'text-teal-800',
    bgColor: 'bg-teal-50 border-teal-300'
  },
  {
    id: 'GOOD',
    label: 'BUENO 3.9 - 3.5',
    shortLabel: 'Bueno',
    scoreRange: '3.9 - 3.5',
    nominalScore: 3.7,
    points: 7,
    color: 'text-blue-800',
    bgColor: 'bg-blue-50 border-blue-300'
  },
  {
    id: 'ACCEPTABLE',
    label: 'ACEPTABLE 3.4 – 3.0',
    shortLabel: 'Aceptable',
    scoreRange: '3.4 - 3.0',
    nominalScore: 3.2,
    points: 6,
    color: 'text-amber-800',
    bgColor: 'bg-amber-50 border-amber-300'
  },
  {
    id: 'INSUFFICIENT',
    label: 'INSUFICIENTE 2.9 - 2.5',
    shortLabel: 'Insuficiente',
    scoreRange: '2.9 - 2.5',
    nominalScore: 2.7,
    points: 5,
    color: 'text-orange-800',
    bgColor: 'bg-orange-50 border-orange-300'
  },
  {
    id: 'DEFICIENT',
    label: 'DEFICIENTE 2.4 - 2.0',
    shortLabel: 'Deficiente',
    scoreRange: '2.4 - 2.0',
    nominalScore: 2.2,
    points: 4,
    color: 'text-rose-800',
    bgColor: 'bg-rose-50 border-rose-300'
  },
  {
    id: 'VERY_DEFICIENT',
    label: 'MUY DEFICIENTE 1.9 - 1.0',
    shortLabel: 'Muy Deficiente',
    scoreRange: '1.9 - 1.0',
    nominalScore: 1.5,
    points: 2,
    color: 'text-red-800',
    bgColor: 'bg-red-50 border-red-300'
  },
  {
    id: 'FAIL',
    label: 'NO CUMPLE 0.0',
    shortLabel: 'No Cumple',
    scoreRange: '0.0',
    nominalScore: 0.0,
    points: 0,
    color: 'text-stone-800',
    bgColor: 'bg-stone-100 border-stone-300'
  }
];

export const INITIAL_CRITERIA: RubricCriterion[] = [
  {
    id: 'crit-agencia',
    component: 'Diagnóstico e Identificación de la problemática',
    name: 'Identificación de la agencia y área/unidad',
    shortName: 'Identificación Agencia',
    weightPercent: 5,
    descriptors: {
      UNGRADED: 'Sin calificar aún.',
      EXCELLENT: 'Identifica de forma exhaustiva la misión, visión, marco legal, organigrama y área/unidad de rotación de la agencia de práctica con máxima pertinencia.',
      OUTSTANDING: 'Identifica claramente la agencia, servicios principales y área de intervención, con leves omisiones no críticas de contexto institucional.',
      GOOD: 'Describe la agencia y el área de rotación pero de forma general, requiriendo mayor profundidad en los programas específicos.',
      ACCEPTABLE: 'Presenta información básica de la agencia sin profundizar en las políticas internas ni en el organigrama de la unidad asignada.',
      INSUFFICIENT: 'Presenta datos fragmentados o desactualizados sobre la agencia y omite el rol concreto del área de práctica.',
      DEFICIENT: 'Confusión notoria en la caracterización de la institución de práctica y sus funciones sustantivas.',
      VERY_DEFICIENT: 'Menciona únicamente el nombre de la institución sin contextualización alguna.',
      FAIL: 'No presenta información de la agencia receptora ni hace entrega.'
    }
  },
  {
    id: 'crit-sociodemo',
    component: 'Diagnóstico e Identificación de la problemática',
    name: 'Descripción de población de referencia/objetivo – Análisis sociodemográfico',
    shortName: 'Población y Sociodemografía',
    weightPercent: 5,
    descriptors: {
      UNGRADED: 'Sin calificar aún.',
      EXCELLENT: 'Presenta información detallada con relación a la población de referencia/objetivo y al Análisis sociodemográfico (Número de personas a intervenir, distribución según género, estado civil, edad de las personas, nivel educativo, nivel socioeconómico/Unidad de negocio, pertenencia étnica y/o otros que se consideren relevantes en función del campo de aplicación); No omite características reconocidas por la agencia de práctica en el análisis sociodemográfico, respetando la política de tratamiento de datos personales de la agencia y sin exceder los 600 caracteres.',
      OUTSTANDING: 'Presenta información con relación a la población de referencia/objetivo y al Análisis sociodemográfico (Número de personas a intervenir, distribución según género, estado civil, edad de las personas, nivel educativo, nivel socioeconómico); omite una de las características reconocidas por la agencia respetando datos personales y sin exceder los 600 caracteres.',
      GOOD: 'Presenta información sociodemográfica omitiendo dos de las características reconocidas por la agencia de práctica, respetando la política de datos personales y sin exceder los 600 caracteres.',
      ACCEPTABLE: 'Presenta información básica con relación a la población sin reconocer las características de la agencia, ni exceder los 600 caracteres.',
      INSUFFICIENT: 'Presenta información somera con relación a la población de referencia o al análisis sociodemográfico.',
      DEFICIENT: 'Presenta información somera solo de algunos aspectos asociados a la población de referencia.',
      VERY_DEFICIENT: 'No presenta información clara con relación a la población de referencia/objetivo ni el análisis sociodemográfico.',
      FAIL: 'No hace entrega del componente sociodemográfico.'
    }
  },
  {
    id: 'crit-diagnostico',
    component: 'Diagnóstico e Identificación de la problemática',
    name: 'Problemática o ámbito a intervenir / Evaluación y Diagnóstico',
    shortName: 'Problemática / Diagnóstico',
    weightPercent: 15,
    descriptors: {
      UNGRADED: 'Sin calificar aún.',
      EXCELLENT: 'Da cuenta de la utilización de tres (3) técnicas diagnósticas. Define y muestra los resultados de cada una de las técnicas utilizadas, haciendo análisis de los hallazgos encontrados, especificando la o las problemáticas a intervenir y las razones por las cuales se eligió.',
      OUTSTANDING: 'Da cuenta de la utilización de tres (3) técnicas diagnósticas. Define y muestra los resultados; sin embargo, no especifica con suficiente claridad el o las problemáticas a intervenir y las razones de elección.',
      GOOD: 'Da cuenta de la utilización de dos (2) técnicas diagnósticas. Define y muestra algunos de los resultados, haciendo análisis básico de los hallazgos. No especifica con total claridad la problemática a intervenir.',
      ACCEPTABLE: 'Define, pero no muestra los resultados de cada técnica diagnóstica, no hace análisis de los hallazgos encontrados ni especifica las razones de priorización.',
      INSUFFICIENT: 'No define las técnicas diagnósticas utilizadas, pero muestra resultados evidenciados de forma básica sin argumentación clara.',
      DEFICIENT: 'No define algunas de las técnicas diagnósticas utilizadas, presenta falencias severas en la estructuración del problema.',
      VERY_DEFICIENT: 'No define las técnicas diagnósticas ni muestra resultados evidenciados ni análisis de hallazgos.',
      FAIL: 'No hace entrega del diagnóstico ni de la justificación.'
    }
  },
  {
    id: 'crit-objetivos',
    component: 'Planeación de Actividades',
    name: 'Objetivos General - Específicos',
    shortName: 'Objetivos General y Específicos',
    weightPercent: 25,
    descriptors: {
      UNGRADED: 'Sin calificar aún.',
      EXCELLENT: 'Presenta objetivo general y específicos de manera clara. El objetivo general indica lo que se pretende alcanzar. Hace uso de un verbo en infinitivo, adjetivos y sustantivos. Los objetivos específicos indican lo que se pretende realizar en cada una de las etapas de la intervención. El objetivo general responde: qué se quiere alcanzar, cómo, para qué, con quiénes, dónde y cuándo. Hay congruencia plena entre general y específicos.',
      OUTSTANDING: 'Presenta objetivo general y específicos de manera clara con verbo en infinitivo. El objetivo general responde a la mayoría de preguntas; sin embargo, alguno de los específicos no contempla qué se quiere alcanzar o cómo lograrlo. Hay congruencia entre objetivo general y específicos.',
      GOOD: 'Presenta objetivo general y específicos con claridad media. El objetivo responde a algunas preguntas (qué, cómo, para qué), pero falta precisión en destinatarios o temporalidad. Congruencia aceptable.',
      ACCEPTABLE: 'Presenta objetivo general y específicos. El objetivo general indica someramente lo pretendido pero no hace uso adecuado de verbos o sintaxis. Poca congruencia entre general y específicos.',
      INSUFFICIENT: 'El objetivo general no es claro, los específicos no corresponden a las etapas de intervención y responden de manera muy básica a las preguntas clave.',
      DEFICIENT: 'Objetivo general confuso, responde de manera mínima a las preguntas y no hay congruencia con los específicos formulados.',
      VERY_DEFICIENT: 'Objetivos incompletos, no indican lo que se pretende realizar y carecen de formulación técnica.',
      FAIL: 'No presenta objetivos o no hace entrega.'
    }
  },
  {
    id: 'crit-marco',
    component: 'Planeación de Actividades',
    name: 'Marco conceptual',
    shortName: 'Marco Conceptual',
    weightPercent: 10,
    descriptors: {
      UNGRADED: 'Sin calificar aún.',
      EXCELLENT: 'Realiza una síntesis organizada de los conceptos a partir de una revisión de fuentes relevantes y pertinentes, que están claramente vinculados al problema de intervención, logrando una construcción articulada entre lo conceptual, la realidad y el problema citando autores de primer orden y en concordancia con los objetivos (conceptualización de términos claves).',
      OUTSTANDING: 'Realiza una síntesis de los conceptos a partir de fuentes pertinentes vinculadas al problema, con articulación entre conceptualización, realidad y autores reconocidos en concordancia con los objetivos.',
      GOOD: 'Realiza una construcción conceptual a partir de fuentes teóricas vinculadas al problema, articulando medianamente la realidad con citas de primer orden y términos clave.',
      ACCEPTABLE: 'Realiza construcción conceptual somera a partir de revisión mínima de fuentes teóricas, con articulación débil entre teoría y realidad práctica.',
      INSUFFICIENT: 'Construcción básica con fuentes escasas, desarticulación entre lo conceptual y el problema, sin autores de primer orden.',
      DEFICIENT: 'Construcción desarticulada, no se evidencia organización de teorías vinculadas a la intervención, sin rigor académico.',
      VERY_DEFICIENT: 'Desorden y desarticulación total de teorías, sin relación conceptual ni autores citados.',
      FAIL: 'No hace entrega del marco conceptual.'
    }
  },
  {
    id: 'crit-metodologicas',
    component: 'Gestión y ejecución (Marco metodológico)',
    name: 'Definición de estrategias metodológicas',
    shortName: 'Estrategias Metodológicas',
    weightPercent: 10,
    descriptors: {
      UNGRADED: 'Sin calificar aún.',
      EXCELLENT: 'Articula de forma clara, coherente y pertinente las herramientas teóricas y procedimentales que apoyan las actividades. Incluye: presentación general de la metodología (experiencial, reflexiva); descripción detallada de técnicas (grupos focales, talleres reflexivos, asesorías psicosociales, work café, etc.); a quiénes va dirigida, periodicidad y temáticas a tratar.',
      OUTSTANDING: 'Articula pertinentemente las herramientas teóricas y procedimentales. Incluye metodología, descripción de técnicas, destinatarios y periodicidad con mínimos vacíos no sustanciales.',
      GOOD: 'Articula las herramientas pero la descripción de técnicas es básica. Falta mayor claridad en la periodicidad o en la segmentación de la población destinataria.',
      ACCEPTABLE: 'Articula algunas herramientas procedimentales con descripción mínima de técnicas. No hay suficiente claridad frente a periodicidad o temáticas a tratar.',
      INSUFFICIENT: 'Articulación escasa entre herramientas teóricas y actividades. Descripción de técnicas confusa o poco pertinente.',
      DEFICIENT: 'Desarticulación notable entre teoría y procedimientos metodológicos; técnicas insuficientes.',
      VERY_DEFICIENT: 'No hay articulación entre herramientas y actividades ni descripción de técnicas de intervención.',
      FAIL: 'No hace entrega de la propuesta metodológica.'
    }
  },
  {
    id: 'crit-matriz',
    component: 'Gestión y ejecución (Marco metodológico)',
    name: 'Matriz de planeación/Seguimiento',
    shortName: 'Matriz Planeación y Seguimiento',
    weightPercent: 10,
    descriptors: {
      UNGRADED: 'Sin calificar aún.',
      EXCELLENT: 'Proyecta de manera clara, coherente y suficiente en el tiempo las actividades y define indicadores para medir gestión e impacto en relación con la problemática y objetivos. Incluye: Objetivo General, indicador, Línea Base del diagnóstico, objetivos específicos, indicadores, cantidad de actividades, recursos logísticos y humanos, evidencias y supuestos/factores externos.',
      OUTSTANDING: 'Proyecta claramente las actividades e indicadores. Incluye matriz completa (Línea Base, actividades, recursos y evidencias), aunque algún ítem difiere levemente en la cantidad de eventos previstos.',
      GOOD: 'Proyecta actividades e indicadores pero algunos no corresponden con precisión a la cantidad de eventos necesarios o faltan evidencias que nutran el proyecto.',
      ACCEPTABLE: 'Proyecta actividades pero define de manera insuficiente los indicadores de impacto y gestión. Omite detalles de Línea Base o recursos logísticos necesarios.',
      INSUFFICIENT: 'No incluye Línea Base. Los específicos y actividades están formulados de manera insuficiente; recursos desproporcionados o no coherentes.',
      DEFICIENT: 'Matriz incompleta, actividades por debajo o muy por encima de lo requerido por la agencia, sin respuesta clara a los objetivos.',
      VERY_DEFICIENT: 'Matriz desajustada a los lineamientos del staff de prácticas, insuficiente y poco coherente para su ejecución.',
      FAIL: 'No presenta matriz de planeación ni cronograma de seguimiento.'
    }
  },
  {
    id: 'crit-redaccion',
    component: 'Aspectos formales / Contenido',
    name: 'Redacción y ortografía',
    shortName: 'Redacción y Ortografía',
    weightPercent: 10,
    descriptors: {
      UNGRADED: 'Sin calificar aún.',
      EXCELLENT: 'El texto escrito es claro, coherente y con linealidad gracias al uso correcto y variado de conectores lógicos y leyes gramaticales. Siempre hace un uso preciso del lenguaje escrito (formas verbales, concordancia, precisión léxica) y signos de puntuación. Cero errores ortográficos.',
      OUTSTANDING: 'Texto claro y coherente con adecuada linealidad y conectores lógicos. Casi siempre hace uso correcto de puntuación. Contiene muy pocos errores ortográficos menores.',
      GOOD: 'La mayor parte del texto es claro y coherente. Uso correcto de formas verbales pero contiene algunos errores de puntuación y acentuación.',
      ACCEPTABLE: 'Texto comprensible pero presenta fallas en conectores lógicos o varias deficiencias de acentuación y signos de puntuación.',
      INSUFFICIENT: 'Presenta errores en el hilo conductor (división de párrafos, orden de ideas). Contiene frecuentes errores ortográficos y de puntuación.',
      DEFICIENT: 'Varios errores en el hilo conductor y fallas reiteradas en construcción de oraciones y ortografía general.',
      VERY_DEFICIENT: 'Dificultades severas para comprender partes del texto por errores sistemáticos de puntuación y redacción.',
      FAIL: 'Texto ininteligible o no hace entrega del documento formal.'
    }
  },
  {
    id: 'crit-apa',
    component: 'Aspectos formales / Contenido',
    name: 'Fuentes de información y Normas APA',
    shortName: 'Fuentes y Normas APA',
    weightPercent: 10,
    descriptors: {
      UNGRADED: 'Sin calificar aún.',
      EXCELLENT: 'Contiene por lo menos 10 fuentes bibliográficas diferentes de información académica/científica. Uso adecuado de citación directa (<40 y >40 palabras), indirecta y parafraseo. Referencias completas en riguroso formato APA séptima edición en orden alfabético.',
      OUTSTANDING: 'Contiene por lo menos 9 fuentes bibliográficas académicas pertinentes. Uso adecuado de citas directas e indirectas y referencias conforme a normas APA 7ma edición en orden alfabético.',
      GOOD: 'Contiene por lo menos 8 fuentes académicas pertinentes. Citaciones adecuadas y referencias en orden alfabético con mínimos descuidos de estilo APA.',
      ACCEPTABLE: 'Contiene al menos 7 fuentes bibliográficas. Citaciones parciales y lista de referencias con omisiones menores de formato APA 7ma edición.',
      INSUFFICIENT: 'Contiene al menos 6 fuentes, no todas académicas. Errores reiterados en normas APA o lista de referencias desordenada.',
      DEFICIENT: 'Entre 4 y 5 fuentes. Poco rigor en citación directa/indirecta y referencias incompletas sin ajuste a normas APA.',
      VERY_DEFICIENT: '4 o menos fuentes bibliográficas, no académicas, citas defectuosas y sin aplicar normas APA séptima edición.',
      FAIL: 'No incluye referencias bibliográficas ni citas de rigor científico.'
    }
  }
];

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'std-1',
    code: 'PSI-2026-001',
    docType: 'CC',
    docNumber: '1037648201',
    firstName: 'Andrea Valentina',
    lastName: 'Morales Castro',
    name: 'Andrea Valentina Morales Castro',
    phone: '+57 300 412 1020',
    email: 'andrea.morales@universidad.edu.co',
    eps: 'Sura EPS',
    arl: 'ARL Sura',
    agency: 'Hospital San Vicente Fundación - Unidad de Salud Mental',
    psychologyField: 'Clínica',
    agencyField: 'Clínica',
    supervisor: 'Olga Lucila Guarín Becerra',
    assignedTeacherId: 'tch-1',
    practiceLevel: 'NIVEL_1',
    advancesToLevel2: true,
    isDeferred: false,
    semester: '2026-2'
  },
  {
    id: 'std-2',
    code: 'PSI-2026-002',
    docType: 'CC',
    docNumber: '1037648338',
    firstName: 'Camilo Andrés',
    lastName: 'Rodríguez Parra',
    name: 'Camilo Andrés Rodríguez Parra',
    phone: '+57 301 518 2041',
    email: 'camilo.rodriguez@universidad.edu.co',
    eps: 'Sanitas EPS',
    arl: 'ARL Positiva',
    agency: 'Colegio Distrital Simón Bolívar - Departamento de Orientación',
    psychologyField: 'Educativa',
    agencyField: 'Educativa',
    supervisor: 'Olga Lucila Guarín Becerra',
    assignedTeacherId: 'tch-1',
    practiceLevel: 'NIVEL_2',
    advancesToLevel2: false,
    isDeferred: false,
    semester: '2026-2'
  },
  {
    id: 'std-3',
    code: 'PSI-2026-003',
    docType: 'CC',
    docNumber: '1037648475',
    firstName: 'Daniela Sofía',
    lastName: 'Restrepo Mejía',
    name: 'Daniela Sofía Restrepo Mejía',
    phone: '+57 312 624 3062',
    email: 'daniela.restrepo@universidad.edu.co',
    eps: 'Nueva EPS',
    arl: 'ARL Sura',
    agency: 'Fundación Niñez y Futuro - Protección Social y DDHH',
    psychologyField: 'Social-Comunitaria',
    agencyField: 'Social-Comunitaria',
    supervisor: 'Olga Lucila Guarín Becerra',
    assignedTeacherId: 'tch-1',
    practiceLevel: 'NIVEL_1',
    advancesToLevel2: false,
    isDeferred: true,
    deferralReason: 'Incapacidad médica prolongada certificada por EPS.',
    semester: '2026-2'
  },
  {
    id: 'std-4',
    code: 'PSI-2026-004',
    docType: 'CC',
    docNumber: '1037648612',
    firstName: 'Esteban José',
    lastName: 'Mendoza Rojas',
    name: 'Esteban José Mendoza Rojas',
    phone: '+57 315 730 4083',
    email: 'esteban.mendoza@universidad.edu.co',
    eps: 'Sura EPS',
    arl: 'ARL Positiva',
    agency: 'Alpina Productos Alimenticios - Gestión del Talento Organizacional',
    psychologyField: 'Organizacional',
    agencyField: 'Organizacional',
    supervisor: 'Olga Lucila Guarín Becerra',
    assignedTeacherId: 'tch-1',
    practiceLevel: 'NIVEL_2',
    advancesToLevel2: false,
    isDeferred: false,
    semester: '2026-2'
  },
  {
    id: 'std-5',
    code: 'PSI-2026-005',
    docType: 'CC',
    docNumber: '1037648749',
    firstName: 'Gabriela Lucía',
    lastName: 'Torres Vargas',
    name: 'Gabriela Lucía Torres Vargas',
    phone: '+57 318 836 5104',
    email: 'gabriela.torres@universidad.edu.co',
    eps: 'Sanitas EPS',
    arl: 'ARL Sura',
    agency: 'Centro de Atención Psicológica Integral (CAPSI)',
    psychologyField: 'Clínica',
    agencyField: 'Clínica',
    supervisor: 'Carlos Alberto Jaramillo',
    assignedTeacherId: 'tch-3',
    practiceLevel: 'NIVEL_1',
    advancesToLevel2: true,
    isDeferred: false,
    semester: '2026-2'
  },
  {
    id: 'std-6',
    code: 'PSI-2026-006',
    docType: 'CC',
    docNumber: '1037648886',
    firstName: 'Juan David',
    lastName: 'Herrera Gómez',
    name: 'Juan David Herrera Gómez',
    phone: '+57 320 942 6125',
    email: 'juan.herrera@universidad.edu.co',
    eps: 'Nueva EPS',
    arl: 'ARL Positiva',
    agency: 'Instituto Nacional Penitenciario (INPEC) - Psicología Jurídica y Forense',
    psychologyField: 'Jurídica',
    agencyField: 'Jurídica',
    supervisor: 'Carlos Alberto Jaramillo',
    assignedTeacherId: 'tch-3',
    practiceLevel: 'NIVEL_2',
    advancesToLevel2: false,
    isDeferred: false,
    semester: '2026-2'
  },
  {
    id: 'std-7',
    code: 'PSI-2026-007',
    docType: 'CC',
    docNumber: '1037649023',
    firstName: 'Laura Mariana',
    lastName: 'Gómez Betancourt',
    name: 'Laura Mariana Gómez Betancourt',
    phone: '+57 304 415 7146',
    email: 'laura.gomez@universidad.edu.co',
    eps: 'Sura EPS',
    arl: 'ARL Sura',
    agency: 'Fundación Hogares Claret - Reinserción Social y Adicciones',
    psychologyField: 'Social-Comunitaria',
    agencyField: 'Social-Comunitaria',
    supervisor: 'Carlos Alberto Jaramillo',
    assignedTeacherId: 'tch-3',
    practiceLevel: 'NIVEL_1',
    advancesToLevel2: false,
    isDeferred: false,
    semester: '2026-2'
  },
  {
    id: 'std-8',
    code: 'PSI-2026-008',
    docType: 'CC',
    docNumber: '1037649160',
    firstName: 'Mateo Alejandro',
    lastName: 'Benítez Ruiz',
    name: 'Mateo Alejandro Benítez Ruiz',
    phone: '+57 305 521 8167',
    email: 'mateo.benitez@universidad.edu.co',
    eps: 'Sanitas EPS',
    arl: 'ARL Positiva',
    agency: 'Instituto de Deportes y Recreación (INDER Medellín) - Alto Rendimiento',
    psychologyField: 'Deportiva',
    agencyField: 'Deportiva',
    supervisor: 'Carlos Alberto Jaramillo',
    assignedTeacherId: 'tch-3',
    practiceLevel: 'NIVEL_2',
    advancesToLevel2: false,
    isDeferred: false,
    semester: '2026-2'
  },
  {
    id: 'std-9',
    code: 'PSI-2026-009',
    docType: 'CC',
    docNumber: '1037649297',
    firstName: 'Natalia Carolina',
    lastName: 'Osorio Sierra',
    name: 'Natalia Carolina Osorio Sierra',
    phone: '+57 310 627 9188',
    email: 'natalia.osorio@universidad.edu.co',
    eps: 'Nueva EPS',
    arl: 'ARL Sura',
    agency: 'Clínica CardioVID - Unidad de Cardiología y Psicología de la Salud',
    psychologyField: 'De la Salud',
    agencyField: 'De la Salud',
    supervisor: 'Beatriz Elena Morales',
    assignedTeacherId: 'tch-4',
    practiceLevel: 'NIVEL_1',
    advancesToLevel2: true,
    isDeferred: false,
    semester: '2026-2'
  },
  {
    id: 'std-10',
    code: 'PSI-2026-010',
    docType: 'CC',
    docNumber: '1037649434',
    firstName: 'Santiago Felipe',
    lastName: 'Vargas Peña',
    name: 'Santiago Felipe Vargas Peña',
    phone: '+57 311 733 0209',
    email: 'santiago.vargas@universidad.edu.co',
    eps: 'Sura EPS',
    arl: 'ARL Positiva',
    agency: 'Grupo Nutresa - Bienestar Laboral y Cultura Organizacional',
    psychologyField: 'Organizacional',
    agencyField: 'Organizacional',
    supervisor: 'Beatriz Elena Morales',
    assignedTeacherId: 'tch-4',
    practiceLevel: 'NIVEL_2',
    advancesToLevel2: false,
    isDeferred: false,
    semester: '2026-2'
  },
  {
    id: 'std-11',
    code: 'PSI-2026-011',
    docType: 'CC',
    docNumber: '1037649571',
    firstName: 'Valeria Inés',
    lastName: 'Cárdenas Duarte',
    name: 'Valeria Inés Cárdenas Duarte',
    phone: '+57 314 839 1230',
    email: 'valeria.cardenas@universidad.edu.co',
    eps: 'Sanitas EPS',
    arl: 'ARL Sura',
    agency: 'Liceo Amigó - Inclusión Educativa y Procesos de Aprendizaje',
    psychologyField: 'Educativa',
    agencyField: 'Educativa',
    supervisor: 'Beatriz Elena Morales',
    assignedTeacherId: 'tch-4',
    practiceLevel: 'NIVEL_1',
    advancesToLevel2: false,
    isDeferred: false,
    semester: '2026-2'
  },
  {
    id: 'std-12',
    code: 'PSI-2026-012',
    docType: 'CC',
    docNumber: '1037649708',
    firstName: 'Alejandro',
    lastName: 'Ramos Salamanca',
    name: 'Alejandro Ramos Salamanca',
    phone: '+57 316 945 2251',
    email: 'alejandro.ramos@universidad.edu.co',
    eps: 'Nueva EPS',
    arl: 'ARL Positiva',
    agency: 'Palacio de Justicia de Medellín - Juzgados de Familia y Defensoría',
    psychologyField: 'Jurídica',
    agencyField: 'Jurídica',
    supervisor: 'Beatriz Elena Morales',
    assignedTeacherId: 'tch-4',
    practiceLevel: 'NIVEL_2',
    advancesToLevel2: false,
    isDeferred: false,
    semester: '2026-2'
  }
];

export const INITIAL_AGENCIES: PracticeAgency[] = [
  {
    id: 'agn-1',
    name: 'Hospital San Vicente Fundación - Área Clínica',
    psychologyField: 'Clínica',
    address: 'Calle 64 # 51D - 154',
    city: 'Medellín',
    externalSupervisor: 'Fernando Restrepo (Jefe Psicología Hospitalaria)',
    contactEmail: 'practicas@sanvicentefundacion.org',
    phone: '+57 (604) 444-1333',
    semester: '2026-2',
    agreementSignedDate: '2024-12-18',
    agreementEndDate: '2026-12-18',
    hasSignedDocument: true,
    agreementDocumentName: 'Convenio_Hospital_San_Vicente_2024_2026.pdf'
  },
  {
    id: 'agn-2',
    name: 'Colegio San José de las Vegas - Departamento de Orientación Escolar',
    psychologyField: 'Educativa',
    address: 'Carrera 48 # 7 Sur - 52',
    city: 'Medellín',
    externalSupervisor: 'Claudia Patricia Gómez',
    contactEmail: 'orientacion@sanjosevegas.edu.co',
    phone: '+57 (604) 311-2000',
    semester: '2026-2',
    agreementSignedDate: '2025-06-10',
    agreementEndDate: '2027-06-10',
    hasSignedDocument: true,
    agreementDocumentName: 'Convenio_Colegio_San_Jose_Vegas.pdf'
  },
  {
    id: 'agn-3',
    name: 'Corporación Región - Proyectos de Desarrollo Social y Comunitario',
    psychologyField: 'Social-Comunitaria',
    address: 'Calle 56 # 43 - 39',
    city: 'Medellín',
    externalSupervisor: 'Andrés Felipe Zuluaga',
    contactEmail: 'coordinacion@region.org.co',
    phone: '+57 (604) 216-3000',
    semester: '2026-2',
    agreementSignedDate: '2025-01-05',
    agreementEndDate: '2027-01-05',
    hasSignedDocument: false
  },
  {
    id: 'agn-4',
    name: 'Alpina Productos Alimenticios - Gestión del Talento Organizacional',
    psychologyField: 'Organizacional',
    address: 'Autopista Sur Km 8',
    city: 'Itagüí / Medellín',
    externalSupervisor: 'Sandra Milena Caicedo (HR Business Partner)',
    contactEmail: 'talento.humano@alpina.com',
    phone: '+57 (604) 370-5500',
    semester: '2026-2',
    agreementSignedDate: '2025-09-01',
    agreementEndDate: '2027-09-01',
    hasSignedDocument: true,
    agreementDocumentName: 'Convenio_Alpina_Organizacional.pdf'
  },
  {
    id: 'agn-5',
    name: 'Centro de Atención Psicológica Integral (CAPSI)',
    psychologyField: 'Clínica',
    address: 'Transversal 51A # 67B - 90, Bloque 3',
    city: 'Medellín',
    externalSupervisor: 'Carlos Alberto Jaramillo',
    contactEmail: 'capsi@centropsicologia.edu.co',
    phone: '+57 (604) 448-7666 Ext. 9502',
    semester: '2026-2',
    agreementSignedDate: '2025-03-15',
    agreementEndDate: '2028-03-15',
    hasSignedDocument: true,
    agreementDocumentName: 'Convenio_CAPSI_Institucional.pdf'
  },
  {
    id: 'agn-6',
    name: 'Instituto Nacional Penitenciario (INPEC) - Psicología Jurídica y Forense',
    psychologyField: 'Jurídica',
    address: 'Calle 67 Sur # 43A - 20 (Cárcel Bellavista)',
    city: 'Bello / Medellín',
    externalSupervisor: 'Jairo Alonso Quintero (Perito Forense)',
    contactEmail: 'juridica.practicas@inpec.gov.co',
    phone: '+57 (604) 456-7890',
    semester: '2026-2',
    agreementSignedDate: '2024-12-01',
    agreementEndDate: '2026-12-28',
    hasSignedDocument: true,
    agreementDocumentName: 'Convenio_INPEC_Juridica_2024.pdf'
  },
  {
    id: 'agn-7',
    name: 'Fundación Hogares Claret - Reinserción Social y Adicciones',
    psychologyField: 'Social-Comunitaria',
    address: 'Carrera 45 # 54 - 32',
    city: 'Medellín',
    externalSupervisor: 'María Eugenia Londoño',
    contactEmail: 'practicas@hogaresclaret.org',
    phone: '+57 (604) 284-1234',
    semester: '2026-2',
    agreementSignedDate: '2025-08-20',
    agreementEndDate: '2027-08-20',
    hasSignedDocument: false
  },
  {
    id: 'agn-8',
    name: 'Instituto de Deportes y Recreación (INDER Medellín) - Alto Rendimiento',
    psychologyField: 'Deportiva',
    address: 'Calle 48 # 73 - 10, Estadio Atanasio Girardot',
    city: 'Medellín',
    externalSupervisor: 'Roberto Carlos Ospina',
    contactEmail: 'rendimiento.psicologia@inder.gov.co',
    phone: '+57 (604) 369-9000',
    semester: '2026-2',
    agreementSignedDate: '2025-05-12',
    agreementEndDate: '2027-05-12',
    hasSignedDocument: true,
    agreementDocumentName: 'Convenio_INDER_Medellin.pdf'
  },
  {
    id: 'agn-9',
    name: 'Clínica CardioVID - Unidad de Cardiología y Psicología de la Salud',
    psychologyField: 'De la Salud',
    address: 'Calle 78B # 75 - 21',
    city: 'Medellín',
    externalSupervisor: 'Diana Marcela Roldán',
    contactEmail: 'psicologia.salud@cardiovid.org.co',
    phone: '+57 (604) 445-4000',
    semester: '2026-2',
    agreementSignedDate: '2025-11-01',
    agreementEndDate: '2027-11-01',
    hasSignedDocument: true,
    agreementDocumentName: 'Convenio_CardioVID_Salud.pdf'
  },
  {
    id: 'agn-10',
    name: 'Grupo Nutresa - Bienestar Laboral y Cultura Organizacional',
    psychologyField: 'Organizacional',
    address: 'Carrera 52 # 2 - 28',
    city: 'Medellín',
    externalSupervisor: 'Marcela Aristizábal',
    contactEmail: 'desarrollohumano@gruponutresa.com',
    phone: '+57 (604) 365-5600',
    semester: '2026-2',
    agreementSignedDate: '2025-07-18',
    agreementEndDate: '2027-07-18',
    hasSignedDocument: true,
    agreementDocumentName: 'Convenio_Grupo_Nutresa.pdf'
  },
  {
    id: 'agn-11',
    name: 'Colegio Bolivariano - Inclusión Educativa y Procesos de Aprendizaje',
    psychologyField: 'Educativa',
    address: 'Calle 50 # 40 - 12',
    city: 'Medellín',
    externalSupervisor: 'Martha Cecilia Duque',
    contactEmail: 'rectoria@colegiobolivar.edu.co',
    phone: '+57 (604) 215-6789',
    semester: '2026-2',
    agreementSignedDate: '2025-04-02',
    agreementEndDate: '2027-04-02',
    hasSignedDocument: false
  },
  {
    id: 'agn-12',
    name: 'Palacio de Justicia de Medellín - Juzgados de Familia y Defensoría',
    psychologyField: 'Jurídica',
    address: 'Calle 44 # 52 - 40, Edificio José Félix de Restrepo',
    city: 'Medellín',
    externalSupervisor: 'Gloria Inés Bedoya (Juez de Familia)',
    contactEmail: 'despacho.familia@dejusticia.gov.co',
    phone: '+57 (604) 232-1000',
    semester: '2026-2',
    agreementSignedDate: '2025-10-15',
    agreementEndDate: '2027-10-15',
    hasSignedDocument: true,
    agreementDocumentName: 'Convenio_Palacio_Justicia.pdf'
  }
];

export const INITIAL_GRADES: Record<string, StudentGrade> = {
  'std-1': {
    studentId: 'std-1',
    evaluations: {
      // Producto 1: Proyecto de Práctica I
      'crit-agencia': 'EXCELLENT',
      'crit-sociodemo': 'EXCELLENT',
      'crit-diagnostico': 'EXCELLENT',
      'crit-objetivos': 'OUTSTANDING',
      'crit-marco': 'EXCELLENT',
      'crit-metodologicas': 'EXCELLENT',
      'crit-matriz': 'OUTSTANDING',
      'crit-redaccion': 'EXCELLENT',
      'crit-apa': 'OUTSTANDING',
      // Producto 2: Diagnóstico Situacional
      'crit-diag-1': 'EXCELLENT',
      'crit-diag-2': 'EXCELLENT',
      'crit-diag-3': 'OUTSTANDING',
      'crit-diag-4': 'EXCELLENT',
      // Producto 3: Estudio de Caso
      'crit-caso-1': 'EXCELLENT',
      'crit-caso-2': 'EXCELLENT',
      'crit-caso-3': 'OUTSTANDING',
      'crit-caso-4': 'EXCELLENT',
      // Producto 4: Sustentación Final
      'crit-final-1': 'EXCELLENT',
      'crit-final-2': 'OUTSTANDING',
      'crit-final-3': 'EXCELLENT',
      'crit-final-4': 'EXCELLENT',
      // Procesos Transversales
      'crit-trans-etica': 'EXCELLENT',
      'crit-trans-equipo': 'EXCELLENT',
      'crit-trans-autonomia': 'OUTSTANDING',
      'crit-trans-comunicacion': 'EXCELLENT',
      'crit-trans-puntualidad': 'EXCELLENT'
    },
    teacherComments: 'Excelente fundamentación empírica y ética en el Hospital San Vicente. Destaco la calidad del diagnóstico participativo, la solidez clínica en el estudio de caso y su madurez profesional en procesos transversales.',
    evaluatedAt: '2026-09-12 14:30',
    evaluatedBy: 'Olga Lucila Guarín Becerra',
    emailSent: true,
    emailSentAt: '2026-09-12 15:00'
  },
  'std-2': {
    studentId: 'std-2',
    evaluations: {
      // Producto 1
      'crit-agencia': 'OUTSTANDING',
      'crit-sociodemo': 'GOOD',
      'crit-diagnostico': 'GOOD',
      'crit-objetivos': 'GOOD',
      'crit-marco': 'ACCEPTABLE',
      'crit-metodologicas': 'GOOD',
      'crit-matriz': 'GOOD',
      'crit-redaccion': 'OUTSTANDING',
      'crit-apa': 'ACCEPTABLE',
      // Producto 2
      'crit-diag-1': 'OUTSTANDING',
      'crit-diag-2': 'GOOD',
      'crit-diag-3': 'GOOD',
      'crit-diag-4': 'OUTSTANDING',
      // Producto 3
      'crit-caso-1': 'GOOD',
      'crit-caso-2': 'OUTSTANDING',
      'crit-caso-3': 'ACCEPTABLE',
      'crit-caso-4': 'GOOD',
      // Producto 4
      'crit-final-1': 'OUTSTANDING',
      'crit-final-2': 'GOOD',
      'crit-final-3': 'GOOD',
      'crit-final-4': 'OUTSTANDING',
      // Procesos Transversales
      'crit-trans-etica': 'OUTSTANDING',
      'crit-trans-equipo': 'GOOD',
      'crit-trans-autonomia': 'GOOD',
      'crit-trans-comunicacion': 'OUTSTANDING',
      'crit-trans-puntualidad': 'OUTSTANDING'
    },
    teacherComments: 'Buen avance en el colegio distrital. Se sugiere robustecer la fundamentación teórica del marco conceptual y afinar las citas bibliográficas bajo APA 7. Buen desempeño en trabajo interdisciplinario.',
    evaluatedAt: '2026-09-13 10:15',
    evaluatedBy: 'Olga Lucila Guarín Becerra',
    emailSent: false
  },
  'std-3': {
    studentId: 'std-3',
    evaluations: {
      // Producto 1
      'crit-agencia': 'EXCELLENT',
      'crit-sociodemo': 'EXCELLENT',
      'crit-diagnostico': 'OUTSTANDING',
      'crit-objetivos': 'EXCELLENT',
      'crit-marco': 'OUTSTANDING',
      'crit-metodologicas': 'OUTSTANDING',
      'crit-matriz': 'EXCELLENT',
      'crit-redaccion': 'EXCELLENT',
      'crit-apa': 'EXCELLENT',
      // Producto 2
      'crit-diag-1': 'EXCELLENT',
      'crit-diag-2': 'EXCELLENT',
      'crit-diag-3': 'EXCELLENT',
      'crit-diag-4': 'OUTSTANDING',
      // Producto 3
      'crit-caso-1': 'EXCELLENT',
      'crit-caso-2': 'OUTSTANDING',
      'crit-caso-3': 'EXCELLENT',
      'crit-caso-4': 'EXCELLENT',
      // Producto 4
      'crit-final-1': 'EXCELLENT',
      'crit-final-2': 'EXCELLENT',
      'crit-final-3': 'OUTSTANDING',
      'crit-final-4': 'EXCELLENT',
      // Procesos Transversales
      'crit-trans-etica': 'EXCELLENT',
      'crit-trans-equipo': 'EXCELLENT',
      'crit-trans-autonomia': 'EXCELLENT',
      'crit-trans-comunicacion': 'EXCELLENT',
      'crit-trans-puntualidad': 'EXCELLENT'
    },
    teacherComments: 'Propuesta de intervención impecable con menores en condición de vulnerabilidad. Rigor metodológico intachable y excepcional compromiso ético con la comunidad.',
    evaluatedAt: '2026-09-13 16:40',
    evaluatedBy: 'Olga Lucila Guarín Becerra',
    emailSent: true,
    emailSentAt: '2026-09-13 17:00'
  },
  'std-4': {
    studentId: 'std-4',
    evaluations: {
      // Producto 1
      'crit-agencia': 'OUTSTANDING',
      'crit-sociodemo': 'GOOD',
      'crit-diagnostico': 'ACCEPTABLE',
      'crit-objetivos': 'ACCEPTABLE',
      'crit-marco': 'INSUFFICIENT',
      'crit-metodologicas': 'GOOD',
      'crit-matriz': 'ACCEPTABLE',
      'crit-redaccion': 'GOOD',
      'crit-apa': 'INSUFFICIENT',
      // Producto 2
      'crit-diag-1': 'GOOD',
      'crit-diag-2': 'ACCEPTABLE',
      'crit-diag-3': 'ACCEPTABLE',
      'crit-diag-4': 'GOOD',
      // Producto 3
      'crit-caso-1': 'ACCEPTABLE',
      'crit-caso-2': 'GOOD',
      'crit-caso-3': 'INSUFFICIENT',
      'crit-caso-4': 'ACCEPTABLE',
      // Producto 4
      'crit-final-1': 'GOOD',
      'crit-final-2': 'ACCEPTABLE',
      'crit-final-3': 'GOOD',
      'crit-final-4': 'GOOD',
      // Procesos Transversales
      'crit-trans-etica': 'GOOD',
      'crit-trans-equipo': 'ACCEPTABLE',
      'crit-trans-autonomia': 'ACCEPTABLE',
      'crit-trans-comunicacion': 'GOOD',
      'crit-trans-puntualidad': 'ACCEPTABLE'
    },
    teacherComments: 'El diagnóstico en el área organizacional requiere triangular con más herramientas diagnósticas. Se debe afianzar el rigor conceptual y la puntualidad en entregas intermedias.',
    evaluatedAt: '2026-09-14 09:20',
    evaluatedBy: 'Olga Lucila Guarín Becerra',
    emailSent: false
  },
  'std-5': {
    studentId: 'std-5',
    evaluations: {
      // Producto 1
      'crit-agencia': 'OUTSTANDING',
      'crit-sociodemo': 'OUTSTANDING',
      'crit-diagnostico': 'OUTSTANDING',
      'crit-objetivos': 'OUTSTANDING',
      'crit-marco': 'GOOD',
      'crit-metodologicas': 'OUTSTANDING',
      'crit-matriz': 'OUTSTANDING',
      'crit-redaccion': 'OUTSTANDING',
      'crit-apa': 'GOOD',
      // Producto 2
      'crit-diag-1': 'OUTSTANDING',
      'crit-diag-2': 'OUTSTANDING',
      'crit-diag-3': 'GOOD',
      'crit-diag-4': 'OUTSTANDING',
      // Producto 3
      'crit-caso-1': 'OUTSTANDING',
      'crit-caso-2': 'OUTSTANDING',
      'crit-caso-3': 'OUTSTANDING',
      'crit-caso-4': 'GOOD',
      // Producto 4
      'crit-final-1': 'OUTSTANDING',
      'crit-final-2': 'OUTSTANDING',
      'crit-final-3': 'GOOD',
      'crit-final-4': 'OUTSTANDING',
      // Procesos Transversales
      'crit-trans-etica': 'EXCELLENT',
      'crit-trans-equipo': 'OUTSTANDING',
      'crit-trans-autonomia': 'OUTSTANDING',
      'crit-trans-comunicacion': 'OUTSTANDING',
      'crit-trans-puntualidad': 'EXCELLENT'
    },
    teacherComments: 'Destacada labor en la Fiscalía General. Gran rigurosidad forense en los informes de evaluación pericial y respeto meticuloso de la cadena de custodia y principios bioéticos.',
    evaluatedAt: '2026-09-14 11:30',
    evaluatedBy: 'Olga Lucila Guarín Becerra',
    emailSent: true,
    emailSentAt: '2026-09-14 12:00'
  }
};

export const INITIAL_TEACHERS: TeacherUser[] = [
  {
    id: 'tch-1',
    name: 'Olga Lucila Guarín Becerra',
    email: 'olga.guarin@universidad.edu.co',
    role: 'DOCENTE_EVALUADOR',
    department: 'Facultad de Psicología - Área Clínica y de la Salud',
    status: 'ACTIVO',
    mfaEnabled: true,
    lastLogin: 'Hace 10 minutos',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    assignedStudentIds: ['std-1', 'std-2', 'std-3', 'std-4']
  },
  {
    id: 'tch-2',
    name: 'Pamela Santa (Coordinadora)',
    email: 'pamela.santa88@gmail.com',
    role: 'COORDINADOR',
    department: 'Coordinación General de Prácticas y Proyectos (Superadmin)',
    status: 'ACTIVO',
    mfaEnabled: true,
    lastLogin: 'En línea ahora',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    assignedStudentIds: ['std-1', 'std-2', 'std-3', 'std-4', 'std-5', 'std-6', 'std-7', 'std-8', 'std-9', 'std-10', 'std-11', 'std-12']
  },
  {
    id: 'tch-3',
    name: 'Carlos Alberto Jaramillo',
    email: 'carlos.jaramillo@universidad.edu.co',
    role: 'TUTOR_PRACTICA',
    department: 'Facultad de Psicología - Campo Organizacional',
    status: 'ACTIVO',
    mfaEnabled: true,
    lastLogin: 'Ayer, 18:40',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    assignedStudentIds: ['std-5', 'std-6', 'std-7', 'std-8']
  },
  {
    id: 'tch-4',
    name: 'Beatriz Elena Morales',
    email: 'beatriz.morales@universidad.edu.co',
    role: 'DOCENTE_EVALUADOR',
    department: 'Facultad de Psicología - Campo Social Comunitario',
    status: 'ACTIVO',
    mfaEnabled: false,
    lastLogin: 'Hace 3 días',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    assignedStudentIds: ['std-9', 'std-10', 'std-11', 'std-12']
  },
  {
    id: 'tch-5',
    name: 'Fernando Quintero R.',
    email: 'auditoria.academica@universidad.edu.co',
    role: 'AUDITOR',
    department: 'Comité de Calidad y Acreditación Institucional',
    status: 'ACTIVO',
    mfaEnabled: true,
    lastLogin: 'Hace 2 horas',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    assignedStudentIds: []
  },
  {
    id: 'usr-std-1',
    name: 'Andrea Valentina Morales (Estudiante)',
    email: 'andrea.morales@universidad.edu.co',
    role: 'ESTUDIANTE',
    department: 'Practicante - Hospital San Vicente (Salud Mental)',
    status: 'ACTIVO',
    mfaEnabled: false,
    lastLogin: 'Hace 5 minutos',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    assignedStudentId: 'std-1'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'log-101',
    timestamp: '2026-09-14 18:40:12',
    userEmail: 'pamela.santa88@gmail.com',
    userName: 'Pamela Santa',
    action: 'INICIO_SESION_MFA_EXITOSO',
    category: 'ACCESO',
    details: 'Autenticación con Google Workspace y token TOTP verificado.',
    ipAddress: '190.85.122.45 (Bogotá, CO)',
    severity: 'INFO'
  },
  {
    id: 'log-102',
    timestamp: '2026-09-14 18:32:05',
    userEmail: 'olga.guarin@universidad.edu.co',
    userName: 'Olga Lucila Guarín Becerra',
    action: 'ACTUALIZACION_CALIFICACION',
    category: 'CALIFICACION',
    details: 'Calificación asignada a Andrea Morales en "Problemática o ámbito a intervenir" (EXCELENTE 5.0).',
    ipAddress: '186.155.89.20 (Medellín, CO)',
    severity: 'INFO'
  },
  {
    id: 'log-103',
    timestamp: '2026-09-14 17:50:30',
    userEmail: 'olga.guarin@universidad.edu.co',
    userName: 'Olga Lucila Guarín Becerra',
    action: 'ENVIO_REPORTE_ESTUDIANTE',
    category: 'CORREO',
    details: 'Reporte PDF personalizado enviado con éxito a daniela.restrepo@universidad.edu.co con resumen de rúbrica.',
    ipAddress: '186.155.89.20 (Medellín, CO)',
    severity: 'INFO'
  },
  {
    id: 'log-104',
    timestamp: '2026-09-14 16:15:10',
    userEmail: 'pamela.santa88@gmail.com',
    userName: 'Pamela Santa',
    action: 'SINCRONIZACION_GOOGLE_DRIVE',
    category: 'EXPORTACION',
    details: 'Sincronización bidireccional automática realizada en carpeta "Evaluaciones Prácticas 2026-2". Cifrado AES-256 verificado.',
    ipAddress: '190.85.122.45 (Bogotá, CO)',
    severity: 'INFO'
  },
  {
    id: 'log-105',
    timestamp: '2026-09-14 14:02:44',
    userEmail: 'beatriz.morales@universidad.edu.co',
    userName: 'Beatriz Elena Morales',
    action: 'ALERTA_MFA_DESACTIVADO',
    category: 'SEGURIDAD',
    details: 'Usuario inició sesión sin MFA configurado. Política de recordatorio emitida automáticamente.',
    ipAddress: '190.157.34.12 (Cali, CO)',
    severity: 'WARNING'
  }
];

export const INITIAL_SECURITY_SETTINGS: SecuritySettings = {
  mfaEnforcedForAll: true,
  sessionTimeoutMinutes: 45,
  e2eeEnabled: true,
  e2eeKeyVersion: 'AES-GCM-256-v2.8-SOC2',
  soc2ComplianceStatus: 'CERTIFIED',
  lastSecurityAudit: '2026-09-10 (Certificado SOC2 Type II emitido)',
  ipWhitelistEnabled: false
};

export const INITIAL_NOTIFICATIONS: PushNotification[] = [
  {
    id: 'notif-1',
    title: '8 Evaluaciones pendientes de revisión',
    body: 'Faltan 8 practicantes por calificar antes de la fecha límite del 20 de septiembre.',
    timestamp: 'Hace 25 minutos',
    type: 'REMINDER',
    read: false
  },
  {
    id: 'notif-2',
    title: 'Sincronización con Drive exitosa',
    body: 'Todas las notas y hojas de cálculo fueron respaldadas en la nube en tiempo real.',
    timestamp: 'Hace 1 hora',
    type: 'EVALUATION',
    read: false
  },
  {
    id: 'notif-3',
    title: 'Auditoría de seguridad completada',
    body: 'Cifrado de extremo a extremo activo y 100% de cumplimiento en verificación de accesos.',
    timestamp: 'Hace 3 horas',
    type: 'SECURITY',
    read: true
  }
];

export const INITIAL_PRACTICE_RUBRICS: PracticeRubric[] = [
  {
    id: 'rub-1',
    code: 'RUB-PROY-01',
    name: 'Rúbrica: Proyecto de Práctica I',
    productName: 'Proyecto de Práctica I (Cohorte 2026-2)',
    description: 'Evaluación de propuesta de intervención: contextualización de agencia, diagnóstico sociodemográfico, formulación de problemática, marco conceptual, diseño metodológico y normas APA.',
    semester: '2026-2',
    criteria: INITIAL_CRITERIA,
    scaleLevels: SCALE_LEVELS,
    createdAt: '2026-08-01',
    updatedAt: '2026-09-14',
    isActive: true
  },
  {
    id: 'rub-2',
    code: 'RUB-DIAG-02',
    name: 'Rúbrica: Informe de Diagnóstico Situacional',
    productName: 'Informe de Diagnóstico Situacional y Línea Base',
    description: 'Evaluación del levantamiento de información en la agencia receptora, instrumentos de diagnóstico aplicados, jerarquización de necesidades y formulación de objetivos de intervención.',
    semester: '2026-2',
    criteria: [
      {
        id: 'crit-diag-1',
        component: 'Levantamiento de Información',
        name: 'Muestreo y caracterización de la población beneficiaria',
        shortName: 'Caracterización Poblacional',
        weightPercent: 20,
        descriptors: {
          UNGRADED: 'Sin calificar aún.',
          EXCELLENT: 'Caracteriza con rigor metodológico y pertinencia sociodemográfica a la totalidad de la muestra beneficiaria.',
          OUTSTANDING: 'Caracteriza adecuadamente a la población con mínimas omisiones no sustantivas.',
          GOOD: 'Presenta caracterización general pero requiere profundizar en variables de vulnerabilidad.',
          ACCEPTABLE: 'Información básica con vacíos en la estratificación.',
          INSUFFICIENT: 'Datos demográficos insuficientes para justificar la intervención.',
          DEFICIENT: 'Muestra no representativa ni justificada.',
          VERY_DEFICIENT: 'Sin datos claros de la población objetivo.',
          FAIL: 'No presenta informe poblacional.'
        }
      },
      {
        id: 'crit-diag-2',
        component: 'Instrumentos y Técnicas',
        name: 'Rigor psicométrico y pertinencia de instrumentos diagnósticos',
        shortName: 'Instrumentos Diagnósticos',
        weightPercent: 30,
        descriptors: {
          UNGRADED: 'Sin calificar aún.',
          EXCELLENT: 'Aplica tres o más técnicas validadas con consentimientos informados y análisis exhaustivo de resultados.',
          OUTSTANDING: 'Aplica dos a tres técnicas pertinentes con adecuado reporte de resultados.',
          GOOD: 'Aplica técnicas pertinentes pero el análisis estadístico o cualitativo es elemental.',
          ACCEPTABLE: 'Aplica técnicas sin suficiente fundamentación teórica de su elección.',
          INSUFFICIENT: 'Uso de una sola técnica sin triangulación.',
          DEFICIENT: 'Instrumentos desactualizados o no pertinentes para el campo.',
          VERY_DEFICIENT: 'Errores graves en la administración de instrumentos.',
          FAIL: 'No aplica instrumentos.'
        }
      },
      {
        id: 'crit-diag-3',
        component: 'Jerarquización de Necesidades',
        name: 'Matriz de priorización de problemáticas y viabilidad',
        shortName: 'Priorización de Necesidades',
        weightPercent: 25,
        descriptors: {
          UNGRADED: 'Sin calificar aún.',
          EXCELLENT: 'Jerarquiza problemáticas mediante matriz de impacto/viabilidad consensuada con la agencia.',
          OUTSTANDING: 'Buena jerarquización con criterios claros de viabilidad institucional.',
          GOOD: 'Prioriza necesidades con argumentos lógicos pero sin matriz formal.',
          ACCEPTABLE: 'Identifica necesidades pero la justificación de prioridad es difusa.',
          INSUFFICIENT: 'Priorización arbitraria sin consulta con la agencia.',
          DEFICIENT: 'Confusión entre síntomas secundarios y problemáticas centrales.',
          VERY_DEFICIENT: 'No define prioridades.',
          FAIL: 'Sin jerarquización.'
        }
      },
      {
        id: 'crit-diag-4',
        component: 'Plan de Trabajo',
        name: 'Formulación de objetivos y cronograma preliminar',
        shortName: 'Objetivos y Cronograma',
        weightPercent: 25,
        descriptors: {
          UNGRADED: 'Sin calificar aún.',
          EXCELLENT: 'Objetivos SMART perfectamente articulados con las metas de la agencia y cronograma viable.',
          OUTSTANDING: 'Objetivos claros y medibles con cronograma estructurado.',
          GOOD: 'Objetivos coherentes pero algunos indicadores carecen de meta cuantitativa.',
          ACCEPTABLE: 'Objetivos redactados en términos de actividades y no de logros.',
          INSUFFICIENT: 'Desconexión entre objetivos y el diagnóstico previo.',
          DEFICIENT: 'Objetivos inalcanzables en el tiempo de la práctica.',
          VERY_DEFICIENT: 'Objetivos vagos e imprecisos.',
          FAIL: 'Sin objetivos.'
        }
      }
    ],
    scaleLevels: SCALE_LEVELS,
    createdAt: '2026-08-15',
    updatedAt: '2026-09-10',
    isActive: true
  },
  {
    id: 'rub-3',
    code: 'RUB-CASO-03',
    name: 'Rúbrica: Estudio de Caso Clínico / Organizacional',
    productName: 'Estudio de Caso Clínico / Organizacional',
    description: 'Evaluación de la conceptualización de caso individual o grupal, formulación de hipótesis explicativas, plan de intervención y consideraciones bioéticas.',
    semester: '2026-2',
    criteria: [
      {
        id: 'crit-caso-1',
        component: 'Conceptualización',
        name: 'Análisis funcional y conceptualización teórica del caso',
        shortName: 'Conceptualización Teórica',
        weightPercent: 30,
        descriptors: {
          UNGRADED: 'Sin calificar aún.',
          EXCELLENT: 'Articulación impecable del modelo teórico con la historia clínica/organizacional y variables de mantenimiento.',
          OUTSTANDING: 'Clara conceptualización teórica con sólida comprensión de los mecanismos subyacentes.',
          GOOD: 'Conceptualización adecuada con leves desconexiones entre teoría y datos.',
          ACCEPTABLE: 'Descripción narrativa más que explicativa de las hipótesis.',
          INSUFFICIENT: 'Falta de marco conceptual claro para comprender el caso.',
          DEFICIENT: 'Hipótesis incoherentes con la evidencia recolectada.',
          VERY_DEFICIENT: 'Sin análisis explicativo del caso.',
          FAIL: 'No presenta conceptualización.'
        }
      },
      {
        id: 'crit-caso-2',
        component: 'Intervención',
        name: 'Diseño e implementación de técnicas basadas en la evidencia',
        shortName: 'Técnicas Basadas en Evidencia',
        weightPercent: 35,
        descriptors: {
          UNGRADED: 'Sin calificar aún.',
          EXCELLENT: 'Selección rigurosa de técnicas validadas con protocolos claros de adherencia y evaluación continua.',
          OUTSTANDING: 'Técnicas pertinentes implementadas con adecuado seguimiento y ajustes.',
          GOOD: 'Técnicas apropiadas pero con monitoreo irregular de indicadores de progreso.',
          ACCEPTABLE: 'Implementación básica de técnicas sin adaptaciones al contexto particular.',
          INSUFFICIENT: 'Técnicas con escasa evidencia empírica para la problemática.',
          DEFICIENT: 'Manejo inadecuado de los procedimientos de intervención.',
          VERY_DEFICIENT: 'Riesgo de iatrogenia o falta de idoneidad.',
          FAIL: 'Sin intervención sustentada.'
        }
      },
      {
        id: 'crit-caso-3',
        component: 'Bioética y Deontología',
        name: 'Adherencia al Código Deontológico y Ley 1090 de 2006',
        shortName: 'Ética y Deontología',
        weightPercent: 20,
        descriptors: {
          UNGRADED: 'Sin calificar aún.',
          EXCELLENT: 'Manejo impecable del secreto profesional, consentimiento informado y custodia documental.',
          OUTSTANDING: 'Cumplimiento cabal de normas bioéticas y custodia de información confidencial.',
          GOOD: 'Cumple normas éticas con detalles menores en el archivo de consentimientos.',
          ACCEPTABLE: 'Comprensión básica de los dilemas éticos involucrados.',
          INSUFFICIENT: 'Omisiones en el protocolo de consentimiento informado.',
          DEFICIENT: 'Vulneración potencial de la privacidad o confidencialidad.',
          VERY_DEFICIENT: 'Faltas éticas manifiestas.',
          FAIL: 'Infracción grave al código deontológico.'
        }
      },
      {
        id: 'crit-caso-4',
        component: 'Resultados y Cierre',
        name: 'Evaluación de eficacia y plan de prevención de recaídas / seguimiento',
        shortName: 'Resultados y Seguimiento',
        weightPercent: 15,
        descriptors: {
          UNGRADED: 'Sin calificar aún.',
          EXCELLENT: 'Medición post-intervención con tamaño del efecto y plan de mantenimiento exhaustivo.',
          OUTSTANDING: 'Comparación clara pre/post con recomendaciones de seguimiento.',
          GOOD: 'Reporte descriptivo de mejoras logradas con plan básico de cierre.',
          ACCEPTABLE: 'Reporta logros sin evidencia psicométrica de cambio.',
          INSUFFICIENT: 'Cierre abrupto sin pautas de seguimiento.',
          DEFICIENT: 'Sin evaluación de resultados finales.',
          VERY_DEFICIENT: 'No reporta desenlace.',
          FAIL: 'Sin reporte de resultados.'
        }
      }
    ],
    scaleLevels: SCALE_LEVELS,
    createdAt: '2026-08-20',
    updatedAt: '2026-09-12',
    isActive: true
  },
  {
    id: 'rub-4',
    code: 'RUB-FINAL-04',
    name: 'Rúbrica: Informe Final de Prácticas y Sustentación',
    productName: 'Informe Final de Prácticas y Sustentación Oral',
    description: 'Evaluación del informe final de prácticas, balance de competencias profesionales, cumplimiento de metas institucionales y defensa oral ante jurado evaluador.',
    semester: '2026-2',
    criteria: [
      {
        id: 'crit-final-1',
        component: 'Logro de Competencias',
        name: 'Cumplimiento de metas de intervención y valor agregado a la agencia',
        shortName: 'Metas y Valor Agregado',
        weightPercent: 25,
        descriptors: {
          UNGRADED: 'Sin calificar aún.',
          EXCELLENT: 'Supera las metas concertadas con productos sostenibles y reconocimiento explícito de la agencia.',
          OUTSTANDING: 'Alcanza el 100% de las metas programadas con alta satisfacción de la agencia.',
          GOOD: 'Alcanza entre el 80% y 99% de las metas con justificación válida de pendientes.',
          ACCEPTABLE: 'Alcanza entre el 70% y 79% de las metas institucionales.',
          INSUFFICIENT: 'Logro inferior al 70% de las actividades comprometidas.',
          DEFICIENT: 'Incumplimiento reiterado de cronograma sin justificación.',
          VERY_DEFICIENT: 'Abandono de actividades sustantivas.',
          FAIL: 'No alcanza las metas mínimas.'
        }
      },
      {
        id: 'crit-final-2',
        component: 'Informe Escrito',
        name: 'Calidad del informe escrito, sistematización y lecciones aprendidas',
        shortName: 'Calidad Informe Escrito',
        weightPercent: 25,
        descriptors: {
          UNGRADED: 'Sin calificar aún.',
          EXCELLENT: 'Sistematización ejemplar con discusión crítica, recomendaciones transferibles y normas APA 7 impecables.',
          OUTSTANDING: 'Documento estructurado con análisis reflexivo y excelente redacción técnica.',
          GOOD: 'Informe completo con buena redacción pero análisis superficial de lecciones aprendidas.',
          ACCEPTABLE: 'Cumple la estructura básica pero presenta errores formales y de estilo.',
          INSUFFICIENT: 'Informe incompleto o con redacción no acorde al nivel profesional.',
          DEFICIENT: 'Falta de coherencia interna entre secciones del informe.',
          VERY_DEFICIENT: 'Plagio parcial o uso no citado de fuentes.',
          FAIL: 'No entrega informe final.'
        }
      },
      {
        id: 'crit-final-3',
        component: 'Sustentación Oral',
        name: 'Dominio conceptual, argumentación y respuesta a preguntas del comité',
        shortName: 'Dominio Conceptual y Oralidad',
        weightPercent: 30,
        descriptors: {
          UNGRADED: 'Sin calificar aún.',
          EXCELLENT: 'Defensa magistral, elocuente, manejo del tiempo preciso y respuestas profundas con soporte empírico.',
          OUTSTANDING: 'Exposición clara y fluida con respuestas pertinentes y seguridad profesional.',
          GOOD: 'Buena presentación pero con titubeos ante preguntas complejas del jurado.',
          ACCEPTABLE: 'Exposición memorística o excesiva lectura de diapositivas.',
          INSUFFICIENT: 'Dificultad evidente para argumentar las decisiones tomadas en la práctica.',
          DEFICIENT: 'Inseguridad conceptual y respuestas erradas.',
          VERY_DEFICIENT: 'Falta de preparación manifiesta.',
          FAIL: 'No se presenta a la sustentación.'
        }
      },
      {
        id: 'crit-final-4',
        component: 'Recursos Audiovisuales',
        name: 'Calidad de recursos de apoyo y síntesis gráfica',
        shortName: 'Recursos Audiovisuales',
        weightPercent: 20,
        descriptors: {
          UNGRADED: 'Sin calificar aún.',
          EXCELLENT: 'Diseño visual interactivo, infografías de impacto y recursos profesionales.',
          OUTSTANDING: 'Presentación limpia, legible y con buen apoyo gráfico.',
          GOOD: 'Presentación correcta pero con sobrecarga de texto en algunas láminas.',
          ACCEPTABLE: 'Diseño plano sin síntesis gráfica.',
          INSUFFICIENT: 'Presentación desordenada o ilegible.',
          DEFICIENT: 'Errores ortográficos reiterados en diapositivas.',
          VERY_DEFICIENT: 'Sin apoyo visual adecuado.',
          FAIL: 'Sin presentación visual.'
        }
      }
    ],
    scaleLevels: SCALE_LEVELS,
    createdAt: '2026-09-01',
    updatedAt: '2026-09-14',
    isActive: true
  }
];

export const INITIAL_TRANSVERSAL_CRITERIA: RubricCriterion[] = [
  {
    id: 'crit-trans-etica',
    name: 'Ética, Deontología y Compromiso Profesional',
    shortName: 'Ética y Deontología',
    component: 'Dimensión Deontológica y Bioética',
    weightPercent: 25,
    descriptors: {
      UNGRADED: 'Sin calificar o evaluación pendiente de registro.',
      EXCELLENT: 'Demuestra una adhesión ejemplar y rigurosa al Código Deontológico y Bioético (Ley 1090 de 2006). Custodia estrictamente la confidencialidad, aplica con precisión los consentimientos informados y evidencia un compromiso irrestricto con la dignidad humana y los principios deontológicos de la profesión.',
      OUTSTANDING: 'Cumple cabalmente con los principios bioéticos y deontológicos en todas sus actuaciones. Maneja adecuadamente el secreto profesional y los consentimientos informados con supervisión mínima.',
      GOOD: 'Respeta las normas éticas fundamentales de la práctica psicológica. Mantiene la confidencialidad requerida y atiende diligentemente las orientaciones deontológicas de los asesores.',
      ACCEPTABLE: 'Cumple los requisitos éticos mínimos sin profundizar. Ocasionalmente requiere retroalimentación en el diligenciamiento formal de consentimientos o archivo confidencial.',
      INSUFFICIENT: 'Muestra descuidos menores en el manejo ético o procedimental de la información de usuarios, requiriendo llamados de atención preventiva del asesor.',
      DEFICIENT: 'Incurre en fallas recurrentes frente a protocolos de confidencialidad o manejo ético en la agencia de práctica.',
      VERY_DEFICIENT: 'Transgrede directrices éticas institucionales o evidencia desconocimiento grave de la Ley 1090 de 2006.',
      FAIL: 'Violación manifiesta y comprobada de la confidencialidad, falsificación o falta deontológica gravísima.'
    }
  },
  {
    id: 'crit-trans-equipo',
    name: 'Relaciones Interpersonales, Empatía y Trabajo en Equipo Multidisciplinar',
    shortName: 'Relaciones y Equipo',
    component: 'Dimensión Socio-Afectiva y Convivencia',
    weightPercent: 20,
    descriptors: {
      UNGRADED: 'Sin calificar o evaluación pendiente de registro.',
      EXCELLENT: 'Construye vínculos profesionales altamente colaborativos, empáticos y constructivos. Se integra de manera proactiva al equipo multidisciplinar de la agencia y resuelve divergencias con notable inteligencia emocional.',
      OUTSTANDING: 'Excelente disposición para el trabajo cooperativo. Mantiene una comunicación cordial, respetuosa y proactiva con pares, superiores y población beneficiaria.',
      GOOD: 'Buena integración al equipo de trabajo de la agencia. Coopera en tareas colectivas y mantiene un clima laboral armónico y participativo.',
      ACCEPTABLE: 'Mantiene un trato respetuoso pero pasivo en el equipo. Cumple sus tareas individuales sin involucrarse activamente en dinámicas interdisciplinarias.',
      INSUFFICIENT: 'Dificultades ocasionales para coordinar con otros profesionales o escasa empatía en la atención a usuarios de la agencia.',
      DEFICIENT: 'Tendencia al aislamiento laboral o fricciones interpersonales no resueltas en el entorno de la práctica.',
      VERY_DEFICIENT: 'Actitud conflictiva reiterada o resistencia abierta al trabajo colaborativo en la agencia.',
      FAIL: 'Comportamiento hostil, agresión o irrespeto comprobado a compañeros, asesores o usuarios.'
    }
  },
  {
    id: 'crit-trans-autonomia',
    name: 'Autonomía, Proactividad y Capacidad de Gestión Resolutiva',
    shortName: 'Autonomía y Gestión',
    component: 'Dimensión de Liderazgo y Resolución',
    weightPercent: 20,
    descriptors: {
      UNGRADED: 'Sin calificar o evaluación pendiente de registro.',
      EXCELLENT: 'Sobresaliente capacidad de iniciativa, auto-dirección y resolución estratégica ante imprevistos. Propone alternativas innovadoras y gestiona sus tiempos con estricta eficiencia y alto sentido de responsabilidad.',
      OUTSTANDING: 'Alta capacidad resolutiva y proactividad. Requiere orientación general y avanza con firmeza y criterio propio en la ejecución de sus actividades de práctica.',
      GOOD: 'Buen nivel de autonomía en tareas habituales. Consulta oportunamente en situaciones atípicas y cumple cabalmente las metas acordadas.',
      ACCEPTABLE: 'Ejecuta lo programado pero demuestra escasa iniciativa propia; requiere supervisión continua para dinamizar sus actividades.',
      INSUFFICIENT: 'Baja iniciativa; suele esperar instrucciones minuciosas para avanzar y muestra dudas frecuentes en acciones básicas de la intervención.',
      DEFICIENT: 'Inseguridad marcada en la toma de decisiones que obstaculiza el avance oportuno de los procesos asignados.',
      VERY_DEFICIENT: 'Dependencia absoluta de la supervisión, nula gestión personal de imprevistos o estancamiento de labores.',
      FAIL: 'Abandono de responsabilidades o negligencia manifiesta en la gestión de sus compromisos en la agencia.'
    }
  },
  {
    id: 'crit-trans-comunicacion',
    name: 'Comunicación Asertiva y Rigor Técnico-Científico en Psicología',
    shortName: 'Comunicación y Rigor',
    component: 'Dimensión Técnico-Científica',
    weightPercent: 20,
    descriptors: {
      UNGRADED: 'Sin calificar o evaluación pendiente de registro.',
      EXCELLENT: 'Manejo impecable del lenguaje técnico de la disciplina psicológica, tanto oral como escrito. Redacción fluida, concisa y rigurosa; argumenta posturas profesionales con alta asertividad y claridad pedagógica.',
      OUTSTANDING: 'Expresión técnica clara y precisa. Redacción estructurada con adecuada sustentación conceptual y solidez argumentativa en informes y presentaciones.',
      GOOD: 'Buena capacidad de expresión verbal y escrita con uso pertinente de conceptos psicológicos. Comunicados claros y oportunos.',
      ACCEPTABLE: 'Comunicación aceptable aunque con ocasional imprecisión terminológica o redacción que requiere correcciones de estilo y coherencia.',
      INSUFFICIENT: 'Dificultades en la articulación del discurso técnico; informes con errores sintácticos o argumentos ambiguos.',
      DEFICIENT: 'Escaso dominio del vocabulario propio de la psicología y deficiente expresión escrita en reportes oficiales.',
      VERY_DEFICIENT: 'Incapacidad notoria para comunicar hallazgos profesionales o redacción incomprensible y desorganizada.',
      FAIL: 'Informes incoherentes, lenguaje inapropiado o plagio en la producción documental de práctica.'
    }
  },
  {
    id: 'crit-trans-puntualidad',
    name: 'Puntualidad, Asistencia y Cumplimiento Normativo Institucional',
    shortName: 'Puntualidad y Normativa',
    component: 'Dimensión de Adherencia Institucional',
    weightPercent: 15,
    descriptors: {
      UNGRADED: 'Sin calificar o evaluación pendiente de registro.',
      EXCELLENT: 'Puntualidad intachable (100% de asistencia concertada), entrega anticipada de evidencias y estricta adherencia a los reglamentos de la universidad y de la agencia de práctica.',
      OUTSTANDING: 'Excelente asistencia y puntualidad. Cumplimiento oportuno de todas las asesorías programadas y compromisos adquiridos en la agencia.',
      GOOD: 'Buena puntualidad y cumplimiento del horario pactado. Justifica oportunamente eventuales contratiempos con previo aviso.',
      ACCEPTABLE: 'Cumplimiento básico del horario con retrasos menores ocasionales. Entrega de informes y evidencias sobre la fecha límite.',
      INSUFFICIENT: 'Inasistencias no justificadas oportunamente o retrasos reiterados en la entrega de reportes semanales y avances.',
      DEFICIENT: 'Incumplimiento frecuente de las horas mínimas de práctica o citas de asesoría con el docente evaluador.',
      VERY_DEFICIENT: 'Ausencias reiteradas sin soporte que comprometen seriamente la continuidad de los servicios en la agencia.',
      FAIL: 'Pérdida por inasistencia no justificada según el reglamento institucional de prácticas formativas.'
    }
  }
];

export const INITIAL_FINAL_RUBRIC_CONFIG: FinalSemesterRubricConfig = {
  id: 'final-rubric-2026-2',
  code: 'RUB-FINAL-SEM-2026-2',
  title: 'Rúbrica Final y Acta de Consolidación de Prácticas Profesionales',
  semester: '2026-2',
  description: 'Instrumento evaluativo institucional que integra ponderadamente las calificaciones de los cuatro productos académicos y evalúa directamente las competencias transversales del estudiante.',
  productWeights: [
    {
      rubricId: 'rub-1',
      productName: 'Proyecto de Práctica I (Formulación y Metodología)',
      weightPercent: 20,
      isMandatory: true
    },
    {
      rubricId: 'rub-2',
      productName: 'Informe de Diagnóstico Situacional y Línea Base',
      weightPercent: 20,
      isMandatory: true
    },
    {
      rubricId: 'rub-3',
      productName: 'Estudio de Caso Clínico / Organizacional',
      weightPercent: 20,
      isMandatory: true
    },
    {
      rubricId: 'rub-4',
      productName: 'Informe Final de Prácticas y Sustentación Oral',
      weightPercent: 20,
      isMandatory: true
    }
  ],
  transversalWeightTotal: 20,
  transversalCriteria: INITIAL_TRANSVERSAL_CRITERIA,
  createdAt: '2026-09-01',
  updatedAt: '2026-09-15',
  isActive: true
};

export const INITIAL_STUDENT_EMAILS: StudentEmailMessage[] = [
  {
    id: 'email-std-1-rub1',
    studentId: 'std-1',
    rubricId: 'rub-1',
    rubricName: 'Proyecto de Práctica I (Cohorte 2026-2)',
    subject: 'Notificación Oficial de Calificación: Rúbrica Proyecto de Práctica I - Nota: 4.8 / 5.0 (Excelente)',
    senderName: 'Olga Lucila Guarín Becerra',
    senderEmail: 'olga.guarin@universidad.edu.co',
    date: '2026-09-12 15:00',
    score: 4.8,
    performanceLevel: 'EXCELENTE 5.0 - 4.6',
    isApproved: true,
    criteriaSummary: [
      {
        criterionName: 'Identificación de la agencia y área/unidad',
        weightPercent: 5,
        levelLabel: 'Excelente (5.0)',
        score: 5.0,
        descriptor: 'Identifica de forma exhaustiva la misión, visión, marco legal, organigrama y área/unidad de rotación de la agencia de práctica con máxima pertinencia.'
      },
      {
        criterionName: 'Descripción de población de referencia – Análisis sociodemográfico',
        weightPercent: 5,
        levelLabel: 'Excelente (5.0)',
        score: 5.0,
        descriptor: 'Presenta información detallada con relación a la población de referencia/objetivo y al análisis sociodemográfico respetando la política de tratamiento de datos personales.'
      },
      {
        criterionName: 'Problemática o ámbito a intervenir / Evaluación y Diagnóstico',
        weightPercent: 15,
        levelLabel: 'Excelente (5.0)',
        score: 5.0,
        descriptor: 'Da cuenta de la utilización de tres (3) técnicas diagnósticas con análisis riguroso de hallazgos y justificación de problemática priorizada.'
      },
      {
        criterionName: 'Objetivos de Intervención (General y Específicos)',
        weightPercent: 10,
        levelLabel: 'Sobresaliente (4.3)',
        score: 4.3,
        descriptor: 'Presenta un objetivo general y tres específicos, coherentes con la problemática y las líneas institucionales de la agencia receptora.'
      },
      {
        criterionName: 'Marco Teórico y Fundamentación Conceptual',
        weightPercent: 20,
        levelLabel: 'Excelente (5.0)',
        score: 5.0,
        descriptor: 'Construye un marco teórico articulado a modelos contemporáneos de la psicología de la salud, citando al menos 15 fuentes indexadas primarias.'
      },
      {
        criterionName: 'Estrategias Metodológicas y Plan de Trabajo',
        weightPercent: 20,
        levelLabel: 'Excelente (5.0)',
        score: 5.0,
        descriptor: 'Estructura un plan de trabajo con fases predecibles, cronograma de Gantt, indicadores de logro SMART y contingencias éticas.'
      },
      {
        criterionName: 'Matriz Lógica y Sistema de Evaluación de Impacto',
        weightPercent: 10,
        levelLabel: 'Sobresaliente (4.3)',
        score: 4.3,
        descriptor: 'Estructura una matriz lógica con medios de verificación verificables y fuentes de datos auditables en el Hospital San Vicente.'
      },
      {
        criterionName: 'Redacción Técnica, Coherencia y Estilo Académico',
        weightPercent: 10,
        levelLabel: 'Excelente (5.0)',
        score: 5.0,
        descriptor: 'Redacción académica fluida, léxico técnico disciplinar adecuado, sin errores ortográficos o de sintaxis.'
      },
      {
        criterionName: 'Normas APA Séptima Edición y Manejo Bibliográfico',
        weightPercent: 5,
        levelLabel: 'Sobresaliente (4.3)',
        score: 4.3,
        descriptor: 'Citas y referencias bibliográficas ajustadas fielmente a las normas APA 7ma edición con mínimos detalles menores.'
      }
    ],
    comments: 'Excelente fundamentación empírica y ética en el Hospital San Vicente. Destaco la calidad del diagnóstico participativo y la matriz lógica de seguimiento. Sigue con este mismo nivel de compromiso en las siguientes fases.',
    hasAttachment: true,
    attachmentName: 'Boletin_Evaluacion_PSI-2026-001_Proyecto_Practica_I.pdf',
    read: false
  },
  {
    id: 'email-std-1-rub2',
    studentId: 'std-1',
    rubricId: 'rub-2',
    rubricName: 'Informe de Diagnóstico Situacional y Línea Base',
    subject: 'Notificación Oficial de Calificación: Rúbrica Diagnóstico Situacional - Nota: 4.7 / 5.0 (Excelente)',
    senderName: 'Olga Lucila Guarín Becerra',
    senderEmail: 'olga.guarin@universidad.edu.co',
    date: '2026-09-08 11:20',
    score: 4.7,
    performanceLevel: 'EXCELENTE 5.0 - 4.6',
    isApproved: true,
    criteriaSummary: [
      {
        criterionName: 'Muestreo y caracterización de la población beneficiaria',
        weightPercent: 20,
        levelLabel: 'Excelente (5.0)',
        score: 5.0,
        descriptor: 'Caracteriza con rigor metodológico y pertinencia sociodemográfica a la totalidad de la muestra en consulta externa.'
      },
      {
        criterionName: 'Rigor psicométrico y pertinencia de instrumentos diagnósticos',
        weightPercent: 30,
        levelLabel: 'Excelente (5.0)',
        score: 5.0,
        descriptor: 'Aplica tres técnicas validadas con consentimientos informados y análisis exhaustivo.'
      },
      {
        criterionName: 'Matriz de priorización de problemáticas y viabilidad',
        weightPercent: 25,
        levelLabel: 'Sobresaliente (4.3)',
        score: 4.3,
        descriptor: 'Buena jerarquización con criterios claros de viabilidad institucional y apoyo del equipo interdisciplinario.'
      },
      {
        criterionName: 'Formulación de objetivos y cronograma preliminar',
        weightPercent: 25,
        levelLabel: 'Excelente (5.0)',
        score: 5.0,
        descriptor: 'Objetivos SMART perfectamente articulados con las metas de la agencia y cronograma viable.'
      }
    ],
    comments: 'Diagnóstico situacional muy bien fundamentado y validado con la jefatura médica del hospital. Aprobado con felicitación.',
    hasAttachment: true,
    attachmentName: 'Boletin_Evaluacion_PSI-2026-001_Diagnostico_Situacional.pdf',
    read: true
  }
];

export const INITIAL_PRACTICE_PROJECTS: Record<string, PracticeProjectEvaluation> = {
  'std-1': {
    id: 'proj-std-1',
    studentId: 'std-1',
    semester: '2026-2',
    projectTitle: 'Fortalecimiento de la Regulación Emocional y Adherencia al Tratamiento en Pacientes con Trastornos Afectivos',
    generalObjective: 'Diseñar, implementar y evaluar un programa de intervención psicoeducativa para la regulación emocional y prevención de recaídas en pacientes hospitalizados y de consulta externa del Hospital San Vicente Fundación.',
    sociodemographic: {
      totalIntervenedPersons: 145,
      genderDistribution: {
        men: 52,
        women: 86,
        nonBinary: 5,
        transgender: 2,
        other: 0
      },
      ageGroups: {
        earlyChildhood_0_5: 0,
        childhood_6_11: 4,
        adolescence_12_17: 28,
        youth_18_28: 54,
        adulthood_29_59: 47,
        elderly_60_plus: 12
      },
      educationLevels: {
        none: 2,
        primary: 18,
        secondary: 56,
        technical: 34,
        university: 29,
        postgraduate: 6
      },
      socioeconomicStrata: {
        stratum1: 38,
        stratum2: 62,
        stratum3: 31,
        stratum4: 11,
        stratum5: 3,
        stratum6: 0
      },
      ethnicGroups: {
        afrocolombian: 22,
        indigenous: 6,
        raizal: 1,
        palenquero: 0,
        rrom: 0,
        none_mestizo: 116
      },
      populationGroups: {
        pregnant: 4,
        lgbtiq: 18,
        armedConflictVictims: 15,
        peasant: 9,
        singleMotherHeads: 32,
        migrants: 11
      },
      diversityDisability: {
        physical: 8,
        auditory: 3,
        visual: 5,
        deafBlind: 0,
        cognitive: 7,
        multiple: 2,
        none: 120
      },
      otherRelevantInfo: 'Población remitida desde interconsulta médica y el servicio de urgencias psiquiátricas del hospital.'
    },
    activities: [
      {
        id: 'act-1-1',
        objectiveNumber: 1,
        specificObjective: 'Identificar los factores de riesgo afectivo y estilos de afrontamiento prevalentes en la población usuaria.',
        activityNumber: '1.1',
        activityName: 'Aplicación de baterías de tamizaje emocional (BDI-II y STAI) y entrevistas semiestructuradas de ingreso.',
        proposedActivitiesCount: 150,
        executedActivitiesCount: 145,
        executionPercent: 96.7,
        objectiveTotalProposed: 150,
        objectiveTotalExecuted: 145,
        objectiveExecutionPercent: 96.7,
        qualitativeAnalysis: 'Se logró una excelente cobertura de tamizaje con adherencia voluntaria superior al 95%. Se detectó comorbilidad con somatización.',
        evidences: 'https://drive.google.com/drive/folders/amigo-eval-psicometria-001',
        progressStatus: 'COMPLETADA'
      },
      {
        id: 'act-2-1',
        objectiveNumber: 2,
        specificObjective: 'Desarrollar talleres grupales psicoeducativos en estrategias de afrontamiento y mindfulness.',
        activityNumber: '2.1',
        activityName: 'Módulos de psicoeducación sobre regulación psicofisiológica del estrés y técnicas de respiración diafragmática.',
        proposedActivitiesCount: 10,
        executedActivitiesCount: 8,
        executionPercent: 80.0,
        objectiveTotalProposed: 18,
        objectiveTotalExecuted: 14,
        objectiveExecutionPercent: 77.8,
        qualitativeAnalysis: 'Alta participación y reporte positivo de alivio de síntomas ansiosos por parte de los asistentes.',
        evidences: 'https://drive.google.com/drive/folders/amigo-talleres-emocion-002',
        progressStatus: 'EN_EJECUCION'
      },
      {
        id: 'act-2-2',
        objectiveNumber: 2,
        specificObjective: 'Desarrollar talleres grupales psicoeducativos en estrategias de afrontamiento y mindfulness.',
        activityNumber: '2.2',
        activityName: 'Talleres de resolución asertiva de conflictos intrafamiliares y redes de apoyo vincular.',
        proposedActivitiesCount: 8,
        executedActivitiesCount: 6,
        executionPercent: 75.0,
        objectiveTotalProposed: 18,
        objectiveTotalExecuted: 14,
        objectiveExecutionPercent: 77.8,
        qualitativeAnalysis: 'Se integraron cuidadores primarios; excelente receptividad en 6 de las 8 sesiones proyectadas.',
        evidences: 'https://drive.google.com/drive/folders/amigo-talleres-familia-003',
        progressStatus: 'EN_EJECUCION'
      },
      {
        id: 'act-3-1',
        objectiveNumber: 3,
        specificObjective: 'Evaluar el impacto de la intervención en la disminución de la sintomatología depresiva y ansiosa.',
        activityNumber: '3.1',
        activityName: 'Post-test psicométrico comparativo y entrevistas de cierre de proceso con entrega de informe a la agencia.',
        proposedActivitiesCount: 145,
        executedActivitiesCount: 95,
        executionPercent: 65.5,
        objectiveTotalProposed: 145,
        objectiveTotalExecuted: 95,
        objectiveExecutionPercent: 65.5,
        qualitativeAnalysis: 'Fase en desarrollo activo coincidiendo con las altas médicas del período.',
        evidences: 'https://drive.google.com/drive/folders/amigo-postest-cierre-004',
        progressStatus: 'EN_EJECUCION'
      }
    ],
    studentSubmissionStatus: 'ENVIADO_A_REVISION',
    lastUpdatedByStudent: '2026-09-20 16:30',
    teacherMonitoring: {
      monitoringDate: '2026-09-21',
      teacherId: 'tch-1',
      teacherName: 'Olga Lucila Guarín Becerra',
      status: 'APROBADO_CON_OBSERVACIONES',
      generalObservations: 'El proyecto demuestra un rigor metodológico intachable y una articulación precisa con las necesidades del Hospital San Vicente. La caracterización sociodemográfica está muy completa.',
      pedagogicalRecommendations: 'Acelerar la aplicación de los post-test finales en consulta externa antes del cierre del calendario académico.'
    }
  },
  'std-2': {
    id: 'proj-std-2',
    studentId: 'std-2',
    semester: '2026-2',
    projectTitle: 'Estrategias de Convivencia Escolar y Prevención del Acoso entre Pares (Bullying)',
    generalObjective: 'Implementar un plan de acción tutorial y comunitario para el fortalecimiento de habilidades socioemocionales en los grados 7° a 9° del Colegio Distrital Simón Bolívar.',
    sociodemographic: {
      totalIntervenedPersons: 310,
      genderDistribution: {
        men: 145,
        women: 158,
        nonBinary: 7,
        transgender: 0,
        other: 0
      },
      ageGroups: {
        earlyChildhood_0_5: 0,
        childhood_6_11: 45,
        adolescence_12_17: 265,
        youth_18_28: 0,
        adulthood_29_59: 0,
        elderly_60_plus: 0
      },
      educationLevels: {
        none: 0,
        primary: 0,
        secondary: 310,
        technical: 0,
        university: 0,
        postgraduate: 0
      },
      socioeconomicStrata: {
        stratum1: 85,
        stratum2: 170,
        stratum3: 50,
        stratum4: 5,
        stratum5: 0,
        stratum6: 0
      },
      ethnicGroups: {
        afrocolombian: 48,
        indigenous: 12,
        raizal: 0,
        palenquero: 2,
        rrom: 0,
        none_mestizo: 248
      },
      populationGroups: {
        pregnant: 2,
        lgbtiq: 14,
        armedConflictVictims: 38,
        peasant: 15,
        singleMotherHeads: 110,
        migrants: 42
      },
      diversityDisability: {
        physical: 4,
        auditory: 2,
        visual: 6,
        deafBlind: 0,
        cognitive: 9,
        multiple: 1,
        none: 288
      },
      otherRelevantInfo: 'Población estudiantil con presencia de familias en condición de desplazamiento y migración.'
    },
    activities: [
      {
        id: 'act-std2-1',
        objectiveNumber: 1,
        specificObjective: 'Caracterizar el clima de convivencia escolar y los focos de conflictividad en aulas.',
        activityNumber: '1.1',
        activityName: 'Diagnóstico sociométrico y encuestas de percepción de clima escolar a estudiantes y docentes.',
        proposedActivitiesCount: 310,
        executedActivitiesCount: 295,
        executionPercent: 95.2,
        objectiveTotalProposed: 310,
        objectiveTotalExecuted: 295,
        objectiveExecutionPercent: 95.2,
        qualitativeAnalysis: 'Se identificó que el 68% de las situaciones conflictivas se originan en redes sociales y recreos.',
        evidences: 'https://drive.google.com/drive/folders/amigo-diagnostico-colegio',
        progressStatus: 'COMPLETADA'
      },
      {
        id: 'act-std2-2',
        objectiveNumber: 2,
        specificObjective: 'Ejecutar talleres de asertividad, mediación escolar y empatía entre pares.',
        activityNumber: '2.1',
        activityName: 'Jornadas lúdico-pedagógicas de resolución pacífica de diferencias y formación de líderes mediadores.',
        proposedActivitiesCount: 12,
        executedActivitiesCount: 10,
        executionPercent: 83.3,
        objectiveTotalProposed: 12,
        objectiveTotalExecuted: 10,
        objectiveExecutionPercent: 83.3,
        qualitativeAnalysis: 'Se conformó la primera mesa de mediadores estudiantiles con 24 voceros capacitados.',
        evidences: 'https://drive.google.com/drive/folders/amigo-talleres-convivencia',
        progressStatus: 'EN_EJECUCION'
      }
    ],
    studentSubmissionStatus: 'APROBADO',
    lastUpdatedByStudent: '2026-09-18 10:15',
    teacherMonitoring: {
      monitoringDate: '2026-09-19',
      teacherId: 'tch-1',
      teacherName: 'Olga Lucila Guarín Becerra',
      status: 'APROBADO_SATISFACTORIAMENTE',
      generalObservations: 'Excelente avance pedagógico y liderazgo en el plantel educativo.',
      pedagogicalRecommendations: 'Fortalecer el registro fotográfico y las actas de conformación del comité de mediación.'
    }
  },
  'std-3': {
    id: 'proj-std-3',
    studentId: 'std-3',
    semester: '2026-2',
    projectTitle: 'Construcción de Redes Comunitarias y Resiliencia en Madres Gestantes y Lactantes',
    generalObjective: 'Fortalecer las redes de apoyo psicosocial y las pautas de crianza positiva en mujeres de la Comuna 13.',
    sociodemographic: {
      totalIntervenedPersons: 85,
      genderDistribution: {
        men: 0,
        women: 85,
        nonBinary: 0,
        transgender: 0,
        other: 0
      },
      ageGroups: {
        earlyChildhood_0_5: 0,
        childhood_6_11: 0,
        adolescence_12_17: 18,
        youth_18_28: 48,
        adulthood_29_59: 19,
        elderly_60_plus: 0
      },
      educationLevels: {
        none: 5,
        primary: 32,
        secondary: 40,
        technical: 8,
        university: 0,
        postgraduate: 0
      },
      socioeconomicStrata: {
        stratum1: 65,
        stratum2: 20,
        stratum3: 0,
        stratum4: 0,
        stratum5: 0,
        stratum6: 0
      },
      ethnicGroups: {
        afrocolombian: 35,
        indigenous: 4,
        raizal: 0,
        palenquero: 0,
        rrom: 0,
        none_mestizo: 46
      },
      populationGroups: {
        pregnant: 42,
        lgbtiq: 2,
        armedConflictVictims: 28,
        peasant: 6,
        singleMotherHeads: 58,
        migrants: 16
      },
      diversityDisability: {
        physical: 2,
        auditory: 1,
        visual: 1,
        deafBlind: 0,
        cognitive: 3,
        multiple: 0,
        none: 78
      },
      otherRelevantInfo: 'Comunidad barrial con articulación a comedores comunitarios y líderes comunales JAC.'
    },
    activities: [
      {
        id: 'act-std3-1',
        objectiveNumber: 1,
        specificObjective: 'Mapear recursos psicosociales y factores protectores en el territorio.',
        activityNumber: '1.1',
        activityName: 'Cartografía social participativa y grupos focales comunitarios.',
        proposedActivitiesCount: 4,
        executedActivitiesCount: 4,
        executionPercent: 100.0,
        objectiveTotalProposed: 4,
        objectiveTotalExecuted: 4,
        objectiveExecutionPercent: 100.0,
        qualitativeAnalysis: 'Se identificaron 3 lideresas comunitarias clave y espacios seguros para las sesiones.',
        evidences: 'https://drive.google.com/drive/folders/amigo-cartografia-social',
        progressStatus: 'COMPLETADA'
      },
      {
        id: 'act-std3-2',
        objectiveNumber: 2,
        specificObjective: 'Implementar círculos de palabra y talleres de estimulación temprana y apego seguro.',
        activityNumber: '2.1',
        activityName: 'Sesiones semanales de estimulación multisensorial y pautas de crianza no violenta.',
        proposedActivitiesCount: 8,
        executedActivitiesCount: 6,
        executionPercent: 75.0,
        objectiveTotalProposed: 8,
        objectiveTotalExecuted: 6,
        objectiveExecutionPercent: 75.0,
        qualitativeAnalysis: 'Gran cohesión comunitaria; las madres destacan la desmitificación del castigo físico.',
        evidences: 'https://drive.google.com/drive/folders/amigo-circulos-madres',
        progressStatus: 'EN_EJECUCION'
      }
    ],
    studentSubmissionStatus: 'ENVIADO_A_REVISION',
    lastUpdatedByStudent: '2026-09-19 14:00',
    teacherMonitoring: {
      monitoringDate: '2026-09-20',
      teacherId: 'tch-1',
      teacherName: 'Olga Lucila Guarín Becerra',
      status: 'APROBADO_SATISFACTORIAMENTE',
      generalObservations: 'Trabajo comunitario con un enfoque amigoniano ejemplar de alto impacto social.',
      pedagogicalRecommendations: 'Continuar sistematizando los testimonios de vida de las beneficiarias.'
    }
  },
  'std-4': {
    id: 'proj-std-4',
    studentId: 'std-4',
    semester: '2026-2',
    projectTitle: 'Diagnóstico e Intervención del Clima Laboral y Factores Psicosociales en Planta de Producción',
    generalObjective: 'Medir el impacto de la carga laboral y diseñar un plan de bienestar para operarios de planta de Alpina Productos Alimenticios.',
    sociodemographic: {
      totalIntervenedPersons: 180,
      genderDistribution: {
        men: 125,
        women: 55,
        nonBinary: 0,
        transgender: 0,
        other: 0
      },
      ageGroups: {
        earlyChildhood_0_5: 0,
        childhood_6_11: 0,
        adolescence_12_17: 0,
        youth_18_28: 62,
        adulthood_29_59: 112,
        elderly_60_plus: 6
      },
      educationLevels: {
        none: 0,
        primary: 15,
        secondary: 85,
        technical: 68,
        university: 12,
        postgraduate: 0
      },
      socioeconomicStrata: {
        stratum1: 25,
        stratum2: 110,
        stratum3: 45,
        stratum4: 0,
        stratum5: 0,
        stratum6: 0
      },
      ethnicGroups: {
        afrocolombian: 24,
        indigenous: 5,
        raizal: 0,
        palenquero: 0,
        rrom: 0,
        none_mestizo: 151
      },
      populationGroups: {
        pregnant: 3,
        lgbtiq: 6,
        armedConflictVictims: 14,
        peasant: 32,
        singleMotherHeads: 22,
        migrants: 8
      },
      diversityDisability: {
        physical: 3,
        auditory: 5,
        visual: 8,
        deafBlind: 0,
        cognitive: 0,
        multiple: 0,
        none: 164
      },
      otherRelevantInfo: 'Turnos rotativos (mañana, tarde y noche); alta exigencia en líneas de ensamble.'
    },
    activities: [
      {
        id: 'act-std4-1',
        objectiveNumber: 1,
        specificObjective: 'Evaluar la batería de riesgo psicosocial oficial del Ministerio del Trabajo.',
        activityNumber: '1.1',
        activityName: 'Aplicación digital y presencial de los cuestionarios intralaboral y extralaboral.',
        proposedActivitiesCount: 180,
        executedActivitiesCount: 172,
        executionPercent: 95.6,
        objectiveTotalProposed: 180,
        objectiveTotalExecuted: 172,
        objectiveExecutionPercent: 95.6,
        qualitativeAnalysis: 'Se alcanzó una tasa de respuesta del 95.6% con apoyo de la gerencia de talento humano.',
        evidences: 'https://drive.google.com/drive/folders/amigo-bateria-riesgo-psicosocial',
        progressStatus: 'COMPLETADA'
      },
      {
        id: 'act-std4-2',
        objectiveNumber: 2,
        specificObjective: 'Diseñar pausas activas cognitivas y jornadas de desconexión laboral.',
        activityNumber: '2.1',
        activityName: 'Capacitación a supervisores de línea en liderazgo humanizado y prevención del burnout.',
        proposedActivitiesCount: 6,
        executedActivitiesCount: 5,
        executionPercent: 83.3,
        objectiveTotalProposed: 6,
        objectiveTotalExecuted: 5,
        objectiveExecutionPercent: 83.3,
        qualitativeAnalysis: 'Buena acogida por parte de los mandos medios; reducción del ausentismo en un 12%.',
        evidences: 'https://drive.google.com/drive/folders/amigo-pausas-activas',
        progressStatus: 'EN_EJECUCION'
      }
    ],
    studentSubmissionStatus: 'ENVIADO_A_REVISION',
    lastUpdatedByStudent: '2026-09-17 17:45',
    teacherMonitoring: {
      monitoringDate: '2026-09-18',
      teacherId: 'tch-1',
      teacherName: 'Olga Lucila Guarín Becerra',
      status: 'APROBADO_SATISFACTORIAMENTE',
      generalObservations: 'Buen rigor metodológico en la aplicación de la batería normativa y propuesta de valor tangible para la empresa.',
      pedagogicalRecommendations: 'Monitorear la efectividad en el turno de la noche.'
    }
  }
};
