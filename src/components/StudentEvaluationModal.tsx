import React, { useState } from 'react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Save, 
  Download, 
  Sparkles, 
  MessageSquare, 
  CheckCircle2, 
  AlertCircle,
  Award,
  Building2,
  Mail,
  FileCheck
} from 'lucide-react';
import { RubricCriterion, ScaleLevelId, Student, StudentGrade, UserRole } from '../types';
import { SCALE_LEVELS, getPsychologyFieldInfo } from '../data/rubricData';
import { calculateStudentResult, getScaleLevelById } from '../utils/gradeCalculations';
import { generateStudentReportPDF, generateConsolidatedMatrixPDF } from '../utils/pdfGenerator';

interface StudentEvaluationModalProps {
  student: Student;
  allStudents: Student[];
  criteria: RubricCriterion[];
  grades: Record<string, StudentGrade>;
  onUpdateGrade: (studentId: string, criterionId: string, levelId: ScaleLevelId) => void;
  onUpdateComments: (studentId: string, comments: string) => void;
  onClose: () => void;
  onSelectStudent: (student: Student) => void;
  evaluatorName: string;
  onAddAuditLog: (action: string, category: any, details: string, severity?: any) => void;
  userRole?: UserRole;
  forceReadOnly?: boolean;
}

export const StudentEvaluationModal: React.FC<StudentEvaluationModalProps> = ({
  student,
  allStudents,
  criteria,
  grades,
  onUpdateGrade,
  onUpdateComments,
  onClose,
  onSelectStudent,
  evaluatorName,
  onAddAuditLog,
  userRole = 'DOCENTE_EVALUADOR',
  forceReadOnly = false
}) => {
  const isReadOnly = forceReadOnly || userRole === 'ESTUDIANTE';
  const studentGrade = grades[student.id] || {
    studentId: student.id,
    evaluations: {},
    teacherComments: ''
  };

  const [comments, setComments] = useState(studentGrade.teacherComments || '');
  const [activeCriterionIdx, setActiveCriterionIdx] = useState(0);

  const result = calculateStudentResult(student, { ...studentGrade, teacherComments: comments }, criteria);
  const currentIndex = allStudents.findIndex((s) => s.id === student.id);

  const handleNextStudent = () => {
    if (currentIndex < allStudents.length - 1) {
      onSelectStudent(allStudents[currentIndex + 1]);
      const nextGrade = grades[allStudents[currentIndex + 1].id];
      setComments(nextGrade?.teacherComments || '');
      setActiveCriterionIdx(0);
    }
  };

  const handlePrevStudent = () => {
    if (currentIndex > 0) {
      onSelectStudent(allStudents[currentIndex - 1]);
      const prevGrade = grades[allStudents[currentIndex - 1].id];
      setComments(prevGrade?.teacherComments || '');
      setActiveCriterionIdx(0);
    }
  };

  const handleSaveComments = () => {
    onUpdateComments(student.id, comments);
    onAddAuditLog(
      'RETROALIMENTACION_GUARDADA',
      'CALIFICACION',
      `Comentarios guardados para ${student.name} (${student.code}).`
    );
  };

  const handleDownloadPDF = () => {
    handleSaveComments();
    const doc = generateStudentReportPDF(student, { ...studentGrade, teacherComments: comments }, criteria, evaluatorName);
    doc.save(`Reporte_Practica_${student.code}_${student.name.replace(/\s+/g, '_')}.pdf`);
  };

  const handleDownloadConsolidatedPDF = () => {
    handleSaveComments();
    const doc = generateConsolidatedMatrixPDF(allStudents, grades, criteria, '2026-2', evaluatorName);
    doc.save(`Matriz_Consolidada_Criterios_Psicologia_2026-2.pdf`);
    onAddAuditLog(
      'DESCARGA_MATRIZ_CONSOLIDADA_PDF',
      'EXPORTACION',
      `Matriz consolidada con todos los criterios y notas finales descargada en PDF desde ficha de ${student.name}.`
    );
  };

  const activeCriterion = criteria[activeCriterionIdx] || criteria[0];
  const selectedLevelId = studentGrade.evaluations[activeCriterion.id] || 'UNGRADED';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl my-4 flex flex-col max-h-[92vh] overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
              {student.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-slate-900">{student.name}</h3>
                <span className="text-xs px-2 py-0.5 rounded-md bg-slate-200 text-slate-700 font-mono font-medium">
                  CC: {student.documentNumber || 'Sin cédula'}
                </span>
                {(() => {
                  const fieldInfo = getPsychologyFieldInfo(student.psychologyField || student.agencyField);
                  return (
                    <span 
                      title={fieldInfo.description}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${fieldInfo.badgeBg} ${fieldInfo.badgeText} ${fieldInfo.borderColor}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${fieldInfo.dotColor}`}></span>
                      Psicología {fieldInfo.id}
                    </span>
                  );
                })()}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {student.agency}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {student.email}
                </span>
              </div>
            </div>
          </div>

          {/* Current Score Badge & Close */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                Nota Ponderada
              </div>
              <div className="text-lg font-bold font-mono text-emerald-700">
                {result.finalScore.toFixed(1)} <span className="text-xs font-normal text-slate-500">/ 5.0</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Main Body */}
        {isReadOnly ? (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Resumen rápido */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Criterios evaluados:{' '}
                  <strong className="text-slate-900">
                    {result.gradedCount} de {criteria.length}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                    result.gradedCount === 0
                      ? 'bg-slate-100 text-slate-600 border-slate-200'
                      : result.finalScore >= 3.0
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {result.gradedCount === 0
                    ? 'Pendiente de evaluación'
                    : result.finalScore >= 3.0
                    ? 'Aprobado'
                    : 'Reprobado'}
                </span>
              </div>
            </div>

            {/* Tarjetas limpias de criterios (2 columnas) con únicamente el nivel asignado */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Desglose de Calificación por Criterio
                </h4>
                <span className="text-[11px] text-slate-400">
                  Pasa el cursor sobre cada criterio para ver su descripción
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {criteria.map((crit, idx) => {
                  const assignedLevelId = studentGrade.evaluations[crit.id] || 'UNGRADED';
                  const isGraded = assignedLevelId !== 'UNGRADED';
                  const levelObj = isGraded ? getScaleLevelById(assignedLevelId) : null;
                  const descriptorText = isGraded
                    ? crit.descriptors[assignedLevelId] || 'Sin descriptor específico.'
                    : 'Criterio pendiente por calificar.';
                  const score = levelObj?.nominalScore ?? 0;
                  const badgeStyle = !isGraded
                    ? 'bg-slate-100 text-slate-500 border-slate-200'
                    : score >= 4.6
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : score >= 4.0
                    ? 'bg-[#e6f3f7] text-[#007b99] border-[#007b99]/30'
                    : score >= 3.0
                    ? 'bg-[#fef5e6] text-[#9a5b00] border-[#f39200]/30'
                    : 'bg-rose-50 text-rose-700 border-rose-200';
                  const barColor = !isGraded
                    ? 'bg-slate-200'
                    : score >= 4.6
                    ? 'bg-emerald-500'
                    : score >= 4.0
                    ? 'bg-[#007b99]'
                    : score >= 3.0
                    ? 'bg-[#f39200]'
                    : 'bg-rose-500';
                  const tooltipPosition = idx < 2 ? 'top-full mt-2' : 'bottom-full mb-2';

                  return (
                    <div
                      key={crit.id}
                      tabIndex={0}
                      className="group relative p-3 rounded-xl border border-slate-200 bg-white hover:border-[#007b99]/50 hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-[#007b99]/30 transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#e6f3f7] text-[#007b99] font-mono">
                              C{idx + 1} · {crit.weightPercent}%
                            </span>
                            <span className="text-xs font-bold text-slate-900">
                              {crit.shortName}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                            {crit.name}
                          </p>
                        </div>

                        <div className="shrink-0">
                          {isGraded && levelObj ? (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-xs font-bold ${badgeStyle}`}
                            >
                              <span className="tabular-nums">{levelObj.nominalScore.toFixed(1)}</span>
                              <span className="text-[11px]">· {levelObj.shortLabel}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-400">
                              Sin calificar
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barColor}`}
                          style={{ width: isGraded ? `${(score / 5) * 100}%` : '0%' }}
                        />
                      </div>

                      {/* Tooltip flotante con el descriptor del nivel obtenido */}
                      <div
                        role="tooltip"
                        className={`pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute left-0 right-0 z-30 ${tooltipPosition}`}
                      >
                        <div className="rounded-xl bg-slate-900 text-white shadow-xl border border-slate-700 p-3 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-[11px] border-b border-slate-700/80 pb-1.5">
                            <span className="font-bold text-[#7dd3fc] truncate">
                              {crit.shortName}
                            </span>
                            <span className="font-semibold text-slate-200 shrink-0 tabular-nums">
                              {isGraded && levelObj
                                ? `${levelObj.shortLabel} (${levelObj.nominalScore.toFixed(1)})`
                                : 'Sin calificar'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 font-medium">
                            {crit.name}
                          </p>
                          <p className="text-xs text-slate-100 leading-relaxed">
                            {descriptorText}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Observaciones del Docente a ancho completo */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                <span>Observaciones del Docente</span>
              </div>
              <p className={`text-xs leading-relaxed ${comments ? 'text-slate-700' : 'text-slate-400 italic'}`}>
                {comments || 'Sin observaciones cualitativas registradas.'}
              </p>
            </div>
          </div>
        ) : (
          /* Modal Main Body (2 Columns on Desktop for Editing) */
          <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Criteria Selector List */}
          <div className="lg:col-span-4 space-y-2 border-r border-slate-100 pr-0 lg:pr-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Criterios de Evaluación
              </span>
              <span className="text-xs font-semibold text-emerald-700">
                {result.gradedCount} de {criteria.length} listos
              </span>
            </div>

            <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
              {criteria.map((crit, idx) => {
                const assignedLevelId = studentGrade.evaluations[crit.id];
                const isSelected = activeCriterionIdx === idx;
                const isGraded = assignedLevelId && assignedLevelId !== 'UNGRADED';
                const levelObj = isGraded ? getScaleLevelById(assignedLevelId) : null;

                return (
                  <button
                    key={crit.id}
                    onClick={() => setActiveCriterionIdx(idx)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all text-xs cursor-pointer ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/70 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="font-bold text-slate-800 line-clamp-1">{crit.shortName}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-slate-100 font-semibold text-slate-600 shrink-0">
                        {crit.weightPercent}%
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      {isGraded && levelObj ? (
                        <span className={`text-[11px] font-medium ${levelObj.color}`}>
                          {levelObj.shortLabel} ({levelObj.nominalScore.toFixed(1)})
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Sin calificar</span>
                      )}
                      {isGraded ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-slate-300"></span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Teacher Feedback Box */}
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Observaciones del Docente</span>
                </span>
                {isReadOnly && (
                  <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                    Solo Lectura
                  </span>
                )}
              </label>
              <textarea
                readOnly={isReadOnly}
                rows={3}
                value={comments}
                onChange={(e) => {
                  if (!isReadOnly) setComments(e.target.value);
                }}
                onBlur={() => {
                  if (!isReadOnly) handleSaveComments();
                }}
                placeholder={isReadOnly ? 'Sin observaciones cualitativas adicionales registradas.' : 'Retroalimentación cualitativa para el practicante sobre su desempeño en este proyecto...'}
                className={`w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 ${
                  isReadOnly ? 'cursor-default focus:outline-hidden' : 'focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
                }`}
              />
            </div>
          </div>

          {/* Right Column: Active Criterion Level Descriptors Grid */}
          <div className="lg:col-span-8 space-y-4">
            {/* Active Criterion Header */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span>Componente: <strong className="text-slate-700">{activeCriterion.component}</strong></span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  Peso: {activeCriterion.weightPercent}%
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900">{activeCriterion.name}</h4>
            </div>

            {/* Clickable Descriptor Cards for 8 Levels */}
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                {isReadOnly ? 'Descriptores de la escala institucional (Nivel asignado resaltado):' : 'Seleccione el nivel de desempeño alcanzado por el practicante:'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SCALE_LEVELS.map((lvl) => {
                  const isCurrent = selectedLevelId === lvl.id;
                  const descriptorText = activeCriterion.descriptors[lvl.id] || 'Sin descriptor específico.';

                  return (
                    <button
                      key={lvl.id}
                      disabled={isReadOnly}
                      onClick={() => {
                        if (isReadOnly) return;
                        onUpdateGrade(student.id, activeCriterion.id, lvl.id);
                        onAddAuditLog(
                          'CALIFICACION_DETALLADA',
                          'CALIFICACION',
                          `${student.name} evaluado en ${activeCriterion.shortName}: ${lvl.label}`
                        );
                      }}
                      className={`text-left p-3 rounded-xl border transition-all relative flex flex-col justify-between ${
                        isReadOnly ? 'cursor-default' : 'cursor-pointer'
                      } ${
                        isCurrent
                          ? 'border-emerald-600 ring-2 ring-emerald-500/20 bg-emerald-50/60 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/80'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className={`text-xs font-bold ${lvl.color}`}>
                            {lvl.label}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-white border border-slate-200 font-bold text-slate-700">
                            {lvl.points} pts
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-4">
                          {descriptorText}
                        </p>
                      </div>

                      {isCurrent && (
                        <div className="mt-2 pt-1.5 border-t border-emerald-200 flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Nivel asignado</span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Footer Navigation & Actions */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevStudent}
              disabled={currentIndex <= 0}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-white disabled:opacity-40 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Anterior
            </button>
            <span className="text-xs text-slate-500 font-medium">
              Estudiante {currentIndex + 1} de {allStudents.length}
            </span>
            <button
              onClick={handleNextStudent}
              disabled={currentIndex >= allStudents.length - 1}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-white disabled:opacity-40 transition-colors flex items-center gap-1 cursor-pointer"
            >
              Siguiente <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {!isReadOnly && (
              <button
                onClick={handleDownloadConsolidatedPDF}
                title="Descargar documento PDF con todos los criterios y notas de cada estudiante, resaltando la nota final"
                className="px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-emerald-700" />
                <span>Descargar Matriz Consolidada PDF</span>
              </button>
            )}
            <button
              onClick={handleDownloadPDF}
              title="Descargar informe valorativo individual de este estudiante"
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>PDF Individual</span>
            </button>
            {isReadOnly ? (
              <button
                onClick={onClose}
                className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            ) : (
              <button
                onClick={() => {
                  handleSaveComments();
                  onClose();
                }}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>Guardar y Cerrar</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
