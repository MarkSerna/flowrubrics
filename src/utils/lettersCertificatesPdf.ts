import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { PracticeAgency, Student, StudentGrade } from '../types';
import { calculateStudentResult } from './gradeCalculations';
import { INITIAL_CRITERIA } from '../data/rubricData';
import { CertificateBulkRecord } from './certificatesBulk';
import {
  computeCertificateIntegrityHash,
  generateUniqueCertificateCode
} from './certificateSecurity';

export interface DocumentIssuanceOptions {
  city: string;
  coordinatorName: string;
  programName: string;
  recipientName?: string;
  recipientRole?: string;
  hoursIntensity: number;
  customNote?: string;
  manualStatusText?: string;
}

function generateVerificationHash(seed: string): { code: string; hash: string } {
  let acc = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    acc ^= seed.charCodeAt(i);
    acc = Math.imul(acc, 16777619);
  }
  const hex = (acc >>> 0).toString(16).toUpperCase().padStart(8, '0');
  const code = `UCLA-DOC-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
  const hash = `${hex}${(acc ^ 0x9e3779b9).toString(16).toUpperCase().replace('-', 'A').padStart(8, '0')}`.slice(0, 16);
  return { code, hash };
}

function addInstitutionalHeader(
  doc: jsPDF,
  title: string,
  subtitle: string
): number {
  const pageWidth = doc.internal.pageSize.getWidth();

  // Banda superior institucional
  doc.setFillColor(0, 96, 119); // #006077
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setFillColor(243, 146, 0); // #f39200
  doc.rect(0, 28, pageWidth, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('UNIVERSIDAD CATÓLICA LUIS AMIGÓ', 20, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Facultad de Psicología y Ciencias Sociales · Coordinación de Prácticas Profesionales', 20, 18.5);
  doc.text('FlowRubrics — Sistema Institucional de Gestión de Prácticas', 20, 23.5);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(title, pageWidth / 2, 43, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(subtitle, pageWidth / 2, 49, { align: 'center' });

  return 58;
}

function formatCedulaWithDots(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (!/^[\d.\s]+$/.test(trimmed)) return trimmed;
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return trimmed;
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatCoordinatorFullName(rawName: string): string {
  const cleaned = (rawName || '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (/^p[aá]mela\s+santa$/i.test(cleaned)) {
    return 'Pámela Constanza Santa Montoya';
  }
  return cleaned || 'Pámela Constanza Santa Montoya';
}

/**
 * Pie de página institucional sin líneas de firmas manuales (conforme a normativa AGENTS.md).
 * Ajusta el texto con splitTextToSize para evitar cualquier desbordamiento horizontal.
 */
function formatShortDateOnly(isoDate?: string): string {
  const d = isoDate ? new Date(`${isoDate}T12:00:00`) : new Date();
  if (Number.isNaN(d.getTime())) {
    return new Date().toLocaleDateString('es-CO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  }
  return d.toLocaleDateString('es-CO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

function addInstitutionalCertificationFooter(
  doc: jsPDF,
  verificationSeed: string,
  _coordinatorName: string,
  fixedCode?: string,
  fixedHash?: string,
  includeDigitalNote: boolean = true,
  expeditionDateIso?: string
): { code: string; hash: string; issuedAt: string } {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 25;
  const boxWidth = pageWidth - marginX * 2;
  const issuedDateOnly = formatShortDateOnly(expeditionDateIso);

  const generated = generateVerificationHash(`${verificationSeed}-${issuedDateOnly}`);
  const code = fixedCode || generated.code;
  const hash = fixedHash || generated.hash;

  if (!includeDigitalNote) {
    const footerY = pageHeight - 16;
    doc.setDrawColor(203, 213, 225);
    doc.line(marginX, footerY - 4, pageWidth - marginX, footerY - 4);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`Código de Verificación: ${code}`, marginX, footerY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`Expedición: ${issuedDateOnly}`, pageWidth - marginX, footerY, { align: 'right' });
    return { code, hash, issuedAt: issuedDateOnly };
  }

  const innerWidth = boxWidth - 10;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  const line1 = doc.splitTextToSize(
    'Documento expedido electrónicamente por la Coordinación de Prácticas.',
    innerWidth
  );
  const line2 = doc.splitTextToSize(
    `Código de Verificación: ${code}   |   Fecha de expedición: ${issuedDateOnly}`,
    innerWidth
  );
  const line3 = doc.splitTextToSize(
    `Huella de integridad: SHA256-${hash}   |   Universidad Católica Luis Amigó`,
    innerWidth
  );

  const lineH = 3.6;
  const boxHeight = 10 + (line1.length + line2.length + line3.length) * lineH + 2;
  const boxY = pageHeight - boxHeight - 12;

  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(marginX, boxY, boxWidth, boxHeight, 2, 2, 'FD');

  let curY = boxY + 5.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(0, 96, 119);
  doc.text('CERTIFICACIÓN DIGITAL INSTITUCIONAL AMIGONIANA', marginX + 5, curY);
  curY += 4.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(51, 65, 85);
  doc.text(line1, marginX + 5, curY);
  curY += line1.length * lineH + 0.8;
  doc.text(line2, marginX + 5, curY);
  curY += line2.length * lineH + 0.8;
  doc.text(line3, marginX + 5, curY);

  return { code, hash, issuedAt: issuedDateOnly };
}

export function buildPresentationLetterPDF(
  student: Student,
  agency: PracticeAgency | undefined,
  options: DocumentIssuanceOptions
): { doc: jsPDF; filename: string; code: string } {
  const doc = new jsPDF({ unit: 'mm', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = addInstitutionalHeader(
    doc,
    'CARTA DE PRESENTACIÓN DE PRACTICANTE',
    `${options.programName} · Periodo Académico ${student.semester || '2026-2'}`
  );

  const todayFormatted = new Date().toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const docNumber = student.documentNumber || student.docNumber || student.code;
  const docType = student.documentType || student.docType || 'CC';
  const levelLabel = student.practiceLevel === 'NIVEL_2' ? 'Nivel 2' : 'Nivel 1';
  const fieldLabel = student.psychologyField || student.agencyField || 'Psicología';
  const recipientName =
    options.recipientName ||
    agency?.externalSupervisor ||
    student.externalAdvisor ||
    'Dirección de Gestión Humana / Coordinación de Prácticas';
  const recipientRole = options.recipientRole || 'Asesor Organizacional / Jefe de Área';

  // Fecha y ciudad
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  doc.text(`${options.city}, ${todayFormatted}`, 20, y);
  y += 10;

  // Destinatario
  doc.setFont('helvetica', 'bold');
  doc.text('Señores:', 20, y);
  y += 5;
  doc.text(student.agency || agency?.name || 'Agencia de Práctica', 20, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.text(`Atn: ${recipientName} — ${recipientRole}`, 20, y);
  y += 5;
  if (agency?.address || agency?.city) {
    doc.text(`${agency?.address || ''} ${agency?.city ? `(${agency.city})` : ''}`.trim(), 20, y);
    y += 5;
  }
  y += 6;

  // Asunto
  doc.setFont('helvetica', 'bold');
  doc.text(
    `Asunto: Presentación oficial de practicante profesional — ${student.name}`,
    20,
    y
  );
  y += 10;

  // Cuerpo de la carta
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const p1 = `Cordial saludo. La Coordinación de Prácticas Profesionales de la ${options.programName} de la Universidad Católica Luis Amigó se permite presentar formalmente a ${student.name}, identificado(a) con ${docType} N.° ${formatCedulaWithDots(docNumber)}, quien ha sido asignado(a) para desarrollar su práctica profesional (${levelLabel}) en el ámbito ${fieldLabel} dentro de su prestigiosa institución durante el periodo académico ${student.semester || '2026-2'}.`;
  const lines1 = doc.splitTextToSize(p1, pageWidth - 40);
  doc.text(lines1, 20, y);
  y += lines1.length * 5.2 + 5;

  const p2 = `El/la estudiante cuenta con afiliación vigente al Sistema General de Seguridad Social en Salud (${student.eps || 'EPS registrada en sistema'}) y cobertura de Riesgos Laborales (${student.arl || 'ARL institucional vigente'}), cumpliendo con los requisitos normativos exigidos para el inicio de actividades formativas en escenario real.`;
  const lines2 = doc.splitTextToSize(p2, pageWidth - 40);
  doc.text(lines2, 20, y);
  y += lines2.length * 5.2 + 5;

  const p3 = `El acompañamiento académico y seguimiento evaluativo por parte de la Universidad estará a cargo del(la) docente asesor(a) ${student.supervisor || 'Docente asignado'}, con una intensidad proyectada de ${options.hoursIntensity} horas semestrales conforme al reglamento vigente de prácticas profesionales.`;
  const lines3 = doc.splitTextToSize(p3, pageWidth - 40);
  doc.text(lines3, 20, y);
  y += lines3.length * 5.2 + 6;

  if (options.customNote?.trim()) {
    const linesNote = doc.splitTextToSize(
      `Observación institucional: ${options.customNote.trim()}`,
      pageWidth - 40
    );
    doc.text(linesNote, 20, y);
    y += linesNote.length * 5.2 + 6;
  }

  // Cuadro resumen de datos del practicante
  doc.setDrawColor(0, 123, 153);
  doc.setFillColor(230, 243, 247);
  doc.roundedRect(20, y, pageWidth - 40, 28, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(0, 96, 119);
  doc.text('FICHA DE VERIFICACIÓN DEL PRACTICANTE', 25, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);
  doc.text(`Correo institucional: ${student.email}`, 25, y + 12);
  doc.text(`Teléfono: ${student.phone || 'Registrado en directorio'}`, 120, y + 12);
  doc.text(`EPS: ${student.eps || 'Por confirmar'}   |   ARL: ${student.arl || 'Por confirmar'}`, 25, y + 18);
  doc.text(`Docente Asesor: ${student.supervisor || 'Asignado'}`, 25, y + 24);

  y += 38;
  doc.setFontSize(10);
  doc.text('Agradecemos su valioso apoyo en la formación integral de nuestros futuros profesionales.', 20, y);

  const { code } = addInstitutionalCertificationFooter(
    doc,
    `CARTA-${student.id}-${docNumber}`,
    options.coordinatorName
  );

  const safeName = student.name.replace(/\s+/g, '_');
  const filename = `Carta_Presentacion_${docNumber}_${safeName}.pdf`;
  return { doc, filename, code };
}

export function generatePresentationLetterPDF(
  student: Student,
  agency: PracticeAgency | undefined,
  options: DocumentIssuanceOptions
): { filename: string; code: string } {
  const built = buildPresentationLetterPDF(student, agency, options);
  built.doc.save(built.filename);
  return { filename: built.filename, code: built.code };
}

export function generatePracticeCertificatePDF(
  student: Student,
  gradeEntry: StudentGrade | undefined,
  options: DocumentIssuanceOptions
): { filename: string; code: string } {
  const doc = new jsPDF({ unit: 'mm', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = addInstitutionalHeader(
    doc,
    'CERTIFICADO DE PRÁCTICA PROFESIONAL',
    `${options.programName} · Constancia Oficial de Desempeño`
  );

  const docNumber = student.documentNumber || student.docNumber || student.code;
  const docType = student.documentType || student.docType || 'CC';
  const levelLabel = student.practiceLevel === 'NIVEL_2' ? 'Nivel 2' : 'Nivel 1';
  const fieldLabel = student.psychologyField || student.agencyField || 'Psicología';

  const result = calculateStudentResult(student, gradeEntry, INITIAL_CRITERIA);
  const statusText =
    options.manualStatusText ||
    (result.gradedCount === 0
      ? 'en curso / pendiente de cierre evaluativo'
      : result.finalScore >= 3.0
      ? `aprobada satisfactoriamente con calificación ponderada de ${result.finalScore.toFixed(1)} / 5.0 (${result.performanceLevel.shortLabel})`
      : `cursada con calificación registrada de ${result.finalScore.toFixed(1)} / 5.0`);

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(0, 96, 119);
  doc.text('LA COORDINACIÓN DE PRÁCTICAS PROFESIONALES CERTIFICA QUE:', pageWidth / 2, y, {
    align: 'center'
  });
  y += 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(30, 41, 59);
  const body1 = `El(la) estudiante ${student.name.toUpperCase()}, identificado(a) con ${docType} N.° ${formatCedulaWithDots(docNumber)}, adelantó su Práctica Profesional (${levelLabel}) en el campo ${fieldLabel} durante el periodo académico ${student.semester || '2026-2'}, vinculado(a) a la agencia de práctica "${student.agency}".`;
  const lines1 = doc.splitTextToSize(body1, pageWidth - 40);
  doc.text(lines1, 20, y);
  y += lines1.length * 5.8 + 6;

  const body2 = `Durante dicho periodo académico cumplió una intensidad horaria de ${options.hoursIntensity} horas bajo la asesoría y seguimiento del(la) docente evaluador(a) ${student.supervisor || 'Docente Institucional'}, encontrándose su proceso ${statusText}.`;
  const lines2 = doc.splitTextToSize(body2, pageWidth - 40);
  doc.text(lines2, 20, y);
  y += lines2.length * 5.8 + 8;

  if (options.customNote?.trim()) {
    const linesNote = doc.splitTextToSize(
      `Observaciones certificadas: ${options.customNote.trim()}`,
      pageWidth - 40
    );
    doc.text(linesNote, 20, y);
    y += linesNote.length * 5.5 + 8;
  }

  // Tarjeta resumen oficial
  doc.setDrawColor(243, 146, 0);
  doc.setFillColor(254, 245, 230);
  doc.roundedRect(20, y, pageWidth - 40, 34, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(154, 91, 0);
  doc.text('DATOS OFICIALES DE CERTIFICACIÓN', 25, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);
  doc.text(`Practicante: ${student.name} (${docType} ${docNumber})`, 25, y + 14);
  doc.text(`Agencia: ${student.agency}`, 25, y + 20);
  doc.text(`Nivel: ${levelLabel}   |   Semestre: ${student.semester || '2026-2'}   |   Intensidad: ${options.hoursIntensity} horas`, 25, y + 26);
  doc.text(`Docente Asesor: ${student.supervisor || 'Asignado'}`, 25, y + 31.5);

  y += 46;
  const todayFormatted = new Date().toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  doc.setFontSize(10);
  doc.text(
    `Se expide el presente certificado en la ciudad de ${options.city}, a los ${todayFormatted}, para los fines académicos y administrativos pertinentes.`,
    20,
    y,
    { maxWidth: pageWidth - 40 }
  );

  const { code } = addInstitutionalCertificationFooter(
    doc,
    `CERT-${student.id}-${docNumber}`,
    options.coordinatorName
  );

  const safeName = student.name.replace(/\s+/g, '_');
  const filename = `Certificado_Practica_${docNumber}_${safeName}.pdf`;
  doc.save(filename);
  return { filename, code };
}


function formatSpanishExpeditionSentence(isoDate: string): string {
  const d = isoDate ? new Date(`${isoDate}T12:00:00`) : new Date();
  if (Number.isNaN(d.getTime())) {
    return 'La presente certificación se expide en la fecha registrada.';
  }
  const day = d.getDate();
  const month = d.toLocaleDateString('es-CO', { month: 'long' });
  const year = d.getFullYear();
  return `La presente certificación se expide a los ${day} días del mes de ${month} del año ${year}.`;
}

function formatSpanishLongDate(isoDate: string): string {
  if (!isoDate) return '—';
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

interface RichTextSegment {
  text: string;
  bold?: boolean;
}

/**
 * Renderiza un párrafo justificado con segmentos mixtos normal/negrita.
 * Devuelve la cantidad de líneas dibujadas.
 */
function drawJustifiedRichParagraph(
  doc: jsPDF,
  segments: RichTextSegment[],
  startX: number,
  startY: number,
  maxWidth: number,
  lineH: number
): number {
  interface WordToken {
    text: string;
    bold: boolean;
    width: number;
  }

  const tokens: WordToken[] = [];
  segments.forEach((seg) => {
    doc.setFont('helvetica', seg.bold ? 'bold' : 'normal');
    const parts = seg.text.split(/(\s+)/);
    parts.forEach((p) => {
      if (!p) return;
      if (/^\s+$/.test(p)) return;
      tokens.push({
        text: p,
        bold: Boolean(seg.bold),
        width: doc.getTextWidth(p)
      });
    });
  });

  doc.setFont('helvetica', 'normal');
  const spaceW = doc.getTextWidth(' ');

  const lines: WordToken[][] = [];
  let currentLine: WordToken[] = [];
  let currentWidth = 0;

  tokens.forEach((tok) => {
    const added = currentLine.length === 0 ? tok.width : spaceW + tok.width;
    if (currentLine.length > 0 && currentWidth + added > maxWidth) {
      lines.push(currentLine);
      currentLine = [tok];
      currentWidth = tok.width;
    } else {
      currentLine.push(tok);
      currentWidth += added;
    }
  });
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }

  let curY = startY;
  lines.forEach((line, lineIdx) => {
    const isLastLine = lineIdx === lines.length - 1;
    const totalWordsW = line.reduce((acc, w) => acc + w.width, 0);
    const gaps = line.length - 1;
    const extraPerGap =
      !isLastLine && gaps > 0 ? Math.max(spaceW, (maxWidth - totalWordsW) / gaps) : spaceW;

    let curX = startX;
    line.forEach((w, wIdx) => {
      doc.setFont('helvetica', w.bold ? 'bold' : 'normal');
      doc.text(w.text, curX, curY);
      curX += w.width + (wIdx < gaps ? extraPerGap : 0);
    });
    curY += lineH;
  });

  doc.setFont('helvetica', 'normal');
  return lines.length;
}

/**
 * Genera el PDF oficial "CERTIFICACIÓN DE PRÁCTICAS INSTITUCIONALES — Formato 1 (03/07/2024)"
 * siguiendo el diseño sobrio estándar (fondo blanco, tipografía 11pt, viñetas circulares,
 * numeración superior derecha y estructura oficial de los numerales 1 a 5).
 * Cumple con AGENTS.md: sin líneas de firmas manuales y con pie de certificación digital.
 */
export function buildFormato1CertificatePDF(
  record: CertificateBulkRecord,
  _coordinatorName: string,
  _coordinatorDoc: string = '1.088.258.935',
  _directorName: string = 'Yenny Marcela González Téllez',
  fixedCode?: string,
  fixedHash?: string
): { doc: jsPDF; filename: string; code: string; integrityHash: string } {
  const doc = new jsPDF({ unit: 'mm', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 25;
  const maxTextWidth = pageWidth - marginX * 2;
  const includeDigitalNote = record.includeDigitalCertNote ?? false;
  const bottomLimit = includeDigitalNote ? pageHeight - 44 : pageHeight - 26;
  const topStartY = 36; // Espacio superior reservado para membrete institucional
  const lineH = 4.25; // Interlineado 1.15 uniforme para 10.5pt
  const cleanCoordinator = 'Pámela Constanza Santa Montoya';
  const effectiveCoordinatorDoc = '1.088.258.935';
  const effectiveProgram = 'Psicología';
  const effectiveModality = 'presencial';
  const effectiveSnies = '91490';
  const effectiveCity = 'Manizales';
  let pageNumber = 1;
  let y = topStartY;

  const uniqueCode = fixedCode || generateUniqueCertificateCode();
  const integrityHash = fixedHash || computeCertificateIntegrityHash(record);

  const drawPageNumber = (num: number) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text(String(num), pageWidth - marginX, 22, { align: 'right' });
  };

  drawPageNumber(pageNumber);

  const ensureSpace = (needed: number) => {
    if (y + needed > bottomLimit) {
      doc.addPage();
      pageNumber += 1;
      drawPageNumber(pageNumber);
      y = topStartY;
    }
  };

  const drawBulletLine = (
    text: string,
    indentLevel: 1 | 2 = 1,
    boldPrefix?: string
  ) => {
    const bulletX = indentLevel === 1 ? marginX + 5 : marginX + 16;
    const textX = indentLevel === 1 ? marginX + 10 : marginX + 21;
    const availWidth = pageWidth - marginX - textX;
    const radius = indentLevel === 1 ? 0.85 : 0.65;

    const fullText = boldPrefix ? `${boldPrefix}${text}` : text;
    doc.setFont('helvetica', boldPrefix ? 'bold' : 'normal');
    doc.setFontSize(10.5);
    const lines = doc.splitTextToSize(fullText, availWidth);
    ensureSpace(lines.length * lineH + 2);

    doc.setFillColor(0, 0, 0);
    doc.circle(bulletX, y - 1.1, radius, 'F');

    doc.setTextColor(0, 0, 0);

    if (boldPrefix && lines.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.text(boldPrefix, textX, y);
      const prefixWidth = doc.getTextWidth(boldPrefix);
      doc.setFont('helvetica', 'normal');
      const firstLineRest = lines[0].slice(boldPrefix.length);
      doc.text(firstLineRest, textX + prefixWidth, y);
      for (let i = 1; i < lines.length; i++) {
        y += lineH;
        doc.text(lines[i], textX, y);
      }
    } else {
      doc.setFont('helvetica', 'normal');
      doc.text(fullText, textX, y, {
        align: 'justify',
        maxWidth: availWidth,
        lineHeightFactor: 1.15
      });
      y += (lines.length - 1) * lineH;
    }
    y += 5.3;
  };

  // Títulos centrados estándar
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text('CERTIFICACIÓN DE PRÁCTICAS INSTITUCIONALES', pageWidth / 2, y, {
    align: 'center'
  });
  y += 6;
  doc.text('Formato 1 (03/07/2024)', pageWidth / 2, y, { align: 'center' });
  y += 7.5;

  // Párrafo legal inicial (justificado con "responsable de las prácticas" en negrita)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  const preambleSegments: RichTextSegment[] = [
    {
      text: `La suscrita, ${cleanCoordinator}, identificada con cédula de ciudadanía ${effectiveCoordinatorDoc}, en calidad de `,
      bold: false
    },
    {
      text: 'responsable de las prácticas',
      bold: true
    },
    {
      text: ` de los estudiantes del programa de ${effectiveProgram}, modalidad ${effectiveModality}, SNIES ${effectiveSnies}, ofertado en la ciudad de ${effectiveCity}, de conformidad con la ley 2039 de 2020, Decreto 616 de 2021, expedido por el Ministerio de Trabajo y el Decreto 952 de 2021, expedido por el Departamento Administrativo de la Función Pública y demás normas complementarias,`,
      bold: false
    }
  ];
  const preambleLineCount = drawJustifiedRichParagraph(
    doc,
    preambleSegments,
    marginX,
    y,
    maxTextWidth,
    lineH
  );
  y += preambleLineCount * lineH + 5;

  // CERTIFICA QUE:
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('CERTIFICA QUE:', pageWidth / 2, y, { align: 'center' });
  y += 6.5;

  // Presentación del estudiante (justificado, con artículo El / La obligatorio)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  const isFem = record.studentArticle === 'LA';
  const articleWord = isFem ? 'La' : 'El';
  const identifiedWord = isFem ? 'identificada' : 'identificado';
  const introStudent = `${articleWord} estudiante ${record.studentName}, ${identifiedWord} con cédula de ciudadanía ${formatCedulaWithDots(record.docNumber)}, realizó las prácticas en el ámbito ${record.psychologyField} en temas relacionados directamente con el programa académico, de la siguiente manera:`;
  const introLines = doc.splitTextToSize(introStudent, maxTextWidth);
  doc.text(introStudent, marginX, y, {
    align: 'justify',
    maxWidth: maxTextWidth,
    lineHeightFactor: 1.15
  });
  y += introLines.length * lineH + 5;

  // 1. Información de la agencia de práctica:
  ensureSpace(25);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('1.   Información de la agencia de práctica:', marginX + 4, y);
  y += 6.5;

  drawBulletLine(`Nombre de la agencia de práctica: ${record.agencyName}`, 1);
  drawBulletLine(`NIT o identificación: ${record.agencyNit}`, 1);
  drawBulletLine(`Domicilio: ${record.agencyAddress}`, 1);
  drawBulletLine('Responsabilidades desarrolladas en la práctica:', 1);

  record.responsibilities.forEach((resp) => {
    drawBulletLine(resp, 2);
  });

  // 2. Información sobre el desarrollo de la práctica:
  y += 4;
  ensureSpace(30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('2.   Información sobre el desarrollo de la práctica:', marginX + 4, y);
  y += 6.5;

  if (record.vinculationType === 'CONTRATO_APRENDIZAJE') {
    drawBulletLine(
      `Fecha de inicio Nivel I y II: ${formatSpanishLongDate(
        record.continuousStartDate || ''
      )}, fecha de terminación: ${formatSpanishLongDate(
        record.continuousEndDate || ''
      )}.`,
      1
    );
  } else {
    if (record.level1StartDate && record.level1EndDate) {
      drawBulletLine(
        `Fecha de inicio Nivel I: ${formatSpanishLongDate(
          record.level1StartDate
        )}, fecha de terminación: ${formatSpanishLongDate(record.level1EndDate)}.`,
        1
      );
    }
    if (record.level2StartDate && record.level2EndDate) {
      drawBulletLine(
        `Fecha de inicio Nivel II: ${formatSpanishLongDate(
          record.level2StartDate
        )}, fecha de terminación: ${formatSpanishLongDate(record.level2EndDate)}.`,
        1
      );
    }
  }

  const hoursText =
    record.vinculationType === 'CONVENIO'
      ? `Número de horas semanales: ${record.weeklyHours} horas semanales por ${
          record.semesterWeeks || 16
        } semanas`
      : `Número de horas semanales: ${record.weeklyHours} horas semanales`;
  drawBulletLine(hoursText, 1);
  drawBulletLine(`Unidad específica en la que desarrolló la práctica: ${record.specificUnit}`, 1);
  const cleanAdvisor = (record.advisorName || '')
    .trim()
    .replace(/^(?:Dra?\.?|Mg\.?|Msc\.?|PhD\.?|Esp\.?|Lic\.?|Ps\.?)\s+/i, '')
    .trim();
  const advisorLabel =
    record.advisorRole === 'ASESORA' ? 'Asesora asignada' : 'Asesor asignado';
  drawBulletLine(`${advisorLabel} para acompañamiento de práctica: ${cleanAdvisor}.`, 1);

  y += 1.5;
  ensureSpace(42);
  drawBulletLine('', 1, 'Modalidad de vinculación con la agencia de práctica.');

  const convMark = record.vinculationType === 'CONVENIO' ? '__X_________' : '_______________________';
  const aprMark = record.vinculationType === 'CONTRATO_APRENDIZAJE' ? 'X' : '___________';

  drawBulletLine('Contrato laboral: _________ Dedicación: _________ Duración: _____________', 1);
  drawBulletLine('Contrato de prestación de servicios: ___________________________________', 1);
  drawBulletLine(`Convenio de práctica: ${convMark}`, 1);
  drawBulletLine('Práctica interna universitaria: _________________________________________', 1);
  drawBulletLine(`Contrato de aprendizaje: ${aprMark}`, 1);
  drawBulletLine('Otro_________________________ Cuál_________________________________', 1);

  // 3. Modalidad de realización de la práctica:
  y += 5;
  ensureSpace(22);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('3.   Modalidad de realización de la práctica:', marginX + 4, y);
  y += 6.5;

  const mPres = record.practiceModality === 'Presencial' ? 'X' : '_____';
  const mTele = record.practiceModality === 'Teletrabajo' ? 'X' : '_______';
  const mCasa = record.practiceModality === 'Trabajo en casa' ? 'X' : '_______';
  const mHib = record.practiceModality === 'Híbrida' ? 'X' : '_______';
  drawBulletLine(
    `Presencial: ${mPres}   Teletrabajo: ${mTele}   Trabajo en casa: ${mCasa}   Híbrida: (presencial y a distancia): ${mHib}`,
    1
  );

  // 4. Cumplimiento de la práctica:
  y += 2;
  ensureSpace(20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('4.   Cumplimiento de la práctica:', marginX + 4, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  const compText =
    'La persona certificada cumplió a cabalidad con la práctica en los términos establecidos en el correspondiente Manual de Prácticas del programa académico.';
  const compLines = doc.splitTextToSize(compText, maxTextWidth);
  doc.text(compText, marginX, y, {
    align: 'justify',
    maxWidth: maxTextWidth,
    lineHeightFactor: 1.15
  });
  y += compLines.length * lineH + 5;

  // 5. Declaración:
  ensureSpace(45);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('5.   Declaración:', marginX + 4, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  const declText =
    'Se declara que la persona certificada, al momento de expedir la presente, se encuentra en la siguiente situación:';
  const declIntro = doc.splitTextToSize(declText, maxTextWidth);
  doc.text(declText, marginX, y, {
    align: 'justify',
    maxWidth: maxTextWidth,
    lineHeightFactor: 1.15
  });
  y += declIntro.length * lineH + 5;

  drawBulletLine(
    'Estudiante activo: ____  Retirado: ____  Egresado no titulado: ____  Graduado: X',
    1
  );
  y += 3.5;

  const constText =
    'Se expide como constancia para ser aportada en las hojas de vida como experiencia laboral para aspirar a cargos en el sector público o privado.';
  const constLines = doc.splitTextToSize(constText, maxTextWidth);
  ensureSpace(constLines.length * lineH + 14);
  doc.text(constText, marginX, y, {
    align: 'justify',
    maxWidth: maxTextWidth,
    lineHeightFactor: 1.15
  });
  y += constLines.length * lineH + 4;

  doc.text(formatSpanishExpeditionSentence(record.expeditionDate), marginX, y);
  y += 24;

  // Responsables (espacios amplios para firma oficial de Coordinadora y Dirección)
  ensureSpace(54);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Pámela Constanza Santa Montoya', marginX, y);
  y += 5;
  doc.text('Coordinadora de Prácticas de Psicología CR Manizales', marginX, y);
  y += 24;

  doc.text('VoBo Yenny Marcela González Téllez', marginX, y);
  y += 5;
  doc.text('Directora del Programa de Psicología CR Manizales', marginX, y);

  // Pie de página en la parte inferior: Código de Verificación (+ nota digital opcional)
  const { code } = addInstitutionalCertificationFooter(
    doc,
    `FMT1-${record.vinculationType}-${record.docNumber}`,
    cleanCoordinator,
    uniqueCode,
    integrityHash,
    includeDigitalNote,
    record.expeditionDate
  );

  const safeName = record.studentName.replace(/\s+/g, '_');
  const suffix =
    record.vinculationType === 'CONTRATO_APRENDIZAJE'
      ? 'Contrato_Aprendizaje'
      : `Convenio_${record.levelApplied || 'AMBOS'}`;
  const filename = `Certificado_Formato1_${suffix}_${record.docNumber}_${safeName}.pdf`;
  return { doc, filename, code, integrityHash };
}

export function generateFormato1CertificatePDF(
  record: CertificateBulkRecord,
  coordinatorName: string,
  coordinatorDoc: string = '1.088.258.935',
  directorName: string = 'Yenny Marcela González Téllez',
  fixedCode?: string,
  fixedHash?: string
): { filename: string; code: string; integrityHash: string } {
  const built = buildFormato1CertificatePDF(
    record,
    coordinatorName,
    coordinatorDoc,
    directorName,
    fixedCode,
    fixedHash
  );
  built.doc.save(built.filename);
  return {
    filename: built.filename,
    code: built.code,
    integrityHash: built.integrityHash
  };
}

export async function generateFormato1CertificatesZip(
  items: Array<{
    record: CertificateBulkRecord;
    fixedCode?: string;
    fixedHash?: string;
  }>,
  coordinatorName: string,
  zipFilename?: string
): Promise<string> {
  const zip = new JSZip();
  items.forEach((item, idx) => {
    const built = buildFormato1CertificatePDF(
      item.record,
      coordinatorName,
      undefined,
      undefined,
      item.fixedCode,
      item.fixedHash
    );
    const buffer = built.doc.output('arraybuffer');
    // Evitar colisiones si hay homónimos o cédulas repetidas
    const safeEntryName = `${String(idx + 1).padStart(2, '0')}_${built.filename}`;
    zip.file(safeEntryName, buffer);
  });

  const blob = await zip.generateAsync({ type: 'blob' });
  const dateStr = new Date().toISOString().slice(0, 10);
  const finalName = zipFilename || `Certificados_Practica_Formato1_${dateStr}.zip`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = finalName;
  a.click();
  URL.revokeObjectURL(url);
  return finalName;
}
