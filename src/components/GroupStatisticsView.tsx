import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  CheckCircle2, 
  XCircle, 
  Award, 
  AlertCircle,
  PieChart,
  Download,
  FileText
} from 'lucide-react';
import { RubricCriterion, Student, StudentGrade } from '../types';
import { computeGroupStats, getScaleLevelById, calculateStudentResult } from '../utils/gradeCalculations';
import { generateConsolidatedMatrixPDF } from '../utils/pdfGenerator';
import { SCALE_LEVELS, PSYCHOLOGY_FIELDS, getPsychologyFieldInfo } from '../data/rubricData';

interface GroupStatisticsViewProps {
  students: Student[];
  grades: Record<string, StudentGrade>;
  criteria: RubricCriterion[];
  onOpenSemesterReport: () => void;
}

export const GroupStatisticsView: React.FC<GroupStatisticsViewProps> = ({
  students,
  grades,
  criteria,
  onOpenSemesterReport
}) => {
  const stats = computeGroupStats(students, grades, criteria);
  const passRate = stats.totalStudents > 0 
    ? Math.round((stats.approvedCount / stats.totalStudents) * 100) 
    : 0;

  // Analytics by Psychology Field (7 official fields)
  const fieldStats = PSYCHOLOGY_FIELDS.map((f) => {
    const studentsInField = students.filter(
      (s) => (s.psychologyField || s.agencyField) === f.id
    );
    const total = studentsInField.length;
    const completedResults = studentsInField
      .map((s) => (grades[s.id] ? calculateStudentResult(s, grades[s.id], criteria) : null))
      .filter((r): r is NonNullable<typeof r> => r !== null && r.isComplete);

    const avgScore = completedResults.length > 0
      ? completedResults.reduce((acc, curr) => acc + curr.finalScore, 0) / completedResults.length
      : 0;

    return {
      ...f,
      count: total,
      completedCount: completedResults.length,
      average: avgScore,
      percentage: students.length > 0 ? (total / students.length) * 100 : 0
    };
  });

  const handleDownloadConsolidatedMatrix = () => {
    const doc = generateConsolidatedMatrixPDF(students, grades, criteria, '2026-2');
    doc.save(`Matriz_Consolidada_Criterios_Psicologia_2026-2.pdf`);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-600" />
            <span>Resultado Grupal y Analítica de Desempeño</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Métricas consolidadas de la cohorte 2026-2 de Proyecto de Práctica en Psicología.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleDownloadConsolidatedMatrix}
            title="Descargar documento PDF con todos los criterios evaluados y la nota final resaltada para cada estudiante"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-700" />
            <span>Descargar Matriz PDF (Todos los Criterios)</span>
          </button>
          <button
            onClick={onOpenSemesterReport}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Generar Informe Semestral</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Promedio General</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            {stats.classAverage.toFixed(1)} <span className="text-xs font-normal text-slate-500">/ 5.0</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Rango: {stats.lowestGrade.toFixed(1)} mín • {stats.highestGrade.toFixed(1)} máx
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Tasa de Aprobación</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-600 font-mono">
            {passRate}%
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {stats.approvedCount} aprobados (≥ 3.0) • {stats.reprovedCount} reprobados
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Avance de Evaluación</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            {stats.fullyEvaluatedCount} / {stats.totalStudents}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {stats.pendingCount} estudiantes pendientes por finalizar
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span className="font-semibold">Criterios Evaluados</span>
            <Award className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">
            {criteria.length}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            100% ponderación distribuida
          </p>
        </div>
      </div>

      {/* Breakdown by Criterion Average */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
          Promedio Obtenido por Cada Criterio (0.0 a 5.0)
        </h3>

        <div className="space-y-3">
          {criteria.map((crit) => {
            const avg = stats.criterionAverages[crit.id] || 0;
            const percent = (avg / 5.0) * 100;
            const isGood = avg >= 3.8;
            const isMedium = avg >= 3.0 && avg < 3.8;

            return (
              <div key={crit.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">{crit.shortName}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-sm bg-slate-100 text-slate-600 font-mono">
                      Peso: {crit.weightPercent}%
                    </span>
                  </div>
                  <span className="font-bold font-mono text-slate-900">
                    {avg > 0 ? `${avg.toFixed(1)} / 5.0` : 'Sin datos'}
                  </span>
                </div>

                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                  <div
                    style={{ width: `${percent}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${
                      isGood ? 'bg-emerald-500' : isMedium ? 'bg-blue-500' : 'bg-rose-500'
                    }`}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Distribution across the 8 Scale Levels */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
          Distribución de Calificaciones por Escala Oficial
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {stats.matrixRows
            .filter((r) => r.scaleLevel.id !== 'UNGRADED')
            .map((row) => (
              <div
                key={row.scaleLevel.id}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold ${row.scaleLevel.color}`}>
                    {row.scaleLevel.shortLabel}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono font-semibold">
                    {row.scaleLevel.scoreRange}
                  </span>
                </div>
                <div className="text-xl font-bold font-mono text-slate-800">
                  {row.totalInLevel}{' '}
                  <span className="text-[11px] font-normal text-slate-500">asignaciones</span>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Distribution and Performance by Psychology Field */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
              <span>Distribución y Desempeño por Ámbito de la Psicología</span>
              <span className="text-xs font-normal text-slate-500 lowercase">({PSYCHOLOGY_FIELDS.length} campos institucionales)</span>
            </h3>
            <p className="text-xs text-slate-600">
              Monitoreo de practicantes distribuidos en los 7 ámbitos oficiales del Programa de Prácticas Profesionales.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {fieldStats.map((f) => (
            <div
              key={f.id}
              className={`p-3.5 rounded-xl border transition-all ${f.badgeBg} ${f.borderColor} hover:shadow-xs space-y-2`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-bold ${f.badgeText} bg-white/70 border ${f.borderColor}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${f.dotColor}`}></span>
                  Psicología {f.id}
                </span>
                <span className="text-xs font-mono font-bold text-slate-700">
                  {f.count} {f.count === 1 ? 'estudiante' : 'estudiantes'}
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-1">
                <span className="text-[11px] text-slate-600 font-medium">Promedio notas:</span>
                {f.completedCount > 0 ? (
                  <span className="text-sm font-bold font-mono text-slate-900">
                    {f.average.toFixed(2)}{' '}
                    <span className="text-[10px] text-slate-500 font-normal">/ 5.00</span>
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-400 italic">En evaluación</span>
                )}
              </div>

              <div className="w-full bg-black/5 rounded-full h-1.5 overflow-hidden">
                <div 
                  className={`h-full ${f.dotColor}`}
                  style={{ width: `${Math.min(100, Math.round(f.percentage))}%` }}
                />
              </div>

              <div className="text-[10px] text-slate-500 flex justify-between pt-0.5">
                <span>{f.percentage.toFixed(1)}% del total</span>
                <span>{f.completedCount} de {f.count} evaluados</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
