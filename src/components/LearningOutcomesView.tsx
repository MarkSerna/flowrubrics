import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Filter,
  GraduationCap,
  Layers,
  RotateCcw,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Users,
  AlertTriangle
} from 'lucide-react';
import {
  PracticeAgency,
  PracticeLevel,
  PracticeRubric,
  Student,
  StudentGrade,
  TeacherUser
} from '../types';
import {
  computeLearningOutcomesAnalytics,
  CriterionOutcomeMetric,
  LearningOutcomesFilters,
  OutcomeComponentType,
  OutcomeComplianceStatus
} from '../utils/learningOutcomes';

interface LearningOutcomesViewProps {
  students: Student[];
  practiceRubrics: PracticeRubric[];
  grades: Record<string, StudentGrade>;
  teachers: TeacherUser[];
  agencies: PracticeAgency[];
  availableSemesters: string[];
  activeSemester: string;
}

function getStatusBadge(status: OutcomeComplianceStatus) {
  switch (status) {
    case 'FORTALEZA':
      return {
        label: 'Fortaleza',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        barColor: 'bg-emerald-500'
      };
    case 'CUMPLIMIENTO':
      return {
        label: 'Cumplimiento',
        className: 'bg-[#e6f3f7] text-[#007b99] border-[#007b99]/30',
        barColor: 'bg-[#007b99]'
      };
    case 'ALERTA':
      return {
        label: 'En Observación',
        className: 'bg-[#fef5e6] text-[#9a5b00] border-[#f39200]/40',
        barColor: 'bg-[#f39200]'
      };
    case 'BRECHA':
      return {
        label: 'Brecha Académica',
        className: 'bg-red-50 text-red-700 border-red-200',
        barColor: 'bg-red-600'
      };
    default:
      return {
        label: 'Sin Datos',
        className: 'bg-slate-100 text-slate-600 border-slate-200',
        barColor: 'bg-slate-300'
      };
  }
}

const SCALE_VISUAL_COLORS: Record<string, { hex: string; bg: string; text: string }> = {
  EXCELLENT: { hex: '#10b981', bg: 'bg-emerald-500', text: 'text-emerald-700' },
  OUTSTANDING: { hex: '#007b99', bg: 'bg-[#007b99]', text: 'text-[#007b99]' },
  GOOD: { hex: '#0ea5e9', bg: 'bg-sky-500', text: 'text-sky-700' },
  ACCEPTABLE: { hex: '#f39200', bg: 'bg-[#f39200]', text: 'text-[#9a5b00]' },
  INSUFFICIENT: { hex: '#f97316', bg: 'bg-orange-500', text: 'text-orange-700' },
  DEFICIENT: { hex: '#ef4444', bg: 'bg-red-500', text: 'text-red-700' },
  VERY_DEFICIENT: { hex: '#dc2626', bg: 'bg-red-600', text: 'text-red-700' },
  FAIL: { hex: '#991b1b', bg: 'bg-red-800', text: 'text-red-800' }
};

