import { TeacherUser, UserRole } from '../types';
import { INITIAL_TEACHERS } from '../data/rubricData';

export interface TestUserProfile {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  testEmail: string;
  title: string;
  badge: string;
  description: string;
  avatarUrl: string;
  scopeSummary: string;
  assignedStudentIds?: string[];
  assignedStudentId?: string;
}

export const TEST_PROFILES: Record<'COORDINADOR' | 'DOCENTE' | 'ESTUDIANTE', TestUserProfile> = {
  COORDINADOR: {
    id: 'tch-2',
    role: 'COORDINADOR',
    name: 'Pamela Santa',
    email: 'pamela.santa88@gmail.com',
    testEmail: 'pamela.santa88@gmail.com',
    title: 'Coordinadora General (Superadmin)',
    badge: 'Superadmin • Acceso Total',
    description: 'Acceso total a la cohorte completa (12 practicantes), administración de docentes, semestres, agencias y auditoría SOC2.',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    scopeSummary: '12 practicantes • 8 módulos habilitados',
    assignedStudentIds: ['std-1', 'std-2', 'std-3', 'std-4', 'std-5', 'std-6', 'std-7', 'std-8', 'std-9', 'std-10', 'std-11', 'std-12']
  },
  DOCENTE: {
    id: 'tch-1',
    role: 'DOCENTE_EVALUADOR',
    name: 'Olga Lucila Guarín Becerra',
    email: 'olga.guarin@universidad.edu.co',
    testEmail: 'docente@flowrubrics.app',
    title: 'Docente Evaluadora de Prácticas',
    badge: 'Docente • Grupo Asignado',
    description: 'Califica, exporta a Excel/Drive y notifica exclusivamente a sus 4 practicantes asignados del área de Psicología Clínica.',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    scopeSummary: '4 practicantes asignados • Grupo Clínica',
    assignedStudentIds: ['std-1', 'std-2', 'std-3', 'std-4']
  },
  ESTUDIANTE: {
    id: 'usr-std-1',
    role: 'ESTUDIANTE',
    name: 'Andrea Valentina Morales',
    email: 'andrea.morales@universidad.edu.co',
    testEmail: 'estudiante@flowrubrics.app',
    title: 'Practicante de Psicología (Estudiante)',
    badge: 'Estudiante • Solo Lectura',
    description: 'Portal del estudiante: consulta individual de notas, retroalimentación cualitativa y descarga de reporte oficial PDF.',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    scopeSummary: '1 expediente individual • Hospital San Vicente',
    assignedStudentId: 'std-1'
  }
};

const STORAGE_KEY_AUTH = 'FLOWRUBRICS_AUTH_SESSION_V1';
const STORAGE_KEY_IS_COORD = 'FLOWRUBRICS_AUTH_IS_COORD_MASTER';

export function isStoredCoordinatorMaster(): boolean {
  try {
    const isMaster = localStorage.getItem(STORAGE_KEY_IS_COORD);
    if (isMaster !== null) {
      return isMaster === 'true';
    }
    const session = getStoredUserSession();
    return session?.role === 'COORDINADOR';
  } catch {
    return false;
  }
}

export function saveCoordinatorMasterSession(isMaster: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY_IS_COORD, isMaster ? 'true' : 'false');
  } catch (err) {
    console.error('[AuthService] Error saving master coordinator session flag:', err);
  }
}

export function getStoredUserSession(): TeacherUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_AUTH);
    if (raw) {
      const user = JSON.parse(raw);
      if (
        user.role === 'COORDINADOR' ||
        user.id === 'tch-2' ||
        (user.email && user.email.toLowerCase().includes('marcoesernal')) ||
        (user.name && user.name.toLowerCase().includes('marco'))
      ) {
        const sanitizedUser: TeacherUser = {
          ...user,
          id: 'tch-2',
          name: (user.name && !user.name.toLowerCase().includes('marco') ? user.name : 'Pamela Santa (Coordinadora)').replace(/^(Dra?\.?|Mg\.?|Mgs\.?|Esp\.?|Ph\.?D\.?|Lic\.?|Soc\.?)\s+/i, ''),
          email: 'pamela.santa88@gmail.com',
          role: 'COORDINADOR',
          avatarUrl: user.avatarUrl && !user.avatarUrl.includes('photo-1534528741775-53994a69daeb')
            ? user.avatarUrl
            : 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
        };
        localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(sanitizedUser));
        return sanitizedUser;
      }
      return {
        ...user,
        name: user.name ? user.name.replace(/^(Dra?\.?|Mg\.?|Mgs\.?|Esp\.?|Ph\.?D\.?|Lic\.?|Soc\.?)\s+/i, '') : user.name
      };
    }
  } catch (err) {
    console.warn('[AuthService] Error parsing stored session:', err);
  }
  return null;
}

