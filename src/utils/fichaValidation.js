export const NAME_REGEX = /^[\p{L}\s'-]+$/u;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function getTodayIsoLocal() {
  const now = new Date();
  const yyyy = String(now.getFullYear());
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function sanitizeNameValue(raw = '') {
  const str = String(raw || '');
  const sanitized = str.replace(/[^\p{L}\s'-]/gu, '');
  return {
    sanitized,
    hadInvalidChars: sanitized !== str,
  };
}

export function validateNameField(value, { required = false } = {}) {
  const trimmed = String(value || '').trim();
  if (!trimmed) {
    return required ? 'Campo obrigatório.' : '';
  }
  if (!NAME_REGEX.test(trimmed)) {
    return 'Use apenas letras (sem números ou emojis).';
  }
  return '';
}

export function validateEmailField(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) {
    return 'Informe seu e-mail.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Digite um e-mail válido (ex.: nome@dominio.com).';
  }
  return '';
}

export function validateBirthDateField(value, { required = false } = {}) {
  const trimmed = String(value || '').trim();
  if (!trimmed) {
    return required ? 'Campo obrigatório.' : '';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return 'Informe uma data de nascimento válida.';
  }
  if (trimmed > getTodayIsoLocal()) {
    return 'A data de nascimento não pode estar no futuro.';
  }
  if (trimmed < '1920-01-01') {
    return 'Informe uma data de nascimento válida (a partir de 1920).';
  }
  return '';
}

export function validateCpfField(value, { required = false } = {}) {
  const digits = String(value || '').replace(/\D/g, '');
  if (!digits) {
    return required ? 'Campo obrigatório.' : '';
  }
  if (digits.length !== 11) {
    return 'Informe um CPF válido (11 dígitos).';
  }
  return '';
}

export function validatePhoneField(value, { required = false } = {}) {
  const digits = String(value || '').replace(/\D/g, '');
  if (!digits) {
    return required ? 'Informe o telefone com DDD.' : '';
  }
  if (digits.length < 10 || digits.length > 11) {
    return 'Informe um telefone válido com DDD.';
  }
  return '';
}

export function sanitizeSocialHandle(raw = '') {
  let clean = String(raw || '').trim();
  if (!clean) return '';
  clean = clean.replace(
    /^https?:\/\/(?:www\.)?(?:instagram\.com|instagr\.am|tiktok\.com)\//i,
    ''
  );
  clean = clean.split(/[?#]/)[0];
  clean = clean.replace(/\/+$/, '');
  clean = clean.replace(/^@+/, '');
  clean = clean.replace(/\s+/g, '');
  return clean;
}

export function isEmergencyContactComplete(contact) {
  if (!contact || typeof contact !== 'object') return false;
  const hasRelation = Boolean(String(contact.relation || '').trim());
  const nameValid =
    validateNameField(contact.name, { required: true }) === '';
  const phoneValid =
    validatePhoneField(contact.phone, { required: true }) === '';
  return hasRelation && nameValid && phoneValid;
}

export function maskSensitiveValue(val = '') {
  const str = String(val || '').trim();
  if (!str) return '—';
  if (str.length <= 4) return str;
  const visible = str.slice(-4);
  return `${'•'.repeat(Math.min(8, str.length - 4))}${visible}`;
}
