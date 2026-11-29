import { PracticeLevel, Student } from '../types';

const BLOCKED_PERSONAL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'hotmail.es',
  'outlook.com',
  'outlook.es',
  'live.com',
  'live.com.co',
  'yahoo.com',
  'yahoo.es',
  'icloud.com',
  'me.com',
  'proton.me',
  'protonmail.com',
  'aol.com',
  'msn.com',
  'gmx.com',
  'yandex.com',
  'zoho.com'
]);

export interface ValidationResult {
  valid: boolean;
  message?: string;
}

/**
 * Valida que el correo pertenezca a un dominio institucional (.edu / .edu.co)
 * y rechaza explícitamente correos personales (@gmail.com, @hotmail.com, @outlook.com, etc.).
 */
export function validateInstitutionalEmail(email: string): ValidationResult {
  const trimmed = (email || '').trim().toLowerCase();
  if (!trimmed) {
    return { valid: false, message: 'El correo electrónico institucional es obligatorio.' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, message: 'Ingresa un formato de correo electrónico válido.' };
  }

  const domain = trimmed.split('@')[1] || '';
  if (BLOCKED_PERSONAL_DOMAINS.has(domain)) {
    return {
      valid: false,
      message: `No se permiten correos personales (@${domain}). Debe usar un correo institucional (.edu.co o .edu).`
    };
  }

  const isInstitutionalDomain =
    domain.endsWith('.edu.co') ||
    domain.endsWith('.edu') ||
    domain === 'amigo.edu.co' ||
    domain === 'ucatolicaluisamigo.edu.co' ||
    domain === 'universidad.edu.co';

  if (!isInstitutionalDomain) {
    return {
      valid: false,
      message: `El dominio "@${domain}" no corresponde a un correo institucional válido (.edu.co / .edu).`
    };
  }

  return { valid: true };
}

/**
 * Valida la ficha completa de caracterización y flujo semestral de un estudiante.
 */
export function validateStudentCharacterization(data: {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  eps: string;
  arl: string;
  practiceLevel: PracticeLevel;
  isDeferred: boolean;
  deferralReason?: string;
}): ValidationResult {
  if (!data.firstName.trim() || !data.lastName.trim()) {
    return { valid: false, message: 'Los nombres y apellidos del estudiante son obligatorios.' };
  }
  if (!data.phone.trim()) {
    return { valid: false, message: 'El teléfono de contacto es obligatorio.' };
  }
  const emailCheck = validateInstitutionalEmail(data.email);
  if (!emailCheck.valid) return emailCheck;

  if (!data.eps.trim()) {
    return { valid: false, message: 'La EPS es obligatoria en la ficha de caracterización.' };
  }
  if (!data.arl.trim()) {
    return { valid: false, message: 'La ARL es obligatoria en la ficha de caracterización.' };
  }
  if (data.practiceLevel !== 'NIVEL_1' && data.practiceLevel !== 'NIVEL_2') {
    return { valid: false, message: 'El nivel de práctica debe ser Nivel 1 o Nivel 2.' };
  }
  if (data.isDeferred && !(data.deferralReason || '').trim()) {
    return {
      valid: false,
      message: 'Debe ingresar la causa del aplazamiento cuando el estudiante aplaza la práctica.'
    };
  }

  return { valid: true };
}

/**
 * Extrae nombres y apellidos a partir del nombre completo si no están separados.
 */
export function splitStudentFullName(student: Pick<Student, 'name' | 'firstName' | 'lastName'>): {
  firstName: string;
  lastName: string;
} {
  if (student.firstName && student.lastName) {
    return { firstName: student.firstName, lastName: student.lastName };
  }
  const parts = (student.name || '').trim().split(/\s+/);
  if (parts.length <= 1) {
    return { firstName: parts[0] || '', lastName: '' };
  }
  if (parts.length === 2) {
    return { firstName: parts[0], lastName: parts[1] };
  }
  const mid = Math.ceil(parts.length / 2);
  return {
    firstName: parts.slice(0, mid).join(' '),
    lastName: parts.slice(mid).join(' ')
  };
}
