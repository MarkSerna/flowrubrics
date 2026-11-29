import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cloud, 
  ShieldCheck, 
  Bell, 
  ChevronDown, 
  Download, 
  KeyRound,
  FileSpreadsheet,
  Building,
  GraduationCap,
  ClipboardCheck,
  Lock,
  LogOut,
  Calendar,
  Database,
  Menu,
  Users,
  UserCheck,
  Settings
} from 'lucide-react';
import { DEFAULT_UI_CONFIG, DriveSyncStatus, PushNotification, TeacherUser, UiConfigSettings, UserRole } from '../types';
import { FlowRubricsIcon } from './AmigoBrand';
import { UserAvatar } from './UserAvatar';

interface NavbarProps {
  currentTeacher: TeacherUser;
  onSelectTeacher: (teacher: TeacherUser) => void;
  teachers: TeacherUser[];
  driveStatus: DriveSyncStatus;
  onSyncDrive: () => void;
  notifications: PushNotification[];
  onOpenNotifications: () => void;
  onOpenMfaModal: () => void;
  onOpenSemesterReport: () => void;
  onOpenDriveModal: () => void;
  isCoordinatorSession?: boolean;
  activeSemesterCode?: string;
  onOpenSemesterModal?: () => void;
  onOpenBackupModal?: () => void;
  onToggleSidebar?: () => void;
  onLogout?: () => void;
  uiSettings?: UiConfigSettings;
  onOpenSettings?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTeacher,
  onSelectTeacher,
  teachers,
  driveStatus,
  onSyncDrive,
  notifications,
  onOpenNotifications,
  onOpenMfaModal,
  onOpenSemesterReport,
  onOpenDriveModal,
  isCoordinatorSession = true,
  activeSemesterCode = '2026-2',
  onOpenSemesterModal,
  onOpenBackupModal,
  onToggleSidebar,
  onLogout,
  uiSettings = DEFAULT_UI_CONFIG,
  onOpenSettings
}) => {
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const unreadNotifications = notifications.filter(n => !n.read).length;

  const roleBadges: Record<UserRole, { label: string; bg: string; border: string; text: string }> = {
    COORDINADOR: { 
      label: 'Coordinador de Prácticas', 
      bg: 'bg-[#e6f4f7]', 
      border: 'border-[#007b99]/30', 
      text: 'text-[#007b99]' 
    },
    DOCENTE_EVALUADOR: { 
      label: 'Docente Evaluador', 
      bg: 'bg-slate-100', 
      border: 'border-slate-300', 
      text: 'text-slate-800' 
    },
    TUTOR_PRACTICA: { 
      label: 'Tutor de Práctica', 
      bg: 'bg-[#e6f4f7]', 
      border: 'border-[#007b99]/30', 
      text: 'text-[#007b99]' 
    },
    AUDITOR: { 
      label: 'Auditor Académico', 
      bg: 'bg-slate-100', 
      border: 'border-slate-300', 
      text: 'text-slate-700' 
    },
    ESTUDIANTE: { 
      label: 'Estudiante (Solo Lectura)', 
      bg: 'bg-[#fef5e6]', 
      border: 'border-[#f39200]/40', 
      text: 'text-[#9a5b00]' 
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      {/* Top Brand Bar */}
      <div className="px-4 py-2.5 flex items-center justify-between gap-4">
        {/* Left: Brand Title 'FlowRubrics' */}
        <div className="flex items-center gap-2.5 min-w-0">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="p-1.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              title="Abrir o colapsar menú lateral"
            >
              <Menu className="w-5 h-5 text-slate-700" />
            </button>
          )}

          <FlowRubricsIcon size={36} className="shrink-0 drop-shadow-xs" />

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-slate-900 text-base sm:text-lg tracking-tight whitespace-nowrap">
                FlowRubrics
              </h1>
              <button
                onClick={onOpenSemesterModal}
                className="text-[11px] px-2.5 py-0.5 rounded-md bg-[#e6f4f7] text-[#007b99] hover:bg-[#d5eef3] font-bold border border-[#007b99]/40 shrink-0 flex items-center gap-1 transition-colors cursor-pointer"
                title="Administrar o alternar período académico"
              >
                <Calendar className="w-3 h-3 text-[#007b99]" />
                <span>Semestre {activeSemesterCode}</span>
                <ChevronDown className="w-2.5 h-2.5 text-[#007b99]" />
              </button>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#848585] mt-0.5 truncate">
              {uiSettings.showNavbarDriveControls && (
                <>
                  <button 
                    onClick={onOpenDriveModal}
                    className="flex items-center gap-1 text-[#007b99] hover:text-[#006077] font-medium transition-colors cursor-pointer shrink-0"
                    title="Ver estado en Google Drive"
                  >
                    <Cloud className="w-3.5 h-3.5 text-[#007b99]" />
                    <span>{driveStatus.status === 'SYNCED' ? 'Drive Sincronizado' : 'Sincronizando...'}</span>
                  </button>
                  <span>•</span>
                </>
              )}
              <span 
                onClick={onOpenBackupModal}
                className="inline-flex items-center gap-1 text-emerald-700 font-medium hover:underline cursor-pointer" 
                title="Todos los cambios se guardan localmente en tu navegador. Clic para respaldar."
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Guardado</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Security, Actions, Persona Switcher & User */}
        <div className="flex items-center gap-2.5 shrink-0">


          {/* E2EE & SOC2 Badge (Configurable) */}
          {uiSettings.showNavbarSoc2Badge && (
            <div 
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#e6f4f7] text-[#007b99] text-xs border border-[#007b99]/30 font-semibold"
              title="Cifrado institucional verificado bajo estándar SOC2 Type II"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#007b99]" />
              <span>SOC2 Type II</span>
            </div>
          )}

          {/* Sync Now Button (Configurable) */}
          {uiSettings.showNavbarDriveControls && (
            <button
              onClick={onSyncDrive}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium transition-colors cursor-pointer"
              title="Sincronizar cambios a Google Drive ahora"
            >
              <Cloud className="w-3.5 h-3.5 text-[#007b99]" />
              <span>Sincronizar</span>
            </button>
          )}

          {/* Semester Report Button (Configurable) */}
          {uiSettings.showNavbarSemesterReportBtn && (
            <button
              onClick={onOpenSemesterReport}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#007b99] hover:bg-[#006077] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-white" />
              <span>Informe Semestral</span>
            </button>
          )}

          {/* Push Notifications Button */}
          <button
            onClick={onOpenNotifications}
            className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Notificaciones institucionales"
          >
            <Bell className="w-4 h-4 text-[#848585]" />
            {unreadNotifications > 0 && (
              <span
                className={`absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full ring-2 ring-white text-[10px] font-extrabold text-white flex items-center justify-center ${
                  notifications.some((n) => !n.read && n.priority === 'HIGH')
                    ? 'bg-rose-600 animate-pulse'
                    : 'bg-[#f39200] text-slate-950'
                }`}
              >
                {unreadNotifications}
              </span>
            )}
          </button>

            {/* User Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 p-1.5 pl-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors text-left cursor-pointer"
              >
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-bold text-slate-800 leading-tight max-w-[140px] truncate">
                    {currentTeacher.name}
                  </p>
                  <div className="flex items-center justify-end gap-1 mt-0.5">
                    <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold border ${roleBadges[currentTeacher.role]?.bg || 'bg-slate-100'} ${roleBadges[currentTeacher.role]?.border || 'border-slate-200'} ${roleBadges[currentTeacher.role]?.text || 'text-slate-700'}`}>
                      {roleBadges[currentTeacher.role]?.label || currentTeacher.role}
                    </span>
                    {currentTeacher.mfaEnabled && (
                      <span title="MFA Activado" className="text-[#007b99] text-[10px] font-bold">✓ MFA</span>
                    )}
                  </div>
                </div>
                <UserAvatar
                  src={currentTeacher.avatarUrl}
                  name={currentTeacher.name}
                  className="w-8 h-8 rounded-full"
                />
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Dropdown Menu */}
              <AnimatePresence>
                {showUserDropdown && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.96, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -4 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2.5 z-50 origin-top-right"
                  >
                  {/* Current User Card */}
                  <div className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-start gap-2.5">
                      <UserAvatar
                        src={currentTeacher.avatarUrl}
                        name={currentTeacher.name}
                        className="w-10 h-10 rounded-full mt-0.5"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 truncate">{currentTeacher.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{currentTeacher.email}</p>
                        <p className="text-[10px] text-slate-600 truncate mt-0.5">{currentTeacher.department}</p>
                        <div className="mt-1.5 flex items-center justify-between">
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${roleBadges[currentTeacher.role]?.bg || 'bg-slate-100'} ${roleBadges[currentTeacher.role]?.border || 'border-slate-200'} ${roleBadges[currentTeacher.role]?.text || 'text-slate-700'}`}>
                            {roleBadges[currentTeacher.role]?.label || currentTeacher.role}
                          </span>
                          <button 
                            onClick={() => {
                              setShowUserDropdown(false);
                              onOpenMfaModal();
                            }}
                            className="text-[10px] text-[#007b99] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <KeyRound className="w-3 h-3 text-[#007b99]" /> Configurar MFA
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Vistas de Supervisión: SOLO disponible si es el Coordinador (Superadmin) */}
                  {isCoordinatorSession && (
                    <div className="pt-2 mt-2 border-t border-slate-100">
                      <div className="px-2 py-1 flex items-center justify-between mb-1">
                        <p className="text-[10px] font-bold tracking-wider uppercase text-slate-400">
                          Vistas de Supervisión
                        </p>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/30">
                          👑 Superadmin
                        </span>
                      </div>

                      <div className="space-y-1">
                        {/* 1. Coordinador (Superadmin) */}
                        {(() => {
                          const coordUser = teachers.find((t) => t.role === 'COORDINADOR' && !t.name.toLowerCase().includes('marco')) || {
                            id: 'tch-2',
                            name: 'Pamela Santa (Coordinadora)',
                            email: 'pamela.santa88@gmail.com',
                            role: 'COORDINADOR',
                            department: 'Coordinación General de Prácticas y Proyectos (Superadmin)',
                            status: 'ACTIVO',
                            mfaEnabled: true,
                            lastLogin: 'En línea ahora',
                            avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
                            assignedStudentIds: ['std-1', 'std-2', 'std-3', 'std-4', 'std-5', 'std-6', 'std-7', 'std-8', 'std-9', 'std-10', 'std-11', 'std-12']
                          };
                          const isCurrent = currentTeacher.role === 'COORDINADOR';
                          return (
                            <button
                              key="role-coord"
                              onClick={() => {
                                if (!isCurrent && coordUser) {
                                  onSelectTeacher(coordUser);
                                }
                                setShowUserDropdown(false);
                              }}
                              className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between text-xs transition-all cursor-pointer ${
                                isCurrent
                                  ? 'bg-[#e6f4f7] text-[#007b99] font-bold border border-[#007b99]/30 shadow-xs'
                                  : 'text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                  isCurrent ? 'bg-[#007b99] text-white' : 'bg-slate-100 text-slate-600'
                                }`}>
                                  <ShieldCheck className="w-4 h-4" />
                                </div>
                                <div className="truncate">
                                  <span className="block truncate text-xs font-bold leading-tight">Coordinador (Superadmin)</span>
                                  <span className="text-[10px] text-slate-500 truncate block">Panel de coordinación y administración</span>
                                </div>
                              </div>
                              {isCurrent && (
                                <span className="w-2 h-2 rounded-full bg-[#007b99] shrink-0"></span>
                              )}
                            </button>
                          );
                        })()}

                        {/* 2. Ver como Docente Evaluador */}
                        {(() => {
                          const docUser = teachers.find((t) => t.role === 'DOCENTE_EVALUADOR') || teachers.find((t) => t.id === 'tch-1') || teachers[0];
                          const isCurrent = currentTeacher.role === 'DOCENTE_EVALUADOR' || currentTeacher.role === 'TUTOR_PRACTICA';
                          return (
                            <button
                              key="role-docente"
                              onClick={() => {
                                if (!isCurrent && docUser) {
                                  onSelectTeacher(docUser);
                                }
                                setShowUserDropdown(false);
                              }}
                              className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between text-xs transition-all cursor-pointer ${
                                isCurrent
                                  ? 'bg-[#e6f4f7] text-[#007b99] font-bold border border-[#007b99]/30 shadow-xs'
                                  : 'text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                  isCurrent ? 'bg-[#007b99] text-white' : 'bg-slate-100 text-slate-600'
                                }`}>
                                  <Users className="w-4 h-4" />
                                </div>
                                <div className="truncate">
                                  <span className="block truncate text-xs font-bold leading-tight">Ver como Docente</span>
                                  <span className="text-[10px] text-slate-500 truncate block">
                                    {docUser?.name || 'Docente Evaluador'} • Calificación
                                  </span>
                                </div>
                              </div>
                              {isCurrent && (
                                <span className="w-2 h-2 rounded-full bg-[#007b99] shrink-0"></span>
                              )}
                            </button>
                          );
                        })()}

                        {/* 3. Ver como Estudiante */}
                        {(() => {
                          const stuUser = teachers.find((t) => t.role === 'ESTUDIANTE') || teachers.find((t) => t.id === 'usr-std-1');
                          const isCurrent = currentTeacher.role === 'ESTUDIANTE';
                          return (
                            <button
                              key="role-estudiante"
                              onClick={() => {
                                if (!isCurrent && stuUser) {
                                  onSelectTeacher(stuUser);
                                }
                                setShowUserDropdown(false);
                              }}
                              className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between text-xs transition-all cursor-pointer ${
                                isCurrent
                                  ? 'bg-[#e6f4f7] text-[#007b99] font-bold border border-[#007b99]/30 shadow-xs'
                                  : 'text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                  isCurrent ? 'bg-[#007b99] text-white' : 'bg-slate-100 text-slate-600'
                                }`}>
                                  <GraduationCap className="w-4 h-4" />
                                </div>
                                <div className="truncate">
                                  <span className="block truncate text-xs font-bold leading-tight">Ver como Estudiante</span>
                                  <span className="text-[10px] text-slate-500 truncate block">
                                    {stuUser?.name || 'Estudiante'} • Portal individual
                                  </span>
                                </div>
                              </div>
                              {isCurrent && (
                                <span className="w-2 h-2 rounded-full bg-[#007b99] shrink-0"></span>
                              )}
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                  )}

                  {/* Centro de Datos y Respaldo (.json) */}
                  {onOpenBackupModal && (
                    <div className="pt-1.5 mt-1.5 border-t border-slate-100 space-y-1">
                      <button
                        onClick={() => {
                          setShowUserDropdown(false);
                          onOpenBackupModal();
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2 text-xs text-[#004e60] hover:bg-[#e6f4f7] font-semibold transition-colors cursor-pointer"
                      >
                        <Database className="w-3.5 h-3.5 text-[#007b99]" />
                        <span>Centro de Datos y Respaldo (.json)</span>
                      </button>

                      {onOpenSettings && (
                        <button
                          onClick={() => {
                            setShowUserDropdown(false);
                            onOpenSettings();
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2 text-xs text-slate-700 hover:bg-slate-100 font-semibold transition-colors cursor-pointer"
                        >
                          <Settings className="w-3.5 h-3.5 text-[#007b99]" />
                          <span>Configuración</span>
                        </button>
                      )}
                    </div>
                  )}

                  {!onOpenBackupModal && onOpenSettings && (
                    <div className="pt-1.5 mt-1.5 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setShowUserDropdown(false);
                          onOpenSettings();
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2 text-xs text-slate-700 hover:bg-slate-100 font-semibold transition-colors cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5 text-[#007b99]" />
                        <span>Configuración</span>
                      </button>
                    </div>
                  )}

                  {/* Cerrar Sesión dentro del menú de perfil */}
                  {onLogout && (
                    <div className="pt-1 mt-1 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setShowUserDropdown(false);
                          onLogout();
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl flex items-center gap-2 text-xs text-rose-700 hover:bg-rose-50 font-bold transition-colors cursor-pointer"
                        title="Cerrar sesión en FlowRubrics"
                      >
                        <LogOut className="w-3.5 h-3.5 text-rose-600" />
                        <span>Cerrar Sesión</span>
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            </div>
        </div>
      </div>
    </header>
  );
};
