import * as XLSX from 'xlsx';
import * as mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import { RubricCriterion, ScaleLevel, ScaleLevelId, Student, TeacherUser, PsychologyField, PracticeAgency } from '../types';
import { SCALE_LEVELS, getPsychologyFieldInfo } from '../data/rubricData';

// Configure pdfjs worker for browser/vite if available
try {
  if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
  }
} catch {
  // Graceful fallback
}

/**
 * Extract raw text from any supported file format (PDF, DOCX, TXT, CSV)
 */
export async function extractRawTextFromFile(file: File): Promise<string> {
  const fileExt = file.name.split('.').pop()?.toLowerCase() || '';

  if (fileExt === 'txt' || fileExt === 'csv') {
    return await file.text();
  }

  if (fileExt === 'docx') {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value || '';
  }

  if (fileExt === 'pdf') {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(arrayBuffer),
        useSystemFonts: true
      });
      const pdf = await loadingTask.promise;
      let fullText = '';

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str || '')
          .join(' ');
        fullText += pageText + '\n';
      }

      return fullText;
    } catch (err) {
      console.warn('PDF.js parse failed, attempting fallback text extraction', err);
      // Fallback: search for text streams in the raw binary
      const text = await file.text();
      const matches = text.match(/\(([^()]+)\)/g);
      if (matches && matches.length > 5) {
        return matches.map((m) => m.replace(/[()]/g, '')).join(' ');
      }
      return '';
    }
  }

  if (fileExt === 'xlsx' || fileExt === 'xls') {
    const arrayBuffer = await file.arrayBuffer();
    const wb = XLSX.read(arrayBuffer, { type: 'array' });
    let textOut = '';
    for (const sheetName of wb.SheetNames) {
      const ws = wb.Sheets[sheetName];
      textOut += `--- Hoja: ${sheetName} ---\n`;
      textOut += XLSX.utils.sheet_to_csv(ws) + '\n';
    }
    return textOut;
  }

  return await file.text();
}

/**
 * Parse a Rubric from an uploaded Excel, Word or PDF file
 */
export interface ParsedRubricResult {
  name: string;
  productName: string;
  code: string;
  description: string;
  criteria: RubricCriterion[];
  scaleLevels: ScaleLevel[];
}

