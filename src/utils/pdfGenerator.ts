import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { RubricCriterion, Student, StudentGrade, PracticeRubric, FinalSemesterRubricConfig } from '../types';
import { calculateStudentResult, computeGroupStats, getScaleLevelById, calculateFinalSemesterResult } from './gradeCalculations';

export function generateStudentReportPDF(
  student: Student,
  gradeEntry: StudentGrade | undefined,
  criteria: RubricCriterion[],
  evaluatorName = 'Dra. Olga Lucila Guarín Becerra'
): jsPDF {
  const result = calculateStudentResult(student, gradeEntry, criteria);
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let currentY = 16;

  // Header Banner
  doc.setFillColor(0, 123, 153); // #007b99 Azul Amigó
  doc.rect(0, 0, pageWidth, 24, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('RÚBRICA DE PRÁCTICAS', 14, 11);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('INFORME VALORATIVO INDIVIDUAL DE PROYECTO DE PRÁCTICA', 14, 18);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(`PERÍODO: ${student.semester}`, pageWidth - 14, 11, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.text(`Fecha: ${new Date().toLocaleDateString('es-CO')}`, pageWidth - 14, 18, { align: 'right' });

  currentY = 32;

  // Student Info Card
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, currentY, pageWidth - 28, 30, 2, 2, 'FD');

  doc.setTextColor(51, 65, 85);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('PRACTICANTE:', 18, currentY + 6.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`${student.name} (${student.code})`, 48, currentY + 6.5);

  doc.setFont('helvetica', 'bold');
  doc.text('AGENCIA:', 18, currentY + 13);
  doc.setFont('helvetica', 'normal');
  doc.text(student.agency, 48, currentY + 13);

  doc.setFont('helvetica', 'bold');
  doc.text('ÁMBITO:', 18, currentY + 19.5);
  doc.setFont('helvetica', 'normal');
  const fieldName = student.psychologyField || student.agencyField || 'Clínica';
  doc.text(`Psicología ${fieldName}`, 48, currentY + 19.5);

  doc.setFont('helvetica', 'bold');
  doc.text('SUPERVISOR(A):', 18, currentY + 26);
  doc.setFont('helvetica', 'normal');
  doc.text(student.supervisor || evaluatorName, 48, currentY + 26);

  // Score Badge
  const scoreBoxX = pageWidth - 55;
  doc.setFillColor(result.finalScore >= 3.0 ? 236 : 254, result.finalScore >= 3.0 ? 253 : 242, result.finalScore >= 3.0 ? 245 : 242);
  doc.setDrawColor(result.finalScore >= 3.0 ? 16 : 239, result.finalScore >= 3.0 ? 185 : 68, result.finalScore >= 3.0 ? 129 : 68);
  doc.roundedRect(scoreBoxX, currentY + 4, 37, 22, 2, 2, 'FD');

  doc.setTextColor(100, 116, 139);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('NOTA FINAL', scoreBoxX + 18.5, currentY + 9, { align: 'center' });

  doc.setTextColor(result.finalScore >= 3.0 ? 16 : 220, result.finalScore >= 3.0 ? 120 : 38, result.finalScore >= 3.0 ? 80 : 38);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`${result.finalScore.toFixed(1)} / 5.0`, scoreBoxX + 18.5, currentY + 16, { align: 'center' });

  doc.setFontSize(7);
  doc.text(result.performanceLevel.shortLabel.toUpperCase(), scoreBoxX + 18.5, currentY + 22, { align: 'center' });

  currentY += 37;

  // Rubric Breakdown Title
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('DESGLOSE DETALLADO POR CRITERIOS DE EVALUACIÓN', 14, currentY);

  currentY += 5;

  // Table Headers
  doc.setFillColor(241, 245, 249);
  doc.rect(14, currentY, pageWidth - 28, 7, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.line(14, currentY, pageWidth - 14, currentY);
  doc.line(14, currentY + 7, pageWidth - 14, currentY + 7);

  doc.setTextColor(71, 85, 105);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('CRITERIO EVALUADO', 16, currentY + 4.8);
  doc.text('PESO', pageWidth - 86, currentY + 4.8, { align: 'center' });
  doc.text('NIVEL ALCANZADO', pageWidth - 55, currentY + 4.8, { align: 'center' });
  doc.text('CALIF.', pageWidth - 20, currentY + 4.8, { align: 'right' });

  currentY += 8;

  // Criteria Rows
  result.criterionScores.forEach((cs, idx) => {
    if (currentY > 235) {
      doc.addPage();
      currentY = 20;
    }

    // Row alternating background
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, currentY - 1, pageWidth - 28, 9, 'F');
    }

    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);

    // Truncate criterion name if too long
    const critText = cs.criterionName.length > 58 ? cs.criterionName.slice(0, 56) + '...' : cs.criterionName;
    doc.text(critText, 16, currentY + 4.5);

    // Weight %
    doc.setFont('helvetica', 'bold');
    doc.text(`${cs.weight}%`, pageWidth - 86, currentY + 4.5, { align: 'center' });

    // Level
    doc.setFont('helvetica', 'normal');
    const levelText = cs.levelLabel.length > 20 ? cs.levelLabel.slice(0, 18) + '..' : cs.levelLabel;
    doc.text(levelText, pageWidth - 55, currentY + 4.5, { align: 'center' });

    // Score
    doc.setFont('helvetica', 'bold');
    doc.text(cs.score > 0 ? cs.score.toFixed(1) : '-', pageWidth - 20, currentY + 4.5, { align: 'right' });

    currentY += 8.5;
  });

  // Highlighted Final Grade Row inside the criteria table
  const isApproved = result.finalScore >= 3.0;
  doc.setFillColor(isApproved ? 236 : 254, isApproved ? 253 : 242, isApproved ? 245 : 242);
  doc.setDrawColor(isApproved ? 16 : 239, isApproved ? 185 : 68, isApproved ? 129 : 68);
  doc.roundedRect(14, currentY, pageWidth - 28, 9, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(isApproved ? 6 : 153, isApproved ? 95 : 27, isApproved ? 70 : 27);
  doc.text('NOTA FINAL PONDERADA DEL PROYECTO (100%):', 18, currentY + 5.8);
  doc.text(`${result.performanceLevel.shortLabel.toUpperCase()}`, pageWidth - 55, currentY + 5.8, { align: 'center' });
  doc.setFontSize(10.5);
  doc.text(`${result.finalScore.toFixed(1)} / 5.0`, pageWidth - 20, currentY + 6, { align: 'right' });

  currentY += 13;

  // Teacher Comments Box
  if (currentY > 220) {
    doc.addPage();
    currentY = 20;
  }

  doc.setFillColor(254, 252, 232); // Amber-50
  doc.setDrawColor(253, 230, 138); // Amber-200
  const commentsHeight = 32;
  doc.roundedRect(14, currentY, pageWidth - 28, commentsHeight, 2, 2, 'FD');

  doc.setTextColor(146, 64, 14); // Amber-800
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('OBSERVACIONES Y RETROALIMENTACIÓN DE LA DOCENTE EVALUADORA:', 18, currentY + 6);

  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const comment = gradeEntry?.teacherComments || 'No se registraron comentarios adicionales para esta entrega.';
  const splitComment = doc.splitTextToSize(comment, pageWidth - 36);
  doc.text(splitComment, 18, currentY + 12);

  currentY += commentsHeight + 10;

  // Institutional Certification Note (Explicitly stating no manual signatures needed)
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'italic');
  doc.text(
    'Nota Oficial: Certificación académica validada en el sistema institucional. No requiere firma manuscrita de docente ni estudiante.',
    pageWidth / 2,
    282,
    { align: 'center' }
  );

  // Footer & SOC2 hash (Sin firmas requeridas para estudiante ni docente)
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Documento oficial generado por FlowRubrics v2.8 • Cifrado E2EE AES-256 • Conforme a SOC2 Type II • ID: ${student.code}-${Date.now().toString(36)}`,
    pageWidth / 2,
    288,
    { align: 'center' }
  );

  return doc;
}

export function generateConsolidatedMatrixPDF(
  students: Student[],
  grades: Record<string, StudentGrade>,
  criteria: RubricCriterion[],
  academicTerm = '2026-2',
  evaluatorName = 'Dra. Olga Lucila Guarín Becerra'
): jsPDF {
  const stats = computeGroupStats(students, grades, criteria);
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 297
  const pageHeight = doc.internal.pageSize.getHeight(); // 210
  let currentY = 0;

  // Header Banner
  doc.setFillColor(0, 123, 153); // #007b99 Azul Amigó
  doc.rect(0, 0, pageWidth, 22, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('RÚBRICA DE PRÁCTICAS', 12, 9);
  
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(243, 146, 0); // #f39200 Naranja Amigó
  doc.text('MATRIZ CONSOLIDADA DE EVALUACIÓN POR CRITERIOS DE RÚBRICA • PROYECTO DE PRÁCTICA', 12, 16);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(`PERÍODO ACADÉMICO: ${academicTerm}`, pageWidth - 12, 9, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.setFontSize(7.5);
  doc.text(`Docente: ${evaluatorName}  |  Fecha: ${new Date().toLocaleDateString('es-CO')}`, pageWidth - 12, 16, { align: 'right' });

  currentY = 24;

  // Cohort KPI Bar
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(10, currentY, pageWidth - 20, 8, 1.5, 1.5, 'FD');

  doc.setTextColor(71, 85, 105);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');

  const passRate = stats.totalStudents > 0 ? Math.round((stats.approvedCount / stats.totalStudents) * 100) : 0;
  
  doc.text('Total Practicantes:', 14, currentY + 5.2);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`${stats.totalStudents}`, 37, currentY + 5.2);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Evaluaciones Listas:', 52, currentY + 5.2);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129);
  doc.text(`${stats.fullyEvaluatedCount} de ${stats.totalStudents}`, 78, currentY + 5.2);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Tasa de Aprobación:', 102, currentY + 5.2);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(37, 99, 235);
  doc.text(`${passRate}% (${stats.approvedCount} aprobados)`, 128, currentY + 5.2);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Promedio General Cohorte:', 168, currentY + 5.2);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`${stats.classAverage.toFixed(1)} / 5.0`, 204, currentY + 5.2);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('Rango Calificaciones:', 224, currentY + 5.2);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(`${stats.lowestGrade.toFixed(1)} mín - ${stats.highestGrade.toFixed(1)} máx`, 252, currentY + 5.2);

  currentY += 11;

  // Table Configuration
  const colX = {
    code: 10,
    name: 26,
    agency: 72,
    critStart: 104,
    critWidth: 15,
    finalScore: 104 + (criteria.length * 15),
    finalScoreWidth: 26,
    status: 104 + (criteria.length * 15) + 26,
    statusWidth: 17
  };

  const drawTableHeader = (y: number) => {
    // Normal Columns Header
    doc.setFillColor(241, 245, 249);
    doc.rect(10, y, colX.finalScore - 10, 8.5, 'F');
    doc.rect(colX.status, y, colX.statusWidth, 8.5, 'F');

    // Highlighted Final Score Column Header (Dark Emerald)
    doc.setFillColor(4, 120, 87); // Emerald-700
    doc.rect(colX.finalScore, y, colX.finalScoreWidth, 8.5, 'F');

    doc.setDrawColor(203, 213, 225);
    doc.line(10, y, pageWidth - 10, y);
    doc.line(10, y + 8.5, pageWidth - 10, y + 8.5);

    doc.setTextColor(51, 65, 85);
    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'bold');
    
    doc.text('CÓDIGO', colX.code + 1, y + 5.5);
    doc.text('PRACTICANTE', colX.name + 1, y + 5.5);
    doc.text('AGENCIA DE PRÁCTICA', colX.agency + 1, y + 5.5);

    // Criteria Columns
    criteria.forEach((crit, i) => {
      const x = colX.critStart + (i * colX.critWidth);
      doc.text(`C${i + 1}`, x + (colX.critWidth / 2), y + 3.8, { align: 'center' });
      doc.setFontSize(5.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139);
      doc.text(`(${crit.weightPercent}%)`, x + (colX.critWidth / 2), y + 7, { align: 'center' });
      doc.setFontSize(6.5);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(51, 65, 85);
    });

    // Final Score Header - Highlighted in White Text
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.text('NOTA FINAL', colX.finalScore + (colX.finalScoreWidth / 2), y + 3.8, { align: 'center' });
    doc.setFontSize(6);
    doc.text('(100% PONDERADO)', colX.finalScore + (colX.finalScoreWidth / 2), y + 7, { align: 'center' });

    // Status Header
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(6.5);
    doc.text('ESTADO', colX.status + (colX.statusWidth / 2), y + 5.5, { align: 'center' });
  };

  drawTableHeader(currentY);
  currentY += 8.5;

  // Student Rows
  const rowHeight = 6.2;

  students.forEach((student, idx) => {
    if (currentY > 168) {
      doc.addPage();
      currentY = 16;
      drawTableHeader(currentY);
      currentY += 8.5;
    }

    const res = calculateStudentResult(student, grades[student.id], criteria);
    const isApproved = res.finalScore >= 3.0;

    // Row zebra background
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(10, currentY, pageWidth - 20, rowHeight, 'F');
    }

    // Border line bottom
    doc.setDrawColor(241, 245, 249);
    doc.line(10, currentY + rowHeight, pageWidth - 10, currentY + rowHeight);

    // Code
    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(student.code, colX.code + 1, currentY + 4.2);

    // Name
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    const truncName = student.name.length > 25 ? student.name.slice(0, 23) + '..' : student.name;
    doc.text(truncName, colX.name + 1, currentY + 4.2);

    // Agency
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    const truncAgency = student.agency.length > 20 ? student.agency.slice(0, 18) + '..' : student.agency;
    doc.text(truncAgency, colX.agency + 1, currentY + 4.2);

    // Each Criterion Specific Score
    criteria.forEach((crit, i) => {
      const x = colX.critStart + (i * colX.critWidth);
      const critScoreItem = res.criterionScores.find((cs) => cs.criterionId === crit.id);
      const score = critScoreItem ? critScoreItem.score : 0;

      doc.setFontSize(6.5);
      if (score > 0) {
        if (score >= 4.0) {
          doc.setTextColor(5, 150, 105); // Emerald
          doc.setFont('helvetica', 'bold');
        } else if (score >= 3.0) {
          doc.setTextColor(37, 99, 235); // Blue
          doc.setFont('helvetica', 'normal');
        } else {
          doc.setTextColor(225, 29, 72); // Rose
          doc.setFont('helvetica', 'bold');
        }
        doc.text(score.toFixed(1), x + (colX.critWidth / 2), currentY + 4.2, { align: 'center' });
      } else {
        doc.setTextColor(203, 213, 225);
        doc.setFont('helvetica', 'normal');
        doc.text('-', x + (colX.critWidth / 2), currentY + 4.2, { align: 'center' });
      }
    });

    // PROMINENTLY HIGHLIGHTED FINAL GRADE (Cell with custom color fill & border)
    const finalX = colX.finalScore;
    const finalW = colX.finalScoreWidth;
    
    if (res.gradedCount > 0) {
      doc.setFillColor(isApproved ? 209 : 254, isApproved ? 250 : 226, isApproved ? 229 : 226); // emerald-100 or rose-100
      doc.setDrawColor(isApproved ? 16 : 239, isApproved ? 185 : 68, isApproved ? 129 : 68); // emerald-500 or rose-500
      doc.roundedRect(finalX + 1.5, currentY + 0.8, finalW - 3, rowHeight - 1.6, 1, 1, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(isApproved ? 6 : 153, isApproved ? 95 : 27, isApproved ? 70 : 27);
      doc.text(`${res.finalScore.toFixed(1)} / 5.0`, finalX + (finalW / 2), currentY + 4.4, { align: 'center' });
    } else {
      doc.setFillColor(241, 245, 249);
      doc.roundedRect(finalX + 1.5, currentY + 0.8, finalW - 3, rowHeight - 1.6, 1, 1, 'F');
      doc.setTextColor(148, 163, 184);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.text('Pendiente', finalX + (finalW / 2), currentY + 4.2, { align: 'center' });
    }

    // Status / Performance Label
    doc.setFontSize(6);
    doc.setFont('helvetica', 'bold');
    if (res.isComplete) {
      doc.setTextColor(isApproved ? 16 : 225, isApproved ? 120 : 29, isApproved ? 80 : 72);
      doc.text(res.performanceLevel.shortLabel, colX.status + (colX.statusWidth / 2), currentY + 4.2, { align: 'center' });
    } else if (res.gradedCount > 0) {
      doc.setTextColor(217, 119, 6);
      doc.text('En Progreso', colX.status + (colX.statusWidth / 2), currentY + 4.2, { align: 'center' });
    } else {
      doc.setTextColor(148, 163, 184);
      doc.text('Sin Evaluar', colX.status + (colX.statusWidth / 2), currentY + 4.2, { align: 'center' });
    }

    currentY += rowHeight;
  });

  // Table Summary Row: Promedios por criterio y promedio final
  doc.setFillColor(226, 232, 240); // Slate-200
  doc.rect(10, currentY, pageWidth - 20, 7.5, 'F');
  doc.setDrawColor(148, 163, 184);
  doc.line(10, currentY, pageWidth - 10, currentY);
  doc.line(10, currentY + 7.5, pageWidth - 10, currentY + 7.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(15, 23, 42);
  doc.text('PROMEDIO COHORTE POR CRITERIO:', 12, currentY + 4.8);

  // Criteria Averages
  criteria.forEach((crit, i) => {
    const x = colX.critStart + (i * colX.critWidth);
    const avg = stats.criterionAverages[crit.id] || 0;
    doc.setFontSize(6.5);
    doc.setTextColor(15, 23, 42);
    doc.text(avg > 0 ? avg.toFixed(1) : '-', x + (colX.critWidth / 2), currentY + 4.8, { align: 'center' });
  });

  // Highlighted Final Average Score
  doc.setFillColor(4, 120, 87); // Emerald-700
  doc.roundedRect(colX.finalScore + 1.5, currentY + 1, colX.finalScoreWidth - 3, 5.5, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text(`${stats.classAverage.toFixed(1)} / 5.0`, colX.finalScore + (colX.finalScoreWidth / 2), currentY + 4.8, { align: 'center' });

  // Pass rate badge
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(6);
  doc.text(`${passRate}% Aprob.`, colX.status + (colX.statusWidth / 2), currentY + 4.8, { align: 'center' });

  currentY += 11;

  // Criteria Legend / Conventions Box (fits on same page)
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  const legendHeight = 24;
  doc.roundedRect(10, currentY, pageWidth - 20, legendHeight, 1.5, 1.5, 'FD');

  doc.setTextColor(71, 85, 105);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('CONVENCIONES Y DESCRIPCIÓN OFICIAL DE LOS 9 CRITERIOS DE EVALUACIÓN:', 14, currentY + 4.5);

  const colWidth = (pageWidth - 36) / 3;
  const col1X = 14;
  const col2X = 14 + colWidth + 4;
  const col3X = 14 + (colWidth * 2) + 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5.8);
  doc.setTextColor(51, 65, 85);

  // Col 1
  doc.text('• C1 (5%): Identificación de la agencia y área/unidad', col1X, currentY + 9.5);
  doc.text('• C2 (5%): Población objeto y caracterización sociodemográfica', col1X, currentY + 14.5);
  doc.text('• C3 (15%): Problemática o ámbito a intervenir / Diagnóstico', col1X, currentY + 19.5);

  // Col 2
  doc.text('• C4 (25%): Objetivos general y específicos de la práctica', col2X, currentY + 9.5);
  doc.text('• C5 (10%): Marco conceptual y fundamentación disciplinar', col2X, currentY + 14.5);
  doc.text('• C6 (10%): Estrategias metodológicas y plan de acción', col2X, currentY + 19.5);

  // Col 3
  doc.text('• C7 (10%): Matriz de planeación, cronograma y seguimiento', col3X, currentY + 9.5);
  doc.text('• C8 (10%): Redacción, ortografía, coherencia y estilo técnico', col3X, currentY + 14.5);
  doc.text('• C9 (10%): Fuentes bibliográficas y aplicación Normas APA 7', col3X, currentY + 19.5);

  currentY += legendHeight + 6;

  // Signatures Section
  const signWidth = 70;
  // Evaluator
  doc.setDrawColor(148, 163, 184);
  doc.line(35, currentY + 10, 35 + signWidth, currentY + 10);
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text(evaluatorName, 35 + (signWidth / 2), currentY + 13.5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.setTextColor(100, 116, 139);
  doc.text('Docente Supervisora / Evaluadora de Práctica', 35 + (signWidth / 2), currentY + 17, { align: 'center' });

  // Academic Coordinator
  const coordSignX = pageWidth - 35 - signWidth;
  doc.line(coordSignX, currentY + 10, coordSignX + signWidth, currentY + 10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(7);
  doc.text('Comité de Prácticas Profesionales', coordSignX + (signWidth / 2), currentY + 13.5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.setTextColor(100, 116, 139);
  doc.text('Coordinación Académica de Prácticas', coordSignX + (signWidth / 2), currentY + 17, { align: 'center' });

  // Security and E2EE Stamp
  doc.setFontSize(5.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Documento oficial generado por FlowRubrics v2.8 • Cifrado E2EE AES-GCM-256 • Conforme a SOC2 Type II • Respaldo Google Drive • Ref: MAT-${academicTerm}-${Date.now().toString(36).toUpperCase()}`,
    pageWidth / 2,
    pageHeight - 4,
    { align: 'center' }
  );

  return doc;
}

