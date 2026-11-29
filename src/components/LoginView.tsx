import React, { useState } from 'react';
import {
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  Mail,
  UserCheck,
  GraduationCap,
  Shield
} from 'lucide-react';
import { toast } from 'sonner';
import { TeacherUser } from '../types';
import {
  findUserByCredentials,
  saveUserSession,
  saveCoordinatorMasterSession,
  TEST_PROFILES
} from '../services/authService';
import { FlowRubricsIcon } from './AmigoBrand';

interface LoginViewProps {
  onLoginSuccess: (user: TeacherUser) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [emailInput, setEmailInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(true);

  const completeLogin = (user: TeacherUser) => {
    saveCoordinatorMasterSession(user.role === 'COORDINADOR');
    if (rememberMe) {
      saveUserSession(user);
    }

    toast.success('Sesión iniciada', {
      description: `Bienvenido, ${user.name}.`
    });

    onLoginSuccess(user);
  };

  const handleSubmitCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const query = emailInput.trim();
    if (!query) {
      setErrorMessage('Ingresa tu correo institucional o selecciona un perfil de acceso.');
      return;
    }

    setIsLoading(true);
    const matchedUser = findUserByCredentials(query);

    if (!matchedUser) {
      setIsLoading(false);
      setErrorMessage('No encontramos una cuenta asociada. Usa tu correo o un acceso rápido.');
      return;
    }

    completeLogin(matchedUser);
  };

  const handleQuickProfileLogin = (profileKey: 'COORDINADOR' | 'DOCENTE' | 'ESTUDIANTE') => {
    setErrorMessage(null);
    setIsLoading(true);

    const profile = TEST_PROFILES[profileKey];
    const matchedUser = findUserByCredentials(profile.email) || findUserByCredentials(profile.testEmail);

    if (matchedUser) {
      completeLogin(matchedUser);
      return;
    }

    setIsLoading(false);
    setErrorMessage('No fue posible cargar el perfil seleccionado.');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-emerald-50/20 flex flex-col justify-between antialiased font-sans relative">
      {/* Decorative ambient gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-gradient-to-tr from-[#007b99]/8 via-teal-500/5 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Top minimal header */}
      <header className="py-4 px-6 sm:px-10 flex items-center justify-end">
        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="hidden sm:inline">Acceso Institucional Local • Seguro</span>
        </div>
      </header>

      {/* Main Centered Login Box */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 z-10">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-200/80 p-8 sm:p-10 space-y-6 animate-in fade-in zoom-in-95 duration-200">

          {/* Brand Header inside card */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center mb-1">
              <FlowRubricsIcon size={64} className="drop-shadow-lg" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                FlowRubrics
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-[#007b99] mt-0.5">
                Sistema Institucional de Rúbricas y Evaluación
              </p>
            </div>
            <p className="text-xs text-slate-500 pt-1">
              Ingresa con tu correo institucional o selecciona un perfil de acceso
            </p>
          </div>

          {/* Local Credential Form */}
          <form onSubmit={handleSubmitCredentials} className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700">
                Correo o usuario institucional
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="text"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="coordinador, docente o correo@amigo.edu.co"
                  disabled={isLoading}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#007b99]/25 focus:border-[#007b99] transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-sm font-semibold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{isLoading ? 'Ingresando...' : 'Ingresar a FlowRubrics'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Role Access (temporal mientras se habilita Google Auth) */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
              Acceso rápido por rol
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickProfileLogin('COORDINADOR')}
                disabled={isLoading}
                className="px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#e6f4f7] hover:border-[#007b99]/40 text-slate-700 hover:text-[#006077] text-xs font-semibold transition-colors flex flex-col items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Shield className="w-4 h-4 text-[#007b99]" />
                <span>Coordinador</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickProfileLogin('DOCENTE')}
                disabled={isLoading}
                className="px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#e6f4f7] hover:border-[#007b99]/40 text-slate-700 hover:text-[#006077] text-xs font-semibold transition-colors flex flex-col items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <UserCheck className="w-4 h-4 text-[#007b99]" />
                <span>Docente</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickProfileLogin('ESTUDIANTE')}
                disabled={isLoading}
                className="px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#fef5e6] hover:border-[#f39200]/40 text-slate-700 hover:text-[#d98200] text-xs font-semibold transition-colors flex flex-col items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <GraduationCap className="w-4 h-4 text-[#f39200]" />
                <span>Estudiante</span>
              </button>
            </div>
          </div>

          {/* Remember Me Checkbox */}
          <div className="flex items-center justify-center">
            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded text-[#007b99] focus:ring-[#007b99] border-slate-300"
              />
              <span>Recordar sesión en este equipo</span>
            </label>
          </div>

          {/* Error Feedback */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span className="leading-snug">{errorMessage}</span>
            </div>
          )}

          {/* Security footnote */}
          <div className="text-center pt-2 border-t border-slate-100">
            <p className="text-[11px] text-slate-400 leading-tight">
              Acceso temporal sin autenticación de Google. Control de acceso por rol (RBAC).
            </p>
          </div>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="py-4 text-center text-xs text-slate-400">
        © 2026 FlowRubrics • Sistema Integral de Evaluación y Rúbricas • Certificación SOC2 Type II
      </footer>
    </div>
  );
};
