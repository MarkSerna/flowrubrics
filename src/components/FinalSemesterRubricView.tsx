import React, { useState, useMemo } from 'react';
import { 
  Award, 
  FileCheck, 
  CheckCircle2, 
  Clock, 
  Download, 
  Mail, 
  Sliders, 
  Eye, 
  Search, 
  AlertCircle, 
  Filter, 
  Layers, 
  Settings2, 
  TrendingUp, 
  BarChart3, 
  Building2, 
  UserCheck, 
  ShieldCheck, 
  ExternalLink,
  Save,
  Check,
  ChevronRight,
  Info,
  X
} from 'lucide-react';
import { 
  Student, 
  StudentGrade, 
  PracticeRubric, 
  FinalSemesterRubricConfig, 
  ScaleLevelId, 
  UserRole, 
  TeacherUser,
  StudentEmailMessage
} from '../types';
import { SCALE_LEVELS, getPsychologyFieldInfo } from '../data/rubricData';
import { 
  calculateFinalSemesterResult, 
  computeFinalSemesterGroupStats,
  getScaleLevelById 
} from '../utils/gradeCalculations';
import { generateFinalSemesterReportPDF } from '../utils/pdfGenerator';
import { exportFinalSemesterRubricToExcel } from '../utils/excelExport';
import { SendRubricEmailModal } from './SendRubricEmailModal';
import { AmigoShieldIcon, AmigoGraphicElement } from './AmigoBrand';

interface FinalSemesterRubricViewProps {
  students: Student[];
  allRubrics: PracticeRubric[];
  finalRubricConfig: FinalSemesterRubricConfig;
  onUpdateFinalRubricConfig: (config: FinalSemesterRubricConfig) => void;
  grades: Record<string, StudentGrade>;
  onUpdateGrade: (studentId: string, criterionId: string, levelId: ScaleLevelId) => void;
  onUpdateComments: (studentId: string, comments: string) => void;
  userRole?: UserRole;
  currentEvaluatorName?: string;
  currentTeacher?: TeacherUser;
  onAddAuditLog: (action: string, category: any, details: string) => void;
  onSendStudentEmail?: (studentId: string, customEmail?: string) => void;
  onUpdateStudentEmail?: (studentId: string, newEmail: string) => void;
  studentEmails?: StudentEmailMessage[];
  onNavigateToProductRubric?: (rubricId: string) => void;
}