export async function parseRubricFromFile(
  file: File,
  semester: string = '2026-2'
): Promise<ParsedRubricResult> {
  const fileExt = file.name.split('.').pop()?.toLowerCase() || '';
  const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
  const generatedCode = `RUB-${Date.now().toString().slice(-4)}`;

  // 1. If it is an Excel workbook, try structured tabular parsing first
  if (fileExt === 'xlsx' || fileExt === 'xls') {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const wb = XLSX.read(arrayBuffer, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });

      if (rows && rows.length >= 2) {
        // Find header row
        let headerIdx = -1;
        let colComp = -1;
        let colCrit = -1;
        let colWeight = -1;
        let colDesc = -1;

        for (let r = 0; r < Math.min(rows.length, 10); r++) {
          const row = (rows[r] || []).map((c) => String(c || '').toLowerCase().trim());
          const foundCrit = row.findIndex((c) => c.includes('criterio') || c.includes('indicador') || c.includes('nombre') || c.includes('aspecto'));
          if (foundCrit !== -1) {
            headerIdx = r;
            colCrit = foundCrit;
            colComp = row.findIndex((c) => c.includes('componente') || c.includes('eje') || c.includes('fase') || c.includes('dimensión'));
            colWeight = row.findIndex((c) => c.includes('peso') || c.includes('porcentaje') || c.includes('%') || c.includes('pondera'));
            colDesc = row.findIndex((c) => c.includes('descriptor') || c.includes('descripcion') || c.includes('excelente'));
            break;
          }
        }

        if (headerIdx !== -1 && colCrit !== -1) {
          const parsedCriteria: RubricCriterion[] = [];
          for (let r = headerIdx + 1; r < rows.length; r++) {
            const row = rows[r] || [];
            const critName = String(row[colCrit] || '').trim();
            if (!critName || critName.length < 3) continue;

            const compName = colComp !== -1 && row[colComp] ? String(row[colComp]).trim() : 'Evaluación General de Práctica';
            let weight = 0;
            if (colWeight !== -1 && row[colWeight] !== undefined) {
              const rawWeight = String(row[colWeight]).replace('%', '').replace(',', '.').trim();
              weight = parseFloat(rawWeight) || 0;
            }

            const baseDesc = colDesc !== -1 && row[colDesc] ? String(row[colDesc]).trim() : '';
            parsedCriteria.push(createStandardCriterion(
              `crit-${r}`,
              compName,
              critName,
              weight,
              baseDesc
            ));
          }

          if (parsedCriteria.length > 0) {
            normalizeCriteriaWeights(parsedCriteria);
            return {
              name: `Rúbrica: ${baseName}`,
              productName: baseName,
              code: generatedCode,
              description: `Rúbrica institucional importada desde hoja de cálculo (${file.name}).`,
              criteria: parsedCriteria,
              scaleLevels: SCALE_LEVELS
            };
          }
        }
      }
    } catch (e) {
      console.warn('Tabular excel parse failed, falling back to text regex', e);
    }
  }

  // 2. Fallback to extracting text and parsing lines (Works for PDF, Word, TXT, or unformatted Excel)
  const rawText = await extractRawTextFromFile(file);
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const criteria: RubricCriterion[] = [];
  let currentComponent = 'Evaluación General y Diagnóstica';
  let counter = 1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Detect component headers (e.g., "Componente 1:", "FASE I:", "EJE TEMÁTICO:")
    if (/^(componente|fase|eje|módulo|etapa|capítulo)[\s\d:.-]/i.test(line) || (line.toUpperCase() === line && line.length > 8 && line.length < 60 && !line.includes('%'))) {
      currentComponent = line.replace(/^[\d.:\s-]+/, '').trim();
      continue;
    }

    // Detect criterion lines: e.g. "1. Descripción de la población (15%)" or "Análisis contextual - 20%"
    const weightMatch = line.match(/(\d+(?:[.,]\d+)?)\s*%/);
    const hasCriterionPattern = /^(\d+[\s.)-]|[-*•])\s+/.test(line) || weightMatch;

    if (hasCriterionPattern && line.length > 6) {
      const cleanName = line.replace(/^(\d+[\s.)-]|[-*•])\s+/, '').replace(/\s*\(\d+(?:[.,]\d+)?\s*%\)/, '').trim();
      const weight = weightMatch ? parseFloat(weightMatch[1].replace(',', '.')) : 0;
      
      // Look ahead for descriptor text
      let descriptorText = '';
      if (i + 1 < lines.length && !/^(\d+[\s.)-]|[-*•])\s+/.test(lines[i + 1]) && !lines[i + 1].includes('%') && lines[i + 1].length > 15) {
        descriptorText = lines[i + 1];
        i++; // advance
      }

      criteria.push(createStandardCriterion(
        `crit-imp-${counter++}`,
        currentComponent,
        cleanName,
        weight,
        descriptorText
      ));
    }
  }

  // If regex found fewer than 2 criteria, generate a structured rubric based on lines or key sections
  if (criteria.length < 2) {
    const fallbackLines = lines.filter(l => l.length > 15 && l.length < 150).slice(0, 6);
    if (fallbackLines.length > 0) {
      fallbackLines.forEach((fl, idx) => {
        criteria.push(createStandardCriterion(
          `crit-imp-${idx + 1}`,
          idx < 3 ? 'Fundamentación y Diagnóstico' : 'Intervención y Resultados',
          fl.replace(/^[\d.:\s-]+/, ''),
          0,
          `Demuestra suficiencia disciplinar y rigor metodológico en ${fl.toLowerCase()}.`
        ));
      });
    } else {
      // Ultimate fallback: 4 standard criteria
      [
        { comp: 'Diagnóstico e Identificación', name: 'Descripción y fundamentación del problema' },
        { comp: 'Marco Teórico y Disciplinar', name: 'Articulación epistemológica y teórica' },
        { comp: 'Plan de Intervención', name: 'Diseño metodológico y actividades en agencia' },
        { comp: 'Resultados y Ética', name: 'Impacto institucional y adherencia deontológica' }
      ].forEach((item, idx) => {
        criteria.push(createStandardCriterion(
          `crit-imp-${idx + 1}`,
          item.comp,
          item.name,
          25,
          `Cumplimiento integral con altos estándares de calidad en ${item.name.toLowerCase()}.`
        ));
      });
    }
  }

  normalizeCriteriaWeights(criteria);

  return {
    name: `Rúbrica: ${baseName}`,
    productName: baseName,
    code: generatedCode,
    description: `Rúbrica institucional importada exitosamente desde ${file.name} (${fileExt.toUpperCase()}).`,
    criteria,
    scaleLevels: SCALE_LEVELS
  };
}

