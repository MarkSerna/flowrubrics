import * as XLSX from 'xlsx';

export type VinculationType = 'CONVENIO' | 'CONTRATO_APRENDIZAJE';

export type StudentArticleType = 'EL' | 'LA';

export type AdvisorRoleType = 'ASESOR' | 'ASESORA';

export type PracticeModalityType =
  | 'Presencial'
  | 'Teletrabajo'
  | 'Trabajo en casa'
  | 'Híbrida';

export type StudentSituationType =
  | 'Estudiante activo'
  | 'Retirado'
  | 'Egresado no titulado'
  | 'Graduado';

export interface CertificateBulkRecord {
  rowNumber: number;
  vinculationType: VinculationType;
  studentArticle: StudentArticleType;
  studentName: string;
  docNumber: string;
  psychologyField: string;
  agencyName: string;
  agencyNit: string;
  agencyAddress: string;
  responsibilities: string[];
  weeklyHours: number;
  semesterHours?: number;
  specificUnit: string;
  advisorRole?: AdvisorRoleType;
  advisorName: string;
  practiceModality: PracticeModalityType;
  studentSituation: StudentSituationType;
  // Campos específicos Convenio
  levelApplied?: 'NIVEL_1' | 'NIVEL_2' | 'AMBOS';
  level1StartDate?: string;
  level1EndDate?: string;
  level2StartDate?: string;
  level2EndDate?: string;
  // Campos específicos Contrato de Aprendizaje (continuo I y II)
  continuousStartDate?: string;
  continuousEndDate?: string;
  // Metadatos institucionales opcionales
  city: string;
  programName: string;
  sniesCode: string;
  programModality?: string;
  coordinatorName?: string;
  coordinatorDoc?: string;
  expeditionDate: string;
  includeDigitalCertNote?: boolean;
}

export interface CertificateValidationError {
  rowNumber: number;
  studentName: string;
  vinculationRaw: string;
  field: string;
  message: string;
}

export interface CertificateBulkParseResult {
  totalRows: number;
  validRows: CertificateBulkRecord[];
  errors: CertificateValidationError[];
}

