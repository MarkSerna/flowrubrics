import * as XLSX from 'xlsx';
import { RubricCriterion, ScaleLevelId, Student, StudentGrade, PracticeRubric, FinalSemesterRubricConfig, TeacherUser, PracticeAgency, PracticeProjectEvaluation } from '../types';
import { calculateStudentResult, computeGroupStats, getScaleLevelById, calculateFinalSemesterResult, computeFinalSemesterGroupStats } from './gradeCalculations';

export interface ExcelExportOptions {
  academicTerm?: string;
  evaluatorName?: string;
  rubricTitle?: string;
}

/**
 * Generates and downloads a native Excel (.xlsx) workbook with distributed columns,
 * typed cells, explicit column widths, and a summary sheet.
 */
export function exportToExcel(
  students: Student[],
  grades: Record<string, StudentGrade>,
  criteria: RubricCriterion[],
  options: ExcelExportOptions = {}
): void {
  const {
    academicTerm = '2026-2',
    evaluatorName = 'Olga Lucila Guarín Becerra',
    rubricTitle = 'Rúbrica de Prácticas'
  } = options;

  const wb = XLSX.utils.book_new();

  // 1. MAIN SHEET: CALIFICACIONES DETALLADAS POR COLUMNAS
  const headers: string[] = [
    'Código Estudiante',
    'Nombre del Practicante',
    'Correo Institucional del Estudiante',
    'Agencia de Práctica',
    'Ámbito de la Psicología',
    'Período Académico',
    'Docente Evaluador / Supervisor',
    // One column for each criterion
    ...criteria.map((c) => `${c.shortName} (${c.weightPercent}%)`),
    'Nota Final Ponderada (0.0 - 5.0)',
    'Nivel Cualitativo de Desempeño',
    'Estado Académico',
    'Avance de Evaluación',
    'Notificación por Correo',
    'Fecha de Evaluación',
    'Observaciones y Retroalimentación del Docente'
  ];

  const rows: (string | number)[][] = [headers];

  students.forEach((student) => {
    const studentGrade = grades[student.id];
    const result = calculateStudentResult(student, studentGrade, criteria);

    const criterionValues = criteria.map((crit) => {
      const levelId = studentGrade?.evaluations?.[crit.id] as ScaleLevelId | undefined;
      const lvl = getScaleLevelById(levelId);
      if (!levelId || levelId === 'UNGRADED') {
        return 'Sin calificar';
      }
      return `${lvl.shortLabel} (${lvl.nominalScore.toFixed(1)})`;
    });

    const approvalStatus = result.isComplete
      ? result.finalScore >= 3.0
        ? 'APROBADO'
        : 'REPROBADO'
      : result.gradedCount > 0
      ? 'EN PROCESO'
      : 'SIN INICIAR';

    const emailStatus = studentGrade?.emailSent ? 'Enviado al correo' : 'Pendiente';

    rows.push([
      student.code,
      student.name,
      student.email,
      student.agency,
      student.psychologyField || student.agencyField || 'Clínica',
      student.semester || academicTerm,
      evaluatorName,
      ...criterionValues,
      result.gradedCount > 0 ? Number(result.finalScore.toFixed(1)) : 0.0,
      result.performanceLevel.shortLabel,
      approvalStatus,
      `${result.gradedCount} de ${result.totalCriteria} criterios`,
      emailStatus,
      studentGrade?.evaluatedAt || 'No registrada',
      studentGrade?.teacherComments || 'Sin observaciones registradas'
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(rows);

  // Column widths definition to prevent text truncation
  const colWidths = [
    { wch: 18 }, // Código
    { wch: 32 }, // Nombre
    { wch: 36 }, // Correo Institucional
    { wch: 32 }, // Agencia
    { wch: 26 }, // Área
    { wch: 16 }, // Semestre
    { wch: 30 }, // Docente
    ...criteria.map(() => ({ wch: 28 })), // Criterios
    { wch: 24 }, // Nota Final
    { wch: 24 }, // Nivel Cualitativo
    { wch: 18 }, // Estado
    { wch: 22 }, // Avance
    { wch: 22 }, // Correo
    { wch: 20 }, // Fecha
    { wch: 55 }  // Observaciones
  ];
  ws['!cols'] = colWidths;

  XLSX.utils.book_append_sheet(wb, ws, 'Rúbrica de Prácticas');

  // 2. SHEET 2: RESUMEN ESTADÍSTICO DE COHORTE
  const stats = computeGroupStats(students, grades, criteria);
  const statsRows: (string | number)[][] = [
    ['INDICADOR DE COHORTE', 'VALOR'],
    ['Instrumento de Evaluación', rubricTitle],
    ['Período Académico', academicTerm],
    ['Docente Responsable', evaluatorName],
    ['Fecha de Generación', new Date().toLocaleDateString('es-CO')],
    ['Total de Practicantes', stats.totalStudents],
    ['Completamente Evaluados', stats.fullyEvaluatedCount],
    ['Evaluaciones Pendientes', stats.pendingCount],
    ['Promedio General de la Cohorte', stats.classAverage],
    ['Calificación Más Alta', stats.highestGrade],
    ['Calificación Más Baja', stats.lowestGrade],
    ['Practicantes Aprobados (Nota >= 3.0)', stats.approvedCount],
    ['Practicantes Reprobados (Nota < 3.0)', stats.reprovedCount],
    ['Porcentaje de Aprobación', `${Math.round((stats.approvedCount / (stats.totalStudents || 1)) * 100)}%`]
  ];

  const wsStats = XLSX.utils.aoa_to_sheet(statsRows);
  wsStats['!cols'] = [{ wch: 36 }, { wch: 32 }];
  XLSX.utils.book_append_sheet(wb, wsStats, 'Resumen Estadístico');

  // Generate binary Excel file and trigger download
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    `Matriz_Calificaciones_Rubrica_Practicas_${academicTerm}_${new Date().toISOString().slice(0, 10)}.xlsx`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates an Excel (.xlsx) Blob from the rubric data for uploading directly to Google Drive.
 */
export function generateExcelWorkbookBlob(
  students: Student[],
  grades: Record<string, StudentGrade>,
  criteria: RubricCriterion[],
  options: ExcelExportOptions = {}
): Blob {
  const {
    academicTerm = '2026-2',
    evaluatorName = 'Olga Lucila Guarín Becerra',
    rubricTitle = 'Rúbrica de Prácticas'
  } = options;

  const wb = XLSX.utils.book_new();

  // 1. MAIN SHEET
  const headers: string[] = [
    'Código Estudiante',
    'Nombre del Practicante',
    'Correo Institucional del Estudiante',
    'Agencia de Práctica',
    'Ámbito de la Psicología',
    'Período Académico',
    'Docente Evaluador / Supervisor',
    ...criteria.map((c) => `${c.shortName} (${c.weightPercent}%)`),
    'Nota Final Ponderada (0.0 - 5.0)',
    'Nivel Cualitativo de Desempeño',
    'Estado Académico',
    'Avance de Evaluación',
    'Notificación por Correo',
    'Fecha de Evaluación',
    'Observaciones y Retroalimentación del Docente'
  ];

  const rows: (string | number)[][] = [headers];

  students.forEach((student) => {
    const studentGrade = grades[student.id];
    const result = calculateStudentResult(student, studentGrade, criteria);

    const criterionValues = criteria.map((crit) => {
      const levelId = studentGrade?.evaluations?.[crit.id] as ScaleLevelId | undefined;
      const lvl = getScaleLevelById(levelId);
      if (!levelId || levelId === 'UNGRADED') {
        return 'Sin calificar';
      }
      return `${lvl.nominalScore.toFixed(1)} (${lvl.shortLabel})`;
    });

    const evaluatedCriteriaCount = criteria.filter(
      (c) => studentGrade?.evaluations?.[c.id] && studentGrade.evaluations[c.id] !== 'UNGRADED'
    ).length;
    const progressPercent = Math.round((evaluatedCriteriaCount / criteria.length) * 100);

    rows.push([
      student.code,
      student.name,
      student.email,
      student.agency,
      student.psychologyField || student.agencyField || 'Clínica',
      academicTerm,
      evaluatorName,
      ...criterionValues,
      result.finalScore,
      result.performanceLevel.label,
      result.finalScore >= 3.0 ? 'Aprobado' : 'Reprobado',
      `${progressPercent}% (${evaluatedCriteriaCount}/${criteria.length})`,
      studentGrade?.emailSent ? `Enviado (${studentGrade.emailSentAt || 'Sí'})` : 'Pendiente',
      studentGrade?.evaluatedAt || 'Sin evaluar',
      studentGrade?.teacherComments || 'Sin comentarios registrados'
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    { wch: 18 },
    { wch: 34 },
    { wch: 34 },
    { wch: 30 },
    { wch: 22 },
    { wch: 18 },
    { wch: 32 },
    ...criteria.map(() => ({ wch: 22 })),
    { wch: 28 },
    { wch: 28 },
    { wch: 18 },
    { wch: 24 },
    { wch: 24 },
    { wch: 22 },
    { wch: 50 }
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Matriz de Calificaciones');

  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([excelBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
}

/**
 * Generates an Excel-compliant CSV with UTF-8 BOM (\uFEFF) and semicolon (;) delimiters
 * ensuring proper columnar separation in all Spanish-configured Excel versions.
 */
export function exportToDelimitedCSV(
  students: Student[],
  grades: Record<string, StudentGrade>,
  criteria: RubricCriterion[]
): string {
  const headers = [
    'Código',
    'Nombre del Practicante',
    'Correo Institucional',
    'Agencia de Práctica',
    ...criteria.map((c) => `${c.shortName} (${c.weightPercent}%)`),
    'Nota Final (0.0 - 5.0)',
    'Nivel Cualitativo',
    'Estado',
    'Observaciones del Docente'
  ];

  const rows = students.map((s) => {
    const res = calculateStudentResult(s, grades[s.id], criteria);
    const critValues = criteria.map((c) => {
      const levelId = grades[s.id]?.evaluations?.[c.id];
      const lvl = getScaleLevelById(levelId);
      return `"${lvl.shortLabel} (${lvl.nominalScore.toFixed(1)})"`;
    });

    const comments = (grades[s.id]?.teacherComments || '').replace(/"/g, '""');

    return [
      `"${s.code}"`,
      `"${s.name}"`,
      `"${s.email}"`,
      `"${s.agency}"`,
      ...critValues,
      `"${res.gradedCount > 0 ? res.finalScore.toFixed(1) : '0.0'}"`,
      `"${res.performanceLevel.shortLabel}"`,
      `"${res.isComplete ? (res.finalScore >= 3.0 ? 'Aprobado' : 'Reprobado') : 'Pendiente'}"`,
      `"${comments}"`
    ].join(';');
  });

  // UTF-8 BOM + semicolon-delimited lines
  return '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
}

/**
 * Generates and downloads a native Excel (.xlsx) workbook for the Final Semester Rubric,
 * connecting all products, transversal processes, and final grades.
 */
export function exportFinalSemesterRubricToExcel(
  students: Student[],
  finalRubricConfig: FinalSemesterRubricConfig,
  allRubrics: PracticeRubric[],
  grades: Record<string, StudentGrade>,
  options: ExcelExportOptions = {}
): void {
  const {
    academicTerm = finalRubricConfig.semester || '2026-2',
    evaluatorName = 'Olga Lucila Guarín Becerra'
  } = options;

  const wb = XLSX.utils.book_new();

  // 1. SHEET 1: SÁBANA FINAL CONSOLIDADA
  const headers: string[] = [
    'Código Estudiante',
    'Tipo Doc.',
    'Número Documento',
    'Nombre del Practicante',
    'Correo Institucional',
    'Agencia de Práctica',
    'Ámbito de la Psicología',
    'Período Académico',
    'Docente Evaluador / Supervisor',
    // Product Columns
    ...finalRubricConfig.productWeights.map((pw) => `[Prod] ${pw.productName} (${pw.weightPercent}%)`),
    `Subtotal Productos (${100 - finalRubricConfig.transversalWeightTotal}%)`,
    // Transversal Columns
    ...finalRubricConfig.transversalCriteria.map((c) => {
      const overallWeight = ((c.weightPercent * finalRubricConfig.transversalWeightTotal) / 100).toFixed(1);
      return `[Trans] ${c.shortName || c.name} (${overallWeight}%)`;
    }),
    `Subtotal Transversales (${finalRubricConfig.transversalWeightTotal}%)`,
    'Nota Final Ponderada (0.0 - 5.0)',
    'Nivel Cualitativo Oficial',
    'Estado Académico Final',
    'Completitud de Rúbrica',
    'Concepto Evaluativo Final del Asesor'
  ];

  const rows: (string | number)[][] = [headers];

  students.forEach((student) => {
    const res = calculateFinalSemesterResult(
      student,
      finalRubricConfig,
      allRubrics,
      grades[student.id]
    );

    // Products scores
    const productCols = res.products.map((p) => (p.gradedCriteriaCount > 0 ? p.score : 'Pendiente'));
    
    // Transversal scores
    const transversalCols = res.transversals.map((t) => (t.isGraded ? `${t.score.toFixed(1)} (${t.levelLabel})` : 'Sin calificar'));

    const row: (string | number)[] = [
      student.code,
      student.documentType || 'CC',
      student.documentNumber || student.code,
      student.name,
      student.email,
      student.agency,
      student.psychologyField || 'General',
      academicTerm,
      evaluatorName,
      ...productCols,
      res.productsWeightedSum,
      ...transversalCols,
      res.transversalWeightedSum,
      res.finalScore,
      res.performanceLevel.label,
      res.isApproved ? 'APROBADO' : 'REPROBADO',
      res.isComplete ? 'Completa' : `${res.completedProductsCount}/${res.totalProductsCount} Prod. • ${res.completedTransversalsCount}/${res.totalTransversalsCount} Trans.`,
      res.comments || 'Sin observaciones registradas'
    ];

    rows.push(row);
  });

  const ws = XLSX.utils.aoa_to_sheet(rows);

  // Column widths
  ws['!cols'] = [
    { wch: 16 }, // Código
    { wch: 10 }, // Tipo Doc
    { wch: 18 }, // Doc Num
    { wch: 32 }, // Nombre
    { wch: 30 }, // Correo
    { wch: 32 }, // Agencia
    { wch: 22 }, // Ámbito
    { wch: 16 }, // Período
    { wch: 30 }, // Docente
    ...finalRubricConfig.productWeights.map(() => ({ wch: 22 })),
    { wch: 22 }, // Subtotal prod
    ...finalRubricConfig.transversalCriteria.map(() => ({ wch: 26 })),
    { wch: 24 }, // Subtotal trans
    { wch: 20 }, // Nota Final
    { wch: 24 }, // Nivel Cualitativo
    { wch: 18 }, // Estado
    { wch: 20 }, // Completitud
    { wch: 45 }  // Concepto
  ];

  XLSX.utils.book_append_sheet(wb, ws, `Rúbrica Final ${academicTerm}`);

  // 2. SHEET 2: RESUMEN DE PONDERACIONES Y MÉTRICAS
  const stats = computeFinalSemesterGroupStats(students, finalRubricConfig, allRubrics, grades);

  const summaryRows: (string | number)[][] = [
    ['FLOWRUBRICS • SISTEMA INSTITUCIONAL DE EVALUACIÓN Y RÚBRICAS'],
    ['RÚBRICA FINAL Y CONSOLIDADO DE CALIFICACIONES DE PRÁCTICA'],
    ['Período Académico:', academicTerm],
    ['Docente Evaluador / Coordinación:', evaluatorName],
    ['Fecha de Exportación:', new Date().toLocaleString('es-CO')],
    [],
    ['--- ESTRUCTURA DE PONDERACIONES DEL SEMESTRE ---'],
    ['Componente', 'Porcentaje (%)'],
    ...finalRubricConfig.productWeights.map((pw) => [`Producto: ${pw.productName}`, `${pw.weightPercent}%`]),
    [`Subtotal Productos`, `${100 - finalRubricConfig.transversalWeightTotal}%`],
    ...finalRubricConfig.transversalCriteria.map((c) => {
      const overall = ((c.weightPercent * finalRubricConfig.transversalWeightTotal) / 100).toFixed(1);
      return [`Transversal: ${c.name}`, `${overall}% (${c.weightPercent}% de transversales)`];
    }),
    [`Subtotal Procesos Transversales`, `${finalRubricConfig.transversalWeightTotal}%`],
    ['TOTAL PONDERACIÓN SEMESTRE', '100%'],
    [],
    ['--- ESTADÍSTICAS GLOBALES DE LA COHORTE ---'],
    ['Total Practicantes Matriculados', stats.totalStudents],
    ['Evaluaciones Completas', stats.completedStudentsCount],
    ['Promedio Definitivo Cohorte (0.0 - 5.0)', stats.averageFinalScore],
    ['Tasa de Aprobación', `${stats.approvalRate}%`],
    ['Practicantes Aprobados (>= 3.0)', stats.approvedCount],
    ['Practicantes Reprobados (< 3.0)', stats.reprovedCount],
    ['Calificación Más Alta', stats.highestScore],
    ['Calificación Más Baja', stats.lowestScore]
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 45 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen y Ponderaciones');

  // Write and trigger download
  const fileName = `Rubrica_Final_Consolidada_${academicTerm}_${Date.now().toString(36)}.xlsx`;
  XLSX.writeFile(wb, fileName);
}

/**
 * Generates and downloads a native Excel (.xlsx) workbook with the complete
 * 360° traceability matrix (Practicante ↔ Agencia ↔ Docente Evaluador),
 * respecting the column structure mandated by institutional regulations.
 */
export function exportTracking360ToExcel(
  students: Student[],
  teachers: TeacherUser[],
  agencies: PracticeAgency[],
  options: ExcelExportOptions = {}
): void {
  const {
    academicTerm = '2026-2',
    evaluatorName = 'Coordinación de Prácticas'
  } = options;

  const wb = XLSX.utils.book_new();

  const findTeacher = (student: Student): TeacherUser | undefined =>
    teachers.find((t) => t.id === student.assignedTeacherId);

  const findAgency = (student: Student): PracticeAgency | undefined => {
    const key = student.agency?.toLowerCase().trim();
    return agencies.find((a) => a.name.toLowerCase().trim() === key);
  };

  // 1. SHEET 1: MATRIZ DE TRAZABILIDAD 360°
  const headers: string[] = [
    'N°',
    'Código Estudiantil',
    'Tipo Documento',
    'Número de Documento',
    'Nombre Completo del Practicante',
    'Correo Institucional',
    'Agencia de Práctica',
    'Asesor Organizacional',
    'Ciudad',
    'Ámbito de la Psicología',
    'Docente Evaluador Asignado',
    'Correo del Docente',
    'Período Académico',
    'Estado de Vinculación'
  ];

  const rows: (string | number)[][] = [headers];

  students.forEach((student, idx) => {
    const teacher = findTeacher(student);
    const agency = findAgency(student);
    const linked = Boolean(teacher) && Boolean(agency);

    rows.push([
      idx + 1,
      student.code,
      student.docType || student.documentType || 'CC',
      student.docNumber || student.documentNumber || 'No registrado',
      student.name,
      student.email,
      student.agency,
      student.externalAdvisor || agency?.externalSupervisor || 'Por asignar',
      agency?.city || 'Medellín',
      student.psychologyField || student.agencyField || 'Clínica',
      teacher?.name || 'Sin docente asignado',
      teacher?.email || 'No registrado',
      student.semester || academicTerm,
      linked ? 'Vinculación completa' : 'Vinculación parcial'
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    { wch: 6 },  // N°
    { wch: 18 }, // Código
    { wch: 12 }, // Tipo Doc
    { wch: 18 }, // N° Doc
    { wch: 34 }, // Nombre
    { wch: 34 }, // Correo
    { wch: 32 }, // Agencia
    { wch: 30 }, // Asesor
    { wch: 16 }, // Ciudad
    { wch: 24 }, // Ámbito
    { wch: 32 }, // Docente
    { wch: 32 }, // Correo docente
    { wch: 16 }, // Período
    { wch: 22 }  // Estado
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Trazabilidad 360');

  // 2. SHEET 2: RESUMEN DE COBERTURA
  const completeCount = students.filter((s) => findTeacher(s) && findAgency(s)).length;
  const withTeacher = students.filter((s) => findTeacher(s)).length;
  const fields = Array.from(
    new Set(students.map((s) => s.psychologyField || s.agencyField || 'Clínica'))
  );

  const summaryRows: (string | number)[][] = [
    ['TRAZABILIDAD 360° • PRÁCTICAS DE PSICOLOGÍA'],
    ['Período Académico:', academicTerm],
    ['Generado por:', evaluatorName],
    ['Fecha de Exportación:', new Date().toLocaleString('es-CO')],
    ['Registros exportados:', students.length],
    [],
    ['--- COBERTURA DE VINCULACIÓN ---'],
    ['Total de practicantes', students.length],
    ['Con docente asignado', withTeacher],
    ['Vinculación completa (docente + agencia)', completeCount],
    ['Vinculación parcial', students.length - completeCount],
    [],
    ['--- DISTRIBUCIÓN POR ÁMBITO ---'],
    ['Ámbito de la Psicología', 'Practicantes'],
    ...fields.map((f) => [
      f,
      students.filter((s) => (s.psychologyField || s.agencyField || 'Clínica') === f).length
    ]),
    [],
    ['--- CARGA POR DOCENTE EVALUADOR ---'],
    ['Docente Evaluador', 'Practicantes asignados'],
    ...teachers.map((t) => [
      t.name,
      students.filter((s) => s.assignedTeacherId === t.id).length
    ])
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 44 }, { wch: 26 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen de Cobertura');

  const fileName = `Trazabilidad_360_Practicas_${academicTerm}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, fileName);
}

/**
 * Exporta la matriz individual de actividades del proyecto de práctica y su caracterización sociodemográfica a Excel.
 */
export function exportPracticeProjectToExcel(
  project: PracticeProjectEvaluation,
  student: Student,
  evaluatorName: string = 'Coordinación de Prácticas'
): void {
  const wb = XLSX.utils.book_new();

  // HOJA 1: MATRIZ DE ACTIVIDADES E INDICADORES (Imagen 2)
  const activityHeaders: string[] = [
    'N° Objetivo',
    'Objetivo Específico',
    'N° Actividad',
    'Actividad Propuesta',
    '# Actividades Propuestas',
    '# Actividades Desarrolladas',
    '% de Ejecución',
    '# Total Propuestas (Obj)',
    '# Total Desarrolladas (Obj)',
    '% Ejecución del Objetivo',
    'Análisis Cualitativo / Comentarios',
    'Evidencias (Soportes/Drive)',
    'Estado de Avance'
  ];

  const activityRows: (string | number)[][] = [
    ['MATRIZ DE EVALUACIÓN DE ACTIVIDADES DE PROYECTO DE PRÁCTICAS'],
    ['Estudiante:', `${student.name} (${student.code})`],
    ['Agencia de Práctica:', student.agency],
    ['Ámbito:', student.psychologyField || 'Clínica'],
    ['Proyecto:', project.projectTitle || 'Sin título registrado'],
    ['Objetivo General:', project.generalObjective || 'Sin objetivo general registrado'],
    ['Período:', project.semester || student.semester || '2026-2'],
    [],
    activityHeaders
  ];

  (project.activities || []).forEach((act) => {
    activityRows.push([
      act.objectiveNumber || 1,
      act.specificObjective || '',
      act.activityNumber || '',
      act.activityName || '',
      act.proposedActivitiesCount || 0,
      act.executedActivitiesCount || 0,
      `${(act.executionPercent || 0).toFixed(1)}%`,
      act.objectiveTotalProposed || 0,
      act.objectiveTotalExecuted || 0,
      `${(act.objectiveExecutionPercent || 0).toFixed(1)}%`,
      act.qualitativeAnalysis || '',
      act.evidences || '',
      act.progressStatus || 'PLANEADA'
    ]);
  });

  const wsActivities = XLSX.utils.aoa_to_sheet(activityRows);
  wsActivities['!cols'] = [
    { wch: 12 }, // N° Obj
    { wch: 38 }, // Obj específico
    { wch: 14 }, // N° Act
    { wch: 40 }, // Actividad
    { wch: 22 }, // # Propuestas
    { wch: 24 }, // # Desarrolladas
    { wch: 16 }, // % Ejecución
    { wch: 22 }, // Total Prop Obj
    { wch: 24 }, // Total Des Obj
    { wch: 22 }, // % Ejec Obj
    { wch: 45 }, // Análisis
    { wch: 40 }, // Evidencias
    { wch: 18 }  // Avance
  ];
  XLSX.utils.book_append_sheet(wb, wsActivities, 'Matriz de Indicadores');

  // HOJA 2: CARACTERIZACIÓN SOCIODEMOGRÁFICA (Imagen 1)
  const socio = project.sociodemographic || {
    totalIntervenedPersons: 0,
    genderDistribution: { men: 0, women: 0, nonBinary: 0, transgender: 0, other: 0 },
    ageGroups: { earlyChildhood_0_5: 0, childhood_6_11: 0, adolescence_12_17: 0, youth_18_28: 0, adulthood_29_59: 0, elderly_60_plus: 0 },
    educationLevels: { none: 0, primary: 0, secondary: 0, technical: 0, university: 0, postgraduate: 0 },
    socioeconomicStrata: { stratum1: 0, stratum2: 0, stratum3: 0, stratum4: 0, stratum5: 0, stratum6: 0 },
    ethnicGroups: { afrocolombian: 0, indigenous: 0, raizal: 0, palenquero: 0, rrom: 0, none_mestizo: 0 },
    populationGroups: { pregnant: 0, lgbtiq: 0, armedConflictVictims: 0, peasant: 0, singleMotherHeads: 0, migrants: 0 },
    diversityDisability: { physical: 0, auditory: 0, visual: 0, deafBlind: 0, cognitive: 0, multiple: 0, none: 0 },
    otherRelevantInfo: ''
  };

  const socioRows: (string | number)[][] = [
    ['CARACTERIZACIÓN SOCIODEMOGRÁFICA DE LA POBLACIÓN ATENDIDA'],
    ['Estudiante:', student.name],
    ['Código:', student.code],
    ['Agencia:', student.agency],
    ['Ámbito:', student.psychologyField || 'Clínica'],
    ['TOTAL DE PERSONAS A INTERVENIR / ATENDIDAS:', socio.totalIntervenedPersons || 0],
    [],
    ['VARIABLE / CATEGORÍA', 'CANTIDAD'],
    ['--- DISTRIBUCIÓN SEGÚN GÉNERO ---', ''],
    ['Hombres', socio.genderDistribution?.men || 0],
    ['Mujeres', socio.genderDistribution?.women || 0],
    ['No binario', socio.genderDistribution?.nonBinary || 0],
    ['Transgénero', socio.genderDistribution?.transgender || 0],
    ['Otro', socio.genderDistribution?.other || 0],
    [],
    ['--- GRUPOS ETARIOS (EDAD) ---', ''],
    ['Primera infancia (0 a 5 años)', socio.ageGroups?.earlyChildhood_0_5 || 0],
    ['Infancia (6 a 11 años)', socio.ageGroups?.childhood_6_11 || 0],
    ['Adolescencia (12 a 17 años)', socio.ageGroups?.adolescence_12_17 || 0],
    ['Juventud (18 a 28 años)', socio.ageGroups?.youth_18_28 || 0],
    ['Adultez (29 a 59 años)', socio.ageGroups?.adulthood_29_59 || 0],
    ['Vejez (60 años o más)', socio.ageGroups?.elderly_60_plus || 0],
    [],
    ['--- NIVEL EDUCATIVO ---', ''],
    ['Sin escolaridad', socio.educationLevels?.none || 0],
    ['Primaria', socio.educationLevels?.primary || 0],
    ['Secundaria / Bachillerato', socio.educationLevels?.secondary || 0],
    ['Técnico / Tecnólogo', socio.educationLevels?.technical || 0],
    ['Universitario', socio.educationLevels?.university || 0],
    ['Posgrado', socio.educationLevels?.postgraduate || 0],
    [],
    ['--- ESTRATO SOCIOECONÓMICO ---', ''],
    ['Estrato 1 (Bajo - Bajo)', socio.socioeconomicStrata?.stratum1 || 0],
    ['Estrato 2 (Bajo)', socio.socioeconomicStrata?.stratum2 || 0],
    ['Estrato 3 (Medio - Bajo)', socio.socioeconomicStrata?.stratum3 || 0],
    ['Estrato 4 (Medio)', socio.socioeconomicStrata?.stratum4 || 0],
    ['Estrato 5 (Medio - Alto)', socio.socioeconomicStrata?.stratum5 || 0],
    ['Estrato 6 (Alto)', socio.socioeconomicStrata?.stratum6 || 0],
    [],
    ['--- GRUPOS ÉTNICOS ---', ''],
    ['Afrocolombianos / Negros / Mulatos', socio.ethnicGroups?.afrocolombian || 0],
    ['Indígenas', socio.ethnicGroups?.indigenous || 0],
    ['Raizales del Archipiélago', socio.ethnicGroups?.raizal || 0],
    ['Palenqueros de San Basilio', socio.ethnicGroups?.palenquero || 0],
    ['Rrom o gitanos', socio.ethnicGroups?.rrom || 0],
    ['Mestizos / Sin pertenencia étnica', socio.ethnicGroups?.none_mestizo || 0],
    [],
    ['--- GRUPOS POBLACIONALES PRIORITARIOS ---', ''],
    ['Mujeres gestantes', socio.populationGroups?.pregnant || 0],
    ['Población LGBTIQ+', socio.populationGroups?.lgbtiq || 0],
    ['Víctimas del conflicto armado', socio.populationGroups?.armedConflictVictims || 0],
    ['Población campesina', socio.populationGroups?.peasant || 0],
    ['Mujeres cabeza de familia', socio.populationGroups?.singleMotherHeads || 0],
    ['Población migrante', socio.populationGroups?.migrants || 0],
    [],
    ['--- DIVERSIDAD FUNCIONAL / DISCAPACIDAD ---', ''],
    ['Física / Movilidad', socio.diversityDisability?.physical || 0],
    ['Auditiva', socio.diversityDisability?.auditory || 0],
    ['Visual', socio.diversityDisability?.visual || 0],
    ['Sordoceguera', socio.diversityDisability?.deafBlind || 0],
    ['Cognitiva o intelectual', socio.diversityDisability?.cognitive || 0],
    ['Múltiple', socio.diversityDisability?.multiple || 0],
    ['Sin condición de discapacidad', socio.diversityDisability?.none || 0],
    [],
    ['NOTAS / OBSERVACIONES DE CONTEXTO:', socio.otherRelevantInfo || 'Ninguna']
  ];

  const wsSocio = XLSX.utils.aoa_to_sheet(socioRows);
  wsSocio['!cols'] = [{ wch: 42 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsSocio, 'Ficha Sociodemográfica');

  // HOJA 3: MONITOREO DOCENTE
  const mon = project.teacherMonitoring || {
    status: 'PENDIENTE_REVISION',
    generalObservations: '',
    pedagogicalRecommendations: ''
  };

  const monRows: (string | number)[][] = [
    ['MONITOREO PEDAGÓGICO DEL DOCENTE SUPERVISOR'],
    ['Estudiante:', student.name],
    ['Docente Evaluador:', mon.teacherName || student.supervisor],
    ['Fecha de Monitoreo:', mon.monitoringDate || 'Sin fecha'],
    ['Estado del Monitoreo:', mon.status],
    [],
    ['--- OBSERVACIONES GENERALES ---'],
    [mon.generalObservations || 'Sin observaciones registradas'],
    [],
    ['--- RECOMENDACIONES PEDAGÓGICAS ---'],
    [mon.pedagogicalRecommendations || 'Sin recomendaciones registradas']
  ];

  const wsMon = XLSX.utils.aoa_to_sheet(monRows);
  wsMon['!cols'] = [{ wch: 60 }];
  XLSX.utils.book_append_sheet(wb, wsMon, 'Monitoreo Docente');

  const safeName = student.name.replace(/\s+/g, '_').substring(0, 20);
  const fileName = `Matriz_Proyecto_${student.code}_${safeName}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, fileName);
}

/**
 * Exporta el consolidado semestral de proyectos de práctica y analítica sociodemográfica a Excel.
 */
export function exportSemesterProjectsConsolidatedToExcel(
  projects: PracticeProjectEvaluation[],
  students: Student[],
  semester: string,
  evaluatorName: string = 'Coordinación de Prácticas'
): void {
  const wb = XLSX.utils.book_new();

  // 1. HOJA 1: RESUMEN Y CONSOLIDADO DE PROYECTOS
  const projectHeaders: string[] = [
    'Código',
    'Practicante',
    'Agencia de Práctica',
    'Ámbito',
    'Docente Supervisor',
    'Título del Proyecto de Práctica',
    'Personas Atendidas',
    '# Act. Propuestas',
    '# Act. Ejecutadas',
    '% Ejecución Global',
    'Estado Estudiante',
    'Concepto de Monitoreo Docente',
    'Fecha de Monitoreo'
  ];

  const projectRows: (string | number)[][] = [
    ['CONSOLIDADO GENERAL DE PROYECTOS DE PRÁCTICA • FACULTAD DE PSICOLOGÍA'],
    ['Período Académico:', semester],
    ['Generado por:', evaluatorName],
    ['Fecha de Emisión:', new Date().toLocaleString('es-CO')],
    ['Total Proyectos Registrados:', projects.length],
    [],
    projectHeaders
  ];

  let grandTotalPersons = 0;
  let grandTotalProposed = 0;
  let grandTotalExecuted = 0;

  projects.forEach((proj) => {
    const student = students.find((s) => s.id === proj.studentId) || {
      name: 'Estudiante',
      code: 'N/A',
      agency: 'Agencia',
      psychologyField: 'Clínica',
      supervisor: 'Docente'
    } as any;

    const totalPersons = proj.sociodemographic?.totalIntervenedPersons || 0;
    const proposed = (proj.activities || []).reduce((acc, a) => acc + (a.proposedActivitiesCount || 0), 0);
    const executed = (proj.activities || []).reduce((acc, a) => acc + (a.executedActivitiesCount || 0), 0);
    const percent = proposed > 0 ? (executed / proposed) * 100 : 0;

    grandTotalPersons += totalPersons;
    grandTotalProposed += proposed;
    grandTotalExecuted += executed;

    projectRows.push([
      student.code || '',
      student.name || '',
      student.agency || '',
      student.psychologyField || 'Clínica',
      proj.teacherMonitoring?.teacherName || student.supervisor || '',
      proj.projectTitle || 'Sin título',
      totalPersons,
      proposed,
      executed,
      `${percent.toFixed(1)}%`,
      proj.studentSubmissionStatus || 'BORRADOR',
      proj.teacherMonitoring?.status || 'PENDIENTE_REVISION',
      proj.teacherMonitoring?.monitoringDate || 'Sin registro'
    ]);
  });

  const wsProjects = XLSX.utils.aoa_to_sheet(projectRows);
  wsProjects['!cols'] = [
    { wch: 14 }, // Código
    { wch: 32 }, // Practicante
    { wch: 36 }, // Agencia
    { wch: 20 }, // Ámbito
    { wch: 30 }, // Docente
    { wch: 42 }, // Título
    { wch: 18 }, // Personas atendidas
    { wch: 18 }, // # Propuestas
    { wch: 18 }, // # Ejecutadas
    { wch: 18 }, // % Ejecución
    { wch: 20 }, // Estado estudiante
    { wch: 30 }, // Concepto monitoreo
    { wch: 18 }  // Fecha monitoreo
  ];
  XLSX.utils.book_append_sheet(wb, wsProjects, 'Proyectos de Práctica');

  // 2. HOJA 2: CONSOLIDADO SOCIODEMOGRÁFICO DE LA COHORTE (Imagen 1 Agregada)
  const aggregatedSocio = {
    men: 0,
    women: 0,
    nonBinary: 0,
    transgender: 0,
    other: 0,
    // Edades
    age_0_5: 0,
    age_6_11: 0,
    age_12_17: 0,
    age_18_28: 0,
    age_29_59: 0,
    age_60_plus: 0,
    // Nivel educativo
    edu_none: 0,
    edu_primary: 0,
    edu_secondary: 0,
    edu_technical: 0,
    edu_university: 0,
    edu_postgrad: 0,
    // Estratos
    strat_1: 0,
    strat_2: 0,
    strat_3: 0,
    strat_4: 0,
    strat_5: 0,
    strat_6: 0,
    // Etnias
    eth_afro: 0,
    eth_indigenous: 0,
    eth_raizal: 0,
    eth_palenquero: 0,
    eth_rrom: 0,
    eth_none: 0,
    // Grupos prioritarios
    pop_pregnant: 0,
    pop_lgbtiq: 0,
    pop_armedConflict: 0,
    pop_peasant: 0,
    pop_singleMothers: 0,
    pop_migrants: 0,
    // Diversidad
    div_physical: 0,
    div_auditory: 0,
    div_visual: 0,
    div_deafBlind: 0,
    div_cognitive: 0,
    div_multiple: 0,
    div_none: 0
  };

  projects.forEach((p) => {
    const s = p.sociodemographic;
    if (!s) return;
    aggregatedSocio.men += s.genderDistribution?.men || 0;
    aggregatedSocio.women += s.genderDistribution?.women || 0;
    aggregatedSocio.nonBinary += s.genderDistribution?.nonBinary || 0;
    aggregatedSocio.transgender += s.genderDistribution?.transgender || 0;
    aggregatedSocio.other += s.genderDistribution?.other || 0;

    aggregatedSocio.age_0_5 += s.ageGroups?.earlyChildhood_0_5 || 0;
    aggregatedSocio.age_6_11 += s.ageGroups?.childhood_6_11 || 0;
    aggregatedSocio.age_12_17 += s.ageGroups?.adolescence_12_17 || 0;
    aggregatedSocio.age_18_28 += s.ageGroups?.youth_18_28 || 0;
    aggregatedSocio.age_29_59 += s.ageGroups?.adulthood_29_59 || 0;
    aggregatedSocio.age_60_plus += s.ageGroups?.elderly_60_plus || 0;

    aggregatedSocio.edu_none += s.educationLevels?.none || 0;
    aggregatedSocio.edu_primary += s.educationLevels?.primary || 0;
    aggregatedSocio.edu_secondary += s.educationLevels?.secondary || 0;
    aggregatedSocio.edu_technical += s.educationLevels?.technical || 0;
    aggregatedSocio.edu_university += s.educationLevels?.university || 0;
    aggregatedSocio.edu_postgrad += s.educationLevels?.postgraduate || 0;

    aggregatedSocio.strat_1 += s.socioeconomicStrata?.stratum1 || 0;
    aggregatedSocio.strat_2 += s.socioeconomicStrata?.stratum2 || 0;
    aggregatedSocio.strat_3 += s.socioeconomicStrata?.stratum3 || 0;
    aggregatedSocio.strat_4 += s.socioeconomicStrata?.stratum4 || 0;
    aggregatedSocio.strat_5 += s.socioeconomicStrata?.stratum5 || 0;
    aggregatedSocio.strat_6 += s.socioeconomicStrata?.stratum6 || 0;

    aggregatedSocio.eth_afro += s.ethnicGroups?.afrocolombian || 0;
    aggregatedSocio.eth_indigenous += s.ethnicGroups?.indigenous || 0;
    aggregatedSocio.eth_raizal += s.ethnicGroups?.raizal || 0;
    aggregatedSocio.eth_palenquero += s.ethnicGroups?.palenquero || 0;
    aggregatedSocio.eth_rrom += s.ethnicGroups?.rrom || 0;
    aggregatedSocio.eth_none += s.ethnicGroups?.none_mestizo || 0;

    aggregatedSocio.pop_pregnant += s.populationGroups?.pregnant || 0;
    aggregatedSocio.pop_lgbtiq += s.populationGroups?.lgbtiq || 0;
    aggregatedSocio.pop_armedConflict += s.populationGroups?.armedConflictVictims || 0;
    aggregatedSocio.pop_peasant += s.populationGroups?.peasant || 0;
    aggregatedSocio.pop_singleMothers += s.populationGroups?.singleMotherHeads || 0;
    aggregatedSocio.pop_migrants += s.populationGroups?.migrants || 0;

    aggregatedSocio.div_physical += s.diversityDisability?.physical || 0;
    aggregatedSocio.div_auditory += s.diversityDisability?.auditory || 0;
    aggregatedSocio.div_visual += s.diversityDisability?.visual || 0;
    aggregatedSocio.div_deafBlind += s.diversityDisability?.deafBlind || 0;
    aggregatedSocio.div_cognitive += s.diversityDisability?.cognitive || 0;
    aggregatedSocio.div_multiple += s.diversityDisability?.multiple || 0;
    aggregatedSocio.div_none += s.diversityDisability?.none || 0;
  });

  const socioConsolidatedRows: (string | number)[][] = [
    ['CONSOLIDADO SOCIODEMOGRÁFICO DE IMPACTO COMUNITARIO'],
    ['Período Académico:', semester],
    ['Población Total Intervenida por la Facultad:', grandTotalPersons],
    ['Tasa Promedio de Cumplimiento de Actividades:', grandTotalProposed > 0 ? `${((grandTotalExecuted / grandTotalProposed) * 100).toFixed(1)}%` : '0%'],
    [],
    ['VARIABLE SOCIODEMOGRÁFICA', 'TOTAL BENEFICIARIOS COHORTE', '% DE PARTICIPACIÓN'],
    ['--- DISTRIBUCIÓN POR GÉNERO ---', '', ''],
    ['Hombres', aggregatedSocio.men, grandTotalPersons > 0 ? `${((aggregatedSocio.men / grandTotalPersons) * 100).toFixed(1)}%` : '0%'],
    ['Mujeres', aggregatedSocio.women, grandTotalPersons > 0 ? `${((aggregatedSocio.women / grandTotalPersons) * 100).toFixed(1)}%` : '0%'],
    ['No binario', aggregatedSocio.nonBinary, grandTotalPersons > 0 ? `${((aggregatedSocio.nonBinary / grandTotalPersons) * 100).toFixed(1)}%` : '0%'],
    ['Transgénero', aggregatedSocio.transgender, grandTotalPersons > 0 ? `${((aggregatedSocio.transgender / grandTotalPersons) * 100).toFixed(1)}%` : '0%'],
    ['Otro', aggregatedSocio.other, grandTotalPersons > 0 ? `${((aggregatedSocio.other / grandTotalPersons) * 100).toFixed(1)}%` : '0%'],
    [],
    ['--- GRUPOS ETARIOS ---', '', ''],
    ['Primera infancia (0-5 años)', aggregatedSocio.age_0_5, grandTotalPersons > 0 ? `${((aggregatedSocio.age_0_5 / grandTotalPersons) * 100).toFixed(1)}%` : '0%'],
    ['Infancia (6-11 años)', aggregatedSocio.age_6_11, grandTotalPersons > 0 ? `${((aggregatedSocio.age_6_11 / grandTotalPersons) * 100).toFixed(1)}%` : '0%'],
    ['Adolescencia (12-17 años)', aggregatedSocio.age_12_17, grandTotalPersons > 0 ? `${((aggregatedSocio.age_12_17 / grandTotalPersons) * 100).toFixed(1)}%` : '0%'],
    ['Juventud (18-28 años)', aggregatedSocio.age_18_28, grandTotalPersons > 0 ? `${((aggregatedSocio.age_18_28 / grandTotalPersons) * 100).toFixed(1)}%` : '0%'],
    ['Adultez (29-59 años)', aggregatedSocio.age_29_59, grandTotalPersons > 0 ? `${((aggregatedSocio.age_29_59 / grandTotalPersons) * 100).toFixed(1)}%` : '0%'],
    ['Vejez (60+ años)', aggregatedSocio.age_60_plus, grandTotalPersons > 0 ? `${((aggregatedSocio.age_60_plus / grandTotalPersons) * 100).toFixed(1)}%` : '0%'],
    [],
    ['--- GRUPOS ÉTNICOS ---', '', ''],
    ['Afrocolombianos / Negros / Raizales / Palenqueros', aggregatedSocio.eth_afro + aggregatedSocio.eth_raizal + aggregatedSocio.eth_palenquero, ''],
    ['Indígenas', aggregatedSocio.eth_indigenous, ''],
    ['Rrom o gitanos', aggregatedSocio.eth_rrom, ''],
    ['Mestizos / Sin adscripción étnica', aggregatedSocio.eth_none, ''],
    [],
    ['--- GRUPOS POBLACIONALES PRIORITARIOS ---', '', ''],
    ['Mujeres gestantes', aggregatedSocio.pop_pregnant, ''],
    ['Comunidad LGBTIQ+', aggregatedSocio.pop_lgbtiq, ''],
    ['Víctimas del conflicto armado', aggregatedSocio.pop_armedConflict, ''],
    ['Población campesina', aggregatedSocio.pop_peasant, ''],
    ['Madres cabeza de familia', aggregatedSocio.pop_singleMothers, ''],
    ['Población migrante', aggregatedSocio.pop_migrants, ''],
    [],
    ['--- CONDICIÓN DE DISCAPACIDAD Y DIVERSIDAD ---', '', ''],
    ['Discapacidad Física', aggregatedSocio.div_physical, ''],
    ['Discapacidad Auditiva', aggregatedSocio.div_auditory, ''],
    ['Discapacidad Visual', aggregatedSocio.div_visual, ''],
    ['Sordoceguera', aggregatedSocio.div_deafBlind, ''],
    ['Discapacidad Cognitiva o Intelectual', aggregatedSocio.div_cognitive, ''],
    ['Discapacidad Múltiple', aggregatedSocio.div_multiple, ''],
    ['Sin condición de discapacidad', aggregatedSocio.div_none, '']
  ];

  const wsSocioConsolidated = XLSX.utils.aoa_to_sheet(socioConsolidatedRows);
  wsSocioConsolidated['!cols'] = [{ wch: 48 }, { wch: 28 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(wb, wsSocioConsolidated, 'Consolidado Sociodemográfico');

  const fileName = `Consolidado_Proyectos_y_Sociodemografia_${semester}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, fileName);
}

/**
 * Descarga plantilla Excel (.xlsx) para carga masiva de Estudiantes y Ficha de Caracterización.
 */
export function downloadStudentsImportTemplate(): void {
  const wb = XLSX.utils.book_new();
  const rows = [
    [
      'Nombres',
      'Apellidos',
      'Tipo_Documento',
      'Numero_Documento',
      'Telefono',
      'Correo_Institucional',
      'EPS',
      'ARL',
      'Agencia_Practica',
      'Ambito_Psicologia',
      'Asesor_Asignado',
      'Nivel_Practica',
      'Avanza_Nivel_2',
      'Aplaza_Practica',
      'Causa_Aplazamiento'
    ],
    [
      'Andrea Valentina',
      'Morales Castro',
      'CC',
      '1037648201',
      '+57 300 412 1020',
      'andrea.morales@amigo.edu.co',
      'Sura EPS',
      'ARL Sura',
      'Hospital San Vicente Fundación - Área Clínica',
      'Clínica',
      'Olga Lucila Guarín Becerra',
      'Nivel 1',
      'SI',
      'NO',
      ''
    ]
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    { wch: 22 }, { wch: 22 }, { wch: 15 }, { wch: 18 }, { wch: 18 },
    { wch: 30 }, { wch: 16 }, { wch: 16 }, { wch: 36 }, { wch: 20 },
    { wch: 28 }, { wch: 14 }, { wch: 15 }, { wch: 15 }, { wch: 30 }
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Plantilla_Estudiantes');
  XLSX.writeFile(wb, 'Plantilla_Carga_Masiva_Estudiantes.xlsx');
}

/**
 * Descarga plantilla Excel (.xlsx) para carga masiva de Docentes Evaluadores.
 */
export function downloadTeachersImportTemplate(): void {
  const wb = XLSX.utils.book_new();
  const rows = [
    ['Nombre_Completo', 'Correo_Institucional', 'Rol', 'Departamento_Area'],
    ['Olga Lucila Guarín Becerra', 'olga.guarin@amigo.edu.co', 'DOCENTE_EVALUADOR', 'Facultad de Psicología - Prácticas Formativas']
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 32 }, { wch: 32 }, { wch: 22 }, { wch: 42 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Plantilla_Docentes');
  XLSX.writeFile(wb, 'Plantilla_Carga_Masiva_Docentes.xlsx');
}

/**
 * Descarga plantilla Excel (.xlsx) para carga masiva de Agencias de Práctica y Convenios.
 */
export function downloadAgenciesImportTemplate(): void {
  const wb = XLSX.utils.book_new();
  const rows = [
    [
      'Nombre_Agencia',
      'Ambito_Psicologia',
      'Ciudad',
      'Direccion',
      'Asesor_Organizacional',
      'Correo_Contacto',
      'Telefono',
      'Fecha_Firma_Convenio',
      'Fecha_Vencimiento_Convenio',
      'Tiene_Documento_Firmado'
    ],
    [
      'Hospital San Vicente Fundación - Área Clínica',
      'Clínica',
      'Medellín',
      'Calle 64 # 51D - 154',
      'Fernando Restrepo',
      'practicas@sanvicentefundacion.org',
      '+57 (604) 444-1333',
      '2025-01-15',
      '2027-01-15',
      'SI'
    ]
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    { wch: 38 }, { wch: 20 }, { wch: 16 }, { wch: 28 }, { wch: 26 },
    { wch: 30 }, { wch: 20 }, { wch: 22 }, { wch: 26 }, { wch: 24 }
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Plantilla_Agencias');
  XLSX.writeFile(wb, 'Plantilla_Carga_Masiva_Agencias.xlsx');
}