/**
 * Helper to build standard criterion with complete scale descriptors
 */
function createStandardCriterion(
  id: string,
  component: string,
  name: string,
  weight: number,
  baseDescriptor?: string
): RubricCriterion {
  const shortName = name.length > 30 ? name.slice(0, 27) + '...' : name;
  const desc = baseDescriptor || `Evidencia dominio y calidad sobresaliente en ${name.toLowerCase()}.`;

  return {
    id,
    component,
    name,
    shortName,
    weightPercent: weight,
    descriptors: {
      UNGRADED: 'Sin evaluar en esta entrega.',
      EXCELLENT: desc.includes('sobresaliente') ? desc : `Desempeño excelente y exhaustivo: ${desc}`,
      OUTSTANDING: `Desempeño sobresaliente con sólida argumentación en ${name.toLowerCase()}.`,
      GOOD: `Desempeño bueno con elementos claros aunque susceptibles de mejora en ${name.toLowerCase()}.`,
      ACCEPTABLE: `Desempeño básico aceptable que cumple los requisitos mínimos en ${name.toLowerCase()}.`,
      INSUFFICIENT: `Desempeño insuficiente con vacíos conceptuales o metodológicos en ${name.toLowerCase()}.`,
      DEFICIENT: `Desempeño deficiente que no alcanza los estándares establecidos en ${name.toLowerCase()}.`,
      VERY_DEFICIENT: `Desempeño muy deficiente con severas deficiencias en ${name.toLowerCase()}.`,
      FAIL: `No presenta o incumple la totalidad de los criterios para ${name.toLowerCase()}.`
    }
  };
}

/**
 * Normalize criteria weights to sum exactly to 100%
 */
function normalizeCriteriaWeights(criteria: RubricCriterion[]): void {
  const currentTotal = criteria.reduce((sum, c) => sum + (c.weightPercent || 0), 0);
  if (Math.abs(currentTotal - 100) < 0.5 && currentTotal > 0) {
    return;
  }
  // Evenly distribute 100%
  const count = criteria.length;
  if (count === 0) return;
  const base = Math.floor(100 / count);
  let remainder = 100 - base * count;

  criteria.forEach((crit, idx) => {
    crit.weightPercent = base + (idx < remainder ? 1 : 0);
  });
}

/**
 * Helper to normalize string for comparison (strip accents and lowercase)
 */