export const LearningOutcomesView: React.FC<LearningOutcomesViewProps> = ({
  students,
  practiceRubrics,
  grades,
  teachers,
  agencies,
  availableSemesters,
  activeSemester
}) => {
  const [semesterFilter, setSemesterFilter] = useState<string>(
    activeSemester || 'ALL'
  );
  const [levelFilter, setLevelFilter] = useState<'ALL' | PracticeLevel>('ALL');
  const [agencyFilter, setAgencyFilter] = useState<string>('ALL');
  const [teacherFilter, setTeacherFilter] = useState<string>('ALL');
  const [chartComponentFilter, setChartComponentFilter] = useState<
    'ALL' | OutcomeComponentType
  >('ALL');
  const [tableComponentFilter, setTableComponentFilter] = useState<
    'ALL' | OutcomeComponentType
  >('ALL');

  const semesterOptions = useMemo(() => {
    const set = new Set<string>(availableSemesters || []);
    (students || []).forEach((s) => {
      if (s?.semester) set.add(s.semester);
    });
    return Array.from(set).sort().reverse();
  }, [availableSemesters, students]);

  const agencyOptions = useMemo(() => {
    const set = new Set<string>();
    (agencies || []).forEach((a) => {
      if (a?.name) set.add(a.name);
    });
    (students || []).forEach((s) => {
      if (s?.agency) set.add(s.agency);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [agencies, students]);

  const teacherOptions = useMemo(() => {
    return (teachers || [])
      .filter((t) => t?.id && t?.name)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [teachers]);

  const filters: LearningOutcomesFilters = useMemo(
    () => ({
      semester: semesterFilter,
      practiceLevel: levelFilter,
      agency: agencyFilter,
      teacherId: teacherFilter
    }),
    [semesterFilter, levelFilter, agencyFilter, teacherFilter]
  );

  const analytics = useMemo(
    () =>
      computeLearningOutcomesAnalytics(
        students,
        practiceRubrics,
        grades,
        filters
      ),
    [students, practiceRubrics, grades, filters]
  );

  const hasActiveFilters =
    semesterFilter !== 'ALL' ||
    levelFilter !== 'ALL' ||
    agencyFilter !== 'ALL' ||
    teacherFilter !== 'ALL';

  const resetFilters = () => {
    setSemesterFilter('ALL');
    setLevelFilter('ALL');
    setAgencyFilter('ALL');
    setTeacherFilter('ALL');
  };

  const chartCriteria: CriterionOutcomeMetric[] = useMemo(() => {
    if (chartComponentFilter === 'PROYECTO') {
      return analytics.projectCriteriaMetrics;
    }
    if (chartComponentFilter === 'INFORME_FINAL') {
      return analytics.finalReportCriteriaMetrics;
    }
    return analytics.allCriteriaMetrics;
  }, [analytics, chartComponentFilter]);

  const tableCriteria: CriterionOutcomeMetric[] = useMemo(() => {
    if (tableComponentFilter === 'PROYECTO') {
      return analytics.projectCriteriaMetrics;
    }
    if (tableComponentFilter === 'INFORME_FINAL') {
      return analytics.finalReportCriteriaMetrics;
    }
    return analytics.allCriteriaMetrics;
  }, [analytics, tableComponentFilter]);

  const scaleVisualSummary = useMemo(() => {
    const rows = analytics.scaleDistribution || [];
    const totalInstances = rows.reduce((sum, r) => sum + r.totalCount, 0);
    const highLevelCount = rows
      .filter((r) => r.level.id === 'EXCELLENT' || r.level.id === 'OUTSTANDING')
      .reduce((sum, r) => sum + r.totalCount, 0);
    const highLevelPercent =
      totalInstances > 0 ? Math.round((highLevelCount / totalInstances) * 100) : 0;

    const maxPercent = Math.max(
      10,
      ...rows.map((r) => Math.max(r.projectPercent, r.finalReportPercent))
    );

    let donutGradient = 'conic-gradient(#e2e8f0 0% 100%)';
    if (totalInstances > 0) {
      let currentPct = 0;
      const stops: string[] = [];
      rows.forEach((row) => {
        if (row.totalCount > 0) {
          const slicePct = (row.totalCount / totalInstances) * 100;
          const nextPct = currentPct + slicePct;
          const colorHex = SCALE_VISUAL_COLORS[row.level.id]?.hex || '#64748b';
          stops.push(`${colorHex} ${currentPct.toFixed(2)}% ${nextPct.toFixed(2)}%`);
          currentPct = nextPct;
        }
      });
      if (stops.length > 0) {
        donutGradient = `conic-gradient(${stops.join(', ')})`;
      }
    }

    return {
      totalInstances,
      highLevelPercent,
      maxPercent,
      donutGradient
    };
  }, [analytics.scaleDistribution]);

  const coveragePercent =
    analytics.totalFilteredStudents > 0
      ? Math.round(
          (analytics.totalEvaluatedStudents / analytics.totalFilteredStudents) *
            100
        )
      : 0;

  return (
    <div className="space-y-6 pb-8">
      {/* Encabezado Institucional */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-[#e6f3f7] text-[#007b99] border border-[#007b99]/20 shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  Medición de Resultados de Aprendizaje (RA)
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#e6f3f7] text-[#007b99] border border-[#007b99]/30">
                  Aseguramiento de la Calidad
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-1">
                Consolidación analítica de desempeño evaluativo en{' '}
                <span className="font-semibold text-slate-800">
                  Proyecto de Práctica
                </span>{' '}
                e{' '}
                <span className="font-semibold text-slate-800">
                  Informe Final
                </span>{' '}
                para identificar fortalezas y brechas curriculares.
              </p>
            </div>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors self-start lg:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Barra de Filtros Analíticos */}
        <div className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
              <Filter className="w-3.5 h-3.5 text-[#007b99]" />
              Periodo Académico
            </label>
            <select
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#007b99]/30 focus:border-[#007b99]"
            >
              <option value="ALL">Todos los periodos</option>
              {semesterOptions.map((sem) => (
                <option key={sem} value={sem}>
                  Semestre {sem}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
              <Layers className="w-3.5 h-3.5 text-[#007b99]" />
              Nivel de Práctica
            </label>
            <select
              value={levelFilter}
              onChange={(e) =>
                setLevelFilter(e.target.value as 'ALL' | PracticeLevel)
              }
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#007b99]/30 focus:border-[#007b99]"
            >
              <option value="ALL">Todos los niveles</option>
              <option value="Nivel 1">Nivel 1</option>
              <option value="Nivel 2">Nivel 2</option>
            </select>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#007b99]" />
              Agencia de Práctica
            </label>
            <select
              value={agencyFilter}
              onChange={(e) => setAgencyFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#007b99]/30 focus:border-[#007b99]"
            >
              <option value="ALL">Todas las agencias</option>
              {agencyOptions.map((ag) => (
                <option key={ag} value={ag}>
                  {ag}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5">
              <UserCheck className="w-3.5 h-3.5 text-[#007b99]" />
              Asesor Asignado
            </label>
            <select
              value={teacherFilter}
              onChange={(e) => setTeacherFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#007b99]/30 focus:border-[#007b99]"
            >
              <option value="ALL">Todos los asesores</option>
              {teacherOptions.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tarjetas KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Promedio Proyecto
            </span>
            <span className="p-2 rounded-lg bg-[#e6f3f7] text-[#007b99]">
              <BookOpen className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {analytics.evaluatedProjectCount > 0
                ? analytics.projectAverage.toFixed(2)
                : '—'}
            </span>
            <span className="text-sm font-medium text-slate-400">/ 5.0</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>{analytics.evaluatedProjectCount} evaluados</span>
            <span
              className={`font-semibold px-2 py-0.5 rounded-full ${
                analytics.projectAverage >= 3.0
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {analytics.projectAverage >= 4.0
                ? 'Nivel Alto'
                : analytics.projectAverage >= 3.0
                ? 'Aprobatorio'
                : analytics.evaluatedProjectCount > 0
                ? 'Bajo Meta'
                : 'Sin Datos'}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Promedio Informe Final
            </span>
            <span className="p-2 rounded-lg bg-[#fef5e6] text-[#f39200]">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {analytics.evaluatedFinalCount > 0
                ? analytics.finalReportAverage.toFixed(2)
                : '—'}
            </span>
            <span className="text-sm font-medium text-slate-400">/ 5.0</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>{analytics.evaluatedFinalCount} evaluados</span>
            <span
              className={`font-semibold px-2 py-0.5 rounded-full ${
                analytics.finalReportAverage >= 3.0
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {analytics.finalReportAverage >= 4.0
                ? 'Nivel Alto'
                : analytics.finalReportAverage >= 3.0
                ? 'Aprobatorio'
                : analytics.evaluatedFinalCount > 0
                ? 'Bajo Meta'
                : 'Sin Datos'}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Estudiantes Evaluados
            </span>
            <span className="p-2 rounded-lg bg-slate-100 text-slate-700">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {analytics.totalEvaluatedStudents}
            </span>
            <span className="text-sm font-medium text-slate-400">
              de {analytics.totalFilteredStudents}
            </span>
          </div>
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Cobertura de medición</span>
              <span className="font-semibold text-slate-700 tabular-nums">
                {coveragePercent}%
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#007b99] rounded-full transition-all duration-500"
                style={{ width: `${coveragePercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Cumplimiento RA (&ge; 3.0)
            </span>
            <span className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {analytics.totalEvaluatedStudents > 0
                ? `${analytics.approvalRate}%`
                : '—'}
            </span>
            <span className="text-xs font-medium text-slate-500">
              aprobación
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>
              {analytics.approvedStudentsCount} estudiantes alcanzan meta
            </span>
            <span className="font-semibold text-slate-700 tabular-nums">
              Prom. {analytics.combinedAverage.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Gráficos Comparativos y Distribución */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Gráfico 1: Desempeño por Criterio / RA (Tailwind Bar Chart) */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-[#e6f3f7] text-[#007b99]">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Desempeño Promedio por Criterio / RA
                </h2>
                <p className="text-xs text-slate-500">
                  Escala 0.0 a 5.0 — Línea de meta institucional en 3.0
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start">
              {(
                [
                  { id: 'ALL', label: 'Ambos' },
                  { id: 'PROYECTO', label: 'Proyecto' },
                  { id: 'INFORME_FINAL', label: 'Informe Final' }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setChartComponentFilter(tab.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    chartComponentFilter === tab.id
                      ? 'bg-white text-[#007b99] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {chartCriteria.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No hay criterios registrados para los filtros seleccionados.
            </div>
          ) : (
            <div className="space-y-3.5">
              {chartCriteria.map((item) => {
                const badge = getStatusBadge(item.status);
                const widthPercent = Math.min(
                  100,
                  Math.max(0, (item.averageScore / 5) * 100)
                );
                return (
                  <div key={`${item.rubricType}-${item.criterionId}`} className="group">
                    <div className="flex items-center justify-between text-xs mb-1 gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                            item.rubricType === 'PROYECTO'
                              ? 'bg-[#e6f3f7] text-[#007b99]'
                              : 'bg-[#fef5e6] text-[#9a5b00]'
                          }`}
                        >
                          {item.rubricType === 'PROYECTO' ? 'PROY' : 'FINAL'}
                        </span>
                        <span
                          className="font-semibold text-slate-800 truncate"
                          title={item.criterionName}
                        >
                          {item.shortName}
                        </span>
                        <span className="text-[11px] text-slate-400 shrink-0">
                          ({item.weightPercent}%)
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] text-slate-500 hidden sm:inline">
                          {item.complianceRate}% cumple
                        </span>
                        <span className="font-bold text-slate-900 tabular-nums w-9 text-right">
                          {item.gradedCount > 0
                            ? item.averageScore.toFixed(2)
                            : '—'}
                        </span>
                      </div>
                    </div>

                    <div className="relative h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                      {/* Línea de referencia 3.0 (60%) */}
                      <div
                        className="absolute top-0 bottom-0 w-px bg-slate-400/70 z-10"
                        style={{ left: '60%' }}
                        title="Meta mínima aprobatoria: 3.0"
                      />
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${badge.barColor}`}
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    Fortaleza (&ge; 4.2)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#007b99]" />
                    Cumplimiento (3.5 - 4.19)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#f39200]" />
                    Observación (3.0 - 3.49)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
                    Brecha (&lt; 3.0)
                  </span>
                </div>
                <span>Línea vertical = 3.0 (60%)</span>
              </div>
            </div>
          )}
        </div>

        {/* Gráfico 2: Distribución de Escalas y Fortalezas/Brechas */}
        <div className="xl:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-gradient-to-br from-[#e6f3f7] to-[#fef5e6] text-[#007b99] border border-slate-200/70">
                  <ClipboardCheck className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Distribución por Escala de Logro
                  </h2>
                  <p className="text-xs text-slate-500">
                    Espectro de niveles · Proyecto vs Informe Final
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0 tabular-nums">
                {scaleVisualSummary.highLevelPercent}% Nivel Alto
              </span>
            </div>

            {/* Anillo Donut + Barras Apiladas 100% */}
            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-slate-50/80 border border-slate-100 mb-5">
              {/* CSS Conic Donut Ring */}
              <div
                className="relative w-28 h-28 rounded-full shrink-0 shadow-inner flex items-center justify-center transition-all duration-700"
                style={{ background: scaleVisualSummary.donutGradient }}
              >
                <div className="w-20 h-20 rounded-full bg-white shadow-sm flex flex-col items-center justify-center text-center px-1">
                  <span className="text-xl font-extrabold text-slate-900 leading-none tabular-nums">
                    {scaleVisualSummary.totalInstances}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mt-1">
                    Eval. Totales
                  </span>
                </div>
              </div>

              {/* Barras Apiladas Comparativas (100% Stacked Spectrum) */}
              <div className="flex-1 w-full space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-700">
                      Proyecto de Práctica
                    </span>
                    <span className="text-[11px] font-bold text-[#007b99] tabular-nums">
                      {analytics.evaluatedProjectCount} est.
                    </span>
                  </div>
                  <div className="h-3.5 w-full rounded-full bg-slate-200/80 overflow-hidden flex shadow-inner">
                    {analytics.scaleDistribution.map((row) =>
                      row.projectPercent > 0 ? (
                        <div
                          key={`stk-p-${row.level.id}`}
                          className={`h-full transition-all duration-500 ${
                            SCALE_VISUAL_COLORS[row.level.id]?.bg || 'bg-slate-400'
                          }`}
                          style={{ width: `${row.projectPercent}%` }}
                          title={`${row.level.shortLabel}: ${row.projectCount} (${row.projectPercent}%)`}
                        />
                      ) : null
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-700">
                      Informe Final
                    </span>
                    <span className="text-[11px] font-bold text-[#9a5b00] tabular-nums">
                      {analytics.evaluatedFinalCount} est.
                    </span>
                  </div>
                  <div className="h-3.5 w-full rounded-full bg-slate-200/80 overflow-hidden flex shadow-inner">
                    {analytics.scaleDistribution.map((row) =>
                      row.finalReportPercent > 0 ? (
                        <div
                          key={`stk-f-${row.level.id}`}
                          className={`h-full transition-all duration-500 ${
                            SCALE_VISUAL_COLORS[row.level.id]?.bg || 'bg-slate-400'
                          }`}
                          style={{ width: `${row.finalReportPercent}%` }}
                          title={`${row.level.shortLabel}: ${row.finalReportCount} (${row.finalReportPercent}%)`}
                        />
                      ) : null
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
                  {analytics.scaleDistribution
                    .filter((r) => r.totalCount > 0)
                    .map((row) => (
                      <span
                        key={`leg-${row.level.id}`}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-600 font-medium"
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            SCALE_VISUAL_COLORS[row.level.id]?.bg || 'bg-slate-400'
                          }`}
                        />
                        {row.level.shortLabel}{' '}
                        <strong className="text-slate-800 tabular-nums">
                          ({row.totalCount})
                        </strong>
                      </span>
                    ))}
                </div>
              </div>
            </div>

            {/* Gráfico de Columnas Verticales Agrupadas */}
            <div className="relative pt-4">
              <div className="relative h-40 flex items-end justify-between gap-1.5 sm:gap-2 px-1 border-b border-slate-200">
                {/* Líneas guía horizontales */}
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                  <div className="border-t border-dashed border-slate-100 w-full" />
                  <div className="border-t border-dashed border-slate-100 w-full" />
                  <div className="border-t border-dashed border-slate-100 w-full" />
                  <div />
                </div>

                {analytics.scaleDistribution.map((row) => {
                  const pHeight = Math.round(
                    (row.projectPercent / scaleVisualSummary.maxPercent) * 100
                  );
                  const fHeight = Math.round(
                    (row.finalReportPercent / scaleVisualSummary.maxPercent) * 100
                  );
                  return (
                    <div
                      key={`col-${row.level.id}`}
                      className="group relative flex-1 h-full flex flex-col justify-end items-center z-10"
                    >
                      <div className="w-full h-full flex items-end justify-center gap-1 px-0.5">
                        {/* Barra Proyecto */}
                        <div className="relative flex-1 max-w-[14px] h-full flex flex-col justify-end items-center">
                          {row.projectCount > 0 && (
                            <span className="text-[10px] font-bold text-[#007b99] mb-1 tabular-nums leading-none">
                              {row.projectCount}
                            </span>
                          )}
                          <div
                            className="w-full rounded-t-md bg-gradient-to-t from-[#007b99] to-[#38bdf8] shadow-sm transition-all duration-500 group-hover:brightness-110"
                            style={{
                              height: row.projectCount > 0 ? `${Math.max(10, pHeight)}%` : '3px',
                              opacity: row.projectCount > 0 ? 1 : 0.2
                            }}
                            title={`${row.level.shortLabel} — Proyecto: ${row.projectCount} (${row.projectPercent}%)`}
                          />
                        </div>

                        {/* Barra Informe Final */}
                        <div className="relative flex-1 max-w-[14px] h-full flex flex-col justify-end items-center">
                          {row.finalReportCount > 0 && (
                            <span className="text-[10px] font-bold text-[#b45309] mb-1 tabular-nums leading-none">
                              {row.finalReportCount}
                            </span>
                          )}
                          <div
                            className="w-full rounded-t-md bg-gradient-to-t from-[#d97706] to-[#fbbf24] shadow-sm transition-all duration-500 group-hover:brightness-110"
                            style={{
                              height: row.finalReportCount > 0 ? `${Math.max(10, fHeight)}%` : '3px',
                              opacity: row.finalReportCount > 0 ? 1 : 0.2
                            }}
                            title={`${row.level.shortLabel} — Informe Final: ${row.finalReportCount} (${row.finalReportPercent}%)`}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Etiquetas del eje X */}
              <div className="flex items-start justify-between gap-1 sm:gap-2 px-1 mt-2">
                {analytics.scaleDistribution.map((row) => (
                  <div
                    key={`lbl-${row.level.id}`}
                    className="flex-1 text-center text-[10px] font-semibold text-slate-600 leading-tight truncate"
                    title={row.level.label}
                  >
                    {row.level.shortLabel}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-tr from-[#007b99] to-[#38bdf8]" />
                  Proyecto de Práctica
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-tr from-[#d97706] to-[#fbbf24]" />
                  Informe Final
                </span>
              </div>
              <span className="text-[10px] text-slate-400">
                Conteo por cohorte filtrada
              </span>
            </div>
          </div>

          {/* Fortalezas y Brechas Académicas */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4">
            <div>
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm mb-2">
                <TrendingUp className="w-4 h-4" />
                Principales Fortalezas
              </div>
              {analytics.topStrengths.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Sin criterios evaluados aún.
                </p>
              ) : (
                <div className="space-y-2">
                  {analytics.topStrengths.map((item) => (
                    <div
                      key={`str-${item.rubricType}-${item.criterionId}`}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50/70 border border-emerald-100 text-xs"
                    >
                      <span className="font-medium text-slate-800 truncate pr-2">
                        {item.shortName}
                      </span>
                      <span className="font-bold text-emerald-700 tabular-nums shrink-0">
                        {item.averageScore.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2 text-amber-700 font-bold text-sm mb-2">
                {analytics.topGaps.some((g) => g.averageScore < 3.0) ? (
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                Oportunidades de Mejora / Brechas
              </div>
              {analytics.topGaps.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Sin criterios evaluados aún.
                </p>
              ) : (
                <div className="space-y-2">
                  {analytics.topGaps.map((item) => (
                    <div
                      key={`gap-${item.rubricType}-${item.criterionId}`}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs ${
                        item.averageScore < 3.0
                          ? 'bg-red-50/70 border-red-100'
                          : 'bg-amber-50/70 border-amber-100'
                      }`}
                    >
                      <span className="font-medium text-slate-800 truncate pr-2">
                        {item.shortName}
                      </span>
                      <span
                        className={`font-bold tabular-nums shrink-0 ${
                          item.averageScore < 3.0
                            ? 'text-red-700'
                            : 'text-amber-800'
                        }`}
                      >
                        {item.averageScore.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabla Resumen Detallada */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Tabla Comparativa de Resultados de Aprendizaje
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Desglose detallado por criterio evaluativo, ponderación, promedio y
              estado de cumplimiento institucional.
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 self-start">
            {(
              [
                { id: 'ALL', label: 'Todos los criterios' },
                { id: 'PROYECTO', label: 'Proyecto' },
                { id: 'INFORME_FINAL', label: 'Informe Final' }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTableComponentFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  tableComponentFilter === tab.id
                    ? 'bg-white text-[#007b99] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Componente</th>
                <th className="py-3 px-4">Criterio / Resultado de Aprendizaje</th>
                <th className="py-3 px-4 text-center">Peso</th>
                <th className="py-3 px-4 text-center">Evaluados</th>
                <th className="py-3 px-4 text-right">Promedio</th>
                <th className="py-3 px-4 text-center">Cumplimiento (&ge; 3.0)</th>
                <th className="py-3 px-4 text-center">Estado RA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {tableCriteria.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-slate-500 text-sm"
                  >
                    No se encontraron criterios de evaluación para el filtro
                    seleccionado.
                  </td>
                </tr>
              ) : (
                tableCriteria.map((row) => {
                  const badge = getStatusBadge(row.status);
                  return (
                    <tr
                      key={`tbl-${row.rubricType}-${row.criterionId}`}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-4 align-top">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                            row.rubricType === 'PROYECTO'
                              ? 'bg-[#e6f3f7] text-[#007b99] border-[#007b99]/20'
                              : 'bg-[#fef5e6] text-[#9a5b00] border-[#f39200]/30'
                          }`}
                        >
                          {row.rubricType === 'PROYECTO'
                            ? 'Proyecto de Práctica'
                            : 'Informe Final'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">
                          {row.shortName}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {row.criterionName}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Dimensión: {row.component}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center font-semibold text-slate-700 tabular-nums">
                        {row.weightPercent}%
                      </td>
                      <td className="py-3.5 px-4 text-center text-slate-600 tabular-nums">
                        {row.gradedCount}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="font-bold text-slate-900 tabular-nums">
                          {row.gradedCount > 0
                            ? row.averageScore.toFixed(2)
                            : '—'}
                        </span>
                        <span className="text-xs text-slate-400"> / 5.0</span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${badge.barColor}`}
                              style={{ width: `${row.complianceRate}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-700 tabular-nums">
                            {row.gradedCount > 0
                              ? `${row.complianceRate}%`
                              : '—'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LearningOutcomesView;
