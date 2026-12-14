import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Ban,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  FileBadge,
  FileDown,
  FileText,
  Filter,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import {
  PracticeAgency,
  PracticeLevel,
  PsychologyField,
  Student,
  StudentGrade,
  UserRole
} from '../types';
import { PSYCHOLOGY_FIELDS } from '../data/rubricData';
import {
  buildFormato1CertificatePDF,
  buildPresentationLetterPDF,
  DocumentIssuanceOptions,
  generateFormato1CertificatePDF,
  generateFormato1CertificatesZip,
  generatePresentationLetterPDF
} from '../utils/lettersCertificatesPdf';
import {
  AdvisorRoleType,
  CertificateBulkParseResult,
  CertificateBulkRecord,
  downloadCertificatesTemplate,
  parseAndValidateCertificatesFile,
  PracticeModalityType,
  StudentArticleType,
  StudentSituationType,
  VinculationType
} from '../utils/certificatesBulk';
import {
  computeCertificateIntegrityHash,
  generateUniqueCertificateCode
} from '../utils/certificateSecurity';

const ISSUED_DOCS_STORAGE_KEY = 'FLOWRUBRICS_ISSUED_DOCS_V1';

interface IssuedDocumentRecord {
  id: string;
  docType: 'CARTA_PRESENTACION' | 'CERTIFICADO_PRACTICA';
  studentName: string;
  docTypeId: string;
  docNumber: string;
  studentEmail: string;
  studentPhone: string;
  eps: string;
  arl: string;
  agencyName: string;
  psychologyField: string;
  practiceLevel: PracticeLevel;
  semester: string;
  supervisorName: string;
  city: string;
  programName: string;
  hoursIntensity: number;
  recipientName: string;
  recipientRole: string;
  customNote?: string;
  // Campos Formato 1 (Certificados de Práctica)
  formato1Record?: CertificateBulkRecord;
  verificationCode: string;
  integrityHash?: string;
  status?: 'VALIDO' | 'ANULADO';
  revokedAt?: string;
  revocationReason?: string;
  filename: string;
  issuedAt: string;
  issuedBy: string;
}

interface LettersCertificatesViewProps {
  students: Student[];
  agencies: PracticeAgency[];
  grades: Record<string, StudentGrade>;
  availableSemesters: string[];
  activeSemester: string;
  currentUserName: string;
  userRole: UserRole;
  onAddAuditLog: (
    action: string,
    category: 'CALIFICACION' | 'RUBRICA' | 'SEGURIDAD' | 'CORREO' | 'EXPORTACION' | 'ACCESO' | 'CONFIGURACION',
    details: string
  ) => void;
}

