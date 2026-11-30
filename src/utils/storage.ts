/**
 * FlowRubrics — Subsistema de Persistencia y Copias de Seguridad (Storage Manager)
 */

import { 
  AcademicSemester, 
  PracticeRubric, 
  RubricCriterion, 
  Student, 
  PracticeAgency, 
  StudentGrade, 
  FinalSemesterRubricConfig, 
  TeacherUser, 
  StudentEmailMessage, 
  AuditLogEntry, 
  SecuritySettings, 
  PushNotification, 
  DriveSyncStatus,
  PracticeProjectEvaluation,
  UiConfigSettings,
  AgencyTransportTariff
} from '../types';
import { INITIAL_AGENCIES } from '../data/rubricData';

export const FLOWRUBRICS_STORAGE_KEY = 'FLOWRUBRICS_DATA_V1';
export const STORAGE_VERSION = 1;

export interface FlowRubricsAppState {
  semesters: AcademicSemester[];
  activeSemester: string;
  practiceRubrics: PracticeRubric[];
  activeRubricId: string;
  criteria: RubricCriterion[];
  students: Student[];
  agencies: PracticeAgency[];
  grades: Record<string, StudentGrade>;
  finalRubricConfig: FinalSemesterRubricConfig;
  practiceProjects?: Record<string, PracticeProjectEvaluation>;
  teachers: TeacherUser[];
  currentTeacher: TeacherUser;
  studentEmails: StudentEmailMessage[];
  auditLogs: AuditLogEntry[];
  securitySettings: SecuritySettings;
  notifications: PushNotification[];
  driveStatus: DriveSyncStatus;
  uiSettings?: UiConfigSettings;
  transportTariffs?: AgencyTransportTariff[];
  version?: number;
  lastSavedAt?: string;
}

export interface BackupPackage {
  app: 'FlowRubrics';
  institution: string;
  exportDate: string;
  version: number;
  payload: FlowRubricsAppState;
  checksum?: string;
}

/**
 * Elimina títulos académicos (Dra., Dr., Mg., Esp., PhD., Lic., Soc.) de nombres de docentes.
 */
export function stripAcademicTitle(name: string): string {
  return name.replace(/^(Dra?\.?|Mg\.?|Mgs\.?|Esp\.?|Ph\.?D\.?|Lic\.?|Soc\.?)\s+/i, '').trim();
}

/**
 * Sanitiza cualquier rastro de sesiones o usuarios legados anteriores en los datos persistidos.
 */
export function sanitizeStoredAppState(state: Partial<FlowRubricsAppState>): Partial<FlowRubricsAppState> {
  if (!state) return state;
  if (state.teachers) {
    state.teachers = state.teachers.map((t) => {
      if (t.role === 'COORDINADOR' || t.id === 'tch-2' || (t.email && t.email.toLowerCase().includes('marcoesernal')) || (t.name && t.name.toLowerCase().includes('marco'))) {
        return {
          id: 'tch-2',
          name: stripAcademicTitle(t.name && !t.name.toLowerCase().includes('marco') ? t.name : 'Pamela Santa (Coordinadora)'),
          email: 'pamela.santa88@gmail.com',
          role: 'COORDINADOR' as const,
          department: 'Coordinación General de Prácticas y Proyectos (Superadmin)',
          status: 'ACTIVO' as const,
          mfaEnabled: true,
          lastLogin: 'En línea ahora',
          avatarUrl: t.avatarUrl && !t.avatarUrl.includes('photo-1534528741775-53994a69daeb')
            ? t.avatarUrl
            : 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
          assignedStudentIds: ['std-1', 'std-2', 'std-3', 'std-4', 'std-5', 'std-6', 'std-7', 'std-8', 'std-9', 'std-10', 'std-11', 'std-12']
        };
      }
      return {
        ...t,
        name: stripAcademicTitle(t.name)
      };
    });
  }
  if (state.currentTeacher) {
    const ct = state.currentTeacher;
    if (ct.role === 'COORDINADOR' || ct.id === 'tch-2' || (ct.email && ct.email.toLowerCase().includes('marcoesernal')) || (ct.name && ct.name.toLowerCase().includes('marco'))) {
      state.currentTeacher = {
        ...ct,
        id: 'tch-2',
        name: stripAcademicTitle(ct.name && !ct.name.toLowerCase().includes('marco') ? ct.name : 'Pamela Santa (Coordinadora)'),
        email: 'pamela.santa88@gmail.com',
        avatarUrl: ct.avatarUrl && !ct.avatarUrl.includes('photo-1534528741775-53994a69daeb')
          ? ct.avatarUrl
          : 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
      };
    } else {
      state.currentTeacher = {
        ...ct,
        name: stripAcademicTitle(ct.name)
      };
    }
  }
  if (state.students) {
    state.students = state.students.map((s, idx) => {
      const fallbackDoc = s.docNumber || s.documentNumber || `${1037648201 + idx * 137}`;
      return {
        ...s,
        docType: s.docType || 'CC',
        docNumber: fallbackDoc,
        phone: s.phone || `+57 300 412 ${String(1020 + idx * 31).slice(0, 4)}`,
        eps: s.eps || (idx % 3 === 0 ? 'Sura EPS' : idx % 3 === 1 ? 'Sanitas EPS' : 'Nueva EPS'),
        arl: s.arl || (idx % 2 === 0 ? 'ARL Sura' : 'ARL Positiva'),
        practiceLevel: s.practiceLevel || (idx % 2 === 0 ? 'NIVEL_1' : 'NIVEL_2'),
        advancesToLevel2: s.advancesToLevel2 ?? (idx % 4 === 0),
        isDeferred: s.isDeferred ?? false,
        deferralReason: s.deferralReason || '',
        supervisor: s.supervisor ? stripAcademicTitle(s.supervisor) : s.supervisor
      };
    });
  }
  if (state.auditLogs) {
    state.auditLogs = state.auditLogs.map((l) => {
      if (l.userEmail && l.userEmail.toLowerCase().includes('marcoesernal')) {
        return {
          ...l,
          userEmail: 'pamela.santa88@gmail.com',
          userName: 'Dra. Pamela Santa'
        };
      }
      return l;
    });
  }
  if (state.agencies) {
    state.agencies = state.agencies.map((ag) => {
      if (ag.agreementEndDate && ag.agreementSignedDate) return ag;
      const seed = INITIAL_AGENCIES.find((s) => s.id === ag.id);
      if (!seed) return ag;
      return {
        ...ag,
        agreementSignedDate: ag.agreementSignedDate ?? seed.agreementSignedDate,
        agreementEndDate: ag.agreementEndDate ?? seed.agreementEndDate,
        hasSignedDocument: ag.hasSignedDocument ?? seed.hasSignedDocument,
        agreementDocumentName: ag.agreementDocumentName ?? seed.agreementDocumentName
      };
    });
  }
  return state;
}

