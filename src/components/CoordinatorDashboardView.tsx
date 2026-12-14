import React, { useState } from 'react';
import { 
  Building2, 
  Users, 
  Award, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  Download, 
  FileText, 
  FileSpreadsheet, 
  ShieldCheck, 
  Search, 
  Filter, 
  Calendar, 
  GraduationCap, 
  ChevronRight, 
  Clock, 
  Lock, 
  Unlock, 
  Send,
  Eye
} from 'lucide-react';
import { RubricCriterion, Student, StudentGrade, TeacherUser } from '../types';
import { calculateStudentResult, computeGroupStats } from '../utils/gradeCalculations';
import { generateConsolidatedMatrixPDF, generateStudentReportPDF, exportToCSV } from '../utils/pdfGenerator';
import { exportToExcel } from '../utils/excelExport';
import { FlowRubricsIcon, FlowRubricsGraphicElement } from './AmigoBrand';
import { PSYCHOLOGY_FIELDS, getPsychologyFieldInfo } from '../data/rubricData';

interface CoordinatorDashboardViewProps {
  students: Student[];
  criteria: RubricCriterion[];
  grades: Record<string, StudentGrade>;
  teachers: TeacherUser[];
  coordinatorName: string;
  onOpenStudentModal: (student: Student, readOnly?: boolean) => void;
  onOpenSemesterReport: () => void;
  onAddAuditLog: (action: string, category: any, details: string, severity?: any) => void;
  onNavigateTab?: (tab: any) => void;
  onOpenSemesterManager?: () => void;
  activeSemesterCode?: string;
}

