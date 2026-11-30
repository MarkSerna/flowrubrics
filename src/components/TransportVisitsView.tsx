import React, { useMemo, useState } from 'react';
import {
  Building2,
  Bus,
  Calculator,
  ChevronDown,
  ChevronRight,
  Coins,
  Download,
  FileSpreadsheet,
  Filter,
  Info,
  MapPin,
  RotateCcw,
  Search,
  Settings2,
  UserCheck,
  Users
} from 'lucide-react';
import {
  AgencyTransportTariff,
  PracticeAgency,
  Student,
  TeacherUser,
  TransportCalculationMode,
  UserRole
} from '../types';
import {
  buildDefaultTransportTariffs,
  computeTransportBudgetProjection,
  exportTransportBudgetToCSV,
  exportTransportBudgetToExcel,
  formatCOP,
  syncTariffsWithAgencies,
  TransportBudgetFilters
} from '../utils/transportVisits';

interface TransportVisitsViewProps {
  students: Student[];
  teachers: TeacherUser[];
  agencies: PracticeAgency[];
  tariffs: AgencyTransportTariff[];
  onUpdateTariffs: (nextTariffs: AgencyTransportTariff[]) => void;
  availableSemesters: string[];
  activeSemester: string;
  userRole: UserRole;
  onAddAuditLog: (
    action: string,
    category: 'CALIFICACION' | 'RUBRICA' | 'SEGURIDAD' | 'CORREO' | 'EXPORTACION' | 'ACCESO' | 'CONFIGURACION',
    details: string
  ) => void;
}