export function saveUserSession(user: TeacherUser): void {
  try {
    localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(user));
  } catch (err) {
    console.error('[AuthService] Error saving session:', err);
  }
}

export function clearUserSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_AUTH);
    localStorage.removeItem(STORAGE_KEY_IS_COORD);
  } catch (err) {
    console.error('[AuthService] Error clearing session:', err);
  }
}

export function findUserByCredentials(emailOrKeyword: string): TeacherUser | null {
  const query = emailOrKeyword.trim().toLowerCase();
  if (!query) return null;

  // 1. Docente predefined test shortcuts
  if (query === 'docente' || query === 'docente@flowrubrics.app' || query === 'olga.guarin@universidad.edu.co' || query === 'profesor') {
    const p = TEST_PROFILES.DOCENTE;
    return INITIAL_TEACHERS.find(t => t.id === p.id) || {
      id: p.id,
      name: p.name,
      email: p.testEmail,
      role: p.role,
      department: 'Facultad de Psicología - Área Clínica y de la Salud',
      status: 'ACTIVO',
      mfaEnabled: true,
      lastLogin: 'En línea ahora',
      avatarUrl: p.avatarUrl,
      assignedStudentIds: p.assignedStudentIds
    };
  }

  // 2. Estudiante predefined test shortcuts
  if (query === 'estudiante' || query === 'estudiante@flowrubrics.app' || query === 'andrea.morales@universidad.edu.co' || query === 'alumno') {
    const p = TEST_PROFILES.ESTUDIANTE;
    return INITIAL_TEACHERS.find(t => t.id === p.id) || {
      id: p.id,
      name: p.name,
      email: p.testEmail,
      role: p.role,
      department: 'Practicante - Hospital San Vicente (Salud Mental)',
      status: 'ACTIVO',
      mfaEnabled: false,
      lastLogin: 'En línea ahora',
      avatarUrl: p.avatarUrl,
      assignedStudentId: p.assignedStudentId
    };
  }

  // 3. Coordinator / Admin match (Explicit admin keywords or any Gmail / Google account)
  if (
    query === 'coordinador' ||
    query === 'coordinador@flowrubrics.app' ||
    query === 'pamela' ||
    query === 'pamela.santa88@gmail.com' ||
    query === 'admin' ||
    query.endsWith('@gmail.com') ||
    query.includes('@')
  ) {
    const p = TEST_PROFILES.COORDINADOR;
    const baseAdmin = INITIAL_TEACHERS.find(t => t.id === p.id) || {
      id: p.id,
      name: p.name,
      email: p.email,
      role: p.role,
      department: 'Coordinación General de Prácticas y Proyectos (Superadmin)',
      status: 'ACTIVO',
      mfaEnabled: true,
      lastLogin: 'En línea ahora',
      avatarUrl: p.avatarUrl,
      assignedStudentIds: p.assignedStudentIds
    };

    // User's actual email
    const userEmail = query.includes('@') ? query : 'pamela.santa88@gmail.com';
    
    // User's customized display name
    let userName = 'Pamela Santa (Coordinadora)';
    if (query !== 'pamela.santa88@gmail.com' && query !== 'pamela' && query.includes('@')) {
      const namePart = query.split('@')[0].replace(/[._-]/g, ' ');
      const capitalized = namePart.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      userName = `${capitalized} (Administrador)`;
    }

    return {
      ...baseAdmin,
      id: baseAdmin.id,
      name: userName,
      email: userEmail,
      role: 'COORDINADOR',
      department: 'Coordinación General de Prácticas y Proyectos (Superadmin)',
      status: 'ACTIVO',
      assignedStudentIds: ['std-1', 'std-2', 'std-3', 'std-4', 'std-5', 'std-6', 'std-7', 'std-8', 'std-9', 'std-10', 'std-11', 'std-12']
    };
  }

  // 4. Generic search by email in INITIAL_TEACHERS
  const found = INITIAL_TEACHERS.find(t => t.email.toLowerCase() === query || t.name.toLowerCase().includes(query));
  return found || null;
}
