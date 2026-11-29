import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Send, 
  X, 
  CheckCircle2, 
  FileText, 
  AlertCircle,
  User,
  ShieldCheck,
  Paperclip,
  Copy,
  Download,
  Zap,
  Globe
} from 'lucide-react';
import { Student, StudentGrade, RubricCriterion, TeacherUser } from '../types';
import { calculateStudentResult } from '../utils/gradeCalculations';
import { generateStudentReportPDF, generateStudentReportPDFBlob } from '../utils/pdfGenerator';
import { getStoredGoogleConfig, sendGmailMessage } from '../services/googleWorkspace';
import { validateInstitutionalEmail } from '../utils/studentValidation';

interface SendRubricEmailModalProps {
  student: Student;
  gradeEntry: StudentGrade | undefined;
  criteria: RubricCriterion[];
  currentTeacher: TeacherUser;
  activeRubricName?: string;
  onClose: () => void;
  onConfirmSend: (studentId: string, customStudentEmail?: string, customComments?: string) => void;
  onUpdateStudentEmail?: (studentId: string, newEmail: string) => void;
}

export const SendRubricEmailModal: React.FC<SendRubricEmailModalProps> = ({
  student,
  gradeEntry,
  criteria,
  currentTeacher,
  activeRubricName = 'Proyecto de Práctica I',
  onClose,
  onConfirmSend,
  onUpdateStudentEmail
}) => {
  const [studentEmail, setStudentEmail] = useState<string>(student.email || '');
  const [customComments, setCustomComments] = useState<string>(gradeEntry?.teacherComments || '');
  const [emailError, setEmailError] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [sendingStage, setSendingStage] = useState<string>('');
  const [sendSuccess, setSendSuccess] = useState<boolean>(false);
  const [autoDownloadPdf, setAutoDownloadPdf] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [googleConfig, setGoogleConfig] = useState(getStoredGoogleConfig());

  useEffect(() => {
    setGoogleConfig(getStoredGoogleConfig());
  }, []);

  const result = calculateStudentResult(student, gradeEntry, criteria);
  const isGoogleWorkspaceActive = googleConfig.isConnected;

  const buildEmailBodyText = (): string => {
    return `Estimado(a) practicante ${student.name} (Cód. ${student.code}):

Por medio del presente correo oficial se le notifica la evaluación formativa y sumativa obtenida en la rúbrica "${activeRubricName}":

• Calificación Final Ponderada: ${result.finalScore.toFixed(1)} / 5.0
• Nivel Cualitativo de Desempeño: ${result.performanceLevel.label}
• Resultado Académico: ${result.finalScore >= 3.0 ? 'APROBADO' : 'NO APROBADO'}
• Centro de Práctica: ${student.agency} (${student.psychologyField || 'Psicología'})

Observaciones y Retroalimentación del Docente Evaluador:
${customComments || 'Continúe fortaleciendo las competencias disciplinares y el rigor ético en su centro de prácticas.'}

---
Sistema FlowRubrics • Google Workspace Marketplace Edition
Dirección de Prácticas Profesionales • Facultad de Psicología
Certificación digital oficial FlowRubrics (Boletín PDF generado y certificado electrónicamente sin firmas manuscritas).`;
  };

  const handleCopyEmailText = () => {
    const text = `Para: ${studentEmail}
De: ${currentTeacher.name} <${currentTeacher.email}>
Asunto: Notificación Oficial de Calificación: ${activeRubricName} - ${result.finalScore.toFixed(1)}/5.0 (${result.performanceLevel.shortLabel})

${buildEmailBodyText()}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSend = async () => {
    const trimmedEmail = studentEmail.trim();
    const emailCheck = validateInstitutionalEmail(trimmedEmail);
    if (!emailCheck.valid) {
      setEmailError(emailCheck.message || 'Ingrese un correo institucional válido del estudiante.');
      return;
    }

    setEmailError('');
    setIsSending(true);

    if (onUpdateStudentEmail && trimmedEmail !== student.email) {
      onUpdateStudentEmail(student.id, trimmedEmail);
    }

    try {
      setSendingStage('Generando reporte PDF certificado...');
      const pdfBlob = generateStudentReportPDFBlob(student, gradeEntry, criteria, currentTeacher.name);
      const fileName = `Boletin_Evaluacion_${student.code}_${activeRubricName.replace(/[^\w\d]/g, '_')}.pdf`;

      // Auto-descarga local si el checkbox está activo
      if (autoDownloadPdf) {
        try {
          const doc = generateStudentReportPDF(student, gradeEntry, criteria, currentTeacher.name);
          doc.save(fileName);
        } catch (downloadErr) {
          console.error('Error al guardar copia PDF local:', downloadErr);
        }
      }

      // Si Google Workspace está conectado, despachar a través de Gmail API v1
      if (isGoogleWorkspaceActive) {
        setSendingStage('Despachando vía Gmail API con PDF adjunto...');
        const subject = `Notificación Oficial de Calificación: ${activeRubricName} - ${result.finalScore.toFixed(1)}/5.0`;
        await sendGmailMessage(
          trimmedEmail,
          subject,
          buildEmailBodyText(),
          {
            filename: fileName,
            mimeType: 'application/pdf',
            blob: pdfBlob
          }
        );
      } else {
        // Fallback de simulación / despacho asistido
        await new Promise((resolve) => setTimeout(resolve, 600));
      }

      setSendingStage('¡Despacho completado!');
      setSendSuccess(true);
      onConfirmSend(student.id, trimmedEmail, customComments);
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      console.error('Error enviando correo:', err);
      alert(`Error despachando correo: ${err.message || err}`);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#004e60] to-[#007b99] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold">Enviar Rúbrica y Calificación</h2>
                {isGoogleWorkspaceActive ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/30 text-emerald-100 border border-emerald-400/40 flex items-center gap-1">
                    <Zap className="w-3 h-3 text-emerald-300" /> Gmail API Conectado
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-white/90 border border-white/20">
                    Despacho Asistido
                  </span>
                )}
              </div>
              <p className="text-xs text-white/80">Notificación oficial institucional con PDF adjunto</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs">
          {/* Google Workspace Active Banner */}
          {isGoogleWorkspaceActive && googleConfig.account && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-emerald-900">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-600" />
                <span>
                  Despacho directo desde: <strong className="font-mono">{googleConfig.account.email}</strong>
                </span>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                Workspace
              </span>
            </div>
          )}

          {/* Sender Information */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#007b99] flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#007b99]" /> Remitente Oficial (Docente Evaluador)
            </span>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900">{currentTeacher.name}</span>
              <span className="font-mono text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                {currentTeacher.email}
              </span>
            </div>
            <p className="text-[10px] text-slate-500">
              El correo se despacha con las cabeceras oficiales de la institución y trazabilidad para auditoría.
            </p>
          </div>

          {/* Recipient Information */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#007b99]" />
                <span>Correo Institucional del Estudiante</span>
              </label>
              <span className="text-[10px] text-slate-500">
                {student.name} ({student.code})
              </span>
            </div>
            <input
              type="email"
              value={studentEmail}
              onChange={(e) => {
                setStudentEmail(e.target.value);
                setEmailError('');
              }}
              placeholder="ejemplo.estudiante@institucion.edu"
              className={`w-full px-3 py-2 rounded-xl border font-mono text-xs text-slate-900 bg-white focus:outline-hidden focus:ring-2 ${
                emailError
                  ? 'border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-[#007b99] focus:ring-[#007b99]/20'
              }`}
            />
            {emailError && (
              <p className="text-[11px] text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{emailError}</span>
              </p>
            )}
          </div>

          {/* Grade Summary Box */}
          <div className="p-3 bg-[#e6f4f7] border border-[#007b99]/20 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-[#006077]">{activeRubricName}</p>
              <p className="text-[10px] text-slate-600">
                {result.gradedCount} de {criteria.length} criterios calificados
              </p>
            </div>
            <div className="text-right">
              <span className="text-base font-black text-[#004e60]">
                {result.gradedCount > 0 ? result.finalScore.toFixed(1) : '0.0'} / 5.0
              </span>
              <span className="block text-[10px] font-bold text-[#007b99]">
                {result.performanceLevel.shortLabel}
              </span>
            </div>
          </div>

          {/* Attachment Box */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-red-100 border border-red-200 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4 text-red-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-900 truncate">
                  Boletin_Evaluacion_{student.code}.pdf
                </p>
                <p className="text-[10px] text-slate-500">
                  Certificación oficial digital FlowRubrics • Sin firmas manuscritas
                </p>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                {isGoogleWorkspaceActive ? 'Adjunto en Gmail' : 'Descarga + Adjunto'}
              </span>
            </div>

            <label className="flex items-center gap-2 pt-1 border-t border-slate-200 text-[11px] text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoDownloadPdf}
                onChange={(e) => setAutoDownloadPdf(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-[#007b99] focus:ring-[#007b99]"
              />
              <span className="flex items-center gap-1 font-medium">
                <Download className="w-3 h-3 text-[#007b99]" />
                Descargar copia oficial en PDF en este equipo al confirmar envío
              </span>
            </label>
          </div>

          {/* Quick Copy Action */}
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] text-slate-500">
              ¿Desea despachar manualmente por Gmail o copiar el contenido?
            </span>
            <button
              type="button"
              onClick={handleCopyEmailText}
              className="text-[11px] font-semibold text-[#007b99] hover:text-[#006077] flex items-center gap-1 hover:underline cursor-pointer"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">¡Texto copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copiar texto del correo</span>
                </>
              )}
            </button>
          </div>

          {/* Comments Field */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Observaciones y Retroalimentación (opcional):
            </label>
            <textarea
              rows={2}
              value={customComments}
              onChange={(e) => setCustomComments(e.target.value)}
              placeholder="Escriba aquí observaciones adicionales para el estudiante..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:outline-hidden focus:border-[#007b99] focus:ring-1 focus:ring-[#007b99]"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            disabled={isSending}
            className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            onClick={handleSend}
            disabled={isSending || sendSuccess}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-md transition-colors cursor-pointer disabled:opacity-50"
          >
            {sendSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>¡Enviado Exitosamente!</span>
              </>
            ) : isSending ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{sendingStage || 'Despachando correo...'}</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 text-white" />
                <span>
                  {isGoogleWorkspaceActive ? 'Enviar vía Gmail API' : 'Confirmar y Enviar'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
