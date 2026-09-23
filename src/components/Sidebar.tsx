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
  ShieldCheck,
  FileSpreadsheet,
  Compass,
  Target
} from 'lucide-react';
import { FlowRubricsIcon } from './AmigoBrand';
import { WorkspaceTab } from './WorkspaceTabs';
import { TeacherUser, UserRole } from '../types';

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
}

interface NavItem {
  id: WorkspaceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeColor?: string;
  category: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
  onToggleOpen,
  pendingEmailsCount,
  evaluatedStudentsCount,
  totalStudentsCount,
  currentTeacher,
  onLogout,
  isMobileOpen = false,
  onCloseMobile
}) => {
  const role = currentTeacher?.role || 'DOCENTE_EVALUADOR';

  // Build navigation items according to role
  let navItems: NavItem[] = [];

  if (role === 'ESTUDIANTE') {
    navItems = [
      {
        id: 'student_portal',
        label: 'Mi Portal y Boletín',
        icon: Inbox,
        badge: 'Individual',
        badgeColor: 'bg-[#fef5e6] text-[#f39200] border border-[#f39200]/40',
        category: 'Mi Formación'
      },
      {
        id: 'project_matrix',
        label: 'Matriz de Proyecto y Sociodemografía',
        icon: Target,
        badge: 'Diligenciamiento',
        badgeColor: 'bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/40',
        category: 'Mi Formación'
      },
      {
        id: 'final_rubric',
        label: 'Rúbrica Final de Semestre',
        icon: Award,
        badge: 'Nota Final',
        badgeColor: 'bg-emerald-50 text-emerald-800 border border-emerald-300',
        category: 'Mi Formación'
      },
      {
        id: 'rubric_editor',
        label: 'Consulta de Rúbricas',
        icon: Sliders,
        category: 'Documentos'
      }
    ];
  } else if (role === 'COORDINADOR') {
    navItems = [
      {
        id: 'coordinator_hub',
        label: 'Panel del Coordinador',
        icon: GraduationCap,
        badge: 'Super Admin',
        badgeColor: 'bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/40',
        category: 'Supervisión General'
      },
      {
        id: 'project_matrix',
        label: 'Monitoreo y Consolidado de Proyectos',
        icon: Target,
        badge: 'Sociodemográfico',
        badgeColor: 'bg-[#fef5e6] text-[#f39200] border border-[#f39200]/40',
        category: 'Supervisión General'
      },
      {
        id: 'grading',
        label: 'Sábana de Calificaciones',
        icon: Table2,
        badge: `${evaluatedStudentsCount}/${totalStudentsCount}`,
        badgeColor: 'bg-slate-100 text-slate-700',
        category: 'Calificaciones'
      },
      {
        id: 'final_rubric',
        label: 'Rúbrica Final del Semestre',
        icon: Award,
        badge: '100%',
        badgeColor: 'bg-emerald-50 text-emerald-800 border border-emerald-300',
        category: 'Calificaciones'
      },
      {
        id: 'rubric_editor',
        label: 'Diseño de Rúbricas y Escalas',
        icon: Sliders,
        badge: 'Edición',
        badgeColor: 'bg-amber-50 text-amber-800 border border-amber-300',
        category: 'Instrumentos'
      },
      {
        id: 'teachers_admin',
        label: 'Docentes, Practicantes y Agencias',
        icon: Building2,
        badge: `${totalStudentsCount} std`,
        category: 'Administración'
      },
      {
        id: 'email_reports',
        label: 'Despacho de Rúbricas por Correo',
        icon: Mail,
        badge: pendingEmailsCount > 0 ? `${pendingEmailsCount}` : undefined,
        badgeColor: 'bg-[#f39200] text-white',
        category: 'Comunicaciones'
      },
      {
        id: 'group_stats',
        label: 'Analítica y Resultado Grupal',
        icon: BarChart3,
        category: 'Estadísticas'
      },
      {
        id: 'security_soc2',
        label: 'Seguridad y Auditoría SOC2',
        icon: ShieldAlert,
        category: 'Cumplimiento'
      }
    ];
  } else {
    // DOCENTE_EVALUADOR / TUTOR_PRACTICA
    navItems = [
      {
        id: 'grading',
        label: 'Calificación de Practicantes',
        icon: Table2,
        badge: `${evaluatedStudentsCount}/${totalStudentsCount}`,
        badgeColor: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
        category: 'Evaluación'
      },
      {
        id: 'project_matrix',
        label: 'Monitoreo de Proyectos de Práctica',
        icon: Target,
        badge: 'Seguimiento',
        badgeColor: 'bg-amber-50 text-amber-800 border border-amber-200',
        category: 'Evaluación'
      },
      {
        id: 'final_rubric',
        label: 'Rúbrica Final del Semestre',
        icon: Award,
        badge: 'Consolidado',
        badgeColor: 'bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/30',
        category: 'Evaluación'
      },
      {
        id: 'email_reports',
        label: 'Enviar Rúbricas por Correo',
        icon: Mail,
        badge: pendingEmailsCount > 0 ? `${pendingEmailsCount}` : undefined,
        badgeColor: 'bg-[#f39200] text-white',
        category: 'Despacho'
      },
      {
        id: 'group_stats',
        label: 'Resultado Grupal',
        icon: BarChart3,
        category: 'Analítica'
      },
      {
        id: 'student_portal',
        label: 'Vista del Practicante',
        icon: Eye,
        badge: 'Simulación',
        category: 'Utilidades'
      },
      {
        id: 'rubric_editor',
        label: 'Rúbrica Institucional (Consulta)',
        icon: Sliders,
        category: 'Utilidades'
      }
    ];
  }

  // Group items by category
  const categories = Array.from(new Set(navItems.map(item => item.category)));

  // Close on Escape key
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
        <div className="fixed inset-0 z-[60] flex">
          {/* Dimmed Backdrop with smooth fade */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onClose}
            aria-label="Cerrar menú lateral"
          />

          {/* Superposed Sidebar Drawer with spring physics */}
          <motion.aside 
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative w-72 max-w-[85vw] h-full bg-white shadow-2xl border-r border-slate-200 z-[60] flex flex-col select-none"
          >
            {/* Header with FlowRubrics icon & Close button */}
            <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center gap-2.5 text-slate-800 min-w-0">
                <FlowRubricsIcon size={26} className="shrink-0 drop-shadow-xs" />
                <div className="min-w-0">
                  <span className="text-xs font-bold text-slate-900 block truncate leading-tight">
                    Módulos del Sistema
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium block leading-tight">
                    FlowRubrics Workspace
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

            {/* Navigation List */}
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
              {categories.map((category) => {
                const itemsInCategory = navItems.filter(item => item.category === category);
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
