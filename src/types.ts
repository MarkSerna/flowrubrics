export type ScaleLevelId = 
  | 'UNGRADED'
  | 'EXCELLENT'
  | 'OUTSTANDING'
  | 'GOOD'
  | 'ACCEPTABLE'
  | 'INSUFFICIENT'
  | 'DEFICIENT'
  | 'VERY_DEFICIENT'
  | 'FAIL';

export interface ScaleLevel {
  id: ScaleLevelId;
  label: string; // e.g. "EXCELENTE 5.0 - 4.6"
  shortLabel: string; // e.g. "Excelente"
  scoreRange: string; // "5.0 - 4.6"
  nominalScore: number; // e.g. 5.0, 4.5, 3.7, 3.2, 2.7, 2.2, 1.5, 0.0
  points: number; // e.g. 10, 8, 7, 6, 5, 4, 2, 0
  color: string; // tailwind color token
  bgColor: string;
  badgeColor?: string;
}

export interface RubricCriterion {
  id: string;
  component: string; // e.g. "Diagnóstico e Identificación de la problemática"
  name: string; // e.g. "Descripción de población de referencia/objetivo – Análisis sociodemográfico"
  shortName: string; // e.g. "Población y Sociodemografía"
  weightPercent: number; // e.g. 5, 15, 25...
  descriptors: Record<ScaleLevelId, string>;
}

