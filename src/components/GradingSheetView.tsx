import React, { useState, useMemo } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  Search, 
  FileDown, 
  CheckCircle2, 
  Clock, 
  Send, 
  FileText,
  Lock,
  Mail,
  Building,
  Check,
  ClipboardCheck,
  UserCheck,
  Users,
  Cloud,
  LayoutGrid,
  Table2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { 
  RubricCriterion, 
  ScaleLevelId, 
  Student, 
  StudentGrade, 
  UserRole,
  StudentEmailMessage,
  TeacherUser
} from '../types';
import { SCALE_LEVELS, PSYCHOLOGY_FIELDS, getPsychologyFieldInfo } from '../data/rubricData';
import { 
  calculateStudentResult, 
  computeGroupStats 
} from '../utils/gradeCalculations';
import { generateStudentReportPDF, generateConsolidatedMatrixPDF, exportToCSV } from '../utils/pdfGenerator';
import { exportToExcel, generateExcelWorkbookBlob } from '../utils/excelExport';
import { findOrCreateDriveFolder, uploadFileToDrive } from '../services/googleWorkspace';
import { SendRubricEmailModal } from './SendRubricEmailModal';
import { FlowRubricsIcon, FlowRubricsGraphicElement } from './AmigoBrand';

interface GradingSheetViewProps {
  students: Student[];
  criteria: RubricCriterion[];
  grades: Record<string, StudentGrade>;
  onUpdateGrade: (studentId: string, criterionId: string, levelId: ScaleLevelId) => void;
  onOpenStudentModal: (student: Student) => void;
  onAddAuditLog: (action: string, category: any, details: string) => void;
  currentEvaluatorName?: string;
  currentTeacher?: TeacherUser;
  userRole?: UserRole;
  onSendStudentEmail?: (studentId: string, customEmail?: string) => void;
  onUpdateStudentEmail?: (studentId: string, newEmail: string) => void;
  activeRubricName?: string;
  studentEmails?: StudentEmailMessage[];
}

