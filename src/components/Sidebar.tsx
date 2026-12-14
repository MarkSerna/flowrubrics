import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Table2,
  Sliders,
  BarChart3,
  Mail,
  ShieldAlert,
  GraduationCap,
  Eye,
  Building2,
  Inbox,
  Award,
  ChevronLeft,
  ChevronRight,
  X,
  Target,
  Bus,
  FileBadge
} from 'lucide-react';
import { FlowRubricsIcon } from './AmigoBrand';
import { WorkspaceTab } from './WorkspaceTabs';
import { DEFAULT_UI_CONFIG, TeacherUser, UiConfigSettings, UserRole } from '../types';

interface SidebarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  isOpen: boolean;
  onClose: () => void;
  onToggleOpen?: () => void;
  pendingEmailsCount: number;
  evaluatedStudentsCount: number;
  totalStudentsCount: number;
  currentTeacher?: TeacherUser;
  onLogout?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
  desktopExpanded?: boolean;
  onToggleDesktopExpanded?: () => void;
  uiSettings?: UiConfigSettings;
}

interface NavItem {
  id: WorkspaceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeColor?: string;
  category: string;
}

function buildSidebarNavItems(
  role: UserRole,
  uiSettings: UiConfigSettings,
  evaluatedStudentsCount: number,
  totalStudentsCount: number,
  pendingEmailsCount: number
): NavItem[] {
  const showBadges = uiSettings.showSidebarBadges;

  if (role === 'ESTUDIANTE') {
    const items: NavItem[] = [
      {
        id: 'student_portal',
        label: 'Mi Portal y Boletín',
        icon: Inbox,
        badge: showBadges ? 'Individual' : undefined,
        badgeColor: 'bg-[#fef5e6] text-[#9a5b00] border border-[#f39200]/40',
        category: 'Mi Formación'
      }
    ];
    if (uiSettings.showProjectMatrix) {
      items.push({
        id: 'project_matrix',
        label: 'Matriz de Proyecto',
        icon: Target,
        category: 'Mi Formación'
      });
    }
    if (uiSettings.showFinalRubric) {
      items.push({
        id: 'final_rubric',
        label: 'Rúbrica Final',
        icon: Award,
        category: 'Mi Formación'
      });
    }
    if (uiSettings.showRubricConsultForTeachers) {
      items.push({
        id: 'rubric_editor',
        label: 'Consulta de Rúbricas',
        icon: Sliders,
        category: 'Documentos'
      });
    }
    if (uiSettings.showLettersCertificates !== false) {
      items.push({
        id: 'letters_certificates',
        label: 'Cartas y Certificados',
        icon: FileBadge,
        category: 'Documentos'
      });
    }
    return items;
  }

  if (role === 'COORDINADOR') {
    const items: NavItem[] = [
      {
        id: 'coordinator_hub',
        label: 'Panel del Coordinador',
        icon: GraduationCap,
        category: 'Operación'
      },
      {
        id: 'grading',
        label: 'Sábana de Notas',
        icon: Table2,
        badge: showBadges ? `${evaluatedStudentsCount}/${totalStudentsCount}` : undefined,
        badgeColor: 'bg-slate-100 text-slate-700',
        category: 'Operación'
      }
    ];

    if (uiSettings.showFinalRubric) {
      items.push({
        id: 'final_rubric',
        label: 'Rúbrica Final',
        icon: Award,
        category: 'Operación'
      });
    }
    if (uiSettings.showProjectMatrix) {
      items.push({
        id: 'project_matrix',
        label: 'Monitoreo Proyectos',
        icon: Target,
        category: 'Operación'
      });
    }

    items.push(
      {
        id: 'rubric_editor',
        label: 'Diseño de Rúbricas',
        icon: Sliders,
        category: 'Gestión'
      },
      {
        id: 'teachers_admin',
        label: 'Gestión de Cohorte',
        icon: Building2,
        badge: showBadges ? `${totalStudentsCount}` : undefined,
        category: 'Gestión'
      }
    );

    if (uiSettings.showEmailReports) {
      items.push({
        id: 'email_reports',
        label: 'Envío por Correo',
        icon: Mail,
        badge: showBadges && pendingEmailsCount > 0 ? `${pendingEmailsCount}` : undefined,
        badgeColor: 'bg-[#f39200] text-slate-950',
        category: 'Gestión'
      });
    }
    if (uiSettings.showLearningOutcomes !== false) {
      items.push({
        id: 'learning_outcomes',
        label: 'Resultados de Aprendizaje',
        icon: GraduationCap,
        badge: showBadges ? 'RA' : undefined,
        badgeColor: 'bg-[#e6f3f7] text-[#007b99] border border-[#007b99]/30',
        category: 'Gestión'
      });
    }
    if (uiSettings.showTransportVisits !== false) {
      items.push({
        id: 'transport_visits',
        label: 'Transporte Visitas',
        icon: Bus,
        badge: showBadges ? '2 visitas' : undefined,
        badgeColor: 'bg-[#fef5e6] text-[#9a5b00] border border-[#f39200]/30',
        category: 'Gestión'
      });
    }
    if (uiSettings.showLettersCertificates !== false) {
      items.push({
        id: 'letters_certificates',
        label: 'Cartas y Certificados',
        icon: FileBadge,
        category: 'Gestión'
      });
    }
    if (uiSettings.showGroupStats) {
      items.push({
        id: 'group_stats',
        label: 'Analítica Grupal',
        icon: BarChart3,
        category: 'Gestión'
      });
    }
    if (uiSettings.showSecuritySoc2) {
      items.push({
        id: 'security_soc2',
        label: 'Seguridad SOC2',
        icon: ShieldAlert,
        category: 'Gestión'
      });
    }

    return items;
  }

  // DOCENTE_EVALUADOR / TUTOR_PRACTICA
  const items: NavItem[] = [
    {
      id: 'grading',
      label: 'Calificación',
      icon: Table2,
      badge: showBadges ? `${evaluatedStudentsCount}/${totalStudentsCount}` : undefined,
      badgeColor: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
      category: 'Evaluación'
    }
  ];

  if (uiSettings.showFinalRubric) {
    items.push({
      id: 'final_rubric',
      label: 'Rúbrica Final',
      icon: Award,
      category: 'Evaluación'
    });
  }
  if (uiSettings.showProjectMatrix) {
    items.push({
      id: 'project_matrix',
      label: 'Monitoreo Proyectos',
      icon: Target,
      category: 'Evaluación'
    });
  }
  if (uiSettings.showEmailReports) {
    items.push({
      id: 'email_reports',
      label: 'Enviar por Correo',
      icon: Mail,
      badge: showBadges && pendingEmailsCount > 0 ? `${pendingEmailsCount}` : undefined,
      badgeColor: 'bg-[#f39200] text-slate-950',
      category: 'Herramientas'
    });
  }
  if (uiSettings.showLearningOutcomes !== false) {
    items.push({
      id: 'learning_outcomes',
      label: 'Resultados de Aprendizaje',
      icon: GraduationCap,
      badge: showBadges ? 'RA' : undefined,
      badgeColor: 'bg-[#e6f3f7] text-[#007b99] border border-[#007b99]/30',
      category: 'Herramientas'
    });
  }
  if (uiSettings.showTransportVisits !== false) {
    items.push({
      id: 'transport_visits',
      label: 'Transporte Visitas',
      icon: Bus,
      category: 'Herramientas'
    });
  }
  if (uiSettings.showLettersCertificates !== false) {
    items.push({
      id: 'letters_certificates',
      label: 'Cartas y Certificados',
      icon: FileBadge,
      category: 'Herramientas'
    });
  }
  if (uiSettings.showGroupStats) {
    items.push({
      id: 'group_stats',
      label: 'Resultado Grupal',
      icon: BarChart3,
      category: 'Herramientas'
    });
  }
  if (uiSettings.showStudentSimulationForTeachers) {
    items.push({
      id: 'student_portal',
      label: 'Vista Practicante',
      icon: Eye,
      category: 'Herramientas'
    });
  }
  if (uiSettings.showRubricConsultForTeachers) {
    items.push({
      id: 'rubric_editor',
      label: 'Rúbrica (Consulta)',
      icon: Sliders,
      category: 'Herramientas'
    });
  }

  return items;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
  pendingEmailsCount,
  evaluatedStudentsCount,
  totalStudentsCount,
  currentTeacher,
  onCloseMobile,
  uiSettings = DEFAULT_UI_CONFIG
}) => {
  const role = currentTeacher?.role || 'DOCENTE_EVALUADOR';
  const navItems = buildSidebarNavItems(
    role,
    uiSettings,
    evaluatedStudentsCount,
    totalStudentsCount,
    pendingEmailsCount
  );
  const categories = Array.from(new Set(navItems.map((item) => item.category)));

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleItemClick = (id: WorkspaceTab) => {
    onSelectTab(id);
    onClose();
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex lg:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onClose}
            aria-label="Cerrar menú lateral"
          />

          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative w-72 max-w-[85vw] h-full bg-white shadow-2xl border-r border-slate-200 z-[60] flex flex-col select-none"
          >
            <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center gap-2.5 text-slate-800 min-w-0">
                <FlowRubricsIcon size={26} className="shrink-0 drop-shadow-xs" />
                <div className="min-w-0">
                  <span className="text-xs font-bold text-slate-900 block truncate leading-tight">
                    Módulos del Sistema
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium block leading-tight">
                    FlowRubrics
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer shrink-0"
                title="Cerrar menú lateral (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
              {categories.map((category) => {
                const itemsInCategory = navItems.filter((item) => item.category === category);
                return (
                  <div key={category} className="space-y-1">
                    <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {category}
                    </p>
                    {itemsInCategory.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleItemClick(item.id)}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#e6f4f7] text-[#007b99] font-bold border border-[#007b99]/30 shadow-xs'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          }`}
                        >
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#007b99]' : 'text-slate-500'}`} />
                          <span className="truncate flex-1 text-left">{item.label}</span>
                          {item.badge && (
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold shrink-0 ${
                                item.badgeColor || 'bg-slate-100 text-slate-600 border border-slate-200'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

interface DesktopSidebarRailProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  expanded: boolean;
  onToggleExpanded: () => void;
  pendingEmailsCount: number;
  evaluatedStudentsCount: number;
  totalStudentsCount: number;
  currentTeacher?: TeacherUser;
  uiSettings?: UiConfigSettings;
}

export const DesktopSidebarRail: React.FC<DesktopSidebarRailProps> = ({
  activeTab,
  onSelectTab,
  expanded,
  onToggleExpanded,
  pendingEmailsCount,
  evaluatedStudentsCount,
  totalStudentsCount,
  currentTeacher,
  uiSettings = DEFAULT_UI_CONFIG
}) => {
  const role = currentTeacher?.role || 'DOCENTE_EVALUADOR';
  const navItems = buildSidebarNavItems(
    role,
    uiSettings,
    evaluatedStudentsCount,
    totalStudentsCount,
    pendingEmailsCount
  );
  const categories = Array.from(new Set(navItems.map((item) => item.category)));

  return (
    <aside
      aria-label="Navegación principal"
      className={`hidden lg:flex flex-col shrink-0 bg-white border-r border-slate-200 transition-all duration-200 select-none ${
        expanded ? 'w-64' : 'w-16'
      }`}
    >
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-3">
        {categories.map((category) => {
          const itemsInCategory = navItems.filter((item) => item.category === category);
          return (
            <div key={category} className="space-y-1">
              {expanded && (
                <p className="px-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">
                  {category}
                </p>
              )}
              {itemsInCategory.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    title={expanded ? undefined : item.label}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center ${
                      expanded ? 'gap-2.5 px-2.5 justify-start' : 'justify-center px-0'
                    } py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#e6f4f7] text-[#007b99] font-bold border border-[#007b99]/30 shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#007b99]' : 'text-slate-500'}`} />
                    {expanded && (
                      <>
                        <span className="truncate flex-1 text-left">{item.label}</span>
                        {item.badge && (
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold shrink-0 ${
                              item.badgeColor || 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="p-2 border-t border-slate-100">
        <button
          type="button"
          onClick={onToggleExpanded}
          className="w-full flex items-center justify-center gap-2 px-2 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          title={expanded ? 'Colapsar barra lateral' : 'Expandir barra lateral'}
        >
          {expanded ? (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span>Colapsar menú</span>
            </>
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>
      </div>
    </aside>
  );
};