export const TransportVisitsView: React.FC<TransportVisitsViewProps> = ({
  students,
  teachers,
  agencies,
  tariffs,
  onUpdateTariffs,
  availableSemesters,
  activeSemester,
  userRole,
  onAddAuditLog
}) => {
  const canEditTariffs = userRole === 'COORDINADOR';

  const [activeSubTab, setActiveSubTab] = useState<'PROYECCION' | 'TARIFARIO'>(
    'PROYECCION'
  );
  const [semesterFilter, setSemesterFilter] = useState<string>(
    activeSemester || 'ALL'
  );
  const [teacherFilter, setTeacherFilter] = useState<string>('ALL');
  const [agencyFilter, setAgencyFilter] = useState<string>('ALL');
  const [calculationMode, setCalculationMode] =
    useState<TransportCalculationMode>('POR_AGENCIA');
  const [expandedTeacherIds, setExpandedTeacherIds] = useState<
    Record<string, boolean>
  >({});
  const [tariffSearch, setTariffSearch] = useState('');

  const syncedTariffs = useMemo(
    () => syncTariffsWithAgencies(tariffs, agencies),
    [tariffs, agencies]
  );

  const semesterOptions = useMemo(() => {
    const set = new Set<string>(availableSemesters || []);
    (students || []).forEach((s) => {
      if (s?.semester) set.add(s.semester);
    });
    return Array.from(set).sort().reverse();
  }, [availableSemesters, students]);

  const teacherOptions = useMemo(() => {
    return (teachers || [])
      .filter((t) => t?.id && t?.name)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [teachers]);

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

  const filters: TransportBudgetFilters = useMemo(
    () => ({
      semester: semesterFilter,
      teacherId: teacherFilter,
      agencyName: agencyFilter,
      calculationMode,
      visitsPerSemester: 2
    }),
    [semesterFilter, teacherFilter, agencyFilter, calculationMode]
  );

  const projection = useMemo(
    () =>
      computeTransportBudgetProjection(
        students,
        teachers,
        agencies,
        syncedTariffs,
        filters
      ),
    [students, teachers, agencies, syncedTariffs, filters]
  );

  const filteredTariffs = useMemo(() => {
    const q = tariffSearch.trim().toLowerCase();
    if (!q) return syncedTariffs;
    return syncedTariffs.filter(
      (t) =>
        t.agencyName.toLowerCase().includes(q) ||
        t.destinationZone.toLowerCase().includes(q) ||
        (t.observation || '').toLowerCase().includes(q)
    );
  }, [syncedTariffs, tariffSearch]);

  const toggleExpandTeacher = (teacherId: string) => {
    setExpandedTeacherIds((prev) => ({
      ...prev,
      [teacherId]: !prev[teacherId]
    }));
  };

  const handleTariffFieldChange = (
    agencyId: string,
    field: keyof AgencyTransportTariff,
    value: string | number
  ) => {
    const updated = syncedTariffs.map((t) => {
      if (t.agencyId !== agencyId) return t;
      return {
        ...t,
        [field]: value,
        updatedAt: new Date().toISOString().slice(0, 10)
      };
    });
    onUpdateTariffs(updated);
  };

  const handleResetTestTariffs = () => {
    const defaults = buildDefaultTransportTariffs(agencies);
    onUpdateTariffs(defaults);
    onAddAuditLog(
      'TARIFAS_TRANSPORTE_RESTABLECIDAS',
      'CONFIGURACION',
      'Se restablecieron las tarifas ficticias de prueba en Transporte Visitas.'
    );
  };

  const handleExportExcel = () => {
    const label = semesterFilter === 'ALL' ? 'Todos' : semesterFilter;
    exportTransportBudgetToExcel(projection, syncedTariffs, label);
    onAddAuditLog(
      'EXPORTACION_TRANSPORTE_XLSX',
      'EXPORTACION',
      `Exportación a Excel de proyección presupuestal Transporte Visitas (Periodo: ${label}).`
    );
  };

  const handleExportCSV = () => {
    const label = semesterFilter === 'ALL' ? 'Todos' : semesterFilter;
    exportTransportBudgetToCSV(projection, label);
    onAddAuditLog(
      'EXPORTACION_TRANSPORTE_CSV',
      'EXPORTACION',
      `Exportación a CSV de proyección presupuestal Transporte Visitas (Periodo: ${label}).`
    );
  };

  const hasActiveFilters =
    semesterFilter !== 'ALL' ||
    teacherFilter !== 'ALL' ||
    agencyFilter !== 'ALL';

  return (
    <div className="space-y-6 pb-8">
      {/* Encabezado */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-[#e6f3f7] text-[#007b99] border border-[#007b99]/20 shrink-0">
              <Bus className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  Transporte Visitas
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#fef5e6] text-[#9a5b00] border border-[#f39200]/30">
                  2 visitas / semestre
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-1">
                Parametrización de tarifas por agencia de práctica y proyección
                presupuestal semestral de visitas presenciales por docente
                asesor.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#007b99] hover:bg-[#006077] text-white shadow-xs transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Exportar Excel (.xlsx)
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Exportar CSV
            </button>
          </div>
        </div>

        {/* Subtabs */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveSubTab('PROYECCION')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeSubTab === 'PROYECCION'
                  ? 'bg-[#007b99] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Calculator className="w-3.5 h-3.5" />
              Proyección Presupuestal por Docente
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('TARIFARIO')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeSubTab === 'TARIFARIO'
                  ? 'bg-[#007b99] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Settings2 className="w-3.5 h-3.5" />
              Valores por Agencia de Práctica ({syncedTariffs.length})
            </button>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
            <Info className="w-3.5 h-3.5 text-[#007b99]" />
            Valores iniciales ficticios de prueba — editables por Coordinación
          </span>
        </div>
      </div>

      {activeSubTab === 'PROYECCION' ? (
        <>
          {/* Filtros Analíticos y Regla de Cálculo */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-[#007b99]" />
                Filtros y Parámetro de Cálculo
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSemesterFilter('ALL');
                    setTeacherFilter('ALL');
                    setAgencyFilter('ALL');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#007b99] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Limpiar filtros
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">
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
                <label className="text-xs font-semibold text-slate-600 mb-1 block">
                  Docente Asesor
                </label>
                <select
                  value={teacherFilter}
                  onChange={(e) => setTeacherFilter(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#007b99]/30 focus:border-[#007b99]"
                >
                  <option value="ALL">Todos los docentes</option>
                  {teacherOptions.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">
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
                <label className="text-xs font-semibold text-slate-600 mb-1 block">
                  Regla de Frecuencia (2 visitas)
                </label>
                <select
                  value={calculationMode}
                  onChange={(e) =>
                    setCalculationMode(
                      e.target.value as TransportCalculationMode
                    )
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#007b99]/30 focus:border-[#007b99]"
                >
                  <option value="POR_AGENCIA">
                    2 visitas por agencia asignada
                  </option>
                  <option value="POR_ESTUDIANTE">
                    2 visitas por cada estudiante
                  </option>
                </select>
              </div>
            </div>
          </div>

          {/* KPIs Presupuestales */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-[#007b99] shadow-sm p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Presupuesto Total Proyectado
                </span>
                <span className="p-2 rounded-lg bg-[#e6f3f7] text-[#007b99]">
                  <Coins className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 text-2xl sm:text-3xl font-bold text-[#006077] tabular-nums">
                {formatCOP(projection.totalBudget)}
              </div>
              <div className="mt-2 text-xs text-slate-500 flex items-center justify-between">
                <span>
                  {projection.uniqueAgenciesCount} agencias ·{' '}
                  {projection.totalStudentsCount} estudiantes activos
                </span>
                {projection.excludedDeferredCount > 0 && (
                  <span className="text-[#9a5b00] font-medium">
                    ({projection.excludedDeferredCount} aplaz.)
                  </span>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-[#f39200] shadow-sm p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Visitas Programadas
                </span>
                <span className="p-2 rounded-lg bg-[#fef5e6] text-[#f39200]">
                  <MapPin className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {projection.totalVisits}
              </div>
              <div className="mt-2 text-xs text-slate-500">
                Regla: {projection.visitsPerSemester} visitas semestrales{' '}
                {calculationMode === 'POR_AGENCIA'
                  ? 'por agencia única del docente'
                  : 'por estudiante asignado'}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 border-t-4 border-t-[#006077] shadow-sm p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Promedio por Docente Asesor
                </span>
                <span className="p-2 rounded-lg bg-[#e6f3f7] text-[#006077]">
                  <UserCheck className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                {formatCOP(projection.averagePerTeacher)}
              </div>
              <div className="mt-2 text-xs text-slate-500">
                Consolidado sobre {projection.teachersCount} docentes con
                asignación
              </div>
            </div>
          </div>

          {/* Tabla Desglosada por Docente Asesor */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Desglose Presupuestal por Docente Asesor
                </h2>
                <p className="text-xs text-slate-500">
                  Haz clic en un docente para consultar el detalle de agencias,
                  valor por visita, cantidad de visitas y subtotal.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#006077] text-white text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Docente Asesor</th>
                    <th className="py-3 px-4 text-center">Agencias</th>
                    <th className="py-3 px-4 text-center">Estudiantes</th>
                    <th className="py-3 px-4 text-center">Visitas Semestre</th>
                    <th className="py-3 px-4 text-right">Total Docente</th>
                    <th className="py-3 px-4 text-center">Detalle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {projection.teacherSummaries.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-10 text-center text-slate-500 text-sm"
                      >
                        No hay asignaciones activas para los filtros
                        seleccionados.
                      </td>
                    </tr>
                  ) : (
                    projection.teacherSummaries.map((teacher) => {
                      const isExpanded = Boolean(
                        expandedTeacherIds[teacher.teacherId]
                      );
                      return (
                        <React.Fragment key={teacher.teacherId}>
                          <tr
                            onClick={() =>
                              toggleExpandTeacher(teacher.teacherId)
                            }
                            className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                          >
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-slate-900">
                                {teacher.teacherName}
                              </div>
                              <div className="text-xs text-slate-500">
                                {teacher.teacherEmail}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-center font-semibold text-slate-700 tabular-nums">
                              {teacher.uniqueAgenciesCount}
                            </td>
                            <td className="py-3.5 px-4 text-center text-slate-600 tabular-nums">
                              {teacher.studentsCount}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#e6f3f7] text-[#007b99] tabular-nums">
                                {teacher.totalVisits} visitas
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right font-bold text-slate-900 tabular-nums">
                              {formatCOP(teacher.totalBudget)}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <button
                                type="button"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#007b99] hover:underline"
                              >
                                {isExpanded ? (
                                  <>
                                    <ChevronDown className="w-4 h-4" />
                                    Ocultar
                                  </>
                                ) : (
                                  <>
                                    <ChevronRight className="w-4 h-4" />
                                    Ver agencias
                                  </>
                                )}
                              </button>
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-slate-50/70">
                              <td colSpan={6} className="p-4">
                                <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                                  <table className="w-full text-left border-collapse text-xs">
                                    <thead>
                                      <tr className="bg-slate-100 text-slate-600 border-b border-slate-200 font-bold">
                                        <th className="py-2.5 px-3">
                                          Agencia de Práctica y Sector
                                        </th>
                                        <th className="py-2.5 px-3 text-center">
                                          Estudiantes
                                        </th>
                                        <th className="py-2.5 px-3 text-right">
                                          Valor Trayecto
                                        </th>
                                        <th className="py-2.5 px-3 text-center">
                                          Trayectos / Visita
                                        </th>
                                        <th className="py-2.5 px-3 text-right">
                                          Valor Visita
                                        </th>
                                        <th className="py-2.5 px-3 text-center">
                                          Visitas
                                        </th>
                                        <th className="py-2.5 px-3 text-right">
                                          Subtotal
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                      {teacher.agencies.map((ag) => (
                                        <tr
                                          key={`${teacher.teacherId}-${ag.agencyName}`}
                                        >
                                          <td className="py-2.5 px-3">
                                            <div className="font-semibold text-slate-800">
                                              {ag.agencyName}
                                            </div>
                                            <div className="text-[11px] text-slate-500">
                                              {ag.originPoint} →{' '}
                                              {ag.destinationZone}
                                              {ag.observation
                                                ? ` · ${ag.observation}`
                                                : ''}
                                            </div>
                                          </td>
                                          <td
                                            className="py-2.5 px-3 text-center font-semibold text-slate-700"
                                            title={ag.studentNames.join(', ')}
                                          >
                                            <span className="inline-flex items-center gap-1">
                                              <Users className="w-3 h-3 text-slate-400" />
                                              {ag.studentsCount}
                                            </span>
                                          </td>
                                          <td className="py-2.5 px-3 text-right tabular-nums text-slate-600">
                                            {formatCOP(ag.unitTripValue)}
                                          </td>
                                          <td className="py-2.5 px-3 text-center tabular-nums text-slate-600">
                                            {ag.tripsPerVisit}
                                          </td>
                                          <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-slate-800">
                                            {formatCOP(ag.valuePerVisit)}
                                          </td>
                                          <td className="py-2.5 px-3 text-center tabular-nums font-bold text-[#007b99]">
                                            {ag.visitsCount}
                                          </td>
                                          <td className="py-2.5 px-3 text-right tabular-nums font-bold text-slate-900">
                                            {formatCOP(ag.subtotal)}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </tbody>
                {projection.teacherSummaries.length > 0 && (
                  <tfoot>
                    <tr className="bg-[#006077] text-white font-bold text-sm">
                      <td className="py-3.5 px-4">GRAN TOTAL GENERAL</td>
                      <td className="py-3.5 px-4 text-center tabular-nums">
                        {projection.uniqueAgenciesCount}
                      </td>
                      <td className="py-3.5 px-4 text-center tabular-nums">
                        {projection.totalStudentsCount}
                      </td>
                      <td className="py-3.5 px-4 text-center tabular-nums">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/15 text-white">
                          {projection.totalVisits} visitas
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums text-base text-[#fef5e6]">
                        {formatCOP(projection.totalBudget)}
                      </td>
                      <td className="py-3.5 px-4" />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </>
      ) : (
        /* TAB 2: Tarifario Parametrizable "Valores por Agencia de Práctica" */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#007b99]" />
                Tarifario: Valores por Agencia de Práctica
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Los datos iniciales corresponden a valores ficticios de prueba.
                {canEditTariffs
                  ? ' Puedes editar directamente cada campo para parametrizar las tarifas oficiales.'
                  : ' Modo consulta (solo Coordinación de Prácticas puede modificar tarifas).'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tariffSearch}
                  onChange={(e) => setTariffSearch(e.target.value)}
                  placeholder="Buscar agencia o zona..."
                  className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#007b99]/30 focus:border-[#007b99]"
                />
              </div>

              {canEditTariffs && (
                <button
                  type="button"
                  onClick={handleResetTestTariffs}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restablecer valores de prueba
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#006077] text-white text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3 px-3">Agencia de Práctica</th>
                  <th className="py-3 px-3">Punto Inicial</th>
                  <th className="py-3 px-3">Sector / Destino</th>
                  <th className="py-3 px-3 text-right">Valor Trayecto</th>
                  <th className="py-3 px-3 text-center">N° Trayectos</th>
                  <th className="py-3 px-3 text-right">Valor Total Visita</th>
                  <th className="py-3 px-3">Observación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTariffs.map((row) => {
                  const totalPerVisit =
                    (row.unitTripValue || 0) * (row.tripsPerVisit || 0);
                  return (
                    <tr
                      key={row.agencyId}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-2.5 px-3 font-semibold text-slate-900 min-w-[210px]">
                        {row.agencyName}
                      </td>
                      <td className="py-2.5 px-3 min-w-[190px]">
                        <input
                          type="text"
                          disabled={!canEditTariffs}
                          value={row.originPoint}
                          onChange={(e) =>
                            handleTariffFieldChange(
                              row.agencyId,
                              'originPoint',
                              e.target.value
                            )
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:bg-slate-50 focus:outline-none focus:border-[#007b99]"
                        />
                      </td>
                      <td className="py-2.5 px-3 min-w-[170px]">
                        <input
                          type="text"
                          disabled={!canEditTariffs}
                          value={row.destinationZone}
                          onChange={(e) =>
                            handleTariffFieldChange(
                              row.agencyId,
                              'destinationZone',
                              e.target.value
                            )
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:bg-slate-50 focus:outline-none focus:border-[#007b99]"
                        />
                      </td>
                      <td className="py-2.5 px-3 w-32">
                        <input
                          type="number"
                          min={0}
                          step={500}
                          disabled={!canEditTariffs}
                          value={row.unitTripValue}
                          onChange={(e) =>
                            handleTariffFieldChange(
                              row.agencyId,
                              'unitTripValue',
                              Math.max(0, Number(e.target.value) || 0)
                            )
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-right font-mono font-semibold text-slate-800 disabled:bg-slate-50 focus:outline-none focus:border-[#007b99]"
                        />
                      </td>
                      <td className="py-2.5 px-3 w-24">
                        <input
                          type="number"
                          min={1}
                          max={6}
                          disabled={!canEditTariffs}
                          value={row.tripsPerVisit}
                          onChange={(e) =>
                            handleTariffFieldChange(
                              row.agencyId,
                              'tripsPerVisit',
                              Math.max(1, Number(e.target.value) || 1)
                            )
                          }
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-center font-mono font-semibold text-slate-800 disabled:bg-slate-50 focus:outline-none focus:border-[#007b99]"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-[#007b99] tabular-nums whitespace-nowrap">
                        {formatCOP(totalPerVisit)}
                      </td>
                      <td className="py-2.5 px-3 min-w-[180px]">
                        <input
                          type="text"
                          disabled={!canEditTariffs}
                          value={row.observation || ''}
                          onChange={(e) =>
                            handleTariffFieldChange(
                              row.agencyId,
                              'observation',
                              e.target.value
                            )
                          }
                          placeholder="Ej. Distancia, Riesgo..."
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:bg-slate-50 focus:outline-none focus:border-[#007b99]"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransportVisitsView;
