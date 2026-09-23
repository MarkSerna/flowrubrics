import React, { useState, useMemo } from 'react';
import { 
  Target, 
  BarChart3, 
  Users, 
  FileSpreadsheet, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Save, 
  Plus, 
  Trash2, 
  ExternalLink, 
  Download, 
  Filter, 
  Building2, 
  Sparkles,
  ArrowRight,
  Send,
  MessageSquare,
  ShieldCheck,
  ChevronDown,
  Activity,
  Layers,
  Award,
  HelpCircle,
  TrendingUp,
  FolderOpen
} from 'lucide-react';
import { 
  Student, 
  TeacherUser, 
  UserRole, 
  AcademicSemester, 
  PracticeProjectEvaluation, 
  ProjectActivityRow, 
  SociodemographicData, 
  ActivityProgressStatus, 
  ProjectMonitoringStatus,
  PsychologyField 
} from '../types';
import { getPsychologyFieldInfo } from '../data/rubricData';
import { exportPracticeProjectToExcel, exportSemesterProjectsConsolidatedToExcel } from '../utils/excelExport';
import { toast } from './ui/sonner';

interface PracticeProjectMatrixViewProps {
  students: Student[];
  currentTeacher?: TeacherUser;
  activeSemester: string;
  semesters: AcademicSemester[];
  projects: Record<string, PracticeProjectEvaluation>;
  onUpdateProject: (studentId: string, updatedProject: PracticeProjectEvaluation) => void;
  onAddAuditLog?: (action: string, category: any, details: string) => void;
}

