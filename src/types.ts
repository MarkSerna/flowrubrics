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
  agreementSignedDate?: string; // Fecha de firma del convenio (YYYY-MM-DD)
  agreementEndDate?: string; // Fecha de finalización/vencimiento del convenio (YYYY-MM-DD)
  hasSignedDocument?: boolean; // Indica si posee documento adjunto firmado
  agreementDocumentName?: string; // Nombre del archivo adjunto
  agreementDocumentUrl?: string; // URL o data URL para visualizar/descargar
}

export type PracticeLevel = 'NIVEL_1' | 'NIVEL_2';

export interface Student {
  id: string;
  code: string; // e.g. "PSI-2026-081"
  docType?: string; // 'CC' | 'TI' | 'CE'
  docNumber?: string; // e.g. "1037648291"
  documentType?: string; // CC, TI, CE
  documentNumber?: string; // Identificación
  firstName?: string; // Nombres
  lastName?: string; // Apellidos
  name: string;
  phone?: string; // Teléfono de contacto
  email: string; // Correo electrónico institucional obligatorio
  eps?: string; // Seguridad social: EPS
  arl?: string; // Seguridad social: ARL
  agency: string; // e.g. "Hospital San Vicente - Área Clínica"
  psychologyField: PsychologyField; // e.g. "Clínica", "Organizacional", "Deportiva", etc.
  agencyField?: string; // Legacy alias compatible con psychologyField
  supervisor: string; // e.g. "Olga Lucila Guarín Becerra"
  externalAdvisor?: string; // Asesor en agencia
  assignedTeacherId?: string; // e.g. "tch-1"
  practiceLevel?: PracticeLevel; // Nivel 1 o Nivel 2
  advancesToLevel2?: boolean; // Si cursó Nivel 1 y avanza a Nivel 2 el próximo semestre
  isDeferred?: boolean; // Si el estudiante aplaza la práctica
  deferralReason?: string; // Causa obligatoria cuando isDeferred === true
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
  priority?: 'HIGH' | 'NORMAL';
  targetRoles?: UserRole[];
  agencyId?: string;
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

// ==========================================
// MATRIZ DE EVALUACIÓN DE PROYECTO DE PRÁCTICA
// Y CARACTERIZACIÓN SOCIODEMOGRÁFICA
// ==========================================

export interface SociodemographicData {
  totalIntervenedPersons: number; // Número de personas a intervenir / atendidas
  genderDistribution: {
    men: number; // Hombre
    women: number; // Mujer
    nonBinary: number; // No binario
    transgender: number; // Transgénero
    other: number; // Otro
  };
  ageGroups: {
    earlyChildhood_0_5: number; // Primera infancia (0 - 5 años)
    childhood_6_11: number; // Infancia (6 - 11 años)
    adolescence_12_17: number; // Adolescencia (12 - 17 años)
    youth_18_28: number; // Juventud (18 - 28 años)
    adulthood_29_59: number; // Adultez (29 - 59 años)
    elderly_60_plus: number; // Vejez (60+ años)
  };
  educationLevels: {
    none: number; // Sin escolaridad
    primary: number; // Primaria
    secondary: number; // Secundaria / Bachillerato
    technical: number; // Técnico / Tecnólogo
    university: number; // Universitario
    postgraduate: number; // Posgrado
  };
  socioeconomicStrata: {
    stratum1: number; // Estrato 1
    stratum2: number; // Estrato 2
    stratum3: number; // Estrato 3
    stratum4: number; // Estrato 4
    stratum5: number; // Estrato 5
    stratum6: number; // Estrato 6
  };
  ethnicGroups: {
    afrocolombian: number; // Afrocolombianos
    indigenous: number; // Indígenas
    raizal: number; // Raizales
    palenquero: number; // Palenqueros
    rrom: number; // Rrom o gitanos
    none_mestizo: number; // Mestizos / Sin pertenencia étnica
  };
  populationGroups: {
    pregnant: number; // Gestantes
    lgbtiq: number; // LGBTIQ+
    armedConflictVictims: number; // Víctimas del conflicto armado
    peasant: number; // Campesinos
    singleMotherHeads: number; // Mujeres cabeza de familia
    migrants: number; // Población migrante
  };
  diversityDisability: {
    physical: number; // Física
    auditory: number; // Auditiva
    visual: number; // Visual
    deafBlind: number; // Sordoceguera
    cognitive: number; // Cognitiva o intelectual
    multiple: number; // Múltiple
    none: number; // Sin condición de discapacidad
  };
  otherRelevantInfo: string; // Otros que se consideren relevantes en función del campo de aplicación
}

export type ActivityProgressStatus = 
  | 'PLANEADA' 
  | 'EN_EJECUCION' 
  | 'COMPLETADA' 
  | 'EN_RIESGO' 
  | 'CANCELADA';

export interface ProjectActivityRow {
  id: string;
  // 1. DISEÑO / PLANEACIÓN (Rojo)
  objectiveNumber: number; // N° de objetivo (ej. 1, 2, 3)
  specificObjective: string; // Objetivo específico
  activityNumber: string; // N° de actividad (ej. "1.1", "1.2", "2.1")
  activityName: string; // ACTIVIDAD
  proposedActivitiesCount: number; // # ACTIVIDADES PROPUESTAS

