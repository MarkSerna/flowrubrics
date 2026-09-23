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
  Network
} from 'lucide-react';
import { Student, TeacherUser, UserRole, PracticeAgency, PsychologyField } from '../types';
import { FlowRubricsIcon, FlowRubricsGraphicElement } from './AmigoBrand';
import { BulkEntityImportModal } from './BulkEntityImportModal';
import { PSYCHOLOGY_FIELDS, getPsychologyFieldInfo } from '../data/rubricData';
import { exportTracking360ToExcel } from '../utils/excelExport';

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
  activeSemester = '2026-2',
  availableSemesters = ['2026-2', '2027-1']
}) => {
  const [subTab, setSubTab] = useState<'ASSIGNMENTS' | 'TEACHERS' | 'AGENCIES' | 'TRACKING_360'>('ASSIGNMENTS');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDept, setNewDept] = useState('Área de Prácticas Formativas');
  const [newRole, setNewRole] = useState<UserRole>('DOCENTE_EVALUADOR');

  // Filter for assignments
  const [selectedTeacherFilter, setSelectedTeacherFilter] = useState<string>('ALL');
  const [assignmentSearch, setAssignmentSearch] = useState('');

  // Agency Tab States
  const [agencySearch, setAgencySearch] = useState('');
  const [agencyFieldFilter, setAgencyFieldFilter] = useState<string>('ALL');
  const [showAddAgencyModal, setShowAddAgencyModal] = useState(false);
  const [newAgencyName, setNewAgencyName] = useState('');
  const [newAgencyField, setNewAgencyField] = useState<PsychologyField>('Clínica');
  const [newAgencyAddress, setNewAgencyAddress] = useState('');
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
        semester: activeSemester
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

  // Filtered students for assignments table
  const filteredStudents = students.filter((s) => {
    const matchesTeacher =
      selectedTeacherFilter === 'ALL' || s.assignedTeacherId === selectedTeacherFilter;
    const matchesSearch =
      s.name.toLowerCase().includes(assignmentSearch.toLowerCase()) ||
      s.code.toLowerCase().includes(assignmentSearch.toLowerCase()) ||
      s.agency.toLowerCase().includes(assignmentSearch.toLowerCase()) ||
      ((s.psychologyField || s.agencyField) && (s.psychologyField || s.agencyField)!.toLowerCase().includes(assignmentSearch.toLowerCase()));
    return matchesTeacher && matchesSearch;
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

  // Filtered students for 360 Tracking tab
  const filtered360Students = students.filter((s) => {
    const matchesTeacher =
      trackingTeacherFilter === 'ALL' || s.assignedTeacherId === trackingTeacherFilter;
    const matchesField =
      trackingFieldFilter === 'ALL' || (s.psychologyField || s.agencyField) === trackingFieldFilter;
    const matchesSearch =
      s.name.toLowerCase().includes(trackingSearch.toLowerCase()) ||
      s.code.toLowerCase().includes(trackingSearch.toLowerCase()) ||
      s.agency.toLowerCase().includes(trackingSearch.toLowerCase()) ||
      (s.docNumber && s.docNumber.includes(trackingSearch)) ||
      (s.email && s.email.toLowerCase().includes(trackingSearch.toLowerCase()));
    return matchesTeacher && matchesField && matchesSearch;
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
    <div className="w-full space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#e6f4f7] text-[#007b99] font-bold border border-[#007b99]/30">
              Coordinación de Prácticas
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#fef5e6] text-[#f39200] font-bold border border-[#f39200]/30">
              Cohorte {activeSemester}
            </span>
          </div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 mt-1 flex items-center gap-2">
            <Users className="w-5 h-5 text-[#007b99]" />
            <span>Gestión de Docentes, Practicantes y Agencias de Práctica</span>
          </h1>
          <p className="text-xs text-[#848585] mt-0.5">
            Administre la nómina docente con sus respectivos estudiantes asignados, sus agencias de rotación y trazabilidad 360°.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowBulkImportModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#007b99]/40 hover:bg-slate-50 text-[#007b99] text-xs font-bold transition-colors cursor-pointer shadow-xs"
            title="Importar de una sola vez docentes, practicantes y agencias desde archivo Excel, Word o PDF"
          >
            <UploadCloud className="w-4 h-4 text-[#007b99]" />
            <span>Carga Masiva (Excel / Word / PDF)</span>
          </button>

          <button
            onClick={handleExportAssignmentsCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#007b99]" />
            <span>Exportar CSV</span>
          </button>

          <button
            onClick={() => setShowAddAgencyModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#007b99]" />
            <span>+ Registrar Agencia</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Invitar Docente</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setSubTab('ASSIGNMENTS')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            subTab === 'ASSIGNMENTS'
              ? 'bg-[#007b99] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Matriz de Asignaciones (Practicantes)</span>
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

        <button
          onClick={() => setSubTab('TRACKING_360')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            subTab === 'TRACKING_360'
              ? 'bg-[#007b99] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Network className="w-4 h-4" />
          <span>Trazabilidad 360° (Rastreo Completo)</span>
          <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold ${
            subTab === 'TRACKING_360' ? 'bg-white text-[#007b99]' : 'bg-[#e6f4f7] text-[#007b99]'
          }`}>
            100%
          </span>
        </button>
      </div>

      {/* SUB-VIEW 1: MATRIZ DE ASIGNACIONES */}
      {subTab === 'ASSIGNMENTS' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <input
                type="text"
                placeholder="Buscar practicante, código o agencia..."
                value={assignmentSearch}
                onChange={(e) => setAssignmentSearch(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-hidden focus:border-[#007b99]"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#848585] font-semibold">Filtrar por Docente:</span>
              <select
                value={selectedTeacherFilter}
                onChange={(e) => setSelectedTeacherFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 cursor-pointer"
              >
                <option value="ALL">Todos los Docentes ({teachers.length})</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Assignments Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                    <th className="p-3 w-10 text-center">#</th>
                    <th className="p-3">Estudiante / Practicante</th>
                    <th className="p-3">Agencia de Práctica y Campo</th>
                    <th className="p-3">Docente Evaluador Asignado</th>
                    <th className="p-3 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400">
                        No se hallaron asignaciones con los filtros seleccionados.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((s, idx) => {
                      const isEditingThis = editingStudentId === s.id;
                      const currentTeacher = teachers.find((t) => t.id === s.assignedTeacherId);

                      return (
                        <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="p-3 text-center text-[#848585] font-mono">{idx + 1}</td>

                          {/* Student Info */}
                          <td className="p-3">
                            <span className="font-bold text-slate-900 block">{s.name}</span>
                            <div className="flex items-center gap-2 text-[11px] text-[#848585]">
                              <span className="font-mono">Cód: {s.code}</span>
                              <span>•</span>
                              <span>{s.email}</span>
                            </div>
                          </td>

                          {/* Agency and Field Info (Editable) */}
                          <td className="p-3">
                            {isEditingThis ? (
                              <div className="space-y-1.5 max-w-sm">
                                <input
                                  type="text"
                                  value={editAgencyText}
                                  onChange={(e) => setEditAgencyText(e.target.value)}
                                  placeholder="Nombre de la agencia..."
                                  className="w-full text-xs p-1.5 bg-white border border-[#007b99] rounded-md focus:outline-hidden"
                                />
                                <select
                                  value={editFieldText}
                                  onChange={(e) => setEditFieldText(e.target.value)}
                                  className="w-full text-xs p-1.5 bg-white border border-slate-300 rounded-md focus:outline-hidden font-medium text-slate-800 cursor-pointer"
                                >
                                  {PSYCHOLOGY_FIELDS.map((f) => (
                                    <option key={f.id} value={f.id}>
                                      Psicología {f.id}
                                    </option>
                                  ))}
                                </select>
                                <div className="flex items-center gap-1.5 pt-1">
                                  <button
                                    onClick={() => handleSaveAgency(s.id)}
                                    className="px-2.5 py-1 rounded bg-[#007b99] text-white font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                                  >
                                    <Save className="w-3 h-3" /> Guardar
                                  </button>
                                  <button
                                    onClick={() => setEditingStudentId(null)}
                                    className="px-2 py-1 rounded bg-slate-200 text-slate-700 text-[10px] cursor-pointer"
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="group flex items-start justify-between gap-2 max-w-sm">
                                <div>
                                  <span className="font-semibold text-slate-900 block">{s.agency}</span>
                                  <div className="mt-0.5">
                                    {(() => {
                                      const pInfo = getPsychologyFieldInfo(s.psychologyField || s.agencyField);
                                      return (
                                        <span 
                                          title={pInfo.description}
                                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold border ${pInfo.badgeBg} ${pInfo.badgeText} ${pInfo.borderColor}`}
                                        >
                                          <span className={`w-1.5 h-1.5 rounded-full ${pInfo.dotColor}`}></span>
                                          {pInfo.label}
                                        </span>
                                      );
                                    })()}
                                  </div>
                                </div>
                                <button
                                  onClick={() => handleStartEditAgency(s)}
                                  className="opacity-0 group-hover:opacity-100 p-1 rounded text-[#007b99] hover:bg-[#e6f4f7] transition-all cursor-pointer"
                                  title="Editar agencia o campo de práctica"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </td>

                          {/* Teacher Selector */}
                          <td className="p-3">
                            <select
                              value={s.assignedTeacherId || teachers[0]?.id}
                              onChange={(e) => {
                                const newTeacherId = e.target.value;
                                if (onUpdateStudentAssignment) {
                                  onUpdateStudentAssignment(s.id, newTeacherId);
                                  const tName = teachers.find((t) => t.id === newTeacherId)?.name;
                                  onAddAuditLog(
                                    'REASIGNACION_DOCENTE_PRACTICANTE',
                                    'ACCESO',
                                    `Coordinador reasignó al practicante ${s.name} al docente ${tName}.`
                                  );
                                }
                              }}
                              className="text-xs bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg p-1.5 font-semibold text-slate-800 cursor-pointer focus:outline-hidden focus:border-[#007b99] max-w-[220px]"
                            >
                              {teachers.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.name} ({t.role === 'COORDINADOR' ? 'Coordinador' : 'Docente'})
                                </option>
                              ))}
                            </select>
                          </td>

                          {/* Actions */}
                          <td className="p-3 text-center">
                            <button
                              onClick={() => handleStartEditAgency(s)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-[#007b99] text-[#007b99] hover:bg-[#e6f4f7] font-semibold text-[11px] transition-colors cursor-pointer"
                            >
                              Editar Agencia
                            </button>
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
      {subTab === 'TEACHERS' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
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
                {teachers.map((t, idx) => (
                  <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-3 text-center text-[#848585] font-mono">{idx + 1}</td>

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

                    {/* Role Dropdown */}
                    <td className="p-3">
                      <select
                        value={t.role}
                        onChange={(e) => onUpdateTeacherRole(t.id, e.target.value as UserRole)}
                        className="text-xs bg-slate-50 border border-slate-300 rounded-lg p-1.5 font-semibold text-slate-800 cursor-pointer focus:outline-hidden focus:border-[#007b99]"
                      >
                        <option value="COORDINADOR">Coordinador de Prácticas (Super Admin)</option>
                        <option value="DOCENTE_EVALUADOR">Docente Evaluador</option>
                        <option value="TUTOR_PRACTICA">Tutor de Práctica</option>
                        <option value="AUDITOR">Auditor Académico</option>
                        <option value="ESTUDIANTE">Estudiante</option>
                      </select>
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-VIEW 3: DIRECTORIO DE AGENCIAS DE PRÁCTICA */}
      {subTab === 'AGENCIES' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 max-w-lg">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Buscar por agencia, asesor, ciudad o correo..."
                  value={agencySearch}
                  onChange={(e) => setAgencySearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                />
              </div>

              <select
                value={agencyFieldFilter}
                onChange={(e) => setAgencyFieldFilter(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium text-slate-700 cursor-pointer focus:outline-hidden focus:border-[#007b99]"
              >
                <option value="ALL">Todos los Ámbitos ({agencies.length})</option>
                {PSYCHOLOGY_FIELDS.map((f) => (
                  <option key={f.id} value={f.id}>{f.label}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setShowAddAgencyModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Registrar Nueva Agencia</span>
            </button>
          </div>

          {/* Agencies Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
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
                  {filteredAgencies.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-500">
                        No se encontraron agencias de práctica con los filtros seleccionados.
                      </td>
                    </tr>
                  ) : (
                    filteredAgencies.map((agency, idx) => {
                      const fieldInfo = getPsychologyFieldInfo(agency.psychologyField);
                      // Students matching this agency
                      const assignedStudents = students.filter(
                        (s) =>
                          s.agency?.toLowerCase().trim() === agency.name.toLowerCase().trim() ||
                          agency.name.toLowerCase().includes(s.agency?.toLowerCase().trim() || '---')
                      );

                      return (
                        <tr key={agency.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="p-3 text-center text-[#848585] font-mono">{idx + 1}</td>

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
                            {onDeleteAgency && (
                              <button
                                onClick={() => onDeleteAgency(agency.id)}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer"
                                title="Eliminar agencia"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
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

      {/* SUB-VIEW 4: TRAZABILIDAD 360° (RASTREO COMPLETO) */}
      {subTab === 'TRACKING_360' && (
        <div className="space-y-4">
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-[#848585] block">Practicantes Activos</span>
              <span className="text-xl font-black text-slate-900 mt-1 block">{students.length}</span>
              <span className="text-[10px] text-[#007b99] font-semibold mt-0.5 block">100% con código asignado</span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-[#848585] block">Docentes Evaluadores</span>
              <span className="text-xl font-black text-[#007b99] mt-1 block">{teachers.length}</span>
              <span className="text-[10px] text-emerald-600 font-semibold mt-0.5 block">Supervisión activa</span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-[#848585] block">Agencias de Práctica</span>
              <span className="text-xl font-black text-[#f39200] mt-1 block">{agencies.length}</span>
              <span className="text-[10px] text-slate-500 font-semibold mt-0.5 block">Centros vinculados</span>
            </div>
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[11px] font-bold text-[#848585] block">Trazabilidad Tripartita</span>
              <span className="text-xl font-black text-emerald-600 mt-1 block">100%</span>
              <span className="text-[10px] text-emerald-600 font-semibold mt-0.5 block">Auditoría completa</span>
            </div>
          </div>

          {/* Psychology Fields Coverage Badges */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-700 block mb-2">
              Distribución Curricular por Ámbitos de la Psicología ({students.length} Practicantes):
            </span>
            <div className="flex flex-wrap gap-2">
              {PSYCHOLOGY_FIELDS.map((f) => {
                const count = students.filter((s) => (s.psychologyField || s.agencyField) === f.id).length;
                return (
                  <button
                    key={f.id}
                    onClick={() => setTrackingFieldFilter(trackingFieldFilter === f.id ? 'ALL' : f.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                      trackingFieldFilter === f.id
                        ? `ring-2 ring-[#007b99] shadow-xs ${f.badgeBg} ${f.badgeText} ${f.borderColor}`
                        : `${f.badgeBg} ${f.badgeText} ${f.borderColor} hover:brightness-95`
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${f.dotColor}`} />
                    <span>{f.label}</span>
                    <span className="w-5 h-5 rounded-full bg-white/90 text-slate-800 text-[10px] flex items-center justify-center font-black shadow-2xs">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controls Bar for 360 Tracking */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 max-w-xl flex-wrap sm:flex-nowrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Rastrear por practicante, código, cédula, docente o agencia..."
                  value={trackingSearch}
                  onChange={(e) => setTrackingSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                />
              </div>

              <select
                value={trackingTeacherFilter}
                onChange={(e) => setTrackingTeacherFilter(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium text-slate-700 cursor-pointer focus:outline-hidden focus:border-[#007b99]"
              >
                <option value="ALL">Todos los Docentes ({teachers.length})</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>

              <select
                value={trackingFieldFilter}
                onChange={(e) => setTrackingFieldFilter(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium text-slate-700 cursor-pointer focus:outline-hidden focus:border-[#007b99]"
              >
                <option value="ALL">Todos los Ámbitos</option>
                {PSYCHOLOGY_FIELDS.map((f) => (
                  <option key={f.id} value={f.id}>{f.label}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[#848585] font-semibold">
                Mostrando {filtered360Students.length} de {students.length} registros auditados
              </span>
              <button
                onClick={handleExportTracking360Excel}
                disabled={filtered360Students.length === 0}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                title="Descargar la matriz de trazabilidad 360° visible (con filtros aplicados) en Excel .xlsx estructurado"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Descargar .xlsx</span>
              </button>
            </div>
          </div>

          {/* Comprehensive 360 Traceability Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                    <th className="p-3 w-10 text-center">#</th>
                    <th className="p-3">Practicante (Estudiante)</th>
                    <th className="p-3">Ámbito de la Psicología</th>
                    <th className="p-3">Agencia de Práctica</th>
                    <th className="p-3">Docente Evaluador Asignado</th>
                    <th className="p-3 text-center">Trazabilidad & Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered360Students.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        No se encontraron registros de trazabilidad con los filtros aplicados.
                      </td>
                    </tr>
                  ) : (
                    filtered360Students.map((st, idx) => {
                      const teacher = teachers.find((t) => t.id === st.assignedTeacherId) || teachers[0];
                      const field = (st.psychologyField || st.agencyField || 'Clínica') as PsychologyField;
                      const fieldInfo = getPsychologyFieldInfo(field);

                      return (
                        <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="p-3 text-center text-[#848585] font-mono">{idx + 1}</td>

                          {/* Student Info */}
                          <td className="p-3">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={st.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                                alt={st.name}
                                className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
                              />
                              <div>
                                <span className="font-bold text-slate-900 block">{st.name}</span>
                                <div className="flex items-center gap-1.5 text-[10px] text-[#848585]">
                                  <span className="font-mono font-bold text-[#007b99]">{st.code}</span>
                                  {st.docNumber && (
                                    <span>• {st.docType || 'CC'}: {st.docNumber}</span>
                                  )}
                                </div>
                                <span className="text-[10px] text-slate-500 block">{st.email}</span>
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

                          {/* Assigned Teacher */}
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
                              <div>
                                <span className="font-semibold text-slate-900 block">{teacher?.name}</span>
                                <span className="text-[10px] text-[#007b99] block">{teacher?.email}</span>
                              </div>
                            </div>
                          </td>

                          {/* Traceability Status */}
                          <td className="p-3 text-center">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Rastreo 360° Activo</span>
                            </span>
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
                <h3 className="text-sm font-bold text-slate-900">Invitar Docente Evaluador</h3>
                <p className="text-[11px] text-[#848585]">Rúbrica de prácticas • Supervisión</p>
              </div>
            </div>

            <form onSubmit={handleCreateTeacher} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Nombre Completo:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Dr. Fernando Montoya..."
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
                  placeholder="docente@flowrubrics.app"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99]"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Rol en el Sistema:</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full p-2 rounded-lg border border-slate-300 focus:outline-hidden focus:border-[#007b99] cursor-pointer"
                >
                  <option value="DOCENTE_EVALUADOR">Docente Evaluador (Califica y envía notas)</option>
                  <option value="COORDINADOR">Coordinador de Prácticas (Super Admin)</option>
                  <option value="TUTOR_PRACTICA">Tutor de Práctica</option>
                  <option value="AUDITOR">Auditor Académico</option>
                </select>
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
