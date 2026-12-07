import React, { useMemo, useRef, useState } from 'react';
import Papa from 'papaparse';
import {
  X,
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Check,
} from 'lucide-react';
import { importTalentsBatch } from '../services/talentsService';

const TARGET_FIELDS = [
  { value: 'ignore', label: 'Ignorar coluna' },
  { value: 'artisticName', label: 'Nome Artístico *' },
  { value: 'fullName', label: 'Nome Completo *' },
  { value: 'email', label: 'E-mail' },
  { value: 'phone', label: 'Telefone / WhatsApp' },
  { value: 'height', label: 'Altura (cm)' },
  { value: 'weight', label: 'Peso (kg)' },
  { value: 'bust', label: 'Busto / Tórax (cm)' },
  { value: 'waist', label: 'Cintura (cm)' },
  { value: 'hips', label: 'Quadril (cm)' },
  { value: 'clothingSize', label: 'Manequim' },
  { value: 'shoeSize', label: 'Sapato' },
  { value: 'eyes', label: 'Olhos' },
  { value: 'hair', label: 'Cabelo' },
  { value: 'city', label: 'Cidade' },
  { value: 'state', label: 'Estado (UF)' },
  { value: 'gender', label: 'Gênero' },
  { value: 'birthDate', label: 'Data de Nascimento' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'categories', label: 'Categoria(s)' },
  { value: 'unit', label: 'Unidade / Agência' },
  { value: 'code', label: 'Código' },
];

const AUTO_MATCH_RULES = [
  {
    target: 'artisticName',
    keywords: ['nome artistico', 'artistico', 'apelido', 'stage name', 'nome de trabalho'],
  },
  {
    target: 'fullName',
    keywords: ['nome completo', 'full name', 'nome civil', 'nome'],
  },
  {
    target: 'email',
    keywords: ['e-mail', 'email', 'correo'],
  },
  {
    target: 'phone',
    keywords: ['telefone', 'whatsapp', 'celular', 'fone', 'phone', 'mobile'],
  },
  {
    target: 'height',
    keywords: ['altura', 'height', 'estatura'],
  },
  {
    target: 'weight',
    keywords: ['peso', 'weight'],
  },
  {
    target: 'clothingSize',
    keywords: ['manequim', 'clothing', 'tamanho roupa', 'vestuario', 'dress'],
  },
  {
    target: 'shoeSize',
    keywords: ['sapato', 'calcado', 'shoe', 'pe'],
  },
  {
    target: 'bust',
    keywords: ['busto', 'torax', 'bust', 'chest'],
  },
  {
    target: 'waist',
    keywords: ['cintura', 'waist'],
  },
  {
    target: 'hips',
    keywords: ['quadril', 'hips'],
  },
  {
    target: 'eyes',
    keywords: ['olhos', 'cor dos olhos', 'eyes', 'eye'],
  },
  {
    target: 'hair',
    keywords: ['cabelo', 'cor do cabelo', 'hair'],
  },
  {
    target: 'city',
    keywords: ['cidade', 'city', 'municipio'],
  },
  {
    target: 'state',
    keywords: ['estado', 'uf', 'state'],
  },
  {
    target: 'gender',
    keywords: ['genero', 'sexo', 'gender'],
  },
  {
    target: 'birthDate',
    keywords: ['data de nascimento', 'nascimento', 'aniversario', 'birth'],
  },
  {
    target: 'instagram',
    keywords: ['instagram', 'insta'],
  },
  {
    target: 'tiktok',
    keywords: ['tiktok'],
  },
  {
    target: 'categories',
    keywords: ['categoria', 'categorias', 'category', 'perfil'],
  },
  {
    target: 'unit',
    keywords: ['unidade', 'agencia', 'unit', 'office'],
  },
  {
    target: 'code',
    keywords: ['codigo', 'code', 'id'],
  },
];