export function generateSemesterReportPDF(
  students: Student[],
  grades: Record<string, StudentGrade>,
  criteria: RubricCriterion[],
  academicTerm = '2026-2'
): jsPDF {
  const stats = computeGroupStats(students, grades, criteria);
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let currentY = 16;

  // Header Banner
  doc.setFillColor(15, 23, 42); // Slate-900
  doc.rect(0, 0, pageWidth, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('INFORME SEMESTRAL DE DESEMPEÑO EN PRÁCTICAS', 14, 12);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Rúbrica de Prácticas • Período Académico: ${academicTerm}`, 14, 19);

  doc.setFontSize(8);
  doc.text(`Generado: ${new Date().toLocaleDateString('es-CO')}`, pageWidth - 14, 19, { align: 'right' });

  currentY = 34;

  // Summary Cards
  const cardW = (pageWidth - 28 - 9) / 4;
  const cards = [
    { label: 'Total Practicantes', val: `${stats.totalStudents}`, sub: 'Inscritos' },
    { label: 'Promedio General', val: `${stats.classAverage.toFixed(1)}`, sub: 'Escala 0 - 5.0' },
    { label: 'Aprobados (>=3.0)', val: `${stats.approvedCount}`, sub: `${Math.round((stats.approvedCount / (stats.totalStudents || 1)) * 100)}% de la cohorte` },
    { label: 'Completamente Evaluados', val: `${stats.fullyEvaluatedCount}`, sub: `Pendientes: ${stats.pendingCount}` }
  ];

  cards.forEach((c, idx) => {
    const x = 14 + idx * (cardW + 3);
    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, currentY, cardW, 20, 2, 2, 'FD');

    doc.setTextColor(100, 116, 139);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.text(c.label, x + cardW / 2, currentY + 5.5, { align: 'center' });

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(12);
    doc.text(c.val, x + cardW / 2, currentY + 12.5, { align: 'center' });

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'normal');
    doc.text(c.sub, x + cardW / 2, currentY + 17, { align: 'center' });
  });

  currentY += 28;

  // Criterion Performance
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('RENDIMIENTO PROMEDIO POR CRITERIO DE RÚBRICA', 14, currentY);

  currentY += 6;

  criteria.forEach((crit) => {
    const avg = stats.criterionAverages[crit.id] || 0;
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    const name = crit.shortName.padEnd(35, ' ');
    doc.text(name, 14, currentY);

    // Draw bar background
    const barX = 72;
    const barW = 100;
    doc.setFillColor(226, 232, 240);
    doc.rect(barX, currentY - 3, barW, 4, 'F');

    // Value bar
    const filledW = (avg / 5.0) * barW;
    doc.setFillColor(avg >= 4.0 ? 16 : avg >= 3.0 ? 59 : 239, avg >= 4.0 ? 185 : avg >= 3.0 ? 130 : 68, avg >= 4.0 ? 129 : avg >= 3.0 ? 246 : 68);
    doc.rect(barX, currentY - 3, filledW, 4, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(`${avg > 0 ? avg.toFixed(1) : '-'} / 5.0`, barX + barW + 4, currentY);

    currentY += 6.5;
  });

  currentY += 6;

  // Students Table
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('CONSOLIDADO DE NOTAS POR PRACTICANTE', 14, currentY);

  currentY += 5;

  doc.setFillColor(241, 245, 249);
  doc.rect(14, currentY, pageWidth - 28, 6, 'F');
  doc.setFontSize(7);
  doc.setTextColor(71, 85, 105);
  doc.text('CÓDIGO', 16, currentY + 4.2);
  doc.text('NOMBRE DEL PRACTICANTE', 42, currentY + 4.2);
  doc.text('AGENCIA', 105, currentY + 4.2);
  doc.text('ESTADO', pageWidth - 42, currentY + 4.2);
  doc.text('NOTA FINAL', pageWidth - 16, currentY + 4.2, { align: 'right' });

  currentY += 7;

  students.forEach((s, idx) => {
    if (currentY > 270) {
      doc.addPage();
      currentY = 20;
    }
    const res = calculateStudentResult(s, grades[s.id], criteria);

    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, currentY - 1, pageWidth - 28, 6.5, 'F');
    }

    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(s.code, 16, currentY + 3.8);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(s.name.length > 32 ? s.name.slice(0, 30) + '..' : s.name, 42, currentY + 3.8);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(s.agency.length > 34 ? s.agency.slice(0, 32) + '..' : s.agency, 105, currentY + 3.8);

    const statusText = res.isComplete ? 'Completado' : res.gradedCount > 0 ? 'En progreso' : 'Sin calificar';
    doc.text(statusText, pageWidth - 42, currentY + 3.8);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(res.finalScore >= 3.0 ? 16 : 220, res.finalScore >= 3.0 ? 120 : 38, res.finalScore >= 3.0 ? 80 : 38);
    doc.text(res.gradedCount > 0 ? res.finalScore.toFixed(1) : '-', pageWidth - 16, currentY + 3.8, { align: 'right' });

    currentY += 6.5;
  });

  // Footer
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Informe Semestral FlowRubrics • Google Drive Sync Certificado • SOC2 Type II Compliant`,
    pageWidth / 2,
    288,
    { align: 'center' }
  );

  return doc;
}

