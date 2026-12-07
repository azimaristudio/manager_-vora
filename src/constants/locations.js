export const BRAZILIAN_STATES = [
  { uf: 'AC', name: 'Acre' },
  { uf: 'AL', name: 'Alagoas' },
  { uf: 'AP', name: 'Amapá' },
  { uf: 'AM', name: 'Amazonas' },
  { uf: 'BA', name: 'Bahia' },
  { uf: 'CE', name: 'Ceará' },
  { uf: 'DF', name: 'Distrito Federal' },
  { uf: 'ES', name: 'Espírito Santo' },
  { uf: 'GO', name: 'Goiás' },
  { uf: 'MA', name: 'Maranhão' },
  { uf: 'MT', name: 'Mato Grosso' },
  { uf: 'MS', name: 'Mato Grosso do Sul' },
  { uf: 'MG', name: 'Minas Gerais' },
  { uf: 'PA', name: 'Pará' },
  { uf: 'PB', name: 'Paraíba' },
  { uf: 'PR', name: 'Paraná' },
  { uf: 'PE', name: 'Pernambuco' },
  { uf: 'PI', name: 'Piauí' },
  { uf: 'RJ', name: 'Rio de Janeiro' },
  { uf: 'RN', name: 'Rio Grande do Norte' },
  { uf: 'RS', name: 'Rio Grande do Sul' },
  { uf: 'RO', name: 'Rondônia' },
  { uf: 'RR', name: 'Roraima' },
  { uf: 'SC', name: 'Santa Catarina' },
  { uf: 'SP', name: 'São Paulo' },
  { uf: 'SE', name: 'Sergipe' },
  { uf: 'TO', name: 'Tocantins' },
];

export const COUNTRIES = [
  'Brasil',
  'África do Sul',
  'Alemanha',
  'Argentina',
  'Austrália',
  'Áustria',
  'Bélgica',
  'Bolívia',
  'Canadá',
  'Chile',
  'China',
  'Colômbia',
  'Coreia do Sul',
  'Dinamarca',
  'Emirados Árabes Unidos',
  'Espanha',
  'Estados Unidos',
  'França',
  'Grécia',
  'Holanda',
  'Índia',
  'Irlanda',
  'Israel',
  'Itália',
  'Japão',
  'México',
  'Noruega',
  'Paraguai',
  'Peru',
  'Portugal',
  'Reino Unido',
  'Suécia',
  'Suíça',
  'Turquia',
  'Uruguai',
  'Venezuela',
  'Outro',
];

const LEGACY_COUNTRY_MAP = {
  BR: 'Brasil',
  PT: 'Portugal',
  AR: 'Argentina',
  US: 'Estados Unidos',
  IT: 'Itália',
  FR: 'França',
  ES: 'Espanha',
};

export function getBrazilianStateNameByUf(uf) {
  if (!uf) return '';
  const target = String(uf).trim().toUpperCase();
  const match = BRAZILIAN_STATES.find((s) => s.uf === target);
  return match ? match.name : '';
}

export function normalizeCountryName(value) {
  const raw = String(value || '').trim();
  if (!raw) return 'Brasil';
  const upper = raw.toUpperCase();
  if (LEGACY_COUNTRY_MAP[upper]) {
    return LEGACY_COUNTRY_MAP[upper];
  }
  const exact = COUNTRIES.find((c) => c.toLowerCase() === raw.toLowerCase());
  return exact || raw;
}

export function normalizeStateName(value, country = 'Brasil') {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (normalizeCountryName(country) === 'Brasil') {
    const byUf = getBrazilianStateNameByUf(raw);
    if (byUf) return byUf;
    const byName = BRAZILIAN_STATES.find(
      (s) => s.name.toLowerCase() === raw.toLowerCase()
    );
    if (byName) return byName.name;
  }
  return raw;
}

export function formatCepMask(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 8);
  if (digits.length > 5) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }
  return digits;
}

export async function fetchAddressByCep(rawCep, signal) {
  const cleanCep = String(rawCep || '').replace(/\D/g, '');
  if (cleanCep.length !== 8) {
    throw new Error('CEP não encontrado. Preencha manualmente.');
  }

  let response;
  try {
    response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`, {
      signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new Error('CEP não encontrado. Preencha manualmente.');
  }

  if (!response.ok) {
    throw new Error('CEP não encontrado. Preencha manualmente.');
  }

  const data = await response.json();
  if (!data || data.erro) {
    throw new Error('CEP não encontrado. Preencha manualmente.');
  }

  return {
    country: 'Brasil',
    state: getBrazilianStateNameByUf(data.uf) || data.uf || '',
    city: data.localidade || '',
    neighborhood: data.bairro || '',
    street: data.logradouro || '',
    cep: formatCepMask(cleanCep),
  };
}
