import React, { useState, useEffect } from 'react';
import { 
  X, 
  Cloud, 
  CheckCircle2, 
  Folder, 
  RefreshCw, 
  FileSpreadsheet, 
  ShieldCheck, 
  ExternalLink,
  Settings,
  LogIn,
  LogOut,
  FileText,
  HelpCircle,
  AlertCircle,
  FolderSync,
  Database
} from 'lucide-react';
import { DriveSyncStatus, RubricCriterion, Student, StudentGrade, TeacherUser } from '../types';
import { 
  getStoredGoogleConfig, 
  saveGoogleConfig, 
  requestGoogleLogin, 
  disconnectGoogle, 
  findOrCreateDriveFolder, 
  uploadFileToDrive,
  DRIVE_DB_FOLDER_NAME,
  DRIVE_DB_FILE_NAME
} from '../services/googleWorkspace';
import { generateExcelWorkbookBlob } from '../utils/excelExport';
import { generateStudentReportPDFBlob } from '../utils/pdfGenerator';

interface DriveSyncModalProps {
  driveStatus: DriveSyncStatus;
  students: Student[];
  grades: Record<string, StudentGrade>;
  criteria: RubricCriterion[];
  currentTeacher: TeacherUser;
  onClose: () => void;
  onUpdateDriveStatus: (status: Partial<DriveSyncStatus>) => void;
  onTriggerSync: () => void;
  onToggleAutoSync: () => void;
}