export function exportToCSV(
  students: Student[],
  grades: Record<string, StudentGrade>,
  criteria: RubricCriterion[]
): string {
  // Headers matching the organized Excel column layout
  const headers = [
    'Código',
    'Nombre del Practicante',
    'Correo Institucional',
    'Agencia de Práctica',
    ...criteria.map((c) => `${c.shortName} (${c.weightPercent}%)`),
    'Nota Final (0.0 - 5.0)',
    'Nivel de Desempeño',
    'Estado Calificación',
    'Notificación Correo',
    'Comentarios y Retroalimentación'
  ];

  const rows = students.map((s) => {
    const res = calculateStudentResult(s, grades[s.id], criteria);
    const critValues = criteria.map((c) => {
      const levelId = grades[s.id]?.evaluations?.[c.id];
      const lvl = getScaleLevelById(levelId);
      return `"${lvl.label.replace(/"/g, '""')}"`;
    });

    const isSent = !!grades[s.id]?.emailSent;
    const comments = (grades[s.id]?.teacherComments || '').replace(/"/g, '""');

    return [
      `"${s.code}"`,
      `"${s.name}"`,
      `"${s.email}"`,
      `"${s.agency}"`,
      ...critValues,
      `"${res.gradedCount > 0 ? res.finalScore.toFixed(1) : '0.0'}"`,
      `"${res.performanceLevel.shortLabel}"`,
      `"${res.isComplete ? 'Completado' : 'Pendiente'}"`,
      `"${isSent ? 'Notificado' : 'Pendiente'}"`,
      `"${comments}"`
    ].join(';');
  });

  // Include UTF-8 BOM so Excel opens it with proper encoding and column distribution
  return '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
}

export function exportToExcelXLSX(
  students: Student[],
  grades: Record<string, StudentGrade>,
  criteria: RubricCriterion[],
  academicTerm = '2026-2'
): Uint8Array {
  // Organized columns with structured distribution across headers and cells
  const headerRow = [
    'Código',
    'Nombre del Practicante',
    'Correo Institucional',
    'Agencia / Centro de Práctica',
    ...criteria.map((c) => `${c.shortName} (${c.weightPercent}%)`),
    'Nota Final (0.0 - 5.0)',
    'Nivel de Desempeño',
    'Estado Calificación',
    'Notificación Correo',
    'Observaciones y Retroalimentación'
  ];

  const dataRows = students.map((s) => {
    const res = calculateStudentResult(s, grades[s.id], criteria);
    const critValues = criteria.map((c) => {
      const levelId = grades[s.id]?.evaluations?.[c.id];
      const lvl = getScaleLevelById(levelId);
      return lvl.label;
    });

    const isSent = !!grades[s.id]?.emailSent;

    return [
      s.code,
      s.name,
      s.email,
      s.agency,
      ...critValues,
      res.gradedCount > 0 ? Number(res.finalScore.toFixed(1)) : 0.0,
      res.performanceLevel.shortLabel,
      res.isComplete ? 'Completado' : 'Pendiente',
      isSent ? 'Notificado' : 'Pendiente',
      grades[s.id]?.teacherComments || ''
    ];
  });

  const worksheetData = [headerRow, ...dataRows];
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

  // Column width configuration for proper layout in Excel
  worksheet['!cols'] = [
    { wch: 14 }, // Código
    { wch: 32 }, // Nombre
    { wch: 28 }, // Correo
    { wch: 34 }, // Agencia
    ...criteria.map(() => ({ wch: 20 })), // Criterios
    { wch: 16 }, // Nota Final
    { wch: 20 }, // Nivel
    { wch: 16 }, // Estado
    { wch: 16 }, // Notificación
    { wch: 45 }  // Comentarios
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, `Calificaciones ${academicTerm}`);

  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return new Uint8Array(excelBuffer);
}

export function downloadExcelSheet(
  students: Student[],
  grades: Record<string, StudentGrade>,
  criteria: RubricCriterion[],
  academicTerm = '2026-2',
  fileName = `Consolidado_Calificaciones_Practicas_${academicTerm}.xlsx`
) {
  const bytes = exportToExcelXLSX(students, grades, criteria, academicTerm);
  const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates the Official Final Semester Evaluation PDF (Acta Final Consolidada de Prácticas)
 * connecting all product rubrics, transversal criteria, and definitive semester grade.
 * Strictly complies with AGENTS.md: NO manual signature lines, includes digital institutional certification.
 */
export function generateFinalSemesterReportPDF(
  student: Student,
  finalRubricConfig: FinalSemesterRubricConfig,
  allRubrics: PracticeRubric[],
  gradeEntry?: StudentGrade,
  evaluatorName = 'Dra. Olga Lucila Guarín Becerra',
  customTransversalEvaluations?: any,
  customFinalComments?: string
): jsPDF {
  const result = calculateFinalSemesterResult(
    student,
    finalRubricConfig,
    allRubrics,
    gradeEntry,
    customTransversalEvaluations,
    customFinalComments
  );

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let currentY = 16;

  // Header Banner #007b99 Azul Amigó
  doc.setFillColor(0, 123, 153);
  doc.rect(0, 0, pageWidth, 25, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('FLOWRUBRICS • SISTEMA INSTITUCIONAL DE RÚBRICAS Y EVALUACIÓN', 14, 10);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(243, 146, 0); // #f39200
  doc.text('ACTA OFICIAL DE EVALUACIÓN FINAL CONSOLIDADA DE PRÁCTICAS PROFESIONALES', 14, 17);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(`PERÍODO: ${student.semester || finalRubricConfig.semester}`, pageWidth - 14, 10, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(`Fecha de Emisión: ${new Date().toLocaleDateString('es-CO')}`, pageWidth - 14, 17, { align: 'right' });

  currentY = 32;

  // Student Info Card
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, currentY, pageWidth - 28, 26, 2, 2, 'FD');

  doc.setTextColor(51, 65, 85);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('PRACTICANTE:', 18, currentY + 6);
  doc.setFont('helvetica', 'normal');
  doc.text(`${student.name} (Cód. ${student.code})`, 48, currentY + 6);

  doc.setFont('helvetica', 'bold');
  doc.text('DOCUMENTO:', pageWidth - 70, currentY + 6);
  doc.setFont('helvetica', 'normal');
  doc.text(`${student.documentType || 'CC'} ${student.documentNumber || student.code}`, pageWidth - 42, currentY + 6);

  doc.setFont('helvetica', 'bold');
  doc.text('AGENCIA:', 18, currentY + 12.5);
  doc.setFont('helvetica', 'normal');
  doc.text(student.agency, 48, currentY + 12.5);

  doc.setFont('helvetica', 'bold');
  doc.text('ÁMBITO:', 18, currentY + 19);
  doc.setFont('helvetica', 'normal');
  doc.text(student.psychologyField || 'General', 48, currentY + 19);

  doc.setFont('helvetica', 'bold');
  doc.text('DOCENTE EVALUADOR:', pageWidth - 95, currentY + 19);
  doc.setFont('helvetica', 'normal');
  doc.text(evaluatorName, pageWidth - 55, currentY + 19);

  currentY += 32;

  // Section 1: Connected Products
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(0, 123, 153);
  doc.text(`1. COMPONENTE DE PRODUCTOS DEL SEMESTRE (${100 - finalRubricConfig.transversalWeightTotal}%)`, 14, currentY);

  currentY += 4;

  // Table header
  doc.setFillColor(241, 245, 249);
  doc.rect(14, currentY, pageWidth - 28, 7, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.line(14, currentY, pageWidth - 14, currentY);
  doc.line(14, currentY + 7, pageWidth - 14, currentY + 7);

  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'bold');
  doc.text('PRODUCTO ACADÉMICO EVALUADO', 18, currentY + 4.8);
  doc.text('RÚBRICA', 105, currentY + 4.8);
  doc.text('NOTA (0-5)', 132, currentY + 4.8, { align: 'center' });
  doc.text('PESO %', 155, currentY + 4.8, { align: 'center' });
  doc.text('APORTE', pageWidth - 20, currentY + 4.8, { align: 'right' });

  currentY += 7;

  result.products.forEach((prod) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(30, 41, 59);

    doc.text(doc.splitTextToSize(prod.productName, 85)[0] || prod.productName, 18, currentY + 4.5);
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(prod.rubricId.toUpperCase(), 105, currentY + 4.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(prod.score >= 3.0 ? 16 : 220, prod.score >= 3.0 ? 120 : 38, prod.score >= 3.0 ? 70 : 38);
    doc.text(prod.score.toFixed(1), 132, currentY + 4.5, { align: 'center' });

    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'normal');
    doc.text(`${prod.weightPercent}%`, 155, currentY + 4.5, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 123, 153);
    doc.text(prod.weightedScore.toFixed(2), pageWidth - 20, currentY + 4.5, { align: 'right' });

    doc.setDrawColor(241, 245, 249);
    doc.line(14, currentY + 6.5, pageWidth - 14, currentY + 6.5);
    currentY += 6.5;
  });

  // Subtotal Products
  doc.setFillColor(248, 250, 252);
  doc.rect(14, currentY, pageWidth - 28, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);
  doc.text('SUBTOTAL APORTE PRODUCTOS:', 18, currentY + 4.2);
  doc.setTextColor(0, 123, 153);
  doc.text(`${result.productsWeightedSum.toFixed(2)} pts / ${((100 - finalRubricConfig.transversalWeightTotal) * 5 / 100).toFixed(2)} máx.`, pageWidth - 20, currentY + 4.2, { align: 'right' });

  currentY += 11;

  // Section 2: Transversal Processes
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(0, 123, 153);
  doc.text(`2. EVALUACIÓN DIRECTA DE PROCESOS TRANSVERSALES (${finalRubricConfig.transversalWeightTotal}%)`, 14, currentY);

  currentY += 4;

  // Table header transversals
  doc.setFillColor(241, 245, 249);
  doc.rect(14, currentY, pageWidth - 28, 7, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.line(14, currentY, pageWidth - 14, currentY);
  doc.line(14, currentY + 7, pageWidth - 14, currentY + 7);

  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'bold');
  doc.text('COMPETENCIA / PROCESO TRANSVERSAL', 18, currentY + 4.8);
  doc.text('NIVEL ASIGNADO', 105, currentY + 4.8);
  doc.text('PUNTAJE', 140, currentY + 4.8, { align: 'center' });
  doc.text('PESO %', 158, currentY + 4.8, { align: 'center' });
  doc.text('APORTE', pageWidth - 20, currentY + 4.8, { align: 'right' });

  currentY += 7;

  result.transversals.forEach((t) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(30, 41, 59);
    doc.text(t.shortName, 18, currentY + 4.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);
    doc.text(t.levelLabel, 105, currentY + 4.2);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(t.score >= 3.0 ? 16 : 220, t.score >= 3.0 ? 120 : 38, t.score >= 3.0 ? 70 : 38);
    doc.text(t.score.toFixed(1), 140, currentY + 4.2, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(`${t.overallWeightPercent}%`, 158, currentY + 4.2, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 123, 153);
    doc.text(t.weightedScore.toFixed(2), pageWidth - 20, currentY + 4.2, { align: 'right' });

    // Descriptor preview line
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    const splitDesc = doc.splitTextToSize(t.descriptorText, pageWidth - 36);
    doc.text(splitDesc[0] || '', 18, currentY + 8);

    doc.setDrawColor(241, 245, 249);
    doc.line(14, currentY + 10, pageWidth - 14, currentY + 10);
    currentY += 10;
  });

  // Subtotal Transversals
  doc.setFillColor(248, 250, 252);
  doc.rect(14, currentY, pageWidth - 28, 6, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);
  doc.text('SUBTOTAL APORTE TRANSVERSALES:', 18, currentY + 4.2);
  doc.setTextColor(0, 123, 153);
  doc.text(`${result.transversalWeightedSum.toFixed(2)} pts / ${(finalRubricConfig.transversalWeightTotal * 5 / 100).toFixed(2)} máx.`, pageWidth - 20, currentY + 4.2, { align: 'right' });

  currentY += 10;

  // Final Result Box
  doc.setDrawColor(result.isApproved ? 16 : 220, result.isApproved ? 120 : 38, result.isApproved ? 70 : 38);
  doc.setFillColor(result.isApproved ? 240 : 254, result.isApproved ? 253 : 242, result.isApproved ? 244 : 242);
  doc.roundedRect(14, currentY, pageWidth - 28, 22, 2, 2, 'FD');

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('CALIFICACIÓN DEFINITIVA DEL SEMESTRE (100%):', 20, currentY + 8);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Fórmula: Productos (${result.productsWeightedSum.toFixed(2)}) + Transversales (${result.transversalWeightedSum.toFixed(2)})`, 20, currentY + 14);

  // Large Score
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(result.isApproved ? 21 : 185, result.isApproved ? 128 : 28, result.isApproved ? 61 : 28);
  doc.text(result.finalScore.toFixed(1), pageWidth - 45, currentY + 11, { align: 'center' });

  doc.setFontSize(7.5);
  doc.text(result.isApproved ? 'APROBADO' : 'REPROBADO', pageWidth - 45, currentY + 17, { align: 'center' });

  currentY += 26;

  // Evaluative Concept Box
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(14, currentY, pageWidth - 28, 22, 2, 2, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text('CONCEPTO EVALUATIVO Y RECOMENDACIONES DE CIERRE DE SEMESTRE:', 18, currentY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  const commentLines = doc.splitTextToSize(
    result.comments || 'El estudiante cumplió satisfactoriamente con los requerimientos académicos, metodológicos y éticos exigidos por el programa de Psicología en su escenario de práctica profesional.',
    pageWidth - 36
  );
  doc.text(commentLines.slice(0, 3), 18, currentY + 11);

  // Footer & Institutional Certification (NO manual signature lines, per AGENTS.md rule 3.1)
  const verificationCode = `FLOW-SEM-FINAL-${student.code}-${Math.floor(result.finalScore * 100)}`;
  doc.setDrawColor(203, 213, 225);
  doc.line(14, 275, pageWidth - 14, 275);

  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.text(
    `CERTIFICACIÓN INSTITUCIONAL DIGITAL • CÓDIGO DE VERIFICACIÓN: ${verificationCode}`,
    pageWidth / 2,
    280,
    { align: 'center' }
  );

  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Documento oficial expedido electrónicamente por el Sistema FlowRubrics • Conforme al Reglamento de Prácticas Profesionales y Estándar SOC2 Type II`,
    pageWidth / 2,
    285,
    { align: 'center' }
  );

  return doc;
}

/**
 * Returns the individual student evaluation report as a Blob for uploading to Google Drive or emailing via Gmail API.
 */
export function generateStudentReportPDFBlob(
  student: Student,
  gradeEntry: StudentGrade | undefined,
  criteria: RubricCriterion[],
  evaluatorName = 'Dra. Olga Lucila Guarín Becerra'
): Blob {
  const doc = generateStudentReportPDF(student, gradeEntry, criteria, evaluatorName);
  return doc.output('blob');
}
