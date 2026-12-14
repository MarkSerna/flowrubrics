import React from 'react';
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
  Award
} from 'lucide-react';
import { UserRole } from '../types';

export type WorkspaceTab = 
  | 'grading' 
  | 'final_rubric'
  | 'rubric_editor' 
  | 'group_stats' 
  | 'learning_outcomes'
  | 'transport_visits'
  | 'letters_certificates'
  | 'email_reports' 
  | 'teachers_admin' 
  | 'security_soc2'
  | 'coordinator_hub'
  | 'student_portal'
  | 'project_matrix'
  | 'settings';

interface WorkspaceTabsProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  pendingEmailsCount: number;
  evaluatedStudentsCount: number;
  totalStudentsCount: number;
  userRole?: UserRole;
}

export const WorkspaceTabs: React.FC<WorkspaceTabsProps> = ({
  activeTab,
  onSelectTab,
  pendingEmailsCount,
  evaluatedStudentsCount,
  totalStudentsCount,
  userRole = 'DOCENTE_EVALUADOR'
}) => {
  // Define tabs according to role
  let tabs: Array<{
    id: WorkspaceTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    badgeColor?: string;
  }> = [];

  if (userRole === 'ESTUDIANTE') {
    tabs = [
      {
        id: 'student_portal',
        label: 'Mi Correo Institucional y Rúbricas',
        icon: Inbox,
        badge: 'Solo Lectura',
        badgeColor: 'bg-[#fef5e6] text-[#f39200] border border-[#f39200]/40 font-bold'
      },
      {
        id: 'final_rubric',
        label: 'Mi Rúbrica Final del Semestre',
        icon: Award,
        badge: 'Nota Definitiva',
        badgeColor: 'bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold'
      },
      {
        id: 'rubric_editor',
        label: 'Rúbricas de Práctica (Consulta)',
        icon: Sliders
      }
    ];
  } else if (userRole === 'COORDINADOR') {
    tabs = [
      {
        id: 'coordinator_hub',
        label: 'Panel del Coordinador (Super Admin)',
        icon: GraduationCap,
        badge: 'Cohorte 2026-2',
        badgeColor: 'bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/30 font-bold'
      },
      {
        id: 'final_rubric',
        label: 'Rúbrica Final del Semestre',
        icon: Award,
        badge: 'Consolidado 100%',
        badgeColor: 'bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold'
      },
      {
        id: 'rubric_editor',
        label: 'Diseño de Rúbricas y Escalas',
        icon: Sliders,
        badge: 'CRUD Total',
        badgeColor: 'bg-[#fef5e6] text-[#f39200] border border-[#f39200]/30 font-bold'
      },
      {
        id: 'teachers_admin',
        label: 'Docentes, Practicantes y Agencias',
        icon: Building2,
        badge: `${totalStudentsCount}`,
        badgeColor: 'bg-slate-100 text-slate-700 border border-slate-200'
      },
      {
        id: 'grading',
        label: 'Sábana de Calificaciones',
        icon: Table2,
        badge: `${evaluatedStudentsCount}/${totalStudentsCount}`
      },
      {
        id: 'email_reports',
        label: 'Envío de Rúbricas por Correo',
        icon: Mail,
        badge: pendingEmailsCount > 0 ? `${pendingEmailsCount}` : undefined,
        badgeColor: 'bg-[#f39200] text-white shadow-xs'
      },
      {
        id: 'group_stats',
        label: 'Resultado Grupal',
        icon: BarChart3
      },
      {
        id: 'security_soc2',
        label: 'Seguridad y Auditoría SOC2',
        icon: ShieldAlert
      }
    ];
  } else {
    // DOCENTE_EVALUADOR or TUTOR_PRACTICA or AUDITOR
    tabs = [
      {
        id: 'grading',
        label: 'Calificación de Practicantes',
        icon: Table2,
        badge: `${evaluatedStudentsCount}/${totalStudentsCount}`
      },
      {
        id: 'final_rubric',
        label: 'Rúbrica Final del Semestre',
        icon: Award,
        badge: 'Consolidado 100%',
        badgeColor: 'bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold'
      },
      {
        id: 'email_reports',
        label: 'Enviar Rúbricas por Correo',
        icon: Mail,
        badge: pendingEmailsCount > 0 ? `${pendingEmailsCount} pend.` : undefined,
        badgeColor: 'bg-[#f39200] text-white font-bold'
      },
      {
        id: 'group_stats',
        label: 'Resultado Grupal',
        icon: BarChart3
      },
      {
        id: 'student_portal',
        label: 'Vista del Practicante',
        icon: Eye,
        badge: 'Estudiante',
        badgeColor: 'bg-[#fef5e6] text-[#f39200] border border-[#f39200]/30'
      },
      {
        id: 'rubric_editor',
        label: 'Rúbrica Institucional (Consulta)',
        icon: Sliders
      }
    ];
  }

  return (
    <div className="bg-white border-b border-slate-200 px-4 flex items-center overflow-x-auto no-scrollbar gap-1">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onSelectTab(tab.id)}
            className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
              isActive
                ? 'border-[#007b99] text-[#007b99] bg-[#e6f4f7]/70 font-bold'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? 'text-[#007b99]' : 'text-slate-400'}`} />
            <span>{tab.label}</span>
            {tab.badge && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  tab.badgeColor || 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
