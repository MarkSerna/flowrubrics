import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  FileText, 
  Users, 
  Building2, 
  GraduationCap, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Loader2,
  FileCheck,
  Check,
  Network,
  Search,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { Student, TeacherUser, PracticeAgency } from '../types';
import { parseBulkDataFromFile, ParsedBulkEntityResult } from '../utils/fileImportParsers';
import { getPsychologyFieldInfo } from '../data/rubricData';
import { validateInstitutionalEmail } from '../utils/studentValidation';

interface BulkEntityImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmBulkImport: (data: {
    teachers: TeacherUser[];
    students: Student[];
    agencies: PracticeAgency[];
  }) => void;
  activeSemester: string;
  availableSemesters?: string[];
}

export const BulkEntityImportModal: React.FC<BulkEntityImportModalProps> = ({
  isOpen,
  onClose,
  onConfirmBulkImport,
  activeSemester,
  availableSemesters = ['2026-2', '2027-1']
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const [targetSemester, setTargetSemester] = useState(activeSemester);
  const [parsedData, setParsedData] = useState<ParsedBulkEntityResult | null>(null);
  const [previewTab, setPreviewTab] = useState<'STUDENTS' | 'TEACHERS' | 'AGENCIES' | 'TRACKING'>('TRACKING');
  const [searchFilter, setSearchFilter] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = async (file: File) => {
    setSelectedFile(file);
    setIsProcessing(true);
    setParseError(null);

    try {
      const result = await parseBulkDataFromFile(file, targetSemester);
      if (result.students.length === 0 && result.teachers.length === 0 && result.agencies.length === 0) {
        setParseError('No se identificaron registros válidos en el documento. Asegúrese de que contenga listados de nombres, correos o agencias.');
      } else {
        setParsedData(result);
        if (result.relationships.length > 0) setPreviewTab('TRACKING');
        else if (result.students.length > 0) setPreviewTab('STUDENTS');
        else if (result.teachers.length > 0) setPreviewTab('TEACHERS');
        else setPreviewTab('AGENCIES');
      }
    } catch (err: any) {
      console.error('Error procesando archivo masivo:', err);
      setParseError('Error al leer el archivo. Compruebe que no esté dañado o protegido con contraseña.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirm = () => {
    if (!parsedData) return;
    const validStudents = parsedData.students.filter((s) => validateInstitutionalEmail(s.email).valid);
    const invalidStudents = parsedData.students.filter((s) => !validateInstitutionalEmail(s.email).valid);
    if (invalidStudents.length > 0 && validStudents.length === 0 && parsedData.teachers.length === 0 && parsedData.agencies.length === 0) {
      setParseError(
        `Se bloquearon ${invalidStudents.length} estudiante(s) porque tienen correos personales o no institucionales (solo se admiten dominios .edu.co / .edu).`
      );
      return;
    }
    onConfirmBulkImport({
      teachers: parsedData.teachers,
      students: validStudents,
      agencies: parsedData.agencies
    });
    handleReset();
    onClose();
  };

  const handleReset = () => {
    setSelectedFile(null);
    setParsedData(null);
    setParseError(null);
    setSearchFilter('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#e6f4f7] text-[#007b99] flex items-center justify-center">
              <Users className="w-5 h-5 text-[#007b99]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Carga Masiva de Cohorte (Docentes, Practicantes y Agencias)
              </h2>
              <p className="text-xs text-slate-500">
                Sube un archivo de Excel, Word o PDF para incorporar información de una sola vez
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              handleReset();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {!parsedData ? (
            <>
              {/* Semester Selector */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-slate-800 block">
                    Semestre o Período para los Practicantes:
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Los practicantes quedarán matriculados en este período académico
                  </p>
                </div>
                <select
                  value={targetSemester}
                  onChange={(e) => setTargetSemester(e.target.value)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-hidden focus:border-[#007b99]"
                >
                  {availableSemesters.map((sem) => (
                    <option key={sem} value={sem}>
                      Semestre {sem}
                    </option>
                  ))}
                </select>
              </div>

              {/* Upload Dropzone */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                  dragActive
                    ? 'border-[#007b99] bg-[#e6f4f7]/40 scale-[1.01]'
                    : 'border-slate-300 hover:border-[#007b99]/60 hover:bg-slate-50/70'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx, .xls, .csv, .docx, .pdf, .txt"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-[#e6f4f7] flex items-center justify-center text-[#007b99] shadow-xs">
                  {isProcessing ? (
                    <Loader2 className="w-7 h-7 animate-spin text-[#007b99]" />
                  ) : (
                    <UploadCloud className="w-7 h-7 text-[#007b99]" />
                  )}
                </div>

                <h3 className="text-sm font-bold text-slate-900 mb-1">
                  {isProcessing ? 'Procesando listados y extrayendo registros...' : 'Arrastra tu archivo aquí o haz clic para seleccionarlo'}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
                  Admite archivos de <strong>Excel (.xlsx, .xls)</strong> con hojas por entidad o formato unificado, documentos de <strong>Word (.docx)</strong> o <strong>PDF (.pdf)</strong>
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Excel (.xlsx, .xls, .csv)
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                    <FileText className="w-3.5 h-3.5 text-blue-600" /> Word (.docx)
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                    <FileText className="w-3.5 h-3.5 text-rose-600" /> Documento PDF (.pdf)
                  </span>
                </div>
              </div>

              {parseError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{parseError}</span>
                </div>
              )}
            </>
          ) : (
            /* Preview of Extracted Data */
            <div className="space-y-4 animate-in fade-in">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  <span>
                    Archivo procesado: <strong>{selectedFile?.name}</strong>
                  </span>
                </div>
                <button
                  onClick={handleReset}
                  className="text-emerald-700 hover:underline font-bold text-[11px] cursor-pointer"
                >
                  Cambiar archivo
                </button>
              </div>

              {/* Summary Badges / Tab Selectors */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  onClick={() => setPreviewTab('TRACKING')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    previewTab === 'TRACKING'
                      ? 'border-[#007b99] bg-[#e6f4f7]/70 shadow-xs'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#848585] block">
                    Trazabilidad 360°
                  </span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-lg font-black text-slate-900">
                      {parsedData.relationships.length}
                    </span>
                    <Network className="w-4 h-4 text-[#007b99]" />
                  </div>
                </button>

                <button
                  onClick={() => setPreviewTab('STUDENTS')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    previewTab === 'STUDENTS'
                      ? 'border-[#007b99] bg-[#e6f4f7]/70 shadow-xs'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#848585] block">
                    Practicantes
                  </span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-lg font-black text-slate-900">
                      {parsedData.students.length}
                    </span>
                    <GraduationCap className="w-4 h-4 text-[#007b99]" />
                  </div>
                </button>

                <button
                  onClick={() => setPreviewTab('TEACHERS')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    previewTab === 'TEACHERS'
                      ? 'border-[#007b99] bg-[#e6f4f7]/70 shadow-xs'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#848585] block">
                    Docentes
                  </span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-lg font-black text-slate-900">
                      {parsedData.teachers.length}
                    </span>
                    <Users className="w-4 h-4 text-[#007b99]" />
                  </div>
                </button>

                <button
                  onClick={() => setPreviewTab('AGENCIES')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    previewTab === 'AGENCIES'
                      ? 'border-[#007b99] bg-[#e6f4f7]/70 shadow-xs'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#848585] block">
                    Agencias
                  </span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-lg font-black text-slate-900">
                      {parsedData.agencies.length}
                    </span>
                    <Building2 className="w-4 h-4 text-[#007b99]" />
                  </div>
                </button>
              </div>

              {/* Search bar for preview */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filtrar por estudiante, docente, agencia o ámbito..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:border-[#007b99]"
                />
              </div>

              {/* Tab Data Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <div className="max-h-64 overflow-y-auto">
                  {/* TAB 1: TRAZABILIDAD 360 */}
                  {previewTab === 'TRACKING' && (
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-[#848585] uppercase tracking-wider text-[10px] sticky top-0">
                        <tr>
                          <th className="px-3 py-2 font-semibold">Practicante (A Crear)</th>
                          <th className="px-3 py-2 font-semibold">Agencia de Práctica</th>
                          <th className="px-3 py-2 font-semibold">Ámbito</th>
                          <th className="px-3 py-2 font-semibold">Docente Evaluador</th>
                          <th className="px-3 py-2 font-semibold text-center">Trazabilidad</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {parsedData.relationships
                          .filter((rel) => {
                            if (!searchFilter) return true;
                            const q = searchFilter.toLowerCase();
                            return (
                              rel.studentName.toLowerCase().includes(q) ||
                              rel.studentCode.toLowerCase().includes(q) ||
                              rel.agencyName.toLowerCase().includes(q) ||
                              rel.field.toLowerCase().includes(q) ||
                              rel.teacherName.toLowerCase().includes(q)
                            );
                          })
                          .map((rel, i) => {
                            const pInfo = getPsychologyFieldInfo(rel.field);
                            return (
                              <tr key={i} className="hover:bg-slate-50">
                                <td className="px-3 py-2">
                                  <div className="font-bold text-slate-900">{rel.studentName}</div>
                                  <div className="text-[10px] text-slate-500 font-mono">
                                    Cód: {rel.studentCode} {rel.studentEmail ? `• ${rel.studentEmail}` : ''}
                                  </div>
                                </td>
                                <td className="px-3 py-2">
                                  <div className="font-semibold text-slate-800">{rel.agencyName}</div>
                                </td>
                                <td className="px-3 py-2">
                                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${pInfo.badgeBg} ${pInfo.badgeText} ${pInfo.borderColor}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${pInfo.dotColor}`}></span>
                                    {pInfo.id}
                                  </span>
                                </td>
                                <td className="px-3 py-2">
                                  <div className="font-medium text-slate-900">{rel.teacherName}</div>
                                  <div className="text-[10px] text-slate-500 font-mono">{rel.teacherEmail || 'docente@flowrubrics.app'}</div>
                                </td>
                                <td className="px-3 py-2 text-center">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200">
                                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                    Rastreado
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  )}

                  {/* TAB 2: ESTUDIANTES */}
                  {previewTab === 'STUDENTS' && (
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-[#848585] uppercase tracking-wider text-[10px] sticky top-0">
                        <tr>
                          <th className="px-3 py-2 font-semibold">Código</th>
                          <th className="px-3 py-2 font-semibold">Documento</th>
                          <th className="px-3 py-2 font-semibold">Estudiante</th>
                          <th className="px-3 py-2 font-semibold">Correo Institucional</th>
                          <th className="px-3 py-2 font-semibold">Agencia</th>
                          <th className="px-3 py-2 font-semibold">Ámbito</th>
                          <th className="px-3 py-2 font-semibold">Docente</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {parsedData.students
                          .filter((stu) => {
                            if (!searchFilter) return true;
                            const q = searchFilter.toLowerCase();
                            return (
                              stu.name.toLowerCase().includes(q) ||
                              stu.code.toLowerCase().includes(q) ||
                              stu.agency.toLowerCase().includes(q) ||
                              (stu.supervisor && stu.supervisor.toLowerCase().includes(q))
                            );
                          })
                          .map((stu, i) => {
                            const pInfo = getPsychologyFieldInfo(stu.psychologyField || stu.agencyField);
                            const teacher = parsedData.teachers.find((t) => t.id === stu.assignedTeacherId);
                            return (
                              <tr key={stu.id || i} className="hover:bg-slate-50">
                                <td className="px-3 py-2 font-mono font-bold text-slate-900">{stu.code}</td>
                                <td className="px-3 py-2 font-mono text-[11px] text-slate-600">
                                  {stu.docType || 'CC'} {stu.docNumber || '—'}
                                </td>
                                <td className="px-3 py-2 font-medium text-slate-800">{stu.name}</td>
                                <td className="px-3 py-2 text-slate-600 font-mono text-[11px]">{stu.email}</td>
                                <td className="px-3 py-2 text-slate-600">{stu.agency}</td>
                                <td className="px-3 py-2">
                                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${pInfo.badgeBg} ${pInfo.badgeText} ${pInfo.borderColor}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${pInfo.dotColor}`}></span>
                                    {pInfo.id}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-slate-700 font-medium">
                                  {teacher ? teacher.name : (stu.supervisor || 'Docente Evaluador')}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  )}

                  {/* TAB 3: DOCENTES */}
                  {previewTab === 'TEACHERS' && (
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-[#848585] uppercase tracking-wider text-[10px] sticky top-0">
                        <tr>
                          <th className="px-3 py-2 font-semibold">Nombre Docente</th>
                          <th className="px-3 py-2 font-semibold">Correo Institucional</th>
                          <th className="px-3 py-2 font-semibold">Rol</th>
                          <th className="px-3 py-2 font-semibold text-center">Practicantes a Cargo</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {parsedData.teachers
                          .filter((tch) => {
                            if (!searchFilter) return true;
                            const q = searchFilter.toLowerCase();
                            return tch.name.toLowerCase().includes(q) || tch.email.toLowerCase().includes(q);
                          })
                          .map((tch, i) => {
                            const assignedStudentsCount = parsedData.students.filter(
                              (s) => s.assignedTeacherId === tch.id || s.supervisor?.toLowerCase() === tch.name.toLowerCase()
                            ).length;
                            return (
                              <tr key={tch.id || i} className="hover:bg-slate-50">
                                <td className="px-3 py-2 font-bold text-slate-900">{tch.name}</td>
                                <td className="px-3 py-2 text-slate-600 font-mono text-[11px]">{tch.email}</td>
                                <td className="px-3 py-2">
                                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[10px]">
                                    {tch.role}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-center">
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#e6f4f7] text-[#007b99] font-bold text-[10px]">
                                    {assignedStudentsCount} practicantes
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  )}

                  {/* TAB 4: AGENCIAS */}
                  {previewTab === 'AGENCIES' && (
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-50 border-b border-slate-200 text-[#848585] uppercase tracking-wider text-[10px] sticky top-0">
                        <tr>
                          <th className="px-3 py-2 font-semibold">Nombre de la Agencia</th>
                          <th className="px-3 py-2 font-semibold">Ámbito / Especialidad</th>
                          <th className="px-3 py-2 font-semibold">Ubicación</th>
                          <th className="px-3 py-2 font-semibold text-center">Practicantes Asignados</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {parsedData.agencies
                          .filter((ag) => {
                            if (!searchFilter) return true;
                            const q = searchFilter.toLowerCase();
                            return ag.name.toLowerCase().includes(q) || ag.psychologyField.toLowerCase().includes(q);
                          })
                          .map((ag, i) => {
                            const studentsInAgency = parsedData.students.filter(
                              (s) => s.agency.toLowerCase().trim() === ag.name.toLowerCase().trim()
                            ).length;
                            const pInfo = getPsychologyFieldInfo(ag.psychologyField);
                            return (
                              <tr key={i} className="hover:bg-slate-50">
                                <td className="px-3 py-2 font-bold text-slate-900">{ag.name}</td>
                                <td className="px-3 py-2">
                                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${pInfo.badgeBg} ${pInfo.badgeText} ${pInfo.borderColor}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${pInfo.dotColor}`}></span>
                                    {pInfo.id}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-slate-500">{ag.address || ag.city || 'Medellín, Antioquia'}</td>
                                <td className="px-3 py-2 text-center">
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold text-[10px]">
                                    {studentsInAgency} practicantes
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between">
          <button
            onClick={() => {
              handleReset();
              onClose();
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          {parsedData && (
            <button
              onClick={handleConfirm}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-white" />
              <span>
                Crear {parsedData.students.length} Estudiantes y Vincular {parsedData.teachers.length} Docentes y {parsedData.agencies.length} Agencias
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
