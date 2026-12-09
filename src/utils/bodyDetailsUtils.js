export const BODY_DETAIL_ROWS = [
  {
    key: 'scar',
    label: 'Cicatrizes',
    flagField: 'hasScar',
    notesField: 'scarNotes',
    legacyField: 'scars',
    placeholder: 'Notas Cicatrizes',
  },
  {
    key: 'tattoo',
    label: 'Tatuagem',
    flagField: 'hasTattoo',
    notesField: 'tattooNotes',
    legacyField: null,
    placeholder: 'Notas Tatuagem',
  },
  {
    key: 'piercing',
    label: 'Piercing',
    flagField: 'hasPiercing',
    notesField: 'piercingNotes',
    legacyField: null,
    placeholder: 'Notas Piercing',
  },
  {
    key: 'birthmark',
    label: 'Marcas de Nascimento',
    flagField: 'hasBirthmark',
    notesField: 'birthmarkNotes',
    legacyField: 'birthmarks',
    placeholder: 'Notas Marcas de Nascimento',
  },
  {
    key: 'bodyRestriction',
    label: 'Restrições Corporais',
    flagField: 'hasBodyRestriction',
    notesField: 'bodyRestrictionNotes',
    legacyField: 'bodyRestrictions',
    placeholder: 'Notas Restrições Corporais',
  },
  {
    key: 'foodRestriction',
    label: 'Restrições Alimentares',
    flagField: 'hasFoodRestriction',
    notesField: 'foodRestrictionNotes',
    legacyField: null,
    placeholder: 'Notas Restrições Alimentares',
  },
];

const NEGATIVE_WORDS = new Set([
  '',
  'nao',
  'não',
  'no',
  'nenhum',
  'nenhuma',
  'nenhuma aparente',
  'sem',
  'sem informacao',
  'sem informação',
  'n/a',
  '-',
  '—',
]);

const POSITIVE_WORDS = new Set(['yes', 'sim', 'true']);

function cleanText(val) {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

export function normalizeBodyDetailPair(rawFlag, rawNotes, legacyText = '') {
  const cleanNotes = cleanText(rawNotes);
  const cleanLegacy = cleanText(legacyText);
  const flagLower = cleanText(rawFlag).toLowerCase();
  const legacyLower = cleanLegacy.toLowerCase();

  if (POSITIVE_WORDS.has(flagLower) || rawFlag === true) {
    const resolvedNotes =
      cleanNotes ||
      (!NEGATIVE_WORDS.has(legacyLower) && !POSITIVE_WORDS.has(legacyLower)
        ? cleanLegacy
        : '');
    return { flag: 'yes', notes: resolvedNotes };
  }

  if (NEGATIVE_WORDS.has(flagLower) && flagLower !== '' || rawFlag === false) {
    return { flag: 'no', notes: cleanNotes };
  }

  // Registro legado sem has* definido: inferir do campo textual antigo
  if (!cleanLegacy || NEGATIVE_WORDS.has(legacyLower)) {
    return { flag: 'no', notes: cleanNotes };
  }

  if (POSITIVE_WORDS.has(legacyLower)) {
    return { flag: 'yes', notes: cleanNotes };
  }

  return { flag: 'yes', notes: cleanNotes || cleanLegacy };
}

export function normalizeMeasurementsBodyDetails(measurements = {}) {
  const m = measurements && typeof measurements === 'object' ? measurements : {};
  const result = {};

  BODY_DETAIL_ROWS.forEach((row) => {
    const legacyVal = row.legacyField ? m[row.legacyField] : '';
    const { flag, notes } = normalizeBodyDetailPair(
      m[row.flagField],
      m[row.notesField],
      legacyVal
    );
    result[row.flagField] = flag;
    result[row.notesField] = notes;
    if (row.legacyField) {
      result[row.legacyField] = flag === 'yes' ? notes || 'Sim' : '';
    }
  });

  return result;
}

export function formatBodyDetailDisplay(rawFlag, rawNotes, legacyText = '') {
  const hasFlag =
    rawFlag !== null && rawFlag !== undefined && String(rawFlag).trim() !== '';
  const hasNotes = Boolean(cleanText(rawNotes));
  const hasLegacy = Boolean(cleanText(legacyText));

  if (!hasFlag && !hasNotes && !hasLegacy) {
    return 'Não informado';
  }

  const { flag, notes } = normalizeBodyDetailPair(rawFlag, rawNotes, legacyText);
  if (flag === 'yes') {
    return notes ? `Sim — ${notes}` : 'Sim';
  }
  return 'Não';
}
