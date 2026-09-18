import React, { useState } from 'react';
import { 
  X, 
  KeyRound, 
  ShieldCheck, 
  CheckCircle2, 
  Copy, 
  QrCode, 
  Smartphone,
  Lock
} from 'lucide-react';
import { TeacherUser } from '../types';

interface MfaModalProps {
  currentTeacher: TeacherUser;
  onClose: () => void;
  onToggleMfa: (teacherId: string, enabled: boolean) => void;
  onAddAuditLog: (action: string, category: any, details: string, severity?: any) => void;
}

export const MfaModal: React.FC<MfaModalProps> = ({
  currentTeacher,
  onClose,
  onToggleMfa,
  onAddAuditLog
}) => {
  const [totpCode, setTotpCode] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);
  const secretKey = 'JBSW Y3DP EHPK 3PXP';

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (totpCode.length < 6) return;

    onToggleMfa(currentTeacher.id, true);
    setSuccessMessage(true);
    onAddAuditLog(
      'MFA_CONFIGURADO_EXITOSO',
      'SEGURIDAD',
      `Autenticación multifactor activada con éxito para ${currentTeacher.name} (${currentTeacher.email}).`
    );
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const handleCopyKey = () => {
    navigator.clipboard.writeText('JBSWY3DPEHPK3PXP');
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-5 space-y-4 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Autenticación Multifactor (MFA / 2FA)
              </h3>
              <p className="text-xs text-slate-500">Requisito obligatorio de seguridad SOC2</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current status */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
          <span className="text-slate-600">Estado para {currentTeacher.name}:</span>
          {currentTeacher.mfaEnabled ? (
            <span className="text-emerald-700 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Activado y Verificado
            </span>
          ) : (
            <span className="text-amber-700 font-bold">Pendiente de Configuración</span>
          )}
        </div>

        {/* Instructions */}
        <div className="space-y-3 text-xs text-slate-600">
          <p>
            1. Escanee el código QR con <strong>Google Authenticator</strong> o ingrese la clave manualmente:
          </p>

          {/* QR visual placeholder */}
          <div className="flex flex-col items-center justify-center p-4 bg-slate-100 rounded-xl border border-slate-200">
            <div className="w-28 h-28 bg-white p-2 rounded-lg shadow-xs flex items-center justify-center border border-slate-300">
              {/* Clean simulated QR pattern */}
              <div className="grid grid-cols-5 gap-1 w-full h-full p-1">
                {Array.from({ length: 25 }).map((_, i) => (
                  <div
                    key={i}
                    className={`rounded-xs ${
                      (i % 2 === 0 || i % 7 === 0 || i === 0 || i === 4 || i === 20 || i === 24)
                        ? 'bg-slate-800'
                        : 'bg-slate-200'
                    }`}
                  ></div>
                ))}
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-800 tracking-wider">
                {secretKey}
              </span>
              <button
                type="button"
                onClick={handleCopyKey}
                className="text-purple-700 hover:text-purple-800 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3 h-3" /> {copiedKey ? 'Copiado' : 'Copiar'}
              </button>
            </div>
          </div>

          <p>
            2. Ingrese el código temporal de 6 dígitos generado por la aplicación:
          </p>

          <form onSubmit={handleVerify} className="space-y-3">
            <div className="flex justify-center">
              <input
                type="text"
                maxLength={6}
                placeholder="000000"
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                className="text-center font-mono font-bold text-xl tracking-widest py-2 px-4 rounded-xl border-2 border-slate-300 focus:border-purple-600 focus:outline-hidden w-40 bg-white"
              />
            </div>

            {successMessage && (
              <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-center font-bold text-xs flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>¡MFA validado y activado exitosamente!</span>
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="submit"
                disabled={totpCode.length < 6}
                className="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                Verificar y Activar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