  // 2. EJECUCIÓN (Amarillo)
  executedActivitiesCount: number; // # ACTIVIDADES DESARROLLADAS
  executionPercent: number; // % DE EJECUCIÓN (Calculado: desarrolladas / propuestas * 100)
  objectiveTotalProposed: number; // # TOTAL ACTIVIDADES PROPUESTAS (por objetivo)
  objectiveTotalExecuted: number; // # TOTAL ACTIVIDADES DESARROLLADAS (por objetivo)
  objectiveExecutionPercent: number; // % DE EJECUCIÓN DEL OBJETIVO (Calculado: total desarrolladas obj / total propuestas obj * 100)

  // 3. MEDICIÓN / EVALUACIÓN (Verde)
  qualitativeAnalysis: string; // ANÁLISIS CUALITATIVO / COMENTARIOS
  evidences: string; // EVIDENCIAS (links a actas, drive, fotos, planillas)
  progressStatus: ActivityProgressStatus; // AVANCE
}

export type ProjectMonitoringStatus = 
  | 'PENDIENTE_REVISION'
  | 'EN_OBSERVACION'
  | 'APROBADO_CON_OBSERVACIONES'
  | 'APROBADO_SATISFACTORIAMENTE';

export interface TeacherProjectMonitoring {
  monitoringDate?: string;
  teacherId?: string;
  teacherName?: string;
  status: ProjectMonitoringStatus;
  generalObservations: string;
  pedagogicalRecommendations: string;
  evaluatedAt?: string;
}

export interface PracticeProjectEvaluation {
  id: string;
  studentId: string;
  semester: string; // ej: "2026-2"
  projectTitle: string;
  generalObjective: string;
  sociodemographic: SociodemographicData;
  activities: ProjectActivityRow[];
  studentSubmissionStatus: 'BORRADOR' | 'ENVIADO_A_REVISION' | 'APROBADO';
  lastUpdatedByStudent: string;
  teacherMonitoring: TeacherProjectMonitoring;
  coordinatorNotes?: string;
}

export interface UiConfigSettings {
  // Módulos opcionales del Sidebar
  showProjectMatrix: boolean;
  showFinalRubric: boolean;
  showEmailReports: boolean;
  showGroupStats: boolean;
  showLearningOutcomes?: boolean;
  showTransportVisits?: boolean;
  showLettersCertificates?: boolean;
  showSecuritySoc2: boolean;
  showStudentSimulationForTeachers: boolean;
  showRubricConsultForTeachers: boolean;
  // Elementos del Navbar
  showNavbarDriveControls: boolean;
  showNavbarSoc2Badge: boolean;
  showNavbarSemesterReportBtn: boolean;
  // Preferencias generales
  showSidebarBadges: boolean;
}

export const DEFAULT_UI_CONFIG: UiConfigSettings = {
  showProjectMatrix: true,
  showFinalRubric: true,
  showEmailReports: true,
  showGroupStats: false,
  showLearningOutcomes: true,
  showTransportVisits: true,
  showLettersCertificates: true,
  showSecuritySoc2: false,
  showStudentSimulationForTeachers: false,
  showRubricConsultForTeachers: false,
  showNavbarDriveControls: false,
  showNavbarSoc2Badge: false,
  showNavbarSemesterReportBtn: false,
  showSidebarBadges: true
};

export interface AgencyTransportTariff {
  id: string;
  agencyId: string;
  agencyName: string;
  originPoint: string; // ej. "Universidad Católica Luis Amigó"
  destinationZone: string; // ej. "Zona Centro (Prueba)"
  unitTripValue: number; // Valor por trayecto (COP)
  tripsPerVisit: number; // Trayectos por visita (ej. 2 = ida y vuelta)
  observation?: string; // ej. "Distancia", "Riesgo", "Tarifa de prueba"
  updatedAt?: string;
}

export type TransportCalculationMode = 'POR_AGENCIA' | 'POR_ESTUDIANTE';

