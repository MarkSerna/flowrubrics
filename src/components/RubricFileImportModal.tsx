import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  FileText, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Sparkles, 
  Sliders, 
  ChevronRight,
  Loader2,
  HelpCircle,
  Layers,
  FileCheck
} from 'lucide-react';
import { PracticeRubric, RubricCriterion } from '../types';
import { parseRubricFromFile } from '../utils/fileImportParsers';

interface RubricFileImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportRubric: (newRubric: PracticeRubric) => void;
  activeSemester: string;
  availableSemesters?: string[];
}

export const RubricFileImportModal: React.FC<RubricFileImportModalProps> = ({
  isOpen,
  onClose,
  onImportRubric,
  activeSemester,
  availableSemesters = ['2026-2', '2027-1']
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  
  // Parsed preview
  const [parsedName, setParsedName] = useState('');
  const [parsedCode, setParsedCode] = useState('');
  const [parsedDescription, setParsedDescription] = useState('');
  const [parsedSemester, setParsedSemester] = useState(activeSemester);
  const [parsedCriteria, setParsedCriteria] = useState<RubricCriterion[]>([]);
  const [isStepPreview, setIsStepPreview] = useState(false);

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
      const result = await parseRubricFromFile(file, parsedSemester);
      setParsedName(result.name);
      setParsedCode(result.code);
      setParsedDescription(result.description);
      setParsedCriteria(result.criteria);
      setIsStepPreview(true);
    } catch (err: any) {
      console.error('Error procesando archivo de rúbrica:', err);
      setParseError('No se pudo procesar el archivo. Verifique que sea un documento válido de Excel (.xlsx, .xls), Word (.docx) o PDF (.pdf).');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmImport = () => {
    if (!parsedName.trim() || parsedCriteria.length === 0) {
      setParseError('Debe incluir al menos un criterio válido en la rúbrica.');
      return;
    }

    const newRubric: PracticeRubric = {
      id: `rub-imp-${Date.now()}`,
      code: parsedCode || `RUB-${Date.now().toString().slice(-4)}`,
      name: parsedName,
      productName: parsedName.replace(/^Rúbrica:\s*/i, ''),
      description: parsedDescription || 'Rúbrica institucional importada desde archivo.',
      semester: parsedSemester,
      criteria: parsedCriteria,
      scaleLevels: [], // Inherits default standard scales
      createdAt: new Date().toISOString().slice(0, 10),
      updatedAt: new Date().toISOString().slice(0, 10),
      isActive: true
    };

    onImportRubric(newRubric);
    handleReset();
    onClose();
  };

  const handleReset = () => {
    setSelectedFile(null);
    setIsStepPreview(false);
    setParseError(null);
    setParsedCriteria([]);
  };

  const totalWeight = parsedCriteria.reduce((sum, c) => sum + (c.weightPercent || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#e6f4f7] text-[#007b99] flex items-center justify-center">
              <UploadCloud className="w-5 h-5 text-[#007b99]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Importar Rúbrica desde Archivo
              </h2>
              <p className="text-xs text-slate-500">
                Sube un archivo de Excel, Word o PDF para extraer criterios y ponderaciones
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

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {!isStepPreview ? (
            <>
              {/* Semester target selector */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-slate-800 block">
                    Semestre o Período Académico Destino:
                  </label>
                  <p className="text-[11px] text-slate-500">
                    La rúbrica quedará asociada a este período
                  </p>
                </div>
                <select
                  value={parsedSemester}
                  onChange={(e) => setParsedSemester(e.target.value)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-hidden focus:border-[#007b99]"
                >
                  {availableSemesters.map((sem) => (
                    <option key={sem} value={sem}>
                      Semestre {sem}
                    </option>
                  ))}
                </select>
              </div>

              {/* Drag & Drop Zone */}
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
                  {isProcessing ? 'Analizando documento y extrayendo criterios...' : 'Arrastra tu archivo aquí o haz clic para seleccionarlo'}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
                  Acepta libros de <strong>Excel (.xlsx, .xls, .csv)</strong>, documentos de <strong>Word (.docx)</strong> o archivos <strong>PDF (.pdf)</strong>
                </p>

                {/* Formats Pills */}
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

              {/* Instructions Guide */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-2">
                <span className="font-bold text-slate-800 flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 text-[#007b99]" /> Estructura recomendada para el archivo:
                </span>
                <ul className="list-disc pl-5 space-y-1 text-[11px] text-slate-600">
                  <li><strong>En Excel:</strong> Columnas con <em>Componente</em>, <em>Criterio</em>, <em>Peso / %</em> y descriptores de escala.</li>
                  <li><strong>En Word o PDF:</strong> Títulos de componentes o listados con porcentajes claros (ej: <code>1. Diagnóstico Contextual (20%)</code>).</li>
                  <li>El sistema normalizará automáticamente las ponderaciones si no suman exactamente el 100%.</li>
                </ul>
              </div>
            </>
          ) : (
            /* Step 2: Preview & Confirmation */
            <div className="space-y-4 animate-in fade-in">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  <span>
                    Archivo procesado con éxito: <strong>{selectedFile?.name}</strong>
                  </span>
                </div>
                <button
                  onClick={handleReset}
                  className="text-emerald-700 hover:underline font-bold text-[11px] cursor-pointer"
                >
                  Cambiar archivo
                </button>
              </div>

              {/* Rubric Details Form */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Nombre de la Rúbrica:</label>
                  <input
                    type="text"
                    value={parsedName}
                    onChange={(e) => setParsedName(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 font-semibold text-slate-900 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Código Oficial:</label>
                  <input
                    type="text"
                    value={parsedCode}
                    onChange={(e) => setParsedCode(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 font-mono text-slate-900 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
              </div>

              {/* Extracted Criteria List */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-800">
                    Criterios Detectados ({parsedCriteria.length})
                  </span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                    Math.abs(totalWeight - 100) < 0.5
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    Peso Total: {totalWeight}%
                  </span>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 max-h-60 overflow-y-auto bg-slate-50/50">
                  {parsedCriteria.map((crit, idx) => (
                    <div key={crit.id || idx} className="p-3 flex items-start justify-between gap-3 bg-white hover:bg-slate-50/80 transition-colors">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                            {crit.component}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900">
                          {idx + 1}. {crit.name}
                        </h4>
                        <p className="text-[11px] text-slate-500 italic line-clamp-1">
                          "{crit.descriptors.EXCELLENT}"
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-xs font-black text-[#007b99] bg-[#e6f4f7] px-2 py-1 rounded-md border border-[#007b99]/30">
                          {crit.weightPercent}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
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

          {isStepPreview && (
            <button
              onClick={handleConfirmImport}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-white" />
              <span>Guardar y Aplicar Rúbrica</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
