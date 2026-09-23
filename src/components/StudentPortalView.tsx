import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Award, 
  Mail, 
  Inbox, 
  Paperclip, 
  UserCheck, 
  ShieldCheck, 
  MessageSquare,
  Building,
  Check,
  Send,
  Layers,
  GraduationCap,
  Target
} from 'lucide-react';
import { 
  RubricCriterion, 
  ScaleLevelId, 
  Student, 
  StudentGrade, 
  PracticeRubric, 
  StudentEmailMessage 
} from '../types';
import { calculateStudentResult, getScaleLevelById } from '../utils/gradeCalculations';
import { generateStudentReportPDF, generateConsolidatedMatrixPDF } from '../utils/pdfGenerator';
import { FlowRubricsIcon, FlowRubricsGraphicElement } from './AmigoBrand';
import { getPsychologyFieldInfo } from '../data/rubricData';

interface StudentPortalViewProps {
  students: Student[];
  criteria: RubricCriterion[];
  grades: Record<string, StudentGrade>;
  activeStudentId?: string;
  evaluatorName?: string;
  onAddAuditLog?: (action: string, category: any, details: string) => void;
  studentEmails?: StudentEmailMessage[];
  practiceRubrics?: PracticeRubric[];
  activeRubricId?: string;
  onSelectRubricId?: (id: string) => void;
  onNavigateToProjectMatrix?: () => void;
}