export const CERTIFICATE_TEMPLATE_COLUMNS = [
  {
    key: 'Tipo_Vinculacion',
    category: 'Común (Obligatorio)',
    description: 'Valores permitidos: CONVENIO o CONTRATO_APRENDIZAJE. Define la lógica de fechas y niveles.'
  },
  {
    key: 'Articulo_Estudiante',
    category: 'Común (Obligatorio)',
    description: 'Valores permitidos: El o La (define "El estudiante ... identificado" o "La estudiante ... identificada").'
  },
  {
    key: 'Nombre_Estudiante',
    category: 'Común (Obligatorio)',
    description: 'Nombre completo del estudiante o egresado certificado.'
  },
  {
    key: 'Cedula',
    category: 'Común (Obligatorio)',
    description: 'Número de cédula de ciudadanía (sin puntos ni espacios preferiblemente).'
  },
  {
    key: 'Ambito_Practica',
    category: 'Común (Obligatorio)',
    description: 'Ej. organizacional, social comunitario, clínico, educativo, jurídico, deportivo.'
  },
  {
    key: 'Agencia_Practica',
    category: 'Común (Obligatorio)',
    description: 'Razón social o nombre oficial de la agencia de práctica.'
  },
  {
    key: 'NIT_Agencia',
    category: 'Común (Obligatorio)',
    description: 'NIT o identificación tributaria de la agencia (ej. 900123456-7).'
  },
  {
    key: 'Domicilio_Agencia',
    category: 'Común (Obligatorio)',
    description: 'Dirección física y ciudad de la agencia.'
  },
  {
    key: 'Responsabilidades',
    category: 'Común (Obligatorio)',
    description: 'Funciones desarrolladas separadas por punto y coma (;).'
  },
  {
    key: 'Horas_Semanales',
    category: 'Solo CONTRATO_APRENDIZAJE',
    description: 'Número entero de horas semanales dedicadas en Contrato de Aprendizaje (ej. 44).'
  },
  {
    key: 'Horas_Semestrales',
    category: 'Solo CONVENIO',
    description: 'Total de horas semestrales dedicadas en Convenio de Práctica (ej. 336).'
  },
  {
    key: 'Unidad_Especifica',
    category: 'Común (Obligatorio)',
    description: 'Área o unidad donde desarrolló la práctica (ej. Selección, APS).'
  },
  {
    key: 'Asesor_o_Asesora',
    category: 'Común (Obligatorio)',
    description: 'Indique "Asesor" o "Asesora" (define si el certificado dice Asesor asignado o Asesora asignada).'
  },
  {
    key: 'Asesor_Asignado',
    category: 'Común (Obligatorio)',
    description: 'Nombre completo del docente asesor asignado (sin títulos como Dra. o Mg.).'
  },
  {
    key: 'Modalidad_Realizacion',
    category: 'Común (Obligatorio)',
    description: 'Presencial | Teletrabajo | Trabajo en casa | Híbrida.'
  },
  {
    key: 'Situacion_Actual',
    category: 'Común (Obligatorio)',
    description: 'Estudiante activo | Retirado | Egresado no titulado | Graduado.'
  },
  {
    key: 'Nivel_Convenio',
    category: 'Solo CONVENIO',
    description: 'NIVEL_1 | NIVEL_2 | AMBOS (ignorado en CONTRATO_APRENDIZAJE).'
  },
  {
    key: 'Fecha_Inicio_Nivel_1',
    category: 'Solo CONVENIO',
    description: 'Formato YYYY-MM-DD (obligatorio si Nivel_Convenio es NIVEL_1 o AMBOS).'
  },
  {
    key: 'Fecha_Fin_Nivel_1',
    category: 'Solo CONVENIO',
    description: 'Formato YYYY-MM-DD (obligatorio si Nivel_Convenio es NIVEL_1 o AMBOS).'
  },
  {
    key: 'Fecha_Inicio_Nivel_2',
    category: 'Solo CONVENIO',
    description: 'Formato YYYY-MM-DD (obligatorio si Nivel_Convenio es NIVEL_2 o AMBOS).'
  },
  {
    key: 'Fecha_Fin_Nivel_2',
    category: 'Solo CONVENIO',
    description: 'Formato YYYY-MM-DD (obligatorio si Nivel_Convenio es NIVEL_2 o AMBOS).'
  },
  {
    key: 'Fecha_Inicio_Continua_I_y_II',
    category: 'Solo CONTRATO_APRENDIZAJE',
    description: 'Formato YYYY-MM-DD. Fecha inicial continua que unifica Nivel I y II.'
  },
  {
    key: 'Fecha_Fin_Continua_I_y_II',
    category: 'Solo CONTRATO_APRENDIZAJE',
    description: 'Formato YYYY-MM-DD. Fecha final continua que unifica Nivel I y II.'
  },
  {
    key: 'Ciudad_Expedicion',
    category: 'Opcional',
    description: 'Por defecto Manizales.'
  },
  {
    key: 'Fecha_Expedicion',
    category: 'Opcional',
    description: 'Formato YYYY-MM-DD. Por defecto fecha actual.'
  }
];