export const CoordinatorDashboardView: React.FC<CoordinatorDashboardViewProps> = ({
  students,
  criteria,
  grades,
  teachers,
  coordinatorName,
  onOpenStudentModal,
  onOpenSemesterReport,
  onAddAuditLog,
  onNavigateTab,
  onOpenSemesterManager,
  activeSemesterCode = '2026-2'
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAgency, setSelectedAgency] = useState<string>('ALL');
  const [selectedField, setSelectedField] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [isCohortClosed, setIsCohortClosed] = useState(false);
  const [showCloseCohortModal, setShowCloseCohortModal] = useState(false);

  const stats = computeGroupStats(students, grades, criteria);
  const passRate = stats.totalStudents > 0 
    ? Math.round((stats.approvedCount / stats.totalStudents) * 100) 
    : 0;

  // Extract unique agencies
  const agencies: string[] = Array.from(new Set(students.map((s) => s.agency)));

  // Filter students
  const filteredStudents = students.filter((s) => {
    const studentResult = calculateStudentResult(s, grades[s.id], criteria);
    const studentField = s.psychologyField || s.agencyField || 'Clínica';
    const matchesSearch = 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.agency.toLowerCase().includes(searchQuery.toLowerCase()) ||
      studentField.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesAgency = selectedAgency === 'ALL' || s.agency === selectedAgency;
    const matchesField = selectedField === 'ALL' || studentField === selectedField;
    
    let matchesStatus = true;
    if (selectedStatus === 'COMPLETED') {
      matchesStatus = studentResult.isComplete;
    } else if (selectedStatus === 'PENDING') {
      matchesStatus = !studentResult.isComplete;
    } else if (selectedStatus === 'APPROVED') {
      matchesStatus = studentResult.finalScore >= 3.0 && studentResult.isComplete;
    } else if (selectedStatus === 'AT_RISK') {
      matchesStatus = studentResult.finalScore < 3.0 && studentResult.gradedCount > 0;
    }

    return matchesSearch && matchesAgency && matchesField && matchesStatus;
  });

  // Download Consolidated Matrix PDF
  const handleDownloadConsolidatedMatrix = () => {
    const doc = generateConsolidatedMatrixPDF(students, grades, criteria, '2026-2', coordinatorName);
    doc.save(`Matriz_Consolidada_Coordinacion_Practicas_2026-2.pdf`);
    onAddAuditLog(
      'DESCARGA_MATRIZ_COORDINACION_PDF',
      'EXPORTACION',
      `El Coordinador ${coordinatorName} descargó la matriz oficial de criterios y notas de la Rúbrica de Prácticas en PDF.`
    );
  };

  // Download Native Excel Workbook (.xlsx) with organized columns
  const handleDownloadCSV = () => {
    exportToExcel(students, grades, criteria, {
      academicTerm: activeSemesterCode,
      evaluatorName: coordinatorName,
      rubricTitle: 'Consolidado General de Prácticas'
    });
    onAddAuditLog(
      'EXPORTACION_EXCEL_COORDINADOR',
      'EXPORTACION',
      `El Coordinador ${coordinatorName} descargó el libro oficial de Excel (.xlsx) con columnas organizadas para el semestre ${activeSemesterCode}.`
    );
  };

  const handleConfirmCloseCohort = () => {
    setIsCohortClosed(true);
    setShowCloseCohortModal(false);
    onAddAuditLog(
      'CIERRE_OFICIAL_COHORTE_2026-2',
      'CALIFICACION',
      `El Coordinador General ${coordinatorName} ha cerrado y bloqueado oficialmente las calificaciones de la cohorte 2026-2 con firma digital institucional.`,
      'CRITICAL'
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* Header Profile Banner with Official Brand Colors */}
      <div className="bg-linear-to-r from-[#004e60] via-[#007b99] to-[#006077] text-white rounded-2xl p-5 sm:p-6 shadow-md relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-[#f39200]/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/25 flex items-center justify-center text-white shrink-0 p-1.5 shadow-xs">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/20 text-white font-bold border border-white/30">
                  Coordinación General de Prácticas
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#fef5e6] text-[#9a5b00] font-bold border border-[#f39200]/40 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#9a5b00]" /> Rúbrica de prácticas
                </span>
                {isCohortClosed && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#f39200] text-slate-950 font-bold flex items-center gap-1 shadow-xs">
                    <Lock className="w-3 h-3" /> Cohorte 2026-2 Cerrada y Avalada
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight mt-1.5">
                Centro de Coordinación y Supervisión de Prácticas
              </h1>
              <p className="text-xs text-white/80 mt-1 max-w-3xl leading-relaxed">
                Supervisión centralizada de la cohorte 2026-2. Monitoree el avance de evaluación de los docentes supervisores, la asignación de agencias de práctica, y emita las actas oficiales consolidadas.
              </p>
              <div className="flex items-center gap-4 mt-3 text-xs text-white/90 flex-wrap">
                <span>Coordinador: <strong className="text-white">{coordinatorName}</strong></span>
                <span>•</span>
                <span>Período: <strong className="text-white">2026-2</strong></span>
              </div>
            </div>
          </div>

          {/* Executive Action Buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0">
            {onOpenSemesterManager && (
              <button
                onClick={onOpenSemesterManager}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-[#007b99] text-xs font-bold shadow-md transition-colors cursor-pointer"
                title="Crear y administrar semestres académicos, con opción de aplicar y replicar las mismas rúbricas"
              >
                <Calendar className="w-4 h-4 text-[#007b99]" />
                <span>Gestión de Semestres y Rúbricas</span>
              </button>
            )}

            <button
              onClick={handleDownloadConsolidatedMatrix}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#f39200] hover:bg-[#d98200] text-slate-950 text-xs font-bold shadow-md transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4 text-slate-950" />
              <span>Descargar Matriz Consolidada PDF</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenSemesterReport}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-white" />
                <span>Informe Semestral</span>
              </button>
              <button
                onClick={handleDownloadCSV}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition-colors cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-white" />
                <span>CSV / Excel</span>
              </button>
            </div>
            {!isCohortClosed ? (
              <button
                onClick={() => setShowCloseCohortModal(true)}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/30 transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Cierre y Firma Digital de Cohorte</span>
              </button>
            ) : (
              <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fef5e6] text-[#d98200] text-xs font-semibold border border-[#f39200]/30">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#f39200]" />
                <span>Actas cerradas y avaladas</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Cohort KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-[#848585] text-xs mb-1">
            <span className="font-semibold">Practicantes</span>
            <Users className="w-4 h-4 text-[#007b99]" />
          </div>
          <div className="text-2xl font-black text-slate-900 tabular-nums-cell">{stats.totalStudents}</div>
          <div className="text-[11px] text-[#848585] mt-1">Cohorte 2026-2 activa</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-[#848585] text-xs mb-1">
            <span className="font-semibold">Avance Docente</span>
            <CheckCircle2 className="w-4 h-4 text-[#007b99]" />
          </div>
          <div className="text-2xl font-black text-[#007b99] tabular-nums-cell">
            {stats.fullyEvaluatedCount} / {stats.totalStudents}
          </div>
          <div className="text-[11px] text-[#848585] mt-1">
            {Math.round((stats.fullyEvaluatedCount / stats.totalStudents) * 100)}% evaluados
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-[#848585] text-xs mb-1">
            <span className="font-semibold">Promedio General</span>
            <TrendingUp className="w-4 h-4 text-[#007b99]" />
          </div>
          <div className="text-2xl font-black text-slate-900 tabular-nums-cell">
            {stats.classAverage.toFixed(1)} <span className="text-xs text-[#848585] font-normal">/ 5.0</span>
          </div>
          <div className="text-[11px] text-[#848585] mt-1">
            Rango: {stats.lowestGrade.toFixed(1)} - {stats.highestGrade.toFixed(1)}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between text-[#848585] text-xs mb-1">
            <span className="font-semibold">Aprobación</span>
            <Award className="w-4 h-4 text-[#f39200]" />
          </div>
          <div className="text-2xl font-black text-[#9a5b00] tabular-nums-cell">{passRate}%</div>
          <div className="text-[11px] text-[#848585] mt-1">
            {stats.approvedCount} aprobados • {stats.reprovedCount} en riesgo
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-[#848585] text-xs mb-1">
            <span className="font-semibold">Agencias Vinculadas</span>
            <Building2 className="w-4 h-4 text-[#007b99]" />
          </div>
          <div className="text-2xl font-black text-[#007b99]">{agencies.length}</div>
          <div className="text-[11px] text-[#848585] mt-1">Centros de práctica</div>
        </div>
      </div>

      {/* Coordinator Administrative Command Shortcuts */}
      {onNavigateTab && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div 
            onClick={() => onNavigateTab('rubric_editor')}
            className="p-5 rounded-2xl bg-linear-to-br from-[#e6f4f7] to-white border border-[#007b99]/30 hover:border-[#007b99] shadow-xs cursor-pointer transition-all hover:shadow-md group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#007b99] text-white">
                Gestión Curricular • Super Admin
              </span>
              <ChevronRight className="w-4 h-4 text-[#007b99] group-hover:translate-x-1 transition-transform" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 mt-2 flex items-center gap-2">
              <Award className="w-4 h-4 text-[#007b99]" />
              <span>Diseñador de Rúbricas y Escala de Valoración</span>
            </h3>
            <p className="text-xs text-[#848585] mt-1 leading-relaxed">
              Cree nuevas rúbricas para todos los productos de práctica, configure ponderaciones (100%), descriptores cualitativos para los niveles y ajuste la escala de valoración institucional.
            </p>
          </div>

          <div 
            onClick={() => onNavigateTab('teachers_admin')}
            className="p-5 rounded-2xl bg-linear-to-br from-[#fef5e6] to-white border border-[#f39200]/30 hover:border-[#f39200] shadow-xs cursor-pointer transition-all hover:shadow-md group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#f39200] text-white">
                Asignaciones y Roles
              </span>
              <ChevronRight className="w-4 h-4 text-[#f39200] group-hover:translate-x-1 transition-transform" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 mt-2 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#f39200]" />
              <span>Docentes, Practicantes y Agencias de Práctica</span>
            </h3>
            <p className="text-xs text-[#848585] mt-1 leading-relaxed">
              Administre la nómina docente, asigne estudiantes a cada profesor supervisor y actualice los centros y campos de práctica formativa.
            </p>
          </div>
        </div>
      )}

      {/* Cohort Student Registry Table with Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Table Filters Bar */}
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Filtrar por estudiante, código o agencia..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-hidden focus:border-[#007b99]"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs">
            <select
              value={selectedField}
              onChange={(e) => setSelectedField(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 cursor-pointer font-medium"
            >
              <option value="ALL">Todos los Ámbitos (7)</option>
              {PSYCHOLOGY_FIELDS.map((f) => (
                <option key={f.id} value={f.id}>Psicología {f.id}</option>
              ))}
            </select>

            <select
              value={selectedAgency}
              onChange={(e) => setSelectedAgency(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 cursor-pointer"
            >
              <option value="ALL">Todas las Agencias ({agencies.length})</option>
              {agencies.map((agency) => (
                <option key={agency} value={agency}>{agency}</option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 cursor-pointer"
            >
              <option value="ALL">Todos los Estados</option>
              <option value="COMPLETED">100% Calificados</option>
              <option value="PENDING">Pendientes de Evaluación</option>
              <option value="APPROVED">Aprobados (&gt;= 3.0)</option>
              <option value="AT_RISK">En Riesgo (&lt; 3.0)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <th className="p-3 w-10 text-center">#</th>
                <th className="p-3">Practicante</th>
                <th className="p-3">Agencia de Práctica</th>
                <th className="p-3">Docente Evaluador</th>
                <th className="p-3 text-center">Progreso Rúbrica</th>
                <th className="p-3 text-center">Nota Final</th>
                <th className="p-3 text-center">Nivel Cualitativo</th>
                <th className="p-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    No se hallaron registros que coincidan con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s, idx) => {
                  const res = calculateStudentResult(s, grades[s.id], criteria);
                  const teacher = teachers.find(t => t.id === s.assignedTeacherId);

                  return (
                    <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3 text-center text-[#848585] font-mono">{idx + 1}</td>
                      <td className="p-3">
                        <span className="font-bold text-slate-900 block">{s.name}</span>
                        <span className="text-[11px] text-[#848585] font-mono">{s.code}</span>
                      </td>
                      <td className="p-3">
                        <span className="font-semibold text-slate-800 block truncate max-w-[200px]" title={s.agency}>
                          {s.agency}
                        </span>
                        <div className="mt-0.5">
                          {(() => {
                            const pInfo = getPsychologyFieldInfo(s.psychologyField || s.agencyField);
                            return (
                              <span 
                                title={pInfo.description}
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold border ${pInfo.badgeBg} ${pInfo.badgeText} ${pInfo.borderColor}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${pInfo.dotColor}`}></span>
                                {pInfo.label}
                              </span>
                            );
                          })()}
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="font-semibold text-slate-700 block truncate max-w-[170px]">
                          {teacher ? teacher.name : (s.supervisor || 'Olga Lucila Guarín')}
                        </span>
                        <span className="text-[10px] text-[#848585]">Supervisión</span>
                      </td>
                      <td className="p-3 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <div className="w-16 h-2 rounded-full bg-slate-200 overflow-hidden">
                            <div 
                              className={`h-full ${res.isComplete ? 'bg-[#007b99]' : 'bg-[#f39200]'}`}
                              style={{ width: `${(res.gradedCount / res.totalCriteria) * 100}%` }}
                            />
                          </div>
                          <span className="text-[11px] text-[#848585] font-mono">
                            {res.gradedCount}/{res.totalCriteria}
                          </span>
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                          res.finalScore >= 4.0
                            ? 'bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/30'
                            : res.finalScore >= 3.0
                            ? 'bg-blue-100 text-blue-800 border border-blue-300'
                            : 'bg-rose-100 text-rose-800 border border-rose-300'
                        }`}>
                          {res.finalScore.toFixed(1)}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${res.performanceLevel.bgColor} ${res.performanceLevel.color}`}>
                          {res.performanceLevel.shortLabel}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => onOpenStudentModal(s, true)}
                            className="p-1.5 rounded-md text-[#007b99] hover:bg-[#e6f4f7] border border-[#007b99]/30 transition-colors cursor-pointer"
                            title="Ver desglose cualitativo de la rúbrica"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              const doc = generateStudentReportPDF(s, grades[s.id], criteria, coordinatorName);
                              doc.save(`Reporte_Oficial_${s.code}_${s.name.replace(/\s+/g, '_')}.pdf`);
                            }}
                            className="p-1.5 rounded-md text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                            title="Descargar informe valorativo oficial en PDF"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Close Cohort Verification */}
      {showCloseCohortModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-[#fef5e6] text-[#f39200] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-base font-bold text-slate-900">
                Confirmar Cierre y Firma Oficial de Cohorte 2026-2
              </h3>
              <p className="text-xs text-[#848585] mt-1 leading-relaxed">
                Al confirmar, la cohorte quedará formalmente asentada ante la Coordinación de Prácticas. Las calificaciones se congelarán para efectos de registro académico.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setShowCloseCohortModal(false)}
                className="flex-1 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmCloseCohort}
                className="flex-1 py-2 rounded-xl text-xs font-bold text-white bg-[#007b99] hover:bg-[#006077] transition-colors cursor-pointer shadow-md"
              >
                Cerrar y Firmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
