import { CertificateBulkRecord } from './certificatesBulk';

const UNAMBIGUOUS_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Genera un código único no secuencial y libre de caracteres ambiguos (sin 0/O, 1/I/L)
 * utilizando aleatoriedad criptográfica (`crypto.getRandomValues`).
 * Formato: UCLA-CP-YYYY-XXXXXXXX
 */
export function generateUniqueCertificateCode(year?: number): string {
  const targetYear = year || new Date().getFullYear();
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  let suffix = '';
  for (let i = 0; i < bytes.length; i++) {
    suffix += UNAMBIGUOUS_ALPHABET[bytes[i] % UNAMBIGUOUS_ALPHABET.length];
  }

  return `UCLA-CP-${targetYear}-${suffix}`;
}

/**
 * Calcula una huella de integridad determinística vinculada al contenido sensible
 * del certificado para detectar alteraciones sobre los datos certificados.
 */
export function computeCertificateIntegrityHash(record: CertificateBulkRecord): string {
  const canonicalPayload = [
    record.vinculationType,
    record.docNumber.trim(),
    record.studentName.trim().toUpperCase(),
    record.agencyName.trim().toUpperCase(),
    record.agencyNit.trim(),
    record.levelApplied || '',
    record.level1StartDate || '',
    record.level1EndDate || '',
    record.level2StartDate || '',
    record.level2EndDate || '',
    record.continuousStartDate || '',
    record.continuousEndDate || '',
    String(record.weeklyHours),
    record.expeditionDate
  ].join('|');

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < canonicalPayload.length; i++) {
    const ch = canonicalPayload.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }

  const part1 = (h1 >>> 0).toString(16).toUpperCase().padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `INT-${part1}-${part2}`;
}