export function downloadCertificatesTemplate(): void {
  const wb = XLSX.utils.book_new();

  const sampleRows = [
    {
      Tipo_Vinculacion: 'CONVENIO',
      Articulo_Estudiante: 'La',
      Nombre_Estudiante: 'Estudiante Ejemplo Convenio',
      Cedula: '1005001001',
      Ambito_Practica: 'social comunitario',
      Agencia_Practica: 'Entidad Ejemplo Municipal',
      NIT_Agencia: '890123456-1',
      Domicilio_Agencia: 'Calle 10 # 20-30, Manizales',
      Responsabilidades:
        'Caracterización familiar; Diagnóstico psicosocial; Acompañamiento en jornadas comunitarias',
      Horas_Semanales: '',
      Horas_Semestrales: 336,
      Unidad_Especifica: 'Atención Primaria Social',
      Asesor_o_Asesora: 'Asesor',
      Asesor_Asignado: 'Docente Asesor Ejemplo',
      Modalidad_Realizacion: 'Presencial',
      Situacion_Actual: 'Graduado',
      Nivel_Convenio: 'AMBOS',
      Fecha_Inicio_Nivel_1: '2025-07-29',
      Fecha_Fin_Nivel_1: '2025-11-17',
      Fecha_Inicio_Nivel_2: '2026-02-04',
      Fecha_Fin_Nivel_2: '2026-05-27',
      Fecha_Inicio_Continua_I_y_II: '',
      Fecha_Fin_Continua_I_y_II: '',
      Ciudad_Expedicion: 'Manizales',
      Fecha_Expedicion: '2026-07-10'
    },
    {
      Tipo_Vinculacion: 'CONTRATO_APRENDIZAJE',
      Articulo_Estudiante: 'El',
      Nombre_Estudiante: 'Estudiante Ejemplo Aprendizaje',
      Cedula: '1005002002',
      Ambito_Practica: 'organizacional',
      Agencia_Practica: 'Organización Ejemplo S.A.S.',
      NIT_Agencia: '900987654-2',
      Domicilio_Agencia: 'Carrera 25 # 40-15, Manizales',
      Responsabilidades:
        'Apoyo a reclutamiento y selección; Elaboración de informes; Fortalecimiento de dinámicas grupales',
      Horas_Semanales: 44,
      Horas_Semestrales: '',
      Unidad_Especifica: 'Selección',
      Asesor_o_Asesora: 'Asesora',
      Asesor_Asignado: 'Docente Asesor Ejemplo',
      Modalidad_Realizacion: 'Presencial',
      Situacion_Actual: 'Graduado',
      Nivel_Convenio: '',
      Fecha_Inicio_Nivel_1: '',
      Fecha_Fin_Nivel_1: '',
      Fecha_Inicio_Nivel_2: '',
      Fecha_Fin_Nivel_2: '',
      Fecha_Inicio_Continua_I_y_II: '2024-11-19',
      Fecha_Fin_Continua_I_y_II: '2025-11-18',
      Ciudad_Expedicion: 'Manizales',
      Fecha_Expedicion: '2026-07-10'
    }
  ];

  const wsData = XLSX.utils.json_to_sheet(sampleRows);
  XLSX.utils.book_append_sheet(wb, wsData, 'Certificados');

  const guideRows = CERTIFICATE_TEMPLATE_COLUMNS.map((col) => ({
    Columna: col.key,
    Categoria: col.category,
    Instrucciones_Llenado: col.description
  }));
  const wsGuide = XLSX.utils.json_to_sheet(guideRows);
  XLSX.utils.book_append_sheet(wb, wsGuide, 'Guia_de_Llenado');

  XLSX.writeFile(wb, 'Plantilla_Cargue_Masivo_Certificados.xlsx');
}

function normalizeDateString(raw: unknown): string {
  if (raw === null || raw === undefined || raw === '') return '';
  if (typeof raw === 'number') {
    const parsed = XLSX.SSF.parse_date_code(raw);
    if (parsed && parsed.y && parsed.m && parsed.d) {
      const m = String(parsed.m).padStart(2, '0');
      const d = String(parsed.d).padStart(2, '0');
      return `${parsed.y}-${m}-${d}`;
    }
  }
  const str = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const slashMatch = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (slashMatch) {
    return `${slashMatch[3]}-${slashMatch[2]}-${slashMatch[1]}`;
  }
  return str;
}

function isValidIsoDate(val: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
  const date = new Date(`${val}T00:00:00`);
  return !Number.isNaN(date.getTime());
}

