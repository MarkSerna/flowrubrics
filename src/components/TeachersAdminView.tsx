import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  ShieldCheck, 
  ShieldAlert, 
  KeyRound, 
  CheckCircle2, 
  XCircle, 
  Trash2, 
  AlertTriangle,
  UserCheck,
  Building,
  Mail,
  GraduationCap,
  Building2,
  FileSpreadsheet,
  Edit2,
  Save,
  Filter,
  Check,
  UploadCloud,
  MapPin,
  Phone,
  ExternalLink,
  Plus,
  Search,
  Network,
  Eye,
  FileCheck2,
  FileX2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  X,
  Clock,
  ChevronDown,
  HeartPulse,
  Shield,
  ArrowUpRight,
  PauseCircle,
  AlertCircle
} from 'lucide-react';
import { Student, TeacherUser, UserRole, PracticeAgency, PsychologyField, PracticeLevel } from '../types';
import { FlowRubricsIcon, FlowRubricsGraphicElement } from './AmigoBrand';
import { BulkEntityImportModal } from './BulkEntityImportModal';
import { PSYCHOLOGY_FIELDS, getPsychologyFieldInfo } from '../data/rubricData';
import {
  exportTracking360ToExcel,
  downloadStudentsImportTemplate,
  downloadTeachersImportTemplate,
  downloadAgenciesImportTemplate
} from '../utils/excelExport';
import {
  validateInstitutionalEmail,
  validateStudentCharacterization,
  splitStudentFullName
} from '../utils/studentValidation';

interface TeachersAdminViewProps {
  teachers: TeacherUser[];
  students?: Student[];
  agencies?: PracticeAgency[];
  onAddTeacher: (teacher: Omit<TeacherUser, 'id'>) => void;
  onUpdateTeacherRole: (teacherId: string, newRole: UserRole) => void;
  onToggleTeacherStatus: (teacherId: string) => void;
  onDeleteTeacher: (teacherId: string) => void;
  onAddAuditLog: (action: string, category: any, details: string, severity?: any) => void;
  onUpdateStudentAssignment?: (studentId: string, teacherId: string) => void;
  onUpdateStudentAgency?: (studentId: string, agency: string, agencyField?: string) => void;
  onBulkImportCohorte?: (data: {
    teachers: TeacherUser[];
    students: Student[];
    agencies: PracticeAgency[];
  }) => void;
  onAddAgency?: (agency: Omit<PracticeAgency, 'id'>) => void;
  onUpdateAgency?: (agencyId: string, updated: Partial<PracticeAgency>) => void;
  onDeleteAgency?: (agencyId: string) => void;
  onAddStudent?: (student: Omit<Student, 'id'>) => boolean;
  onUpdateStudent?: (studentId: string, updates: Partial<Student>) => boolean;
  userRole?: UserRole;
  activeSemester?: string;
  availableSemesters?: string[];
}

