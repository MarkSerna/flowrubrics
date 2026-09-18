import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  Database, 
  Download, 
  Upload, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle2, 
  HardDrive, 
  FileJson,
  ShieldCheck,
  Calendar,
  Users,
  Award,
  Trash2
} from 'lucide-react';
import { FlowRubricsAppState, exportBackupJSON, parseAndValidateBackupJSON, getStorageUsageInfo } from '../utils/storage';

interface BackupRestoreModalProps {
  appState: FlowRubricsAppState;
  onClose: () => void;
  onRestoreState: (restoredState: FlowRubricsAppState) => void;
  onResetToDefaults: () => void;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({
  appState,
  onClose,
  onRestoreState,
  onResetToDefaults
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [isResetConfirming, setIsResetConfirming] = useState<boolean>(false);

  const storageInfo = getStorageUsageInfo();
  const evaluatedCount = Object.values(appState.grades).filter(
    (g) => Object.keys(g.evaluations || {}).length > 0
  ).length;

  const handleExport = () => {
    exportBackupJSON(appState);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    setImportSuccess(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const validatedState = parseAndValidateBackupJSON(text);
        onRestoreState(validatedState);
        setImportSuccess(`Respaldo restaurado con éxito: ${validatedState.students.length} estudiantes y ${validatedState.practiceRubrics.length} rúbricas cargadas.`);
        setTimeout(() => {
          onClose();
        }, 1500);
      } catch (err: any) {
        setImportError(err.message || 'Error al procesar el archivo de respaldo.');
      }
    };
    reader.onerror = () => {
      setImportError('No se pudo leer el archivo seleccionado.');
    };
    reader.readAsText(file);

    // Reset input value so the same file can be chosen again if needed
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleTriggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dimmed Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Modal Dialog Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden z-10"
      >
        
        {/* Header */}
        <div className="bg-linear-to-r from-[#004e60] via-[#00657c] to-[#007b99] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <Database className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                Centro de Datos y Respaldo Institucional
              </h2>
              <p className="text-xs text-white/80">
                FlowRubrics Workspace — Almacenamiento Local Seguro
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 text-xs max-h-[80vh] overflow-y-auto">
          
          {/* Storage Status Overview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center">
              <span className="text-slate-500 font-medium text-[11px] block">Semestre Activo</span>
              <span className="text-sm font-bold text-[#004e60] flex items-center justify-center gap-1 mt-1">
                <Calendar className="w-3.5 h-3.5 text-[#007b99]" /> {appState.activeSemester}
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center">
              <span className="text-slate-500 font-medium text-[11px] block">Practicantes</span>
              <span className="text-sm font-bold text-slate-800 flex items-center justify-center gap-1 mt-1">
                <Users className="w-3.5 h-3.5 text-blue-600" /> {appState.students.length}
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center">
              <span className="text-slate-500 font-medium text-[11px] block">Evaluados</span>
              <span className="text-sm font-bold text-emerald-700 flex items-center justify-center gap-1 mt-1">
                <Award className="w-3.5 h-3.5 text-emerald-600" /> {evaluatedCount}
              </span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center">
              <span className="text-slate-500 font-medium text-[11px] block">Espacio Ocupado</span>
              <span className="text-sm font-bold text-purple-700 flex items-center justify-center gap-1 mt-1 font-mono">
                <HardDrive className="w-3.5 h-3.5 text-purple-600" /> {storageInfo.formatted}
              </span>
            </div>
          </div>

          {/* Feedback Messages */}
          {importSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{importSuccess}</span>
            </div>
          )}

          {importError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{importError}</span>
            </div>
          )}

          {/* Export Action Card */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                  <Download className="w-4 h-4 text-[#007b99]" /> Descargar Copia de Respaldo (.json)
                </h3>
                <p className="text-slate-500 mt-0.5 leading-relaxed">
                  Genera un archivo completo con todos los estudiantes, calificaciones, rúbricas de productos, procesos transversales y registros de auditoría para salvaguardar tu información fuera del navegador.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="text-[11px] text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Cifrado y estructura validada
              </div>
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-[#004e60] hover:bg-[#003c4a] text-white font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <FileJson className="w-4 h-4" />
                <span>Exportar Respaldo Ahora</span>
              </button>
            </div>
          </div>

          {/* Import Action Card */}
          <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100/70 transition-colors space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm">
                  <Upload className="w-4 h-4 text-emerald-600" /> Restaurar Copia de Respaldo (.json)
                </h3>
                <p className="text-slate-500 mt-0.5 leading-relaxed">
                  Carga un archivo de respaldo generado previamente para restaurar tu sesión en este u otro computador sin perder ninguna calificación.
                </p>
              </div>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".json,application/json"
              className="hidden"
            />

            <div className="flex items-center justify-end pt-1">
              <button
                onClick={handleTriggerFileInput}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Seleccionar Archivo JSON</span>
              </button>
            </div>
          </div>

          {/* Reset Action */}
          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/50 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-rose-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" /> Restablecer a Datos de Fábrica
                </h4>
                <p className="text-rose-700/80 text-[11px] mt-0.5">
                  Elimina todos los datos guardados en este navegador y reinicia con las rúbricas y estudiantes semilla iniciales.
                </p>
              </div>
              
              {!isResetConfirming ? (
                <button
                  onClick={() => setIsResetConfirming(true)}
                  className="px-3 py-1.5 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-100 font-semibold transition-colors cursor-pointer shrink-0"
                >
                  Restablecer...
                </button>
              ) : (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      onResetToDefaults();
                      setIsResetConfirming(false);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold transition-colors cursor-pointer"
                  >
                    Confirmar
                  </button>
                  <button
                    onClick={() => setIsResetConfirming(false)}
                    className="px-2 py-1.5 rounded-lg text-slate-600 hover:bg-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Tus datos se almacenan automáticamente en este navegador en cada cambio
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>

      </motion.div>
    </div>
  );
};
