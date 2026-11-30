import * as XLSX from 'xlsx';
import {
  AgencyTransportTariff,
  PracticeAgency,
  Student,
  TeacherUser,
  TransportCalculationMode
} from '../types';

export interface TransportBudgetFilters {
  semester: string;
  teacherId: string;
  agencyName: string;
  calculationMode: TransportCalculationMode;
  visitsPerSemester?: number; // Default: 2
}

export interface TeacherAgencyVisitLine {
  agencyName: string;
  agencyId: string;
  originPoint: string;
  destinationZone: string;
  observation: string;
  studentsCount: number;
  studentNames: string[];
  unitTripValue: number;
  tripsPerVisit: number;
  valuePerVisit: number;
  visitsCount: number;
  subtotal: number;
}

export interface TeacherTransportSummary {
  teacherId: string;
  teacherName: string;
  teacherEmail: string;
  uniqueAgenciesCount: number;
  studentsCount: number;
  totalVisits: number;
  totalBudget: number;
  agencies: TeacherAgencyVisitLine[];
}

export interface TransportBudgetProjection {
  filters: TransportBudgetFilters;
  visitsPerSemester: number;
  totalBudget: number;
  totalVisits: number;
  averagePerTeacher: number;
  teachersCount: number;
  uniqueAgenciesCount: number;
  totalStudentsCount: number;
  excludedDeferredCount: number;
  teacherSummaries: TeacherTransportSummary[];
}

const FICTITIOUS_ZONES = [
  'Zona Centro (Prueba)',
  'Zona Norte (Prueba)',
  'Zona Sur (Prueba)',
  'Zona Metropolitana (Prueba)',
  'Zona Periférica (Prueba)'
];

const FICTITIOUS_UNIT_FARES = [5000, 8000, 10000, 12000, 15000];

const FICTITIOUS_OBSERVATIONS = [
  'Tarifa urbana de prueba (editable)',
  'Desplazamiento intermedio de prueba',
  'Zona metropolitana de prueba',
  'Cobertura periférica de prueba'
];

/**
 * Genera tarifas ficticias de prueba para las agencias registradas.
 * No utiliza datos reales externos; todos los valores son simulados y editables.
 */
export function buildDefaultTransportTariffs(
  agencies: PracticeAgency[]
): AgencyTransportTariff[] {
  return (agencies || []).map((agency, idx) => {
    const fare = FICTITIOUS_UNIT_FARES[idx % FICTITIOUS_UNIT_FARES.length];
    const zone = FICTITIOUS_ZONES[idx % FICTITIOUS_ZONES.length];
    const obs = FICTITIOUS_OBSERVATIONS[idx % FICTITIOUS_OBSERVATIONS.length];

    return {
      id: `tariff-${agency.id}`,
      agencyId: agency.id,
      agencyName: agency.name,
      originPoint: 'Universidad Católica Luis Amigó',
      destinationZone: zone,
      unitTripValue: fare,
      tripsPerVisit: 2,
      observation: obs,
      updatedAt: '2026-11-29'
    };
  });
}

/**
 * Sincroniza el listado de tarifas con las agencias actuales del sistema,
 * preservando las tarifas ya editadas y creando registros de prueba para agencias nuevas.
 */
export function syncTariffsWithAgencies(
  existingTariffs: AgencyTransportTariff[],
  agencies: PracticeAgency[]
): AgencyTransportTariff[] {
  const safeExisting = Array.isArray(existingTariffs) ? existingTariffs : [];
  const defaults = buildDefaultTransportTariffs(agencies);

  return (agencies || []).map((agency, idx) => {
    const found = safeExisting.find(
      (t) =>
        t.agencyId === agency.id ||
        t.agencyName.toLowerCase().trim() === agency.name.toLowerCase().trim()
    );
    if (found) {
      return {
        ...found,
        agencyId: agency.id,
        agencyName: agency.name
      };
    }
    return defaults[idx];
  });
}

export function formatCOP(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(value || 0);
}