export const DriveSyncModal: React.FC<DriveSyncModalProps> = ({
  driveStatus,
  students,
  grades,
  criteria,
  currentTeacher,
  onClose,
  onUpdateDriveStatus,
  onTriggerSync,
  onToggleAutoSync
}) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState<string | null>(null);
  const [showConfig, setShowConfig] = useState(false);
  const [clientIdInput, setClientIdInput] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [lastUploadedFile, setLastUploadedFile] = useState<{ name: string; url: string } | null>(null);
  const [googleConfig, setGoogleConfig] = useState(getStoredGoogleConfig());

  useEffect(() => {
    const cfg = getStoredGoogleConfig();
    setGoogleConfig(cfg);
    setClientIdInput(cfg.clientId || '');
    setApiKeyInput(cfg.apiKey || '');
  }, []);

  // Handle Google Login / Authorization
  const handleConnectGoogle = async () => {
    try {
      setIsSyncing(true);
      setSyncProgress('Iniciando Google Identity Services...');
      const result = await requestGoogleLogin(clientIdInput, currentTeacher.email);
      const updatedCfg = getStoredGoogleConfig();
      setGoogleConfig(updatedCfg);
      onUpdateDriveStatus({
        status: 'SYNCED',
        connectedAccount: result.account,
        hasDrivePermission: true,
        hasGmailPermission: true,
        lastSynced: 'Conectado hace un momento'
      });
      setSyncProgress(null);
    } catch (err: any) {
      console.error('Error connecting Google:', err);
      alert(`No se pudo conectar con Google Workspace: ${err.message || err}`);
      setSyncProgress(null);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDisconnectGoogle = () => {
    disconnectGoogle();
    const updatedCfg = getStoredGoogleConfig();
    setGoogleConfig(updatedCfg);
    onUpdateDriveStatus({
      status: 'OFFLINE',
      connectedAccount: undefined,
      hasDrivePermission: false,
      hasGmailPermission: false
    });
  };

  const handleSaveConfig = () => {
    const updated = saveGoogleConfig({
      clientId: clientIdInput.trim(),
      apiKey: apiKeyInput.trim()
    });
    setGoogleConfig(updated);
    setShowConfig(false);
  };

  // Sync current Excel Matrix to Google Drive
  const handleSyncMatrixToDrive = async () => {
    setIsSyncing(true);
    setSyncProgress('Generando libro Excel consolidado...');
    try {
      const blob = generateExcelWorkbookBlob(students, grades, criteria, {
        evaluatorName: currentTeacher.name,
        academicTerm: students[0]?.semester || '2026-2',
        rubricTitle: 'Rúbrica de Prácticas Profesionales'
      });

      setSyncProgress('Localizando carpeta en Google Drive...');
      const folder = await findOrCreateDriveFolder(driveStatus.folderName || 'FlowRubrics - Evaluaciones');
      
      const fileName = `Matriz_Calificaciones_${students[0]?.semester || '2026-2'}_${new Date().toISOString().slice(0, 10)}.xlsx`;
      setSyncProgress('Subiendo archivo a Google Drive...');
      
      const uploaded = await uploadFileToDrive(
        fileName,
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        blob,
        folder.id
      );

      setLastUploadedFile({
        name: uploaded.name,
        url: uploaded.webViewLink
      });

      onUpdateDriveStatus({
        status: 'SYNCED',
        fileId: uploaded.id,
        folderId: folder.id,
        webViewLink: folder.webViewLink,
        lastSynced: new Date().toLocaleTimeString('es-CO')
      });

      onTriggerSync();
    } catch (err: any) {
      console.error('Error syncing Excel to Drive:', err);
      alert(`Error al sincronizar a Google Drive: ${err.message}`);
    } finally {
      setIsSyncing(false);
      setSyncProgress(null);
    }
  };

  // Sync all individual PDFs to Google Drive
  const handleSyncAllPdfsToDrive = async () => {
    if (students.length === 0) {
      alert('No hay practicantes para exportar.');
      return;
    }

    setIsSyncing(true);
    try {
      setSyncProgress('Conectando con la carpeta de destino en Google Drive...');
      const folder = await findOrCreateDriveFolder(driveStatus.folderName || 'FlowRubrics - Evaluaciones');

      let uploadedCount = 0;
      for (const student of students) {
        setSyncProgress(`Generando y subiendo PDF (${uploadedCount + 1}/${students.length}): ${student.name}...`);
        const grade = grades[student.id];
        const pdfBlob = generateStudentReportPDFBlob(student, grade, criteria, currentTeacher.name);
        const fileName = `Boletin_${student.code}_${student.name.replace(/\s+/g, '_')}.pdf`;
        
        await uploadFileToDrive(fileName, 'application/pdf', pdfBlob, folder.id);
        uploadedCount++;
      }

      onUpdateDriveStatus({
        status: 'SYNCED',
        lastSynced: `Lote de ${uploadedCount} PDFs sincronizado (${new Date().toLocaleTimeString('es-CO')})`,
        folderId: folder.id,
        webViewLink: folder.webViewLink
      });

      setLastUploadedFile({
        name: `Carpeta completa (${uploadedCount} reportes PDF certificados)`,
        url: folder.webViewLink
      });

      onTriggerSync();
    } catch (err: any) {
      console.error('Error syncing PDFs to Drive:', err);
      alert(`Error al exportar lote de PDFs a Drive: ${err.message}`);
    } finally {
      setIsSyncing(false);
      setSyncProgress(null);
    }
  };

  const isConnected = googleConfig.isConnected || Boolean(driveStatus.connectedAccount);
  const account = driveStatus.connectedAccount || googleConfig.account;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl p-6 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white flex items-center justify-center font-bold shadow-md shadow-emerald-500/20">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  Google Workspace & Drive Cloud
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  Marketplace Edition
                </span>
              </div>
              <p className="text-xs text-slate-500">Sincronización multi-institución en tiempo real</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowConfig(!showConfig)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
              title="Configuración Google Cloud / Marketplace"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Configuration Drawer (Expandable) */}
        {showConfig && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs animate-in fade-in">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-slate-600" />
                Credenciales de Google Cloud Platform (GCP)
              </h4>
              <span className="text-[10px] text-slate-500 font-mono">OAuth 2.0 Client ID</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Configura el Client ID de tu proyecto en la consola de Google Cloud para activar Google Identity Services nativo en tu propio dominio. Si lo dejas vacío, la app funciona en modo simulado para desarrollo y pruebas.
            </p>
            <div className="space-y-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Google OAuth Client ID:
                </label>
                <input
                  type="text"
                  placeholder="ej. 123456789-abcdefgh.apps.googleusercontent.com"
                  value={clientIdInput}
                  onChange={(e) => setClientIdInput(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Google API Key (Opcional para Picker):
                </label>
                <input
                  type="text"
                  placeholder="AIzaSy..."
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setShowConfig(false)}
                className="px-3 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveConfig}
                className="px-3 py-1 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800"
              >
                Guardar Configuración
              </button>
            </div>
          </div>
        )}

        {/* Google Workspace Account Card */}
        <div className="p-4 rounded-xl border border-slate-200 bg-gradient-to-r from-slate-50 to-emerald-50/30 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Sesión Google Workspace:</span>
            {isConnected ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-100/70 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Vinculado a la Nube
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-200/70 px-2.5 py-0.5 rounded-full">
                <AlertCircle className="w-3.5 h-3.5" /> No Conectado
              </span>
            )}
          </div>

          {isConnected && account ? (
            <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
              <div className="flex items-center gap-3">
                {account.avatarUrl ? (
                  <img
                    src={account.avatarUrl}
                    alt={account.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="w-9 h-9 rounded-full object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-emerald-700 text-white font-bold flex items-center justify-center text-xs">
                    {account.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <h4 className="text-xs font-bold text-slate-900 leading-tight">{account.name}</h4>
                  <p className="text-[11px] text-slate-500 font-mono">{account.email}</p>
                  {account.domain && (
                    <span className="text-[10px] text-emerald-700 font-medium">
                      Dominio Workspace: @{account.domain}
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={handleDisconnectGoogle}
                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                title="Desconectar cuenta Google"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-600">
                Conecta tu cuenta institucional o personal de Google para autorizar almacenamiento en Drive y despacho directo con Gmail.
              </p>
              <button
                onClick={handleConnectGoogle}
                disabled={isSyncing}
                className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-300 hover:border-emerald-500 hover:shadow-xs text-xs font-bold text-slate-800 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <LogIn className="w-4 h-4 text-emerald-600" />
                <span>Conectar con Google</span>
              </button>
            </div>
          )}
        </div>

        {/* Centralized Cloud Database on Google Drive Card */}
        <div className="p-4 rounded-xl border border-[#007b99]/30 bg-gradient-to-r from-[#e6f4f7]/80 to-teal-50/50 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-[#007b99]" />
              <h4 className="text-xs font-bold text-slate-900">
                Base de Datos Centralizada en Google Drive
              </h4>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-[#007b99] border border-[#007b99]/30 shadow-xs">
              Serverless DB
            </span>
          </div>

          <p className="text-[11px] text-slate-600 leading-relaxed">
            El archivo maestro <strong className="font-mono text-slate-800">{DRIVE_DB_FILE_NAME}</strong> en tu carpeta de Drive opera como la base de datos central multi-usuario con control de versiones y sincronización automática.
          </p>

          <div className="grid grid-cols-3 gap-2 py-1 text-center font-mono">
            <div className="p-2 rounded-lg bg-white/90 border border-[#007b99]/20">
              <span className="text-xs font-bold text-[#007b99] block">{students.length}</span>
              <span className="text-[10px] text-slate-500 font-sans block">Practicantes</span>
            </div>
            <div className="p-2 rounded-lg bg-white/90 border border-[#007b99]/20">
              <span className="text-xs font-bold text-[#007b99] block">{Object.keys(grades).length}</span>
              <span className="text-[10px] text-slate-500 font-sans block">Evaluaciones</span>
            </div>
            <div className="p-2 rounded-lg bg-white/90 border border-[#007b99]/20">
              <span className="text-xs font-bold text-[#007b99] block">{criteria.length}</span>
              <span className="text-[10px] text-slate-500 font-sans block">Criterios</span>
            </div>
          </div>

          <button
            onClick={onTriggerSync}
            disabled={isSyncing}
            className="w-full py-2 px-3 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>Sincronizar Base de Datos en Drive Ahora</span>
          </button>
        </div>

        {/* Sync Info Details */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-medium">Carpeta en Google Drive:</span>
            <span className="font-semibold text-slate-900 flex items-center gap-1.5 font-mono">
              <Folder className="w-3.5 h-3.5 text-amber-500" /> 
              {driveStatus.folderName || 'FlowRubrics - Evaluaciones'}
              {driveStatus.webViewLink && (
                <a
                  href={driveStatus.webViewLink}
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-700 hover:text-emerald-900 inline-flex items-center ml-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-medium">Última Sincronización:</span>
            <span className="font-mono text-slate-700">{driveStatus.lastSynced}</span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <span className="text-slate-700 font-semibold">Sincronización Automática en Reposo:</span>
            <button
              onClick={onToggleAutoSync}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                driveStatus.autoSync
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              {driveStatus.autoSync ? 'Activado' : 'Pausado'}
            </button>
          </div>
        </div>

        {/* Last Upload Feedback */}
        {lastUploadedFile && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between text-emerald-900 animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <p className="font-bold">Guardado exitosamente en Google Drive:</p>
                <p className="text-[11px] text-emerald-800 font-mono truncate max-w-sm">{lastUploadedFile.name}</p>
              </div>
            </div>
            <a
              href={lastUploadedFile.url}
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1 text-[11px] shrink-0"
            >
              <span>Abrir en Drive</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}

        {/* Sync Progress Indicator */}
        {syncProgress && (
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-center gap-2 animate-pulse">
            <RefreshCw className="w-4 h-4 animate-spin text-blue-600 shrink-0" />
            <span className="font-medium">{syncProgress}</span>
          </div>
        )}

        {/* Direct Action Grid */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
            <FolderSync className="w-4 h-4 text-emerald-600" />
            <span>Acciones Rápidas de Nube</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              onClick={handleSyncMatrixToDrive}
              disabled={isSyncing}
              className="p-3 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 text-left transition-all group cursor-pointer disabled:opacity-50"
            >
              <div className="flex items-center gap-2 mb-1">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-slate-800">Subir Matriz Excel (.xlsx)</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-snug">
                Exporta y sincroniza la sábana completa de notas con fórmulas a Google Drive.
              </p>
            </button>

            <button
              onClick={handleSyncAllPdfsToDrive}
              disabled={isSyncing}
              className="p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/40 text-left transition-all group cursor-pointer disabled:opacity-50"
            >
              <div className="flex items-center gap-2 mb-1">
                <FileText className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-slate-800">Exportar Lote de PDFs</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-snug">
                Genera los boletines individuales certificados de sus {students.length} practicantes a Drive.
              </p>
            </button>
          </div>
        </div>

        {/* Security / Compliance Badge */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Cifrado AES-256 en reposo & OAuth 2.0 (drive.file scope)
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
};
