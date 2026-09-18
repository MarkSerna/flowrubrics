import React, { useState } from 'react';
import { 
  X, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  CheckCircle2, 
  Award, 
  TrendingUp, 
  Users,
  Building
} from 'lucide-react';
import { RubricCriterion, Student, StudentGrade } from '../types';
import { computeGroupStats, calculateStudentResult } from '../utils/gradeCalculations';
import { generateSemesterReportPDF, generateConsolidatedMatrixPDF, exportToCSV } from '../utils/pdfGenerator';
import { exportToExcel } from '../utils/excelExport';

interface SemesterReportModalProps {
  students: Student[];
  grades: Record<string, StudentGrade>;
  criteria: RubricCriterion[];
  onClose: () => void;
  coordinatorName: string;
}

export const SemesterReportModal: React.FC<SemesterReportModalProps> = ({
  students,
  grades,
  criteria,
  onClose,
  coordinatorName
}) => {
  const [academicTerm, setAcademicTerm] = useState('2026-2');
  const [reportTitle, setReportTitle] = useState('Informe Semestral Consolidado - Proyecto de Práctica en Psicología');
  const stats = computeGroupStats(students, grades, criteria);

  const handleDownloadPDF = () => {
    const doc = generateSemesterReportPDF(students, grades, criteria, academicTerm);
    doc.save(`Informe_Semestral_Practicas_Psicologia_${academicTerm}.pdf`);
  };

  const handleDownloadConsolidatedMatrixPDF = () => {
    const doc = generateConsolidatedMatrixPDF(students, grades, criteria, academicTerm, coordinatorName);
    doc.save(`Matriz_Consolidada_Criterios_Psicologia_${academicTerm}.pdf`);
  };

  const handleExportCSV = () => {
    exportToExcel(students, grades, criteria, {
      academicTerm,
      evaluatorName: coordinatorName,
      rubricTitle: reportTitle
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl my-6 flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Exportación de Informe Semestral Detallado
              </h3>
              <p className="text-xs text-slate-500">
                Documento institucional para comités de currículo, decanatura y acreditación académica.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Settings for report */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Título del Informe</label>
              <input
                type="text"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Período Académico</label>
              <input
                type="text"
                value={academicTerm}
                onChange={(e) => setAcademicTerm(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 bg-white font-mono"
              />
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl border border-slate-200 bg-white">
              <span className="text-[11px] text-slate-500 font-medium">Estudiantes</span>
              <p className="text-lg font-bold font-mono text-slate-900">{stats.totalStudents}</p>
            </div>
            <div className="p-3 rounded-xl border border-slate-200 bg-white">
              <span className="text-[11px] text-slate-500 font-medium">Promedio Cohorte</span>
              <p className="text-lg font-bold font-mono text-emerald-700">{stats.classAverage.toFixed(1)} / 5.0</p>
            </div>
            <div className="p-3 rounded-xl border border-slate-200 bg-white">
              <span className="text-[11px] text-slate-500 font-medium">Tasa de Aprobación</span>
              <p className="text-lg font-bold font-mono text-blue-700">
                {Math.round((stats.approvedCount / (stats.totalStudents || 1)) * 100)}%
              </p>
            </div>
            <div className="p-3 rounded-xl border border-slate-200 bg-white">
              <span className="text-[11px] text-slate-500 font-medium">Evaluaciones Listas</span>
              <p className="text-lg font-bold font-mono text-purple-700">
                {stats.fullyEvaluatedCount} de {stats.totalStudents}
              </p>
            </div>
          </div>

          {/* Student Roster Summary */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-700">
              <span>Listado Consolidado</span>
              <span>Nota Final Ponderada</span>
            </div>
            <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 text-xs">
              {students.map((s) => {
                const res = calculateStudentResult(s, grades[s.id], criteria);
                return (
                  <div key={s.id} className="p-2.5 flex items-center justify-between hover:bg-slate-50">
                    <div className="min-w-0 pr-2">
                      <p className="font-bold text-slate-900 truncate">{s.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{s.agency}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className={`font-mono font-bold px-2 py-0.5 rounded-md ${
                        res.finalScore >= 3.0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {res.gradedCount > 0 ? res.finalScore.toFixed(1) : '0.0'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2 flex-wrap">
          <button
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Descargar CSV / Excel</span>
          </button>
          <button
            onClick={handleDownloadConsolidatedMatrixPDF}
            title="Descarga documento con todos los criterios y notas de cada estudiante, resaltando la nota final"
            className="px-3.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-700" />
            <span>Descargar Matriz de Criterios (PDF)</span>
          </button>
          <button
            onClick={handleDownloadPDF}
            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Informe Semestral PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};