export function computeTransportBudgetProjection(
  students: Student[],
  teachers: TeacherUser[],
  agencies: PracticeAgency[],
  tariffs: AgencyTransportTariff[],
  filters: TransportBudgetFilters
): TransportBudgetProjection {
  const visitsPerSemester = filters.visitsPerSemester ?? 2;
  const safeStudents = Array.isArray(students) ? students : [];
  const safeTeachers = Array.isArray(teachers) ? teachers : [];
  const syncedTariffs = syncTariffsWithAgencies(tariffs, agencies);

  let excludedDeferredCount = 0;

  const filteredStudents = safeStudents.filter((student) => {
    const studentSemester = student?.semester || '2026-2';
    if (filters.semester !== 'ALL' && studentSemester !== filters.semester) {
      return false;
    }
    if (student?.isDeferred) {
      excludedDeferredCount += 1;
      return false;
    }
    if (
      filters.teacherId !== 'ALL' &&
      (student?.assignedTeacherId || '') !== filters.teacherId
    ) {
      return false;
    }
    if (
      filters.agencyName !== 'ALL' &&
      (student?.agency || '') !== filters.agencyName
    ) {
      return false;
    }
    return true;
  });

  const teacherMap = new Map<
    string,
    {
      teacherId: string;
      teacherName: string;
      teacherEmail: string;
      agencyStudents: Map<string, Student[]>;
    }
  >();

  filteredStudents.forEach((student) => {
    const teacherId = student.assignedTeacherId || `unassigned-${student.supervisor || 'sin-docente'}`;
    const teacherObj = safeTeachers.find((t) => t.id === student.assignedTeacherId);
    const teacherName =
      teacherObj?.name || student.supervisor || 'Docente sin asignar';
    const teacherEmail = teacherObj?.email || '—';

    if (!teacherMap.has(teacherId)) {
      teacherMap.set(teacherId, {
        teacherId,
        teacherName,
        teacherEmail,
        agencyStudents: new Map()
      });
    }

    const entry = teacherMap.get(teacherId)!;
    const agencyKey = student.agency || 'Agencia sin asignar';
    if (!entry.agencyStudents.has(agencyKey)) {
      entry.agencyStudents.set(agencyKey, []);
    }
    entry.agencyStudents.get(agencyKey)!.push(student);
  });

  const globalUniqueAgencies = new Set<string>();
  const teacherSummaries: TeacherTransportSummary[] = [];

  teacherMap.forEach((tEntry) => {
    const agencyLines: TeacherAgencyVisitLine[] = [];
    let teacherTotalBudget = 0;
    let teacherTotalVisits = 0;
    let teacherStudentsCount = 0;

    tEntry.agencyStudents.forEach((assignedList, agencyName) => {
      globalUniqueAgencies.add(agencyName);
      const tariff = syncedTariffs.find(
        (tf) => tf.agencyName.toLowerCase().trim() === agencyName.toLowerCase().trim()
      );
      const unitTripValue = tariff?.unitTripValue ?? 0;
      const tripsPerVisit = tariff?.tripsPerVisit ?? 2;
      const valuePerVisit = unitTripValue * tripsPerVisit;
      const studentsCount = assignedList.length;

      const visitsCount =
        filters.calculationMode === 'POR_ESTUDIANTE'
          ? visitsPerSemester * studentsCount
          : visitsPerSemester;

      const subtotal = valuePerVisit * visitsCount;

      teacherTotalBudget += subtotal;
      teacherTotalVisits += visitsCount;
      teacherStudentsCount += studentsCount;

      agencyLines.push({
        agencyName,
        agencyId: tariff?.agencyId || agencyName,
        originPoint: tariff?.originPoint || 'Universidad Católica Luis Amigó',
        destinationZone: tariff?.destinationZone || 'Sin zona asignada',
        observation: tariff?.observation || '',
        studentsCount,
        studentNames: assignedList.map((s) => s.name),
        unitTripValue,
        tripsPerVisit,
        valuePerVisit,
        visitsCount,
        subtotal
      });
    });

    agencyLines.sort((a, b) => b.subtotal - a.subtotal);

    teacherSummaries.push({
      teacherId: tEntry.teacherId,
      teacherName: tEntry.teacherName,
      teacherEmail: tEntry.teacherEmail,
      uniqueAgenciesCount: agencyLines.length,
      studentsCount: teacherStudentsCount,
      totalVisits: teacherTotalVisits,
      totalBudget: teacherTotalBudget,
      agencies: agencyLines
    });
  });

  teacherSummaries.sort((a, b) => b.totalBudget - a.totalBudget);

  const totalBudget = teacherSummaries.reduce((acc, t) => acc + t.totalBudget, 0);
  const totalVisits = teacherSummaries.reduce((acc, t) => acc + t.totalVisits, 0);
  const teachersCount = teacherSummaries.length;
  const averagePerTeacher =
    teachersCount > 0 ? Math.round(totalBudget / teachersCount) : 0;

  return {
    filters,
    visitsPerSemester,
    totalBudget,
    totalVisits,
    averagePerTeacher,
    teachersCount,
    uniqueAgenciesCount: globalUniqueAgencies.size,
    totalStudentsCount: filteredStudents.length,
    excludedDeferredCount,
    teacherSummaries
  };
}