/**
 * Carga el estado guardado en el almacenamiento local del navegador (localStorage).
 * Retorna null si no existe información previa o si ocurre un fallo al deserializar.
 */
export function loadStoredAppState(): Partial<FlowRubricsAppState> | null {
  try {
    const raw = localStorage.getItem(FLOWRUBRICS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const sanitized = sanitizeStoredAppState(parsed);
    // Guardar inmediatamente la versión sanitizada para purgar localStorage
    saveAppState(sanitized);
    return sanitized;
  } catch (error) {
    console.error('Error al cargar datos desde localStorage:', error);
    return null;
  }
}

/**
 * Persiste el estado completo de la aplicación en localStorage.
 */
export function saveAppState(state: Partial<FlowRubricsAppState>): boolean {
  try {
    const payload = {
      ...state,
      version: STORAGE_VERSION,
      lastSavedAt: new Date().toISOString()
    };
    localStorage.setItem(FLOWRUBRICS_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch (error) {
    console.error('Error al guardar datos en localStorage:', error);
    return false;
  }
}

export const saveStoredAppState = saveAppState;

/**
 * Limpia la persistencia en localStorage para reiniciar con los datos predeterminados.
 */
export function clearStoredAppState(): void {
  try {
    localStorage.removeItem(FLOWRUBRICS_STORAGE_KEY);
  } catch (error) {
    console.error('Error al limpiar localStorage:', error);
  }
}

/**
 * Genera y descarga un archivo .json estructurado con todo el estado del sistema.
 */
export function exportBackupJSON(state: FlowRubricsAppState, customName?: string): void {
  const dateStr = new Date().toISOString().split('T')[0];
  const timeStr = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
  const filename = customName || `FlowRubrics_Respaldo_${dateStr}_${timeStr}.json`;

  const backupData: BackupPackage = {
    app: 'FlowRubrics',
    institution: 'FlowRubrics Workspace',
    exportDate: new Date().toISOString(),
    version: STORAGE_VERSION,
    payload: {
      ...state,
      lastSavedAt: new Date().toISOString()
    }
  };

  const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Parsea y valida el contenido de un archivo JSON de respaldo para restauración.
 */
export function parseAndValidateBackupJSON(jsonText: string): FlowRubricsAppState {
  let parsed: any;
  try {
    parsed = JSON.parse(jsonText);
  } catch (e) {
    throw new Error('El archivo proporcionado no tiene formato JSON válido.');
  }

  // Soporta tanto el paquete con envoltura BackupPackage como el payload directo
  const data: FlowRubricsAppState = parsed?.payload || parsed;

  if (!data || typeof data !== 'object') {
    throw new Error('El archivo de respaldo está vacío o tiene una estructura incompatible.');
  }

  // Validaciones mínimas de estructura
  if (!Array.isArray(data.students)) {
    throw new Error('El respaldo no contiene un listado válido de estudiantes.');
  }
  if (!Array.isArray(data.practiceRubrics)) {
    throw new Error('El respaldo no contiene rúbricas de práctica válidas.');
  }
  if (!data.grades || typeof data.grades !== 'object') {
    throw new Error('El respaldo no contiene la matriz de calificaciones.');
  }

  return data;
}

/**
 * Calcula un estimado del tamaño ocupado por la aplicación en localStorage.
 */
export function getStorageUsageInfo(): { bytes: number; formatted: string; percentage: number } {
  try {
    const raw = localStorage.getItem(FLOWRUBRICS_STORAGE_KEY) || '';
    const bytes = new Blob([raw]).size;
    // La mayoría de navegadores otorgan 5MB por dominio
    const maxBytes = 5 * 1024 * 1024;
    const percentage = Math.min(100, Math.round((bytes / maxBytes) * 100));

    let formatted = `${bytes} B`;
    if (bytes > 1024 * 1024) {
      formatted = `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    } else if (bytes > 1024) {
      formatted = `${(bytes / 1024).toFixed(1)} KB`;
    }

    return { bytes, formatted, percentage };
  } catch (err) {
    return { bytes: 0, formatted: '0 KB', percentage: 0 };
  }
}