export interface PracticeRubric {
  id: string;
  code: string; // e.g. "RUB-PROY-01"
  name: string; // e.g. "Rúbrica: Proyecto de Práctica I"
  productName: string; // e.g. "Proyecto de Práctica I"
  title?: string;
  description: string;
  semester: string;
  criteria: RubricCriterion[];
  scaleLevels: ScaleLevel[];
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export interface FinalRubricProductWeight {
  rubricId: string;
  productName: string;
  weightPercent: number; // e.g. 20 (meaning 20% of final grade)
  isMandatory?: boolean;
}

export interface FinalSemesterRubricConfig {
  id: string;
  code: string; // e.g. "RUB-FINAL-SEM-2026-2"
  title: string; // e.g. "Rúbrica Final y Consolidado del Semestre"
  semester: string; // e.g. "2026-2"
  description: string;
  productWeights: FinalRubricProductWeight[];
  transversalWeightTotal: number; // e.g. 20 (meaning 20% is transversal)
  transversalCriteria: RubricCriterion[];
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export interface StudentFinalSemesterEvaluation {
  studentId: string;
  semester: string;
  finalRubricId: string;
  productScores: Record<string, number>; // rubricId -> score (0.0 - 5.0)
  transversalEvaluations: Record<string, ScaleLevelId>; // criterionId -> ScaleLevelId
  productsWeightedScore: number;
  transversalWeightedScore: number;
  finalScore: number; // 0.0 - 5.0
  isApproved: boolean;
  performanceLevel: ScaleLevel;
  finalComments: string;
  evaluatedAt?: string;
  evaluatedBy?: string;
  emailSent?: boolean;
  emailSentAt?: string;
}

export interface AcademicSemester {
  id: string;
  code: string; // e.g. "2026-2", "2027-1"
  name: string; // e.g. "Semestre Académico 2026-II"
  period: string; // e.g. "Agosto - Diciembre 2026"
  year?: number;
  startDate?: string;
  endDate?: string;
  description?: string;
  status: 'ACTIVO' | 'PLANIFICADO' | 'FINALIZADO';
  rubricIds: string[]; // Rubrics applied or available in this semester
  isCurrent: boolean;
  createdAt: string;
  studentsCount?: number;
}

export type PsychologyField = 
  | 'Organizacional'
  | 'Jurídica'
  | 'Deportiva'
  | 'Social-Comunitaria'
  | 'Clínica'
  | 'Educativa'
  | 'De la Salud';

export interface PracticeAgency {
  id: string;
  name: string; // e.g. "Hospital San Vicente Fundación"
  psychologyField: PsychologyField; // e.g. "Clínica"
  agencyField?: string;
  address?: string; // e.g. "Calle 64 # 51D - 154, Medellín"
  city?: string; // e.g. "Medellín"
  externalSupervisor?: string; // Asesor organizacional en la agencia
  contactEmail?: string;
  phone?: string;
  semester?: string;
}

export interface Student {
  id: string;
  code: string; // e.g. "PSI-2026-081"
  docType?: string; // 'CC' | 'TI' | 'CE'
  docNumber?: string; // e.g. "1037648291"
  documentType?: string; // CC, TI, CE
  documentNumber?: string; // Identificación
  name: string;
  email: string;
  agency: string; // e.g. "Hospital San Vicente - Área Clínica"
  psychologyField: PsychologyField; // e.g. "Clínica", "Organizacional", "Deportiva", etc.
  agencyField?: string; // Legacy alias compatible con psychologyField
  supervisor: string; // e.g. "Dra. Olga Lucila Guarín Becerra"
  externalAdvisor?: string; // Asesor en agencia
  assignedTeacherId?: string; // e.g. "tch-1"
  semester: string; // e.g. "2026-2"
  avatarUrl?: string;
}

export interface StudentGrade {
  studentId: string;
  rubricId?: string;
  evaluations: Record<string, ScaleLevelId>; // criterionId -> ScaleLevelId
  transversalEvaluations?: Record<string, ScaleLevelId>; // criterionId -> ScaleLevelId
  teacherComments: string;
  evaluatedAt?: string;
  evaluatedBy?: string;
  emailSent?: boolean;
  emailSentAt?: string;
}

export interface StudentEmailMessage {
  id: string;
  studentId: string;
  studentEmail?: string;
  studentName?: string;
  rubricId?: string;
  rubricName: string;
  subject: string;
  senderName: string;
  senderEmail: string;
  date: string;
  sentAt?: string;
  score: number;
  performanceLevel: string;
  isApproved: boolean;
  criteriaSummary: {
    criterionName: string;
    weightPercent: number;
    levelLabel: string;
    score?: number;
    descriptor: string;
  }[];
  comments: string;
  hasAttachment?: boolean;
  attachmentName?: string;
  read?: boolean;
}

export type UserRole = 'COORDINADOR' | 'DOCENTE_EVALUADOR' | 'TUTOR_PRACTICA' | 'AUDITOR' | 'ESTUDIANTE';

export interface TeacherUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  status: 'ACTIVO' | 'EN_REVISION' | 'REVOCADO';
  mfaEnabled: boolean;
  lastLogin: string;
  avatarUrl?: string;
  assignedStudentId?: string; // for student persona
  assignedStudentIds?: string[]; // student IDs assigned to this teacher
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userEmail: string;
  userName: string;
  action: string;
  category: 'CALIFICACION' | 'RUBRICA' | 'SEGURIDAD' | 'CORREO' | 'EXPORTACION' | 'ACCESO' | 'CONFIGURACION';
  details: string;
  ipAddress: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
}

export interface GoogleWorkspaceAccount {
  name: string;
  email: string;
  avatarUrl?: string;
  domain?: string;
  hd?: string;
}

export interface GoogleWorkspaceConfig {
  clientId: string;
  apiKey?: string;
  scopes: string[];
  isConnected: boolean;
  accessToken?: string;
  tokenExpiresAt?: number;
  account?: GoogleWorkspaceAccount;
}

export interface DriveSyncStatus {
  lastSynced: string;
  folderName: string;
  fileId: string;
  status: 'SYNCED' | 'SYNCING' | 'ERROR' | 'OFFLINE';
  autoSync: boolean;
  folderId?: string;
  webViewLink?: string;
  connectedAccount?: GoogleWorkspaceAccount;
  hasDrivePermission?: boolean;
  hasGmailPermission?: boolean;
}

export interface PushNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  type: 'REMINDER' | 'DEADLINE' | 'SECURITY' | 'EVALUATION';
  read: boolean;
  actionUrl?: string;
}

export interface SecuritySettings {
  mfaEnforcedForAll: boolean;
  sessionTimeoutMinutes: number;
  e2eeEnabled: boolean;
  e2eeKeyVersion: string;
  soc2ComplianceStatus: 'CERTIFIED' | 'COMPLIANT' | 'AUDIT_PENDING';
  lastSecurityAudit: string;
  ipWhitelistEnabled: boolean;
}
