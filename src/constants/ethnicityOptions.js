export const ETHNICITY_OPTIONS = [
  {
    value: 'Branco / Caucasiano',
    label: 'Branco / Caucasiano',
    labelEn: 'Caucasian / White',
  },
  {
    value: 'Preto / Afrodescendente',
    label: 'Preto / Afrodescendente',
    labelEn: 'Black / African Descent',
  },
  {
    value: 'Mestiço / Pardo',
    label: 'Mestiço / Pardo',
    labelEn: 'Mixed / Multiracial',
  },
  {
    value: 'Latino / Hispânico',
    label: 'Latino / Hispânico',
    labelEn: 'Latino / Hispanic',
  },
  {
    value: 'Leste Asiático',
    label: 'Leste Asiático',
    labelEn: 'East / Southeast Asian',
  },
  {
    value: 'Sul-Asiático / Indiano',
    label: 'Sul-Asiático / Indiano',
    labelEn: 'South Asian / Indian',
  },
  {
    value: 'Oriente Médio / Norte da África',
    label: 'Oriente Médio / Norte da África',
    labelEn: 'Middle Eastern / North African (MENA)',
  },
  {
    value: 'Indígena / Nativo',
    label: 'Indígena / Nativo',
    labelEn: 'Indigenous / Native',
  },
  {
    value: 'Outro',
    label: 'Outro',
    labelEn: 'Other',
  },
];

function normalizeKey(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const LEGACY_ETHNICITY_MAP = {
  // Canonical PT-BR & EN equivalents
  'branco / caucasiano': 'Branco / Caucasiano',
  'caucasian / white': 'Branco / Caucasiano',
  'preto / afrodescendente': 'Preto / Afrodescendente',
  'black / african descent': 'Preto / Afrodescendente',
  'mestico / pardo': 'Mestiço / Pardo',
  'mixed / multiracial': 'Mestiço / Pardo',
  'latino / hispanico': 'Latino / Hispânico',
  'latino / hispanic': 'Latino / Hispânico',
  'leste asiatico': 'Leste Asiático',
  'east / southeast asian': 'Leste Asiático',
  'sul-asiatico / indiano': 'Sul-Asiático / Indiano',
  'south asian / indian': 'Sul-Asiático / Indiano',
  'oriente medio / norte da africa': 'Oriente Médio / Norte da África',
  'middle eastern / north african (mena)': 'Oriente Médio / Norte da África',
  'indigena / nativo': 'Indígena / Nativo',
  'indigenous / native': 'Indígena / Nativo',
  outro: 'Outro',
  other: 'Outro',

  // Legacy PT-BR strings
  'caucasiano / europeu': 'Branco / Caucasiano',
  'caucasiano / loiro': 'Branco / Caucasiano',
  branca: 'Branco / Caucasiano',
  branco: 'Branco / Caucasiano',
  caucasiano: 'Branco / Caucasiano',

  'africano / afrodescendente': 'Preto / Afrodescendente',
  preta: 'Preto / Afrodescendente',
  preto: 'Preto / Afrodescendente',
  negro: 'Preto / Afrodescendente',
  negra: 'Preto / Afrodescendente',
  afrodescendente: 'Preto / Afrodescendente',

  'latino americano / pardo': 'Mestiço / Pardo',
  mestico: 'Mestiço / Pardo',
  parda: 'Mestiço / Pardo',
  pardo: 'Mestiço / Pardo',

  'latino americano / moreno claro': 'Latino / Hispânico',
  'latino americano / hispano': 'Latino / Hispânico',
  latino: 'Latino / Hispânico',
  hispanico: 'Latino / Hispânico',

  asiatico: 'Leste Asiático',
  asiatica: 'Leste Asiático',
  amarela: 'Leste Asiático',
  amarelo: 'Leste Asiático',

  'sul-asiatico': 'Sul-Asiático / Indiano',
  indiano: 'Sul-Asiático / Indiano',
  indiana: 'Sul-Asiático / Indiano',

  'oriente medio': 'Oriente Médio / Norte da África',
  arabe: 'Oriente Médio / Norte da África',

  'indigena americano': 'Indígena / Nativo',
  indigena: 'Indígena / Nativo',
  nativo: 'Indígena / Nativo',
  nativa: 'Indígena / Nativo',

  outra: 'Outro',
  outros: 'Outro',

  // Legacy slug values
  caucasian_european: 'Branco / Caucasiano',
  caucasian_blonde: 'Branco / Caucasiano',
  african: 'Preto / Afrodescendente',
  latin_american_brown: 'Mestiço / Pardo',
  mestizo: 'Mestiço / Pardo',
  latin_american_light_brown: 'Latino / Hispânico',
  latin_american_hispanic: 'Latino / Hispânico',
  asian: 'Leste Asiático',
  indigenous: 'Indígena / Nativo',
  middle_east: 'Oriente Médio / Norte da África',
};

const EN_LABEL_BY_CANONICAL = new Map(
  ETHNICITY_OPTIONS.map((opt) => [opt.value, opt.labelEn])
);

export function normalizeEthnicity(value) {
  if (value === null || value === undefined) return '';
  const trimmed = String(value).trim();
  if (!trimmed) return '';
  const mapped = LEGACY_ETHNICITY_MAP[normalizeKey(trimmed)];
  return mapped || trimmed;
}

export function getEthnicityLabelEn(value) {
  const canonical = normalizeEthnicity(value);
  if (!canonical) return '';
  return EN_LABEL_BY_CANONICAL.get(canonical) || canonical;
}