function normalizeStr(str: string): string {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Parse bulk teachers, students, and agencies from Excel, Word or PDF file
 */
export interface ParsedBulkEntityResult {
  teachers: TeacherUser[];
  students: Student[];
  agencies: PracticeAgency[];
  summary: {
    teachersCount: number;
    studentsCount: number;
    agenciesCount: number;
    detectedSemester: string;
  };
  relationships: {
    studentCode: string;
    studentName: string;
    studentEmail?: string;
    agencyName: string;
    teacherName: string;
    teacherEmail?: string;
    field: PsychologyField;
  }[];
}

export async function parseBulkDataFromFile(
  file: File,
  targetSemester: string = '2026-2'
): Promise<ParsedBulkEntityResult> {
  const fileExt = file.name.split('.').pop()?.toLowerCase() || '';
  const parsedTeachersMap = new Map<string, TeacherUser>();
  const parsedStudentsMap = new Map<string, Student>();
  const parsedAgenciesMap = new Map<string, PracticeAgency>();

  const registerAgency = (name: string, field: PsychologyField, address?: string, supervisor?: string) => {
    const cleanName = (name || '').trim();
    if (!cleanName || cleanName.length < 3) return cleanName || 'Agencia de Práctica';
    const key = cleanName.toLowerCase();
    if (!parsedAgenciesMap.has(key)) {
      parsedAgenciesMap.set(key, {
        id: `agn-imp-${Date.now()}-${parsedAgenciesMap.size + 1}`,
        name: cleanName,
        psychologyField: field,
        agencyField: field,
        address: address || 'Medellín, Antioquia',
        city: 'Medellín',
        externalSupervisor: supervisor || 'Asesor Organizacional Institucional',
        contactEmail: `contacto@${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || 'agencia'}.org.co`,
        phone: '+57 (604) 444-0000',
        semester: targetSemester
      });
    }
    return cleanName;
  };

  const registerTeacher = (name: string, email?: string): TeacherUser => {
    const cleanName = (name || '').trim();
    const key = cleanName.toLowerCase();
    if (parsedTeachersMap.has(key)) {
      return parsedTeachersMap.get(key)!;
    }
    const cleanEmail = email && email.includes('@')
      ? email.trim().toLowerCase()
      : `${cleanName.toLowerCase().replace(/[^a-z]/g, '.').replace(/\.+/g, '.') || 'docente'}@flowrubrics.app`;

    const newTeacher: TeacherUser = {
      id: `tch-imp-${Date.now()}-${parsedTeachersMap.size + 1}`,
      name: cleanName,
      email: cleanEmail,
      role: 'DOCENTE_EVALUADOR',
      department: 'Facultad de Psicología y Ciencias Sociales',
      status: 'ACTIVO',
      mfaEnabled: true,
      lastLogin: 'Recién importado',
      assignedStudentIds: []
    };
    parsedTeachersMap.set(key, newTeacher);
    return newTeacher;
  };

  // 1. Structured Excel Parsing (XLSX, XLS)
  if (fileExt === 'xlsx' || fileExt === 'xls') {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const wb = XLSX.read(arrayBuffer, { type: 'array' });

      for (const sheetName of wb.SheetNames) {
        const ws = wb.Sheets[sheetName];
        const rows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });
        if (!rows || rows.length < 2) continue;

        // Detect if there is a header row
        let headerRowIndex = -1;
        let colMap = {
          code: -1,
          doc: -1,
          name: -1,
          email: -1,
          agency: -1,
          field: -1,
          teacher: -1,
          semester: -1
        };

        for (let r = 0; r < Math.min(10, rows.length); r++) {
          const rowStrings = (rows[r] || []).map((c: any) => normalizeStr(String(c || '')));
          const hasName = rowStrings.some((s: string) => s.includes('nombre') || s.includes('estudiante') || s.includes('practicante') || s.includes('alumno'));
          const hasCodeOrDoc = rowStrings.some((s: string) => s.includes('cod') || s.includes('id') || s.includes('cedula') || s.includes('documento'));
          const hasAgencyOrField = rowStrings.some((s: string) => s.includes('agencia') || s.includes('ambito') || s.includes('campo') || s.includes('docente') || s.includes('correo'));

          if ((hasName && (hasCodeOrDoc || hasAgencyOrField)) || (hasCodeOrDoc && hasAgencyOrField)) {
            headerRowIndex = r;
            rowStrings.forEach((s: string, cIdx: number) => {
              if (s.includes('cod') || s.includes('carnet') || s.includes('matricula')) colMap.code = cIdx;
              else if (s.includes('cedula') || s.includes('doc') || s.includes('cc') || s.includes('ti')) colMap.doc = cIdx;
              else if (s.includes('nombre') || s.includes('estudiante') || s.includes('practicante') || s.includes('alumno')) colMap.name = cIdx;
              else if (s.includes('correo') || s.includes('email') || s.includes('mail')) colMap.email = cIdx;
              else if (s.includes('agencia') || s.includes('empresa') || s.includes('sitio') || s.includes('institucion') || s.includes('centro')) colMap.agency = cIdx;
              else if (s.includes('ambito') || s.includes('campo') || s.includes('area') || s.includes('especialidad')) colMap.field = cIdx;
              else if (s.includes('docente') || s.includes('profesor') || s.includes('evaluador') || s.includes('supervisor') || s.includes('tutor') || s.includes('asesor')) colMap.teacher = cIdx;
              else if (s.includes('semestre') || s.includes('periodo')) colMap.semester = cIdx;
            });
            break;
          }
        }

        const startRow = headerRowIndex >= 0 ? headerRowIndex + 1 : 0;

        for (let r = startRow; r < rows.length; r++) {
          const row = rows[r];
          if (!row || row.length === 0) continue;
          const rowStr = row.map((c: any) => String(c || '').trim());
          if (rowStr.every((c: string) => !c)) continue;

          let code = '';
          let docNumber = '';
          let name = '';
          let email = '';
          let agencyName = '';
          let fieldStr = '';
          let teacherName = '';

          if (headerRowIndex >= 0) {
            code = colMap.code >= 0 ? String(row[colMap.code] || '').trim() : '';
            docNumber = colMap.doc >= 0 ? String(row[colMap.doc] || '').trim() : '';
            name = colMap.name >= 0 ? String(row[colMap.name] || '').trim() : '';
            email = colMap.email >= 0 ? String(row[colMap.email] || '').trim() : '';
            agencyName = colMap.agency >= 0 ? String(row[colMap.agency] || '').trim() : '';
            fieldStr = colMap.field >= 0 ? String(row[colMap.field] || '').trim() : '';
            teacherName = colMap.teacher >= 0 ? String(row[colMap.teacher] || '').trim() : '';
          }

          // Fallbacks if columns were not mapped or freeform
          if (!name) {
            name = rowStr.find((c: string) => c.length > 5 && !c.includes('@') && !/^\d+$/.test(c)) || '';
          }
          if (!email) {
            email = rowStr.find((c: string) => c.includes('@')) || '';
          }
          if (!code) {
            code = rowStr.find((c: string) => /^[A-Za-z]{2,4}-?\d{4,}/.test(c) || /^\d{6,10}$/.test(c)) || '';
          }
          if (!docNumber && code && /^\d{7,10}$/.test(code)) {
            docNumber = code;
          }

          if (!name && !code && !email) continue; // Not a valid student row

          if (!code) {
            code = `PSI-${targetSemester.replace('-', '')}-${String(parsedStudentsMap.size + 1).padStart(3, '0')}`;
          }
          if (!name) {
            name = `Practicante ${code}`;
          }
          if (!email) {
            const cleanSlug = normalizeStr(name).replace(/[^a-z]/g, '.').replace(/\.+/g, '.');
            email = `${cleanSlug || 'estudiante'}@flowrubrics.app`;
          }

          if (!agencyName) {
            agencyName = rowStr.find((c: string) => {
              const lower = c.toLowerCase();
              return lower.includes('hospital') || lower.includes('colegio') || lower.includes('fundacion') ||
                lower.includes('clinica') || lower.includes('ips') || lower.includes('empresa') || lower.includes('alcaldia') || lower.includes('inder');
            }) || 'Centro de Práctica Institucional Universitario';
          }

          if (!fieldStr) {
            fieldStr = rowStr.find((c: string) => {
              const norm = normalizeStr(c);
              return ['clinica', 'organizacional', 'educativa', 'social', 'comunitaria', 'juridica', 'deportiva', 'salud'].some(k => norm.includes(k));
            }) || agencyName;
          }

          const resolvedField = getPsychologyFieldInfo(fieldStr).id;

          // Check if teacher is named
          if (!teacherName) {
            teacherName = rowStr.find((c: string) => {
              const norm = normalizeStr(c);
              return (norm.startsWith('dra.') || norm.startsWith('dr.') || norm.startsWith('mg.') || norm.startsWith('prof.')) && c !== name;
            }) || 'Docente Asignado';
          }

          let assignedTeacher: TeacherUser | undefined;
          if (teacherName && teacherName !== 'Docente Asignado') {
            assignedTeacher = registerTeacher(teacherName);
          }

          registerAgency(agencyName, resolvedField);

          const studentKey = code;
          const studentId = `stu-imp-${Date.now()}-${parsedStudentsMap.size + 1}`;

          const newStudent: Student = {
            id: studentId,
            code,
            docNumber: docNumber || undefined,
            name,
            email,
            agency: agencyName,
            psychologyField: resolvedField,
            agencyField: resolvedField,
            supervisor: teacherName,
            assignedTeacherId: assignedTeacher ? assignedTeacher.id : undefined,
            semester: targetSemester
          };

          parsedStudentsMap.set(studentKey, newStudent);
        }
      }
    } catch (err) {
      console.warn('Excel parse error, will continue with text extractor', err);
    }
  }

  // 2. Word (.DOCX) Parsing via HTML tables and text
  if (fileExt === 'docx') {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const htmlResult = await mammoth.convertToHtml({ arrayBuffer });
      const html = htmlResult.value || '';

      if (html.includes('<table')) {
        // Parse HTML tables
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const tables = doc.querySelectorAll('table');

        tables.forEach((table) => {
          const rows = table.querySelectorAll('tr');
          let headerCols: string[] = [];

          rows.forEach((tr, rIdx) => {
            const ths = tr.querySelectorAll('th');
            const tds = tr.querySelectorAll('td');
            const cells = Array.from(ths.length > 0 ? ths : tds).map((c) => c.textContent?.trim() || '');

            if (rIdx === 0 && (ths.length > 0 || cells.some(c => normalizeStr(c).includes('nombre') || normalizeStr(c).includes('estudiante')))) {
              headerCols = cells.map(normalizeStr);
              return;
            }

            if (cells.every((c) => !c)) return;

            let code = '';
            let name = '';
            let email = '';
            let agency = '';
            let field = '';
            let teacher = '';

            cells.forEach((cellText, cIdx) => {
              const h = headerCols[cIdx] || '';
              if (h.includes('cod') || h.includes('id')) code = cellText;
              else if (h.includes('nombre') || h.includes('estudiante') || h.includes('practicante')) name = cellText;
              else if (h.includes('correo') || h.includes('email')) email = cellText;
              else if (h.includes('agencia') || h.includes('empresa') || h.includes('sitio')) agency = cellText;
              else if (h.includes('ambito') || h.includes('campo') || h.includes('area')) field = cellText;
              else if (h.includes('docente') || h.includes('supervisor') || h.includes('profesor') || h.includes('asesor')) teacher = cellText;
            });

            // If headers didn't match, use heuristic on cells
            if (!name && cells.length > 0) {
              name = cells.find(c => c.length > 5 && !c.includes('@') && !/^\d+$/.test(c)) || cells[0];
            }
            if (!email) email = cells.find(c => c.includes('@')) || '';
            if (!code) code = cells.find(c => /^[A-Za-z]{2,4}-?\d{4,}/.test(c) || /^\d{6,10}$/.test(c)) || '';
            if (!agency) {
              agency = cells.find(c => c !== name && c.length > 4 && !c.includes('@')) || 'Agencia de Práctica';
            }

            if (!name && !code && !email) return;

            if (!code) code = `PSI-${targetSemester.replace('-', '')}-${String(parsedStudentsMap.size + 1).padStart(3, '0')}`;
            if (!name) name = `Practicante ${code}`;
            if (!email) email = `${normalizeStr(name).replace(/[^a-z]/g, '.').replace(/\.+/g, '.') || 'estudiante'}@flowrubrics.app`;

            const resolvedField = getPsychologyFieldInfo(field || agency).id;
            let assignedTeacher: TeacherUser | undefined;
            if (teacher && teacher.length > 3) {
              assignedTeacher = registerTeacher(teacher);
            }
            registerAgency(agency, resolvedField);

            parsedStudentsMap.set(code, {
              id: `stu-imp-${Date.now()}-${parsedStudentsMap.size + 1}`,
              code,
              name,
              email,
              agency,
              psychologyField: resolvedField,
              agencyField: resolvedField,
              supervisor: teacher || 'Docente Asignado',
              assignedTeacherId: assignedTeacher ? assignedTeacher.id : undefined,
              semester: targetSemester
            });
          });
        });
      }
    } catch (err) {
      console.warn('Word table parsing failed, will use raw text', err);
    }
  }

  // 3. Fallback / PDF Stream Parsing (extract raw text)
  if (parsedStudentsMap.size === 0) {
    try {
      const rawText = await extractRawTextFromFile(file);
      const lines = rawText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0);

      let currentSection: 'TEACHERS' | 'STUDENTS' | 'AGENCIES' = 'STUDENTS';

      lines.forEach((line, idx) => {
        const lower = normalizeStr(line);
        if (lower.includes('docente') && (line.length < 35 || lower.includes('listado') || lower.includes('registro') || lower.includes('profesores'))) {
          currentSection = 'TEACHERS';
          return;
        }
        if ((lower.includes('practicante') || lower.includes('estudiante')) && (line.length < 35 || lower.includes('listado'))) {
          currentSection = 'STUDENTS';
          return;
        }
        if (lower.includes('agencia') && (line.length < 35 || lower.includes('listado') || lower.includes('empresas'))) {
          currentSection = 'AGENCIES';
          return;
        }

        const emailMatch = line.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/i);
        const email = emailMatch ? emailMatch[1] : '';
        const cleanLine = line.replace(email, '').replace(/[,;-]/g, ' ').trim();
        const parts = cleanLine.split(/\s{2,}|\t/).map(p => p.trim()).filter(p => p.length > 0);
        const primaryName = parts[0] || cleanLine;

        if (primaryName.length < 3) return;

        if (currentSection === 'TEACHERS' || lower.includes('profesor') || lower.includes('evaluador')) {
          registerTeacher(primaryName, email);
        } else if (currentSection === 'AGENCIES' || lower.includes('hospital') || lower.includes('fundacion') || lower.includes('ips')) {
          const field = ['clinica', 'organizacional', 'educativa', 'social', 'juridica', 'deportiva', 'salud'].find(f => lower.includes(f)) || 'Clinica';
          registerAgency(primaryName, getPsychologyFieldInfo(field).id);
        } else {
          // Student row
          const codeMatch = line.match(/(PSI-[\d-]+|\b\d{6,10}\b)/i);
          const studentCode = codeMatch ? codeMatch[1] : `PSI-${targetSemester.replace('-', '')}-${String(parsedStudentsMap.size + 1).padStart(3, '0')}`;
          const cleanName = primaryName.replace(studentCode, '').trim() || `Estudiante ${studentCode}`;
          const agencyName = parts[1] || 'Agencia de Práctica Institucional';
          const resolvedField = getPsychologyFieldInfo(parts[2] || parts[1] || '').id;
          const teacherName = parts[3] || 'Docente Asignado';

          let assignedTeacher: TeacherUser | undefined;
          if (teacherName && teacherName !== 'Docente Asignado') {
            assignedTeacher = registerTeacher(teacherName);
          }
          registerAgency(agencyName, resolvedField);

          parsedStudentsMap.set(studentCode, {
            id: `stu-imp-${Date.now()}-${idx}`,
            code: studentCode,
            name: cleanName,
            email: email || `${normalizeStr(cleanName).replace(/[^a-z]/g, '.').replace(/\.+/g, '.') || 'estudiante'}@flowrubrics.app`,
            agency: agencyName,
            psychologyField: resolvedField,
            agencyField: resolvedField,
            supervisor: teacherName,
            assignedTeacherId: assignedTeacher ? assignedTeacher.id : undefined,
            semester: targetSemester
          });
        }
      });
    } catch (err) {
      console.warn('Text parser error', err);
    }
  }

  const finalTeachers = Array.from(parsedTeachersMap.values());
  const finalStudents = Array.from(parsedStudentsMap.values());
  const finalAgencies = Array.from(parsedAgenciesMap.values());

  const relationships = finalStudents.map((s) => {
    const teacher = s.assignedTeacherId
      ? finalTeachers.find((t) => t.id === s.assignedTeacherId)
      : undefined;
    return {
      studentCode: s.code,
      studentName: s.name,
      studentEmail: s.email,
      agencyName: s.agency,
      teacherName: teacher ? teacher.name : s.supervisor,
      teacherEmail: teacher ? teacher.email : 'docente@flowrubrics.app',
      field: s.psychologyField
    };
  });

  return {
    teachers: finalTeachers,
    students: finalStudents,
    agencies: finalAgencies,
    summary: {
      teachersCount: finalTeachers.length,
      studentsCount: finalStudents.length,
      agenciesCount: finalAgencies.length,
      detectedSemester: targetSemester
    },
    relationships
  };
}