function detectVinculationType(raw: string): VinculationType | null {
  const norm = raw
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (norm.includes('APRENDIZAJE')) return 'CONTRATO_APRENDIZAJE';
  if (norm.includes('CONVENIO')) return 'CONVENIO';
  return null;
}

function detectStudentArticle(raw: string): StudentArticleType | null {
  const norm = raw
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (norm === 'EL' || norm === 'M' || norm === 'MASCULINO') return 'EL';
  if (norm === 'LA' || norm === 'F' || norm === 'FEMENINO') return 'LA';
  return null;
}

function detectAdvisorRole(raw: string): AdvisorRoleType | null {
  const norm = raw
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (!norm) return 'ASESOR';
  if (norm === 'ASESOR' || norm === 'M' || norm === 'MASCULINO' || norm === 'EL') return 'ASESOR';
  if (norm === 'ASESORA' || norm === 'F' || norm === 'FEMENINO' || norm === 'LA') return 'ASESORA';
  return null;
}

function stripAdvisorTitle(raw: string): string {
  return raw
    .trim()
    .replace(/^(?:Dra?\.?|Mg\.?|Msc\.?|PhD\.?|Esp\.?|Lic\.?|Ps\.?)\s+/i, '')
    .trim();
}

function normalizeModality(raw: string): PracticeModalityType {
  const norm = raw.trim().toLowerCase();
  if (norm.includes('tele')) return 'Teletrabajo';
  if (norm.includes('casa')) return 'Trabajo en casa';
  if (norm.includes('hibrid') || norm.includes('híbrid')) return 'Híbrida';
  return 'Presencial';
}

function normalizeSituation(raw: string): StudentSituationType {
  const norm = raw.trim().toLowerCase();
  if (norm.includes('retirado')) return 'Retirado';
  if (norm.includes('egresado')) return 'Egresado no titulado';
  if (norm.includes('activo')) return 'Estudiante activo';
  return 'Graduado';
}