function normalizeKey(value) {
  return String(value || '')
    .replace(/^\uFEFF/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function autoMapHeaders(headers) {
  const claimedTargets = new Set();
  const mapping = {};

  headers.forEach((rawHeader) => {
    const clean = normalizeKey(rawHeader);
    let matchedTarget = 'ignore';

    // 1. Exact keyword match first
    for (const rule of AUTO_MATCH_RULES) {
      if (claimedTargets.has(rule.target)) continue;
      if (rule.keywords.some((kw) => clean === kw)) {
        matchedTarget = rule.target;
        break;
      }
    }

    // 2. Partial substring keyword match if exact didn't hit
    if (matchedTarget === 'ignore') {
      for (const rule of AUTO_MATCH_RULES) {
        if (claimedTargets.has(rule.target)) continue;
        if (rule.keywords.some((kw) => clean.includes(kw))) {
          matchedTarget = rule.target;
          break;
        }
      }
    }

    if (matchedTarget !== 'ignore') {
      claimedTargets.add(matchedTarget);
    }
    mapping[rawHeader] = matchedTarget;
  });

  return mapping;
}

function downloadCsvTemplate() {
  const headers = [
    'Nome Artístico',
    'Nome Completo',
    'E-mail',
    'Telefone',
    'Data de Nascimento',
    'Gênero',
    'Cidade',
    'Estado',
    'Altura',
    'Peso',
    'Busto',
    'Cintura',
    'Quadril',
    'Manequim',
    'Sapato',
    'Olhos',
    'Cabelo',
    'Instagram',
    'Categoria',
  ];
  const sampleRows = [
    [
      'Helena Valente',
      'Helena Valente Albuquerque',
      'helena.valente@exemplo.com',
      '(11) 99812-4450',
      '14/05/2001',
      'Feminino',
      'São Paulo',
      'SP',
      '177',
      '56',
      '84',
      '61',
      '89',
      '36',
      '38',
      'Verdes',
      'Castanho Médio',
      '@helenavalente',
      'Modelo',
    ],
    [
      'Lucas Montenegro',
      'Lucas Montenegro Silva',
      'lucas.montenegro@exemplo.com',
      '(21) 99744-1120',
      '22/08/1998',
      'Masculino',
      'Rio de Janeiro',
      'RJ',
      '186',
      '78',
      '98',
      '78',
      '96',
      '40',
      '42',
      'Castanhos',
      'Preto',
      '@lucasmontenegro',
      'Modelo, Ator',
    ],
  ];

  const escapeCell = (val) => `"${String(val).replace(/"/g, '""')}"`;
  const csvContent =
    '\uFEFF' +
    [headers, ...sampleRows]
      .map((row) => row.map(escapeCell).join(','))
      .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'modelo_talentos_pose_manager.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ImportTalentsModal({
  isOpen,
  onClose,
  existingTalents = [],
  onImportComplete,
}) {
  const fileInputRef = useRef(null);

  const [step, setStep] = useState(1); // 1 | 2 | 3
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [csvHeaders, setCsvHeaders] = useState([]);
  const [csvRows, setCsvRows] = useState([]);
  const [columnMapping, setColumnMapping] = useState({});
  const [parseError, setParseError] = useState('');

  // Step 2 import options
  const [initialStatus, setInitialStatus] = useState('Ativo');
  const [ignoreDuplicates, setIgnoreDuplicates] = useState(true);

  // Step 3 progress & summary
  const [isImporting, setIsImporting] = useState(false);
  const [progress, setProgress] = useState({ imported: 0, total: 0 });
  const [importError, setImportError] = useState('');
  const [importResult, setImportResult] = useState(null);

  const resetAllState = () => {
    setStep(1);
    setIsDragging(false);
    setFileName('');
    setCsvHeaders([]);
    setCsvRows([]);
    setColumnMapping({});
    setParseError('');
    setInitialStatus('Ativo');
    setIgnoreDuplicates(true);
    setIsImporting(false);
    setProgress({ imported: 0, total: 0 });
    setImportError('');
    setImportResult(null);
  };

  const handleRequestClose = () => {
    if (isImporting) return;
    resetAllState();
    onClose?.();
  };

  const processCsvFile = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
      setParseError('Selecione um arquivo válido com extensão .csv.');
      return;
    }

    setParseError('');
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const headers = (results.meta?.fields || []).filter((h) =>
          String(h || '').trim()
        );
        const rows = Array.isArray(results.data) ? results.data : [];

        if (headers.length === 0 || rows.length === 0) {
          setParseError(
            'O arquivo CSV está vazio ou não possui cabeçalhos identificáveis.'
          );
          return;
        }

        setFileName(file.name);
        setCsvHeaders(headers);
        setCsvRows(rows);
        setColumnMapping(autoMapHeaders(headers));
        setStep(2);
      },
      error: (err) => {
        setParseError(
          err?.message || 'Não foi possível ler o arquivo CSV selecionado.'
        );
      },
    });
  };

  // Existing lookup sets for deduplication
  const existingKeys = useMemo(() => {
    const emails = new Set();
    const names = new Set();
    existingTalents.forEach((t) => {
      const email = normalizeKey(t.attributes?.email || t.personal?.email);
      if (email && email !== '—') emails.add(email);
      const fullName = normalizeKey(t.fullName || t.personal?.fullName);
      if (fullName) names.add(fullName);
    });
    return { emails, names };
  }, [existingTalents]);

  // Normalized importable records + skipped counters
  const preparedImport = useMemo(() => {
    const ready = [];
    let duplicateCount = 0;
    let invalidCount = 0;

    const seenEmails = new Set(existingKeys.emails);
    const seenNames = new Set(existingKeys.names);

    csvRows.forEach((rawRow) => {
      const mapped = {};
      csvHeaders.forEach((header) => {
        const target = columnMapping[header];
        if (!target || target === 'ignore') return;
        const val = rawRow[header];
        if (val !== undefined && val !== null && String(val).trim() !== '') {
          mapped[target] = String(val).trim();
        }
      });

      const rawArtistic = mapped.artisticName?.trim() || '';
      const rawFull = mapped.fullName?.trim() || '';
      const artisticName = rawArtistic || rawFull;
      const fullName = rawFull || rawArtistic;

      if (!artisticName && !fullName) {
        invalidCount += 1;
        return;
      }

      const normEmail = normalizeKey(mapped.email);
      const normFullName = normalizeKey(fullName);

      if (ignoreDuplicates) {
        const isEmailDup = normEmail && seenEmails.has(normEmail);
        const isNameDup = normFullName && seenNames.has(normFullName);
        if (isEmailDup || isNameDup) {
          duplicateCount += 1;
          return;
        }
      }

      if (normEmail) seenEmails.add(normEmail);
      if (normFullName) seenNames.add(normFullName);

      ready.push({
        ...mapped,
        artisticName,
        fullName,
        unit: mapped.unit || 'ÉVORA MODELS',
        categories: mapped.categories || 'Modelo',
        status: initialStatus,
      });
    });

    return {
      ready,
      duplicateCount,
      invalidCount,
      skippedTotal: duplicateCount + invalidCount,
    };
  }, [
    csvRows,
    csvHeaders,
    columnMapping,
    existingKeys,
    ignoreDuplicates,
    initialStatus,
  ]);

  const sampleValueByHeader = useMemo(() => {
    const samples = {};
    csvHeaders.forEach((header) => {
      const rowWithVal = csvRows.find(
        (r) => r[header] !== undefined && String(r[header]).trim() !== ''
      );
      samples[header] = rowWithVal ? String(rowWithVal[header]).trim() : '—';
    });
    return samples;
  }, [csvHeaders, csvRows]);

  const handleStartImport = async () => {
    if (preparedImport.ready.length === 0 || isImporting) return;

    const totalToImport = preparedImport.ready.length;
    setStep(3);
    setIsImporting(true);
    setImportError('');
    setImportResult(null);
    setProgress({ imported: 0, total: totalToImport });

    try {
      const res = await importTalentsBatch(
        preparedImport.ready,
        (importedCount, totalCount) => {
          setProgress({ imported: importedCount, total: totalCount });
        }
      );

      setImportResult({
        importedCount: res.importedCount,
        skippedCount: preparedImport.skippedTotal,
        duplicateCount: preparedImport.duplicateCount,
        invalidCount: preparedImport.invalidCount,
      });
    } catch (err) {
      console.error('Erro ao importar talentos via CSV:', err);
      setImportError(
        err?.message ||
          'Falha ao gravar lote de talentos no Firestore. Verifique suas permissões.'
      );
    } finally {
      setIsImporting(false);
    }
  };

  if (!isOpen) return null;

  const progressPercent =
    progress.total > 0
      ? Math.round((progress.imported / progress.total) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-content-fade select-none"
      onClick={handleRequestClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-talents-title"
    >
      <div
        className="max-w-3xl w-full max-h-[90vh] flex flex-col bg-[#141417] border border-[#27272A] ring-1 ring-inset ring-white/[0.06] rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header + 3-Step Indicator */}
        <div className="px-6 py-4 border-b border-[#27272A] space-y-3 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id="import-talents-title"
                className="font-serif text-xl font-medium text-[#F4F4F5] tracking-tight"
              >
                Importar Talentos via CSV
              </h2>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                Migre sua base exportada do Notion, Google Forms ou Google
                Sheets
              </p>
            </div>
            <button
              type="button"
              disabled={isImporting}
              onClick={handleRequestClose}
              aria-label="Fechar modal"
              className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors disabled:opacity-40 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {[
              { id: 1, label: '1. Arquivo' },
              { id: 2, label: '2. Mapeamento' },
              { id: 3, label: '3. Importação' },
            ].map((item, index) => {
              const isActive = step === item.id;
              const isDone = step > item.id || (item.id === 3 && importResult);
              return (
                <React.Fragment key={item.id}>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium transition-colors ${
                      isDone
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'
                        : isActive
                        ? 'bg-[#27272A] text-white border-zinc-600/60'
                        : 'bg-[#09090B] text-[#A1A1AA] border-[#27272A]'
                    }`}
                  >
                    {isDone && <Check className="w-3 h-3" />}
                    <span>{item.label}</span>
                  </span>
                  {index < 2 && <span className="text-zinc-600">→</span>}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* STEP 1: UPLOAD CSV */}
          {step === 1 && (
            <div className="space-y-5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={(e) => {
                  processCsvFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  processCsvFile(e.dataTransfer.files?.[0]);
                }}
                className={`border border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? 'border-[#FAFAFA] bg-[#27272A]/40'
                    : 'border-[#27272A] hover:border-zinc-500 bg-[#09090B]'
                }`}
              >
                <div className="w-12 h-12 rounded-xl bg-[#141417] border border-[#27272A] flex items-center justify-center text-[#F4F4F5] mx-auto mb-4">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-sm font-medium text-[#F4F4F5]">
                  Arraste seu arquivo CSV aqui ou clique para selecionar
                </p>
                <p className="text-xs text-[#A1A1AA] mt-1.5 max-w-md mx-auto leading-relaxed">
                  Suporte direto a exportações do{' '}
                  <strong className="text-[#F4F4F5]">Notion</strong>,{' '}
                  <strong className="text-[#F4F4F5]">Google Forms</strong> e{' '}
                  <strong className="text-[#F4F4F5]">Google Sheets</strong>{' '}
                  (delimitadores vírgula ou ponto-e-vírgula, UTF-8).
                </p>
              </div>

              {parseError && (
                <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/25 flex items-center gap-2.5 text-xs text-red-400">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{parseError}</span>
                </div>
              )}

              <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <FileSpreadsheet className="w-4 h-4 text-[#A1A1AA] shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-medium text-[#F4F4F5]">
                      Precisa de uma planilha padrão?
                    </p>
                    <p className="text-[#A1A1AA] mt-0.5">
                      Baixe o modelo pronto com todas as colunas compatíveis.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={downloadCsvTemplate}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-transparent border border-[#27272A] hover:bg-[#27272A]/60 text-xs font-medium text-[#F4F4F5] transition-colors cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5 text-[#A1A1AA]" />
                  <span>Baixar modelo CSV</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: MAPPING & PREVIEW */}
          {step === 2 && (
            <div className="space-y-5">
              {/* File info & options */}
              <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-medium text-[#A1A1AA]">
                    Status inicial:
                  </span>
                  <div className="bg-[#141417] border border-[#27272A] p-0.5 rounded-lg inline-flex items-center gap-0.5">
                    {['Ativo', 'Stand by'].map((st) => {
                      const active = initialStatus === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setInitialStatus(st)}
                          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#27272A] text-white'
                              : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-[#F4F4F5] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ignoreDuplicates}
                    onChange={(e) => setIgnoreDuplicates(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#FAFAFA] cursor-pointer"
                  />
                  <span>Ignorar duplicatas (e-mail ou nome completo)</span>
                </label>
              </div>

              {/* Column Mapping Table */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#F4F4F5]">
                    Mapeamento de colunas ({fileName})
                  </span>
                  <span className="text-[#A1A1AA] tabular-nums">
                    {csvHeaders.length} colunas detectadas
                  </span>
                </div>

                <div className="border border-[#27272A] rounded-xl overflow-hidden bg-[#09090B]">
                  <div className="max-h-52 overflow-y-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead className="sticky top-0 bg-[#141417] border-b border-[#27272A] text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                        <tr>
                          <th className="py-2.5 px-3.5">Coluna no CSV</th>
                          <th className="py-2.5 px-3.5">Exemplo</th>
                          <th className="py-2.5 px-3.5">Campo no Pose Manager</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#27272A]/80">
                        {csvHeaders.map((header) => (
                          <tr key={header} className="hover:bg-white/[0.02]">
                            <td className="py-2.5 px-3.5 font-medium text-[#F4F4F5] whitespace-nowrap">
                              {header}
                            </td>
                            <td className="py-2.5 px-3.5 text-[#A1A1AA] max-w-[180px] truncate">
                              {sampleValueByHeader[header]}
                            </td>
                            <td className="py-2 px-3.5">
                              <select
                                value={columnMapping[header] || 'ignore'}
                                onChange={(e) =>
                                  setColumnMapping((prev) => ({
                                    ...prev,
                                    [header]: e.target.value,
                                  }))
                                }
                                className="w-full h-8 px-2.5 bg-[#141417] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] outline-none cursor-pointer"
                              >
                                {TARGET_FIELDS.map((field) => (
                                  <option key={field.value} value={field.value}>
                                    {field.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Summary + First 3 Rows Preview */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#F4F4F5]">
                    Prévia (primeiros 3 registros)
                  </span>

                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-medium tabular-nums">
                    <span>
                      {preparedImport.ready.length} talentos prontos para
                      importar
                    </span>
                    {preparedImport.skippedTotal > 0 && (
                      <span className="text-[#A1A1AA]">
                        • {preparedImport.skippedTotal} ignorados
                      </span>
                    )}
                  </div>
                </div>

                {preparedImport.ready.length === 0 ? (
                  <div className="border border-[#27272A] rounded-xl p-6 text-center text-xs text-[#A1A1AA] bg-[#09090B]">
                    Nenhum registro válido para importar com o mapeamento atual.
                    Certifique-se de mapear ao menos Nome Artístico ou Nome
                    Completo.
                  </div>
                ) : (
                  <div className="border border-[#27272A] rounded-xl overflow-x-auto bg-[#09090B]">
                    <table className="w-full border-collapse text-left text-xs whitespace-nowrap">
                      <thead className="bg-[#141417] border-b border-[#27272A] text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                        <tr>
                          <th className="py-2 px-3">Nome Artístico</th>
                          <th className="py-2 px-3">Nome Completo</th>
                          <th className="py-2 px-3">E-mail</th>
                          <th className="py-2 px-3">Altura</th>
                          <th className="py-2 px-3">Status</th>
                          <th className="py-2 px-3">Categoria</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#27272A]/80">
                        {preparedImport.ready.slice(0, 3).map((item, idx) => (
                          <tr key={idx}>
                            <td className="py-2 px-3 font-medium text-[#F4F4F5]">
                              {item.artisticName}
                            </td>
                            <td className="py-2 px-3 text-[#A1A1AA]">
                              {item.fullName}
                            </td>
                            <td className="py-2 px-3 text-[#A1A1AA]">
                              {item.email || '—'}
                            </td>
                            <td className="py-2 px-3 text-[#A1A1AA] tabular-nums">
                              {item.height || '—'}
                            </td>
                            <td className="py-2 px-3">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                                  item.status === 'Ativo'
                                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'
                                    : 'bg-amber-500/15 text-amber-400 border-amber-500/20'
                                }`}
                              >
                                {item.status}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-[#A1A1AA]">
                              {item.categories}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: PROGRESS & RESULT SUMMARY */}
          {step === 3 && (
            <div className="py-8 space-y-6">
              {isImporting ? (
                <div className="max-w-md mx-auto space-y-4 text-center">
                  <Loader2 className="w-8 h-8 text-[#F4F4F5] animate-spin mx-auto" />
                  <div>
                    <h3 className="font-serif text-lg font-medium text-[#F4F4F5]">
                      Importando talentos para o Firestore...
                    </h3>
                    <p className="text-xs text-[#A1A1AA] mt-1 tabular-nums">
                      {progress.imported} de {progress.total} registros gravados
                      ({progressPercent}%)
                    </p>
                  </div>

                  <div className="h-2 w-full rounded-full bg-[#27272A] overflow-hidden">
                    <div
                      className="h-full bg-[#FAFAFA] transition-all duration-300"
                      style={{ width: `${Math.max(6, progressPercent)}%` }}
                    />
                  </div>
                </div>
              ) : importError ? (
                <div className="max-w-md mx-auto text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-red-500/15 border border-red-500/25 flex items-center justify-center text-red-400 mx-auto">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-medium text-[#F4F4F5]">
                      Erro durante a importação
                    </h3>
                    <p className="text-xs text-red-400 mt-1 leading-relaxed">
                      {importError}
                    </p>
                  </div>
                </div>
              ) : importResult ? (
                <div className="max-w-md mx-auto text-center space-y-5">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400 mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-serif text-2xl font-medium text-[#F4F4F5]">
                      Importação concluída!
                    </h3>
                    <p className="text-xs text-[#A1A1AA]">
                      Sua base de talentos já está disponível no sistema.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-left">
                    <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-4">
                      <p className="text-[11px] text-[#A1A1AA]">
                        Importados com sucesso
                      </p>
                      <p className="text-2xl font-bold text-emerald-400 tabular-nums mt-1">
                        {importResult.importedCount}
                      </p>
                    </div>
                    <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-4">
                      <p className="text-[11px] text-[#A1A1AA]">
                        Ignorados (duplicatas/inválidos)
                      </p>
                      <p className="text-2xl font-bold text-[#F4F4F5] tabular-nums mt-1">
                        {importResult.skippedCount}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#09090B]/60 border-t border-[#27272A] flex items-center justify-between gap-3 shrink-0">
          {step === 1 && (
            <>
              <span className="text-[11px] text-[#A1A1AA]">
                Formato suportado: .csv (máx. recomendado 2.000 linhas por vez)
              </span>
              <button
                type="button"
                onClick={handleRequestClose}
                className="px-4 py-2 rounded-lg bg-transparent border border-[#27272A] hover:bg-[#27272A]/60 text-xs font-medium text-[#F4F4F5] transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-transparent border border-[#27272A] hover:bg-[#27272A]/60 text-xs font-medium text-[#F4F4F5] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar</span>
              </button>

              <button
                type="button"
                disabled={preparedImport.ready.length === 0}
                onClick={handleStartImport}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 disabled:opacity-50 text-[#09090B] text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <span>
                  Importar {preparedImport.ready.length}{' '}
                  {preparedImport.ready.length === 1 ? 'talento' : 'talentos'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {step === 3 && (
            <>
              {importError ? (
                <>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-transparent border border-[#27272A] hover:bg-[#27272A]/60 text-xs font-medium text-[#F4F4F5] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Voltar ao mapeamento</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRequestClose}
                    className="px-4 py-2 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Fechar
                  </button>
                </>
              ) : (
                <div className="w-full flex justify-end">
                  <button
                    type="button"
                    disabled={isImporting}
                    onClick={() => {
                      const summary = importResult;
                      resetAllState();
                      onImportComplete?.(summary);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 disabled:opacity-50 text-[#09090B] text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Concluir e ver talentos</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
