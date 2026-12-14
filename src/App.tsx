import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import { Navbar } from './components/Navbar';
import { WorkspaceTab } from './components/WorkspaceTabs';
import { Sidebar, DesktopSidebarRail } from './components/Sidebar';
import { LoginView } from './components/LoginView';
import { GradingSheetView } from './components/GradingSheetView';
import { 
  getStoredUserSession, 
  saveUserSession, 
  clearUserSession,
  isStoredCoordinatorMaster,
  saveCoordinatorMasterSession
} from './services/authService';
import { StudentEvaluationModal } from './components/StudentEvaluationModal';
const RubricEditorView = lazy(() => import('./components/RubricEditorView').then((m) => ({ default: m.RubricEditorView })));
const GroupStatisticsView = lazy(() => import('./components/GroupStatisticsView').then((m) => ({ default: m.GroupStatisticsView })));
const LearningOutcomesView = lazy(() => import('./components/LearningOutcomesView').then((m) => ({ default: m.LearningOutcomesView })));
const TransportVisitsView = lazy(() => import('./components/TransportVisitsView').then((m) => ({ default: m.TransportVisitsView })));
const LettersCertificatesView = lazy(() => import('./components/LettersCertificatesView').then((m) => ({ default: m.LettersCertificatesView })));
const EmailReportsView = lazy(() => import('./components/EmailReportsView').then((m) => ({ default: m.EmailReportsView })));
const TeachersAdminView = lazy(() => import('./components/TeachersAdminView').then((m) => ({ default: m.TeachersAdminView })));
const SecuritySOC2View = lazy(() => import('./components/SecuritySOC2View').then((m) => ({ default: m.SecuritySOC2View })));
const StudentPortalView = lazy(() => import('./components/StudentPortalView').then((m) => ({ default: m.StudentPortalView })));
const CoordinatorDashboardView = lazy(() => import('./components/CoordinatorDashboardView').then((m) => ({ default: m.CoordinatorDashboardView })));
const SettingsView = lazy(() => import('./components/SettingsView').then((m) => ({ default: m.SettingsView })));
import { SemesterReportModal } from './components/SemesterReportModal';
import { DriveSyncModal } from './components/DriveSyncModal';
import { MfaModal } from './components/MfaModal';
import { PushNotificationDrawer } from './components/PushNotificationDrawer';
import { Toaster, toast } from './components/ui/sonner';
import { ShieldAlert, CheckCircle2, Clock } from 'lucide-react';
import { CoordinatorAccessBanner } from './components/CoordinatorAccessBanner';
import { SemesterManagerModal } from './components/SemesterManagerModal';
const FinalSemesterRubricView = lazy(() => import('./components/FinalSemesterRubricView').then((m) => ({ default: m.FinalSemesterRubricView })));
const PracticeProjectMatrixView = lazy(() => import('./components/PracticeProjectMatrixView').then((m) => ({ default: m.PracticeProjectMatrixView })));
import { BackupRestoreModal } from './components/BackupRestoreModal';
import { 
  loadStoredAppState, 
  saveStoredAppState, 
  clearStoredAppState, 
  FlowRubricsAppState 
} from './utils/storage';
import { buildDefaultTransportTariffs } from './utils/transportVisits';
import { getPathForTab, getTabFromPathname, getTitleForTab } from './utils/routes';
import { 
  fetchDatabaseFromDrive, 
  syncDatabaseToDrive, 
  mergeAppState,
  DRIVE_DB_FOLDER_NAME,
  DRIVE_DB_FILE_NAME
} from './services/googleWorkspace';

import { 
  RubricCriterion, 
  ScaleLevelId, 
  Student, 
  StudentGrade, 
  TeacherUser, 
  UserRole,
  AuditLogEntry, 
  DriveSyncStatus, 
  PushNotification, 
  SecuritySettings,
  PracticeRubric,
  StudentEmailMessage,
  AcademicSemester,
  PracticeAgency,
  PsychologyField,
  FinalSemesterRubricConfig,
  PracticeProjectEvaluation,
  UiConfigSettings,
  DEFAULT_UI_CONFIG
} from './types';

import { 
  INITIAL_CRITERIA, 
  INITIAL_STUDENTS, 
  INITIAL_GRADES, 
  INITIAL_TEACHERS, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_SECURITY_SETTINGS, 
  INITIAL_NOTIFICATIONS,
  INITIAL_PRACTICE_RUBRICS,
  INITIAL_STUDENT_EMAILS,
  INITIAL_AGENCIES,
  INITIAL_FINAL_RUBRIC_CONFIG,
  INITIAL_PRACTICE_PROJECTS
} from './data/rubricData';

import { calculateStudentResult, getScaleLevelById } from './utils/gradeCalculations';
import { validateInstitutionalEmail } from './utils/studentValidation';

