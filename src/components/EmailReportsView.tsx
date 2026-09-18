import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Send, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Download, 
  Eye, 
  Settings, 
  Paperclip,
  CheckCheck,
  AlertCircle,
  Inbox,
  Award,
  BookOpen,
  Edit3,
  Check,
  UserCheck
} from 'lucide-react';
import { PracticeRubric, RubricCriterion, Student, StudentEmailMessage, StudentGrade, TeacherUser } from '../types';
import { calculateStudentResult, getScaleLevelById } from '../utils/gradeCalculations';
import { generateStudentReportPDF, generateConsolidatedMatrixPDF } from '../utils/pdfGenerator';
import confetti from 'canvas-confetti';
import { FlowRubricsIcon, FlowRubricsGraphicElement } from './AmigoBrand';

interface EmailReportsViewProps {
  students: Student[];
  grades: Record<string, StudentGrade>;
  criteria: RubricCriterion[];
  onMarkEmailSent: (studentId: string, customStudentEmail?: string) => void;
  currentEvaluatorName: string;
  currentTeacher?: TeacherUser;
  onUpdateStudentEmail?: (studentId: string, newEmail: string) => void;
  onAddAuditLog: (action: string, category: any, details: string, severity?: any) => void;
  activeRubricName?: string;
  studentEmails?: StudentEmailMessage[];
}

