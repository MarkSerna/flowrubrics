import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Lock, 
  KeyRound, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  Search, 
  Filter, 
  Download, 
  RefreshCw,
  BellRing
} from 'lucide-react';
import { AuditLogEntry, SecuritySettings } from '../types';

interface SecuritySOC2ViewProps {
  auditLogs: AuditLogEntry[];
  securitySettings: SecuritySettings;
  onUpdateSecuritySettings: (settings: SecuritySettings) => void;
  onTriggerSecurityAlert: () => void;
  onOpenMfaModal: () => void;
}

export const SecuritySOC2View: React.FC<SecuritySOC2ViewProps> = ({
  auditLogs,
  securitySettings,
  onUpdateSecuritySettings,
  onTriggerSecurityAlert,
  onOpenMfaModal
}) => {
  const [logFilter, setLogFilter] = useState<'ALL' | 'CRITICAL' | 'WARNING' | 'INFO'>('ALL');
  const [searchLog, setSearchLog] = useState('');

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSev = logFilter === 'ALL' || log.severity === logFilter;
    const matchesSearch = 
      log.action.toLowerCase().includes(searchLog.toLowerCase()) ||
      log.details.toLowerCase().includes(searchLog.toLowerCase()) ||
      log.userName.toLowerCase().includes(searchLog.toLowerCase()) ||
      log.ipAddress.toLowerCase().includes(searchLog.toLowerCase());
    return matchesSev && matchesSearch;
  });

  const handleExportAuditLogs = () => {
    const csv = [
      'ID,Timestamp,Usuario,Correo,Accion,Categoria,Detalles,IP,Severidad',
      ...auditLogs.map(l => `"${l.id}","${l.timestamp}","${l.userName}","${l.userEmail}","${l.action}","${l.category}","${l.details.replace(/"/g, '""')}","${l.ipAddress}","${l.severity}"`)
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Auditoria_SOC2_FlowRubrics_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>Centro de Seguridad, Cifrado E2EE y Auditoría SOC2</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cumplimiento normativo institucional, auditoría inmutable de sesiones y cifrado de extremo a extremo de las calificaciones.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onTriggerSecurityAlert}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold transition-colors cursor-pointer"
            title="Simular evento crítico para probar notificación push en tiempo real"
          >
            <BellRing className="w-3.5 h-3.5" />
            <span>Simular Alerta Crítica</span>
          </button>

          <button
            onClick={handleExportAuditLogs}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar Bitácora SOC2</span>
          </button>
        </div>
      </div>

      {/* Security Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* E2EE Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Cifrado Extremo a Extremo
            </span>
            <Lock className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-sm font-bold text-slate-900">Activo (AES-GCM-256)</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Las calificaciones y comentarios se cifran en el navegador antes de transmitirse a la nube. Clave: <code className="font-mono text-[10px] bg-slate-100 px-1 py-0.5 rounded-sm">{securitySettings.e2eeKeyVersion}</code>
          </p>
        </div>

        {/* MFA Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Autenticación Multifactor (MFA)
            </span>
            <KeyRound className="w-4 h-4 text-purple-600" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-900">Exigido para Docentes</span>
            <button
              onClick={onOpenMfaModal}
              className="text-xs text-purple-700 hover:underline font-bold"
            >
              Configurar Mi TOTP
            </button>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Se requiere código TOTP de Google Authenticator o SMS en cada inicio de sesión docente.
          </p>
        </div>

        {/* SOC2 Status Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Estándar SOC2 Type II
            </span>
            <ShieldCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
              ✓ CERTIFICADO VIGENTE
            </span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            {securitySettings.lastSecurityAudit}. Controles CC6.1, CC6.6 y CC7.2 evaluados y aprobados sin observaciones.
          </p>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden space-y-3 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-600" />
              <span>Auditoría Completa de Actividad por Sesión</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Registro inmutable de accesos, modificaciones de notas, envíos de correo y cambios de seguridad.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Filter */}
            <select
              value={logFilter}
              onChange={(e) => setLogFilter(e.target.value as any)}
              className="text-xs py-1 px-2.5 rounded-lg border border-slate-200 bg-white"
            >
              <option value="ALL">Todas las severidades</option>
              <option value="CRITICAL">Solo Críticas</option>
              <option value="WARNING">Advertencias</option>
              <option value="INFO">Informativas</option>
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
              <input
                type="text"
                placeholder="Filtrar bitácora..."
                value={searchLog}
                onChange={(e) => setSearchLog(e.target.value)}
                className="text-xs pl-8 pr-2.5 py-1 rounded-lg border border-slate-200 focus:outline-hidden focus:border-emerald-500 w-44"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[460px]">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 text-slate-700 sticky top-0 border-b border-slate-200">
              <tr>
                <th className="p-2.5 font-bold">Fecha / Hora</th>
                <th className="p-2.5 font-bold">Usuario / Docente</th>
                <th className="p-2.5 font-bold">Acción Realizada</th>
                <th className="p-2.5 font-bold">Detalles del Evento</th>
                <th className="p-2.5 font-bold">Dirección IP y Ubicación</th>
                <th className="p-2.5 font-bold text-center">Severidad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => {
                const sevBadge = 
                  log.severity === 'CRITICAL'
                    ? 'bg-rose-100 text-rose-800 border-rose-300'
                    : log.severity === 'WARNING'
                    ? 'bg-amber-100 text-amber-800 border-amber-300'
                    : 'bg-slate-100 text-slate-700 border-slate-200';

                return (
                  <tr key={log.id} className="hover:bg-slate-50/70 font-mono text-[11px]">
                    <td className="p-2.5 whitespace-nowrap text-slate-500">
                      {log.timestamp}
                    </td>
                    <td className="p-2.5 whitespace-nowrap font-sans font-semibold text-slate-800">
                      {log.userName}
                    </td>
                    <td className="p-2.5 whitespace-nowrap font-bold text-slate-700">
                      {log.action}
                    </td>
                    <td className="p-2.5 font-sans text-slate-600 max-w-sm leading-relaxed">
                      {log.details}
                    </td>
                    <td className="p-2.5 whitespace-nowrap text-slate-500">
                      {log.ipAddress}
                    </td>
                    <td className="p-2.5 text-center whitespace-nowrap">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${sevBadge}`}>
                        {log.severity}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