export const LettersCertificatesView: React.FC<LettersCertificatesViewProps> = ({
  agencies,
  availableSemesters,
  activeSemester,
  currentUserName,
  userRole,
  onAddAuditLog
}) => {
  const [activeListTab, setActiveListTab] = useState<
    'CARTA_PRESENTACION' | 'CERTIFICADO_PRACTICA' | 'VERIFICAR'
  >('CERTIFICADO_PRACTICA');
  const [searchQuery, setSearchQuery] = useState('');
  const [semesterFilter, setSemesterFilter] = useState<string>('ALL');
  const [verifyCodeInput, setVerifyCodeInput] = useState('');
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [recordToDelete, setRecordToDelete] = useState<IssuedDocumentRecord | null>(null);
  const [pdfPreviewState, setPdfPreviewState] = useState<{
    item: IssuedDocumentRecord;
    blobUrl: string;
  } | null>(null);

  const [issuedDocs, setIssuedDocs] = useState<IssuedDocumentRecord[]>(() => {
    try {
      const raw = localStorage.getItem(ISSUED_DOCS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(ISSUED_DOCS_STORAGE_KEY, JSON.stringify(issuedDocs));
    } catch {
      // ignore storage errors
    }
  }, [issuedDocs]);

  // Modal de creación (Individual o Masivo para Certificados)
  const [modalDocType, setModalDocType] = useState<
    'CARTA_PRESENTACION' | 'CERTIFICADO_PRACTICA' | null
  >(null);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [certCreationMode, setCertCreationMode] = useState<'INDIVIDUAL' | 'MASIVO'>('INDIVIDUAL');
  const [formError, setFormError] = useState<string | null>(null);

  // Estado de cargue masivo dentro de Nuevo Certificado
  const [bulkResult, setBulkResult] = useState<CertificateBulkParseResult | null>(null);
  const [bulkFileName, setBulkFileName] = useState<string>('');
  const [isParsingBulk, setIsParsingBulk] = useState(false);
  const [isGeneratingZip, setIsGeneratingZip] = useState(false);

  // Campos comunes
  const [studentName, setStudentName] = useState('');
  const [docTypeId, setDocTypeId] = useState('CC');
  const [docNumber, setDocNumber] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [eps, setEps] = useState('');
  const [arl, setArl] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [psychologyField, setPsychologyField] = useState<string>('organizacional');
  const [practiceLevel, setPracticeLevel] = useState<PracticeLevel>('NIVEL_1');
  const [semester, setSemester] = useState(activeSemester || '2026-2');
  const [supervisorName, setSupervisorName] = useState('');
  const [city, setCity] = useState('Manizales');
  const [programName, setProgramName] = useState('Psicología');
  const [hoursIntensity, setHoursIntensity] = useState<number>(320);
  const [recipientName, setRecipientName] = useState('');
  const [recipientRole, setRecipientRole] = useState('Asesor Organizacional / Jefe de Área');
  const [customNote, setCustomNote] = useState('');

  // Campos específicos Formato 1 (Certificados de Práctica)
  const [vinculationType, setVinculationType] = useState<VinculationType>('CONVENIO');
  const [studentArticle, setStudentArticle] = useState<StudentArticleType>('LA');
  const [advisorRole, setAdvisorRole] = useState<AdvisorRoleType>('ASESOR');
  const [agencyNit, setAgencyNit] = useState('');
  const [agencyAddress, setAgencyAddress] = useState('');
  const [responsibilitiesText, setResponsibilitiesText] = useState('');
  const [weeklyHours, setWeeklyHours] = useState<number>(44);
  const [semesterHours, setSemesterHours] = useState<number>(336);
  const [specificUnit, setSpecificUnit] = useState('');
  const [practiceModality, setPracticeModality] = useState<PracticeModalityType>('Presencial');
  const [studentSituation, setStudentSituation] = useState<StudentSituationType>('Graduado');
  const [levelApplied, setLevelApplied] = useState<'NIVEL_1' | 'NIVEL_2' | 'AMBOS'>('AMBOS');
  const [level1StartDate, setLevel1StartDate] = useState('');
  const [level1EndDate, setLevel1EndDate] = useState('');
  const [level2StartDate, setLevel2StartDate] = useState('');
  const [level2EndDate, setLevel2EndDate] = useState('');
  const [continuousStartDate, setContinuousStartDate] = useState('');
  const [continuousEndDate, setContinuousEndDate] = useState('');
  const [expeditionDate, setExpeditionDate] = useState(new Date().toISOString().slice(0, 10));
  const [bulkExpeditionDate, setBulkExpeditionDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [includeDigitalCertNote, setIncludeDigitalCertNote] = useState(false);

  const semesterOptions =
    availableSemesters && availableSemesters.length > 0
      ? availableSemesters
      : [activeSemester || '2026-2'];

  const lettersCount = useMemo(
    () => issuedDocs.filter((d) => d.docType === 'CARTA_PRESENTACION').length,
    [issuedDocs]
  );
  const certificatesCount = useMemo(
    () => issuedDocs.filter((d) => d.docType === 'CERTIFICADO_PRACTICA').length,
    [issuedDocs]
  );

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return issuedDocs.filter((item) => {
      if (item.docType !== activeListTab) return false;
      if (semesterFilter !== 'ALL' && item.semester !== semesterFilter) return false;
      if (!q) return true;
      return (
        item.studentName.toLowerCase().includes(q) ||
        item.docNumber.toLowerCase().includes(q) ||
        item.agencyName.toLowerCase().includes(q) ||
        item.verificationCode.toLowerCase().includes(q)
      );
    });
  }, [issuedDocs, activeListTab, semesterFilter, searchQuery]);

  const resetForm = () => {
    setStudentName('');
    setDocTypeId('CC');
    setDocNumber('');
    setStudentEmail('');
    setStudentPhone('');
    setEps('');
    setArl('');
    setAgencyName('');
    setPsychologyField('organizacional');
    setPracticeLevel('NIVEL_1');
    setSemester(activeSemester || '2026-2');
    setSupervisorName('');
    setRecipientName('');
    setRecipientRole('Asesor Organizacional / Jefe de Área');
    setHoursIntensity(320);
    setCustomNote('');
    setVinculationType('CONVENIO');
    setStudentArticle('LA');
    setAgencyNit('');
    setAgencyAddress('');
    setResponsibilitiesText('');
    setWeeklyHours(44);
    setSemesterHours(336);
    setSpecificUnit('');
    setPracticeModality('Presencial');
    setStudentSituation('Graduado');
    setLevelApplied('AMBOS');
    setLevel1StartDate('');
    setLevel1EndDate('');
    setLevel2StartDate('');
    setLevel2EndDate('');
    setContinuousStartDate('');
    setContinuousEndDate('');
    setExpeditionDate(new Date().toISOString().slice(0, 10));
    setFormError(null);
  };

  const openCreationModal = (type: 'CARTA_PRESENTACION' | 'CERTIFICADO_PRACTICA') => {
    resetForm();
    setEditingDocId(null);
    setCertCreationMode('INDIVIDUAL');
    setBulkResult(null);
    setBulkFileName('');
    setModalDocType(type);
  };

  const handleOpenEditModal = (item: IssuedDocumentRecord) => {
    setFormError(null);
    setEditingDocId(item.id);
    setCertCreationMode('INDIVIDUAL');
    setBulkResult(null);
    setBulkFileName('');

    if (item.docType === 'CERTIFICADO_PRACTICA' && item.formato1Record) {
      const f = item.formato1Record;
      setVinculationType(f.vinculationType);
      setStudentArticle(f.studentArticle);
      setStudentName(f.studentName);
      setDocTypeId('CC');
      setDocNumber(f.docNumber);
      setPsychologyField(f.psychologyField);
      setAgencyName(f.agencyName);
      setAgencyNit(f.agencyNit);
      setAgencyAddress(f.agencyAddress);
      setResponsibilitiesText((f.responsibilities || []).join('; '));
      setWeeklyHours(f.weeklyHours || 44);
      setSemesterHours(f.semesterHours || 336);
      setSpecificUnit(f.specificUnit || '');
      setAdvisorRole(f.advisorRole || 'ASESOR');
      setSupervisorName(f.advisorName || '');
      setPracticeModality(f.practiceModality || 'Presencial');
      setStudentSituation(f.studentSituation || 'Graduado');
      setLevelApplied(f.levelApplied || 'AMBOS');
      setLevel1StartDate(f.level1StartDate || '');
      setLevel1EndDate(f.level1EndDate || '');
      setLevel2StartDate(f.level2StartDate || '');
      setLevel2EndDate(f.level2EndDate || '');
      setContinuousStartDate(f.continuousStartDate || '');
      setContinuousEndDate(f.continuousEndDate || '');
      setExpeditionDate(f.expeditionDate || new Date().toISOString().slice(0, 10));
      setIncludeDigitalCertNote(Boolean(f.includeDigitalCertNote));
      setSemester(item.semester || activeSemester || '2026-2');
      setModalDocType('CERTIFICADO_PRACTICA');
      return;
    }

    setStudentName(item.studentName);
    setDocTypeId(item.docTypeId || 'CC');
    setDocNumber(item.docNumber);
    setStudentEmail(item.studentEmail || '');
    setStudentPhone(item.studentPhone || '');
    setEps(item.eps || '');
    setArl(item.arl || '');
    setAgencyName(item.agencyName);
    setPsychologyField(item.psychologyField);
    setPracticeLevel(item.practiceLevel);
    setSemester(item.semester || activeSemester || '2026-2');
    setSupervisorName(item.supervisorName || '');
    setCity(item.city || 'Manizales');
    setProgramName(item.programName || 'Psicología');
    setHoursIntensity(item.hoursIntensity || 320);
    setRecipientName(item.recipientName || '');
    setRecipientRole(item.recipientRole || 'Asesor Organizacional / Jefe de Área');
    setCustomNote(item.customNote || '');
    setModalDocType(item.docType);
  };

  const handleDownloadLetter = (record: IssuedDocumentRecord) => {
    const syntheticStudent: Student = {
      id: `manual-${Date.now()}`,
      code: record.docNumber,
      docType: record.docTypeId,
      docNumber: record.docNumber,
      documentType: record.docTypeId,
      documentNumber: record.docNumber,
      name: record.studentName,
      phone: record.studentPhone || 'No registrado',
      email: record.studentEmail || 'No registrado',
      eps: record.eps || 'No registrada',
      arl: record.arl || 'No registrada',
      agency: record.agencyName,
      psychologyField: (record.psychologyField as PsychologyField) || 'Clínica',
      agencyField: record.psychologyField,
      supervisor: record.supervisorName || 'Docente Asesor Institucional',
      practiceLevel: record.practiceLevel,
      semester: record.semester
    };

    const matchedAgency = (agencies || []).find(
      (a) => a.name.toLowerCase().trim() === record.agencyName.toLowerCase().trim()
    );

    const options: DocumentIssuanceOptions = {
      city: record.city,
      coordinatorName: currentUserName,
      programName: record.programName,
      recipientName: record.recipientName,
      recipientRole: record.recipientRole,
      hoursIntensity: record.hoursIntensity,
      customNote: record.customNote
    };

    return generatePresentationLetterPDF(syntheticStudent, matchedAgency, options);
  };

  const handleCreateAndDownload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalDocType) return;

    if (!studentName.trim() || !docNumber.trim() || !agencyName.trim()) {
      setFormError('Completa Nombre completo, Número de documento y Agencia de práctica.');
      return;
    }

    if (modalDocType === 'CERTIFICADO_PRACTICA') {
      if (!agencyNit.trim() || !agencyAddress.trim() || !responsibilitiesText.trim() || !specificUnit.trim()) {
        setFormError(
          'Para el Formato 1 completa NIT, Domicilio, Unidad específica y Responsabilidades.'
        );
        return;
      }

      if (vinculationType === 'CONTRATO_APRENDIZAJE') {
        if (!continuousStartDate || !continuousEndDate || continuousEndDate < continuousStartDate) {
          setFormError(
            'En Contrato de Aprendizaje debes ingresar una Fecha de inicio y terminación continua válida.'
          );
          return;
        }
      } else {
        if (
          (levelApplied === 'NIVEL_1' || levelApplied === 'AMBOS') &&
          (!level1StartDate || !level1EndDate || level1EndDate < level1StartDate)
        ) {
          setFormError('Verifica las fechas de inicio y terminación del Nivel I.');
          return;
        }
        if (
          (levelApplied === 'NIVEL_2' || levelApplied === 'AMBOS') &&
          (!level2StartDate || !level2EndDate || level2EndDate < level2StartDate)
        ) {
          setFormError('Verifica las fechas de inicio y terminación del Nivel II.');
          return;
        }
      }
    }

    setFormError(null);

    if (modalDocType === 'CARTA_PRESENTACION') {
      const payload: Omit<IssuedDocumentRecord, 'id' | 'verificationCode' | 'filename' | 'issuedAt' | 'issuedBy'> = {
        docType: 'CARTA_PRESENTACION',
        studentName: studentName.trim(),
        docTypeId,
        docNumber: docNumber.trim(),
        studentEmail: studentEmail.trim(),
        studentPhone: studentPhone.trim(),
        eps: eps.trim(),
        arl: arl.trim(),
        agencyName: agencyName.trim(),
        psychologyField,
        practiceLevel,
        semester,
        supervisorName: supervisorName.trim(),
        city: city.trim() || 'Manizales',
        programName: programName.trim() || 'Facultad de Psicología y Ciencias Sociales',
        hoursIntensity: hoursIntensity || 320,
        recipientName: recipientName.trim() || 'Dirección de Gestión Humana',
        recipientRole: recipientRole.trim() || 'Asesor Organizacional',
        customNote: customNote.trim() || undefined
      };
      const existing = editingDocId
        ? issuedDocs.find((d) => d.id === editingDocId)
        : undefined;
      const pdfRes = handleDownloadLetter(payload as IssuedDocumentRecord);
      const savedRecord: IssuedDocumentRecord = {
        ...payload,
        id: existing ? existing.id : `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        verificationCode: existing ? existing.verificationCode : pdfRes.code,
        filename: pdfRes.filename,
        issuedAt: existing ? existing.issuedAt : new Date().toLocaleString('es-CO'),
        issuedBy: existing ? existing.issuedBy : currentUserName
      };
      if (editingDocId) {
        setIssuedDocs((prev) => prev.map((d) => (d.id === editingDocId ? savedRecord : d)));
      } else {
        setIssuedDocs((prev) => [savedRecord, ...prev]);
      }
      setActiveListTab('CARTA_PRESENTACION');
      setEditingDocId(null);
      setModalDocType(null);
      onAddAuditLog(
        editingDocId ? 'CARTA_PRESENTACION_EDITADA' : 'CARTA_PRESENTACION_GENERADA',
        'EXPORTACION',
        `Carta de presentación ${editingDocId ? 'corregida' : 'generada'} para ${payload.studentName} (${docTypeId} ${payload.docNumber}).`
      );
      return;
    }

    // CERTIFICADO_PRACTICA — Formato 1 (03/07/2024)
    const formato1Record: CertificateBulkRecord = {
      rowNumber: 1,
      vinculationType,
      studentArticle,
      studentName: studentName.trim(),
      docNumber: docNumber.trim(),
      psychologyField: psychologyField.trim(),
      agencyName: agencyName.trim(),
      agencyNit: agencyNit.trim(),
      agencyAddress: agencyAddress.trim(),
      responsibilities: responsibilitiesText
        .split(/[;\n]+/)
        .map((r) => r.trim())
        .filter(Boolean),
      weeklyHours: vinculationType === 'CONVENIO' ? semesterHours || 336 : weeklyHours || 44,
      semesterHours: vinculationType === 'CONVENIO' ? semesterHours || 336 : undefined,
      specificUnit: specificUnit.trim(),
      advisorRole,
      advisorName: supervisorName.trim() || 'Asesor Institucional',
      practiceModality,
      studentSituation,
      levelApplied: vinculationType === 'CONVENIO' ? levelApplied : undefined,
      level1StartDate: vinculationType === 'CONVENIO' ? level1StartDate || undefined : undefined,
      level1EndDate: vinculationType === 'CONVENIO' ? level1EndDate || undefined : undefined,
      level2StartDate: vinculationType === 'CONVENIO' ? level2StartDate || undefined : undefined,
      level2EndDate: vinculationType === 'CONVENIO' ? level2EndDate || undefined : undefined,
      continuousStartDate:
        vinculationType === 'CONTRATO_APRENDIZAJE' ? continuousStartDate : undefined,
      continuousEndDate:
        vinculationType === 'CONTRATO_APRENDIZAJE' ? continuousEndDate : undefined,
      city: 'Manizales',
      programName: 'Psicología',
      sniesCode: '91490',
      expeditionDate,
      includeDigitalCertNote
    };

    const existing = editingDocId
      ? issuedDocs.find((d) => d.id === editingDocId)
      : undefined;

    const pdfRes = generateFormato1CertificatePDF(
      formato1Record,
      'Pámela Constanza Santa Montoya',
      '1.088.258.935',
      'Yenny Marcela González Téllez',
      existing?.verificationCode
    );

    const savedRecord: IssuedDocumentRecord = {
      id: existing ? existing.id : `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      docType: 'CERTIFICADO_PRACTICA',
      studentName: formato1Record.studentName,
      docTypeId: 'CC',
      docNumber: formato1Record.docNumber,
      studentEmail: '',
      studentPhone: '',
      eps: '',
      arl: '',
      agencyName: formato1Record.agencyName,
      psychologyField: formato1Record.psychologyField,
      practiceLevel:
        vinculationType === 'CONTRATO_APRENDIZAJE' || levelApplied === 'NIVEL_2'
          ? 'NIVEL_2'
          : 'NIVEL_1',
      semester,
      supervisorName: formato1Record.advisorName,
      city: formato1Record.city,
      programName: formato1Record.programName,
      hoursIntensity:
        vinculationType === 'CONVENIO'
          ? formato1Record.semesterHours || 336
          : formato1Record.weeklyHours,
      recipientName: '',
      recipientRole: '',
      formato1Record,
      verificationCode: existing ? existing.verificationCode : pdfRes.code,
      integrityHash: pdfRes.integrityHash,
      status: existing?.status || 'VALIDO',
      filename: pdfRes.filename,
      issuedAt: existing ? existing.issuedAt : new Date().toLocaleString('es-CO'),
      issuedBy: existing ? existing.issuedBy : currentUserName
    };

    if (editingDocId) {
      setIssuedDocs((prev) => prev.map((d) => (d.id === editingDocId ? savedRecord : d)));
    } else {
      setIssuedDocs((prev) => [savedRecord, ...prev]);
    }
    setActiveListTab('CERTIFICADO_PRACTICA');
    setEditingDocId(null);
    setModalDocType(null);
    onAddAuditLog(
      editingDocId ? 'CERTIFICADO_FORMATO1_EDITADO' : 'CERTIFICADO_FORMATO1_GENERADO',
      'EXPORTACION',
      `Certificado Formato 1 (${vinculationType}) ${editingDocId ? 'corregido' : 'generado'} para ${formato1Record.studentName} (CC ${formato1Record.docNumber}).`
    );
  };

  const handleBulkFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBulkFileName(file.name);
    setIsParsingBulk(true);
    try {
      const res = await parseAndValidateCertificatesFile(file);
      setBulkResult(res);
    } finally {
      setIsParsingBulk(false);
    }
  };

  const handleProcessBulkCertificates = async (downloadZip: boolean) => {
    if (!bulkResult || bulkResult.validRows.length === 0) return;

    const prepared = bulkResult.validRows.map((row, idx) => {
      const rowWithNote: CertificateBulkRecord = {
        ...row,
        city: 'Manizales',
        programName: 'Psicología',
        sniesCode: '91490',
        expeditionDate: bulkExpeditionDate || row.expeditionDate,
        includeDigitalCertNote
      };
      const code = generateUniqueCertificateCode();
      const integrityHash = computeCertificateIntegrityHash(rowWithNote);
      const filename = `Certificado_Formato1_${row.docNumber}.pdf`;

      const recordItem: IssuedDocumentRecord = {
        id: `doc-bulk-${Date.now()}-${idx}`,
        docType: 'CERTIFICADO_PRACTICA',
        studentName: row.studentName,
        docTypeId: 'CC',
        docNumber: row.docNumber,
        studentEmail: '',
        studentPhone: '',
        eps: '',
        arl: '',
        agencyName: row.agencyName,
        psychologyField: row.psychologyField,
        practiceLevel:
          row.vinculationType === 'CONTRATO_APRENDIZAJE' || row.levelApplied === 'NIVEL_2'
            ? 'NIVEL_2'
            : 'NIVEL_1',
        semester: activeSemester || '2026-2',
        supervisorName: row.advisorName,
        city: row.city,
        programName: row.programName,
        hoursIntensity: row.weeklyHours,
        recipientName: '',
        recipientRole: '',
        formato1Record: rowWithNote,
        verificationCode: code,
        integrityHash,
        status: 'VALIDO',
        filename,
        issuedAt: new Date().toLocaleString('es-CO'),
        issuedBy: currentUserName
      };

      return {
        recordItem,
        zipInput: {
          record: rowWithNote,
          fixedCode: code,
          fixedHash: integrityHash
        }
      };
    });

    if (downloadZip) {
      setIsGeneratingZip(true);
      try {
        await generateFormato1CertificatesZip(
          prepared.map((p) => p.zipInput),
          currentUserName
        );
      } finally {
        setIsGeneratingZip(false);
      }
    }

    setIssuedDocs((prev) => [...prepared.map((p) => p.recordItem), ...prev]);
    setActiveListTab('CERTIFICADO_PRACTICA');
    setModalDocType(null);
    setBulkResult(null);
    setBulkFileName('');

    onAddAuditLog(
      'CARGUE_MASIVO_CERTIFICADOS',
      'EXPORTACION',
      `Cargue masivo procesado: ${prepared.length} certificados Formato 1 registrados desde "${bulkFileName}"${
        downloadZip ? ' (descargados en .zip)' : ''
      }.`
    );
  };

  const handleDownloadListedZip = async () => {
    const certRecords = filteredRecords.filter(
      (r) => r.docType === 'CERTIFICADO_PRACTICA' && r.formato1Record
    );
    if (certRecords.length === 0) return;

    setIsGeneratingZip(true);
    try {
      const zipName = await generateFormato1CertificatesZip(
        certRecords.map((r) => ({
          record: r.formato1Record!,
          fixedCode: r.verificationCode,
          fixedHash: r.integrityHash
        })),
        currentUserName
      );
      onAddAuditLog(
        'DESCARGA_LOTE_CERTIFICADOS_ZIP',
        'EXPORTACION',
        `Descarga empaquetada de ${certRecords.length} certificados en "${zipName}".`
      );
    } finally {
      setIsGeneratingZip(false);
    }
  };

  const handleRedownload = (item: IssuedDocumentRecord) => {
    if (item.docType === 'CARTA_PRESENTACION') {
      handleDownloadLetter(item);
      return;
    }
    if (item.formato1Record) {
      generateFormato1CertificatePDF(
        item.formato1Record,
        currentUserName,
        undefined,
        undefined,
        item.verificationCode,
        item.integrityHash
      );
    }
  };

  const handleOpenPdfPreview = (item: IssuedDocumentRecord) => {
    if (pdfPreviewState?.blobUrl) {
      URL.revokeObjectURL(pdfPreviewState.blobUrl);
    }

    let blob: Blob | null = null;
    if (item.docType === 'CERTIFICADO_PRACTICA' && item.formato1Record) {
      const built = buildFormato1CertificatePDF(
        item.formato1Record,
        currentUserName,
        undefined,
        undefined,
        item.verificationCode,
        item.integrityHash
      );
      blob = built.doc.output('blob');
    } else if (item.docType === 'CARTA_PRESENTACION') {
      const syntheticStudent: Student = {
        id: `preview-${item.id}`,
        code: item.docNumber,
        docType: item.docTypeId,
        docNumber: item.docNumber,
        documentType: item.docTypeId,
        documentNumber: item.docNumber,
        name: item.studentName,
        phone: item.studentPhone || 'No registrado',
        email: item.studentEmail || 'No registrado',
        eps: item.eps || 'No registrada',
        arl: item.arl || 'No registrada',
        agency: item.agencyName,
        psychologyField: (item.psychologyField as PsychologyField) || 'Clínica',
        agencyField: item.psychologyField,
        supervisor: item.supervisorName || 'Docente Asesor Institucional',
        practiceLevel: item.practiceLevel,
        semester: item.semester
      };
      const matchedAgency = (agencies || []).find(
        (a) => a.name.toLowerCase().trim() === item.agencyName.toLowerCase().trim()
      );
      const built = buildPresentationLetterPDF(syntheticStudent, matchedAgency, {
        city: item.city,
        coordinatorName: currentUserName,
        programName: item.programName,
        recipientName: item.recipientName,
        recipientRole: item.recipientRole,
        hoursIntensity: item.hoursIntensity,
        customNote: item.customNote
      });
      blob = built.doc.output('blob');
    }

    if (blob) {
      const blobUrl = URL.createObjectURL(blob);
      setPdfPreviewState({ item, blobUrl });
    }
  };

  const handleClosePdfPreview = () => {
    if (pdfPreviewState?.blobUrl) {
      URL.revokeObjectURL(pdfPreviewState.blobUrl);
    }
    setPdfPreviewState(null);
  };

  const handleToggleRevoke = (item: IssuedDocumentRecord) => {
    const isCurrentlyRevoked = item.status === 'ANULADO';
    const nextStatus = isCurrentlyRevoked ? 'VALIDO' : 'ANULADO';
    setIssuedDocs((prev) =>
      prev.map((d) =>
        d.id === item.id
          ? {
              ...d,
              status: nextStatus,
              revokedAt: nextStatus === 'ANULADO' ? new Date().toLocaleString('es-CO') : undefined,
              revocationReason:
                nextStatus === 'ANULADO'
                  ? `Anulado por ${currentUserName}`
                  : undefined
            }
          : d
      )
    );
    onAddAuditLog(
      nextStatus === 'ANULADO' ? 'CERTIFICADO_ANULADO' : 'CERTIFICADO_REACTIVADO',
      'SEGURIDAD',
      `Certificado ${item.verificationCode} (${item.studentName}) marcado como ${nextStatus}.`
    );
  };

  const handleCopyCode = (item: IssuedDocumentRecord) => {
    navigator.clipboard?.writeText(item.verificationCode);
    setCopiedCodeId(item.id);
    setTimeout(() => setCopiedCodeId(null), 1500);
  };

  const verifiedRecord = useMemo(() => {
    const clean = verifyCodeInput.trim().toUpperCase();
    if (!clean) return null;
    return (
      issuedDocs.find(
        (d) => d.verificationCode.trim().toUpperCase() === clean
      ) || null
    );
  }, [verifyCodeInput, issuedDocs]);

  const handleConfirmDeleteRecord = () => {
    if (!recordToDelete) return;
    setIssuedDocs((prev) => prev.filter((d) => d.id !== recordToDelete.id));
    onAddAuditLog(
      'DOCUMENTO_ELIMINADO',
      'SEGURIDAD',
      `Se eliminó el registro ${recordToDelete.verificationCode} (${recordToDelete.studentName}).`
    );
    setRecordToDelete(null);
  };

  const renderDateSummary = (item: IssuedDocumentRecord) => {
    const f = item.formato1Record;
    if (!f) {
      return `${item.practiceLevel === 'NIVEL_2' ? 'Nivel 2' : 'Nivel 1'} · ${item.semester}`;
    }
    if (f.vinculationType === 'CONTRATO_APRENDIZAJE') {
      return `I y II (Continuo): ${f.continuousStartDate} → ${f.continuousEndDate}`;
    }
    const parts: string[] = [];
    if (f.level1StartDate && f.level1EndDate) {
      parts.push(`N.I: ${f.level1StartDate} → ${f.level1EndDate}`);
    }
    if (f.level2StartDate && f.level2EndDate) {
      parts.push(`N.II: ${f.level2StartDate} → ${f.level2EndDate}`);
    }
    return parts.join(' | ');
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Encabezado con Botones Modales y Pestañas */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-xl bg-[#e6f3f7] text-[#007b99] border border-[#007b99]/20 shrink-0">
              <FileBadge className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  Cartas y Certificados
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#fef5e6] text-[#9a5b00] border border-[#f39200]/30">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Formato 1 (03/07/2024)
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-1">
                Emisión individual y masiva de{' '}
                <span className="font-semibold text-slate-800">
                  Certificados de Práctica
                </span>{' '}
                (Convenio / Contrato de Aprendizaje) y{' '}
                <span className="font-semibold text-slate-800">
                  Cartas de Presentación
                </span>
                .
              </p>
            </div>
          </div>

          {/* Botones Modales en la parte superior */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => openCreationModal('CERTIFICADO_PRACTICA')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#f39200] hover:bg-[#d98200] text-slate-950 shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nuevo Certificado
            </button>
            <button
              type="button"
              onClick={() => openCreationModal('CARTA_PRESENTACION')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#007b99] hover:bg-[#006077] text-white shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nueva Carta
            </button>
          </div>
        </div>

        {/* Pestañas de Listados */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveListTab('CERTIFICADO_PRACTICA')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeListTab === 'CERTIFICADO_PRACTICA'
                  ? 'bg-[#007b99] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              Certificados de Práctica ({certificatesCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveListTab('CARTA_PRESENTACION')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeListTab === 'CARTA_PRESENTACION'
                  ? 'bg-[#007b99] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Cartas de Presentación ({lettersCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveListTab('VERIFICAR')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeListTab === 'VERIFICAR'
                  ? 'bg-[#007b99] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Verificar Autenticidad
            </button>
          </div>

          <span className="text-[11px] text-slate-500">
            Rol activo: <strong className="text-slate-700">{userRole}</strong>
          </span>
        </div>
      </div>

      {/* Recuadro Principal: Verificador de Autenticidad o Listados por Pestaña */}
      {activeListTab === 'VERIFICAR' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#007b99]" />
              Verificador Antifalsificación de Certificados
            </h2>
            <p className="text-xs text-slate-600">
              Ingresa el código único impreso en el certificado (ej.{' '}
              <span className="font-mono font-semibold text-slate-800">
                UCLA-CP-2026-XXXXXXXX
              </span>
              ) para validar su autenticidad, vigencia y huella de integridad.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={verifyCodeInput}
                onChange={(e) => setVerifyCodeInput(e.target.value)}
                placeholder="Ej. UCLA-CP-2026-8F4K9M2X"
                className="w-full pl-9 pr-3 py-2.5 text-xs font-mono uppercase bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#007b99]/30 focus:border-[#007b99]"
              />
            </div>
            {verifyCodeInput && (
              <button
                type="button"
                onClick={() => setVerifyCodeInput('')}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
              >
                Limpiar
              </button>
            )}
          </div>

          {verifyCodeInput.trim() && (
            verifiedRecord ? (
              verifiedRecord.status === 'ANULADO' ? (
                <div className="p-5 rounded-2xl border-2 border-rose-300 bg-rose-50/70 space-y-3 max-w-2xl">
                  <div className="flex items-center gap-2.5 text-rose-800 font-bold text-sm">
                    <ShieldAlert className="w-5 h-5 text-rose-600" />
                    CERTIFICADO ANULADO / REVOCADO
                  </div>
                  <p className="text-xs text-rose-700">
                    El código{' '}
                    <span className="font-mono font-bold">{verifiedRecord.verificationCode}</span>{' '}
                    corresponde a un documento que fue anulado el{' '}
                    <strong>{verifiedRecord.revokedAt}</strong> ({verifiedRecord.revocationReason}).
                  </p>
                </div>
              ) : (
                <div className="p-5 rounded-2xl border-2 border-emerald-300 bg-emerald-50/60 space-y-3 max-w-2xl">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      CERTIFICADO AUTÉNTICO Y VIGENTE
                    </div>
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-[#007b99]">
                      {verifiedRecord.verificationCode}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700 pt-2 border-t border-emerald-200/70">
                    <div>
                      <span className="text-slate-500 block">Titular:</span>
                      <strong className="text-slate-900">{verifiedRecord.studentName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Documento:</span>
                      <strong className="font-mono">{verifiedRecord.docTypeId}: {verifiedRecord.docNumber}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Agencia de Práctica:</span>
                      <strong>{verifiedRecord.agencyName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Fechas / Niveles:</span>
                      <strong>{renderDateSummary(verifiedRecord)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Expedido por:</span>
                      <strong>{verifiedRecord.issuedBy} ({verifiedRecord.issuedAt})</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Huella de Integridad:</span>
                      <strong className="font-mono text-[#006077]">
                        {verifiedRecord.integrityHash || 'Verificada'}
                      </strong>
                    </div>
                  </div>
                </div>
              )
            ) : (
              <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/70 text-xs text-amber-900 flex items-start gap-2.5 max-w-2xl">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="block">Código no encontrado en los registros locales</strong>
                  El código <span className="font-mono font-bold">{verifyCodeInput.trim().toUpperCase()}</span>{' '}
                  no coincide con ningún documento emitido en esta instancia. Para validación pública
                  desde equipos externos se requiere sincronizar los registros en una base de datos
                  centralizada.
                </div>
              </div>
            )
          )}
        </div>
      ) : (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por practicante, cédula, agencia o código..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#007b99]/30 focus:border-[#007b99]"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {activeListTab === 'CERTIFICADO_PRACTICA' && filteredRecords.length > 0 && (
              <button
                type="button"
                disabled={isGeneratingZip}
                onClick={handleDownloadListedZip}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#e6f3f7] hover:bg-[#d5ecf2] text-[#007b99] border border-[#007b99]/25 transition-colors cursor-pointer disabled:opacity-60"
                title="Empaquetar y descargar todos los certificados filtrados en un archivo .zip"
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  {isGeneratingZip
                    ? 'Generando .zip...'
                    : `Descargar Lote (.zip) (${filteredRecords.length})`}
                </span>
              </button>
            )}
            <Filter className="w-3.5 h-3.5 text-[#007b99]" />
            <select
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#007b99]/30 focus:border-[#007b99]"
            >
              <option value="ALL">Todos los periodos</option>
              {semesterOptions.map((sem) => (
                <option key={sem} value={sem}>
                  Semestre {sem}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#006077] text-white text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3 px-4 w-10 text-center">#</th>
                <th className="py-3 px-4">Practicante y Cédula</th>
                <th className="py-3 px-4">Vinculación</th>
                <th className="py-3 px-4">Agencia y Unidad</th>
                <th className="py-3 px-4">Niveles y Fechas</th>
                <th className="py-3 px-4">Código Único</th>
                <th className="py-3 px-4 text-center">Estado</th>
                <th className="py-3 px-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 px-4 text-center">
                    <div className="flex flex-col items-center justify-center gap-2.5 max-w-md mx-auto">
                      <div className="p-3 rounded-full bg-slate-100 text-slate-400">
                        {activeListTab === 'CARTA_PRESENTACION' ? (
                          <FileText className="w-6 h-6" />
                        ) : (
                          <Award className="w-6 h-6" />
                        )}
                      </div>
                      <p className="text-sm font-bold text-slate-700">
                        {activeListTab === 'CARTA_PRESENTACION'
                          ? 'No hay Cartas de Presentación registradas aún'
                          : 'No hay Certificados de Práctica registrados aún'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {activeListTab === 'CERTIFICADO_PRACTICA'
                          ? 'Usa "Nuevo Certificado" para creación individual o "Cargue Masivo" con la plantilla Excel.'
                          : 'Haz clic en "Nueva Carta" para diligenciar los datos y emitir el PDF.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRecords.map((item, idx) => {
                  const vinc = item.formato1Record?.vinculationType;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 text-center text-slate-400 font-mono">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 text-sm">{item.studentName}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {item.docTypeId}: {item.docNumber}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {item.docType === 'CERTIFICADO_PRACTICA' && vinc ? (
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              vinc === 'CONTRATO_APRENDIZAJE'
                                ? 'bg-[#fef5e6] text-[#9a5b00] border-[#f39200]/30'
                                : 'bg-[#e6f3f7] text-[#007b99] border-[#007b99]/25'
                            }`}
                          >
                            {vinc === 'CONTRATO_APRENDIZAJE'
                              ? 'Contrato Aprendizaje'
                              : 'Convenio'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                            Carta
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800">{item.agencyName}</div>
                        <div className="text-[11px] text-slate-500">
                          {item.psychologyField}
                          {item.formato1Record?.specificUnit
                            ? ` · ${item.formato1Record.specificUnit}`
                            : ''}{' '}
                          {item.formato1Record?.vinculationType === 'CONVENIO'
                            ? ` · ${item.formato1Record.semesterHours ?? item.hoursIntensity}h/semestre`
                            : ` · ${item.hoursIntensity}h/sem`}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 text-[11px]">
                        <div>{renderDateSummary(item)}</div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          {item.issuedAt}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setVerifyCodeInput(item.verificationCode);
                              setActiveListTab('VERIFICAR');
                            }}
                            className="font-mono font-bold text-[#007b99] hover:underline cursor-pointer text-left"
                            title="Verificar autenticidad de este código"
                          >
                            {item.verificationCode}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(item)}
                            className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                            title="Copiar código único"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          {copiedCodeId === item.id && (
                            <span className="text-[10px] font-semibold text-emerald-600">
                              Copiado
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {item.status === 'ANULADO' ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            Anulado
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Válido
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenPdfPreview(item)}
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                            title="Previsualizar PDF"
                            aria-label="Previsualizar PDF"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(item)}
                            className="p-1.5 rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                            title="Editar y corregir documento"
                            aria-label="Editar documento"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRedownload(item)}
                            className="p-1.5 rounded-lg bg-[#e6f3f7] hover:bg-[#d5ecf2] text-[#007b99] border border-[#007b99]/25 transition-colors cursor-pointer"
                            title="Descargar PDF oficial (conserva el mismo código único)"
                            aria-label="Descargar PDF oficial"
                          >
                            <FileDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleRevoke(item)}
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                              item.status === 'ANULADO'
                                ? 'text-emerald-700 hover:bg-emerald-50 border-emerald-200'
                                : 'text-amber-700 hover:bg-amber-50 border-amber-200'
                            }`}
                            title={
                              item.status === 'ANULADO'
                                ? 'Reactivar certificado'
                                : 'Anular / revocar certificado'
                            }
                          >
                            {item.status === 'ANULADO' ? (
                              <RotateCcw className="w-3.5 h-3.5" />
                            ) : (
                              <Ban className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setRecordToDelete(item)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
                            title="Eliminar registro"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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
      )}

      {/* Modal de Vista Previa del PDF Generado */}
      {pdfPreviewState && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 bg-[#006077] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Eye className="w-5 h-5 text-[#fef5e6] shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold truncate">
                    Vista Previa PDF — {pdfPreviewState.item.studentName}
                  </h3>
                  <p className="text-xs text-white/80 font-mono">
                    {pdfPreviewState.item.verificationCode} · {pdfPreviewState.item.agencyName}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleRedownload(pdfPreviewState.item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#f39200] hover:bg-[#d98200] text-slate-950 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Descargar PDF
                </button>
                <button
                  type="button"
                  onClick={handleClosePdfPreview}
                  className="p-1.5 rounded-lg hover:bg-white/15 text-white cursor-pointer"
                  aria-label="Cerrar vista previa"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100">
              <iframe
                src={pdfPreviewState.blobUrl}
                title={`Vista previa PDF ${pdfPreviewState.item.studentName}`}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmación de Eliminación */}
      {recordToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
            <div className="p-5 space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    ¿Eliminar registro emitido?
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Estás a punto de eliminar el documento de{' '}
                    <strong className="text-slate-900">{recordToDelete.studentName}</strong> con
                    código{' '}
                    <span className="font-mono font-bold text-[#007b99]">
                      {recordToDelete.verificationCode}
                    </span>
                    . Esta acción no se puede deshacer y el código dejará de aparecer en el
                    verificador.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRecordToDelete(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteRecord}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-xs cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Sí, eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Creación (Certificado Formato 1: Individual o Masivo, o Carta de Presentación) */}
      {modalDocType && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 bg-[#006077] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {modalDocType === 'CARTA_PRESENTACION' ? (
                  <FileText className="w-5 h-5 text-[#fef5e6]" />
                ) : (
                  <Award className="w-5 h-5 text-[#fef5e6]" />
                )}
                <div>
                  <h3 className="text-sm sm:text-base font-bold">
                    {modalDocType === 'CARTA_PRESENTACION'
                      ? editingDocId
                        ? 'Editar Carta de Presentación de Practicante'
                        : 'Crear Carta de Presentación de Practicante'
                      : editingDocId
                        ? 'Editar Certificado de Práctica — Formato 1 (03/07/2024)'
                        : 'Nuevo Certificado de Práctica — Formato 1 (03/07/2024)'}
                  </h3>
                  <p className="text-xs text-white/80">
                    {modalDocType === 'CARTA_PRESENTACION'
                      ? 'Diligencia los datos desde cero para emitir la carta oficial en PDF.'
                      : editingDocId
                        ? 'Corrige los datos del certificado; se conservará su código único de verificación.'
                        : 'Elige si deseas emitir un certificado individual o realizar un cargue masivo desde Excel/CSV.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingDocId(null);
                  setModalDocType(null);
                }}
                className="p-1.5 rounded-lg hover:bg-white/15 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Selector Individual vs Masivo (solo dentro de Nuevo Certificado) */}
            {modalDocType === 'CERTIFICADO_PRACTICA' && !editingDocId && (
              <div className="px-5 pt-4 pb-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-xl bg-slate-200/70 p-1 gap-1">
                  <button
                    type="button"
                    onClick={() => setCertCreationMode('INDIVIDUAL')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      certCreationMode === 'INDIVIDUAL'
                        ? 'bg-[#007b99] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    Solo un Certificado (Individual)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCertCreationMode('MASIVO')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      certCreationMode === 'MASIVO'
                        ? 'bg-[#007b99] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Cargue Masivo (.xlsx / .csv)
                  </button>
                </div>
                <span className="text-[11px] text-slate-500">
                  {certCreationMode === 'MASIVO'
                    ? 'Detección automática: Convenio vs Contrato de Aprendizaje'
                    : 'Formulario Formato 1'}
                </span>
              </div>
            )}

            {modalDocType === 'CERTIFICADO_PRACTICA' && certCreationMode === 'MASIVO' ? (
              <>
                <div className="flex-1 overflow-y-auto p-5 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <span className="text-xs font-bold text-[#006077] uppercase">
                        1. Descargar Plantilla Excel
                      </span>
                      <p className="text-xs text-slate-600">
                        Incluye columnas comunes, específicas por modalidad, ejemplos y hoja de
                        guía.
                      </p>
                      <button
                        type="button"
                        onClick={downloadCertificatesTemplate}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 cursor-pointer"
                      >
                        <Download className="w-4 h-4 text-emerald-600" />
                        Descargar Plantilla (.xlsx)
                      </button>
                    </div>

                    <div className="p-4 rounded-xl bg-[#e6f3f7]/50 border border-[#007b99]/30 space-y-2">
                      <span className="text-xs font-bold text-[#006077] uppercase">
                        2. Cargar Archivo (.xlsx / .csv)
                      </span>
                      <p className="text-xs text-slate-600">
                        Valida campos obligatorios, formato de fechas y consistencia por vinculación.
                      </p>
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#007b99] hover:bg-[#006077] text-white cursor-pointer">
                        <Upload className="w-4 h-4" />
                        <span>{isParsingBulk ? 'Validando...' : 'Seleccionar Archivo'}</span>
                        <input
                          type="file"
                          accept=".xlsx,.xls,.csv"
                          onChange={handleBulkFileChange}
                          className="hidden"
                        />
                      </label>
                      {bulkFileName && (
                        <span className="block text-[11px] text-slate-600 font-medium">
                          Archivo: <strong>{bulkFileName}</strong>
                        </span>
                      )}
                    </div>
                  </div>

                  {bulkResult && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                          <div className="text-lg font-bold text-slate-900 tabular-nums">
                            {bulkResult.totalRows}
                          </div>
                          <div className="text-[11px] text-slate-500 font-semibold">
                            Filas leídas
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                          <div className="text-lg font-bold text-emerald-700 tabular-nums">
                            {bulkResult.validRows.length}
                          </div>
                          <div className="text-[11px] text-emerald-700 font-semibold">
                            Registros válidos
                          </div>
                        </div>
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-center">
                          <div className="text-lg font-bold text-rose-700 tabular-nums">
                            {bulkResult.errors.length}
                          </div>
                          <div className="text-[11px] text-rose-700 font-semibold">
                            Errores detectados
                          </div>
                        </div>
                      </div>

                      {bulkResult.errors.length > 0 && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50/50 overflow-hidden">
                          <div className="px-4 py-2.5 bg-rose-100/80 text-rose-800 text-xs font-bold flex items-center gap-1.5">
                            <AlertTriangle className="w-4 h-4" />
                            Reporte de Errores de Validación
                          </div>
                          <div className="max-h-48 overflow-y-auto">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-rose-50 text-rose-800 font-bold border-b border-rose-200">
                                <tr>
                                  <th className="py-2 px-3">Fila</th>
                                  <th className="py-2 px-3">Estudiante</th>
                                  <th className="py-2 px-3">Columna</th>
                                  <th className="py-2 px-3">Error</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-rose-100">
                                {bulkResult.errors.map((err, idx) => (
                                  <tr key={idx}>
                                    <td className="py-1.5 px-3 font-mono font-bold">
                                      #{err.rowNumber}
                                    </td>
                                    <td className="py-1.5 px-3">{err.studentName}</td>
                                    <td className="py-1.5 px-3 font-mono text-rose-700">
                                      {err.field}
                                    </td>
                                    <td className="py-1.5 px-3 text-rose-800">{err.message}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {bulkResult.validRows.length > 0 && (
                        <div className="rounded-xl border border-slate-200 overflow-hidden">
                          <div className="px-4 py-2.5 bg-slate-100 text-slate-800 text-xs font-bold flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            Registros Válidos Listos para Emisión ({bulkResult.validRows.length})
                          </div>
                          <div className="max-h-52 overflow-y-auto">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                                <tr>
                                  <th className="py-2 px-3">Estudiante</th>
                                  <th className="py-2 px-3">Cédula</th>
                                  <th className="py-2 px-3">Vinculación Detectada</th>
                                  <th className="py-2 px-3">Agencia</th>
                                  <th className="py-2 px-3">Fechas</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {bulkResult.validRows.map((row) => (
                                  <tr key={row.rowNumber}>
                                    <td className="py-2 px-3 font-semibold">{row.studentName}</td>
                                    <td className="py-2 px-3 font-mono">{row.docNumber}</td>
                                    <td className="py-2 px-3">
                                      <span
                                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                          row.vinculationType === 'CONTRATO_APRENDIZAJE'
                                            ? 'bg-[#fef5e6] text-[#9a5b00]'
                                            : 'bg-[#e6f3f7] text-[#007b99]'
                                        }`}
                                      >
                                        {row.vinculationType === 'CONTRATO_APRENDIZAJE'
                                          ? 'Contrato Aprendizaje (Continuo)'
                                          : `Convenio (${row.levelApplied})`}
                                      </span>
                                    </td>
                                    <td className="py-2 px-3">{row.agencyName}</td>
                                    <td className="py-2 px-3 text-[11px] text-slate-600">
                                      {row.vinculationType === 'CONTRATO_APRENDIZAJE'
                                        ? `${row.continuousStartDate} → ${row.continuousEndDate}`
                                        : `${row.level1StartDate || '—'} / ${row.level2StartDate || '—'}`}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                      <span className="font-semibold">Fecha de expedición:</span>
                      <input
                        type="date"
                        value={bulkExpeditionDate}
                        onChange={(e) => setBulkExpeditionDate(e.target.value)}
                        className="px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#007b99]"
                      />
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeDigitalCertNote}
                        onChange={(e) => setIncludeDigitalCertNote(e.target.checked)}
                        className="rounded border-slate-300 text-[#007b99] focus:ring-[#007b99]"
                      />
                      <span>Incluir nota de Certificación Digital Institucional (opcional)</span>
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setModalDocType(null)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  {bulkResult && bulkResult.validRows.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleProcessBulkCertificates(false)}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-[#006077] hover:bg-[#004d60] text-white cursor-pointer"
                      >
                        Registrar {bulkResult.validRows.length} en Listado
                      </button>
                      <button
                        type="button"
                        disabled={isGeneratingZip}
                        onClick={() => handleProcessBulkCertificates(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#007b99] hover:bg-[#006077] text-white cursor-pointer disabled:opacity-60"
                      >
                        <Download className="w-4 h-4" />
                        {isGeneratingZip
                          ? 'Generando .zip...'
                          : `Registrar y Descargar .ZIP (${bulkResult.validRows.length} PDFs)`}
                      </button>
                    </>
                  )}
                  </div>
                </div>
              </>
            ) : (
            <form
              onSubmit={handleCreateAndDownload}
              className="flex-1 overflow-y-auto p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#006077]">
                  Información del Practicante y Práctica
                </span>
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Limpiar
                </button>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                  {formError}
                </div>
              )}

              {modalDocType === 'CERTIFICADO_PRACTICA' && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <label className="text-xs font-bold text-slate-700 block">
                    Modalidad de Vinculación con la Agencia *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setVinculationType('CONVENIO')}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold text-left transition-all cursor-pointer ${
                        vinculationType === 'CONVENIO'
                          ? 'bg-[#e6f3f7] text-[#007b99] border-[#007b99] ring-2 ring-[#007b99]/20'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      <div>Convenio de Práctica</div>
                      <div className="text-[10px] font-normal opacity-80">
                        Nivel I y Nivel II con fechas independientes
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVinculationType('CONTRATO_APRENDIZAJE')}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold text-left transition-all cursor-pointer ${
                        vinculationType === 'CONTRATO_APRENDIZAJE'
                          ? 'bg-[#fef5e6] text-[#9a5b00] border-[#f39200] ring-2 ring-[#f39200]/20'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      <div>Contrato de Aprendizaje</div>
                      <div className="text-[10px] font-normal opacity-80">
                        Nivel I y II unificados en fecha continua
                      </div>
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                {modalDocType === 'CERTIFICADO_PRACTICA' && (
                  <div className="sm:col-span-3">
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Artículo (El / La) *
                    </label>
                    <select
                      value={studentArticle}
                      onChange={(e) => setStudentArticle(e.target.value as StudentArticleType)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#007b99]"
                    >
                      <option value="LA">La estudiante</option>
                      <option value="EL">El estudiante</option>
                    </select>
                  </div>
                )}

                <div className={modalDocType === 'CERTIFICADO_PRACTICA' ? 'sm:col-span-5' : 'sm:col-span-6'}>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Nombre completo del estudiante"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#007b99] focus:bg-white"
                  />
                </div>

                <div className={modalDocType === 'CERTIFICADO_PRACTICA' ? 'sm:col-span-2' : 'sm:col-span-3'}>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Cédula *
                  </label>
                  <input
                    type="text"
                    required
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    placeholder="Ej. 1005001001"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono focus:outline-none focus:border-[#007b99] focus:bg-white"
                  />
                </div>

                <div className={modalDocType === 'CERTIFICADO_PRACTICA' ? 'sm:col-span-2' : 'sm:col-span-3'}>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Ámbito de Práctica *
                  </label>
                  <select
                    value={psychologyField}
                    onChange={(e) => setPsychologyField(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#007b99]"
                  >
                    {PSYCHOLOGY_FIELDS.map((f) => (
                      <option key={f.id} value={f.id.toLowerCase()}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-6">
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Agencia de Práctica *
                  </label>
                  <input
                    type="text"
                    required
                    value={agencyName}
                    onChange={(e) => setAgencyName(e.target.value)}
                    placeholder="Razón social de la agencia"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#007b99] focus:bg-white"
                  />
                </div>

                {modalDocType === 'CERTIFICADO_PRACTICA' ? (
                  <>
                    <div className="sm:col-span-3">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        NIT o Identificación *
                      </label>
                      <input
                        type="text"
                        required
                        value={agencyNit}
                        onChange={(e) => setAgencyNit(e.target.value)}
                        placeholder="Ej. 900123456-7"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono focus:outline-none focus:border-[#007b99] focus:bg-white"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Domicilio Agencia *
                      </label>
                      <input
                        type="text"
                        required
                        value={agencyAddress}
                        onChange={(e) => setAgencyAddress(e.target.value)}
                        placeholder="Dirección y ciudad"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#007b99] focus:bg-white"
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Unidad Específica *
                      </label>
                      <input
                        type="text"
                        required
                        value={specificUnit}
                        onChange={(e) => setSpecificUnit(e.target.value)}
                        placeholder="Ej. Selección, APS"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#007b99] focus:bg-white"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Asesor / Asesora *
                      </label>
                      <select
                        value={advisorRole}
                        onChange={(e) => setAdvisorRole(e.target.value as AdvisorRoleType)}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#007b99] focus:bg-white"
                      >
                        <option value="ASESOR">Asesor</option>
                        <option value="ASESORA">Asesora</option>
                      </select>
                    </div>

                    <div className="sm:col-span-4">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Nombre Asesor(a) *
                      </label>
                      <input
                        type="text"
                        required
                        value={supervisorName}
                        onChange={(e) => setSupervisorName(e.target.value)}
                        placeholder="Nombre sin títulos (sin Dra./Mg.)"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#007b99] focus:bg-white"
                      />
                    </div>

                    {vinculationType === 'CONVENIO' ? (
                      <div className="sm:col-span-4">
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Total Horas Semestre *
                        </label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={semesterHours}
                          onChange={(e) =>
                            setSemesterHours(Math.max(1, Number(e.target.value) || 336))
                          }
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono focus:outline-none focus:border-[#007b99] focus:bg-white"
                        />
                      </div>
                    ) : (
                      <div className="sm:col-span-4">
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Horas Semanales *
                        </label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={weeklyHours}
                          onChange={(e) =>
                            setWeeklyHours(Math.max(1, Number(e.target.value) || 44))
                          }
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono focus:outline-none focus:border-[#007b99] focus:bg-white"
                        />
                      </div>
                    )}

                    {/* Fechas dinámicas según Convenio vs Contrato de Aprendizaje */}
                    {vinculationType === 'CONTRATO_APRENDIZAJE' ? (
                      <>
                        <div className="sm:col-span-6">
                          <label className="text-xs font-semibold text-[#9a5b00] block mb-1">
                            Fecha Inicio Continua (Nivel I y II) *
                          </label>
                          <input
                            type="date"
                            required
                            value={continuousStartDate}
                            onChange={(e) => setContinuousStartDate(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#fef5e6]/50 border border-[#f39200]/40 rounded-xl focus:outline-none focus:border-[#f39200]"
                          />
                        </div>
                        <div className="sm:col-span-6">
                          <label className="text-xs font-semibold text-[#9a5b00] block mb-1">
                            Fecha Terminación Continua (Nivel I y II) *
                          </label>
                          <input
                            type="date"
                            required
                            value={continuousEndDate}
                            onChange={(e) => setContinuousEndDate(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#fef5e6]/50 border border-[#f39200]/40 rounded-xl focus:outline-none focus:border-[#f39200]"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="sm:col-span-4">
                          <label className="text-xs font-semibold text-[#007b99] block mb-1">
                            Niveles a Certificar
                          </label>
                          <select
                            value={levelApplied}
                            onChange={(e) =>
                              setLevelApplied(e.target.value as 'NIVEL_1' | 'NIVEL_2' | 'AMBOS')
                            }
                            className="w-full px-3 py-2 text-xs bg-[#e6f3f7]/60 border border-[#007b99]/30 rounded-xl focus:outline-none focus:border-[#007b99]"
                          >
                            <option value="AMBOS">Nivel I y Nivel II (Fechas separadas)</option>
                            <option value="NIVEL_1">Solo Nivel I</option>
                            <option value="NIVEL_2">Solo Nivel II</option>
                          </select>
                        </div>

                        {(levelApplied === 'NIVEL_1' || levelApplied === 'AMBOS') && (
                          <>
                            <div className="sm:col-span-4">
                              <label className="text-xs font-semibold text-[#007b99] block mb-1">
                                Inicio Nivel I *
                              </label>
                              <input
                                type="date"
                                required
                                value={level1StartDate}
                                onChange={(e) => setLevel1StartDate(e.target.value)}
                                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                              />
                            </div>
                            <div className="sm:col-span-4">
                              <label className="text-xs font-semibold text-[#007b99] block mb-1">
                                Terminación Nivel I *
                              </label>
                              <input
                                type="date"
                                required
                                value={level1EndDate}
                                onChange={(e) => setLevel1EndDate(e.target.value)}
                                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                              />
                            </div>
                          </>
                        )}

                        {(levelApplied === 'NIVEL_2' || levelApplied === 'AMBOS') && (
                          <>
                            <div className="sm:col-span-4">
                              <label className="text-xs font-semibold text-[#007b99] block mb-1">
                                Inicio Nivel II *
                              </label>
                              <input
                                type="date"
                                required
                                value={level2StartDate}
                                onChange={(e) => setLevel2StartDate(e.target.value)}
                                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                              />
                            </div>
                            <div className="sm:col-span-4">
                              <label className="text-xs font-semibold text-[#007b99] block mb-1">
                                Terminación Nivel II *
                              </label>
                              <input
                                type="date"
                                required
                                value={level2EndDate}
                                onChange={(e) => setLevel2EndDate(e.target.value)}
                                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                              />
                            </div>
                          </>
                        )}
                      </>
                    )}

                    <div className="sm:col-span-4">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Modalidad Realización
                      </label>
                      <select
                        value={practiceModality}
                        onChange={(e) =>
                          setPracticeModality(e.target.value as PracticeModalityType)
                        }
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      >
                        <option value="Presencial">Presencial</option>
                        <option value="Teletrabajo">Teletrabajo</option>
                        <option value="Trabajo en casa">Trabajo en casa</option>
                        <option value="Híbrida">Híbrida (presencial y a distancia)</option>
                      </select>
                    </div>

                    <div className="sm:col-span-4">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Situación Declaración
                      </label>
                      <select
                        value={studentSituation}
                        onChange={(e) =>
                          setStudentSituation(e.target.value as StudentSituationType)
                        }
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      >
                        <option value="Graduado">Graduado</option>
                        <option value="Estudiante activo">Estudiante activo</option>
                        <option value="Egresado no titulado">Egresado no titulado</option>
                        <option value="Retirado">Retirado</option>
                      </select>
                    </div>

                    <div className="sm:col-span-4">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Fecha Expedición
                      </label>
                      <input
                        type="date"
                        value={expeditionDate}
                        onChange={(e) => setExpeditionDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div className="sm:col-span-12">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Responsabilidades desarrolladas (separadas por punto y coma `;` o salto de
                        línea) *
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={responsibilitiesText}
                        onChange={(e) => setResponsibilitiesText(e.target.value)}
                        placeholder="Ej. Apoyo a reclutamiento y selección; Elaboración de informes; Acompañamiento psicosocial"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#007b99] focus:bg-white"
                      />
                    </div>
                    <div className="sm:col-span-12">
                      <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={includeDigitalCertNote}
                          onChange={(e) => setIncludeDigitalCertNote(e.target.checked)}
                          className="rounded border-slate-300 text-[#007b99] focus:ring-[#007b99]"
                        />
                        <span>
                          Incluir nota de Certificación Digital Institucional en el pie de página (opcional)
                        </span>
                      </label>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="sm:col-span-3">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        EPS
                      </label>
                      <input
                        type="text"
                        value={eps}
                        onChange={(e) => setEps(e.target.value)}
                        placeholder="Ej. Sura EPS"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        ARL
                      </label>
                      <input
                        type="text"
                        value={arl}
                        onChange={(e) => setArl(e.target.value)}
                        placeholder="Ej. ARL Sura"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Nivel
                      </label>
                      <select
                        value={practiceLevel}
                        onChange={(e) => setPracticeLevel(e.target.value as PracticeLevel)}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      >
                        <option value="NIVEL_1">Nivel 1</option>
                        <option value="NIVEL_2">Nivel 2</option>
                      </select>
                    </div>
                    <div className="sm:col-span-4">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Periodo
                      </label>
                      <select
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      >
                        {semesterOptions.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-4">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Docente Asesor
                      </label>
                      <input
                        type="text"
                        value={supervisorName}
                        onChange={(e) => setSupervisorName(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>
                    <div className="sm:col-span-6">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Dirigido a (En Agencia)
                      </label>
                      <input
                        type="text"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="Coordinación de Talento Humano"
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>
                    <div className="sm:col-span-6">
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Ciudad y Programa
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setEditingDocId(null);
                    setModalDocType(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#007b99] hover:bg-[#006077] text-white shadow-xs cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  {editingDocId ? 'Guardar Cambios y Descargar PDF' : 'Guardar y Descargar PDF'}
                </button>
              </div>
            </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LettersCertificatesView;