const INITIAL_SEMESTERS: AcademicSemester[] = [
  {
    id: 'sem-2026-2',
    code: '2026-2',
    name: '2026 - Segundo Semestre (Vigente)',
    year: 2026,
    period: 'Agosto - Diciembre 2026',
    status: 'ACTIVO',
    isCurrent: true,
    createdAt: '2026-07-01',
    startDate: '2026-07-15',
    endDate: '2026-11-30',
    rubricIds: ['rubric-1', 'rubric-2', 'rubric-3'],
    description: 'Cohorte regular de prácticas formativas y proyectos de la Facultad de Psicología.'
  },
  {
    id: 'sem-2027-1',
    code: '2027-1',
    name: '2027 - Primer Semestre (Próximo)',
    year: 2027,
    period: 'Enero - Junio 2027',
    status: 'PLANIFICADO',
    isCurrent: false,
    createdAt: '2026-09-01',
    startDate: '2027-01-20',
    endDate: '2027-06-15',
    rubricIds: ['rubric-1', 'rubric-2'],
    description: 'Próxima cohorte académica con rúbricas institucionales homologadas.'
  }
];

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return Boolean(getStoredUserSession());
  });
  const [activeTab, setActiveTabState] = useState<WorkspaceTab>(() => {
    const fromUrl = getTabFromPathname(window.location.pathname);
    if (fromUrl) return fromUrl;
    const session = getStoredUserSession();
    if (session?.role === 'ESTUDIANTE') return 'student_portal';
    if (session?.role === 'COORDINADOR') return 'coordinator_hub';
    return 'grading';
  });

  const setActiveTab = (nextTab: WorkspaceTab) => {
    setActiveTabState(nextTab);
    const nextPath = getPathForTab(nextTab);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ tab: nextTab }, '', nextPath);
    }
    document.title = getTitleForTab(nextTab);
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    const expectedPath = getPathForTab(activeTab);
    if (window.location.pathname === '/' || window.location.pathname === '') {
      window.history.replaceState({ tab: activeTab }, '', expectedPath);
    }
    document.title = getTitleForTab(activeTab);
  }, [isAuthenticated, activeTab]);

  useEffect(() => {
    const handlePopState = () => {
      const fromUrl = getTabFromPathname(window.location.pathname);
      if (fromUrl) {
        setActiveTabState(fromUrl);
        document.title = getTitleForTab(fromUrl);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isDesktopSidebarExpanded, setIsDesktopSidebarExpanded] = useState<boolean>(true);

  // Load persisted state if exists
  const [savedData] = useState(() => loadStoredAppState());

  const [uiSettings, setUiSettings] = useState<UiConfigSettings>(() => ({
    ...DEFAULT_UI_CONFIG,
    ...(savedData?.uiSettings || {})
  }));

  // Teachers and Current Teacher
  const [teachers, setTeachers] = useState<TeacherUser[]>(() => {
    const raw = savedData?.teachers || INITIAL_TEACHERS;
    return raw.map((t) => {
      if (
        t.role === 'COORDINADOR' ||
        t.id === 'tch-2' ||
        (t.name && t.name.toLowerCase().includes('marco')) ||
        (t.email && t.email.toLowerCase().includes('marcoesernal'))
      ) {
        return {
          id: 'tch-2',
          name: t.name && !t.name.toLowerCase().includes('marco') ? t.name : 'Pamela Santa (Coordinadora)',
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
      return t;
    });
  });
  const [currentTeacher, setCurrentTeacher] = useState<TeacherUser>(() => {
    const session = getStoredUserSession();
    if (session) return session;
    return savedData?.currentTeacher || INITIAL_TEACHERS[1] || INITIAL_TEACHERS[0];
  });
  
  // Coordinator Master Access Session (allows coordinator to access and supervise all profiles)
  const [isCoordinatorSession, setIsCoordinatorSession] = useState<boolean>(() => {
    return isStoredCoordinatorMaster();
  });

  // Academic Semester State
  const [semesters, setSemesters] = useState<AcademicSemester[]>(savedData?.semesters || INITIAL_SEMESTERS);
  const [activeSemester, setActiveSemester] = useState<string>(savedData?.activeSemester || '2026-2');
  const [isSemesterManagerOpen, setIsSemesterManagerOpen] = useState<boolean>(false);

  // Core state
  const [practiceRubrics, setPracticeRubrics] = useState<PracticeRubric[]>(savedData?.practiceRubrics || INITIAL_PRACTICE_RUBRICS);
  const [activeRubricId, setActiveRubricId] = useState<string>(
    savedData?.activeRubricId || INITIAL_PRACTICE_RUBRICS[0]?.id || 'rubric-1'
  );
  const [criteria, setCriteria] = useState<RubricCriterion[]>(() => {
    if (savedData?.criteria) return savedData.criteria;
    const initialRubric = (savedData?.practiceRubrics || INITIAL_PRACTICE_RUBRICS).find(
      (r) => r.id === (savedData?.activeRubricId || 'rubric-1')
    );
    return initialRubric?.criteria || INITIAL_CRITERIA;
  });
  const [students, setStudents] = useState<Student[]>(savedData?.students || INITIAL_STUDENTS);
  const [agencies, setAgencies] = useState<PracticeAgency[]>(savedData?.agencies || INITIAL_AGENCIES);
  const [grades, setGrades] = useState<Record<string, StudentGrade>>(savedData?.grades || INITIAL_GRADES);
  const [finalRubricConfig, setFinalRubricConfig] = useState<FinalSemesterRubricConfig>(
    savedData?.finalRubricConfig || INITIAL_FINAL_RUBRIC_CONFIG
  );
  const [practiceProjects, setPracticeProjects] = useState<Record<string, PracticeProjectEvaluation>>(() => {
    return savedData?.practiceProjects || INITIAL_PRACTICE_PROJECTS;
  });
  const [transportTariffs, setTransportTariffs] = useState(
    () => savedData?.transportTariffs || buildDefaultTransportTariffs(savedData?.agencies || INITIAL_AGENCIES)
  );
  const [studentEmails, setStudentEmails] = useState<StudentEmailMessage[]>(
    savedData?.studentEmails || INITIAL_STUDENT_EMAILS
  );

  const handleUpdatePracticeProject = (studentId: string, updated: PracticeProjectEvaluation) => {
    setPracticeProjects((prev) => ({
      ...prev,
      [studentId]: updated
    }));
  };
  
  // Security & Compliance state
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(savedData?.auditLogs || INITIAL_AUDIT_LOGS);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>(
    savedData?.securitySettings || INITIAL_SECURITY_SETTINGS
  );
  
  // Drive Sync state
  const [driveStatus, setDriveStatus] = useState<DriveSyncStatus>(
    savedData?.driveStatus || {
      lastSynced: 'Hace 3 minutos',
      folderName: 'Evaluaciones Prácticas Psicología 2026-2',
      fileId: 'gdrive-doc-89f41b2c7',
      status: 'SYNCED',
      autoSync: true
    }
  );

  // Notifications state
  const [notifications, setNotifications] = useState<PushNotification[]>(
    savedData?.notifications || INITIAL_NOTIFICATIONS
  );
  const [liveToast, setLiveToast] = useState<PushNotification | null>(null);

  // Verificar vencimiento de convenios de agencias (<= 45 días) — exclusivo para Coordinación
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiryAlerts: PushNotification[] = [];
    agencies.forEach((ag) => {
      if (!ag.agreementEndDate) return;
      const end = new Date(`${ag.agreementEndDate}T00:00:00`);
      const diffDays = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays <= 45) {
        const statusText =
          diffDays < 0
            ? `venció hace ${Math.abs(diffDays)} día(s) (${ag.agreementEndDate})`
            : diffDays === 0
            ? `vence hoy (${ag.agreementEndDate})`
            : `vence en ${diffDays} día(s) (${ag.agreementEndDate})`;
        expiryAlerts.push({
          id: `agreement-expiry-${ag.id}`,
          title: `Renovación de convenio: ${ag.name}`,
          body: `El convenio con ${ag.name} ${statusText}. Requiere gestión urgente de renovación por parte de Coordinación de Prácticas.`,
          timestamp: 'Alerta Convenio',
          type: 'DEADLINE',
          read: false,
          priority: 'HIGH',
          targetRoles: ['COORDINADOR'],
          agencyId: ag.id
        });
      }
    });

    setNotifications((prev) => {
      const nonExpiry = prev.filter((n) => !n.id.startsWith('agreement-expiry-'));
      const mergedExpiry = expiryAlerts.map((alert) => {
        const existing = prev.find((p) => p.id === alert.id);
        return existing ? { ...alert, read: existing.read } : alert;
      });
      const next = [...mergedExpiry, ...nonExpiry];
      const sameLength = next.length === prev.length;
      const sameIdsAndBodies =
        sameLength &&
        next.every((item, i) => item.id === prev[i]?.id && item.body === prev[i]?.body && item.read === prev[i]?.read);
      return sameIdsAndBodies ? prev : next;
    });
  }, [agencies]);

  // Filtrado estricto de notificaciones por rol (RBAC)
  const visibleNotifications = useMemo(() => {
    return notifications.filter(
      (n) => !n.targetRoles || n.targetRoles.includes(currentTeacher.role)
    );
  }, [notifications, currentTeacher.role]);

  // Modals state
  const [selectedStudentForModal, setSelectedStudentForModal] = useState<Student | null>(null);
  const [studentModalReadOnly, setStudentModalReadOnly] = useState(false);
  const [isSemesterModalOpen, setIsSemesterModalOpen] = useState(false);
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);
  const [isMfaModalOpen, setIsMfaModalOpen] = useState(false);
  const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

  // Auto-persist state to localStorage whenever it changes
  useEffect(() => {
    saveStoredAppState({
      semesters,
      activeSemester,
      practiceRubrics,
      activeRubricId,
      criteria,
      students,
      agencies,
      grades,
      finalRubricConfig,
      practiceProjects,
      teachers,
      currentTeacher,
      studentEmails,
      auditLogs,
      securitySettings,
      notifications,
      driveStatus,
      uiSettings,
      transportTariffs
    });
  }, [
    semesters,
    activeSemester,
    practiceRubrics,
    activeRubricId,
    criteria,
    students,
    agencies,
    grades,
    finalRubricConfig,
    practiceProjects,
    teachers,
    currentTeacher,
    studentEmails,
    auditLogs,
    securitySettings,
    notifications,
    driveStatus,
    uiSettings,
    transportTariffs
  ]);

  // Google Drive Database Synchronization on Mount
  useEffect(() => {
    let isMounted = true;
    const initDriveDb = async () => {
      try {
        const remoteDb = await fetchDatabaseFromDrive();
        if (!isMounted || !remoteDb) return;
        if (remoteDb.students && remoteDb.students.length > 0) {
          const currentState: FlowRubricsAppState = {
            semesters,
            activeSemester,
            practiceRubrics,
            activeRubricId,
            criteria,
            students,
            agencies,
            grades,
            finalRubricConfig,
            teachers,
            currentTeacher,
            studentEmails,
            auditLogs,
            securitySettings,
            notifications,
            driveStatus
          };
          const fused = mergeAppState(currentState, remoteDb);
          if (fused.students) setStudents(fused.students);
          if (fused.grades) setGrades(fused.grades);
          if (fused.semesters) setSemesters(fused.semesters);
          if (fused.practiceRubrics) setPracticeRubrics(fused.practiceRubrics);
          if (fused.agencies) setAgencies(fused.agencies);
          if (fused.studentEmails) setStudentEmails(fused.studentEmails);
          if (fused.auditLogs) setAuditLogs(fused.auditLogs);
          setDriveStatus((prev) => ({
            ...prev,
            status: 'SYNCED',
            folderName: DRIVE_DB_FOLDER_NAME,
            lastSynced: 'Base de datos sincronizada desde Google Drive'
          }));
        }
      } catch (err) {
        console.warn('[GoogleWorkspace] Could not auto-sync Drive DB on start:', err);
      }
    };

    initDriveDb();
    return () => {
      isMounted = false;
    };
  }, []);

  // Auto-sync debounced to Google Drive when evaluations change
  useEffect(() => {
    if (!driveStatus.autoSync) return;
    const timer = setTimeout(async () => {
      try {
        const currentState: FlowRubricsAppState = {
          semesters,
          activeSemester,
          practiceRubrics,
          activeRubricId,
          criteria,
          students,
          agencies,
          grades,
          finalRubricConfig,
          teachers,
          currentTeacher,
          studentEmails,
          auditLogs,
          securitySettings,
          notifications,
          driveStatus
        };
        const res = await syncDatabaseToDrive(currentState);
        setDriveStatus((prev) => ({
          ...prev,
          status: 'SYNCED',
          folderName: DRIVE_DB_FOLDER_NAME,
          fileId: res.fileId,
          webViewLink: res.webViewLink,
          lastSynced: 'Drive Sincronizado'
        }));
      } catch (err) {
        console.warn('[DriveDB] Auto-sync to Drive skipped:', err);
      }
    }, 6000); // 6s debounce
    return () => clearTimeout(timer);
  }, [grades]);

  // Trigger shadcn Sonner toast whenever liveToast changes
  useEffect(() => {
    if (liveToast) {
      if (liveToast.type === 'SECURITY') {
        toast.error(liveToast.title, {
          description: liveToast.body,
          icon: <ShieldAlert className="w-5 h-5 text-rose-600" />
        });
      } else if (liveToast.type === 'REMINDER') {
        toast.warning(liveToast.title, {
          description: liveToast.body,
          icon: <Clock className="w-5 h-5 text-amber-600" />
        });
      } else {
        toast.success(liveToast.title, {
          description: liveToast.body,
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />
        });
      }
      setLiveToast(null);
    }
  }, [liveToast]);

  // Audit Log helper
  const addAuditLog = (
    action: string,
    category: AuditLogEntry['category'],
    details: string,
    severity: AuditLogEntry['severity'] = 'INFO'
  ) => {
    const newEntry: AuditLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      userEmail: currentTeacher.email,
      userName: currentTeacher.name,
      action,
      category,
      details,
      ipAddress: '190.85.122.45 (Bogotá, CO)',
      severity
    };
    setAuditLogs((prev) => [newEntry, ...prev]);
  };

  // Grade update handler
  const handleUpdateGrade = (studentId: string, criterionId: string, levelId: ScaleLevelId) => {
    setGrades((prev) => {
      const studentGrade = prev[studentId] || {
        studentId,
        evaluations: {},
        teacherComments: ''
      };
      return {
        ...prev,
        [studentId]: {
          ...studentGrade,
          evaluations: {
            ...studentGrade.evaluations,
            [criterionId]: levelId
          },
          evaluatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
          evaluatedBy: currentTeacher.name
        }
      };
    });

    // Auto-update Drive timestamp if autoSync is on
    if (driveStatus.autoSync) {
      setDriveStatus((prev) => ({
        ...prev,
        lastSynced: 'Sincronizado hace unos segundos'
      }));
    }
  };

  // Comments update handler
  const handleUpdateComments = (studentId: string, comments: string) => {
    setGrades((prev) => {
      const studentGrade = prev[studentId] || {
        studentId,
        evaluations: {},
        teacherComments: ''
      };
      return {
        ...prev,
        [studentId]: {
          ...studentGrade,
          teacherComments: comments
        }
      };
    });
  };

  // Rubric management handlers
  const handleSaveRubrics = (updatedRubrics: PracticeRubric[]) => {
    setPracticeRubrics(updatedRubrics);
    const current = updatedRubrics.find((r) => r.id === activeRubricId) || updatedRubrics[0];
    if (current) {
      setCriteria(current.criteria);
    }
    addAuditLog(
      'ACTUALIZACION_RUBRICAS_COORDINADOR',
      'CALIFICACION',
      'El Coordinador actualizó la matriz de rúbricas de productos de prácticas.'
    );
  };

  const handleSelectRubricId = (rubricId: string) => {
    setActiveRubricId(rubricId);
    const selectedRubric = practiceRubrics.find((r) => r.id === rubricId);
    if (selectedRubric) {
      setCriteria(selectedRubric.criteria);
    }
  };

  // Student and Agency assignment handlers
  const handleUpdateStudentAssignment = (studentId: string, teacherId: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, assignedTeacherId: teacherId } : s))
    );
    setTeachers((prev) =>
      prev.map((t) => {
        const currentAssigned = t.assignedStudentIds || [];
        if (t.id === teacherId) {
          return { ...t, assignedStudentIds: Array.from(new Set([...currentAssigned, studentId])) };
        } else {
          return { ...t, assignedStudentIds: currentAssigned.filter((id) => id !== studentId) };
        }
      })
    );
  };

  const handleUpdateStudentAgency = (studentId: string, agency: string, agencyField?: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, agency, agencyField: agencyField || s.agencyField } : s))
    );
  };

  // Full Email sending handler (Teacher institutional email -> Student institutional email)
  const handleSendStudentEmail = (studentId: string, customStudentEmail?: string) => {
    let student = students.find((s) => s.id === studentId);
    if (!student) return;

    const finalStudentEmail = (customStudentEmail || student.email).trim();

    // If email was modified, synchronize in state
    if (customStudentEmail && customStudentEmail.trim() !== student.email) {
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, email: finalStudentEmail } : s))
      );
      student = { ...student, email: finalStudentEmail };
    }

    const studentGrade = grades[studentId] || {
      studentId,
      evaluations: {},
      teacherComments: ''
    };

    const result = calculateStudentResult(student, studentGrade, criteria);
    const currentRubric = practiceRubrics.find((r) => r.id === activeRubricId) || practiceRubrics[0];

    // Build criteria summary with qualitative descriptors
    const criteriaSummary = criteria.map((crit) => {
      const lvlId = (studentGrade.evaluations[crit.id] || 'UNGRADED') as any;
      const lvlObj = getScaleLevelById(lvlId);
      return {
        criterionName: crit.name,
        weightPercent: crit.weightPercent,
        levelLabel: lvlObj.label,
        descriptor: crit.descriptors[lvlId] || crit.descriptors.UNGRADED
      };
    });

    const newEmailMessage: StudentEmailMessage = {
      id: `email-${Date.now()}-${student.id}`,
      studentId: student.id,
      studentEmail: finalStudentEmail,
      studentName: student.name,
      senderName: currentTeacher.name,
      senderEmail: currentTeacher.email,
      date: new Date().toISOString().replace('T', ' ').slice(0, 16),
      subject: `Notificación Oficial de Calificación: ${currentRubric?.title || 'Proyecto de Práctica'}`,
      score: result.finalScore,
      isApproved: result.finalScore >= 3.0,
      performanceLevel: result.performanceLevel.label,
      rubricName: currentRubric?.title || 'Proyecto de Práctica I (Cohorte 2026-2)',
      criteriaSummary,
      attachmentName: `Boletin_Evaluacion_${student.code}.pdf`,
      comments: studentGrade.teacherComments || 'Felicitaciones por el compromiso disciplinar y ético demostrado en su centro de práctica.'
    };

    setStudentEmails((prev) => [
      newEmailMessage,
      ...prev.filter((m) => !(m.studentId === student.id && m.rubricName === currentRubric?.title))
    ]);

    // Mark email sent in grades
    setGrades((prev) => ({
      ...prev,
      [studentId]: {
        ...studentGrade,
        emailSent: true,
        emailSentAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
      }
    }));

    addAuditLog(
      'CORREO_NOTIFICACION_ENVIADO',
      'CORREO',
      `El docente ${currentTeacher.name} remitió la rúbrica oficial con nota (${result.finalScore.toFixed(1)}/5.0) y PDF desde su correo institucional (${currentTeacher.email}) al correo institucional del estudiante ${student.name} (${finalStudentEmail}).`
    );
  };

  // Handler to update student institutional email
  const handleUpdateStudentEmail = (studentId: string, newEmail: string) => {
    const trimmed = newEmail.trim();
    const emailCheck = validateInstitutionalEmail(trimmed);
    if (!emailCheck.valid) {
      toast.error('Correo no permitido', {
        description: emailCheck.message
      });
      return;
    }
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, email: trimmed } : s))
    );
    setStudentEmails((prev) =>
      prev.map((m) => (m.studentId === studentId ? { ...m, studentEmail: trimmed } : m))
    );
    addAuditLog(
      'ACTUALIZACION_CORREO_ESTUDIANTE',
      'CALIFICACION',
      `Docente ${currentTeacher.name} actualizó el correo institucional de estudiante con ID ${studentId} a ${trimmed}.`
    );
  };

  const handleAddStudent = (newStudentData: Omit<Student, 'id'>): boolean => {
    const emailCheck = validateInstitutionalEmail(newStudentData.email);
    if (!emailCheck.valid) {
      toast.error('Correo institucional requerido', { description: emailCheck.message });
      return false;
    }
    if (newStudentData.isDeferred && !(newStudentData.deferralReason || '').trim()) {
      toast.error('Causa de aplazamiento requerida', {
        description: 'Debe especificar el motivo del aplazamiento.'
      });
      return false;
    }
    const created: Student = {
      ...newStudentData,
      id: `std-${Date.now()}`
    };
    setStudents((prev) => [...prev, created]);
    if (created.assignedTeacherId) {
      setTeachers((prev) =>
        prev.map((t) =>
          t.id === created.assignedTeacherId
            ? { ...t, assignedStudentIds: Array.from(new Set([...(t.assignedStudentIds || []), created.id])) }
            : t
        )
      );
    }
    addAuditLog(
      'REGISTRO_ESTUDIANTE',
      'ACCESO',
      `Coordinación registró al practicante ${created.name} (${created.email}) en ${created.practiceLevel || 'NIVEL_1'}.`
    );
    toast.success('Estudiante registrado', { description: `${created.name} fue añadido al directorio.` });
    return true;
  };

  const handleUpdateStudent = (studentId: string, updates: Partial<Student>): boolean => {
    if (updates.email !== undefined) {
      const emailCheck = validateInstitutionalEmail(updates.email);
      if (!emailCheck.valid) {
        toast.error('Correo institucional requerido', { description: emailCheck.message });
        return false;
      }
    }
    if (updates.isDeferred && !(updates.deferralReason || '').trim()) {
      toast.error('Causa de aplazamiento requerida', {
        description: 'Debe especificar el motivo del aplazamiento.'
      });
      return false;
    }

    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, ...updates } : s))
    );

    if (updates.assignedTeacherId) {
      const targetTeacherId = updates.assignedTeacherId;
      setTeachers((prev) =>
        prev.map((t) => {
          const currentAssigned = t.assignedStudentIds || [];
          if (t.id === targetTeacherId) {
            return { ...t, assignedStudentIds: Array.from(new Set([...currentAssigned, studentId])) };
          }
          return { ...t, assignedStudentIds: currentAssigned.filter((id) => id !== studentId) };
        })
      );
    }

    addAuditLog(
      'ACTUALIZACION_FICHA_ESTUDIANTE',
      'ACCESO',
      `Coordinación actualizó la ficha de caracterización del estudiante ID ${studentId}.`
    );
    toast.success('Ficha actualizada', { description: 'Los datos de caracterización se guardaron correctamente.' });
    return true;
  };

  // Teacher management handlers
  const handleAddTeacher = (newTeacherData: Omit<TeacherUser, 'id'>) => {
    const newTeacher: TeacherUser = {
      ...newTeacherData,
      id: `tch-${Date.now()}`
    };
    setTeachers((prev) => [...prev, newTeacher]);
  };

  const handleUpdateTeacherRole = (teacherId: string, newRole: UserRole) => {
    setTeachers((prev) =>
      prev.map((t) => (t.id === teacherId ? { ...t, role: newRole } : t))
    );
  };

  const handleToggleTeacherStatus = (teacherId: string) => {
    setTeachers((prev) =>
      prev.map((t) => {
        if (t.id === teacherId) {
          const nextStatus = t.status === 'ACTIVO' ? 'REVOCADO' : 'ACTIVO';
          addAuditLog(
            'ESTADO_ACCESO_MODIFICADO',
            'SEGURIDAD',
            `Estado de acceso cambiado para ${t.name}: ${nextStatus}.`,
            nextStatus === 'REVOCADO' ? 'WARNING' : 'INFO'
          );
          return { ...t, status: nextStatus };
        }
        return t;
      })
    );
  };

  const handleDeleteTeacher = (teacherId: string) => {
    setTeachers((prev) => prev.filter((t) => t.id !== teacherId));
  };

  // Google Drive Database Full Sync (Pull + Merge + Push)
  const handleTriggerSync = async () => {
    setDriveStatus((prev) => ({
      ...prev,
      status: 'SYNCING'
    }));

    try {
      const currentState: FlowRubricsAppState = {
        semesters,
        activeSemester,
        practiceRubrics,
        activeRubricId,
        criteria,
        students,
        agencies,
        grades,
        finalRubricConfig,
        teachers,
        currentTeacher,
        studentEmails,
        auditLogs,
        securitySettings,
        notifications,
        driveStatus
      };

      // 1. Pull remote state from Google Drive if available
      const remoteDb = await fetchDatabaseFromDrive();
      let stateToSave = currentState;
      if (remoteDb && remoteDb.students && remoteDb.students.length > 0) {
        stateToSave = mergeAppState(currentState, remoteDb);
        setStudents(stateToSave.students);
        setGrades(stateToSave.grades);
        setSemesters(stateToSave.semesters);
        setPracticeRubrics(stateToSave.practiceRubrics);
        setAgencies(stateToSave.agencies);
        setStudentEmails(stateToSave.studentEmails);
        setAuditLogs(stateToSave.auditLogs);
      }

      // 2. Push fused state to Google Drive master JSON file
      const result = await syncDatabaseToDrive(stateToSave);

      setDriveStatus((prev) => ({
        ...prev,
        status: 'SYNCED',
        folderName: DRIVE_DB_FOLDER_NAME,
        lastSynced: 'Sincronizado con Google Drive hace un momento',
        fileId: result.fileId,
        webViewLink: result.webViewLink
      }));

      addAuditLog(
        'SINCRONIZACION_MANUAL_DRIVE',
        'EXPORTACION',
        'Base de datos institucional (flowrubrics_database.json) sincronizada exitosamente en Google Drive con control de versiones.'
      );

      const notif: PushNotification = {
        id: `notif-${Date.now()}`,
        title: 'Google Drive Sincronizado',
        body: 'La base de datos central en Google Drive ha sido respaldada con éxito.',
        timestamp: 'Ahora mismo',
        type: 'EVALUATION',
        read: false
      };
      setNotifications((prev) => [notif, ...prev]);
      setLiveToast(notif);
    } catch (err: any) {
      console.error('Error during Drive sync:', err);
      setDriveStatus((prev) => ({
        ...prev,
        status: 'ERROR',
        lastSynced: 'Error al sincronizar con Google Drive'
      }));
    }
  };

  // Trigger Critical Security Alert Test
  const handleTriggerSecurityAlert = () => {
    addAuditLog(
      'ALERTA_CRITICA_SEGURIDAD',
      'SEGURIDAD',
      'Intento de inicio de sesión sospechoso bloqueado por regla SOC2 (IP no autorizada). Token invalidado.',
      'CRITICAL'
    );
    const alertNotif: PushNotification = {
      id: `notif-${Date.now()}`,
      title: '🚨 Alerta Crítica de Seguridad SOC2',
      body: 'Se detectó y bloqueó un acceso fuera de horario habitual. Se forzó verificación MFA.',
      timestamp: 'Ahora mismo',
      type: 'SECURITY',
      read: false
    };
    setNotifications((prev) => [alertNotif, ...prev]);
    setLiveToast(alertNotif);
  };

  // Trigger Test Push
  const handleTriggerTestPush = () => {
    const testNotif: PushNotification = {
      id: `notif-${Date.now()}`,
      title: 'Recordatorio Push de Calificación',
      body: 'Quedan 3 días para consolidar el corte 2026-2 de Proyecto de Práctica en Psicología.',
      timestamp: 'Ahora mismo',
      type: 'REMINDER',
      read: false
    };
    setNotifications((prev) => [testNotif, ...prev]);
    setLiveToast(testNotif);
  };

  // Login & Logout Handlers
  const handleLoginSuccess = (user: TeacherUser) => {
    setCurrentTeacher(user);
    saveUserSession(user);
    setIsAuthenticated(true);
    const isCoord = user.role === 'COORDINADOR';
    setIsCoordinatorSession(isCoord);
    saveCoordinatorMasterSession(isCoord);
    if (isCoord) {
      setTeachers((prev) =>
        prev.map((t) => (t.role === 'COORDINADOR' || t.id === 'tch-2' ? { ...t, ...user, id: 'tch-2', role: 'COORDINADOR' } : t))
      );
    }
    if (user.role === 'ESTUDIANTE') {
      setActiveTab('student_portal');
    } else if (isCoord) {
      setActiveTab('coordinator_hub');
    } else {
      setActiveTab('grading');
    }
    addAuditLog(
      'INICIO_SESION_INSTITUCIONAL',
      'ACCESO',
      `Inicio de sesión exitoso como ${user.name} (${user.role}).`
    );
  };

  const handleLogout = () => {
    clearUserSession();
    setIsAuthenticated(false);
    setIsCoordinatorSession(false);
    addAuditLog(
      'CIERRE_SESION_INSTITUCIONAL',
      'ACCESO',
      `El usuario ${currentTeacher.name} cerró su sesión institucional.`
    );
  };

  // Handle teacher/role change with strict access restrictions (Coordinator has super-admin access)
  const handleSelectTeacher = (teacher: TeacherUser) => {
    // If NOT in a coordinator supervision session, enforce strict isolation
    if (!isCoordinatorSession) {
      // Restriction 1: Students cannot access Teacher or Coordinator profiles
      if (currentTeacher.role === 'ESTUDIANTE' && teacher.role !== 'ESTUDIANTE') {
        const securityAlert: PushNotification = {
          id: `security-denied-${Date.now()}`,
          title: 'Acceso Restringido (Perfil Estudiante)',
          body: 'Los estudiantes no tienen autorización para acceder a los perfiles de Docente ni de Coordinación.',
          timestamp: 'Ahora mismo',
          type: 'SECURITY',
          read: false
        };
        setNotifications((prev) => [securityAlert, ...prev]);
        setLiveToast(securityAlert);
        addAuditLog(
          'ACCESO_DENEGADO_ESTUDIANTE',
          'SEGURIDAD',
          `Intento de acceso bloqueado: el perfil de estudiante intentó acceder a la cuenta de ${teacher.name} (${teacher.role}).`,
          'CRITICAL'
        );
        return;
      }

      // Restriction 2: Teachers cannot access the Coordinator profile
      if (currentTeacher.role !== 'COORDINADOR' && teacher.role === 'COORDINADOR') {
        const securityAlert: PushNotification = {
          id: `security-denied-coord-${Date.now()}`,
          title: 'Acceso Restringido (Exclusivo Coordinación)',
          body: 'Los docentes no tienen autorización para acceder al perfil de la Coordinación de Prácticas.',
          timestamp: 'Ahora mismo',
          type: 'SECURITY',
          read: false
        };
        setNotifications((prev) => [securityAlert, ...prev]);
        setLiveToast(securityAlert);
        addAuditLog(
          'ACCESO_DENEGADO_COORDINADOR',
          'SEGURIDAD',
          `Intento de acceso bloqueado: el docente ${currentTeacher.name} intentó acceder al perfil de Coordinación de Prácticas.`,
          'CRITICAL'
        );
        return;
      }
    }

    setCurrentTeacher(teacher);
    saveUserSession(teacher);
    if (teacher.role === 'ESTUDIANTE') {
      setActiveTab('student_portal');
    } else if (teacher.role === 'COORDINADOR') {
      setActiveTab('coordinator_hub');
    } else {
      if (activeTab === 'student_portal' || activeTab === 'coordinator_hub' || activeTab === 'teachers_admin' || activeTab === 'security_soc2') {
        setActiveTab('grading');
      }
    }
    addAuditLog(
      'CAMBIO_PERFIL_ACTIVO',
      'ACCESO',
      `Sesión activa ${isCoordinatorSession ? '(Supervisión de Coordinación) ' : ''}verificada al perfil: ${teacher.name} (${teacher.role})`
    );
  };

  // Return to Coordinator Profile
  const handleResetToCoordinator = () => {
    const coord = teachers.find((t) => t.role === 'COORDINADOR' && !t.name.toLowerCase().includes('marco')) || {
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
    setCurrentTeacher(coord);
    saveUserSession(coord);
    setActiveTab('coordinator_hub');
    addAuditLog(
      'RETORNO_PERFIL_COORDINACION',
      'ACCESO',
      `El Coordinador de Prácticas regresó a su panel de control central.`
    );
  };

  // Backup & Restore State Handlers
  const handleRestoreState = (restored: FlowRubricsAppState) => {
    if (restored.semesters) setSemesters(restored.semesters);
    if (restored.activeSemester) setActiveSemester(restored.activeSemester);
    if (restored.practiceRubrics) setPracticeRubrics(restored.practiceRubrics);
    if (restored.activeRubricId) setActiveRubricId(restored.activeRubricId);
    if (restored.criteria) setCriteria(restored.criteria);
    if (restored.students) setStudents(restored.students);
    if (restored.agencies) setAgencies(restored.agencies);
    if (restored.grades) setGrades(restored.grades);
    if (restored.finalRubricConfig) setFinalRubricConfig(restored.finalRubricConfig);
    if (restored.practiceProjects) setPracticeProjects(restored.practiceProjects);
    if (restored.teachers) setTeachers(restored.teachers);
    if (restored.currentTeacher) setCurrentTeacher(restored.currentTeacher);
    if (restored.studentEmails) setStudentEmails(restored.studentEmails);
    if (restored.auditLogs) setAuditLogs(restored.auditLogs);
    if (restored.securitySettings) setSecuritySettings(restored.securitySettings);
    if (restored.notifications) setNotifications(restored.notifications);
    if (restored.driveStatus) setDriveStatus(restored.driveStatus);

    saveStoredAppState(restored);

    addAuditLog(
      'RESTAURACION_COPIA_RESPALDO',
      'CONFIGURACION',
      `Restauración completa de datos ejecutada desde archivo JSON. Registrados ${restored.students?.length || 0} estudiantes.`
    );

    const toast: PushNotification = {
      id: `notif-${Date.now()}`,
      title: 'Copia de Respaldo Restaurada',
      body: `Se restablecieron ${restored.students?.length || 0} estudiantes y ${restored.practiceRubrics?.length || 0} rúbricas desde el respaldo.`,
      timestamp: 'Ahora mismo',
      type: 'EVALUATION',
      read: false
    };
    setNotifications((prev) => [toast, ...prev]);
    setLiveToast(toast);
  };

  const handleResetToDefaults = () => {
    clearStoredAppState();
    setSemesters(INITIAL_SEMESTERS);
    setActiveSemester('2026-2');
    setPracticeRubrics(INITIAL_PRACTICE_RUBRICS);
    setActiveRubricId(INITIAL_PRACTICE_RUBRICS[0]?.id || 'rubric-1');
    setCriteria(INITIAL_CRITERIA);
    setStudents(INITIAL_STUDENTS);
    setAgencies(INITIAL_AGENCIES);
    setGrades(INITIAL_GRADES);
    setFinalRubricConfig(INITIAL_FINAL_RUBRIC_CONFIG);
    setTeachers(INITIAL_TEACHERS);
    setCurrentTeacher(INITIAL_TEACHERS[0]);
    setStudentEmails(INITIAL_STUDENT_EMAILS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setSecuritySettings(INITIAL_SECURITY_SETTINGS);
    setNotifications(INITIAL_NOTIFICATIONS);

    addAuditLog(
      'RESTABLECIMIENTO_DATOS_FABRICA',
      'CONFIGURACION',
      'El sistema restableció todos los datos a los valores de fábrica institucionales.',
      'WARNING'
    );

    const toast: PushNotification = {
      id: `notif-${Date.now()}`,
      title: 'Datos Restablecidos a Fábrica',
      body: 'Se han restablecido los estudiantes, rúbricas y configuraciones por defecto.',
      timestamp: 'Ahora mismo',
      type: 'SECURITY',
      read: false
    };
    setNotifications((prev) => [toast, ...prev]);
    setLiveToast(toast);
  };

  // Handle new semester creation with option to duplicate existing rubrics
  const handleCreateSemester = (newSemester: AcademicSemester, selectedRubricIdsToClone: string[]) => {
    const clonedRubrics: PracticeRubric[] = selectedRubricIdsToClone
      .map((rubricId) => {
        const sourceRubric = practiceRubrics.find((r) => r.id === rubricId);
        if (!sourceRubric) return null;
        return {
          ...sourceRubric,
          id: `rubric-${newSemester.code}-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`,
          name: `${sourceRubric.name} (${newSemester.code})`,
          semester: newSemester.code,
          criteria: sourceRubric.criteria.map((c) => ({
            ...c,
            id: `crit-${newSemester.code}-${Math.random().toString(36).substr(2, 6)}`
          }))
        };
      })
      .filter(Boolean) as PracticeRubric[];

    setPracticeRubrics((prev) => [...prev, ...clonedRubrics]);
    setSemesters((prev) => [
      ...prev,
      {
        ...newSemester,
        rubricIds: [...newSemester.rubricIds, ...clonedRubrics.map((r) => r.id)]
      }
    ]);

    if (newSemester.status === 'ACTIVO') {
      setActiveSemester(newSemester.code);
      if (clonedRubrics.length > 0) {
        setActiveRubricId(clonedRubrics[0].id);
        setCriteria(clonedRubrics[0].criteria);
      }
    }

    addAuditLog(
      'CREACION_SEMESTRE_ACADEMICO',
      'RUBRICA',
      `Coordinador creó el semestre ${newSemester.code} ("${newSemester.name}") y vinculó ${clonedRubrics.length} rúbricas institucionales replicadas.`
    );
  };

  // Handle active semester selection
  const handleSelectActiveSemester = (semesterCode: string) => {
    setActiveSemester(semesterCode);
    const semesterRubric = practiceRubrics.find((r) => r.semester === semesterCode);
    if (semesterRubric) {
      setActiveRubricId(semesterRubric.id);
      setCriteria(semesterRubric.criteria);
    }
    addAuditLog(
      'CAMBIO_SEMESTRE_ACTIVO',
      'CONFIGURACION',
      `Coordinación cambió el semestre activo de trabajo a ${semesterCode}.`
    );
  };

  // Agency handlers
  const handleAddAgency = (newAgency: Omit<PracticeAgency, 'id'>) => {
    const agency: PracticeAgency = {
      ...newAgency,
      id: `agency-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`
    };
    setAgencies((prev) => [...prev, agency]);
    addAuditLog(
      'CREACION_AGENCIA_PRACTICA',
      'ACCESO',
      `Coordinación registró la agencia de práctica "${agency.name}" en el ámbito "${agency.psychologyField}".`
    );
  };

  const handleUpdateAgency = (agencyId: string, updated: Partial<PracticeAgency>) => {
    setAgencies((prev) =>
      prev.map((a) => (a.id === agencyId ? { ...a, ...updated } : a))
    );
    addAuditLog(
      'ACTUALIZACION_AGENCIA_PRACTICA',
      'ACCESO',
      `Coordinación actualizó la información de la agencia de práctica (ID: ${agencyId}).`
    );
  };

  const handleDeleteAgency = (agencyId: string) => {
    const target = agencies.find((a) => a.id === agencyId);
    setAgencies((prev) => prev.filter((a) => a.id !== agencyId));
    addAuditLog(
      'ELIMINACION_AGENCIA_PRACTICA',
      'ACCESO',
      `Coordinación eliminó la agencia de práctica "${target?.name || agencyId}".`,
      'WARNING'
    );
  };

  // Bulk import cohort handler (Excel, Word, PDF)
  // Ensures all students, teachers, and agencies from the uploaded document are created and tracked!
  const handleBulkImportCohorte = (data: {
    teachers: TeacherUser[];
    students: Student[];
    agencies: PracticeAgency[];
  }) => {
    // 1. Incorporate and register all teachers from the document
    if (data.teachers.length > 0) {
      setTeachers((prev) => {
        const existingEmails = new Map(prev.map((t) => [t.email.toLowerCase(), t]));
        const updated = [...prev];
        data.teachers.forEach((newTch) => {
          if (!existingEmails.has(newTch.email.toLowerCase())) {
            updated.push(newTch);
            existingEmails.set(newTch.email.toLowerCase(), newTch);
          }
        });
        return updated;
      });
    }

    // 2. Incorporate and register all practice agencies from the document
    if (data.agencies.length > 0) {
      setAgencies((prev) => {
        const existingNames = new Map(prev.map((a) => [a.name.toLowerCase().trim(), a]));
        const updated = [...prev];
        data.agencies.forEach((newAg, idx) => {
          const key = newAg.name.toLowerCase().trim();
          if (!existingNames.has(key)) {
            const registeredAgency: PracticeAgency = {
              id: newAg.id || `agency-imp-${Date.now().toString(36)}-${idx}`,
              name: newAg.name,
              psychologyField: newAg.psychologyField || 'Clínica',
              address: newAg.address || 'Medellín, Antioquia',
              city: newAg.city || 'Medellín',
              externalSupervisor: newAg.externalSupervisor || 'Por asignar',
              contactEmail: newAg.contactEmail || 'contacto@agencia.edu.co',
              phone: newAg.phone || '+57 (604) 444-0000',
              semester: newAg.semester || activeSemester
            };
            updated.push(registeredAgency);
            existingNames.set(key, registeredAgency);
          }
        });
        return updated;
      });
    }

    // 3. Create and track ALL students present in the document (enforcing institutional email)
    if (data.students.length > 0) {
      const validStudents = data.students.filter((s) => validateInstitutionalEmail(s.email).valid);
      const rejectedCount = data.students.length - validStudents.length;
      if (rejectedCount > 0) {
        toast.warning('Correos no institucionales omitidos', {
          description: `Se omitieron ${rejectedCount} estudiante(s) con correo personal o no institucional.`
        });
      }
      setStudents((prev) => {
        const studentMap = new Map(prev.map((s) => [s.code, s]));
        validStudents.forEach((importedStu) => {
          const existing = studentMap.get(importedStu.code);
          if (existing) {
            studentMap.set(importedStu.code, {
              ...existing,
              ...importedStu,
              id: existing.id
            });
          } else {
            studentMap.set(importedStu.code, importedStu);
          }
        });
        return Array.from(studentMap.values());
      });

      // Ensure every student has an initialized evaluation grade entry
      setGrades((prev) => {
        const nextGrades = { ...prev };
        data.students.forEach((stu) => {
          if (!nextGrades[stu.id]) {
            nextGrades[stu.id] = {
              studentId: stu.id,
              evaluations: {},
              teacherComments: ''
            };
          }
        });
        return nextGrades;
      });
    }

    addAuditLog(
      'IMPORTACION_MASIVA_COHORTE_COMPLETA',
      'ACCESO',
      `Carga masiva procesada: ${data.students.length} practicantes creados, ${data.teachers.length} docentes vinculados y ${data.agencies.length} agencias registradas para el semestre ${activeSemester}.`
    );

    const notif: PushNotification = {
      id: `notif-bulk-${Date.now()}`,
      title: 'Carga Masiva de Cohorte Exitosa',
      body: `Se incorporaron ${data.students.length} estudiantes, ${data.teachers.length} docentes y ${data.agencies.length} agencias de práctica al semestre ${activeSemester}.`,
      timestamp: 'Ahora mismo',
      type: 'EVALUATION',
      read: false
    };
    setNotifications((prev) => [notif, ...prev]);
    setLiveToast(notif);
  };

  // Role-based Tab Protection Guard
  useEffect(() => {
    if (currentTeacher.role === 'ESTUDIANTE') {
      if (
        activeTab !== 'student_portal' &&
        activeTab !== 'project_matrix' &&
        activeTab !== 'final_rubric' &&
        activeTab !== 'rubric_editor' &&
        activeTab !== 'letters_certificates'
      ) {
        setActiveTab('student_portal');
      }
    } else if (currentTeacher.role !== 'COORDINADOR') {
      if (activeTab === 'coordinator_hub' || activeTab === 'teachers_admin' || activeTab === 'security_soc2') {
        setActiveTab('grading');
      }
    }
  }, [currentTeacher.role, activeTab]);

  // Filter students strictly by role and teacher assignment (RBAC)
  // Coordinator: sees 100% of cohort across the organization
  // Teacher/Evaluator: sees ONLY their assigned students
  // Student: sees ONLY their own student record
  const visibleStudents = useMemo(() => {
    if (currentTeacher.role === 'COORDINADOR') {
      return students;
    }
    if (currentTeacher.role === 'ESTUDIANTE') {
      return students.filter((s) => s.id === currentTeacher.assignedStudentId);
    }
    // Docente Evaluador / Tutor de Práctica: solo practicantes asignados a este docente
    return students.filter((s) => {
      const isDirectlyAssigned = s.assignedTeacherId === currentTeacher.id;
      const isInTeacherList = currentTeacher.assignedStudentIds && currentTeacher.assignedStudentIds.includes(s.id);
      return isDirectlyAssigned || isInTeacherList;
    });
  }, [students, currentTeacher]);

  // Calculated stats for badge indicators based on visible population
  const fullyEvaluatedCount = visibleStudents.filter(
    (s) => calculateStudentResult(s, grades[s.id], criteria).isComplete
  ).length;

  const pendingEmailsCount = visibleStudents.filter(
    (s) => calculateStudentResult(s, grades[s.id], criteria).gradedCount > 0 && !grades[s.id]?.emailSent
  ).length;

  if (!isAuthenticated) {
    return (
      <>
        <LoginView onLoginSuccess={handleLoginSuccess} />
        <Toaster />
      </>
    );
  }

  return (
    <div className="h-dvh w-full overflow-hidden bg-slate-100 flex flex-col font-sans">
      {/* Coordinator Supervision Master Banner */}
      {isCoordinatorSession && currentTeacher.role !== 'COORDINADOR' && (
        <CoordinatorAccessBanner
          currentViewingRole={currentTeacher.role}
          currentViewingName={currentTeacher.name}
          onResetToCoordinator={handleResetToCoordinator}
          onSwitchToUser={handleSelectTeacher}
          allTeachers={teachers}
        />
      )}

      {/* Top Google Workspace Navbar */}
      <Navbar
        currentTeacher={currentTeacher}
        onSelectTeacher={handleSelectTeacher}
        teachers={teachers}
        driveStatus={driveStatus}
        onSyncDrive={handleTriggerSync}
        notifications={visibleNotifications}
        onOpenNotifications={() => setIsNotificationDrawerOpen(true)}
        onOpenMfaModal={() => setIsMfaModalOpen(true)}
        onOpenSemesterReport={() => setIsSemesterModalOpen(true)}
        onOpenDriveModal={() => setIsDriveModalOpen(true)}
        isCoordinatorSession={isCoordinatorSession}
        activeSemesterCode={activeSemester}
        onOpenSemesterModal={() => setIsSemesterManagerOpen(true)}
        onOpenBackupModal={() => setIsBackupModalOpen(true)}
        uiSettings={uiSettings}
        onOpenSettings={() => setActiveTab('settings')}
        onToggleSidebar={() => {
          if (window.innerWidth >= 1024) {
            setIsDesktopSidebarExpanded((prev) => !prev);
          } else {
            setIsSidebarOpen((prev) => !prev);
          }
        }}
        onLogout={handleLogout}
      />

      {/* Superposed Sidebar Drawer (Mobile/Tablet) */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onToggleOpen={() => setIsSidebarOpen((prev) => !prev)}
        pendingEmailsCount={pendingEmailsCount}
        evaluatedStudentsCount={fullyEvaluatedCount}
        totalStudentsCount={visibleStudents.length}
        currentTeacher={currentTeacher}
        uiSettings={uiSettings}
      />

      {/* Main Workspace Layout */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        <DesktopSidebarRail
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          expanded={isDesktopSidebarExpanded}
          onToggleExpanded={() => setIsDesktopSidebarExpanded((prev) => !prev)}
          pendingEmailsCount={pendingEmailsCount}
          evaluatedStudentsCount={fullyEvaluatedCount}
          totalStudentsCount={visibleStudents.length}
          currentTeacher={currentTeacher}
          uiSettings={uiSettings}
        />
        <main className="flex-1 overflow-y-auto p-3 sm:p-5 md:p-6 min-w-0 bg-slate-100 w-full">
          <div className={`w-full ${activeTab === 'teachers_admin' ? 'pb-0' : 'pb-12'}`}>
            <Suspense
              fallback={
                <div className="bg-white rounded-2xl border border-slate-200 p-8 flex items-center justify-center gap-3 text-sm font-medium text-slate-500">
                  <div className="w-4 h-4 border-2 border-[#007b99] border-t-transparent rounded-full animate-spin" />
                  <span>Cargando módulo...</span>
                </div>
              }
            >
            {/* Student View (Portal Read-Only) */}
            {activeTab === 'student_portal' && (
              <StudentPortalView
                students={students}
                criteria={criteria}
                grades={grades}
                activeStudentId={currentTeacher.assignedStudentId}
                evaluatorName={currentTeacher.name}
                onAddAuditLog={addAuditLog}
                studentEmails={studentEmails}
                practiceRubrics={practiceRubrics}
                activeRubricId={activeRubricId}
                onSelectRubricId={handleSelectRubricId}
                onNavigateToProjectMatrix={() => setActiveTab('project_matrix')}
              />
            )}

            {/* Practice Project Evaluation Matrix & Sociodemographic View */}
            {activeTab === 'project_matrix' && (
              <PracticeProjectMatrixView
                students={students}
                currentTeacher={currentTeacher}
                activeSemester={activeSemester}
                semesters={semesters}
                projects={practiceProjects}
                onUpdateProject={handleUpdatePracticeProject}
                onAddAuditLog={addAuditLog}
              />
            )}

        {/* Coordinator Hub View */}
        {activeTab === 'coordinator_hub' && (
          <CoordinatorDashboardView
            students={students}
            criteria={criteria}
            grades={grades}
            teachers={teachers}
            coordinatorName={currentTeacher.name}
            onOpenStudentModal={(student, readOnly?: boolean) => {
              setSelectedStudentForModal(student);
              setStudentModalReadOnly(Boolean(readOnly));
            }}
            onOpenSemesterReport={() => setIsSemesterModalOpen(true)}
            onAddAuditLog={addAuditLog}
            onNavigateTab={setActiveTab}
            onOpenSemesterManager={() => setIsSemesterManagerOpen(true)}
            activeSemesterCode={activeSemester}
          />
        )}

        {activeTab === 'grading' && (
          <GradingSheetView
            students={visibleStudents}
            criteria={criteria}
            grades={grades}
            onUpdateGrade={handleUpdateGrade}
            onOpenStudentModal={(student, readOnly?: boolean) => {
              setSelectedStudentForModal(student);
              setStudentModalReadOnly(Boolean(readOnly));
            }}
            currentEvaluatorName={currentTeacher.name}
            currentTeacher={currentTeacher}
            onAddAuditLog={addAuditLog}
            userRole={currentTeacher.role}
            onSendStudentEmail={handleSendStudentEmail}
            onUpdateStudentEmail={handleUpdateStudentEmail}
            activeRubricName={practiceRubrics.find((r) => r.id === activeRubricId)?.title}
          />
        )}

        {activeTab === 'rubric_editor' && (
          <RubricEditorView
            criteria={criteria}
            onSaveCriteria={setCriteria}
            onAddAuditLog={addAuditLog}
            userRole={currentTeacher.role}
            practiceRubrics={practiceRubrics}
            onSaveRubrics={handleSaveRubrics}
            activeRubricId={activeRubricId}
            onSelectRubricId={handleSelectRubricId}
            activeSemester={activeSemester}
            availableSemesters={semesters.map((s) => s.code)}
          />
        )}

        {activeTab === 'group_stats' && (
          <GroupStatisticsView
            students={visibleStudents}
            grades={grades}
            criteria={criteria}
            onOpenSemesterReport={() => setIsSemesterModalOpen(true)}
          />
        )}

        {activeTab === 'learning_outcomes' && (
          <LearningOutcomesView
            students={visibleStudents}
            practiceRubrics={practiceRubrics}
            grades={grades}
            teachers={teachers}
            agencies={agencies}
            availableSemesters={semesters.map((s) => s.code)}
            activeSemester={activeSemester}
          />
        )}

        {activeTab === 'transport_visits' && (
          <TransportVisitsView
            students={visibleStudents}
            teachers={teachers}
            agencies={agencies}
            tariffs={transportTariffs}
            onUpdateTariffs={setTransportTariffs}
            availableSemesters={semesters.map((s) => s.code)}
            activeSemester={activeSemester}
            userRole={currentTeacher.role}
            onAddAuditLog={addAuditLog}
          />
        )}

        {activeTab === 'letters_certificates' && (
          <LettersCertificatesView
            students={visibleStudents}
            agencies={agencies}
            grades={grades}
            availableSemesters={semesters.map((s) => s.code)}
            activeSemester={activeSemester}
            currentUserName={currentTeacher.name}
            userRole={currentTeacher.role}
            onAddAuditLog={addAuditLog}
          />
        )}

        {activeTab === 'email_reports' && (
          <EmailReportsView
            students={visibleStudents}
            grades={grades}
            criteria={criteria}
            onMarkEmailSent={handleSendStudentEmail}
            currentEvaluatorName={currentTeacher.name}
            currentTeacher={currentTeacher}
            onUpdateStudentEmail={handleUpdateStudentEmail}
            onAddAuditLog={addAuditLog}
            activeRubricName={practiceRubrics.find((r) => r.id === activeRubricId)?.title}
            studentEmails={studentEmails}
          />
        )}

        {/* Final Semester Consolidated Rubric View */}
        {activeTab === 'final_rubric' && (
          <FinalSemesterRubricView
            students={visibleStudents}
            allRubrics={practiceRubrics}
            finalRubricConfig={finalRubricConfig}
            onUpdateFinalRubricConfig={setFinalRubricConfig}
            grades={grades}
            onUpdateGrade={handleUpdateGrade}
            onUpdateComments={handleUpdateComments}
            userRole={currentTeacher.role}
            currentEvaluatorName={currentTeacher.name}
            currentTeacher={currentTeacher}
            onAddAuditLog={addAuditLog}
            onSendStudentEmail={handleSendStudentEmail}
            onUpdateStudentEmail={handleUpdateStudentEmail}
            studentEmails={studentEmails}
            onNavigateToProductRubric={(rubricId) => {
              setActiveRubricId(rubricId);
              const r = practiceRubrics.find((x) => x.id === rubricId);
              if (r) setCriteria(r.criteria);
              setActiveTab('grading');
            }}
          />
        )}

        {activeTab === 'teachers_admin' && (
          <TeachersAdminView
            teachers={teachers}
            students={students}
            agencies={agencies}
            onAddTeacher={handleAddTeacher}
            onUpdateTeacherRole={handleUpdateTeacherRole}
            onToggleTeacherStatus={handleToggleTeacherStatus}
            onDeleteTeacher={handleDeleteTeacher}
            onAddAuditLog={addAuditLog}
            onUpdateStudentAssignment={handleUpdateStudentAssignment}
            onUpdateStudentAgency={handleUpdateStudentAgency}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            userRole={currentTeacher.role}
            activeSemester={activeSemester}
            availableSemesters={semesters.map((s) => s.code)}
            onBulkImportCohorte={handleBulkImportCohorte}
            onAddAgency={handleAddAgency}
            onUpdateAgency={handleUpdateAgency}
            onDeleteAgency={handleDeleteAgency}
          />
        )}

        {activeTab === 'security_soc2' && (
          <SecuritySOC2View
            auditLogs={auditLogs}
            securitySettings={securitySettings}
            onUpdateSecuritySettings={setSecuritySettings}
            onTriggerSecurityAlert={handleTriggerSecurityAlert}
            onOpenMfaModal={() => setIsMfaModalOpen(true)}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            uiSettings={uiSettings}
            onUpdateUiSettings={setUiSettings}
            userRole={currentTeacher.role}
            onOpenBackupModal={() => setIsBackupModalOpen(true)}
            onOpenSemesterModal={() => setIsSemesterManagerOpen(true)}
            onOpenMfaModal={() => setIsMfaModalOpen(true)}
            onOpenDriveModal={() => setIsDriveModalOpen(true)}
            onNavigateTab={setActiveTab}
          />
        )}
            </Suspense>
          </div>
        </main>
      </div>

      {/* Student Detailed Evaluation Modal */}
      {selectedStudentForModal && (
        <StudentEvaluationModal
          student={selectedStudentForModal}
          allStudents={students}
          criteria={criteria}
          grades={grades}
          onUpdateGrade={handleUpdateGrade}
          onUpdateComments={handleUpdateComments}
          onClose={() => {
            setSelectedStudentForModal(null);
            setStudentModalReadOnly(false);
          }}
          onSelectStudent={(s) => setSelectedStudentForModal(s)}
          evaluatorName={currentTeacher.name}
          onAddAuditLog={addAuditLog}
          userRole={currentTeacher.role}
          forceReadOnly={studentModalReadOnly}
        />
      )}

      {/* Semester Report Modal */}
      {isSemesterModalOpen && (
        <SemesterReportModal
          students={students}
          grades={grades}
          criteria={criteria}
          coordinatorName={currentTeacher.name}
          onClose={() => setIsSemesterModalOpen(false)}
        />
      )}

      {/* Google Drive Integration Modal */}
      {isDriveModalOpen && (
        <DriveSyncModal
          driveStatus={driveStatus}
          students={visibleStudents}
          grades={grades}
          criteria={criteria}
          currentTeacher={currentTeacher}
          onClose={() => setIsDriveModalOpen(false)}
          onUpdateDriveStatus={(updates) =>
            setDriveStatus((prev) => ({ ...prev, ...updates }))
          }
          onTriggerSync={handleTriggerSync}
          onToggleAutoSync={() =>
            setDriveStatus((prev) => ({ ...prev, autoSync: !prev.autoSync }))
          }
        />
      )}

      {/* MFA Configuration Modal */}
      {isMfaModalOpen && (
        <MfaModal
          currentTeacher={currentTeacher}
          onClose={() => setIsMfaModalOpen(false)}
          onToggleMfa={(tId, enabled) => {
            setTeachers((prev) =>
              prev.map((t) => (t.id === tId ? { ...t, mfaEnabled: enabled } : t))
            );
            if (currentTeacher.id === tId) {
              setCurrentTeacher((prev) => ({ ...prev, mfaEnabled: enabled }));
            }
          }}
          onAddAuditLog={addAuditLog}
        />
      )}

      {/* Push Notifications Drawer */}
      <PushNotificationDrawer
        notifications={visibleNotifications}
        isOpen={isNotificationDrawerOpen}
        onClose={() => setIsNotificationDrawerOpen(false)}
        onMarkAllAsRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onClearAll={() => setNotifications([])}
        onTriggerTestPush={handleTriggerTestPush}
      />

      {/* shadcn/ui Sonner Notification Toaster */}
      <Toaster />

      {/* Semester Management Modal */}
      {isSemesterManagerOpen && (
        <SemesterManagerModal
          semesters={semesters}
          activeSemesterCode={activeSemester}
          existingRubrics={practiceRubrics}
          onClose={() => setIsSemesterManagerOpen(false)}
          onCreateSemester={handleCreateSemester}
          onSelectActiveSemester={handleSelectActiveSemester}
          userRole={currentTeacher.role}
        />
      )}

      {/* Backup & Restore Institutional Modal */}
      {isBackupModalOpen && (
        <BackupRestoreModal
          appState={{
            semesters,
            activeSemester,
            practiceRubrics,
            activeRubricId,
            criteria,
            students,
            agencies,
            grades,
            finalRubricConfig,
            teachers,
            currentTeacher,
            studentEmails,
            auditLogs,
            securitySettings,
            notifications,
            driveStatus
          }}
          onClose={() => setIsBackupModalOpen(false)}
          onRestoreState={handleRestoreState}
          onResetToDefaults={handleResetToDefaults}
        />
      )}
    </div>
  );
}