export function exportTransportBudgetToExcel(
  projection: TransportBudgetProjection,
  tariffs: AgencyTransportTariff[],
  semesterLabel: string
): void {
  const wb = XLSX.utils.book_new();

  // Hoja 1: Desglose detallado Docente - Agencia
  const detailRows: Record<string, string | number>[] = [];
  projection.teacherSummaries.forEach((teacher) => {
    teacher.agencies.forEach((ag) => {
      detailRows.push({
        'Periodo Académico': semesterLabel,
        'Docente Asesor': teacher.teacherName,
        'Correo Docente': teacher.teacherEmail,
        'Agencia de Práctica': ag.agencyName,
        'Punto Inicial': ag.originPoint,
        'Sector / Destino': ag.destinationZone,
        'Estudiantes Asignados': ag.studentsCount,
        'Valor por Trayecto (COP)': ag.unitTripValue,
        'Trayectos por Visita': ag.tripsPerVisit,
        'Valor Unitario Visita (COP)': ag.valuePerVisit,
        'Visitas Semestrales': ag.visitsCount,
        'Subtotal Semestral (COP)': ag.subtotal,
        'Observación': ag.observation || '—'
      });
    });
  });

  detailRows.push({
    'Periodo Académico': semesterLabel,
    'Docente Asesor': 'GRAN TOTAL GENERAL',
    'Correo Docente': '',
    'Agencia de Práctica': `${projection.uniqueAgenciesCount} agencias`,
    'Punto Inicial': '',
    'Sector / Destino': '',
    'Estudiantes Asignados': projection.totalStudentsCount,
    'Valor por Trayecto (COP)': '',
    'Trayectos por Visita': '',
    'Valor Unitario Visita (COP)': '',
    'Visitas Semestrales': projection.totalVisits,
    'Subtotal Semestral (COP)': projection.totalBudget,
    'Observación': `Modo: ${
      projection.filters.calculationMode === 'POR_AGENCIA'
        ? '2 visitas por agencia asignada'
        : '2 visitas por estudiante asignado'
    }`
  });

  const wsDetail = XLSX.utils.json_to_sheet(detailRows);
  XLSX.utils.book_append_sheet(wb, wsDetail, 'Proyección Detallada');

  // Hoja 2: Resumen por Docente
  const teacherRows = projection.teacherSummaries.map((t) => ({
    'Periodo Académico': semesterLabel,
    'Docente Asesor': t.teacherName,
    'Agencias Asignadas': t.uniqueAgenciesCount,
    'Estudiantes Asignados': t.studentsCount,
    'Total Visitas Semestre': t.totalVisits,
    'Presupuesto Semestral (COP)': t.totalBudget
  }));
  const wsTeachers = XLSX.utils.json_to_sheet(teacherRows);
  XLSX.utils.book_append_sheet(wb, wsTeachers, 'Resumen por Docente');

  // Hoja 3: Tarifario Parametrizable por Agencia
  const tariffRows = (tariffs || []).map((tf) => ({
    'Agencia de Práctica': tf.agencyName,
    'Punto Inicial': tf.originPoint,
    'Sector / Destino': tf.destinationZone,
    'Valor por Trayecto (COP)': tf.unitTripValue,
    'Número de Trayectos': tf.tripsPerVisit,
    'Valor Total por Visita (COP)': tf.unitTripValue * tf.tripsPerVisit,
    'Observación': tf.observation || ''
  }));
  const wsTariffs = XLSX.utils.json_to_sheet(tariffRows);
  XLSX.utils.book_append_sheet(wb, wsTariffs, 'Tarifario Agencias');

  const safeSem = semesterLabel.replace(/[^a-zA-Z0-9_-]/g, '_');
  XLSX.writeFile(wb, `Transporte_Visitas_${safeSem}.xlsx`);
}

export function exportTransportBudgetToCSV(
  projection: TransportBudgetProjection,
  semesterLabel: string
): void {
  const headers = [
    'Periodo',
    'Docente Asesor',
    'Agencia de Práctica',
    'Punto Inicial',
    'Sector - Destino',
    'Estudiantes',
    'Valor Trayecto',
    'Trayectos por Visita',
    'Valor por Visita',
    'Visitas Semestre',
    'Subtotal Semestral',
    'Observación'
  ];

  const escapeCsv = (val: string | number) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const lines = [headers.join(',')];
  projection.teacherSummaries.forEach((teacher) => {
    teacher.agencies.forEach((ag) => {
      lines.push(
        [
          semesterLabel,
          teacher.teacherName,
          ag.agencyName,
          ag.originPoint,
          ag.destinationZone,
          ag.studentsCount,
          ag.unitTripValue,
          ag.tripsPerVisit,
          ag.valuePerVisit,
          ag.visitsCount,
          ag.subtotal,
          ag.observation || ''
        ]
          .map(escapeCsv)
          .join(',')
      );
    });
  });

  const blob = new Blob(['\uFEFF' + lines.join('\n')], {
    type: 'text/csv;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Transporte_Visitas_${semesterLabel.replace(/[^a-zA-Z0-9_-]/g, '_')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