export const FinalSemesterRubricView: React.FC<FinalSemesterRubricViewProps> = ({
  students,
  allRubrics,
  finalRubricConfig,
  onUpdateFinalRubricConfig,
  grades,
  onUpdateGrade,
  onUpdateComments,
  userRole = 'DOCENTE_EVALUADOR',
  currentEvaluatorName = 'Dra. Olga Lucila Guarín Becerra',
  currentTeacher,
  onAddAuditLog,
  onSendStudentEmail,
  onUpdateStudentEmail,
  studentEmails = [],
  onNavigateToProductRubric
}) => {
  const isReadOnly = userRole === 'ESTUDIANTE';
  
  // Selected student
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    currentTeacher?.assignedStudentId || students[0]?.id || ''
  );
  
  // View mode: 'detailed' (per student) | 'matrix' (cohort overview)
  const [viewMode, setViewMode] = useState<'detailed' | 'matrix'>('detailed');
  const [searchQuery, setSearchQuery] = useState('');
  const [fieldFilter, setFieldFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'APPROVED' | 'REPROVED' | 'PENDING'>('ALL');
  
  // Modals & UI States
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [emailModalStudent, setEmailModalStudent] = useState<Student | null>(null);
  const [downloadingPdfId, setDownloadingPdfId] = useState<string | null>(null);
  const [saveSuccessNotice, setSaveSuccessNotice] = useState<string | null>(null);

  // Local comments draft
  const selectedStudent = students.find((s) => s.id === selectedStudentId) || students[0];
  const [currentComments, setCurrentComments] = useState(
    grades[selectedStudent?.id]?.teacherComments || ''
  );

  // Update comments state if selected student changes
  React.useEffect(() => {
    if (selectedStudent) {
      setCurrentComments(grades[selectedStudent.id]?.teacherComments || '');
    }
  }, [selectedStudentId, grades]);

  // Synchronize selected student if active teacher changes
  React.useEffect(() => {
    if (students.length > 0 && !students.some((s) => s.id === selectedStudentId)) {
      setSelectedStudentId(students[0].id);
    }
  }, [students, selectedStudentId]);

  // Group Stats
  const groupStats = useMemo(() => {
    return computeFinalSemesterGroupStats(students, finalRubricConfig, allRubrics, grades);
  }, [students, finalRubricConfig, allRubrics, grades]);

  // Filter students
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      // Role constraint: if teacher has specific assigned students, coordinator sees all
      if (userRole === 'DOCENTE_EVALUADOR' && currentTeacher?.assignedStudentIds?.length) {
        if (!currentTeacher.assignedStudentIds.includes(s.id) && currentTeacher.assignedStudentId !== s.id) {
          return false;
        }
      }
      if (userRole === 'ESTUDIANTE' && currentTeacher?.assignedStudentId) {
        if (s.id !== currentTeacher.assignedStudentId) return false;
      }

      const matchesSearch = 
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.agency.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesField = fieldFilter === 'ALL' || s.psychologyField === fieldFilter;

      if (!matchesSearch || !matchesField) return false;

      if (statusFilter !== 'ALL') {
        const res = calculateFinalSemesterResult(s, finalRubricConfig, allRubrics, grades[s.id]);
        if (statusFilter === 'APPROVED' && (!res.isApproved || !res.isComplete)) return false;
        if (statusFilter === 'REPROVED' && (res.isApproved || !res.isComplete)) return false;
        if (statusFilter === 'PENDING' && res.isComplete) return false;
      }

      return true;
    });
  }, [students, searchQuery, fieldFilter, statusFilter, userRole, currentTeacher, finalRubricConfig, allRubrics, grades]);

  // Current calculation for selected student
  const currentResult = useMemo(() => {
    if (!selectedStudent) return null;
    return calculateFinalSemesterResult(
      selectedStudent,
      finalRubricConfig,
      allRubrics,
      grades[selectedStudent.id],
      undefined,
      currentComments
    );
  }, [selectedStudent, finalRubricConfig, allRubrics, grades, currentComments]);

  // Handlers
  const handleSelectLevel = (criterionId: string, levelId: ScaleLevelId) => {
    if (isReadOnly || !selectedStudent) return;
    onUpdateGrade(selectedStudent.id, criterionId, levelId);
    onAddAuditLog(
      'UPDATE_FINAL_RUBRIC_GRADE',
      'GRADING',
      `Calificado descriptor transversal [${criterionId}] con nivel [${levelId}] para practicante ${selectedStudent.name}`
    );
  };

  const handleSaveFinalComments = () => {
    if (!selectedStudent || isReadOnly) return;
    onUpdateComments(selectedStudent.id, currentComments);
    onAddAuditLog(
      'SAVE_FINAL_RUBRIC_COMMENTS',
      'GRADING',
      `Guardado concepto evaluativo final de semestre para practicante ${selectedStudent.name}`
    );
    setSaveSuccessNotice('Concepto final guardado exitosamente.');
    setTimeout(() => setSaveSuccessNotice(null), 3000);
  };

  const handleDownloadPDF = async (student: Student) => {
    setDownloadingPdfId(student.id);
    try {
      const doc = generateFinalSemesterReportPDF(
        student,
        finalRubricConfig,
        allRubrics,
        grades[student.id],
        currentEvaluatorName,
        undefined,
        student.id === selectedStudent?.id ? currentComments : undefined
      );
      const safeName = student.name.replace(/[^a-zA-Z0-9]/g, '_');
      doc.save(`Acta_Final_Practicas_${student.code}_${safeName}_${finalRubricConfig.semester}.pdf`);
      onAddAuditLog(
        'DOWNLOAD_FINAL_RUBRIC_PDF',
        'PDF_GENERATION',
        `Descargada Acta Oficial de Rúbrica Final para ${student.name} (${student.code})`
      );
    } catch (e) {
      console.error('Error generando PDF final:', e);
    } finally {
      setDownloadingPdfId(null);
    }
  };

  const handleExportExcel = () => {
    exportFinalSemesterRubricToExcel(
      students,
      finalRubricConfig,
      allRubrics,
      grades,
      {
        academicTerm: finalRubricConfig.semester,
        evaluatorName: currentEvaluatorName
      }
    );
    onAddAuditLog(
      'EXPORT_FINAL_RUBRIC_EXCEL',
      'EXCEL_EXPORT',
      `Exportada sábana oficial final consolidada en Excel (.xlsx) para ${students.length} estudiantes`
    );
  };

  // Local state for weight editor modal
  const [tempConfig, setTempConfig] = useState<FinalSemesterRubricConfig>(finalRubricConfig);

  const totalTempProductsWeight = tempConfig.productWeights.reduce((acc, p) => acc + (p.weightPercent || 0), 0);
  const totalTempWeight = totalTempProductsWeight + (tempConfig.transversalWeightTotal || 0);

  const handleSaveConfigWeights = () => {
    if (totalTempWeight !== 100) {
      alert(`La sumatoria total de ponderaciones debe ser exactamente 100%. Actualmente suma: ${totalTempWeight}%`);
      return;
    }
    onUpdateFinalRubricConfig(tempConfig);
    setIsConfigModalOpen(false);
    onAddAuditLog(
      'UPDATE_FINAL_RUBRIC_CONFIG',
      'ADMIN_ACTION',
      `Actualizadas ponderaciones de la Rúbrica Final: ${tempConfig.productWeights.length} productos (${totalTempProductsWeight}%) y transversales (${tempConfig.transversalWeightTotal}%)`
    );
  };

  return (
    <div id="final-semester-rubric-view" className="bg-slate-50 min-h-[calc(100vh-115px)] pb-16">
      {/* Top Header Banner */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 shadow-xs">
        <div className="w-full mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#007b99] to-[#005a70] text-white flex items-center justify-center shadow-xs">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  Rúbrica Final del Semestre y Cierre de Prácticas
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  Consolidado Oficial 100%
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                  {finalRubricConfig.semester}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Integra y conecta las notas de las {finalRubricConfig.productWeights.length} rúbricas de producto ({100 - finalRubricConfig.transversalWeightTotal}%) y califica directamente los {finalRubricConfig.transversalCriteria.length} procesos transversales ({finalRubricConfig.transversalWeightTotal}%).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
              <button
                id="btn-toggle-detailed-view"
                onClick={() => setViewMode('detailed')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
                  viewMode === 'detailed'
                    ? 'bg-white text-[#007b99] shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Evaluación por Estudiante
              </button>
              <button
                id="btn-toggle-matrix-view"
                onClick={() => setViewMode('matrix')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
                  viewMode === 'matrix'
                    ? 'bg-white text-[#007b99] shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sábana Cohorte Completa
              </button>
            </div>

            {/* Config Weights Button (Coordinator or Teacher) */}
            {!isReadOnly && (
              <button
                id="btn-open-weights-config"
                onClick={() => {
                  setTempConfig(finalRubricConfig);
                  setIsConfigModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors shadow-2xs"
                title="Configurar ponderación de productos y procesos transversales"
              >
                <Settings2 className="w-3.5 h-3.5 text-slate-500" />
                <span>Ponderaciones ({finalRubricConfig.productWeights.reduce((a, b) => a + b.weightPercent, 0)}% / {finalRubricConfig.transversalWeightTotal}%)</span>
              </button>
            )}

            {/* Export Excel Button */}
            <button
              id="btn-export-final-excel"
              onClick={handleExportExcel}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold bg-[#007b99] text-white hover:bg-[#006880] rounded-lg cursor-pointer transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar Excel (.xlsx)</span>
            </button>
          </div>
        </div>
      </div>

      <div className="w-full mx-auto px-4 sm:px-6 pt-6">
        {/* KPI Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Promedio Cohorte</span>
              <BarChart3 className="w-4 h-4 text-[#007b99]" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900">{groupStats.averageFinalScore.toFixed(1)}</span>
              <span className="text-xs text-slate-400 font-medium">/ 5.0</span>
            </div>
            <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-600">
              <span className="text-emerald-700 font-bold">Máx: {groupStats.highestScore.toFixed(1)}</span>
              <span className="text-slate-300">•</span>
              <span className="text-slate-500">Mín: {groupStats.lowestScore.toFixed(1)}</span>
            </div>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Aprobación General</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-black text-emerald-700">{groupStats.approvalRate}%</span>
              <span className="text-xs text-slate-500">({groupStats.approvedCount}/{groupStats.totalStudents})</span>
            </div>
            <div className="mt-1 text-[11px] text-slate-600">
              {groupStats.reprovedCount > 0 ? (
                <span className="text-amber-700 font-semibold">{groupStats.reprovedCount} en riesgo (&lt; 3.0)</span>
              ) : (
                <span className="text-emerald-700 font-medium">100% de estudiantes aprobados</span>
              )}
            </div>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Productos Conectados</span>
              <Layers className="w-4 h-4 text-[#f39200]" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900">{finalRubricConfig.productWeights.length}</span>
              <span className="text-xs font-bold text-[#f39200]">
                {100 - finalRubricConfig.transversalWeightTotal}% Ponderado
              </span>
            </div>
            <div className="mt-1 text-[11px] text-slate-600 truncate">
              {finalRubricConfig.productWeights.map((p) => `${p.weightPercent}%`).join(' + ')}
            </div>
          </div>

          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Procesos Transversales</span>
              <ShieldCheck className="w-4 h-4 text-[#007b99]" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900">{finalRubricConfig.transversalCriteria.length}</span>
              <span className="text-xs font-bold text-[#007b99]">
                {finalRubricConfig.transversalWeightTotal}% Ponderado
              </span>
            </div>
            <div className="mt-1 text-[11px] text-slate-600">
              Calificación directa sobre 8 descriptores
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* VIEW MODE 1: DETAILED VIEW PER STUDENT                                  */}
        {/* ========================================================================= */}
        {viewMode === 'detailed' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Student Selector */}
            <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
              <div className="p-3.5 border-b border-slate-200 bg-slate-50/70">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-[#007b99]" />
                    <span>Practicantes ({filteredStudents.length})</span>
                  </h3>
                </div>

                {/* Search */}
                <div className="relative mb-2">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                  <input
                    id="search-students-final-rubric"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar por nombre, código o agencia..."
                    className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-[#007b99] focus:outline-hidden"
                  />
                </div>

                {/* Field Filter */}
                <div className="flex items-center gap-2">
                  <select
                    id="filter-psychology-field-final"
                    value={fieldFilter}
                    onChange={(e) => setFieldFilter(e.target.value)}
                    className="w-full text-xs py-1 px-2 bg-white border border-slate-200 rounded-md text-slate-700 focus:outline-hidden cursor-pointer"
                  >
                    <option value="ALL">Todos los Ámbitos</option>
                    <option value="Clínica">Clínica</option>
                    <option value="Organizacional">Organizacional</option>
                    <option value="Jurídica">Jurídica</option>
                    <option value="Social-Comunitaria">Social-Comunitaria</option>
                    <option value="Educativa">Educativa</option>
                    <option value="Deportiva">Deportiva</option>
                    <option value="De la Salud">De la Salud</option>
                  </select>
                </div>
              </div>

              {/* Student list */}
              <div className="divide-y divide-slate-100 max-h-[620px] overflow-y-auto no-scrollbar">
                {filteredStudents.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No se encontraron practicantes con los filtros seleccionados.
                  </div>
                ) : (
                  filteredStudents.map((std) => {
                    const isSelected = std.id === selectedStudentId;
                    const res = calculateFinalSemesterResult(std, finalRubricConfig, allRubrics, grades[std.id]);
                    const fieldInfo = getPsychologyFieldInfo(std.psychologyField);

                    return (
                      <button
                        key={std.id}
                        id={`btn-select-student-${std.id}`}
                        onClick={() => setSelectedStudentId(std.id)}
                        className={`w-full text-left p-3 transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'bg-[#e6f4f7] border-l-4 border-[#007b99]'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-bold text-slate-900 truncate">{std.name}</p>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${fieldInfo.badgeBg} ${fieldInfo.badgeText}`}>
                              {std.psychologyField || 'Gen'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">{std.agency}</p>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-600">
                            <span>Cód: {std.code}</span>
                            <span>•</span>
                            <span className={res.isComplete ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
                              {res.completedProductsCount}/{res.totalProductsCount} Prod.
                            </span>
                          </div>
                        </div>

                        <div className="text-right flex flex-col items-end">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-black ${
                            res.finalScore >= 3.0
                              ? 'bg-emerald-100 text-emerald-800'
                              : res.finalScore > 0
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}>
                            {res.finalScore > 0 ? res.finalScore.toFixed(1) : '0.0'}
                          </span>
                          <span className="text-[9px] font-bold uppercase text-slate-400 mt-1">
                            {res.isApproved ? 'Aprobado' : res.finalScore > 0 ? 'Reprobado' : 'Pendiente'}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Column: Detailed Rubric Evaluation for Selected Student */}
            {selectedStudent && currentResult ? (
              <div className="lg:col-span-8 space-y-6">
                {/* Student Header Card */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-lg font-bold text-slate-900">{selectedStudent.name}</h2>
                        {(() => {
                          const fInfo = getPsychologyFieldInfo(selectedStudent.psychologyField);
                          return (
                            <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${fInfo.badgeBg} ${fInfo.badgeText} border ${fInfo.borderColor}`}>
                              Ámbito: {selectedStudent.psychologyField || 'General'}
                            </span>
                          );
                        })()}
                        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                          {selectedStudent.documentType || 'CC'} {selectedStudent.documentNumber || selectedStudent.code}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>Agencia: <strong className="text-slate-800">{selectedStudent.agency}</strong></span>
                        <span className="text-slate-300">•</span>
                        <span>Asesor Organizacional: {selectedStudent.externalAdvisor || 'Dra. Patricia Gómez'}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        id="btn-download-student-final-pdf"
                        onClick={() => handleDownloadPDF(selectedStudent)}
                        disabled={downloadingPdfId === selectedStudent.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors shadow-2xs"
                        title="Descargar Acta Oficial en PDF (Sin firmas, con certificación digital)"
                      >
                        <Download className="w-3.5 h-3.5 text-[#007b99]" />
                        <span>{downloadingPdfId === selectedStudent.id ? 'Generando...' : 'Acta Oficial PDF'}</span>
                      </button>

                      <button
                        id="btn-email-student-final"
                        onClick={() => setEmailModalStudent(selectedStudent)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#f39200] text-white hover:bg-[#d98200] rounded-lg cursor-pointer transition-colors shadow-xs"
                        title="Enviar desglose de rúbrica final al correo institucional del practicante"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Enviar Correo</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* ================================================================= */}
                {/* SECTION 1: CONNECTED PRODUCT RUBRICS                             */}
                {/* ================================================================= */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#007b99] text-white text-[11px] font-black flex items-center justify-center">1</span>
                        <span>Productos Académicos del Semestre ({100 - finalRubricConfig.transversalWeightTotal}%)</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Calificaciones conectadas automáticamente desde las rúbricas individuales de cada entrega.
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-semibold text-slate-500">Aporte a Nota Final:</span>
                      <div className="text-base font-black text-[#007b99]">
                        {currentResult.productsWeightedSum.toFixed(2)} <span className="text-xs text-slate-400 font-normal">/ {((100 - finalRubricConfig.transversalWeightTotal) * 5 / 100).toFixed(2)} pts</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {currentResult.products.map((prod, idx) => (
                      <div 
                        key={prod.rubricId} 
                        className={`p-4 rounded-xl border transition-all ${
                          prod.isComplete
                            ? 'bg-white border-slate-200 hover:border-[#007b99]/40 shadow-2xs'
                            : 'bg-slate-50/50 border-dashed border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              Producto {idx + 1} • {prod.weightPercent}%
                            </span>
                            <h4 className="text-xs font-bold text-slate-900 mt-1 truncate" title={prod.productName}>
                              {prod.productName}
                            </h4>
                          </div>

                          <div className="text-right shrink-0">
                            <div className="text-base font-black text-slate-900">
                              {prod.score > 0 ? prod.score.toFixed(1) : '0.0'}
                            </div>
                            <span className="text-[10px] text-slate-500 font-medium">
                              +{prod.weightedScore.toFixed(2)} pts
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between text-xs pt-2.5 border-t border-slate-100">
                          <div className="flex items-center gap-1.5">
                            {prod.isComplete ? (
                              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{prod.performanceLevel.shortLabel}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-medium">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{prod.gradedCriteriaCount}/{prod.totalCriteriaCount} criterios</span>
                              </span>
                            )}
                          </div>

                          {onNavigateToProductRubric && (
                            <button
                              onClick={() => onNavigateToProductRubric(prod.rubricId)}
                              className="text-[11px] text-[#007b99] hover:underline font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <span>Ver rúbrica</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ================================================================= */}
                {/* SECTION 2: TRANSVERSAL PROCESSES DIRECT EVALUATION                */}
                {/* ================================================================= */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#f39200] text-white text-[11px] font-black flex items-center justify-center">2</span>
                        <span>Evaluación Directa de Procesos Transversales ({finalRubricConfig.transversalWeightTotal}%)</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Selecciona el nivel de desempeño directamente sobre los descriptores de rúbrica para cada competencia transversal.
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-semibold text-slate-500">Aporte a Nota Final:</span>
                      <div className="text-base font-black text-[#f39200]">
                        {currentResult.transversalWeightedSum.toFixed(2)} <span className="text-xs text-slate-400 font-normal">/ {(finalRubricConfig.transversalWeightTotal * 5 / 100).toFixed(2)} pts</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 space-y-6">
                    {finalRubricConfig.transversalCriteria.map((crit, idx) => {
                      const currentEvaluationLevel = grades[selectedStudent.id]?.evaluations?.[crit.id];
                      const selectedScaleLevel = getScaleLevelById(currentEvaluationLevel);
                      const overallWeight = ((crit.weightPercent * finalRubricConfig.transversalWeightTotal) / 100).toFixed(1);

                      return (
                        <div key={crit.id} className="bg-slate-50/60 p-4 rounded-xl border border-slate-200">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center">
                                  {idx + 1}
                                </span>
                                <h4 className="text-xs font-bold text-slate-900">{crit.name}</h4>
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5 ml-7">
                                {crit.component} • Peso en transversales: <strong>{crit.weightPercent}%</strong> (Aporte a nota final: <strong>{overallWeight}%</strong>)
                              </p>
                            </div>

                            <div className="text-right ml-7 sm:ml-0">
                              <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${selectedScaleLevel.bgColor} ${selectedScaleLevel.color}`}>
                                {selectedScaleLevel.label} ({selectedScaleLevel.nominalScore.toFixed(1)})
                              </span>
                            </div>
                          </div>

                          {/* 8-Level Chips Selector */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5 mb-3">
                            {SCALE_LEVELS.map((lvl) => {
                              const isLevelSelected = currentEvaluationLevel === lvl.id;
                              return (
                                <button
                                  key={lvl.id}
                                  id={`btn-crit-${crit.id}-lvl-${lvl.id}`}
                                  disabled={isReadOnly}
                                  onClick={() => handleSelectLevel(crit.id, lvl.id)}
                                  className={`px-2 py-2 rounded-lg text-center transition-all cursor-pointer border ${
                                    isLevelSelected
                                      ? 'bg-[#007b99] text-white border-[#007b99] shadow-xs font-bold ring-2 ring-[#007b99]/30'
                                      : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700 font-medium hover:border-slate-300'
                                  }`}
                                >
                                  <div className="text-[11px] font-bold">{lvl.nominalScore.toFixed(1)}</div>
                                  <div className="text-[9px] truncate tracking-tight">{lvl.shortLabel}</div>
                                </button>
                              );
                            })}
                          </div>

                          {/* Active Descriptor Box */}
                          <div className="bg-white p-3 rounded-lg border border-slate-200 text-xs text-slate-700 leading-relaxed shadow-2xs">
                            <div className="flex items-start gap-2">
                              <Info className="w-4 h-4 text-[#007b99] shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold text-slate-900 block mb-0.5">
                                  Descriptor Cualitativo Oficial:
                                </span>
                                <p className="text-slate-600 italic">
                                  "{crit.descriptors?.[currentEvaluationLevel || 'EXCELLENT'] || 'Selecciona un nivel de la escala para ver el descriptor formativo correspondiente.'}"
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* ================================================================= */}
                {/* SECTION 3: DEFINITIVE SEMESTER GRADE & CLOSING CONCEPT            */}
                {/* ================================================================= */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    {/* Final Grade Summary Banner */}
                    <div className="md:col-span-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-xl p-5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                          Calificación Definitiva de Práctica
                        </span>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-black ${
                          currentResult.isApproved ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                        }`}>
                          {currentResult.isApproved ? 'APROBADO' : 'REPROBADO'}
                        </span>
                      </div>

                      <div className="mt-3 flex items-baseline gap-3">
                        <span className="text-4xl font-black tracking-tight text-white">
                          {currentResult.finalScore.toFixed(2)}
                        </span>
                        <span className="text-sm text-slate-400 font-medium">/ 5.0</span>
                        <span className="text-xs font-bold text-[#f39200]">
                          {currentResult.performanceLevel.label}
                        </span>
                      </div>

                      {/* Formula Visualizer */}
                      <div className="mt-4 pt-3 border-t border-slate-700/60 text-xs text-slate-300 space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span>Componente Productos ({100 - finalRubricConfig.transversalWeightTotal}%):</span>
                          <span className="font-bold text-white">{currentResult.productsWeightedSum.toFixed(2)} pts</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span>Componente Transversales ({finalRubricConfig.transversalWeightTotal}%):</span>
                          <span className="font-bold text-[#f39200]">+{currentResult.transversalWeightedSum.toFixed(2)} pts</span>
                        </div>
                        <div className="flex items-center justify-between text-xs font-bold text-white pt-1 border-t border-slate-700">
                          <span>Total Ponderado Semestre:</span>
                          <span className="text-emerald-400">{currentResult.finalScore.toFixed(2)} / 5.0</span>
                        </div>
                      </div>
                    </div>

                    {/* Evaluative Comments Box */}
                    <div className="md:col-span-6 flex flex-col justify-between h-full">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                          Concepto Evaluativo Final del Asesor de Práctica
                        </label>
                        <textarea
                          id="textarea-final-semester-comments"
                          rows={4}
                          disabled={isReadOnly}
                          value={currentComments}
                          onChange={(e) => setCurrentComments(e.target.value)}
                          placeholder="Registra el concepto evaluativo integral de cierre de semestre, destacando logros en la agencia, nivel ético y recomendaciones formativas..."
                          className="w-full text-xs p-3 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:ring-1 focus:ring-[#007b99] focus:outline-hidden"
                        />
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        {saveSuccessNotice ? (
                          <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" />
                            <span>{saveSuccessNotice}</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            Certificación con validez oficial FlowRubrics
                          </span>
                        )}

                        {!isReadOnly && (
                          <button
                            id="btn-save-final-comments"
                            onClick={handleSaveFinalComments}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#007b99] text-white hover:bg-[#006880] rounded-lg cursor-pointer transition-colors shadow-xs"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>Guardar Concepto</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW MODE 2: FULL COHORT CONSOLIDATED MATRIX TABLE                        */}
        {/* ========================================================================= */}
        {viewMode === 'matrix' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Sábana Consolidada de Calificaciones Finales del Semestre
                </h2>
                <p className="text-xs text-slate-500">
                  Desglose de notas por producto, procesos transversales y nota final de la cohorte {finalRubricConfig.semester}.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="btn-matrix-export-excel"
                  onClick={handleExportExcel}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#007b99] text-white hover:bg-[#006880] rounded-lg cursor-pointer transition-colors shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar Excel Completo (.xlsx)</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/80 text-slate-700 font-bold border-b border-slate-200">
                    <th className="py-3 px-3.5 sticky left-0 bg-slate-100 z-10">Practicante</th>
                    <th className="py-3 px-3">Ámbito</th>
                    <th className="py-3 px-3">Agencia</th>
                    {finalRubricConfig.productWeights.map((pw, i) => (
                      <th key={pw.rubricId} className="py-3 px-2.5 text-center" title={pw.productName}>
                        Prod {i + 1} ({pw.weightPercent}%)
                      </th>
                    ))}
                    <th className="py-3 px-2.5 text-center text-[#007b99] bg-[#e6f4f7]/40">
                      Sub. Prod ({100 - finalRubricConfig.transversalWeightTotal}%)
                    </th>
                    {finalRubricConfig.transversalCriteria.map((tc) => (
                      <th key={tc.id} className="py-3 px-2 text-center" title={tc.name}>
                        {tc.shortName}
                      </th>
                    ))}
                    <th className="py-3 px-2.5 text-center text-[#f39200] bg-amber-50/50">
                      Sub. Trans ({finalRubricConfig.transversalWeightTotal}%)
                    </th>
                    <th className="py-3 px-3 text-center font-black text-slate-900 bg-slate-100">
                      Nota Final (0-5)
                    </th>
                    <th className="py-3 px-3 text-center">Estado</th>
                    <th className="py-3 px-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((std) => {
                    const res = calculateFinalSemesterResult(std, finalRubricConfig, allRubrics, grades[std.id]);
                    const fInfo = getPsychologyFieldInfo(std.psychologyField);

                    return (
                      <tr key={std.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3.5 sticky left-0 bg-white z-10 font-medium text-slate-900">
                          <div>{std.name}</div>
                          <div className="text-[10px] text-slate-400 font-normal">Cód. {std.code}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${fInfo.badgeBg} ${fInfo.badgeText}`}>
                            {std.psychologyField || 'Gen'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 truncate max-w-[140px]" title={std.agency}>
                          {std.agency}
                        </td>

                        {/* Product scores */}
                        {res.products.map((p) => (
                          <td key={p.rubricId} className="py-2.5 px-2.5 text-center font-semibold">
                            {p.gradedCriteriaCount > 0 ? (
                              <span className={p.score >= 3.0 ? 'text-slate-800' : 'text-rose-600'}>
                                {p.score.toFixed(1)}
                              </span>
                            ) : (
                              <span className="text-slate-300 font-normal">-</span>
                            )}
                          </td>
                        ))}

                        {/* Subtotal Products */}
                        <td className="py-2.5 px-2.5 text-center font-bold text-[#007b99] bg-[#e6f4f7]/20">
                          {res.productsWeightedSum.toFixed(2)}
                        </td>

                        {/* Transversal scores */}
                        {res.transversals.map((t) => (
                          <td key={t.criterionId} className="py-2.5 px-2 text-center">
                            {t.isGraded ? (
                              <span className="text-[11px] font-medium text-slate-700">
                                {t.score.toFixed(1)}
                              </span>
                            ) : (
                              <span className="text-slate-300">-</span>
                            )}
                          </td>
                        ))}

                        {/* Subtotal Transversals */}
                        <td className="py-2.5 px-2.5 text-center font-bold text-[#f39200] bg-amber-50/30">
                          {res.transversalWeightedSum.toFixed(2)}
                        </td>

                        {/* Final Score */}
                        <td className="py-2.5 px-3 text-center bg-slate-50/80">
                          <span className={`text-xs px-2.5 py-1 rounded-full font-black ${
                            res.finalScore >= 3.0
                              ? 'bg-emerald-100 text-emerald-800'
                              : res.finalScore > 0
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-400'
                          }`}>
                            {res.finalScore > 0 ? res.finalScore.toFixed(2) : '0.00'}
                          </span>
                        </td>

                        {/* Approval Status */}
                        <td className="py-2.5 px-3 text-center">
                          <span className={`text-[10px] px-2 py-0.5 rounded font-extrabold uppercase ${
                            res.isApproved ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
                          }`}>
                            {res.isApproved ? 'Aprobado' : 'Reprobado'}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-2.5 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setSelectedStudentId(std.id);
                                setViewMode('detailed');
                              }}
                              className="p-1 text-slate-500 hover:text-[#007b99] hover:bg-slate-100 rounded cursor-pointer"
                              title="Ver detalle y calificar"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDownloadPDF(std)}
                              className="p-1 text-slate-500 hover:text-emerald-700 hover:bg-slate-100 rounded cursor-pointer"
                              title="Descargar Acta Oficial PDF"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                          </div>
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

      {/* ========================================================================= */}
      {/* MODAL: CONFIG WEIGHTS (Coordinator & Evaluator)                           */}
      {/* ========================================================================= */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-[#007b99]" />
                <h3 className="text-base font-bold text-slate-900">
                  Configurar Ponderación del Semestre
                </h3>
              </div>
              <button
                onClick={() => setIsConfigModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <p className="text-xs text-slate-600">
                Ajusta el porcentaje de ponderación que aportará cada rúbrica de producto y el bloque de procesos transversales a la nota final del semestre. La sumatoria debe ser exactamente <strong>100%</strong>.
              </p>

              {/* Products weights */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Productos Académicos
                </h4>
                {tempConfig.productWeights.map((pw, index) => (
                  <div key={pw.rubricId} className="flex items-center justify-between gap-3 text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="font-semibold text-slate-800 truncate" title={pw.productName}>
                      {pw.productName}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={pw.weightPercent}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          const newWeights = [...tempConfig.productWeights];
                          newWeights[index] = { ...newWeights[index], weightPercent: val };
                          setTempConfig({ ...tempConfig, productWeights: newWeights });
                        }}
                        className="w-16 text-right px-2 py-1 bg-white border border-slate-300 rounded font-bold text-slate-900 focus:outline-hidden"
                      />
                      <span className="font-bold text-slate-500">%</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Transversal block weight */}
              <div className="pt-2 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Procesos Transversales
                </h4>
                <div className="flex items-center justify-between gap-3 text-xs bg-amber-50/60 p-2.5 rounded-lg border border-amber-200">
                  <span className="font-bold text-amber-900">
                    Bloque Completo de Procesos Transversales (5 Descriptores)
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={tempConfig.transversalWeightTotal}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setTempConfig({ ...tempConfig, transversalWeightTotal: val });
                      }}
                      className="w-16 text-right px-2 py-1 bg-white border border-amber-300 rounded font-bold text-slate-900 focus:outline-hidden"
                    />
                    <span className="font-bold text-amber-900">%</span>
                  </div>
                </div>
              </div>

              {/* Total Check */}
              <div className={`p-3 rounded-lg border text-xs font-bold flex items-center justify-between ${
                totalTempWeight === 100
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}>
                <span>Sumatoria Total:</span>
                <span>{totalTempWeight}% {totalTempWeight === 100 ? '✅ (Válido)' : '⚠️ (Debe sumar 100%)'}</span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
              <button
                onClick={() => setIsConfigModalOpen(false)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveConfigWeights}
                disabled={totalTempWeight !== 100}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                  totalTempWeight === 100
                    ? 'bg-[#007b99] text-white hover:bg-[#006880]'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                Guardar Ponderaciones
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Send Email */}
      {emailModalStudent && (
        <SendRubricEmailModal
          student={emailModalStudent}
          criteria={finalRubricConfig.transversalCriteria}
          gradeEntry={grades[emailModalStudent.id]}
          currentTeacher={currentTeacher || {
            id: 'tch-eval',
            name: currentEvaluatorName,
            email: 'docente.evaluador@flowrubrics.app',
            role: userRole,
            department: 'Psicología',
            status: 'ACTIVO',
            mfaEnabled: true,
            lastLogin: 'Hoy',
            assignedStudentIds: []
          }}
          activeRubricName={finalRubricConfig.title}
          onClose={() => setEmailModalStudent(null)}
          onConfirmSend={(studentId, customEmail, customComments) => {
            if (onSendStudentEmail) onSendStudentEmail(studentId, customEmail);
            if (customComments) onUpdateComments(studentId, customComments);
            setEmailModalStudent(null);
          }}
          onUpdateStudentEmail={onUpdateStudentEmail}
        />
      )}
    </div>
  );
};