export const PracticeProjectMatrixView: React.FC<PracticeProjectMatrixViewProps> = ({
  students,
  currentTeacher,
  activeSemester,
  semesters,
  projects,
  onUpdateProject,
  onAddAuditLog
}) => {
  const role = currentTeacher?.role || 'DOCENTE_EVALUADOR';

  // Filter students based on role
  const allowedStudents = useMemo(() => {
    if (role === 'COORDINADOR') {
      return students;
    }
    if (role === 'ESTUDIANTE') {
      const myId = currentTeacher?.assignedStudentId || 'std-1';
      const mine = students.find((s) => s.id === myId);
      return mine ? [mine] : [students[0]];
    }
    // DOCENTE_EVALUADOR: only assigned students
    const teacherId = currentTeacher?.id || 'tch-1';
    const assigned = students.filter(
      (s) => s.assignedTeacherId === teacherId || s.supervisor === currentTeacher?.name
    );
    return assigned.length > 0 ? assigned : students;
  }, [students, role, currentTeacher]);

  // Selected student
  const [selectedStudentId, setSelectedStudentId] = useState<string>(() => {
    return allowedStudents[0]?.id || 'std-1';
  });

  // Ensure selected student is valid
  const currentStudent = useMemo(() => {
    return allowedStudents.find((s) => s.id === selectedStudentId) || allowedStudents[0] || students[0];
  }, [allowedStudents, selectedStudentId]);

  // Active sub-tab
  const [subTab, setSubTab] = useState<'matrix' | 'sociodemographic' | 'monitoring' | 'consolidated'>(() => {
    return role === 'ESTUDIANTE' ? 'matrix' : 'matrix';
  });

  // Selected semester for consolidated view
  const [consolidatedSemester, setConsolidatedSemester] = useState<string>(activeSemester);

  // Field info for current student
  const fieldInfo = getPsychologyFieldInfo(currentStudent?.psychologyField || currentStudent?.agencyField);

  // Default empty project helper
  const getOrCreateProject = (studentId: string): PracticeProjectEvaluation => {
    if (projects[studentId]) return projects[studentId];
    return {
      id: `proj-${studentId}`,
      studentId: studentId,
      semester: activeSemester,
      projectTitle: '',
      generalObjective: '',
      sociodemographic: {
        totalIntervenedPersons: 0,
        genderDistribution: { men: 0, women: 0, nonBinary: 0, transgender: 0, other: 0 },
        ageGroups: { earlyChildhood_0_5: 0, childhood_6_11: 0, adolescence_12_17: 0, youth_18_28: 0, adulthood_29_59: 0, elderly_60_plus: 0 },
        educationLevels: { none: 0, primary: 0, secondary: 0, technical: 0, university: 0, postgraduate: 0 },
        socioeconomicStrata: { stratum1: 0, stratum2: 0, stratum3: 0, stratum4: 0, stratum5: 0, stratum6: 0 },
        ethnicGroups: { afrocolombian: 0, indigenous: 0, raizal: 0, palenquero: 0, rrom: 0, none_mestizo: 0 },
        populationGroups: { pregnant: 0, lgbtiq: 0, armedConflictVictims: 0, peasant: 0, singleMotherHeads: 0, migrants: 0 },
        diversityDisability: { physical: 0, auditory: 0, visual: 0, deafBlind: 0, cognitive: 0, multiple: 0, none: 0 },
        otherRelevantInfo: ''
      },
      activities: [
        {
          id: `act-1-${Date.now()}`,
          objectiveNumber: 1,
          specificObjective: 'Objetivo específico 1',
          activityNumber: '1.1',
          activityName: 'Actividad inicial de diagnóstico o intervención',
          proposedActivitiesCount: 10,
          executedActivitiesCount: 0,
          executionPercent: 0,
          objectiveTotalProposed: 10,
          objectiveTotalExecuted: 0,
          objectiveExecutionPercent: 0,
          qualitativeAnalysis: '',
          evidences: '',
          progressStatus: 'PLANEADA'
        }
      ],
      studentSubmissionStatus: 'BORRADOR',
      lastUpdatedByStudent: new Date().toISOString().slice(0, 16).replace('T', ' '),
      teacherMonitoring: {
        status: 'PENDIENTE_REVISION',
        generalObservations: '',
        pedagogicalRecommendations: ''
      }
    };
  };

  // Local draft of current project
  const currentProject = useMemo(() => {
    return getOrCreateProject(currentStudent.id);
  }, [projects, currentStudent.id]);

  // Handle local activity updates
  const handleUpdateActivities = (newActivities: ProjectActivityRow[]) => {
    // Recalculate group totals per objectiveNumber
    const objectiveGroups: Record<number, { proposed: number; executed: number }> = {};

    newActivities.forEach((act) => {
      const objNum = act.objectiveNumber || 1;
      if (!objectiveGroups[objNum]) {
        objectiveGroups[objNum] = { proposed: 0, executed: 0 };
      }
      objectiveGroups[objNum].proposed += Number(act.proposedActivitiesCount) || 0;
      objectiveGroups[objNum].executed += Number(act.executedActivitiesCount) || 0;
    });

    const updated = newActivities.map((act) => {
      const objNum = act.objectiveNumber || 1;
      const proposed = Number(act.proposedActivitiesCount) || 0;
      const executed = Number(act.executedActivitiesCount) || 0;
      const execPercent = proposed > 0 ? (executed / proposed) * 100 : 0;

      const group = objectiveGroups[objNum] || { proposed: 0, executed: 0 };
      const groupPercent = group.proposed > 0 ? (group.executed / group.proposed) * 100 : 0;

      return {
        ...act,
        proposedActivitiesCount: proposed,
        executedActivitiesCount: executed,
        executionPercent: parseFloat(execPercent.toFixed(1)),
        objectiveTotalProposed: group.proposed,
        objectiveTotalExecuted: group.executed,
        objectiveExecutionPercent: parseFloat(groupPercent.toFixed(1))
      };
    });

    const newProject: PracticeProjectEvaluation = {
      ...currentProject,
      activities: updated,
      lastUpdatedByStudent: new Date().toISOString().slice(0, 16).replace('T', ' ')
    };

    onUpdateProject(currentStudent.id, newProject);
  };

  // Add new activity row
  const handleAddActivity = (objectiveNumberToClone?: number, specificObjectiveToClone?: string) => {
    const objNum = objectiveNumberToClone || 1;
    const specObj = specificObjectiveToClone || `Objetivo específico ${objNum}`;
    const countForObj = currentProject.activities.filter((a) => a.objectiveNumber === objNum).length;
    const actNumber = `${objNum}.${countForObj + 1}`;

    const newRow: ProjectActivityRow = {
      id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      objectiveNumber: objNum,
      specificObjective: specObj,
      activityNumber: actNumber,
      activityName: 'Nueva actividad de práctica',
      proposedActivitiesCount: 1,
      executedActivitiesCount: 0,
      executionPercent: 0,
      objectiveTotalProposed: 1,
      objectiveTotalExecuted: 0,
      objectiveExecutionPercent: 0,
      qualitativeAnalysis: '',
      evidences: '',
      progressStatus: 'PLANEADA'
    };

    handleUpdateActivities([...currentProject.activities, newRow]);
    toast.success('Actividad agregada a la matriz', {
      description: `Se añadió la actividad ${actNumber} al Objetivo ${objNum}.`
    });
  };

  // Add new objective block
  const handleAddNewObjective = () => {
    const currentMaxObj = currentProject.activities.reduce((max, a) => Math.max(max, a.objectiveNumber || 1), 0);
    const newObjNum = currentMaxObj + 1;
    handleAddActivity(newObjNum, `Objetivo específico ${newObjNum}: Describir el propósito formativo`);
  };

  // Delete activity row
  const handleDeleteActivity = (activityId: string) => {
    if (currentProject.activities.length <= 1) {
      toast.warning('Debe existir al menos una actividad en la matriz.');
      return;
    }
    const filtered = currentProject.activities.filter((a) => a.id !== activityId);
    handleUpdateActivities(filtered);
    toast.info('Actividad eliminada de la matriz.');
  };

  // Update single field of activity
  const handleCellChange = (activityId: string, field: keyof ProjectActivityRow, value: any) => {
    const updated = currentProject.activities.map((act) => {
      if (act.id !== activityId) return act;
      return { ...act, [field]: value };
    });
    handleUpdateActivities(updated);
  };

  // Update Sociodemographic Data
  const handleUpdateSociodemographic = (updater: (prev: SociodemographicData) => SociodemographicData) => {
    const updatedSocio = updater(currentProject.sociodemographic);
    const newProject: PracticeProjectEvaluation = {
      ...currentProject,
      sociodemographic: updatedSocio,
      lastUpdatedByStudent: new Date().toISOString().slice(0, 16).replace('T', ' ')
    };
    onUpdateProject(currentStudent.id, newProject);
  };

  // Save changes explicitly with feedback
  const handleSaveDraft = () => {
    toast.success('Matriz y datos sociodemográficos guardados', {
      description: `Los cambios para ${currentStudent.name} se han respaldado exitosamente.`
    });
    if (onAddAuditLog) {
      onAddAuditLog(
        'GUARDAR_MATRIZ_PROYECTO',
        'CONFIGURACION',
        `Se guardaron avances de la Matriz de Proyecto y Sociodemografía para el practicante ${currentStudent.name} (${currentStudent.code}).`
      );
    }
  };

  // Submit to Teacher
  const handleSubmitToTeacher = () => {
    const newProject: PracticeProjectEvaluation = {
      ...currentProject,
      studentSubmissionStatus: 'ENVIADO_A_REVISION',
      lastUpdatedByStudent: new Date().toISOString().slice(0, 16).replace('T', ' ')
    };
    onUpdateProject(currentStudent.id, newProject);
    toast.success('Proyecto enviado a revisión del docente', {
      description: `La matriz de actividades ha sido remitida a ${currentStudent.supervisor}.`
    });
    if (onAddAuditLog) {
      onAddAuditLog(
        'ENVIO_REVISION_PROYECTO',
        'CALIFICACION',
        `El estudiante ${currentStudent.name} (${currentStudent.code}) envió a revisión su Matriz de Proyecto y Caracterización Sociodemográfica.`
      );
    }
  };

  // Teacher Monitoring Update
  const handleSaveTeacherMonitoring = (
    status: ProjectMonitoringStatus,
    observations: string,
    recommendations: string
  ) => {
    const newProject: PracticeProjectEvaluation = {
      ...currentProject,
      studentSubmissionStatus: status === 'APROBADO_SATISFACTORIAMENTE' ? 'APROBADO' : currentProject.studentSubmissionStatus,
      teacherMonitoring: {
        teacherId: currentTeacher?.id || 'tch-1',
        teacherName: currentTeacher?.name || 'Docente Evaluador',
        monitoringDate: new Date().toISOString().slice(0, 10),
        status,
        generalObservations: observations,
        pedagogicalRecommendations: recommendations
      }
    };
    onUpdateProject(currentStudent.id, newProject);
    toast.success('Monitoreo pedagógico registrado', {
      description: `Estado actualizado a: ${status.replace(/_/g, ' ')}.`
    });
    if (onAddAuditLog) {
      onAddAuditLog(
        'MONITOREO_DOCENTE_REGISTRADO',
        'CALIFICACION',
        `El docente ${currentTeacher?.name} registró concepto de monitoreo [${status}] para ${currentStudent.name}.`
      );
    }
  };

  // Project progress statistics
  const projectStats = useMemo(() => {
    const totalProposed = currentProject.activities.reduce((acc, a) => acc + (a.proposedActivitiesCount || 0), 0);
    const totalExecuted = currentProject.activities.reduce((acc, a) => acc + (a.executedActivitiesCount || 0), 0);
    const globalPercent = totalProposed > 0 ? (totalExecuted / totalProposed) * 100 : 0;
    const completedCount = currentProject.activities.filter((a) => a.progressStatus === 'COMPLETADA').length;
    const inProgressCount = currentProject.activities.filter((a) => a.progressStatus === 'EN_EJECUCION').length;
    const inRiskCount = currentProject.activities.filter((a) => a.progressStatus === 'EN_RIESGO').length;

    return {
      totalProposed,
      totalExecuted,
      globalPercent: parseFloat(globalPercent.toFixed(1)),
      completedCount,
      inProgressCount,
      inRiskCount,
      activitiesCount: currentProject.activities.length
    };
  }, [currentProject]);

  // Filtered projects for Consolidated View
  const consolidatedProjects = useMemo(() => {
    return Object.values(projects).filter((p) => {
      if (!consolidatedSemester) return true;
      return p.semester === consolidatedSemester || !p.semester;
    });
  }, [projects, consolidatedSemester]);

  // Consolidated sociodemographic metrics
  const consolidatedSocio = useMemo(() => {
    let grandTotalPersons = 0;
    let men = 0;
    let women = 0;
    let nonBinary = 0;
    let transgender = 0;
    let other = 0;

    let earlyChildhood = 0;
    let childhood = 0;
    let adolescence = 0;
    let youth = 0;
    let adulthood = 0;
    let elderly = 0;

    let afro = 0;
    let indigenous = 0;
    let raizal = 0;
    let palenquero = 0;
    let rrom = 0;
    let mestizo = 0;

    let pregnant = 0;
    let lgbtiq = 0;
    let conflictVictims = 0;
    let peasant = 0;
    let singleMothers = 0;
    let migrants = 0;

    let divPhysical = 0;
    let divAuditory = 0;
    let divVisual = 0;
    let divCognitive = 0;
    let divMultiple = 0;
    let divNone = 0;

    let totalProposedAll = 0;
    let totalExecutedAll = 0;

    consolidatedProjects.forEach((proj) => {
      const s = proj.sociodemographic;
      if (s) {
        grandTotalPersons += Number(s.totalIntervenedPersons) || 0;
        men += Number(s.genderDistribution?.men) || 0;
        women += Number(s.genderDistribution?.women) || 0;
        nonBinary += Number(s.genderDistribution?.nonBinary) || 0;
        transgender += Number(s.genderDistribution?.transgender) || 0;
        other += Number(s.genderDistribution?.other) || 0;

        earlyChildhood += Number(s.ageGroups?.earlyChildhood_0_5) || 0;
        childhood += Number(s.ageGroups?.childhood_6_11) || 0;
        adolescence += Number(s.ageGroups?.adolescence_12_17) || 0;
        youth += Number(s.ageGroups?.youth_18_28) || 0;
        adulthood += Number(s.ageGroups?.adulthood_29_59) || 0;
        elderly += Number(s.ageGroups?.elderly_60_plus) || 0;

        afro += Number(s.ethnicGroups?.afrocolombian) || 0;
        indigenous += Number(s.ethnicGroups?.indigenous) || 0;
        raizal += Number(s.ethnicGroups?.raizal) || 0;
        palenquero += Number(s.ethnicGroups?.palenquero) || 0;
        rrom += Number(s.ethnicGroups?.rrom) || 0;
        mestizo += Number(s.ethnicGroups?.none_mestizo) || 0;

        pregnant += Number(s.populationGroups?.pregnant) || 0;
        lgbtiq += Number(s.populationGroups?.lgbtiq) || 0;
        conflictVictims += Number(s.populationGroups?.armedConflictVictims) || 0;
        peasant += Number(s.populationGroups?.peasant) || 0;
        singleMothers += Number(s.populationGroups?.singleMotherHeads) || 0;
        migrants += Number(s.populationGroups?.migrants) || 0;

        divPhysical += Number(s.diversityDisability?.physical) || 0;
        divAuditory += Number(s.diversityDisability?.auditory) || 0;
        divVisual += Number(s.diversityDisability?.visual) || 0;
        divCognitive += Number(s.diversityDisability?.cognitive) || 0;
        divMultiple += Number(s.diversityDisability?.multiple) || 0;
        divNone += Number(s.diversityDisability?.none) || 0;
      }

      (proj.activities || []).forEach((act) => {
        totalProposedAll += Number(act.proposedActivitiesCount) || 0;
        totalExecutedAll += Number(act.executedActivitiesCount) || 0;
      });
    });

    const executionRateAll = totalProposedAll > 0 ? (totalExecutedAll / totalProposedAll) * 100 : 0;

    return {
      grandTotalPersons,
      men,
      women,
      nonBinary,
      transgender,
      other,
      earlyChildhood,
      childhood,
      adolescence,
      youth,
      adulthood,
      elderly,
      afro,
      indigenous,
      raizal,
      palenquero,
      rrom,
      mestizo,
      pregnant,
      lgbtiq,
      conflictVictims,
      peasant,
      singleMothers,
      migrants,
      divPhysical,
      divAuditory,
      divVisual,
      divCognitive,
      divMultiple,
      divNone,
      totalProposedAll,
      totalExecutedAll,
      executionRateAll: parseFloat(executionRateAll.toFixed(1))
    };
  }, [consolidatedProjects]);

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner & Context */}
      <div className="bg-linear-to-r from-slate-900 via-[#004e60] to-[#007b99] rounded-2xl p-5 sm:p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/20 text-white font-bold backdrop-blur-xs flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-amber-300" /> Matriz de Proyecto de Práctica
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 font-semibold">
                Período {activeSemester}
              </span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${fieldInfo.badgeBg} ${fieldInfo.badgeText} ${fieldInfo.borderColor}`}>
                {fieldInfo.label}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
              <span>{currentProject.projectTitle || 'Matriz de Evaluación de Actividades de Proyecto de Prácticas'}</span>
            </h1>

            <p className="text-xs sm:text-sm text-cyan-100 max-w-3xl leading-relaxed">
              Planificación, ejecución por indicadores y caracterización sociodemográfica de la población atendida en {currentStudent.agency}.
            </p>
          </div>

          {/* Quick Actions & Student Switcher */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            {role !== 'ESTUDIANTE' && (
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs">
                <Users className="w-4 h-4 text-cyan-200" />
                <span className="text-cyan-100 font-medium">Practicante:</span>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="bg-transparent text-white font-bold text-xs border-none focus:ring-0 cursor-pointer pr-4"
                >
                  {allowedStudents.map((s) => (
                    <option key={s.id} value={s.id} className="text-slate-900">
                      {s.name} ({s.code}) — {s.psychologyField || 'Clínica'}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              onClick={() => exportPracticeProjectToExcel(currentProject, currentStudent, currentTeacher?.name)}
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-white/20 cursor-pointer shadow-xs"
              title="Descargar matriz individual y ficha sociodemográfica en Excel"
            >
              <Download className="w-4 h-4 text-emerald-300" />
              <span>Exportar Excel</span>
            </button>

            {role === 'ESTUDIANTE' && currentProject.studentSubmissionStatus === 'BORRADOR' && (
              <button
                onClick={handleSubmitToTeacher}
                className="px-4 py-2 rounded-xl bg-[#f39200] hover:bg-[#d98200] text-white text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Send className="w-4 h-4" />
                <span>Enviar a Revisión</span>
              </button>
            )}

            <button
              onClick={handleSaveDraft}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Save className="w-4 h-4" />
              <span>Guardar</span>
            </button>
          </div>
        </div>

        {/* Project KPI mini bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-4 border-t border-white/10 text-xs">
          <div className="bg-black/20 rounded-xl p-2.5 border border-white/10">
            <span className="text-cyan-200 block text-[11px]">Población a Intervenir</span>
            <span className="text-lg font-black text-white">
              {currentProject.sociodemographic?.totalIntervenedPersons || 0} personas
            </span>
          </div>

          <div className="bg-black/20 rounded-xl p-2.5 border border-white/10">
            <span className="text-cyan-200 block text-[11px]">Avance Global Ejecución</span>
            <span className="text-lg font-black text-amber-300">
              {projectStats.globalPercent}%
            </span>
          </div>

          <div className="bg-black/20 rounded-xl p-2.5 border border-white/10">
            <span className="text-cyan-200 block text-[11px]">Metas Cumplidas</span>
            <span className="text-lg font-black text-emerald-300">
              {projectStats.completedCount} / {projectStats.activitiesCount} activ.
            </span>
          </div>

          <div className="bg-black/20 rounded-xl p-2.5 border border-white/10">
            <span className="text-cyan-200 block text-[11px]">Concepto Docente</span>
            <span className="text-xs font-bold text-white flex items-center gap-1 mt-1 truncate">
              {currentProject.teacherMonitoring?.status === 'APROBADO_SATISFACTORIAMENTE' ? (
                <span className="text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Aprobado
                </span>
              ) : currentProject.teacherMonitoring?.status === 'APROBADO_CON_OBSERVACIONES' ? (
                <span className="text-amber-300 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Aprobado c/ Obs.
                </span>
              ) : currentProject.teacherMonitoring?.status === 'EN_OBSERVACION' ? (
                <span className="text-rose-300 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> En Observación
                </span>
              ) : (
                <span className="text-slate-300 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Pendiente
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2 gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setSubTab('matrix')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              subTab === 'matrix'
                ? 'bg-[#007b99] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 bg-white border border-slate-200'
            }`}
          >
            <TableSectionIcon color="rose" />
            <span>1. Matriz de Actividades e Indicadores</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/20 text-white font-bold ml-1">
              {projectStats.activitiesCount}
            </span>
          </button>

          <button
            onClick={() => setSubTab('sociodemographic')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              subTab === 'sociodemographic'
                ? 'bg-[#007b99] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 bg-white border border-slate-200'
            }`}
          >
            <Users className="w-4 h-4 text-cyan-600" />
            <span>2. Caracterización Sociodemográfica</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-cyan-100 text-[#007b99] font-bold ml-1">
              {currentProject.sociodemographic?.totalIntervenedPersons || 0} pers.
            </span>
          </button>

          <button
            onClick={() => setSubTab('monitoring')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              subTab === 'monitoring'
                ? 'bg-[#007b99] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 bg-white border border-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-amber-500" />
            <span>3. Monitoreo y Retroalimentación</span>
            {currentProject.teacherMonitoring?.status && (
              <span className="w-2 h-2 rounded-full bg-emerald-500 ml-1" />
            )}
          </button>

          {(role === 'COORDINADOR' || role === 'DOCENTE_EVALUADOR') && (
            <button
              onClick={() => setSubTab('consolidated')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                subTab === 'consolidated'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100 bg-amber-50/80 border border-amber-300'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-[#f39200]" />
              <span>4. Consolidado Semestral de Cohorte</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#fef5e6] text-[#f39200] font-black border border-[#f39200]/30 ml-1">
                {consolidatedProjects.length} Proy.
              </span>
            </button>
          )}
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Docente Supervisor: <span className="font-bold text-slate-800">{currentStudent.supervisor}</span>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SUB-TAB 1: MATRIZ DE ACTIVIDADES E INDICADORES (Imagen 2) */}
      {/* ======================================================== */}
      {subTab === 'matrix' && (
        <div className="space-y-6">
          {/* Project Header Info Cards */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Título del Proyecto de Práctica:
              </label>
              <input
                type="text"
                value={currentProject.projectTitle || ''}
                onChange={(e) => {
                  const updated = { ...currentProject, projectTitle: e.target.value };
                  onUpdateProject(currentStudent.id, updated);
                }}
                disabled={role === 'DOCENTE_EVALUADOR' && currentProject.studentSubmissionStatus === 'APROBADO'}
                placeholder="Ej. Fortalecimiento de la Regulación Emocional y Adherencia al Tratamiento..."
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#007b99] focus:outline-hidden font-medium text-slate-900 bg-slate-50/50"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Objetivo General del Proyecto:
              </label>
              <input
                type="text"
                value={currentProject.generalObjective || ''}
                onChange={(e) => {
                  const updated = { ...currentProject, generalObjective: e.target.value };
                  onUpdateProject(currentStudent.id, updated);
                }}
                disabled={role === 'DOCENTE_EVALUADOR' && currentProject.studentSubmissionStatus === 'APROBADO'}
                placeholder="Ej. Diseñar, implementar y evaluar un programa de intervención psicoeducativa..."
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#007b99] focus:outline-hidden font-medium text-slate-900 bg-slate-50/50"
              />
            </div>
          </div>

          {/* Table Container with Official 3-Color Header (Image 2) */}
          <div className="bg-white rounded-2xl border border-slate-300 shadow-sm overflow-hidden">
            {/* Top Table Title */}
            <div className="p-4 bg-slate-100 border-b border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-black text-slate-900 tracking-tight uppercase">
                  MATRIZ DE EVALUACIÓN DE ACTIVIDADES DE PROYECTO DE PRÁCTICAS
                </h2>
                <p className="text-xs text-slate-600 font-medium">
                  (Indicadores de ejecución y avance por objetivo específico)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAddActivity(1)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5 text-[#007b99]" />
                  <span>Agregar Actividad</span>
                </button>

                <button
                  onClick={handleAddNewObjective}
                  className="px-3 py-1.5 rounded-lg bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nuevo Objetivo</span>
                </button>
              </div>
            </div>

            {/* Scrollable Table Area */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse min-w-[1200px]">
                {/* MACRO-HEADERS ROW (Exact match with Image 2) */}
                <thead>
                  <tr>
                    {/* 1. DISEÑO/PLANEACIÓN: Red Header */}
                    <th 
                      colSpan={5} 
                      className="bg-[#EF4444] text-white text-center font-black text-xs sm:text-sm py-2.5 px-3 uppercase tracking-wider border-r border-white/30"
                    >
                      DISEÑO / PLANEACIÓN
                    </th>

                    {/* 2. EJECUCIÓN: Yellow/Amber Header */}
                    <th 
                      colSpan={5} 
                      className="bg-[#F59E0B] text-white text-center font-black text-xs sm:text-sm py-2.5 px-3 uppercase tracking-wider border-r border-white/30"
                    >
                      EJECUCIÓN
                    </th>

                    {/* 3. MEDICIÓN/EVALUACIÓN: Green Header */}
                    <th 
                      colSpan={3} 
                      className="bg-[#10B981] text-white text-center font-black text-xs sm:text-sm py-2.5 px-3 uppercase tracking-wider"
                    >
                      MEDICIÓN / EVALUACIÓN
                    </th>
                    <th className="bg-slate-700 text-white text-center font-bold text-xs py-2 px-2 w-12">
                      Acción
                    </th>
                  </tr>

                  {/* COLUMN DETAIL HEADERS (Dark Slate Bars) */}
                  <tr className="bg-slate-700 text-white font-bold text-[11px] leading-tight">
                    {/* Planeación */}
                    <th className="py-2.5 px-2 border-r border-slate-600 text-center w-14">N° de objetivo</th>
                    <th className="py-2.5 px-3 border-r border-slate-600 min-w-[200px]">Objetivo específico</th>
                    <th className="py-2.5 px-2 border-r border-slate-600 text-center w-16">N° de actividad</th>
                    <th className="py-2.5 px-3 border-r border-slate-600 min-w-[220px]">ACTIVIDAD</th>
                    <th className="py-2.5 px-2 border-r border-slate-600 text-center w-24"># ACTIVIDADES PROPUESTAS</th>

                    {/* Ejecución */}
                    <th className="py-2.5 px-2 border-r border-slate-600 text-center w-24"># ACTIVIDADES DESARROLLADAS</th>
                    <th className="py-2.5 px-2 border-r border-slate-600 text-center w-20">% DE EJECUCIÓN</th>
                    <th className="py-2.5 px-2 border-r border-slate-600 text-center w-24"># TOTAL ACTIVIDADES PROPUESTAS</th>
                    <th className="py-2.5 px-2 border-r border-slate-600 text-center w-24"># TOTAL ACTIVIDADES DESARROLLADAS</th>
                    <th className="py-2.5 px-2 border-r border-slate-600 text-center w-24">% DE EJECUCIÓN DEL OBJETIVO</th>

                    {/* Medición */}
                    <th className="py-2.5 px-3 border-r border-slate-600 min-w-[220px]">ANÁLISIS CUALITATIVO / COMENTARIOS</th>
                    <th className="py-2.5 px-2 border-r border-slate-600 min-w-[160px]">EVIDENCIAS</th>
                    <th className="py-2.5 px-2 border-r border-slate-600 text-center w-28">AVANCE</th>
                    <th className="py-2.5 px-1 text-center w-12"></th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="divide-y divide-slate-200">
                  {currentProject.activities.map((act, index) => (
                    <tr key={act.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* N° de objetivo */}
                      <td className="py-2 px-2 border-r border-slate-200 text-center font-bold text-slate-800 bg-rose-50/30">
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={act.objectiveNumber || 1}
                          onChange={(e) => handleCellChange(act.id, 'objectiveNumber', parseInt(e.target.value) || 1)}
                          className="w-10 text-center p-1 rounded-md border border-slate-300 font-bold focus:ring-1 focus:ring-rose-500"
                        />
                      </td>

                      {/* Objetivo específico */}
                      <td className="py-2 px-2 border-r border-slate-200 bg-rose-50/15">
                        <textarea
                          rows={2}
                          value={act.specificObjective || ''}
                          onChange={(e) => handleCellChange(act.id, 'specificObjective', e.target.value)}
                          placeholder="Formular objetivo..."
                          className="w-full text-xs p-1.5 rounded-md border border-slate-300 focus:ring-1 focus:ring-rose-500 font-medium text-slate-900 resize-none bg-white"
                        />
                      </td>

                      {/* N° de actividad */}
                      <td className="py-2 px-2 border-r border-slate-200 text-center font-bold text-slate-800 bg-rose-50/30">
                        <input
                          type="text"
                          value={act.activityNumber || ''}
                          onChange={(e) => handleCellChange(act.id, 'activityNumber', e.target.value)}
                          className="w-12 text-center p-1 rounded-md border border-slate-300 font-bold focus:ring-1 focus:ring-rose-500"
                        />
                      </td>

                      {/* ACTIVIDAD */}
                      <td className="py-2 px-2 border-r border-slate-200 bg-rose-50/15">
                        <textarea
                          rows={2}
                          value={act.activityName || ''}
                          onChange={(e) => handleCellChange(act.id, 'activityName', e.target.value)}
                          placeholder="Descripción de la actividad..."
                          className="w-full text-xs p-1.5 rounded-md border border-slate-300 focus:ring-1 focus:ring-rose-500 font-medium text-slate-900 resize-none bg-white"
                        />
                      </td>

                      {/* # ACTIVIDADES PROPUESTAS */}
                      <td className="py-2 px-2 border-r border-slate-200 text-center font-bold bg-rose-50/30">
                        <input
                          type="number"
                          min={0}
                          value={act.proposedActivitiesCount || 0}
                          onChange={(e) => handleCellChange(act.id, 'proposedActivitiesCount', parseInt(e.target.value) || 0)}
                          className="w-14 text-center p-1 rounded-md border border-slate-300 font-bold focus:ring-1 focus:ring-rose-500 text-slate-900 bg-white"
                        />
                      </td>

                      {/* # ACTIVIDADES DESARROLLADAS */}
                      <td className="py-2 px-2 border-r border-slate-200 text-center font-bold bg-amber-50/30">
                        <input
                          type="number"
                          min={0}
                          value={act.executedActivitiesCount || 0}
                          onChange={(e) => handleCellChange(act.id, 'executedActivitiesCount', parseInt(e.target.value) || 0)}
                          className="w-14 text-center p-1 rounded-md border border-slate-300 font-bold focus:ring-1 focus:ring-amber-500 text-slate-900 bg-white"
                        />
                      </td>

                      {/* % DE EJECUCIÓN (Fórmula automática) */}
                      <td className="py-2 px-2 border-r border-slate-200 text-center bg-amber-50/20 font-black">
                        <span className={`inline-block px-2 py-0.5 rounded-md text-xs ${
                          act.executionPercent >= 90
                            ? 'bg-emerald-100 text-emerald-800'
                            : act.executionPercent >= 60
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          {act.executionPercent}%
                        </span>
                      </td>

                      {/* # TOTAL ACTIVIDADES PROPUESTAS (Por objetivo) */}
                      <td className="py-2 px-2 border-r border-slate-200 text-center font-bold text-slate-700 bg-amber-50/10">
                        {act.objectiveTotalProposed}
                      </td>

                      {/* # TOTAL ACTIVIDADES DESARROLLADAS (Por objetivo) */}
                      <td className="py-2 px-2 border-r border-slate-200 text-center font-bold text-slate-700 bg-amber-50/10">
                        {act.objectiveTotalExecuted}
                      </td>

                      {/* % DE EJECUCIÓN DEL OBJETIVO (Fórmula automática) */}
                      <td className="py-2 px-2 border-r border-slate-200 text-center bg-amber-50/20 font-black">
                        <span className="text-xs text-slate-900 font-black">
                          {act.objectiveExecutionPercent}%
                        </span>
                      </td>

                      {/* ANÁLISIS CUALITATIVO / COMENTARIOS */}
                      <td className="py-2 px-2 border-r border-slate-200 bg-emerald-50/15">
                        <textarea
                          rows={2}
                          value={act.qualitativeAnalysis || ''}
                          onChange={(e) => handleCellChange(act.id, 'qualitativeAnalysis', e.target.value)}
                          placeholder="Describir logros, barreras o aprendizajes..."
                          className="w-full text-xs p-1.5 rounded-md border border-slate-300 focus:ring-1 focus:ring-emerald-500 text-slate-900 resize-none bg-white"
                        />
                      </td>

                      {/* EVIDENCIAS */}
                      <td className="py-2 px-2 border-r border-slate-200 bg-emerald-50/15">
                        <div className="space-y-1">
                          <input
                            type="text"
                            value={act.evidences || ''}
                            onChange={(e) => handleCellChange(act.id, 'evidences', e.target.value)}
                            placeholder="Link Drive, acta, foto..."
                            className="w-full text-xs p-1 rounded-md border border-slate-300 focus:ring-1 focus:ring-emerald-500 text-slate-900 bg-white"
                          />
                          {act.evidences && (act.evidences.startsWith('http://') || act.evidences.startsWith('https://')) && (
                            <a
                              href={act.evidences}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] text-[#007b99] hover:underline font-bold flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" /> Abrir enlace
                            </a>
                          )}
                        </div>
                      </td>

                      {/* AVANCE */}
                      <td className="py-2 px-2 border-r border-slate-200 text-center bg-emerald-50/25">
                        <select
                          value={act.progressStatus || 'PLANEADA'}
                          onChange={(e) => handleCellChange(act.id, 'progressStatus', e.target.value as ActivityProgressStatus)}
                          className="w-full text-[11px] font-bold p-1 rounded-md border border-slate-300 bg-white cursor-pointer"
                        >
                          <option value="PLANEADA">Planeada</option>
                          <option value="EN_EJECUCION">En Ejecución</option>
                          <option value="COMPLETADA">Completada</option>
                          <option value="EN_RIESGO">En Riesgo</option>
                          <option value="CANCELADA">Cancelada</option>
                        </select>
                      </td>

                      {/* Acción */}
                      <td className="py-2 px-1 text-center">
                        <button
                          onClick={() => handleDeleteActivity(act.id)}
                          className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Eliminar actividad"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Summary Bar */}
            <div className="p-3.5 bg-slate-50 border-t border-slate-300 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-700 gap-3 font-semibold">
              <div className="flex items-center gap-4">
                <span>Total Actividades Propuestas: <strong className="text-slate-900">{projectStats.totalProposed}</strong></span>
                <span>Total Desarrolladas: <strong className="text-emerald-700">{projectStats.totalExecuted}</strong></span>
                <span>Cumplimiento Global: <strong className="text-[#007b99]">{projectStats.globalPercent}%</strong></span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500">Última actualización: {currentProject.lastUpdatedByStudent || 'Hoy'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SUB-TAB 2: CARACTERIZACIÓN SOCIODEMOGRÁFICA (Imagen 1) */}
      {/* ======================================================== */}
      {subTab === 'sociodemographic' && (
        <div className="space-y-6">
          {/* Header Card with Total Intervened Persons */}
          <div className="bg-linear-to-r from-[#007b99] to-[#004e60] text-white p-5 rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs uppercase font-black text-amber-300 tracking-wider">
                Impacto y Caracterización Poblacional
              </span>
              <h2 className="text-lg font-black mt-0.5">
                Datos Sociodemográficos de la Población Atendida
              </h2>
              <p className="text-xs text-cyan-100 mt-1 max-w-2xl">
                Registro de variables poblacionales según la directriz institucional amigoniana. Permite consolidar el alcance social de las prácticas formativas.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/20 text-center shrink-0">
              <span className="text-xs text-cyan-100 font-bold block">N° de personas a intervenir / atendidas</span>
              <div className="flex items-center justify-center gap-2 mt-1">
                <input
                  type="number"
                  min={0}
                  value={currentProject.sociodemographic?.totalIntervenedPersons || 0}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 0;
                    handleUpdateSociodemographic((prev) => ({ ...prev, totalIntervenedPersons: val }));
                  }}
                  className="w-28 text-center text-xl font-black bg-white text-slate-900 rounded-xl p-1 shadow-xs border-none focus:ring-2 focus:ring-amber-400"
                />
                <span className="text-xs text-white/80 font-bold">usuarios</span>
              </div>
            </div>
          </div>

          {/* GRID OF 6 SOCIODEMOGRAPHIC SECTIONS (Image 1) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* 1. DISTRIBUCIÓN SEGÚN GÉNERO */}
            <div className="bg-white rounded-2xl p-4.5 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-xs font-black text-slate-900 uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  Distribución según Género
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <SocioInputRow
                  label="Hombre"
                  value={currentProject.sociodemographic?.genderDistribution?.men || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    genderDistribution: { ...p.genderDistribution, men: v }
                  }))}
                />
                <SocioInputRow
                  label="Mujer"
                  value={currentProject.sociodemographic?.genderDistribution?.women || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    genderDistribution: { ...p.genderDistribution, women: v }
                  }))}
                />
                <SocioInputRow
                  label="No binario"
                  value={currentProject.sociodemographic?.genderDistribution?.nonBinary || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    genderDistribution: { ...p.genderDistribution, nonBinary: v }
                  }))}
                />
                <SocioInputRow
                  label="Transgénero"
                  value={currentProject.sociodemographic?.genderDistribution?.transgender || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    genderDistribution: { ...p.genderDistribution, transgender: v }
                  }))}
                />
                <SocioInputRow
                  label="Otro"
                  value={currentProject.sociodemographic?.genderDistribution?.other || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    genderDistribution: { ...p.genderDistribution, other: v }
                  }))}
                />
              </div>
            </div>

            {/* 2. GRUPOS ETARIOS (EDAD) */}
            <div className="bg-white rounded-2xl p-4.5 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-xs font-black text-slate-900 uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  Grupos Etarios (Edad)
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <SocioInputRow
                  label="Primera infancia (0 a 5 años)"
                  value={currentProject.sociodemographic?.ageGroups?.earlyChildhood_0_5 || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    ageGroups: { ...p.ageGroups, earlyChildhood_0_5: v }
                  }))}
                />
                <SocioInputRow
                  label="Infancia (6 a 11 años)"
                  value={currentProject.sociodemographic?.ageGroups?.childhood_6_11 || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    ageGroups: { ...p.ageGroups, childhood_6_11: v }
                  }))}
                />
                <SocioInputRow
                  label="Adolescencia (12 a 17 años)"
                  value={currentProject.sociodemographic?.ageGroups?.adolescence_12_17 || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    ageGroups: { ...p.ageGroups, adolescence_12_17: v }
                  }))}
                />
                <SocioInputRow
                  label="Juventud (18 a 28 años)"
                  value={currentProject.sociodemographic?.ageGroups?.youth_18_28 || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    ageGroups: { ...p.ageGroups, youth_18_28: v }
                  }))}
                />
                <SocioInputRow
                  label="Adultez (29 a 59 años)"
                  value={currentProject.sociodemographic?.ageGroups?.adulthood_29_59 || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    ageGroups: { ...p.ageGroups, adulthood_29_59: v }
                  }))}
                />
                <SocioInputRow
                  label="Vejez (60 años o más)"
                  value={currentProject.sociodemographic?.ageGroups?.elderly_60_plus || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    ageGroups: { ...p.ageGroups, elderly_60_plus: v }
                  }))}
                />
              </div>
            </div>

            {/* 3. NIVEL EDUCATIVO Y SOCIOECONÓMICO */}
            <div className="bg-white rounded-2xl p-4.5 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-xs font-black text-slate-900 uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Nivel Educativo
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <SocioInputRow
                  label="Sin escolaridad"
                  value={currentProject.sociodemographic?.educationLevels?.none || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    educationLevels: { ...p.educationLevels, none: v }
                  }))}
                />
                <SocioInputRow
                  label="Básica Primaria"
                  value={currentProject.sociodemographic?.educationLevels?.primary || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    educationLevels: { ...p.educationLevels, primary: v }
                  }))}
                />
                <SocioInputRow
                  label="Secundaria / Bachillerato"
                  value={currentProject.sociodemographic?.educationLevels?.secondary || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    educationLevels: { ...p.educationLevels, secondary: v }
                  }))}
                />
                <SocioInputRow
                  label="Técnico / Tecnólogo"
                  value={currentProject.sociodemographic?.educationLevels?.technical || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    educationLevels: { ...p.educationLevels, technical: v }
                  }))}
                />
                <SocioInputRow
                  label="Universitario (Pregrado)"
                  value={currentProject.sociodemographic?.educationLevels?.university || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    educationLevels: { ...p.educationLevels, university: v }
                  }))}
                />
                <SocioInputRow
                  label="Posgrado / Especialización"
                  value={currentProject.sociodemographic?.educationLevels?.postgraduate || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    educationLevels: { ...p.educationLevels, postgraduate: v }
                  }))}
                />
              </div>
            </div>

            {/* 4. GRUPOS ÉTNICOS */}
            <div className="bg-white rounded-2xl p-4.5 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-xs font-black text-slate-900 uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-purple-500" />
                  Grupos Étnicos Oficiales
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <SocioInputRow
                  label="Afrocolombianos / Negros"
                  value={currentProject.sociodemographic?.ethnicGroups?.afrocolombian || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    ethnicGroups: { ...p.ethnicGroups, afrocolombian: v }
                  }))}
                />
                <SocioInputRow
                  label="Indígenas"
                  value={currentProject.sociodemographic?.ethnicGroups?.indigenous || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    ethnicGroups: { ...p.ethnicGroups, indigenous: v }
                  }))}
                />
                <SocioInputRow
                  label="Raizales (Archipiélago)"
                  value={currentProject.sociodemographic?.ethnicGroups?.raizal || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    ethnicGroups: { ...p.ethnicGroups, raizal: v }
                  }))}
                />
                <SocioInputRow
                  label="Palenqueros (San Basilio)"
                  value={currentProject.sociodemographic?.ethnicGroups?.palenquero || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    ethnicGroups: { ...p.ethnicGroups, palenquero: v }
                  }))}
                />
                <SocioInputRow
                  label="Rrom o gitanos"
                  value={currentProject.sociodemographic?.ethnicGroups?.rrom || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    ethnicGroups: { ...p.ethnicGroups, rrom: v }
                  }))}
                />
                <SocioInputRow
                  label="Mestizos / Sin adscripción"
                  value={currentProject.sociodemographic?.ethnicGroups?.none_mestizo || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    ethnicGroups: { ...p.ethnicGroups, none_mestizo: v }
                  }))}
                />
              </div>
            </div>

            {/* 5. GRUPO POBLACIONAL PRIORITARIO */}
            <div className="bg-white rounded-2xl p-4.5 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-xs font-black text-slate-900 uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  Grupo Poblacional de Atención
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <SocioInputRow
                  label="Mujeres Gestantes"
                  value={currentProject.sociodemographic?.populationGroups?.pregnant || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    populationGroups: { ...p.populationGroups, pregnant: v }
                  }))}
                />
                <SocioInputRow
                  label="Población LGBTIQ+"
                  value={currentProject.sociodemographic?.populationGroups?.lgbtiq || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    populationGroups: { ...p.populationGroups, lgbtiq: v }
                  }))}
                />
                <SocioInputRow
                  label="Víctimas del conflicto armado"
                  value={currentProject.sociodemographic?.populationGroups?.armedConflictVictims || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    populationGroups: { ...p.populationGroups, armedConflictVictims: v }
                  }))}
                />
                <SocioInputRow
                  label="Población Campesina"
                  value={currentProject.sociodemographic?.populationGroups?.peasant || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    populationGroups: { ...p.populationGroups, peasant: v }
                  }))}
                />
                <SocioInputRow
                  label="Mujeres cabeza de familia"
                  value={currentProject.sociodemographic?.populationGroups?.singleMotherHeads || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    populationGroups: { ...p.populationGroups, singleMotherHeads: v }
                  }))}
                />
                <SocioInputRow
                  label="Población Migrante"
                  value={currentProject.sociodemographic?.populationGroups?.migrants || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    populationGroups: { ...p.populationGroups, migrants: v }
                  }))}
                />
              </div>
            </div>

            {/* 6. PERSONAS EN SITUACIÓN DE DIVERSIDAD */}
            <div className="bg-white rounded-2xl p-4.5 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="text-xs font-black text-slate-900 uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-500" />
                  Diversidad Funcional / Discapacidad
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <SocioInputRow
                  label="Física / Motora"
                  value={currentProject.sociodemographic?.diversityDisability?.physical || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    diversityDisability: { ...p.diversityDisability, physical: v }
                  }))}
                />
                <SocioInputRow
                  label="Auditiva"
                  value={currentProject.sociodemographic?.diversityDisability?.auditory || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    diversityDisability: { ...p.diversityDisability, auditory: v }
                  }))}
                />
                <SocioInputRow
                  label="Visual"
                  value={currentProject.sociodemographic?.diversityDisability?.visual || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    diversityDisability: { ...p.diversityDisability, visual: v }
                  }))}
                />
                <SocioInputRow
                  label="Sordoceguera"
                  value={currentProject.sociodemographic?.diversityDisability?.deafBlind || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    diversityDisability: { ...p.diversityDisability, deafBlind: v }
                  }))}
                />
                <SocioInputRow
                  label="Cognitiva o intelectual"
                  value={currentProject.sociodemographic?.diversityDisability?.cognitive || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    diversityDisability: { ...p.diversityDisability, cognitive: v }
                  }))}
                />
                <SocioInputRow
                  label="Múltiple"
                  value={currentProject.sociodemographic?.diversityDisability?.multiple || 0}
                  onChange={(v) => handleUpdateSociodemographic((p) => ({
                    ...p,
                    diversityDisability: { ...p.diversityDisability, multiple: v }
                  }))}
                />
              </div>
            </div>
          </div>

          {/* 7. OTROS RELEVANTES SEGÚN CAMPO DE APLICACIÓN */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-2">
            <label className="block text-xs font-black text-slate-800 uppercase">
              Otros que se consideren relevantes en función del campo de aplicación ({fieldInfo.label}):
            </label>
            <textarea
              rows={3}
              value={currentProject.sociodemographic?.otherRelevantInfo || ''}
              onChange={(e) => handleUpdateSociodemographic((p) => ({ ...p, otherRelevantInfo: e.target.value }))}
              placeholder="Describa particularidades de la población atendida en la agencia, condiciones de vulnerabilidad territorial o criterios psicomédicos de interés..."
              className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#007b99] focus:outline-hidden font-medium text-slate-900 bg-slate-50/50"
            />
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SUB-TAB 3: MONITOREO Y RETROALIMENTACIÓN PEDAGÓGICA     */}
      {/* ======================================================== */}
      {subTab === 'monitoring' && (
        <div className="space-y-6 max-w-4xl mx-auto">
          <MonitoringFormCard
            project={currentProject}
            student={currentStudent}
            role={role}
            currentTeacherName={currentTeacher?.name || 'Docente Evaluador'}
            onSaveMonitoring={handleSaveTeacherMonitoring}
          />
        </div>
      )}

      {/* ======================================================== */}
      {/* SUB-TAB 4: CONSOLIDADO SEMESTRAL Y MÉTRICAS (COORDINADOR) */}
      {/* ======================================================== */}
      {subTab === 'consolidated' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-black text-slate-900 uppercase">
                  Consolidado Semestre a Semestre • Impacto Institucional
                </h2>
                <p className="text-xs text-slate-500">
                  Agregación sociodemográfica de la población atendida y estado de los proyectos de práctica.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                <Filter className="w-3.5 h-3.5 text-slate-500" />
                <span className="font-bold text-slate-700">Semestre:</span>
                <select
                  value={consolidatedSemester}
                  onChange={(e) => setConsolidatedSemester(e.target.value)}
                  className="bg-transparent text-slate-900 font-bold border-none focus:ring-0 cursor-pointer pr-4"
                >
                  <option value="">Todos los semestres</option>
                  {semesters.map((s) => (
                    <option key={s.id} value={s.code}>
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => exportSemesterProjectsConsolidatedToExcel(
                  consolidatedProjects, 
                  students, 
                  consolidatedSemester || 'General', 
                  currentTeacher?.name
                )}
                className="px-4 py-2 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <Download className="w-4 h-4" />
                <span>Exportar Consolidado (.xlsx)</span>
              </button>
            </div>
          </div>

          {/* 4 Big Consolidated KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 block uppercase">Población Total Intervenida</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-black text-[#007b99]">
                  {consolidatedSocio.grandTotalPersons}
                </span>
                <span className="text-xs text-slate-500 font-semibold">beneficiarios</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                En {consolidatedProjects.length} proyectos registrados en {consolidatedSemester || 'la historia'}.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 block uppercase">Cumplimiento de Actividades</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-black text-amber-500">
                  {consolidatedSocio.executionRateAll}%
                </span>
                <span className="text-xs text-slate-500 font-semibold">tasa promedio</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                {consolidatedSocio.totalExecutedAll} de {consolidatedSocio.totalProposedAll} actividades ejecutadas.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 block uppercase">Población Vulnerable</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-black text-rose-600">
                  {consolidatedSocio.conflictVictims + consolidatedSocio.peasant + consolidatedSocio.singleMothers}
                </span>
                <span className="text-xs text-slate-500 font-semibold">atendidos</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                Víctimas, campesinos y madres cabeza de familia.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 block uppercase">Diversidad e Inclusión</span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-black text-emerald-600">
                  {consolidatedSocio.divPhysical + consolidatedSocio.divAuditory + consolidatedSocio.divVisual + consolidatedSocio.divCognitive + consolidatedSocio.divMultiple}
                </span>
                <span className="text-xs text-slate-500 font-semibold">personas con diversidad</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                Física, sensorial o cognitiva atendida por la facultad.
              </p>
            </div>
          </div>

          {/* Visual Demographic Distribution Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Gender Proportion */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-xs font-black text-slate-900 uppercase">
                Consolidado por Género de la Población Atendida
              </h3>
              <div className="space-y-2 text-xs">
                <ProgressBar
                  label="Mujeres"
                  count={consolidatedSocio.women}
                  total={consolidatedSocio.grandTotalPersons}
                  color="bg-rose-500"
                />
                <ProgressBar
                  label="Hombres"
                  count={consolidatedSocio.men}
                  total={consolidatedSocio.grandTotalPersons}
                  color="bg-blue-500"
                />
                <ProgressBar
                  label="No binario"
                  count={consolidatedSocio.nonBinary}
                  total={consolidatedSocio.grandTotalPersons}
                  color="bg-purple-500"
                />
                <ProgressBar
                  label="Transgénero"
                  count={consolidatedSocio.transgender}
                  total={consolidatedSocio.grandTotalPersons}
                  color="bg-amber-500"
                />
              </div>
            </div>

            {/* Age Distribution */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-xs font-black text-slate-900 uppercase">
                Consolidado por Ciclos Vitales (Grupos Etarios)
              </h3>
              <div className="space-y-2 text-xs">
                <ProgressBar
                  label="Infancia y Adolescencia (0-17 años)"
                  count={consolidatedSocio.earlyChildhood + consolidatedSocio.childhood + consolidatedSocio.adolescence}
                  total={consolidatedSocio.grandTotalPersons}
                  color="bg-amber-500"
                />
                <ProgressBar
                  label="Juventud (18 a 28 años)"
                  count={consolidatedSocio.youth}
                  total={consolidatedSocio.grandTotalPersons}
                  color="bg-emerald-500"
                />
                <ProgressBar
                  label="Adultez (29 a 59 años)"
                  count={consolidatedSocio.adulthood}
                  total={consolidatedSocio.grandTotalPersons}
                  color="bg-[#007b99]"
                />
                <ProgressBar
                  label="Vejez (60+ años)"
                  count={consolidatedSocio.elderly}
                  total={consolidatedSocio.grandTotalPersons}
                  color="bg-slate-600"
                />
              </div>
            </div>
          </div>

          {/* Master Table of Cohort Projects */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-900 uppercase">
                Listado de Proyectos de Práctica en el Semestre
              </h3>
              <span className="text-xs text-slate-500 font-semibold">
                {consolidatedProjects.length} practicantes registrados
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Código</th>
                    <th className="py-2.5 px-3">Practicante</th>
                    <th className="py-2.5 px-3">Agencia & Ámbito</th>
                    <th className="py-2.5 px-3">Proyecto de Práctica</th>
                    <th className="py-2.5 px-3 text-center">Población</th>
                    <th className="py-2.5 px-3 text-center">% Ejecución</th>
                    <th className="py-2.5 px-3 text-center">Estado Monitoreo</th>
                    <th className="py-2.5 px-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {consolidatedProjects.map((proj) => {
                    const st = students.find((s) => s.id === proj.studentId) || {
                      name: 'Estudiante',
                      code: 'N/A',
                      agency: 'Agencia',
                      psychologyField: 'Clínica'
                    } as any;
                    const fInfo = getPsychologyFieldInfo(st.psychologyField);
                    const prop = (proj.activities || []).reduce((a, b) => a + (b.proposedActivitiesCount || 0), 0);
                    const exec = (proj.activities || []).reduce((a, b) => a + (b.executedActivitiesCount || 0), 0);
                    const pct = prop > 0 ? (exec / prop) * 100 : 0;

                    return (
                      <tr key={proj.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-bold text-slate-900">{st.code}</td>
                        <td className="py-2.5 px-3">
                          <span className="font-bold text-slate-900 block">{st.name}</span>
                          <span className="text-[10px] text-slate-500">{st.supervisor}</span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="text-slate-800 block truncate max-w-[180px]">{st.agency}</span>
                          <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold ${fInfo.badgeBg} ${fInfo.badgeText}`}>
                            {fInfo.label}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="text-slate-800 font-medium block truncate max-w-[240px]">
                            {proj.projectTitle || 'Sin título registrado'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold text-[#007b99]">
                          {proj.sociodemographic?.totalIntervenedPersons || 0}
                        </td>
                        <td className="py-2.5 px-3 text-center font-black">
                          <span className={`px-2 py-0.5 rounded-full text-xs ${
                            pct >= 85 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {pct.toFixed(1)}%
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                            proj.teacherMonitoring?.status === 'APROBADO_SATISFACTORIAMENTE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : proj.teacherMonitoring?.status === 'APROBADO_CON_OBSERVACIONES'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                            {proj.teacherMonitoring?.status?.replace(/_/g, ' ') || 'PENDIENTE'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => {
                              setSelectedStudentId(st.id);
                              setSubTab('matrix');
                            }}
                            className="text-xs font-bold text-[#007b99] hover:underline cursor-pointer"
                          >
                            Ver Matriz →
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// HELPER COMPONENTS
// ==========================================

function SocioInputRow({
  label,
  value,
  onChange
}: {
  label: string;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 p-1.5 rounded-lg hover:bg-slate-50 transition-colors">
      <span className="text-slate-700 font-medium">{label}</span>
      <input
        type="number"
        min={0}
        value={value || 0}
        onChange={(e) => onChange(parseInt(e.target.value) || 0)}
        className="w-16 text-right px-2 py-1 text-xs rounded-md border border-slate-300 font-bold text-slate-900 bg-white focus:ring-1 focus:ring-[#007b99]"
      />
    </div>
  );
}

function ProgressBar({
  label,
  count,
  total,
  color = 'bg-[#007b99]'
}: {
  label: string;
  count: number;
  total: number;
  color?: string;
}) {
  const percent = total > 0 ? (count / total) * 100 : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-slate-700 text-xs">
        <span className="font-semibold">{label}</span>
        <span className="font-bold text-slate-900">{count} ({percent.toFixed(1)}%)</span>
      </div>
      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-500`}
          style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
        />
      </div>
    </div>
  );
}

function TableSectionIcon({ color }: { color: 'rose' | 'amber' | 'emerald' }) {
  if (color === 'rose') {
    return <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />;
  }
  if (color === 'amber') {
    return <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />;
  }
  return <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />;
}

function MonitoringFormCard({
  project,
  student,
  role,
  currentTeacherName,
  onSaveMonitoring
}: {
  project: PracticeProjectEvaluation;
  student: Student;
  role: UserRole;
  currentTeacherName: string;
  onSaveMonitoring: (status: ProjectMonitoringStatus, obs: string, recs: string) => void;
}) {
  const [status, setStatus] = useState<ProjectMonitoringStatus>(
    project.teacherMonitoring?.status || 'PENDIENTE_REVISION'
  );
  const [obs, setObs] = useState<string>(project.teacherMonitoring?.generalObservations || '');
  const [recs, setRecs] = useState<string>(project.teacherMonitoring?.pedagogicalRecommendations || '');

  const isReadOnly = role === 'ESTUDIANTE';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold border border-amber-300">
            Seguimiento Académico
          </span>
          <h2 className="text-base sm:text-lg font-black text-slate-900 mt-1">
            Monitoreo y Concepto Oficial del Proyecto de Práctica
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Practicante evaluado: <strong>{student.name}</strong> ({student.code}) — {student.agency}
          </p>
        </div>

        <div className="text-right">
          <span className="text-[11px] text-slate-400 block">Fecha de Monitoreo:</span>
          <span className="text-xs font-bold text-slate-800">
            {project.teacherMonitoring?.monitoringDate || new Date().toISOString().slice(0, 10)}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1.5 uppercase">
            Concepto del Docente Supervisor:
          </label>
          <select
            value={status}
            disabled={isReadOnly}
            onChange={(e) => setStatus(e.target.value as ProjectMonitoringStatus)}
            className="w-full text-xs font-bold p-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-[#007b99] text-slate-900 disabled:bg-slate-100"
          >
            <option value="PENDIENTE_REVISION">⏳ Pendiente de Revisión</option>
            <option value="EN_OBSERVACION">⚠️ En Observación (Requiere Ajustes)</option>
            <option value="APROBADO_CON_OBSERVACIONES">🟡 Aprobado con Observaciones Formativas</option>
            <option value="APROBADO_SATISFACTORIAMENTE">✅ Aprobado Satisfactoriamente</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1.5 uppercase">
            Observaciones Generales y Valoración del Avance:
          </label>
          <textarea
            rows={4}
            value={obs}
            disabled={isReadOnly}
            onChange={(e) => setObs(e.target.value)}
            placeholder="Registre comentarios respecto al cumplimiento del cronograma, relación con la agencia y calidad de las evidencias..."
            className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#007b99] text-slate-900 disabled:bg-slate-100"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1.5 uppercase">
            Recomendaciones Pedagógicas y Plan de Mejora:
          </label>
          <textarea
            rows={3}
            value={recs}
            disabled={isReadOnly}
            onChange={(e) => setRecs(e.target.value)}
            placeholder="Instrucciones formativas y acciones requeridas para el cierre del período..."
            className="w-full text-xs p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#007b99] text-slate-900 disabled:bg-slate-100"
          />
        </div>
      </div>

      {!isReadOnly && (
        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            onClick={() => onSaveMonitoring(status, obs, recs)}
            className="px-5 py-2.5 rounded-xl bg-[#007b99] hover:bg-[#006077] text-white text-xs font-black transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <Save className="w-4 h-4" />
            <span>Registrar Monitoreo Oficial</span>
          </button>
        </div>
      )}
    </div>
  );
}