export const GradingSheetView: React.FC<GradingSheetViewProps> = ({
  students,
  criteria,
  grades,
  onUpdateGrade,
  onOpenStudentModal,
  onAddAuditLog,
  currentEvaluatorName = 'Dra. Olga Lucila Guarín Becerra',
  currentTeacher,
  userRole = 'DOCENTE_EVALUADOR',
  onSendStudentEmail,
  onUpdateStudentEmail,
  activeRubricName = 'Rúbrica de Prácticas',
  studentEmails = []
}) => {
  const isReadOnly = userRole === 'ESTUDIANTE';
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'COMPLETED' | 'PENDING'>('ALL');
  const [fieldFilter, setFieldFilter] = useState<string>('ALL');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [emailModalStudent, setEmailModalStudent] = useState<Student | null>(null);
  const [isUploadingToDrive, setIsUploadingToDrive] = useState<boolean>(false);
  const [driveFeedback, setDriveFeedback] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'CARDS' | 'TABLE'>('CARDS');
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Filter students
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const studentField = s.psychologyField || s.agencyField || 'Clínica';
      const matchesField = fieldFilter === 'ALL' || studentField === fieldFilter;

      const matchesSearch = 
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.agency.toLowerCase().includes(searchQuery.toLowerCase()) ||
        studentField.toLowerCase().includes(searchQuery.toLowerCase());

      const res = calculateStudentResult(s, grades[s.id], criteria);
      if (filterStatus === 'COMPLETED') return matchesField && matchesSearch && res.isComplete;
      if (filterStatus === 'PENDING') return matchesField && matchesSearch && !res.isComplete;
      return matchesField && matchesSearch;
    });
  }, [students, searchQuery, filterStatus, fieldFilter, grades, criteria]);

  // Compute group stats for the RESULTADO GRUPAL table
  const groupStats = useMemo(() => {
    return computeGroupStats(students, grades, criteria);
  }, [students, grades, criteria]);

  // Handle direct PDF download
  const handleDownloadPDF = (student: Student) => {
    setDownloadingId(student.id);
    setTimeout(() => {
      try {
        const doc = generateStudentReportPDF(student, grades[student.id], criteria, currentEvaluatorName);
        doc.save(`Reporte_Practica_${student.code}_${student.name.replace(/\s+/g, '_')}.pdf`);
        onAddAuditLog(
          'DESCARGA_PDF_REPORTE',
          'EXPORTACION',
          `Reporte PDF generado y descargado para ${student.name} (${student.code}).`
        );
      } catch (err) {
        console.error('Error generating PDF:', err);
      } finally {
        setDownloadingId(null);
      }
    }, 200);
  };

  // Handle Native Excel (.xlsx) Export with organized columns
  const handleExportExcel = () => {
    exportToExcel(students, grades, criteria, {
      academicTerm: '2026-2',
      evaluatorName: currentEvaluatorName,
      rubricTitle: 'Rúbrica de Prácticas'
    });
    onAddAuditLog(
      'EXPORTACION_EXCEL_XLSX',
      'EXPORTACION',
      'Matriz completa de calificaciones exportada en formato Excel (.xlsx) con celdas y datos organizados en columnas individuales.'
    );
  };

  // Handle direct save to Google Drive
  const handleSaveToDrive = async () => {
    setIsUploadingToDrive(true);
    setDriveFeedback(null);
    try {
      const blob = generateExcelWorkbookBlob(students, grades, criteria, {
        academicTerm: '2026-2',
        evaluatorName: currentEvaluatorName,
        rubricTitle: 'Rúbrica de Prácticas'
      });
      const folder = await findOrCreateDriveFolder('FlowRubrics - Evaluaciones');
      const fileName = `Matriz_Calificaciones_${new Date().toISOString().slice(0, 10)}.xlsx`;
      const uploaded = await uploadFileToDrive(
        fileName,
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        blob,
        folder.id
      );
      onAddAuditLog(
        'GUARDADO_MATRIZ_DRIVE',
        'EXPORTACION',
        `Matriz de calificaciones guardada exitosamente en Google Drive (ID: ${uploaded.id}).`
      );
      setDriveFeedback('¡Guardado exitoso en Google Drive!');
      setTimeout(() => setDriveFeedback(null), 3500);
    } catch (err: any) {
      console.error('Error saving to drive:', err);
      alert(`Error guardando en Google Drive: ${err.message || err}`);
    } finally {
      setIsUploadingToDrive(false);
    }
  };

  // Handle Consolidated PDF Export (All criteria + all students with highlighted final grade)
  const handleDownloadConsolidatedPDF = () => {
    try {
      const doc = generateConsolidatedMatrixPDF(students, grades, criteria, '2026-2', currentEvaluatorName);
      doc.save(`Matriz_Consolidada_Rubrica_Practicas_${new Date().toISOString().slice(0, 10)}.pdf`);
      onAddAuditLog(
        'DESCARGA_MATRIZ_CONSOLIDADA_PDF',
        'EXPORTACION',
        'Matriz consolidada con todos los criterios y notas finales de cada estudiante descargada en PDF de Rúbrica de Prácticas.'
      );
    } catch (err) {
      console.error('Error generating consolidated matrix PDF:', err);
    }
  };

  // Color helper for dropdown option
  const getDropdownClass = (levelId: ScaleLevelId) => {
    switch (levelId) {
      case 'EXCELLENT':
        return 'bg-[#e6f4f7] text-[#007b99] border-[#007b99]/40 font-bold';
      case 'OUTSTANDING':
        return 'bg-teal-50 text-teal-900 border-teal-300 font-medium';
      case 'GOOD':
        return 'bg-blue-50 text-blue-900 border-blue-300 font-medium';
      case 'ACCEPTABLE':
        return 'bg-[#fef5e6] text-[#d98200] border-[#f39200]/40 font-bold';
      case 'INSUFFICIENT':
        return 'bg-orange-50 text-orange-900 border-orange-300 font-medium';
      case 'DEFICIENT':
        return 'bg-rose-50 text-rose-900 border-rose-300 font-medium';
      case 'VERY_DEFICIENT':
        return 'bg-red-50 text-red-900 border-red-300 font-medium';
      case 'FAIL':
        return 'bg-stone-100 text-stone-900 border-stone-300 font-medium';
      default:
        return 'bg-white text-slate-400 border-slate-200';
    }
  };

  return (
    <div className="w-full space-y-5">
      {/* Read-Only Notice for Students */}
      {isReadOnly && (
        <div className="bg-[#fef5e6] border border-[#f39200]/40 rounded-xl p-3.5 flex items-center justify-between gap-3 text-[#d98200] text-xs">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#f39200] shrink-0" />
            <span className="text-slate-800">
              <strong className="text-[#d98200]">Modo Estudiante (Solo Lectura):</strong> Estás visualizando la sábana de notas en modo consulta. La asignación de calificaciones está reservada a los docentes evaluadores y al coordinador de prácticas.
            </span>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#f39200] text-white shrink-0">
            Edición Bloqueada
          </span>
        </div>
      )}

      {/* Teacher Assigned Scope Banner */}
      {userRole !== 'COORDINADOR' && !isReadOnly && (
        <div className="bg-[#e6f4f7] border border-[#007b99]/30 rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <UserCheck className="w-4 h-4 text-[#007b99] shrink-0" />
            <span className="text-slate-800">
              <strong>Grupo Asignado ({currentEvaluatorName}):</strong> Mostrando exclusivamente sus {students.length} practicante{students.length === 1 ? '' : 's'} asignado{students.length === 1 ? '' : 's'} para calificación y seguimiento académico.
            </span>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#007b99] text-white shrink-0">
            {students.length} Asignado{students.length === 1 ? '' : 's'}
          </span>
        </div>
      )}

      {/* Top Banner & Control Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#007b99] text-white flex items-center justify-center shrink-0 p-1">
              <ClipboardCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>Rúbrica de prácticas</span>
              </h2>
              <p className="text-xs text-[#848585] mt-0.5">
                Evaluación por estudiante y criterio con cálculo ponderado automático (Escala 0.0 a 5.0).
              </p>
            </div>
          </div>

          {/* Quick Metrics Pills & Consolidated Export Menu */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5 border border-slate-200 tabular-nums-cell">
              <span className="w-2 h-2 rounded-full bg-[#007b99]"></span>
              <span>Evaluados: <strong>{groupStats.fullyEvaluatedCount} / {groupStats.totalStudents}</strong></span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-[#e6f4f7] text-[#007b99] text-xs font-semibold flex items-center gap-1.5 border border-[#007b99]/30 tabular-nums-cell">
              <span>Promedio Grupo: <strong>{groupStats.classAverage.toFixed(1)} / 5.0</strong></span>
            </div>

            <button
              type="button"
              onClick={handleExportExcel}
              title="Descargar matriz en Excel (.xlsx) con celdas y columnas organizadas"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-white" />
              <span>Exportar Excel (.xlsx)</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowExportMenu((prev) => !prev)}
                aria-expanded={showExportMenu}
                aria-haspopup="menu"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-600" />
                <span>Más opciones</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {showExportMenu && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setShowExportMenu(false)} />
                  <div
                    role="menu"
                    className="absolute right-0 mt-1.5 w-60 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-30"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setShowExportMenu(false);
                        handleDownloadConsolidatedPDF();
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-[#007b99]" />
                      <span>Descargar Matriz PDF</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      disabled={isUploadingToDrive}
                      onClick={() => {
                        setShowExportMenu(false);
                        handleSaveToDrive();
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Cloud className={`w-4 h-4 text-blue-600 ${isUploadingToDrive ? 'animate-spin' : ''}`} />
                      <span>{isUploadingToDrive ? 'Guardando en Drive...' : 'Guardar en Google Drive'}</span>
                    </button>
                  </div>
                </>
              )}
            </div>

            {driveFeedback && (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-[11px] animate-in fade-in flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                {driveFeedback}
              </span>
            )}
          </div>
        </div>

        {/* Filters and Search */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar por practicante, código o agencia..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:border-[#007b99] focus:ring-1 focus:ring-[#007b99] bg-slate-50/50"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Ámbito Filter Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-[#848585] font-medium">Ámbito:</span>
              <select
                value={fieldFilter}
                onChange={(e) => setFieldFilter(e.target.value)}
                className="text-xs py-1 px-2.5 rounded-lg border border-slate-200 bg-white font-semibold text-slate-800 focus:outline-hidden focus:border-[#007b99] cursor-pointer"
              >
                <option value="ALL">Todos los ámbitos (7)</option>
                {PSYCHOLOGY_FIELDS.map((f) => (
                  <option key={f.id} value={f.id}>
                    Psicología {f.id}
                  </option>
                ))}
              </select>
            </div>

            <span className="text-xs text-[#848585] font-medium ml-1">Estado:</span>
            <button
              onClick={() => setFilterStatus('ALL')}
              className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                filterStatus === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Todos ({students.length})
            </button>
            <button
              onClick={() => setFilterStatus('COMPLETED')}
              className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                filterStatus === 'COMPLETED'
                  ? 'bg-[#007b99] text-white'
                  : 'bg-[#e6f4f7] text-[#007b99] hover:bg-[#d8eef3]'
              }`}
            >
              Completos ({groupStats.fullyEvaluatedCount})
            </button>
            <button
              onClick={() => setFilterStatus('PENDING')}
              className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                filterStatus === 'PENDING'
                  ? 'bg-[#f39200] text-slate-950 font-bold'
                  : 'bg-[#fef5e6] text-[#9a5b00] hover:bg-[#fdeece]'
              }`}
            >
              Pendientes ({groupStats.totalStudents - groupStats.fullyEvaluatedCount})
            </button>

            {(searchQuery || filterStatus !== 'ALL' || fieldFilter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilterStatus('ALL');
                  setFieldFilter('ALL');
                }}
                className="px-2.5 py-1 text-xs rounded-md font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Limpiar filtros
              </button>
            )}

            {/* View Mode Toggle (Mobile only) */}
            <div className="flex md:hidden items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 ml-auto">
              <button
                type="button"
                onClick={() => setMobileView('CARDS')}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mobileView === 'CARDS'
                    ? 'bg-white text-[#007b99] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Tarjetas</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileView('TABLE')}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  mobileView === 'TABLE'
                    ? 'bg-white text-[#007b99] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Tabla</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Card View (Optimized for touch screens & mobile phones) */}
      {mobileView === 'CARDS' && (
        <div className="md:hidden space-y-3">
          {filteredStudents.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
              <Users className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="font-semibold text-sm text-slate-700">
                {students.length === 0
                  ? `No tienes practicantes asignados a tu cuenta (${currentEvaluatorName}).`
                  : 'No se encontraron practicantes con los filtros o búsqueda aplicada.'}
              </p>
              <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                {students.length === 0
                  ? 'La coordinación de prácticas puede asignarte estudiantes desde el módulo de administración.'
                  : 'Intenta limpiar el buscador o restablecer el filtro de ámbito y estado.'}
              </p>
            </div>
          ) : (
            filteredStudents.map((student, sIdx) => {
              const studentGrade = grades[student.id];
              const result = calculateStudentResult(student, studentGrade, criteria);
              const isSent = studentEmails.some(m => m.studentId === student.id);
              const pInfo = getPsychologyFieldInfo(student.psychologyField || student.agencyField);
              const isExpanded = expandedStudentId === student.id;

              return (
                <div 
                  key={student.id} 
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3 transition-shadow hover:shadow-md"
                >
                  {/* Card Header: Index, Name, Code & Score */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {sIdx + 1}
                      </span>
                      <div className="min-w-0">
                        <button
                          onClick={() => onOpenStudentModal(student)}
                          className="font-bold text-slate-900 text-sm hover:text-[#007b99] text-left block leading-tight truncate cursor-pointer"
                          title="Abrir rúbrica detallada de evaluación"
                        >
                          {student.name}
                        </button>
                        <span className="text-[11px] text-slate-500 font-mono block mt-0.5">
                          Cód: {student.code}
                        </span>
                      </div>
                    </div>

                    {/* Final Grade Badge */}
                    <div className="text-right shrink-0">
                      <span
                        className={`text-sm font-bold px-2.5 py-1 rounded-lg font-mono inline-block ${
                          result.gradedCount === 0
                            ? 'bg-slate-100 text-slate-500 border border-slate-200'
                            : result.finalScore >= 4.0
                            ? 'bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/40'
                            : result.finalScore >= 3.0
                            ? 'bg-blue-100 text-blue-800 border border-blue-300'
                            : 'bg-rose-100 text-rose-800 border border-rose-300'
                        }`}
                      >
                        {result.finalScore.toFixed(1)}
                      </span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">
                        {result.isComplete ? 'Completada' : `${result.gradedCount}/${result.totalCriteria} calif.`}
                      </span>
                    </div>
                  </div>

                  {/* Agency & Psychology Field */}
                  <div className="space-y-1.5 pt-1 border-t border-slate-100 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-700">
                      <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate font-medium">{student.agency}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span 
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${pInfo.badgeBg} ${pInfo.badgeText} ${pInfo.borderColor}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${pInfo.dotColor}`}></span>
                        {pInfo.label}
                      </span>

                      {/* Progress bar pill */}
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                        <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all ${
                              result.isComplete ? 'bg-emerald-500' : 'bg-[#007b99]'
                            }`}
                            style={{ width: `${(result.gradedCount / result.totalCriteria) * 100}%` }}
                          />
                        </div>
                        <span className="font-semibold">{Math.round((result.gradedCount / result.totalCriteria) * 100)}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons Row */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => onOpenStudentModal(student)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#007b99] hover:bg-[#006077] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    >
                      <ClipboardCheck className="w-4 h-4" />
                      <span>Evaluar Rúbrica</span>
                    </button>

                    <button
                      onClick={() => setExpandedStudentId(isExpanded ? null : student.id)}
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium transition-colors flex items-center gap-1 cursor-pointer"
                      title={isExpanded ? 'Ocultar criterios' : 'Ver y calificar 9 criterios aquí'}
                    >
                      <span className="text-[11px] font-medium hidden xs:inline">{isExpanded ? 'Ocultar' : 'Criterios'}</span>
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    <button
                      onClick={() => handleDownloadPDF(student)}
                      disabled={downloadingId === student.id}
                      className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                      title="Descargar boletín oficial en PDF"
                    >
                      <FileDown className="w-4 h-4 text-slate-600" />
                    </button>

                    <button
                      onClick={() => setEmailModalStudent(student)}
                      className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                        isSent
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                      title={isSent ? 'Rúbrica enviada por correo' : 'Enviar rúbrica por correo institucional'}
                    >
                      <Send className={`w-4 h-4 ${isSent ? 'text-emerald-600' : 'text-slate-600'}`} />
                    </button>
                  </div>

                  {/* Expandable Inline Criteria Accordion */}
                  {isExpanded && (
                    <div className="pt-2 border-t border-slate-200 space-y-2 animate-in fade-in duration-200">
                      <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                        Desglose de los 9 Criterios de Evaluación
                      </p>
                      <div className="space-y-2">
                        {criteria.map((crit, cIdx) => {
                          const currentLevelId = studentGrade?.evaluations?.[crit.id] || 'UNGRADED';
                          return (
                            <div key={crit.id} className="p-2 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-bold text-[#007b99]">
                                  C{cIdx + 1}: {crit.shortName}
                                </span>
                                <span className="text-slate-500 text-[10px] font-mono">
                                  Peso: {crit.weightPercent}%
                                </span>
                              </div>
                              <select
                                disabled={isReadOnly}
                                value={currentLevelId}
                                onChange={(e) => {
                                  const newLevel = e.target.value as ScaleLevelId;
                                  onUpdateGrade(student.id, crit.id, newLevel);
                                  onAddAuditLog(
                                    'CALIFICACION_ACTUALIZADA',
                                    'CALIFICACION',
                                    `Nota cambiada para ${student.name} en criterio "${crit.shortName}": ${newLevel}`
                                  );
                                }}
                                className={`w-full text-xs py-2 px-2.5 rounded-lg border font-medium focus:ring-1 focus:ring-[#007b99] focus:outline-hidden ${
                                  isReadOnly ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'
                                } ${getDropdownClass(currentLevelId)}`}
                              >
                                <option value="UNGRADED">SIN CALIFICAR</option>
                                {SCALE_LEVELS.map((lvl) => (
                                  <option key={lvl.id} value={lvl.id}>
                                    {lvl.label} ({lvl.points.toFixed(1)})
                                  </option>
                                ))}
                              </select>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Main Interactive Grading Sheet Table */}
      <div className={`bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden ${
        mobileView === 'CARDS' ? 'hidden md:block' : 'block'
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[1100px]">
            <thead>
              {/* Row 1: Header Category Groupings */}
              <tr className="bg-slate-800 text-white border-b border-slate-700">
                <th colSpan={3} className="md:sticky md:left-0 z-20 p-3 font-semibold text-[11px] uppercase tracking-wider border-r border-slate-700 bg-slate-900 md:shadow-[4px_0_8px_-2px_rgba(0,0,0,0.25)]">
                  <div className="flex items-center gap-2">
                    <FlowRubricsIcon size={16} className="text-white drop-shadow-xs" />
                    <span>Datos del Practicante</span>
                  </div>
                </th>
                <th colSpan={criteria.length} className="p-3 font-semibold text-[11px] uppercase tracking-wider text-center border-r border-slate-700 bg-[#006077]">
                  Criterios de Evaluación y Desempeño (Escala Oficial 0.0 - 5.0)
                </th>
                <th className="md:sticky md:right-28 z-20 p-3 font-semibold text-[11px] uppercase tracking-wider text-center bg-slate-900 border-l border-slate-700 md:shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.25)]">
                  Definitiva
                </th>
                <th className="md:sticky md:right-0 z-20 p-3 font-semibold text-[11px] uppercase tracking-wider text-center bg-slate-900">
                  Acciones
                </th>
              </tr>

              {/* Row 2: Columns Headers */}
              <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                <th className="md:sticky md:left-0 z-20 w-12 min-w-[48px] max-w-[48px] p-2.5 font-bold text-center border-r border-slate-200 bg-slate-100">
                  #
                </th>
                <th className="md:sticky md:left-12 z-20 w-52 min-w-[208px] max-w-[208px] p-2.5 font-bold border-r border-slate-200 bg-slate-100">
                  Nombre del Estudiante
                </th>
                <th className="md:sticky md:left-[256px] z-20 w-56 min-w-[224px] max-w-[224px] p-2.5 font-bold border-r border-slate-300 bg-slate-100 md:shadow-[4px_0_8px_-2px_rgba(0,0,0,0.1)]">
                  Agencia de Práctica
                </th>

                {/* Criteria Column Headers with Weights */}
                {criteria.map((crit, idx) => (
                  <th key={crit.id} className="p-2.5 font-bold min-w-[150px] border-r border-slate-200 text-center">
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] uppercase tracking-wider text-[#007b99] font-bold">
                        Criterio {idx + 1}
                      </span>
                      <span className="font-semibold text-slate-800 line-clamp-1" title={crit.name}>
                        {crit.shortName}
                      </span>
                      <span className="mt-0.5 text-[10px] px-1.5 py-0.2 rounded bg-white text-slate-600 border border-slate-300 font-mono">
                        Peso: {crit.weightPercent}%
                      </span>
                    </div>
                  </th>
                ))}

                <th className="md:sticky md:right-28 z-20 w-28 min-w-[112px] max-w-[112px] p-2.5 font-bold text-center border-l border-r border-slate-300 bg-slate-200 md:shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.1)]">
                  Nota Final
                </th>
                <th className="md:sticky md:right-0 z-20 w-28 min-w-[112px] max-w-[112px] p-2.5 font-bold text-center bg-slate-100">
                  Opciones
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={criteria.length + 5} className="p-10 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Users className="w-8 h-8 text-slate-400" />
                      <p className="font-semibold text-sm text-slate-700">
                        {students.length === 0
                          ? `No tienes practicantes asignados a tu cuenta (${currentEvaluatorName}).`
                          : 'No se encontraron practicantes con los filtros o búsqueda aplicada.'}
                      </p>
                      <p className="text-xs text-slate-400 max-w-md">
                        {students.length === 0
                          ? 'La coordinación de prácticas puede asignarte estudiantes desde el módulo de administración.'
                          : 'Intenta limpiar el buscador o restablecer el filtro de ámbito y estado.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, sIdx) => {
                  const studentGrade = grades[student.id];
                  const result = calculateStudentResult(student, studentGrade, criteria);
                  const isSent = studentEmails.some(m => m.studentId === student.id);
                  const rowBg = sIdx % 2 === 1 ? 'bg-slate-50' : 'bg-white';

                  return (
                    <tr 
                      key={student.id} 
                      className={`group hover:bg-slate-100 transition-colors ${rowBg}`}
                    >
                      {/* Row Index (Sticky Left: 0 on desktop) */}
                      <td className={`md:sticky md:left-0 z-10 w-12 min-w-[48px] max-w-[48px] p-2.5 text-center text-[#848585] font-mono border-r border-slate-200 ${rowBg} group-hover:bg-slate-100 transition-colors`}>
                        {sIdx + 1}
                      </td>

                      {/* Student Name and Code (Sticky Left: 48px on desktop) */}
                      <td className={`md:sticky md:left-12 z-10 w-52 min-w-[208px] max-w-[208px] p-2.5 border-r border-slate-200 ${rowBg} group-hover:bg-slate-100 transition-colors`}>
                        <button
                          onClick={() => onOpenStudentModal(student)}
                          className="font-bold text-slate-900 hover:text-[#007b99] text-left block transition-colors cursor-pointer truncate w-full"
                          title={student.name}
                        >
                          {student.name}
                        </button>
                        <span className="text-[11px] text-[#848585] font-mono block">
                          Cód: {student.code}
                        </span>
                      </td>

                      {/* Student Agency and Psychology Field (Sticky Left: 256px on desktop) */}
                      <td className={`md:sticky md:left-[256px] z-10 w-56 min-w-[224px] max-w-[224px] p-2.5 border-r border-slate-300 ${rowBg} group-hover:bg-slate-100 md:shadow-[4px_0_8px_-2px_rgba(0,0,0,0.08)] transition-colors`}>
                        <span className="text-slate-800 font-semibold block truncate" title={student.agency}>
                          {student.agency}
                        </span>
                        <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                          {(() => {
                            const pInfo = getPsychologyFieldInfo(student.psychologyField || student.agencyField);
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

                      {/* Criteria Grade Dropdowns */}
                      {criteria.map((crit) => {
                        const currentLevelId = studentGrade?.evaluations?.[crit.id] || 'UNGRADED';
                        return (
                          <td key={crit.id} className="p-1.5 border-r border-slate-200 text-center">
                            <select
                              disabled={isReadOnly}
                              value={currentLevelId}
                              onChange={(e) => {
                                const newLevel = e.target.value as ScaleLevelId;
                                onUpdateGrade(student.id, crit.id, newLevel);
                                onAddAuditLog(
                                  'CALIFICACION_ACTUALIZADA',
                                  'CALIFICACION',
                                  `Nota cambiada para ${student.name} en criterio "${crit.shortName}": ${newLevel}`
                                );
                              }}
                              className={`w-full text-[11px] py-1.5 px-2 rounded-md border text-center transition-all font-medium focus:ring-1 focus:ring-[#007b99] focus:outline-hidden ${
                                isReadOnly ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'
                              } ${getDropdownClass(currentLevelId)}`}
                              title={isReadOnly ? 'Solo lectura: La edición está reservada al docente o coordinador' : 'Seleccionar nivel de rúbrica'}
                            >
                              <option value="UNGRADED">SIN CALIFICAR</option>
                              {SCALE_LEVELS.map((lvl) => (
                                <option key={lvl.id} value={lvl.id}>
                                  {lvl.label}
                                </option>
                              ))}
                            </select>
                          </td>
                        );
                      })}

                      {/* Weighted Final Score (Sticky Right: 112px on desktop) */}
                      <td className={`md:sticky md:right-28 z-10 w-28 min-w-[112px] max-w-[112px] p-2.5 border-l border-r border-slate-300 text-center font-mono ${rowBg} group-hover:bg-slate-100 md:shadow-[-4px_0_8px_-2px_rgba(0,0,0,0.08)] transition-colors`}>
                        {result.gradedCount === 0 ? (
                          <span className="text-slate-400 text-xs font-semibold">0.0</span>
                        ) : (
                          <div className="flex flex-col items-center justify-center">
                            <span
                              className={`text-sm font-bold px-2 py-0.5 rounded-md ${
                                result.finalScore >= 4.0
                                  ? 'bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/40'
                                  : result.finalScore >= 3.0
                                  ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                  : 'bg-rose-100 text-rose-800 border border-rose-300'
                              }`}
                            >
                              {result.finalScore.toFixed(1)}
                            </span>
                            <span className="text-[10px] text-[#848585] mt-0.5">
                              {result.isComplete ? 'Completada' : `${result.gradedCount}/${result.totalCriteria}`}
                            </span>
                          </div>
                        )}
                      </td>

                      {/* Actions: PDF, Email & Detailed Rubric (Sticky Right: 0 on desktop) */}
                      <td className={`md:sticky md:right-0 z-10 w-28 min-w-[112px] max-w-[112px] p-2 text-center ${rowBg} group-hover:bg-slate-100 transition-colors`}>
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => onOpenStudentModal(student)}
                            className="p-1.5 rounded-md text-[#007b99] hover:bg-[#e6f4f7] border border-[#007b99]/30 transition-colors cursor-pointer"
                            title="Evaluar con rúbrica detallada y comentarios"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDownloadPDF(student)}
                            disabled={downloadingId === student.id}
                            className="p-1.5 rounded-md text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                            title="Descargar informe en PDF oficial"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          {onSendStudentEmail && !isReadOnly && (
                            <button
                              onClick={() => {
                                if (currentTeacher) {
                                  setEmailModalStudent(student);
                                } else if (onSendStudentEmail) {
                                  onSendStudentEmail(student.id);
                                }
                              }}
                              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                                isSent
                                  ? 'text-[#007b99] hover:bg-[#e6f4f7] border border-[#007b99]/40'
                                  : 'text-[#f39200] hover:bg-[#fef5e6] border border-[#f39200]/40'
                              }`}
                              title={isSent ? 'Rúbrica ya enviada por correo (clic para reenviar)' : 'Enviar rúbrica a su correo oficial'}
                            >
                              {isSent ? (
                                <Check className="w-3.5 h-3.5 text-[#007b99]" />
                              ) : (
                                <Send className="w-3.5 h-3.5 text-[#f39200]" />
                              )}
                            </button>
                          )}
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

      {/* Send Email Modal */}
      {emailModalStudent && currentTeacher && (
        <SendRubricEmailModal
          student={emailModalStudent}
          gradeEntry={grades[emailModalStudent.id]}
          criteria={criteria}
          currentTeacher={currentTeacher}
          activeRubricName={activeRubricName}
          onClose={() => setEmailModalStudent(null)}
          onConfirmSend={(studentId, customEmail) => {
            if (onSendStudentEmail) {
              onSendStudentEmail(studentId, customEmail);
            }
          }}
          onUpdateStudentEmail={onUpdateStudentEmail}
        />
      )}
    </div>
  );
};