export async function parseAndValidateCertificatesFile(
  file: File
): Promise<CertificateBulkParseResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[firstSheetName];

  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: ''
  });

  const validRows: CertificateBulkRecord[] = [];
  const errors: CertificateValidationError[] = [];

  rawRows.forEach((row, idx) => {
    const rowNumber = idx + 2; // +1 header, +1 1-based
    const studentName = String(row.Nombre_Estudiante || '').trim();
    const docNumber = String(row.Cedula || '').trim();
    const vinculationRaw = String(row.Tipo_Vinculacion || '').trim();
    const vinculationType = detectVinculationType(vinculationRaw);
    const articleRaw = String(
      row.Articulo_Estudiante || row.El_o_La || row.Articulo || row.Genero || ''
    ).trim();
    const studentArticle = detectStudentArticle(articleRaw);

    const addErr = (field: string, message: string) => {
      errors.push({
        rowNumber,
        studentName: studentName || '(Sin nombre)',
        vinculationRaw: vinculationRaw || '(Vacío)',
        field,
        message
      });
    };

    if (!vinculationType) {
      addErr(
        'Tipo_Vinculacion',
        'Debe especificar CONVENIO o CONTRATO_APRENDIZAJE.'
      );
      return;
    }

    if (!studentArticle) {
      addErr('Articulo_Estudiante', 'Obligatorio: indique "El" o "La".');
    }

    if (!studentName) addErr('Nombre_Estudiante', 'Campo obligatorio.');
    if (!docNumber) addErr('Cedula', 'Campo obligatorio.');

    const psychologyField = String(row.Ambito_Practica || '').trim();
    const agencyName = String(row.Agencia_Practica || '').trim();
    const agencyNit = String(row.NIT_Agencia || '').trim();
    const agencyAddress = String(row.Domicilio_Agencia || '').trim();
    const respRaw = String(row.Responsabilidades || '').trim();
    const weeklyHoursRaw = Number(row.Horas_Semanales);
    const semesterHoursRaw = Number(
      row.Horas_Semestrales ?? row.Total_Horas_Semestre ?? row.Horas_Semestre
    );
    let weeklyHours = 0;
    let semesterHours: number | undefined = undefined;
    if (vinculationType === 'CONVENIO') {
      if (Number.isFinite(semesterHoursRaw) && semesterHoursRaw > 0) {
        semesterHours = Math.round(semesterHoursRaw);
        weeklyHours = semesterHours;
      } else {
        addErr(
          'Horas_Semestrales',
          'Obligatorio para CONVENIO: indique el total de horas semestrales (ej. 336).'
        );
      }
    } else {
      if (Number.isFinite(weeklyHoursRaw) && weeklyHoursRaw > 0) {
        weeklyHours = Math.round(weeklyHoursRaw);
      } else {
        addErr(
          'Horas_Semanales',
          'Obligatorio para CONTRATO_APRENDIZAJE: debe ser mayor a 0 (ej. 44).'
        );
      }
    }
    const specificUnit = String(row.Unidad_Especifica || '').trim();
    const advisorRoleRaw = String(
      row.Asesor_o_Asesora || row.Tipo_Asesor || row.Genero_Asesor || ''
    );
    const advisorRole = detectAdvisorRole(advisorRoleRaw);
    const advisorName = stripAdvisorTitle(String(row.Asesor_Asignado || ''));

    if (!psychologyField) addErr('Ambito_Practica', 'Campo obligatorio.');
    if (!agencyName) addErr('Agencia_Practica', 'Campo obligatorio.');
    if (!agencyNit) addErr('NIT_Agencia', 'Campo obligatorio.');
    if (!agencyAddress) addErr('Domicilio_Agencia', 'Campo obligatorio.');
    if (!respRaw) addErr('Responsabilidades', 'Debe incluir al menos una responsabilidad.');
    if (!specificUnit) addErr('Unidad_Especifica', 'Campo obligatorio.');
    if (!advisorRole) addErr('Asesor_o_Asesora', 'Indique "Asesor" o "Asesora".');
    if (!advisorName) addErr('Asesor_Asignado', 'Campo obligatorio.');

    const rowErrorsBeforeDates = errors.filter((e) => e.rowNumber === rowNumber).length;

    let levelApplied: 'NIVEL_1' | 'NIVEL_2' | 'AMBOS' = 'AMBOS';
    let level1StartDate = '';
    let level1EndDate = '';
    let level2StartDate = '';
    let level2EndDate = '';
    let continuousStartDate = '';
    let continuousEndDate = '';

    if (vinculationType === 'CONVENIO') {
      const rawLvl = String(row.Nivel_Convenio || 'AMBOS')
        .trim()
        .toUpperCase();
      if (rawLvl === 'NIVEL_1' || rawLvl === '1') levelApplied = 'NIVEL_1';
      else if (rawLvl === 'NIVEL_2' || rawLvl === '2') levelApplied = 'NIVEL_2';
      else levelApplied = 'AMBOS';

      level1StartDate = normalizeDateString(row.Fecha_Inicio_Nivel_1);
      level1EndDate = normalizeDateString(row.Fecha_Fin_Nivel_1);
      level2StartDate = normalizeDateString(row.Fecha_Inicio_Nivel_2);
      level2EndDate = normalizeDateString(row.Fecha_Fin_Nivel_2);

      if (levelApplied === 'NIVEL_1' || levelApplied === 'AMBOS') {
        if (!isValidIsoDate(level1StartDate)) {
          addErr('Fecha_Inicio_Nivel_1', 'Fecha inválida o vacía (use YYYY-MM-DD).');
        }
        if (!isValidIsoDate(level1EndDate)) {
          addErr('Fecha_Fin_Nivel_1', 'Fecha inválida o vacía (use YYYY-MM-DD).');
        }
        if (
          isValidIsoDate(level1StartDate) &&
          isValidIsoDate(level1EndDate) &&
          level1EndDate < level1StartDate
        ) {
          addErr('Fecha_Fin_Nivel_1', 'No puede ser anterior a Fecha_Inicio_Nivel_1.');
        }
      }

      if (levelApplied === 'NIVEL_2' || levelApplied === 'AMBOS') {
        if (!isValidIsoDate(level2StartDate)) {
          addErr('Fecha_Inicio_Nivel_2', 'Fecha inválida o vacía (use YYYY-MM-DD).');
        }
        if (!isValidIsoDate(level2EndDate)) {
          addErr('Fecha_Fin_Nivel_2', 'Fecha inválida o vacía (use YYYY-MM-DD).');
        }
        if (
          isValidIsoDate(level2StartDate) &&
          isValidIsoDate(level2EndDate) &&
          level2EndDate < level2StartDate
        ) {
          addErr('Fecha_Fin_Nivel_2', 'No puede ser anterior a Fecha_Inicio_Nivel_2.');
        }
      }
    } else {
      // CONTRATO_APRENDIZAJE: unifica Nivel I y Nivel II con fechas continuas
      continuousStartDate = normalizeDateString(row.Fecha_Inicio_Continua_I_y_II);
      continuousEndDate = normalizeDateString(row.Fecha_Fin_Continua_I_y_II);

      if (!isValidIsoDate(continuousStartDate)) {
        addErr(
          'Fecha_Inicio_Continua_I_y_II',
          'Obligatoria para Contrato de Aprendizaje (formato YYYY-MM-DD).'
        );
      }
      if (!isValidIsoDate(continuousEndDate)) {
        addErr(
          'Fecha_Fin_Continua_I_y_II',
          'Obligatoria para Contrato de Aprendizaje (formato YYYY-MM-DD).'
        );
      }
      if (
        isValidIsoDate(continuousStartDate) &&
        isValidIsoDate(continuousEndDate) &&
        continuousEndDate < continuousStartDate
      ) {
        addErr(
          'Fecha_Fin_Continua_I_y_II',
          'No puede ser anterior a Fecha_Inicio_Continua_I_y_II.'
        );
      }
    }

    const rowErrorsTotal = errors.filter((e) => e.rowNumber === rowNumber).length;
    if (rowErrorsTotal > rowErrorsBeforeDates || rowErrorsTotal > 0) {
      return;
    }

    const responsibilities = respRaw
      .split(/[;\n]+/)
      .map((r) => r.trim())
      .filter(Boolean);

    const expDateRaw = normalizeDateString(row.Fecha_Expedicion);
    const expeditionDate = isValidIsoDate(expDateRaw)
      ? expDateRaw
      : new Date().toISOString().slice(0, 10);

    validRows.push({
      rowNumber,
      vinculationType,
      studentArticle: studentArticle || 'EL',
      studentName,
      docNumber,
      psychologyField,
      agencyName,
      agencyNit,
      agencyAddress,
      responsibilities,
      weeklyHours,
      semesterHours,
      specificUnit,
      advisorRole: advisorRole || 'ASESOR',
      advisorName,
      practiceModality: normalizeModality(String(row.Modalidad_Realizacion || 'Presencial')),
      studentSituation: normalizeSituation(String(row.Situacion_Actual || 'Graduado')),
      levelApplied,
      level1StartDate: level1StartDate || undefined,
      level1EndDate: level1EndDate || undefined,
      level2StartDate: level2StartDate || undefined,
      level2EndDate: level2EndDate || undefined,
      continuousStartDate: continuousStartDate || undefined,
      continuousEndDate: continuousEndDate || undefined,
      city: 'Manizales',
      programName: 'Psicología',
      sniesCode: '91490',
      expeditionDate
    });
  });

  return {
    totalRows: rawRows.length,
    validRows,
    errors
  };
}
