import React from 'react';
import { ShieldAlert, Bell, CheckCircle2, X } from 'lucide-react';
import { PushNotification } from '../types';

interface LiveToastProps {
  notification: PushNotification | null;
  onDismiss: () => void;
}

export const LiveToast: React.FC<LiveToastProps> = ({ notification, onDismiss }) => {
  if (!notification) return null;

  const isSecurity = notification.type === 'SECURITY';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full animate-in slide-in-from-bottom-5 fade-in">
      <div
        className={`p-4 rounded-xl border shadow-xl flex items-start justify-between gap-3 ${
          isSecurity
            ? 'bg-rose-900 text-white border-rose-700'
            : 'bg-slate-900 text-white border-slate-800'
        }`}
      >
        <div className="flex items-start gap-2.5">
          {isSecurity ? (
            <ShieldAlert className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
          ) : (
            <Bell className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="text-xs font-bold leading-tight">{notification.title}</p>
            <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
              {notification.body}
            </p>
          </div>
        </div>

        <button
          onClick={onDismiss}
          className="text-slate-400 hover:text-white transition-colors p-0.5 rounded-md cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