export const EmailReportsView: React.FC<EmailReportsViewProps> = ({
  students,
  grades,
  criteria,
  onMarkEmailSent,
  currentEvaluatorName,
  currentTeacher,
  onUpdateStudentEmail,
  onAddAuditLog,
  activeRubricName = 'Proyecto de Práctica I (Cohorte 2026-2)',
  studentEmails = []
}) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || '');
  const [emailSubject, setEmailSubject] = useState(
    `Notificación Oficial de Calificación: Rúbrica ${activeRubricName}`
  );

  const [isSendingBatch, setIsSendingBatch] = useState(false);
  const [batchProgress, setBatchProgress] = useState(0);

  const selectedStudent = students.find((s) => s.id === selectedStudentId) || students[0];
  const [studentEmailInput, setStudentEmailInput] = useState<string>(selectedStudent?.email || '');
  const [emailSavedSuccess, setEmailSavedSuccess] = useState<boolean>(false);

  // Sync email input when selected student changes
  useEffect(() => {
    if (selectedStudent) {
      setStudentEmailInput(selectedStudent.email || '');
      setEmailSavedSuccess(false);
    }
  }, [selectedStudent?.id]);

  // Sync selected student when active students array changes
  useEffect(() => {
    if (students.length > 0 && !students.some((s) => s.id === selectedStudentId)) {
      setSelectedStudentId(students[0].id);
    }
  }, [students, selectedStudentId]);

  const selectedGrade = grades[selectedStudent.id];
  const selectedResult = calculateStudentResult(selectedStudent, selectedGrade, criteria);
  const isSelectedSent = !!selectedGrade?.emailSent;

  // Teacher institutional email (from currentTeacher or fallback)
  const teacherInstitutionalEmail = currentTeacher?.email || 'olga.guarin@flowrubrics.app';
  const teacherInstitutionalName = currentTeacher?.name || currentEvaluatorName;

  // Handle saving modified or newly added student institutional email
  const handleSaveStudentEmail = () => {
    const trimmed = studentEmailInput.trim();
    if (!trimmed || !trimmed.includes('@')) {
      alert('Por favor ingrese un correo institucional válido.');
      return;
    }
    if (onUpdateStudentEmail) {
      onUpdateStudentEmail(selectedStudent.id, trimmed);
      setEmailSavedSuccess(true);
      setTimeout(() => setEmailSavedSuccess(false), 2500);
      onAddAuditLog(
        'ACTUALIZACION_CORREO_INSTITUCIONAL',
        'CORREO',
        `Docente ${teacherInstitutionalName} actualizó el correo institucional de ${selectedStudent.name} a: ${trimmed}.`
      );
    }
  };

  // Send single email
  const handleSendSingleEmail = (student: Student) => {
    const trimmedEmail = studentEmailInput.trim();
    if (trimmedEmail && trimmedEmail !== student.email && onUpdateStudentEmail) {
      onUpdateStudentEmail(student.id, trimmedEmail);
    }

    onMarkEmailSent(student.id, trimmedEmail || student.email);
    confetti({ particleCount: 50, spread: 50, origin: { y: 0.7 } });
    onAddAuditLog(
      'CORREO_NOTIFICACION_ENVIADO',
      'CORREO',
      `Rúbrica oficial con nota (${selectedResult.finalScore.toFixed(1)}/5.0) y PDF remitida desde el correo institucional del docente (${teacherInstitutionalEmail}) al correo institucional del estudiante ${student.name} (${trimmedEmail || student.email}).`
    );
  };

  // Send batch emails
  const handleSendBatch = async () => {
    const qualifiedStudents = students.filter(
      (s) => calculateStudentResult(s, grades[s.id], criteria).gradedCount > 0
    );

    if (qualifiedStudents.length === 0) {
      alert('No hay estudiantes calificados para enviar reportes.');
      return;
    }

    setIsSendingBatch(true);
    setBatchProgress(0);

    for (let i = 0; i < qualifiedStudents.length; i++) {
      const s = qualifiedStudents[i];
      await new Promise((resolve) => setTimeout(resolve, 300));
      onMarkEmailSent(s.id);
      setBatchProgress(Math.round(((i + 1) / qualifiedStudents.length) * 100));
    }

    setIsSendingBatch(false);
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    onAddAuditLog(
      'ENVIO_MASIVO_REPORTES_CORREO',
      'CORREO',
      `Envío masivo completado. ${qualifiedStudents.length} correos con notas finales, descriptores y PDFs remitidos a los estudiantes evaluados.`
    );
  };

  // Download Individual PDF
  const handleDownloadPDF = (student: Student) => {
    const doc = generateStudentReportPDF(student, grades[student.id], criteria, currentEvaluatorName);
    doc.save(`Reporte_Oficial_${student.code}_${student.name.replace(/\s+/g, '_')}.pdf`);
  };

  // Download Matrix PDF
  const handleDownloadMatrixPDF = () => {
    const doc = generateConsolidatedMatrixPDF(students, grades, criteria, '2026-2', currentEvaluatorName);
    doc.save(`Matriz_Consolidada_Criterios_FlowRubrics_2026-2.pdf`);
    onAddAuditLog(
      'DESCARGA_MATRIZ_DESDE_MODULO_CORREO',
      'EXPORTACION',
      'Matriz de criterios y notas finales descargada en PDF desde el módulo de correos.'
    );
  };

  const sentCount = students.filter((s) => !!grades[s.id]?.emailSent).length;
  const pendingCount = students.length - sentCount;

  return (
    <div className="w-full space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#e6f4f7] text-[#007b99] font-bold border border-[#007b99]/30">
              {sentCount} Notificaciones Enviadas
            </span>
            {pendingCount > 0 && (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#fef5e6] text-[#f39200] font-bold border border-[#f39200]/40">
                {pendingCount} Pendientes de Envío
              </span>
            )}
          </div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 mt-1 flex items-center gap-2">
            <Mail className="w-5 h-5 text-[#007b99]" />
            <span>Envío de Rúbricas y Calificaciones por Correo a Estudiantes</span>
          </h1>
          <p className="text-xs text-[#848585] mt-0.5">
            Remita la rúbrica valorativa oficial a cada estudiante con su nota final, el detalle y descriptor de cada criterio evaluado y el PDF adjunto.
          </p>
        </div>

        {/* Action Buttons: Batch Send & Download Matrix PDF */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleDownloadMatrixPDF}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#007b99]" />
            <span>Descargar Matriz PDF</span>
          </button>

          <button
            onClick={handleSendBatch}
            disabled={isSendingBatch || pendingCount === 0}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs transition-all cursor-pointer ${
              pendingCount > 0
                ? 'bg-[#007b99] hover:bg-[#006077]'
                : 'bg-slate-300 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>{isSendingBatch ? `Enviando (${batchProgress}%)` : `Enviar a Todos (${pendingCount})`}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Students List (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Estudiantes Evaluados ({students.length})
            </span>
            <span className="text-[11px] text-[#848585]">
              {sentCount} enviados
            </span>
          </div>

          <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
            {students.map((student) => {
              const res = calculateStudentResult(student, grades[student.id], criteria);
              const isSent = !!grades[student.id]?.emailSent;
              const isSelected = student.id === selectedStudent.id;

              return (
                <div
                  key={student.id}
                  onClick={() => setSelectedStudentId(student.id)}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'border-[#007b99] bg-[#e6f4f7]/60 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-xs font-bold line-clamp-1 ${isSelected ? 'text-[#006077]' : 'text-slate-900'}`}>
                      {student.name}
                    </p>
                    {isSent ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/30 flex items-center gap-1 shrink-0">
                        <CheckCheck className="w-3 h-3 text-[#007b99]" /> Enviado
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#fef5e6] text-[#f39200] border border-[#f39200]/30 flex items-center gap-1 shrink-0">
                        <Clock className="w-3 h-3 text-[#f39200]" /> Pendiente
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-[#848585] mt-0.5 truncate">
                    {student.agency} • {student.code}
                  </p>

                  <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-100 text-[11px]">
                    <span className="font-semibold text-slate-700">
                      Nota: <strong className="text-slate-900">{res.finalScore.toFixed(1)} / 5.0</strong>
                    </span>
                    <span className={`px-2 py-0.2 rounded-md font-bold text-[10px] border ${res.performanceLevel.bgColor} ${res.performanceLevel.color}`}>
                      {res.performanceLevel.shortLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Live Email Preview (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#007b99]">
                Vista Previa del Correo Electrónico
              </span>
              <h2 className="text-base font-bold text-slate-900">
                Notificación a: {selectedStudent.name}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleDownloadPDF(selectedStudent)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#007b99]" />
                <span>Ver PDF Adjunto</span>
              </button>

              <button
                onClick={() => handleSendSingleEmail(selectedStudent)}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSelectedSent ? 'Reenviar Notificación' : 'Enviar Rúbrica Ahora'}</span>
              </button>
            </div>
          </div>

          {/* Email Headers Field */}
          <div className="space-y-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            {/* Sender: Teacher Institutional Email */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 items-center">
              <span className="sm:col-span-2 font-bold text-[#848585]">De:</span>
              <div className="sm:col-span-10 flex flex-wrap items-center gap-2">
                <span className="text-slate-900 font-semibold">
                  {teacherInstitutionalName}
                </span>
                <span className="font-mono text-slate-700 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                  {teacherInstitutionalEmail}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/30">
                  Correo institucional del docente
                </span>
              </div>
            </div>

            {/* Recipient: Student Institutional Email with Edit / Add option */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 items-center">
              <span className="sm:col-span-2 font-bold text-[#848585]">Para:</span>
              <div className="sm:col-span-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <span className="font-semibold text-slate-900 shrink-0">
                  {selectedStudent.name}
                </span>
                <div className="flex items-center gap-1.5 flex-1 min-w-[240px]">
                  <input
                    type="email"
                    value={studentEmailInput}
                    onChange={(e) => {
                      setStudentEmailInput(e.target.value);
                      setEmailSavedSuccess(false);
                    }}
                    placeholder="correo.institucional@estudiante.edu.co"
                    className="w-full text-xs font-mono px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-hidden focus:border-[#007b99] focus:ring-1 focus:ring-[#007b99]"
                    title="Editar o agregar el correo institucional del estudiante"
                  />
                  <button
                    onClick={handleSaveStudentEmail}
                    className="px-2.5 py-1.5 rounded-lg bg-[#e6f4f7] hover:bg-[#d0ecf2] text-[#007b99] border border-[#007b99]/30 text-[11px] font-bold shrink-0 transition-colors flex items-center gap-1 cursor-pointer"
                    title="Guardar correo institucional del estudiante"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Guardar</span>
                  </button>
                </div>
                {emailSavedSuccess && (
                  <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 shrink-0 animate-in fade-in">
                    ✓ Correo actualizado
                  </span>
                )}
              </div>
            </div>

            {/* Subject */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 items-center">
              <span className="sm:col-span-2 font-bold text-[#848585]">Asunto:</span>
              <input
                type="text"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                className="sm:col-span-10 p-1.5 text-xs bg-white rounded-md border border-slate-300 font-semibold text-slate-900 focus:outline-hidden focus:border-[#007b99]"
              />
            </div>
          </div>

          {/* Mock Email Body */}
          <div className="border border-slate-200 rounded-xl p-5 bg-white space-y-4">
            {/* Header of the Email */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#007b99] text-white flex items-center justify-center">
                  <Mail className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase">
                    RÚBRICA DE PRÁCTICAS
                  </h3>
                  <p className="text-[10px] text-[#848585]">Notificación de Calificación y Descriptores</p>
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#fef5e6] text-[#f39200] font-bold border border-[#f39200]/30">
                Cohorte 2026-2
              </span>
            </div>

            <p className="text-xs text-slate-800 leading-relaxed">
              Estimado(a) practicante <strong>{selectedStudent.name}</strong> (Cód. {selectedStudent.code}):
            </p>

            <p className="text-xs text-slate-700 leading-relaxed">
              Por medio de la presente comunicación oficial se notifica la valoración obtenida en la rúbrica de evaluación correspondiente al producto <strong>{activeRubricName}</strong>, cursado en la agencia <strong>{selectedStudent.agency}</strong> bajo la supervisión de la docente <strong>{currentEvaluatorName}</strong>.
            </p>

            {/* Score Hero Callout */}
            <div className="bg-linear-to-r from-[#e6f4f7] via-white to-[#fef5e6] border border-[#007b99]/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold text-[#007b99] uppercase tracking-wider block">
                  Calificación Cuantitativa Final
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-3xl font-black text-slate-900">
                    {selectedResult.finalScore.toFixed(1)}
                  </span>
                  <span className="text-xs text-[#848585]">/ 5.0</span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${selectedResult.performanceLevel.bgColor} ${selectedResult.performanceLevel.color}`}>
                    {selectedResult.performanceLevel.label}
                  </span>
                </div>
              </div>

              <div className="text-right sm:border-l sm:border-slate-200 sm:pl-4">
                <span className="text-[10px] font-bold text-[#848585] uppercase block">
                  Estado
                </span>
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full inline-block mt-0.5 ${
                  selectedResult.finalScore >= 3.0
                    ? 'bg-[#007b99] text-white'
                    : 'bg-rose-600 text-white'
                }`}>
                  {selectedResult.finalScore >= 3.0 ? 'APROBADO' : 'NO APROBADO'}
                </span>
              </div>
            </div>

            {/* Evaluator Qualitative Comments */}
            {selectedGrade?.teacherComments && (
              <div className="bg-[#fef5e6] border border-[#f39200]/30 rounded-xl p-3.5 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#d98200] block">
                  Observaciones y Retroalimentación Cualitativa de la Docente:
                </span>
                <p className="text-xs text-slate-800 italic">
                  "{selectedGrade.teacherComments}"
                </p>
              </div>
            )}

            {/* Detailed Criteria Breakdown in the Email */}
            <div className="space-y-2 pt-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-800 block">
                Detalle Cualitativo por Criterio de Evaluación:
              </span>

              <div className="space-y-2">
                {criteria.map((crit, idx) => {
                  const assignedLevelId = selectedGrade?.evaluations?.[crit.id] || 'UNGRADED';
                  const levelObj = getScaleLevelById(assignedLevelId);
                  const assignedDescriptor = crit.descriptors[assignedLevelId] || crit.descriptors.UNGRADED;

                  return (
                    <div
                      key={crit.id}
                      className="text-xs border border-slate-200 rounded-lg p-3 bg-slate-50/50 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">
                          {idx + 1}. {crit.name} (Peso: {crit.weightPercent}%)
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.2 rounded-md border ${levelObj.bgColor} ${levelObj.color}`}>
                          {levelObj.shortLabel} ({levelObj.scoreRange})
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 italic bg-white p-2 rounded border border-slate-200 mt-1">
                        "{assignedDescriptor}"
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Attachment pill */}
            <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <Paperclip className="w-4 h-4 text-[#007b99]" />
                <span className="font-semibold text-slate-800">
                  Reporte_Oficial_{selectedStudent.code}.pdf
                </span>
                <span className="text-[11px] text-[#848585]">(Matriz y Descriptores Completos)</span>
              </div>
              <span className="text-[10px] font-medium text-[#848585]">
                Rúbrica de prácticas • Certificado E2EE
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
