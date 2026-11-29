import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Bell, 
  ShieldAlert, 
  Clock, 
  CheckCircle2, 
  Sparkles, 
  Settings2,
  Trash2,
  BellRing,
  AlertTriangle
} from 'lucide-react';
import { PushNotification } from '../types';

interface PushNotificationDrawerProps {
  notifications: PushNotification[];
  isOpen: boolean;
  onClose: () => void;
  onMarkAllAsRead: () => void;
  onClearAll: () => void;
  onTriggerTestPush: () => void;
}

export const PushNotificationDrawer: React.FC<PushNotificationDrawerProps> = ({
  notifications,
  isOpen,
  onClose,
  onMarkAllAsRead,
  onClearAll,
  onTriggerTestPush
}) => {
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [securityAlertsEnabled, setSecurityAlertsEnabled] = useState(true);
  const [cloudSyncEnabled, setCloudSyncEnabled] = useState(true);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onClose}
          />

          {/* Drawer sliding from the right */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative bg-white w-full max-w-md h-full shadow-2xl flex flex-col border-l border-slate-200 z-10"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Notificaciones Push y Alertas en Tiempo Real
                </h3>
              </div>

              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customizable Notification Settings */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                  <Settings2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Personalizar Notificaciones Push</span>
                </span>
                <button
                  onClick={onTriggerTestPush}
                  className="text-[11px] font-bold text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <BellRing className="w-3 h-3" /> Probar Alerta
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <label className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200 cursor-pointer">
                  <span className="text-slate-700 font-medium">Recordatorios de evaluaciones pendientes</span>
                  <input
                    type="checkbox"
                    checked={remindersEnabled}
                    onChange={(e) => setRemindersEnabled(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded-sm"
                  />
                </label>

                <label className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200 cursor-pointer">
                  <span className="text-slate-700 font-medium">Alertas críticas de seguridad SOC2</span>
                  <input
                    type="checkbox"
                    checked={securityAlertsEnabled}
                    onChange={(e) => setSecurityAlertsEnabled(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded-sm"
                  />
                </label>

                <label className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200 cursor-pointer">
                  <span className="text-slate-700 font-medium">Avisos de sincronización con Google Drive</span>
                  <input
                    type="checkbox"
                    checked={cloudSyncEnabled}
                    onChange={(e) => setCloudSyncEnabled(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded-sm"
                  />
                </label>
              </div>
            </div>

            {/* List Actions */}
            <div className="px-5 py-2.5 bg-white border-b border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">
                {notifications.length} notificaciones registradas
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={onMarkAllAsRead}
                  className="text-[#007b99] hover:underline font-semibold cursor-pointer text-xs"
                >
                  Marcar leídas
                </button>
                <span className="text-slate-300">•</span>
                <button
                  onClick={onClearAll}
                  className="text-rose-600 hover:underline font-semibold cursor-pointer text-xs flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" /> Limpiar
                </button>
              </div>
            </div>

            {/* Notification Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {notifications.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <Bell className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                  <p className="text-xs font-medium">Bandeja de notificaciones vacía</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Las alertas automáticas y avisos aparecerán aquí.
                  </p>
                </div>
              ) : (
                notifications.map((n) => {
                  const isHighPriority = n.priority === 'HIGH';
                  return (
                    <div
                      key={n.id}
                      className={`p-3.5 rounded-xl border text-xs transition-all ${
                        isHighPriority
                          ? 'bg-rose-50/85 border-rose-300 border-l-4 border-l-rose-600 text-rose-950 font-medium shadow-xs'
                          : n.read
                          ? 'bg-slate-50/70 border-slate-200 text-slate-600'
                          : n.type === 'SECURITY'
                          ? 'bg-rose-50/60 border-rose-200 text-rose-950 font-medium shadow-xs'
                          : 'bg-emerald-50/50 border-emerald-200 text-slate-800 font-medium shadow-xs'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-1.5 font-bold flex-wrap">
                          {isHighPriority ? (
                            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                          ) : n.type === 'SECURITY' ? (
                            <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                          ) : n.type === 'REMINDER' ? (
                            <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          )}
                          <span>{n.title}</span>
                          {isHighPriority && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-600 text-white font-extrabold uppercase tracking-wider">
                              Prioridad Alta
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0">{n.timestamp}</span>
                      </div>
                      <p className="text-slate-700 text-[11px] leading-relaxed pl-5">
                        {n.body}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
