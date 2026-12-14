import { WorkspaceTab } from '../components/WorkspaceTabs';

export interface TabRouteMeta {
  path: string;
  title: string;
}

export const TAB_ROUTES: Record<WorkspaceTab, TabRouteMeta> = {
  coordinator_hub: {
    path: '/panel-coordinador',
    title: 'Panel del Coordinador'
  },
  grading: {
    path: '/sabana-de-notas',
    title: 'Sábana de Notas'
  },
  final_rubric: {
    path: '/rubrica-final',
    title: 'Rúbrica Final'
  },
  project_matrix: {
    path: '/monitoreo-proyectos',
    title: 'Monitoreo Proyectos'
  },
  rubric_editor: {
    path: '/diseno-rubricas',
    title: 'Diseño de Rúbricas'
  },
  teachers_admin: {
    path: '/gestion-cohorte',
    title: 'Gestión de Cohorte'
  },
  learning_outcomes: {
    path: '/resultados-aprendizaje',
    title: 'Resultados de Aprendizaje'
  },
  transport_visits: {
    path: '/transporte-visitas',
    title: 'Transporte Visitas'
  },
  letters_certificates: {
    path: '/cartas-y-certificados',
    title: 'Cartas y Certificados'
  },
  email_reports: {
    path: '/envio-correo',
    title: 'Envío por Correo'
  },
  group_stats: {
    path: '/analitica-grupal',
    title: 'Analítica Grupal'
  },
  security_soc2: {
    path: '/seguridad-soc2',
    title: 'Seguridad SOC2'
  },
  student_portal: {
    path: '/mi-portal',
    title: 'Mi Portal y Boletín'
  },
  settings: {
    path: '/configuracion',
    title: 'Configuración'
  }
};

export function getPathForTab(tab: WorkspaceTab): string {
  return TAB_ROUTES[tab]?.path || '/panel-coordinador';
}

export function getTitleForTab(tab: WorkspaceTab): string {
  const label = TAB_ROUTES[tab]?.title || 'FlowRubrics';
  return `${label} — FlowRubrics`;
}

export function getTabFromPathname(pathname: string): WorkspaceTab | null {
  const normalized = (pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
  if (normalized === '/') return null;

  const entry = (Object.entries(TAB_ROUTES) as [WorkspaceTab, TabRouteMeta][]).find(
    ([, meta]) => meta.path === normalized
  );
  return entry ? entry[0] : null;
}