export const StudentPortalView: React.FC<StudentPortalViewProps> = ({
  students,
  criteria,
  grades,
  activeStudentId,
  evaluatorName,
  onAddAuditLog,
  studentEmails = [],
  practiceRubrics = [],
  activeRubricId,
  onSelectRubricId,
  onNavigateToProjectMatrix
}) => {
  // Allow switching student for demonstration or if user wants to see any student's portal
  const [selectedId, setSelectedId] = useState<string>(
    activeStudentId && students.some((s) => s.id === activeStudentId)
      ? activeStudentId
      : (students[0]?.id || 'std-1')
  );

  // Sub-tabs: 'EMAIL_INBOX' vs 'RUBRIC_REPORT'
  const [studentPortalTab, setStudentPortalTab] = useState<'EMAIL_INBOX' | 'RUBRIC_REPORT'>('EMAIL_INBOX');

  // Selected email inside inbox
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);

  const [expandedCriterionId, setExpandedCriterionId] = useState<string | null>(null);

  const currentStudent = students.find((s) => s.id === selectedId) || students[0];
  const studentGrade = grades[currentStudent.id] || {
    studentId: currentStudent.id,
    evaluations: {},
    teacherComments: ''
  };

  const result = calculateStudentResult(currentStudent, studentGrade, criteria);
  const isApproved = result.finalScore >= 3.0;

  // Filter emails directed to this student
  const myEmails = studentEmails.filter((m) => m.studentId === currentStudent.id);
  
  // Selected email or default to first
  const activeEmail = myEmails.find((m) => m.id === selectedEmailId) || myEmails[0];

  const handleDownloadReport = () => {
    const doc = generateStudentReportPDF(currentStudent, studentGrade, criteria, evaluatorName);
    doc.save(`Reporte_Oficial_${currentStudent.code}_${currentStudent.name.replace(/\s+/g, '_')}.pdf`);
    if (onAddAuditLog) {
      onAddAuditLog(
        'DESCARGA_REPORTE_ESTUDIANTE',
        'EXPORTACION',
        `El estudiante ${currentStudent.name} (${currentStudent.code}) descargó su informe valorativo de Rúbrica de Prácticas en PDF.`
      );
    }
  };

  const handleDownloadMatrix = () => {
    const doc = generateConsolidatedMatrixPDF(students, grades, criteria, '2026-2', evaluatorName);
    doc.save(`Matriz_Consolidada_Rubrica_Practicas_2026-2.pdf`);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto">
      {/* Read-Only Student Banner */}
      <div className="bg-linear-to-r from-[#e6f4f7] via-white to-[#fef5e6] border border-[#007b99]/30 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#007b99] text-white flex items-center justify-center shadow-xs shrink-0 p-1">
            <GraduationCap className="w-7 h-7 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#e6f4f7] text-[#007b99] font-bold border border-[#007b99]/30">
                Portal del Practicante
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#fef5e6] text-[#f39200] font-bold border border-[#f39200]/30 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#f39200]" /> Rúbrica de prácticas
              </span>
            </div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
              Portal del Practicante • {currentStudent.name}
            </h1>
            <p className="text-xs text-[#848585] mt-0.5">
              Consulte en su buzón oficial los informes de rúbrica emitidos por su docente supervisor, con su nota final y el desglose cualitativo de cada criterio.
            </p>
          </div>
        </div>

        {/* Student Switcher for demonstration */}
        <div className="shrink-0 flex items-center gap-2 bg-white p-1.5 rounded-xl border border-slate-200 shadow-xs">
          <UserCheck className="w-4 h-4 text-[#007b99] ml-1" />
          <span className="text-xs font-semibold text-slate-700">Ver como:</span>
          <select
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setSelectedEmailId(null);
            }}
            className="text-xs font-medium bg-transparent border-none text-slate-900 focus:ring-0 cursor-pointer pr-4"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.code})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Student Portal Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2 gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStudentPortalTab('EMAIL_INBOX')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              studentPortalTab === 'EMAIL_INBOX'
                ? 'bg-[#007b99] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Mi Correo Institucional</span>
            {myEmails.length > 0 && (
              <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold ${
                studentPortalTab === 'EMAIL_INBOX'
                  ? 'bg-white text-[#007b99]'
                  : 'bg-[#e6f4f7] text-[#007b99]'
              }`}>
                {myEmails.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setStudentPortalTab('RUBRIC_REPORT')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              studentPortalTab === 'RUBRIC_REPORT'
                ? 'bg-[#007b99] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Boletín y Matriz de Criterios</span>
          </button>

          {onNavigateToProjectMatrix && (
            <button
              onClick={onNavigateToProjectMatrix}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 to-[#f39200] text-white hover:brightness-105 transition-all cursor-pointer shadow-xs"
            >
              <Target className="w-4 h-4" />
              <span>Matriz de Proyecto y Sociodemografía →</span>
            </button>
          )}
        </div>

        <div className="text-xs text-[#848585] font-medium">
          Correo Institucional: <span className="font-semibold text-slate-800">{currentStudent.email}</span>
        </div>
      </div>

      {/* SUB-VIEW 1: BANDEJA DE CORREO INSTITUCIONAL */}
      {studentPortalTab === 'EMAIL_INBOX' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: List of Received Evaluation Emails (4 cols) */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#007b99]" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Bandeja de Entrada ({myEmails.length})
                </span>
              </div>
              <span className="text-[10px] font-semibold text-[#007b99] bg-[#e6f4f7] px-2 py-0.5 rounded-full border border-[#007b99]/30">
                Sincronizado
              </span>
            </div>

            {myEmails.length === 0 ? (
              <div className="text-center py-10 px-4 space-y-2">
                <Mail className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-bold text-slate-700">Sin notificaciones aún</p>
                <p className="text-[11px] text-[#848585]">
                  Su docente evaluador aún no ha remitido la rúbrica valorativa a su correo institucional.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {myEmails.map((msg) => {
                  const isSelected = activeEmail?.id === msg.id;
                  return (
                    <div
                      key={msg.id}
                      onClick={() => setSelectedEmailId(msg.id)}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                        isSelected
                          ? 'border-[#007b99] bg-[#e6f4f7]/50 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-[#007b99] uppercase tracking-wider line-clamp-1">
                          {msg.senderName}
                        </span>
                        <span className="text-[10px] text-[#848585] font-medium shrink-0">
                          {msg.date.split(' ')[0]}
                        </span>
                      </div>

                      <p className={`text-xs font-bold mt-1 line-clamp-1 ${isSelected ? 'text-[#006077]' : 'text-slate-900'}`}>
                        {msg.subject}
                      </p>

                      <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100">
                        <span className="text-[11px] font-bold text-slate-700">
                          Nota: <span className="text-[#007b99] font-black">{msg.score.toFixed(1)} / 5.0</span>
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold flex items-center gap-1">
                          <Paperclip className="w-3 h-3 text-[#848585]" /> PDF Adjunto
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Full Email Reader (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-6">
            {activeEmail ? (
              <>
                {/* Email Header */}
                <div className="border-b border-slate-200 pb-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/30">
                        Notificación Oficial de Calificación
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-1">
                        {activeEmail.subject}
                      </h2>
                    </div>
                    <button
                      onClick={handleDownloadReport}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer shrink-0"
                    >
                      <Download className="w-3.5 h-3.5 text-white" />
                      <span>Descargar PDF</span>
                    </button>
                  </div>

                  {/* Sender and recipient meta */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-600 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#007b99] text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {activeEmail.senderName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{activeEmail.senderName}</p>
                        <p className="text-[11px] text-[#848585]">{activeEmail.senderEmail}</p>
                      </div>
                    </div>
                    <div className="text-right text-[11px] text-[#848585]">
                      <p>Para: <span className="font-semibold text-slate-700">{currentStudent.name}</span></p>
                      <p className="flex items-center gap-1 justify-end mt-0.5">
                        <Clock className="w-3 h-3 text-[#848585]" />
                        {activeEmail.date}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Score Hero Banner (Amigo Blue Gradient) */}
                <div className="bg-linear-to-r from-[#006077] via-[#007b99] to-[#004e60] text-white p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <FlowRubricsIcon size={24} className="text-white drop-shadow-xs" />
                      <p className="text-xs text-[#fef5e6] font-bold uppercase tracking-wider">
                        {activeEmail.rubricName}
                      </p>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-white">
                        {activeEmail.score.toFixed(1)}
                      </span>
                      <span className="text-sm font-semibold text-white/70">/ 5.0</span>
                      <span className="ml-2 text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#f39200] text-white shadow-xs">
                        {activeEmail.performanceLevel}
                      </span>
                    </div>
                    <p className="text-[11px] text-white/80">
                      Agencia de Práctica: <span className="text-white font-semibold">{currentStudent.agency}</span>
                    </p>
                  </div>

                  <div className="bg-white/10 backdrop-blur-xs p-3 rounded-xl border border-white/20 text-center sm:text-right">
                    <span className="text-[10px] text-white/90 font-bold uppercase block">
                      Estado Oficial
                    </span>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full inline-block mt-1 ${
                      activeEmail.isApproved
                        ? 'bg-[#f39200] text-white'
                        : 'bg-rose-500 text-white'
                    }`}>
                      {activeEmail.isApproved ? 'APROBADO CON ÉXITO' : 'EN REVISIÓN'}
                    </span>
                  </div>
                </div>

                {/* Teacher's Feedback */}
                {activeEmail.comments && (
                  <div className="bg-[#fef5e6] border border-[#f39200]/30 rounded-xl p-4 space-y-1.5">
                    <h4 className="text-xs font-bold text-[#d98200] flex items-center gap-1.5 uppercase tracking-wider">
                      <MessageSquare className="w-3.5 h-3.5 text-[#f39200]" />
                      <span>Retroalimentación y Observaciones de la Supervisora</span>
                    </h4>
                    <p className="text-xs text-slate-800 leading-relaxed italic">
                      "{activeEmail.comments}"
                    </p>
                  </div>
                )}

                {/* Criteria Descriptors List in Email */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#007b99]" />
                      <span>Desglose Oficial de Criterios y Desempeño Evaluado</span>
                    </h3>
                    <span className="text-[11px] text-[#848585]">
                      {activeEmail.criteriaSummary?.length || 0} Criterios evaluados
                    </span>
                  </div>

                  <div className="space-y-3">
                    {activeEmail.criteriaSummary?.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-[#007b99] text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <span className="text-xs font-bold text-slate-900">
                              {item.criterionName}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 pl-7 sm:pl-0">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                              Peso: {item.weightPercent}%
                            </span>
                            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border bg-[#e6f4f7] text-[#007b99] border-[#007b99]/30">
                              {item.levelLabel}
                            </span>
                          </div>
                        </div>

                        {/* Qualitative Descriptor Received */}
                        <div className="ml-7 p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed">
                          <strong className="text-slate-900 font-semibold block text-[11px] mb-0.5">
                            Descriptor Cualitativo asignado por el docente:
                          </strong>
                          {item.descriptor}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Attachment Section */}
                <div className="border-t border-slate-200 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Paperclip className="w-4 h-4 text-[#848585]" />
                    <span>Archivo adjunto: <strong>{activeEmail.attachmentName || `Boletin_${currentStudent.code}.pdf`}</strong></span>
                  </div>
                  <button
                    onClick={handleDownloadReport}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-white" />
                    <span>Descargar Boletín Oficial en PDF</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-16 px-4 space-y-3">
                <FlowRubricsIcon size={52} className="mx-auto drop-shadow-xs" />
                <p className="text-sm font-bold text-slate-800">Seleccione un correo de la lista</p>
                <p className="text-xs text-[#848585] max-w-sm mx-auto">
                  Haga clic en una notificación a la izquierda para visualizar el contenido completo del correo y su rúbrica institucional.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: BOLETÍN Y MATRIZ DETALLADA */}
      {studentPortalTab === 'RUBRIC_REPORT' && (
        <div className="space-y-6">
          {/* Practice Rubric Selector */}
          {practiceRubrics.length > 0 && onSelectRubricId && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-xs font-bold text-[#848585] whitespace-nowrap">Producto de Práctica:</span>
              {practiceRubrics.map((rub) => (
                <button
                  key={rub.id}
                  onClick={() => onSelectRubricId(rub.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    activeRubricId === rub.id
                      ? 'bg-[#007b99] text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {rub.productName}
                </button>
              ))}
            </div>
          )}

          {/* Student Profile & Overall Result Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              {/* Student Metadata */}
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/30">
                    Estudiante / Practicante
                  </span>
                  <span className="text-xs font-bold text-[#848585]">{currentStudent.code}</span>
                </div>
                <h2 className="text-xl font-black text-slate-900">{currentStudent.name}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
                  <div>
                    <span className="text-[#848585]">Agencia de Práctica:</span>{' '}
                    <strong className="text-slate-800 font-semibold">{currentStudent.agency}</strong>
                  </div>
                  <div>
                    <span className="text-[#848585]">Ámbito de la Psicología:</span>{' '}
                    {(() => {
                      const fInfo = getPsychologyFieldInfo(currentStudent.psychologyField || currentStudent.agencyField);
                      return (
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-bold border ${fInfo.badgeBg} ${fInfo.badgeText} ${fInfo.borderColor}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${fInfo.dotColor}`}></span>
                          Psicología {fInfo.id}
                        </span>
                      );
                    })()}
                  </div>
                  <div>
                    <span className="text-[#848585]">Docente Supervisora:</span>{' '}
                    <strong className="text-slate-800 font-semibold">{currentStudent.supervisor || evaluatorName}</strong>
                  </div>
                  <div>
                    <span className="text-[#848585]">Período Académico:</span>{' '}
                    <strong className="text-slate-800 font-semibold">{currentStudent.semester}</strong>
                  </div>
                </div>
              </div>

              {/* Score Box */}
              <div className="shrink-0 bg-slate-50 border border-slate-200 p-5 rounded-2xl text-center min-w-[200px] flex flex-col items-center justify-center">
                <span className="text-[11px] font-bold text-[#848585] uppercase tracking-wider">
                  Calificación Definitiva
                </span>
                <div className="flex items-baseline gap-1 my-1">
                  <span className="text-3xl sm:text-4xl font-black text-slate-900">
                    {result.finalScore.toFixed(1)}
                  </span>
                  <span className="text-sm font-semibold text-[#848585]">/ 5.0</span>
                </div>

                <div className="flex items-center gap-1.5 my-1">
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${result.performanceLevel.bgColor} ${result.performanceLevel.color}`}>
                    {result.performanceLevel.label}
                  </span>
                </div>

                <span className={`text-[11px] font-bold mt-1 ${isApproved ? 'text-[#007b99]' : 'text-rose-700'}`}>
                  {isApproved ? 'Aprobado • Estado Oficial' : 'En Proceso / Pendiente'}
                </span>

                <div className="w-full pt-3 mt-3 border-t border-slate-200">
                  <button
                    onClick={handleDownloadReport}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-white" />
                    <span>Descargar PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Teacher's Qualitative Feedback Card */}
          {studentGrade?.teacherComments && (
            <div className="bg-[#fef5e6] border border-[#f39200]/30 rounded-2xl p-5 shadow-xs space-y-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#f39200]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#d98200]">
                  Retroalimentación y Observaciones de la Docente Evaluadora
                </h3>
              </div>
              <p className="text-xs text-slate-800 leading-relaxed italic bg-white/70 p-3 rounded-xl border border-[#f39200]/20">
                "{studentGrade.teacherComments}"
              </p>
            </div>
          )}

          {/* Detailed Criteria Breakdown */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Criterios de Evaluación y Descriptores Cualitativos
                </h3>
                <p className="text-xs text-[#848585] mt-0.5">
                  Revise el nivel de desempeño alcanzado en cada uno de los 9 criterios y el descriptor asignado.
                </p>
              </div>
              <button
                onClick={handleDownloadMatrix}
                className="hidden sm:flex items-center gap-1.5 text-xs text-[#007b99] hover:text-[#006077] font-bold transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Matriz Completa</span>
              </button>
            </div>

            <div className="space-y-3">
              {criteria.map((crit, idx) => {
                const assignedLevelId = studentGrade.evaluations[crit.id] || 'UNGRADED';
                const levelObj = getScaleLevelById(assignedLevelId);
                const assignedDescriptor = crit.descriptors[assignedLevelId] || crit.descriptors.UNGRADED;
                const isExpanded = expandedCriterionId === crit.id;

                return (
                  <div
                    key={crit.id}
                    className="border border-slate-200 rounded-xl p-4 transition-all hover:border-slate-300 bg-white"
                  >
                    <div
                      onClick={() => setExpandedCriterionId(isExpanded ? null : crit.id)}
                      className="flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-[#007b99] text-white font-bold text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900">{crit.name}</p>
                          <p className="text-[11px] text-[#848585]">
                            Componente: <span className="font-semibold text-slate-700">{crit.component}</span> • Peso: <span className="font-semibold text-slate-700">{crit.weightPercent}%</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${levelObj.bgColor} ${levelObj.color}`}>
                          {levelObj.label}
                        </span>
                        <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                      </div>
                    </div>

                    {/* Expanded Descriptor */}
                    {isExpanded && (
                      <div className="ml-9 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2 mt-3 animate-in fade-in">
                        <div>
                          <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">
                            Descriptor Cualitativo Asignado ({levelObj.shortLabel}):
                          </span>
                          <p className="text-slate-700 mt-1 leading-relaxed bg-white p-3 rounded-lg border border-slate-200">
                            {assignedDescriptor}
                          </p>
                        </div>

                        <div className="pt-2 flex items-center justify-between text-[11px] text-[#848585]">
                          <span>Rango de la escala: <strong className="text-slate-700">{levelObj.scoreRange}</strong></span>
                          <span>Puntuación estimada en el criterio: <strong className="text-slate-700">{levelObj.nominalScore.toFixed(1)} / 5.0</strong></span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
