import * as XLSX from 'xlsx';
import { RubricCriterion, ScaleLevelId, Student, StudentGrade, PracticeRubric, FinalSemesterRubricConfig, TeacherUser, PracticeAgency } from '../types';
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
    evaluatorName = 'Dra. Olga Lucila Guarín Becerra',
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
    evaluatorName = 'Dra. Olga Lucila Guarín Becerra',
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
    evaluatorName = 'Dra. Olga Lucila Guarín Becerra'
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