export const TeachersAdminView: React.FC<TeachersAdminViewProps> = ({
  teachers,
  students = [],
  agencies = [],
  onAddTeacher,
  onUpdateTeacherRole,
  onToggleTeacherStatus,
  onDeleteTeacher,
  onAddAuditLog,
  onUpdateStudentAssignment,
  onUpdateStudentAgency,
  onBulkImportCohorte,
  onAddAgency,
  onUpdateAgency,
  onDeleteAgency,
  onAddStudent,
  onUpdateStudent,
  userRole = 'COORDINADOR',
  activeSemester = '2026-2',
  availableSemesters = ['2026-2', '2027-1']
}) => {
  const isCoordinator = userRole === 'COORDINADOR';
  const [subTab, setSubTab] = useState<'ASSIGNMENTS' | 'TEACHERS' | 'AGENCIES' | 'TRACKING_360'>('TRACKING_360');
  const [showHeaderActionsMenu, setShowHeaderActionsMenu] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDept, setNewDept] = useState('Área de Prácticas Formativas');
  const [newRole, setNewRole] = useState<UserRole>('DOCENTE_EVALUADOR');
  const [teacherSearch, setTeacherSearch] = useState('');

  // Filter & States for Directorio de Estudiantes
  const [selectedTeacherFilter, setSelectedTeacherFilter] = useState<string>('ALL');
  const [studentFlowFilter, setStudentFlowFilter] = useState<string>('ALL');
  const [assignmentSearch, setAssignmentSearch] = useState('');
  const [selectedStudentForDetail, setSelectedStudentForDetail] = useState<Student | null>(null);
  const [showStudentFormModal, setShowStudentFormModal] = useState(false);
  const [editingStudentRecordId, setEditingStudentRecordId] = useState<string | null>(null);
  const [stuFirstName, setStuFirstName] = useState('');
  const [stuLastName, setStuLastName] = useState('');
  const [stuDocNumber, setStuDocNumber] = useState('');
  const [stuPhone, setStuPhone] = useState('');
  const [stuEmail, setStuEmail] = useState('');
  const [stuEps, setStuEps] = useState('');
  const [stuArl, setStuArl] = useState('');
  const [stuAgency, setStuAgency] = useState('');
  const [stuTeacherId, setStuTeacherId] = useState('');
  const [stuPracticeLevel, setStuPracticeLevel] = useState<PracticeLevel>('NIVEL_1');
  const [stuAdvancesToLevel2, setStuAdvancesToLevel2] = useState(false);
  const [stuIsDeferred, setStuIsDeferred] = useState(false);
  const [stuDeferralReason, setStuDeferralReason] = useState('');
  const [stuFormError, setStuFormError] = useState<string | null>(null);

  // Agency Tab States
  const [agencySearch, setAgencySearch] = useState('');
  const [agencyFieldFilter, setAgencyFieldFilter] = useState<string>('ALL');
  const [agencyPage, setAgencyPage] = useState(1);
  const [agencyPageSize, setAgencyPageSize] = useState(6);
  const [selectedAgencyForDetail, setSelectedAgencyForDetail] = useState<PracticeAgency | null>(null);
  const [showAddAgencyModal, setShowAddAgencyModal] = useState(false);
  const [newAgencyName, setNewAgencyName] = useState('');
  const [newAgencyField, setNewAgencyField] = useState<PsychologyField>('Clínica');
  const [newAgencyAddress, setNewAgencyAddress] = useState('');
  const [newAgencySignedDate, setNewAgencySignedDate] = useState('');
  const [newAgencyEndDate, setNewAgencyEndDate] = useState('');
  const [newAgencyHasDoc, setNewAgencyHasDoc] = useState(false);
  const [newAgencyDocName, setNewAgencyDocName] = useState('');
  const [newAgencyCity, setNewAgencyCity] = useState('Medellín');
  const [newAgencySupervisor, setNewAgencySupervisor] = useState('');
  const [newAgencyEmail, setNewAgencyEmail] = useState('');
  const [newAgencyPhone, setNewAgencyPhone] = useState('');

  // 360 Tracking Tab States
  const [trackingSearch, setTrackingSearch] = useState('');
  const [trackingFieldFilter, setTrackingFieldFilter] = useState<string>('ALL');
  const [trackingTeacherFilter, setTrackingTeacherFilter] = useState<string>('ALL');

  // Editing agency inline state
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editAgencyText, setEditAgencyText] = useState('');
  const [editFieldText, setEditFieldText] = useState('');

  const handleCreateTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    onAddTeacher({
      name: newName.trim(),
      email: newEmail.trim(),
      department: newDept,
      role: newRole,
      status: 'ACTIVO',
      mfaEnabled: true,
      lastLogin: 'Nunca (Invitado)',
      avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
      assignedStudentIds: []
    });

    onAddAuditLog(
      'NUEVO_DOCENTE_INVITADO',
      'ACCESO',
      `Coordinador agregó al docente ${newName} (${newEmail}) con rol ${newRole}.`,
      'INFO'
    );

    setNewName('');
    setNewEmail('');
    setShowAddModal(false);
  };

  const handleCreateAgency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgencyName.trim()) return;

    if (onAddAgency) {
      onAddAgency({
        name: newAgencyName.trim(),
        psychologyField: newAgencyField,
        address: newAgencyAddress.trim() || 'Medellín, Antioquia',
        city: newAgencyCity.trim() || 'Medellín',
        externalSupervisor: newAgencySupervisor.trim() || 'Por asignar',
        contactEmail: newAgencyEmail.trim() || 'contacto@agencia.edu.co',
        phone: newAgencyPhone.trim() || '(604) 448 7666',
        semester: activeSemester,
        agreementSignedDate: newAgencySignedDate || undefined,
        agreementEndDate: newAgencyEndDate || undefined,
        hasSignedDocument: newAgencyHasDoc,
        agreementDocumentName: newAgencyHasDoc
          ? (newAgencyDocName.trim() || `Convenio_${newAgencyName.trim().slice(0, 20).replace(/\s+/g, '_')}.pdf`)
          : undefined
      });
    }

    onAddAuditLog(
      'NUEVA_AGENCIA_PRACTICA_REGISTRADA',
      'ACCESO',
      `Coordinación dio de alta la agencia "${newAgencyName.trim()}" en el ámbito "${newAgencyField}".`,
      'INFO'
    );

    setNewAgencyName('');
    setNewAgencyAddress('');
    setNewAgencySupervisor('');
    setNewAgencyEmail('');
    setNewAgencyPhone('');
    setNewAgencySignedDate('');
    setNewAgencyEndDate('');
    setNewAgencyHasDoc(false);
    setNewAgencyDocName('');
    setShowAddAgencyModal(false);
  };

  const handleSaveAgency = (studentId: string) => {
    if (onUpdateStudentAgency) {
      onUpdateStudentAgency(studentId, editAgencyText, editFieldText);
      onAddAuditLog(
        'ACTUALIZACION_AGENCIA_PRACTICA',
        'ACCESO',
        `Coordinador actualizó la agencia a "${editAgencyText}" (${editFieldText}) para el estudiante ID ${studentId}.`
      );
    }
    setEditingStudentId(null);
  };

  const handleStartEditAgency = (student: Student) => {
    setEditingStudentId(student.id);
    setEditAgencyText(student.agency);
    setEditFieldText(student.psychologyField || student.agencyField || 'Clínica');
  };

  const openCreateStudentModal = () => {
    setEditingStudentRecordId(null);
    setStuFirstName('');
    setStuLastName('');
    setStuDocNumber('');
    setStuPhone('');
    setStuEmail('');
    setStuEps('');
    setStuArl('');
    setStuAgency(agencies[0]?.name || '');
    setStuTeacherId(teachers.find((t) => t.role === 'DOCENTE_EVALUADOR')?.id || teachers[0]?.id || '');
    setStuPracticeLevel('NIVEL_1');
    setStuAdvancesToLevel2(false);
    setStuIsDeferred(false);
    setStuDeferralReason('');
    setStuFormError(null);
    setShowStudentFormModal(true);
  };

  const openEditStudentModal = (st: Student) => {
    const { firstName, lastName } = splitStudentFullName(st);
    setEditingStudentRecordId(st.id);
    setStuFirstName(firstName);
    setStuLastName(lastName);
    setStuDocNumber(st.docNumber || st.documentNumber || '');
    setStuPhone(st.phone || '');
    setStuEmail(st.email || '');
    setStuEps(st.eps || '');
    setStuArl(st.arl || '');
    setStuAgency(st.agency || agencies[0]?.name || '');
    setStuTeacherId(st.assignedTeacherId || teachers[0]?.id || '');
    setStuPracticeLevel(st.practiceLevel || 'NIVEL_1');
    setStuAdvancesToLevel2(Boolean(st.advancesToLevel2));
    setStuIsDeferred(Boolean(st.isDeferred));
    setStuDeferralReason(st.deferralReason || '');
    setStuFormError(null);
    setShowStudentFormModal(true);
  };

  const handleSubmitStudentForm = (e: React.FormEvent) => {
    e.preventDefault();
    setStuFormError(null);

    const validation = validateStudentCharacterization({
      firstName: stuFirstName,
      lastName: stuLastName,
      phone: stuPhone,
      email: stuEmail,
      eps: stuEps,
      arl: stuArl,
      practiceLevel: stuPracticeLevel,
      isDeferred: stuIsDeferred,
      deferralReason: stuDeferralReason
    });

    if (!validation.valid) {
      setStuFormError(validation.message || 'Verifica los campos obligatorios.');
      return;
    }

    const matchedAgency = agencies.find(
      (a) => a.name.toLowerCase().trim() === stuAgency.toLowerCase().trim()
    );
    const matchedTeacher = teachers.find((t) => t.id === stuTeacherId);
    const fullName = `${stuFirstName.trim()} ${stuLastName.trim()}`.trim();

    const payload: Partial<Student> = {
      firstName: stuFirstName.trim(),
      lastName: stuLastName.trim(),
      name: fullName,
      docType: 'CC',
      docNumber: stuDocNumber.trim() || undefined,
      phone: stuPhone.trim(),
      email: stuEmail.trim().toLowerCase(),
      eps: stuEps.trim(),
      arl: stuArl.trim(),
      agency: stuAgency.trim() || 'Por asignar',
      psychologyField: matchedAgency?.psychologyField || 'Clínica',
      agencyField: matchedAgency?.psychologyField || 'Clínica',
      assignedTeacherId: stuTeacherId || undefined,
      supervisor: matchedTeacher?.name || 'Por asignar',
      practiceLevel: stuPracticeLevel,
      advancesToLevel2: stuPracticeLevel === 'NIVEL_1' && !stuIsDeferred ? stuAdvancesToLevel2 : false,
      isDeferred: stuIsDeferred,
      deferralReason: stuIsDeferred ? stuDeferralReason.trim() : '',
      semester: activeSemester
    };

    if (editingStudentRecordId) {
      if (onUpdateStudent) {
        const ok = onUpdateStudent(editingStudentRecordId, payload);
        if (!ok) return;
      }
    } else if (onAddStudent) {
      const ok = onAddStudent({
        ...(payload as Omit<Student, 'id'>),
        code: `PSI-${activeSemester.split('-')[0] || '2026'}-${String(students.length + 1).padStart(3, '0')}`
      });
      if (!ok) return;
    }

    setShowStudentFormModal(false);
  };

  // Filtered students for Directorio de Estudiantes table (busca por nombre, cédula, agencia, EPS, ARL y docente)
  const filteredStudents = students.filter((s) => {
    const level = s.practiceLevel || 'NIVEL_1';
    const matchesFlow =
      studentFlowFilter === 'ALL' ||
      (studentFlowFilter === 'NIVEL_1' && level === 'NIVEL_1') ||
      (studentFlowFilter === 'NIVEL_2' && level === 'NIVEL_2') ||
      (studentFlowFilter === 'ADVANCES' && level === 'NIVEL_1' && Boolean(s.advancesToLevel2) && !s.isDeferred) ||
      (studentFlowFilter === 'DEFERRED' && Boolean(s.isDeferred));
    const q = assignmentSearch.trim().toLowerCase();
    if (!q) return matchesFlow;
    const advisor = teachers.find((t) => t.id === s.assignedTeacherId);
    const matchesSearch =
      s.name.toLowerCase().includes(q) ||
      (s.docNumber && s.docNumber.toLowerCase().includes(q)) ||
      (s.documentNumber && s.documentNumber.toLowerCase().includes(q)) ||
      s.agency.toLowerCase().includes(q) ||
      (s.eps && s.eps.toLowerCase().includes(q)) ||
      (s.arl && s.arl.toLowerCase().includes(q)) ||
      (advisor?.name && advisor.name.toLowerCase().includes(q)) ||
      (s.supervisor && s.supervisor.toLowerCase().includes(q)) ||
      s.email.toLowerCase().includes(q);
    return matchesFlow && matchesSearch;
  });

  // Filtered agencies for agencies tab
  const filteredAgencies = agencies.filter((ag) => {
    const matchesField = agencyFieldFilter === 'ALL' || ag.psychologyField === agencyFieldFilter;
    const matchesSearch =
      ag.name.toLowerCase().includes(agencySearch.toLowerCase()) ||
      ag.city?.toLowerCase().includes(agencySearch.toLowerCase()) ||
      ag.externalSupervisor?.toLowerCase().includes(agencySearch.toLowerCase()) ||
      ag.contactEmail?.toLowerCase().includes(agencySearch.toLowerCase());
    return matchesField && matchesSearch;
  });

  const totalAgencyPages = Math.max(1, Math.ceil(filteredAgencies.length / agencyPageSize));
  const safeAgencyPage = Math.min(agencyPage, totalAgencyPages);
  const agencyStartIdx = (safeAgencyPage - 1) * agencyPageSize;
  const paginatedAgencies = filteredAgencies.slice(agencyStartIdx, agencyStartIdx + agencyPageSize);

  const getAgreementStatus = (endDate?: string) => {
    if (!endDate) {
      return {
        daysRemaining: null as number | null,
        status: 'NO_DATE' as const,
        label: 'Sin fecha registrada',
        badgeClass: 'bg-slate-100 text-slate-600 border-slate-200'
      };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(`${endDate}T00:00:00`);
    const diffDays = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) {
      return {
        daysRemaining: diffDays,
        status: 'EXPIRED' as const,
        label: `Vencido hace ${Math.abs(diffDays)} día(s)`,
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-300'
      };
    }
    if (diffDays <= 45) {
      return {
        daysRemaining: diffDays,
        status: 'EXPIRING_SOON' as const,
        label: `Por vencer en ${diffDays} día(s)`,
        badgeClass: 'bg-[#fef5e6] text-[#9a5b00] border-[#f39200]/50'
      };
    }
    return {
      daysRemaining: diffDays,
      status: 'VALID' as const,
      label: `Vigente (${diffDays} días restantes)`,
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    };
  };

  // Filtered students for Consolidado de Prácticas tab (busca por estudiante, cédula, docente o agencia)
  const filtered360Students = students.filter((s) => {
    const matchesField =
      trackingFieldFilter === 'ALL' || (s.psychologyField || s.agencyField) === trackingFieldFilter;
    const q = trackingSearch.trim().toLowerCase();
    if (!q) return matchesField;
    const teacher = teachers.find((t) => t.id === s.assignedTeacherId) || teachers[0];
    const matchesSearch =
      s.name.toLowerCase().includes(q) ||
      (teacher?.name && teacher.name.toLowerCase().includes(q)) ||
      (s.docNumber && s.docNumber.toLowerCase().includes(q)) ||
      (s.documentNumber && s.documentNumber.toLowerCase().includes(q)) ||
      s.agency.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q);
    return matchesField && matchesSearch;
  });

  // Exportación nativa .xlsx de la trazabilidad 360° (respeta los filtros aplicados en pantalla)
  const handleExportTracking360Excel = () => {
    exportTracking360ToExcel(filtered360Students, teachers, agencies, {
      academicTerm: activeSemester
    });

    onAddAuditLog(
      'EXPORTACION_TRAZABILIDAD_360_EXCEL',
      'EXPORTACION',
      `Coordinación descargó la planilla de trazabilidad 360° en .xlsx estructurado con ${filtered360Students.length} registros del período ${activeSemester}.`
    );
  };

  // Export assignments CSV
  const handleExportAssignmentsCSV = () => {
    const headers = ['Codigo', 'Estudiante', 'Correo', 'Agencia_Practica', 'Campo_Psicologia', 'Docente_Asignado', 'Correo_Docente'];
    const rows = students.map((s) => {
      const teacher = teachers.find((t) => t.id === s.assignedTeacherId) || teachers[0];
      return [
        s.code,
        `"${s.name}"`,
        s.email,
        `"${s.agency}"`,
        `"${s.psychologyField || s.agencyField || 'Clínica'}"`,
        `"${teacher.name}"`,
        teacher.email
      ];
    });

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Asignaciones_Docentes_Estudiantes_Agencias_FlowRubrics_${activeSemester}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    onAddAuditLog(
      'EXPORTACION_ASIGNACIONES_CSV',
      'EXPORTACION',
      'Coordinador exportó la matriz oficial de asignaciones (Docentes ↔ Estudiantes ↔ Agencias) de Rúbrica de Prácticas.'
    );
  };

  return (
    <div className="w-full flex flex-col gap-3 lg:h-[calc(100dvh-8.5rem)] lg:overflow-hidden">
      {/* Compact Top Banner (Solo Título + Cohorte + Dropdown Acciones) */}
      <div className="shrink-0 bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap min-w-0">
          <Users className="w-5 h-5 text-[#007b99] shrink-0" />
          <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
            Gestión de Docentes, Practicantes y Agencias de Práctica
          </h1>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#fef5e6] text-[#9a5b00] font-bold border border-[#f39200]/40 shrink-0">
            Cohorte {activeSemester}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowHeaderActionsMenu((prev) => !prev)}
              aria-expanded={showHeaderActionsMenu}
              aria-haspopup="menu"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              <UploadCloud className="w-3.5 h-3.5 text-[#007b99]" />
              <span>Importar / Exportar</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {showHeaderActionsMenu && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setShowHeaderActionsMenu(false)} />
                <div
                  role="menu"
                  className="absolute right-0 mt-1.5 w-64 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-30"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowHeaderActionsMenu(false);
                      setShowBulkImportModal(true);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <UploadCloud className="w-4 h-4 text-[#007b99]" />
                    <span>Carga Masiva (Excel / Word / PDF)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowHeaderActionsMenu(false);
                      handleExportAssignmentsCSV();
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                    <span>Exportar CSV</span>
                  </button>

                  <div className="my-1.5 border-t border-slate-100" />
                  <p className="px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Plantillas Carga Masiva (.xlsx)
                  </p>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowHeaderActionsMenu(false);
                      downloadStudentsImportTemplate();
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-[#e6f4f7] hover:text-[#007b99] flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#007b99]" />
                    <span>Plantilla Estudiantes (.xlsx)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowHeaderActionsMenu(false);
                      downloadTeachersImportTemplate();
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-[#e6f4f7] hover:text-[#007b99] flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#007b99]" />
                    <span>Plantilla Docentes (.xlsx)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowHeaderActionsMenu(false);
                      downloadAgenciesImportTemplate();
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-[#e6f4f7] hover:text-[#007b99] flex items-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#007b99]" />
                    <span>Plantilla Agencias (.xlsx)</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Fixed Sub-Navigation Tabs */}
      <div className="shrink-0 flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setSubTab('TRACKING_360')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            subTab === 'TRACKING_360'
              ? 'bg-[#007b99] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Network className="w-4 h-4" />
          <span>Consolidado de Prácticas</span>
          <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold ${
            subTab === 'TRACKING_360' ? 'bg-white text-[#007b99]' : 'bg-[#e6f4f7] text-[#007b99]'
          }`}>
            100%
          </span>
        </button>

        <button
          onClick={() => setSubTab('ASSIGNMENTS')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            subTab === 'ASSIGNMENTS'
              ? 'bg-[#007b99] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Directorio de Estudiantes</span>
          <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold ${
            subTab === 'ASSIGNMENTS' ? 'bg-white text-[#007b99]' : 'bg-slate-200 text-slate-700'
          }`}>
            {students.length}
          </span>
        </button>

        <button
          onClick={() => setSubTab('TEACHERS')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            subTab === 'TEACHERS'
              ? 'bg-[#007b99] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Directorio de Docentes</span>
          <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold ${
            subTab === 'TEACHERS' ? 'bg-white text-[#007b99]' : 'bg-slate-200 text-slate-700'
          }`}>
            {teachers.length}
          </span>
        </button>

        <button
          onClick={() => setSubTab('AGENCIES')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            subTab === 'AGENCIES'
              ? 'bg-[#007b99] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Agencias de Práctica</span>
          <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold ${
            subTab === 'AGENCIES' ? 'bg-white text-[#007b99]' : 'bg-slate-200 text-slate-700'
          }`}>
            {agencies.length}
          </span>
        </button>
      </div>

      {/* SUB-VIEW 1: DIRECTORIO DE ESTUDIANTES Y CARACTERIZACIÓN */}
      {subTab === 'ASSIGNMENTS' && (
        <div className="flex-1 min-h-0 flex flex-col gap-3">
          {/* Fixed Search & Filter Controls Bar */}
          <div className="shrink-0 bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 flex-1 flex-wrap sm:flex-nowrap">
              <div className="relative flex-1 min-w-[240px] max-w-lg">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Buscar por nombre, cédula, agencia, EPS, ARL o docente..."
                  value={assignmentSearch}
                  onChange={(e) => setAssignmentSearch(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 focus:outline-hidden focus:border-[#007b99]"
                />
              </div>

              <select
                value={studentFlowFilter}
                onChange={(e) => setStudentFlowFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 cursor-pointer"
              >
                <option value="ALL">Todos los niveles y estados</option>
                <option value="NIVEL_1">Nivel 1</option>
                <option value="NIVEL_2">Nivel 2</option>
                <option value="ADVANCES">Avanza a Nivel 2</option>
                <option value="DEFERRED">Aplazados</option>
              </select>
            </div>

            {isCoordinator && (
              <button
                type="button"
                onClick={openCreateStudentModal}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Registrar Estudiante</span>
              </button>
            )}
          </div>

          {/* Students Directory Table (Scrollable container only) */}
          <div className="flex-1 min-h-0 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
            <div className="flex-1 min-h-0 overflow-x-auto overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 z-10 bg-slate-50 shadow-2xs">
                  <tr className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                    <th className="p-3 w-10 text-center">#</th>
                    <th className="p-3">Estudiante y Correo Institucional</th>
                    <th className="p-3">Nivel y Flujo Semestral</th>
                    <th className="p-3">Agencia de Práctica</th>
                    <th className="p-3">Asesor Asignado</th>
                    <th className="p-3 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        No se hallaron estudiantes con los filtros seleccionados.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((s, idx) => {
                      const assignedTeacher = teachers.find((t) => t.id === s.assignedTeacherId);
                      const level = s.practiceLevel || 'NIVEL_1';
                      const pInfo = getPsychologyFieldInfo(s.psychologyField || s.agencyField);

                      return (
                        <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="p-3 text-center text-[#848585] font-mono tabular-nums-cell">{idx + 1}</td>

                          {/* Student Info & Highlighted Institutional Email */}
                          <td className="p-3">
                            <span className="font-bold text-slate-900 block">{s.name}</span>
                            <div className="flex items-center gap-2 text-[11px] text-[#848585] mt-0.5 flex-wrap">
                              <span className="font-mono">{s.docType || 'CC'}: {s.docNumber || 'Sin registro'}</span>
                              {s.phone && (
                                <>
                                  <span>•</span>
                                  <span>{s.phone}</span>
                                </>
                              )}
                            </div>
                            <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#e6f4f7] border border-[#007b99]/30 text-[#006077] text-[11px] font-bold">
                              <Mail className="w-3 h-3 text-[#007b99] shrink-0" />
                              <span>{s.email}</span>
                            </div>
                          </td>

                          {/* Practice Level & Semester Flow Badges */}
                          <td className="p-3">
                            <div className="flex flex-col items-start gap-1">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                  level === 'NIVEL_2'
                                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                    : 'bg-slate-100 text-slate-800 border-slate-300'
                                }`}
                              >
                                {level === 'NIVEL_2' ? 'Nivel 2' : 'Nivel 1'}
                              </span>

                              {level === 'NIVEL_1' && s.advancesToLevel2 && !s.isDeferred && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white shadow-2xs">
                                  <ArrowUpRight className="w-3 h-3" />
                                  <span>Avanza a Nivel 2</span>
                                </span>
                              )}

                              {s.isDeferred && (
                                <span
                                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#fef5e6] text-[#9a5b00] border border-[#f39200]/50"
                                  title={s.deferralReason || 'Práctica aplazada'}
                                >
                                  <PauseCircle className="w-3 h-3 text-[#f39200]" />
                                  <span>Aplaza práctica</span>
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Agency & Field */}
                          <td className="p-3">
                            <span className="font-semibold text-slate-900 block max-w-xs">{s.agency}</span>
                            <div className="mt-0.5">
                              <span
                                title={pInfo.description}
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold border ${pInfo.badgeBg} ${pInfo.badgeText} ${pInfo.borderColor}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${pInfo.dotColor}`} />
                                {pInfo.label}
                              </span>
                            </div>
                          </td>

                          {/* Assigned Advisor (solo lectura en tabla; se modifica desde Editar) */}
                          <td className="p-3">
                            <span className="font-semibold text-slate-800">
                              {assignedTeacher?.name || s.supervisor || 'Por asignar'}
                            </span>
                          </td>

                          {/* Actions: Ver ficha + Editar */}
                          <td className="p-3 text-center">
                            <div className="inline-flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedStudentForDetail(s)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#e6f4f7] hover:bg-[#d5eef3] text-[#007b99] font-semibold border border-[#007b99]/30 transition-colors cursor-pointer whitespace-nowrap"
                                title="Ver ficha completa de caracterización"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Ver ficha</span>
                              </button>
                              {isCoordinator && (
                                <button
                                  type="button"
                                  onClick={() => openEditStudentModal(s)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold transition-colors cursor-pointer whitespace-nowrap"
                                  title="Editar ficha y asignación administrativa"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                  <span>Editar</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: DIRECTORIO DE DOCENTES */}
      {subTab === 'TEACHERS' && (() => {
        const filteredTeachers = teachers.filter((t) => {
          if (t.role === 'ESTUDIANTE') return false;
          const q = teacherSearch.trim().toLowerCase();
          if (!q) return true;
          return (
            t.name.toLowerCase().includes(q) ||
            t.email.toLowerCase().includes(q) ||
            (t.department && t.department.toLowerCase().includes(q))
          );
        });

        return (
          <div className="flex-1 min-h-0 flex flex-col gap-3">
            {/* Fixed Search Bar + Registrar Docente Button */}
            <div className="shrink-0 bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="relative flex-1 max-w-lg">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Buscar docente por nombre, correo o departamento..."
                  value={teacherSearch}
                  onChange={(e) => setTeacherSearch(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 focus:outline-hidden focus:border-[#007b99]"
                />
              </div>

              {isCoordinator && (
                <button
                  type="button"
                  onClick={() => {
                    setNewRole('DOCENTE_EVALUADOR');
                    setShowAddModal(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer shrink-0"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Registrar Docente</span>
                </button>
              )}
            </div>

            <div className="flex-1 min-h-0 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
              <div className="flex-1 min-h-0 overflow-x-auto overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="sticky top-0 z-10 bg-slate-50 shadow-2xs">
                    <tr className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                      <th className="p-3 w-10 text-center">#</th>
                      <th className="p-3">Docente</th>
                      <th className="p-3">Rol Asignado</th>
                      <th className="p-3">Estado</th>
                      <th className="p-3">Seguridad</th>
                      <th className="p-3 text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTeachers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-400">
                          No se encontraron docentes con la búsqueda ingresada.
                        </td>
                      </tr>
                    ) : (
                      filteredTeachers.map((t, idx) => (
                        <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="p-3 text-center text-[#848585] font-mono tabular-nums-cell">{idx + 1}</td>

                          {/* Teacher Info */}
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={t.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'}
                                alt={t.name}
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80';
                                }}
                                className="w-9 h-9 rounded-full object-cover ring-1 ring-slate-200"
                              />
                              <div>
                                <span className="font-bold text-slate-900 block">{t.name}</span>
                                <span className="text-[11px] text-[#848585] block">{t.email}</span>
                              </div>
                            </div>
                          </td>

                          {/* Rol Asignado: Solo Docente asesor */}
                          <td className="p-3">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/30">
                              Docente asesor
                            </span>
                          </td>

                          {/* Status Toggle */}
                          <td className="p-3">
                            <button
                              onClick={() => onToggleTeacherStatus(t.id)}
                              className={`text-[10px] font-bold px-2.5 py-1 rounded-full border cursor-pointer transition-colors ${
                                t.status === 'ACTIVO'
                                  ? 'bg-[#e6f4f7] text-[#007b99] border-[#007b99]/30'
                                  : 'bg-slate-100 text-slate-600 border-slate-300'
                              }`}
                            >
                              {t.status}
                            </button>
                          </td>

                          {/* Security Info */}
                          <td className="p-3">
                            <div className="flex items-center gap-1.5 text-[#007b99] font-medium text-[11px]">
                              <KeyRound className="w-3.5 h-3.5" />
                              <span>MFA Activo</span>
                            </div>
                          </td>

                          {/* Delete Option */}
                          <td className="p-3 text-center">
                            {t.role !== 'COORDINADOR' && (
                              <button
                                onClick={() => onDeleteTeacher(t.id)}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                                title="Eliminar docente"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      })()}

      {/* SUB-VIEW 3: DIRECTORIO DE AGENCIAS DE PRÁCTICA */}
      {subTab === 'AGENCIES' && (
        <div className="flex-1 min-h-0 flex flex-col gap-3">
          {/* Controls Bar */}
          <div className="shrink-0 bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 flex-1 flex-wrap sm:flex-nowrap">
              <div className="relative flex-1 min-w-[220px] max-w-lg">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Buscar por agencia, ámbito, asesor, ciudad o correo..."
                  value={agencySearch}
                  onChange={(e) => {
                    setAgencySearch(e.target.value);
                    setAgencyPage(1);
                  }}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 focus:outline-hidden focus:border-[#007b99]"
                />
              </div>

              <select
                value={agencyFieldFilter}
                onChange={(e) => {
                  setAgencyFieldFilter(e.target.value);
                  setAgencyPage(1);
                }}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 cursor-pointer focus:outline-hidden focus:border-[#007b99]"
              >
                <option value="ALL">Todos los Ámbitos ({agencies.length})</option>
                {PSYCHOLOGY_FIELDS.map((f) => (
                  <option key={f.id} value={f.id}>{f.label}</option>
                ))}
              </select>
            </div>

            {isCoordinator && (
              <button
                type="button"
                onClick={() => setShowAddAgencyModal(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Registrar Agencia</span>
              </button>
            )}
          </div>

          {/* Agencies Table (Scrollable container + Pagination) */}
          <div className="flex-1 min-h-0 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
            <div className="flex-1 min-h-0 overflow-x-auto overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 z-10 bg-slate-50 shadow-2xs">
                  <tr className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                    <th className="p-3 w-10 text-center">#</th>
                    <th className="p-3">Agencia de Práctica</th>
                    <th className="p-3">Ámbito de Psicología</th>
                    <th className="p-3">Ubicación & Sede</th>
                    <th className="p-3">Asesor Organizacional</th>
                    <th className="p-3">Contacto Institucional</th>
                    <th className="p-3">Practicantes Asignados</th>
                    <th className="p-3 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedAgencies.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-500">
                        No se encontraron agencias de práctica con los filtros seleccionados.
                      </td>
                    </tr>
                  ) : (
                    paginatedAgencies.map((agency, idx) => {
                      const rowNumber = agencyStartIdx + idx + 1;
                      const fieldInfo = getPsychologyFieldInfo(agency.psychologyField);
                      // Students matching this agency
                      const assignedStudents = students.filter(
                        (s) =>
                          s.agency?.toLowerCase().trim() === agency.name.toLowerCase().trim() ||
                          agency.name.toLowerCase().includes(s.agency?.toLowerCase().trim() || '---')
                      );

                      return (
                        <tr key={agency.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="p-3 text-center text-[#848585] font-mono tabular-nums-cell">{rowNumber}</td>

                          {/* Agency Name */}
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-[#e6f4f7] text-[#007b99] flex items-center justify-center shrink-0">
                                <Building className="w-4 h-4" />
                              </div>
                              <div>
                                <span className="font-bold text-slate-900 block">{agency.name}</span>
                                <span className="text-[10px] text-[#848585]">Semestre: {agency.semester || activeSemester}</span>
                              </div>
                            </div>
                          </td>

                          {/* Psychology Field */}
                          <td className="p-3">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${fieldInfo.badgeBg} ${fieldInfo.badgeText} ${fieldInfo.borderColor}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${fieldInfo.dotColor}`} />
                              {fieldInfo.label}
                            </span>
                          </td>

                          {/* Location */}
                          <td className="p-3">
                            <div className="flex items-start gap-1 text-slate-700">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                              <div>
                                <span className="block font-medium">{agency.city || 'Medellín'}</span>
                                <span className="text-[10px] text-[#848585] block">{agency.address || 'Sede Principal'}</span>
                              </div>
                            </div>
                          </td>

                          {/* External Supervisor */}
                          <td className="p-3">
                            <span className="font-medium text-slate-800 block">
                              {agency.externalSupervisor || 'Por asignar'}
                            </span>
                            <span className="text-[10px] text-[#848585]">Asesor de Práctica</span>
                          </td>

                          {/* Contact Info */}
                          <td className="p-3">
                            <div className="space-y-0.5">
                              {agency.contactEmail && (
                                <div className="flex items-center gap-1 text-[11px] text-slate-600">
                                  <Mail className="w-3 h-3 text-slate-400" />
                                  <span>{agency.contactEmail}</span>
                                </div>
                              )}
                              {agency.phone && (
                                <div className="flex items-center gap-1 text-[10px] text-[#848585]">
                                  <Phone className="w-3 h-3 text-slate-400" />
                                  <span>{agency.phone}</span>
                                </div>
                              )}
                            </div>
                          </td>

                          {/* Assigned Students */}
                          <td className="p-3">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 font-bold text-slate-700 text-[11px]">
                                {assignedStudents.length} en rotación
                              </span>
                              {assignedStudents.slice(0, 2).map((st) => (
                                <span key={st.id} className="text-[10px] text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded-sm" title={`${st.name} (${st.code})`}>
                                  {st.name.split(' ')[0]}
                                </span>
                              ))}
                              {assignedStudents.length > 2 && (
                                <span className="text-[10px] text-[#007b99] font-bold">
                                  +{assignedStudents.length - 2} más
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="p-3 text-center">
                            <div className="inline-flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedAgencyForDetail(agency)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#e6f4f7] hover:bg-[#d5eef3] text-[#007b99] font-semibold border border-[#007b99]/30 transition-colors cursor-pointer whitespace-nowrap"
                                title="Ver ficha completa del convenio y documento"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Ver ficha</span>
                              </button>
                              {onDeleteAgency && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteAgency(agency.id)}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                                  title="Eliminar agencia"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="px-4 py-3 bg-slate-50/80 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3 text-slate-600">
                <span className="tabular-nums-cell">
                  Mostrando{' '}
                  <strong>{filteredAgencies.length === 0 ? 0 : agencyStartIdx + 1}</strong>–
                  <strong>{Math.min(agencyStartIdx + agencyPageSize, filteredAgencies.length)}</strong> de{' '}
                  <strong>{filteredAgencies.length}</strong> agencias
                </span>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-slate-500">Por página:</span>
                  <select
                    value={agencyPageSize}
                    onChange={(e) => {
                      setAgencyPageSize(Number(e.target.value));
                      setAgencyPage(1);
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <option value={6}>6</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                </label>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeAgencyPage <= 1}
                  onClick={() => setAgencyPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Anterior</span>
                </button>
                {Array.from({ length: totalAgencyPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setAgencyPage(pageNum)}
                    className={`w-7 h-7 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums-cell ${
                      pageNum === safeAgencyPage
                        ? 'bg-[#007b99] text-white shadow-xs'
                        : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safeAgencyPage >= totalAgencyPages}
                  onClick={() => setAgencyPage((p) => Math.min(totalAgencyPages, p + 1))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-semibold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>Siguiente</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 4: CONSOLIDADO DE PRÁCTICAS */}
      {subTab === 'TRACKING_360' && (
        <div className="flex-1 min-h-0 flex flex-col gap-3">
          {/* Compact KPIs + Ámbitos & Controls Strip */}
          <div className="shrink-0 bg-white rounded-2xl border border-slate-200 px-4 py-3 shadow-xs space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold tabular-nums-cell">
                  Practicantes: <strong className="text-slate-900">{students.length}</strong>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#e6f4f7] text-[#007b99] font-semibold tabular-nums-cell">
                  Docentes: <strong>{teachers.length}</strong>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#fef5e6] text-[#9a5b00] font-semibold tabular-nums-cell">
                  Agencias: <strong>{agencies.length}</strong>
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold tabular-nums-cell">
                  Cobertura: <strong>100%</strong>
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {PSYCHOLOGY_FIELDS.map((f) => {
                  const count = students.filter((s) => (s.psychologyField || s.agencyField) === f.id).length;
                  return (
                    <button
                      key={f.id}
                      onClick={() => setTrackingFieldFilter(trackingFieldFilter === f.id ? 'ALL' : f.id)}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                        trackingFieldFilter === f.id
                          ? `ring-2 ring-[#007b99] shadow-xs ${f.badgeBg} ${f.badgeText} ${f.borderColor}`
                          : `${f.badgeBg} ${f.badgeText} ${f.borderColor} hover:brightness-95`
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${f.dotColor}`} />
                      <span>{f.label}</span>
                      <span className="font-mono text-[10px] opacity-80">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="relative flex-1 max-w-lg">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2" />
                <input
                  type="text"
                  placeholder="Buscar por estudiante, cédula, docente o agencia..."
                  value={trackingSearch}
                  onChange={(e) => setTrackingSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <span className="text-xs text-[#848585] font-semibold tabular-nums-cell">
                  {filtered360Students.length} / {students.length} registros
                </span>
                <button
                  onClick={handleExportTracking360Excel}
                  disabled={filtered360Students.length === 0}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Descargar consolidado visible (con filtros aplicados) en Excel .xlsx"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Descargar .xlsx</span>
                </button>
              </div>
            </div>
          </div>

          {/* Consolidado de Prácticas Table (Scrollable container only) */}
          <div className="flex-1 min-h-0 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col">
            <div className="flex-1 min-h-0 overflow-x-auto overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 z-10 bg-slate-50 shadow-2xs">
                  <tr className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                    <th className="p-3 w-10 text-center">#</th>
                    <th className="p-3">Practicante (Estudiante)</th>
                    <th className="p-3">Ámbito de la Psicología</th>
                    <th className="p-3">Agencia de Práctica</th>
                    <th className="p-3">Docente Evaluador Asignado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered360Students.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        No se encontraron registros en el consolidado con los filtros aplicados.
                      </td>
                    </tr>
                  ) : (
                    filtered360Students.map((st, idx) => {
                      const teacher = teachers.find((t) => t.id === st.assignedTeacherId) || teachers[0];
                      const field = (st.psychologyField || st.agencyField || 'Clínica') as PsychologyField;
                      const fieldInfo = getPsychologyFieldInfo(field);

                      return (
                        <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="p-3 text-center text-[#848585] font-mono tabular-nums-cell">{idx + 1}</td>

                          {/* Student Info (Nombre + Cédula, sin correo ni código) */}
                          <td className="p-3">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={st.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                                alt={st.name}
                                className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
                              />
                              <div>
                                <span className="font-bold text-slate-900 block">{st.name}</span>
                                <span className="text-[11px] font-mono font-semibold text-slate-600 tabular-nums-cell block">
                                  {st.docType || 'CC'}: {st.docNumber || st.documentNumber || 'Sin cédula'}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Psychology Field */}
                          <td className="p-3">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${fieldInfo.badgeBg} ${fieldInfo.badgeText} ${fieldInfo.borderColor}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${fieldInfo.dotColor}`} />
                              {fieldInfo.label}
                            </span>
                          </td>

                          {/* Agency */}
                          <td className="p-3">
                            <div className="flex items-start gap-1.5">
                              <Building className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold text-slate-800 block">{st.agency}</span>
                                <span className="text-[10px] text-[#848585] block">
                                  {st.agencyField ? `Área: ${st.agencyField}` : 'Sede de Rotación'}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Assigned Teacher (Solo nombre, sin título ni correo) */}
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <img
                                src={teacher?.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'}
                                alt={teacher?.name}
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80';
                                }}
                                className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
                              />
                              <span className="font-semibold text-slate-900 block">
                                {teacher?.name?.replace(/^(Dra?\.?|Mg\.?|Mgs\.?|Esp\.?|Ph\.?D\.?|Lic\.?|Soc\.?)\s+/i, '')}
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add New Teacher */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="w-10 h-10 rounded-xl bg-[#e6f4f7] text-[#007b99] flex items-center justify-center">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Registrar Docente Asesor</h3>
                <p className="text-[11px] text-[#848585]">Rúbrica de prácticas • Rol: Docente asesor</p>
              </div>
            </div>

            <form onSubmit={handleCreateTeacher} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nombre Completo:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Fernando Montoya..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Correo Electrónico Institucional:</label>
                <input
                  type="email"
                  required
                  placeholder="docente@amigo.edu.co"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Rol Asignado:</label>
                <div className="p-2 rounded-lg border border-slate-200 bg-slate-50 text-[#007b99] font-bold">
                  Docente asesor
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Fecha Firma Convenio:</label>
                  <input
                    type="date"
                    value={newAgencySignedDate}
                    onChange={(e) => setNewAgencySignedDate(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Fecha Vencimiento:</label>
                  <input
                    type="date"
                    value={newAgencyEndDate}
                    onChange={(e) => setNewAgencyEndDate(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="flex items-center gap-2 text-slate-700 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newAgencyHasDoc}
                    onChange={(e) => setNewAgencyHasDoc(e.target.checked)}
                    className="w-4 h-4 rounded text-[#007b99]"
                  />
                  <span>Posee documento del convenio firmado adjunto</span>
                </label>
                {newAgencyHasDoc && (
                  <input
                    type="text"
                    placeholder="Nombre del archivo (ej. Convenio_Agencia_2026.pdf)"
                    value={newAgencyDocName}
                    onChange={(e) => setNewAgencyDocName(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:border-[#007b99]"
                  />
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#007b99] hover:bg-[#006077] text-white font-bold cursor-pointer shadow-xs"
                >
                  Invitar al Sistema
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add New Practice Agency */}
      {showAddAgencyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="w-10 h-10 rounded-xl bg-[#e6f4f7] text-[#007b99] flex items-center justify-center">
                <Building className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Registrar Agencia de Práctica</h3>
                <p className="text-[11px] text-[#848585]">Vincular nuevo centro de rotación profesional</p>
              </div>
            </div>

            <form onSubmit={handleCreateAgency} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nombre de la Agencia:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Clínica Las Américas..."
                  value={newAgencyName}
                  onChange={(e) => setNewAgencyName(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Ámbito de la Psicología:</label>
                <select
                  value={newAgencyField}
                  onChange={(e) => setNewAgencyField(e.target.value as PsychologyField)}
                  className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99] cursor-pointer"
                >
                  {PSYCHOLOGY_FIELDS.map((field) => (
                    <option key={field.id} value={field.id}>{field.label}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Ciudad / Municipio:</label>
                  <input
                    type="text"
                    placeholder="Medellín"
                    value={newAgencyCity}
                    onChange={(e) => setNewAgencyCity(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Teléfono:</label>
                  <input
                    type="text"
                    placeholder="(604) 448 7666"
                    value={newAgencyPhone}
                    onChange={(e) => setNewAgencyPhone(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Dirección / Sede:</label>
                <input
                  type="text"
                  placeholder="Calle 64 # 51D - 154"
                  value={newAgencyAddress}
                  onChange={(e) => setNewAgencyAddress(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Asesor Organizacional:</label>
                  <input
                    type="text"
                    placeholder="Dr. Carlos Mendoza"
                    value={newAgencySupervisor}
                    onChange={(e) => setNewAgencySupervisor(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Correo Electrónico:</label>
                  <input
                    type="email"
                    placeholder="practicas@agencia.com"
                    value={newAgencyEmail}
                    onChange={(e) => setNewAgencyEmail(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Fecha Firma Convenio:</label>
                  <input
                    type="date"
                    value={newAgencySignedDate}
                    onChange={(e) => setNewAgencySignedDate(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Fecha Vencimiento:</label>
                  <input
                    type="date"
                    value={newAgencyEndDate}
                    onChange={(e) => setNewAgencyEndDate(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="flex items-center gap-2 text-slate-700 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newAgencyHasDoc}
                    onChange={(e) => setNewAgencyHasDoc(e.target.checked)}
                    className="w-4 h-4 rounded text-[#007b99]"
                  />
                  <span>Posee documento del convenio firmado adjunto</span>
                </label>
                {newAgencyHasDoc && (
                  <input
                    type="text"
                    placeholder="Nombre del archivo (ej. Convenio_Agencia_2026.pdf)"
                    value={newAgencyDocName}
                    onChange={(e) => setNewAgencyDocName(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:border-[#007b99]"
                  />
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddAgencyModal(false)}
                  className="px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#007b99] hover:bg-[#006077] text-white font-bold cursor-pointer shadow-xs"
                >
                  Guardar Agencia
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Ficha de Caracterización del Estudiante */}
      {selectedStudentForDetail && (() => {
        const st = selectedStudentForDetail;
        const { firstName, lastName } = splitStudentFullName(st);
        const advisor = teachers.find((t) => t.id === st.assignedTeacherId);
        const level = st.practiceLevel || 'NIVEL_1';
        const pInfo = getPsychologyFieldInfo(st.psychologyField || st.agencyField);

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="student-detail-title"
              className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            >
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/30 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 id="student-detail-title" className="text-base font-bold text-slate-900">
                      Ficha de Caracterización — {st.name}
                    </h3>
                    <div className="flex items-center gap-2 flex-wrap mt-1">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        level === 'NIVEL_2'
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          : 'bg-slate-100 text-slate-800 border-slate-300'
                      }`}>
                        {level === 'NIVEL_2' ? 'Nivel 2' : 'Nivel 1'}
                      </span>
                      {level === 'NIVEL_1' && st.advancesToLevel2 && !st.isDeferred && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-600 text-white">
                          <ArrowUpRight className="w-3 h-3" />
                          <span>Avanza a Nivel 2</span>
                        </span>
                      )}
                      {st.isDeferred && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#fef5e6] text-[#9a5b00] border border-[#f39200]/50">
                          <PauseCircle className="w-3 h-3 text-[#f39200]" />
                          <span>Práctica Aplazada</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedStudentForDetail(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
                  aria-label="Cerrar ficha"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
                {/* Correo Institucional Destacado */}
                <div className="p-3.5 rounded-xl bg-[#e6f4f7] border border-[#007b99]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#007b99] shrink-0" />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#006077] block">
                        Correo Electrónico Institucional (Medio oficial de envío de rúbricas)
                      </span>
                      <span className="text-sm font-extrabold text-slate-900">{st.email}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white text-[#007b99] border border-[#007b99]/30 self-start sm:self-center">
                    Verificado Institucional
                  </span>
                </div>

                {/* Datos Personales y Seguridad Social */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Datos Personales y Contacto</span>
                    <p className="text-slate-700"><strong>Nombres:</strong> {firstName}</p>
                    <p className="text-slate-700"><strong>Apellidos:</strong> {lastName || '—'}</p>
                    <p className="text-slate-700 font-mono"><strong>Documento:</strong> {st.docType || 'CC'} {st.docNumber || 'Sin registro'}</p>
                    <p className="text-slate-700 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#007b99]" />
                      <span><strong>Teléfono:</strong> {st.phone || 'Sin registrar'}</span>
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Seguridad Social</span>
                    <p className="text-slate-700 flex items-center gap-1.5">
                      <HeartPulse className="w-3.5 h-3.5 text-rose-600" />
                      <span><strong>EPS:</strong> {st.eps || 'Sin registrar'}</span>
                    </p>
                    <p className="text-slate-700 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-emerald-600" />
                      <span><strong>ARL:</strong> {st.arl || 'Sin registrar'}</span>
                    </p>
                  </div>
                </div>

                {/* Asignación Administrativa */}
                <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Asignación Administrativa (Coordinación)</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <span className="text-slate-500 block">Agencia de Práctica</span>
                      <span className="font-bold text-slate-900 block mt-0.5">{st.agency}</span>
                      <span className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${pInfo.badgeBg} ${pInfo.badgeText} ${pInfo.borderColor}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${pInfo.dotColor}`} />
                        {pInfo.label}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Asesor Asignado</span>
                      <span className="font-bold text-slate-900 block mt-0.5">{advisor?.name || st.supervisor || 'Por asignar'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Nivel de Práctica</span>
                      <span className="font-bold text-slate-900 block mt-0.5">
                        {level === 'NIVEL_2' ? 'Nivel 2' : 'Nivel 1'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Aplazamiento si aplica */}
                {st.isDeferred && (
                  <div className="p-4 rounded-xl bg-[#fef5e6] border border-[#f39200]/50 space-y-1">
                    <span className="text-xs font-bold text-[#9a5b00] flex items-center gap-1.5">
                      <PauseCircle className="w-4 h-4 text-[#f39200]" />
                      <span>Aplazamiento de Práctica Registrado</span>
                    </span>
                    <p className="text-slate-800">
                      <strong>Causa del aplazamiento:</strong> {st.deferralReason || 'No especificada.'}
                    </p>
                  </div>
                )}
              </div>

              <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
                {isCoordinator && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = st;
                      setSelectedStudentForDetail(null);
                      openEditStudentModal(target);
                    }}
                    className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Editar Ficha
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedStudentForDetail(null)}
                  className="px-4 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Cerrar Ficha
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal: Registrar / Editar Estudiante y Caracterización */}
      {showStudentFormModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#e6f4f7] text-[#007b99] flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {editingStudentRecordId ? 'Editar Ficha de Caracterización' : 'Registrar Nuevo Estudiante'}
                  </h3>
                  <p className="text-[11px] text-slate-500">Asignación administrativa y validación de correo institucional</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowStudentFormModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitStudentForm} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto text-xs">
              {stuFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2 font-semibold">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{stuFormError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Nombres *</label>
                  <input
                    type="text"
                    required
                    value={stuFirstName}
                    onChange={(e) => setStuFirstName(e.target.value)}
                    placeholder="Ej: Andrea Valentina"
                    className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Apellidos *</label>
                  <input
                    type="text"
                    required
                    value={stuLastName}
                    onChange={(e) => setStuLastName(e.target.value)}
                    placeholder="Ej: Morales Castro"
                    className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Cédula / Documento</label>
                  <input
                    type="text"
                    value={stuDocNumber}
                    onChange={(e) => setStuDocNumber(e.target.value)}
                    placeholder="Ej: 1037648201"
                    className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Teléfono de contacto *</label>
                  <input
                    type="text"
                    required
                    value={stuPhone}
                    onChange={(e) => setStuPhone(e.target.value)}
                    placeholder="Ej: +57 300 412 1020"
                    className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Correo electrónico institucional * <span className="text-[11px] font-normal text-slate-500">(Solo dominios .edu.co / .edu)</span>
                </label>
                <input
                  type="email"
                  required
                  value={stuEmail}
                  onChange={(e) => {
                    setStuEmail(e.target.value);
                    if (stuFormError) setStuFormError(null);
                  }}
                  placeholder="estudiante@amigo.edu.co"
                  className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                />
                {stuEmail.trim() && !validateInstitutionalEmail(stuEmail).valid && (
                  <p className="text-[11px] text-rose-600 font-semibold mt-1">
                    {validateInstitutionalEmail(stuEmail).message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">EPS *</label>
                  <input
                    type="text"
                    required
                    value={stuEps}
                    onChange={(e) => setStuEps(e.target.value)}
                    placeholder="Ej: Sura EPS"
                    className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">ARL *</label>
                  <input
                    type="text"
                    required
                    value={stuArl}
                    onChange={(e) => setStuArl(e.target.value)}
                    placeholder="Ej: ARL Sura"
                    className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                  />
                </div>
              </div>

              {/* Asignación Administrativa */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Asignación Administrativa (Coordinación)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Agencia de práctica</label>
                    <select
                      value={stuAgency}
                      onChange={(e) => setStuAgency(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:border-[#007b99] cursor-pointer"
                    >
                      {agencies.map((ag) => (
                        <option key={ag.id} value={ag.name}>
                          {ag.name}
                        </option>
                      ))}
                      {stuAgency && !agencies.some((ag) => ag.name === stuAgency) && (
                        <option value={stuAgency}>{stuAgency}</option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Asesor asignado</label>
                    <select
                      value={stuTeacherId}
                      onChange={(e) => setStuTeacherId(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:border-[#007b99] cursor-pointer"
                    >
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Nivel de práctica *</label>
                    <select
                      value={stuPracticeLevel}
                      onChange={(e) => {
                        const nextLevel = e.target.value as PracticeLevel;
                        setStuPracticeLevel(nextLevel);
                        if (nextLevel !== 'NIVEL_1') setStuAdvancesToLevel2(false);
                      }}
                      className="w-full p-2 rounded-lg border border-slate-300 bg-white font-semibold focus:outline-hidden focus:border-[#007b99] cursor-pointer"
                    >
                      <option value="NIVEL_1">Nivel 1</option>
                      <option value="NIVEL_2">Nivel 2</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Flujo Semestral */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Flujo Semestral
                </span>

                {stuPracticeLevel === 'NIVEL_1' && (
                  <label className="flex items-center gap-2 text-slate-800 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={stuAdvancesToLevel2}
                      disabled={stuIsDeferred}
                      onChange={(e) => setStuAdvancesToLevel2(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-600"
                    />
                    <span>Avanza a Nivel 2 para el siguiente período académico</span>
                  </label>
                )}

                <label className="flex items-center gap-2 text-slate-800 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={stuIsDeferred}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setStuIsDeferred(checked);
                      if (checked) setStuAdvancesToLevel2(false);
                    }}
                    className="w-4 h-4 rounded text-[#f39200]"
                  />
                  <span>El estudiante aplaza la práctica</span>
                </label>

                {stuIsDeferred && (
                  <div className="pt-1">
                    <label className="block text-[#9a5b00] font-bold mb-1">
                      Causa del aplazamiento * (Obligatorio)
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={stuDeferralReason}
                      onChange={(e) => setStuDeferralReason(e.target.value)}
                      placeholder="Describe el motivo oficial del aplazamiento..."
                      className="w-full p-2 rounded-lg border border-[#f39200]/60 bg-white focus:outline-hidden focus:border-[#007b99]"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowStudentFormModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white font-bold shadow-xs cursor-pointer"
                >
                  {editingStudentRecordId ? 'Guardar Cambios' : 'Registrar Estudiante'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Ver Ficha de Agencia y Convenio */}
      {selectedAgencyForDetail && (() => {
        const ag = selectedAgencyForDetail;
        const fieldInfo = getPsychologyFieldInfo(ag.psychologyField);
        const agreementInfo = getAgreementStatus(ag.agreementEndDate);
        const assignedStudents = students.filter(
          (s) =>
            s.agency?.toLowerCase().trim() === ag.name.toLowerCase().trim() ||
            ag.name.toLowerCase().includes(s.agency?.toLowerCase().trim() || '---')
        );

        const handleDownloadOrPreviewAgreement = () => {
          if (ag.agreementDocumentUrl) {
            window.open(ag.agreementDocumentUrl, '_blank', 'noopener,noreferrer');
            return;
          }
          const content = [
            'FLOWRUBRICS - FICHA OFICIAL DE CONVENIO DE PRÁCTICAS',
            `Agencia: ${ag.name}`,
            `Ámbito: ${fieldInfo.label}`,
            `Ciudad y Dirección: ${ag.city || 'Medellín'} — ${ag.address || 'Sede Principal'}`,
            `Asesor Organizacional: ${ag.externalSupervisor || 'Por asignar'}`,
            `Contacto: ${ag.contactEmail || 'N/A'} | ${ag.phone || 'N/A'}`,
            `Fecha de Firma: ${ag.agreementSignedDate || 'Sin registrar'}`,
            `Fecha de Finalización: ${ag.agreementEndDate || 'Sin registrar'}`,
            `Documento Adjunto: ${ag.agreementDocumentName || 'Convenio_Firmado.pdf'}`
          ].join('\n');
          const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = ag.agreementDocumentName || `Convenio_${ag.id}.txt`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          onAddAuditLog(
            'DESCARGA_CONVENIO_AGENCIA',
            'EXPORTACION',
            `Se descargó el documento del convenio "${ag.agreementDocumentName || ag.name}".`,
            'INFO'
          );
        };

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="agency-detail-title"
              className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            >
              {/* Header */}
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#e6f4f7] text-[#007b99] border border-[#007b99]/30 flex items-center justify-center shrink-0">
                    <Building className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 id="agency-detail-title" className="text-base font-bold text-slate-900 leading-snug">
                      {ag.name}
                    </h3>
                    <div className="flex items-center gap-2 flex-wrap mt-1">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${fieldInfo.badgeBg} ${fieldInfo.badgeText} ${fieldInfo.borderColor}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${fieldInfo.dotColor}`} />
                        {fieldInfo.label}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        Semestre {ag.semester || activeSemester}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAgencyForDetail(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer shrink-0"
                  aria-label="Cerrar ficha"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-xs">
                {/* General Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Ubicación y Sede</span>
                    <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#007b99] shrink-0" />
                      <span>{ag.city || 'Medellín'}</span>
                    </p>
                    <p className="text-slate-600 pl-5">{ag.address || 'Sede Principal'}</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Asesor Organizacional</span>
                    <p className="font-semibold text-slate-800">{ag.externalSupervisor || 'Por asignar'}</p>
                    {ag.contactEmail && (
                      <p className="text-slate-600 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{ag.contactEmail}</span>
                      </p>
                    )}
                    {ag.phone && (
                      <p className="text-slate-600 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{ag.phone}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Agreement Dates & Status */}
                <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-white">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#007b99]" />
                      <span>Vigencia del Convenio de Práctica</span>
                    </span>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${agreementInfo.badgeClass}`}>
                      <Clock className="w-3 h-3" />
                      {agreementInfo.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-[11px] font-semibold text-slate-500 block">Fecha de firma del convenio</span>
                      <span className="text-sm font-bold text-slate-900 font-mono tabular-nums-cell mt-0.5 block">
                        {ag.agreementSignedDate || 'Sin registrar'}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-[11px] font-semibold text-slate-500 block">Fecha de finalización / vencimiento</span>
                      <span className="text-sm font-bold text-slate-900 font-mono tabular-nums-cell mt-0.5 block">
                        {ag.agreementEndDate || 'Sin registrar'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Document Attachment Status */}
                <div className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  ag.hasSignedDocument
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : 'bg-amber-50/70 border-amber-200'
                }`}>
                  <div className="flex items-start gap-3">
                    {ag.hasSignedDocument ? (
                      <FileCheck2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <FileX2 className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className={`font-bold text-xs ${ag.hasSignedDocument ? 'text-emerald-900' : 'text-amber-900'}`}>
                        {ag.hasSignedDocument
                          ? 'Documento del convenio firmado adjunto'
                          : 'Sin documento de convenio firmado adjunto'}
                      </p>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {ag.hasSignedDocument
                          ? `Archivo: ${ag.agreementDocumentName || 'Convenio_Firmado.pdf'}`
                          : 'Se recomienda cargar el soporte PDF firmado para auditoría institucional.'}
                      </p>
                    </div>
                  </div>

                  {ag.hasSignedDocument && (
                    <button
                      type="button"
                      onClick={handleDownloadOrPreviewAgreement}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Visualizar / Descargar</span>
                    </button>
                  )}
                </div>

                {/* Assigned Students */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Practicantes Asignados ({assignedStudents.length})
                  </span>
                  {assignedStudents.length === 0 ? (
                    <p className="text-slate-500 italic">No hay practicantes en rotación asignados actualmente.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {assignedStudents.map((st) => (
                        <span
                          key={st.id}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 font-semibold"
                        >
                          {st.name} <span className="text-slate-400 font-mono">({st.code})</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedAgencyForDetail(null)}
                  className="px-4 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Cerrar Ficha
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal for Bulk Cohort Import (Excel, Word, PDF) */}
      <BulkEntityImportModal
        isOpen={showBulkImportModal}
        onClose={() => setShowBulkImportModal(false)}
        activeSemester={activeSemester}
        availableSemesters={availableSemesters}
        onConfirmBulkImport={(data) => {
          if (onBulkImportCohorte) {
            onBulkImportCohorte(data);
          }
          onAddAuditLog(
            'IMPORTACION_MASIVA_COHORTE',
            'ACCESO',
            `Carga masiva completada: ${data.students.length} practicantes, ${data.teachers.length} docentes y ${data.agencies.length} agencias incorporadas desde archivo.`,
            'INFO'
          );
        }}
      />
    </div>
  );
};
