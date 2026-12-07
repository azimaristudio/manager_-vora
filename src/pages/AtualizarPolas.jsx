import React, { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Ruler,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  BUST_WAIST_HIPS_OPTIONS,
  EYES_OPTIONS,
  HAIR_COLOR_OPTIONS,
  HAIR_LENGTH_OPTIONS,
  HAIR_TYPE_OPTIONS,
  HEIGHT_OPTIONS,
  SHIRT_SIZE_OPTIONS,
  SHOES_OPTIONS,
  WEIGHT_OPTIONS,
} from '../data/talentFormOptions';
import { submitTalentPolasUpdate } from '../services/talentUpdatesService';

const INPUT_CLASS =
  'w-full px-3 py-2.5 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-sm text-[#F4F4F5] placeholder:text-zinc-500 outline-none transition-colors';

const SELECT_CLASS =
  'w-full h-10 px-3 pr-8 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-sm text-[#F4F4F5] appearance-none outline-none cursor-pointer transition-colors';

const MANNEQUIN_LETTER_OPTIONS = ['PP', 'P', 'M', 'G', 'GG', 'XG'];
const MANNEQUIN_NUMBER_OPTIONS = [
  '34',
  '36',
  '38',
  '40',
  '42',
  '44',
  '46',
  '48',
  '50',
  '52',
];

const INITIAL_MEASUREMENTS = {
  height: '',
  weight: '',
  bust: '',
  waist: '',
  hips: '',
  eyes: '',
  hairColor: '',
  hairDye: '',
  hairLength: '',
  hairType: '',
  shirt: '',
  mannequin: '',
  shoes: '',
};

const MAX_POLAS = 6;

export default function AtualizarPolas() {
  const { talentId } = useParams();
  const [searchParams] = useSearchParams();
  const queryName = searchParams.get('nome')?.trim() || '';
  const unit = searchParams.get('unidade')?.trim() || 'ÉVORA MODELS';
  const hasPersonalizedTarget = Boolean(talentId && queryName);

  const fileInputRef = useRef(null);
  const createdObjectUrlsRef = useRef([]);

  // Identificação
  const [talentName, setTalentName] = useState(queryName);
  const [instagram, setInstagram] = useState('');

  // Medidas (todas opcionais individualmente)
  const [measurements, setMeasurements] = useState(INITIAL_MEASUREMENTS);
  const [mannequinMode, setMannequinMode] = useState('letters');

  // Polas da Semana (até 6)
  const [polaFiles, setPolaFiles] = useState([]);
  const [notes, setNotes] = useState('');

  // Estado de envio
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({
    stage: 'idle',
    completed: 0,
    total: 0,
  });
  const [submitError, setSubmitError] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (queryName) {
      setTalentName(queryName);
    }
  }, [queryName]);

  useEffect(() => {
    return () => {
      createdObjectUrlsRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      });
    };
  }, []);

  const updateMeasurement = (field, value) => {
    setMeasurements((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleChangeMannequinMode = (nextMode) => {
    if (nextMode === mannequinMode) return;
    setMannequinMode(nextMode);
    updateMeasurement('mannequin', '');
  };

  const handleAddPolas = (e) => {
    const incoming = Array.from(e.target.files || []);
    e.target.value = '';
    if (incoming.length === 0) return;

    const remainingSlots = Math.max(0, MAX_POLAS - polaFiles.length);
    if (remainingSlots === 0) return;

    const selected = incoming.slice(0, remainingSlots).map((file, idx) => {
      const previewUrl = URL.createObjectURL(file);
      createdObjectUrlsRef.current.push(previewUrl);
      return {
        id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        previewUrl,
        file,
      };
    });

    setPolaFiles((prev) => [...prev, ...selected]);
  };

  const handleRemovePola = (id) => {
    setPolaFiles((prev) => prev.filter((item) => item.id !== id));
  };

  const handleReset = () => {
    setTalentName(queryName || '');
    setInstagram('');
    setMeasurements(INITIAL_MEASUREMENTS);
    setMannequinMode('letters');
    setPolaFiles([]);
    setNotes('');
    setSubmitError('');
    setUploadProgress({ stage: 'idle', completed: 0, total: 0 });
    setIsSubmitted(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');

    if (!hasPersonalizedTarget) {
      if (!talentName.trim() || !instagram.trim()) {
        setSubmitError(
          'Preencha seu Nome Artístico / Completo e seu Instagram para identificarmos seu perfil.'
        );
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
    }

    const hasAnyMeasurement = Object.values(measurements).some(
      (v) => String(v || '').trim() !== ''
    );
    if (!hasAnyMeasurement && polaFiles.length === 0 && !notes.trim()) {
      setSubmitError(
        'Preencha pelo menos uma medida atualizada, envie uma foto pola ou escreva uma observação antes de enviar.'
      );
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    setIsSubmitting(true);
    try {
      await submitTalentPolasUpdate({
        talentId: talentId || null,
        talentName: talentName.trim() || queryName,
        instagram: instagram.trim(),
        unit,
        measurements,
        polaFiles,
        notes,
        onProgress: setUploadProgress,
      });

      setIsSubmitted(true);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      console.error('Erro ao enviar atualização de polas/medidas:', err);
      setSubmitError(
        err?.message ||
          'Não foi possível enviar sua atualização no momento. Tente novamente.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full bg-[#141417] border border-[#27272A] ring-1 ring-inset ring-white/[0.06] rounded-2xl p-8 sm:p-10 text-center space-y-5 shadow-2xl animate-content-fade">
          <img
            src="/Management.svg"
            alt="Pose Manager"
            className="w-[150px] h-auto mx-auto select-none"
          />

          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mx-auto text-emerald-400">
            <CheckCircle2 className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#F4F4F5] tracking-tight">
              Atualização enviada com sucesso!
            </h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed">
              Recebemos suas medidas e polas recentes. A equipe de{' '}
              <span className="text-[#F4F4F5] font-medium">{unit}</span> irá
              revisar e atualizar o seu perfil em seguida.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-transparent border border-[#27272A] hover:bg-[#27272A]/60 text-xs font-medium text-[#F4F4F5] transition-colors cursor-pointer"
            >
              Enviar nova atualização
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent =
    uploadProgress.total > 0
      ? Math.round((uploadProgress.completed / uploadProgress.total) * 100)
      : uploadProgress.stage === 'saving'
      ? 100
      : 0;

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] px-4 py-8 sm:py-12">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Cabeçalho Editorial */}
        <header className="text-center space-y-2 pb-2">
          <img
            src="/Management.svg"
            alt="Pose Manager"
            className="w-[160px] h-auto mx-auto mb-3 select-none"
          />
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141417] border border-[#27272A] text-[11px] font-medium uppercase tracking-widest text-[#A1A1AA]">
              <Sparkles className="w-3 h-3 text-[#F4F4F5]" />
              <span>{unit}</span>
            </span>

            {hasPersonalizedTarget && (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/[0.06] border border-[#27272A] text-[11px] font-medium text-[#F4F4F5]">
                Atualização semanal — {queryName}
              </span>
            )}
          </div>

          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#F4F4F5] tracking-tight pt-1">
            Atualização de Medidas &amp; Polas
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
            Envie suas medidas atualizadas e fotos polas recentes para
            acompanhamento da agência.
          </p>
        </header>

        {submitError && (
          <div className="bg-[#141417] border border-red-500/30 rounded-2xl p-4 flex items-start gap-3 text-xs text-red-400 animate-content-fade">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Identificação (obrigatória quando aberto pelo link genérico /atualizar-polas) */}
          {!hasPersonalizedTarget && (
            <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="pb-3 border-b border-[#27272A]">
                <h2 className="font-serif text-lg font-medium text-[#F4F4F5]">
                  Identificação do Talento
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  Informe seu nome e Instagram para vincularmos ao seu perfil
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Nome Artístico / Completo{' '}
                    <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={talentName}
                    onChange={(e) => setTalentName(e.target.value)}
                    placeholder="Seu nome artístico ou completo"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Instagram <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    placeholder="@usuario"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </section>
          )}

          {/* Card 1: Medidas Atualizadas */}
          <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#27272A] flex items-start gap-2.5">
              <Ruler className="w-4 h-4 text-[#F4F4F5] shrink-0 mt-1" />
              <div>
                <h2 className="font-serif text-lg font-medium text-[#F4F4F5]">
                  Medidas Atualizadas
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  Preencha os campos que deseja atualizar.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {[
                { field: 'height', label: 'Altura', options: HEIGHT_OPTIONS },
                { field: 'weight', label: 'Peso', options: WEIGHT_OPTIONS },
                {
                  field: 'bust',
                  label: 'Busto / Tórax',
                  options: BUST_WAIST_HIPS_OPTIONS,
                },
                {
                  field: 'waist',
                  label: 'Cintura',
                  options: BUST_WAIST_HIPS_OPTIONS,
                },
                {
                  field: 'hips',
                  label: 'Quadril',
                  options: BUST_WAIST_HIPS_OPTIONS,
                },
                { field: 'eyes', label: 'Olhos', options: EYES_OPTIONS },
                {
                  field: 'hairColor',
                  label: 'Cabelo',
                  options: HAIR_COLOR_OPTIONS,
                },
                {
                  field: 'hairLength',
                  label: 'Tamanho do Cabelo',
                  options: HAIR_LENGTH_OPTIONS,
                },
                {
                  field: 'hairType',
                  label: 'Tipo de Cabelo',
                  options: HAIR_TYPE_OPTIONS,
                },
                { field: 'shirt', label: 'Camisa', options: SHIRT_SIZE_OPTIONS },
                { field: 'shoes', label: 'Sapato', options: SHOES_OPTIONS },
              ].map(({ field, label, options }) => (
                <div key={field}>
                  <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                    {label}
                  </label>
                  <div className="relative">
                    <select
                      value={measurements[field]}
                      onChange={(e) => updateMeasurement(field, e.target.value)}
                      className={SELECT_CLASS}
                    >
                      <option value="">Sem alteração</option>
                      {options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              ))}

              {/* Manequim com Letras / Números */}
              <div className="col-span-2 sm:col-span-1">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-medium text-zinc-400">
                    Manequim
                  </label>
                  <div className="inline-flex rounded-md bg-[#09090B] border border-[#27272A] p-0.5">
                    {[
                      { value: 'letters', label: 'Letras' },
                      { value: 'numbers', label: 'Números' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleChangeMannequinMode(opt.value)}
                        className={`px-2 py-0.5 rounded-[5px] text-[10px] font-medium transition-colors cursor-pointer ${
                          mannequinMode === opt.value
                            ? 'bg-[#27272A] text-white'
                            : 'text-zinc-400 hover:text-[#F4F4F5]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative">
                  <select
                    value={measurements.mannequin}
                    onChange={(e) =>
                      updateMeasurement('mannequin', e.target.value)
                    }
                    className={SELECT_CLASS}
                  >
                    <option value="">Sem alteração</option>
                    {(mannequinMode === 'letters'
                      ? MANNEQUIN_LETTER_OPTIONS
                      : MANNEQUIN_NUMBER_OPTIONS
                    ).map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Cor de Cabelo (natural | colorido) */}
            <div className="pt-2 border-t border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-400">
                  Cor de Cabelo
                </label>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Opcional — selecione apenas se houve alteração
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:w-56">
                {[
                  { value: 'natural', label: 'Natural' },
                  { value: 'colorido', label: 'Colorido' },
                ].map((opt) => {
                  const active = measurements.hairDye === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        updateMeasurement(
                          'hairDye',
                          active ? '' : opt.value
                        )
                      }
                      className={`h-9 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#27272A] text-white border-zinc-500'
                          : 'bg-[#09090B] text-zinc-400 border-[#27272A] hover:text-[#F4F4F5]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Card 2: Polas da Semana */}
          <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="pb-3 border-b border-[#27272A] flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Camera className="w-4 h-4 text-[#F4F4F5] shrink-0 mt-1" />
                <div>
                  <h2 className="font-serif text-lg font-medium text-[#F4F4F5]">
                    Polas da Semana (Fotos de Acompanhamento)
                  </h2>
                  <p className="text-xs text-[#A1A1AA] mt-0.5 leading-relaxed">
                    Dica: luz natural, fundo neutro, sem maquiagem pesada —
                    rosto, perfil, corpo inteiro frente e costas.
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-medium text-[#A1A1AA] tabular-nums shrink-0 pt-1">
                {polaFiles.length}/{MAX_POLAS} fotos
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleAddPolas}
              className="hidden"
            />

            {polaFiles.length < MAX_POLAS && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-[#09090B] border border-dashed border-[#27272A] hover:border-zinc-500 rounded-xl p-6 flex flex-col items-center justify-center text-center gap-2 transition-colors cursor-pointer"
              >
                <Upload className="w-6 h-6 text-[#A1A1AA]" />
                <span className="text-xs font-medium text-[#F4F4F5]">
                  Toque para enviar suas polas recentes (até {MAX_POLAS} fotos)
                </span>
                <span className="text-[11px] text-zinc-500">
                  JPG, PNG ou WEBP • Câmera traseira ou janela com boa luz
                </span>
              </button>
            )}

            {polaFiles.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {polaFiles.map((item, idx) => (
                  <div
                    key={item.id}
                    className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#09090B] border border-[#27272A]"
                  >
                    <img
                      src={item.previewUrl}
                      alt={item.name || `Pola ${idx + 1}`}
                      className="w-full h-full object-cover object-top"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePola(item.id)}
                      aria-label="Remover foto"
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 hover:bg-red-500 text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-medium text-white">
                      Pola #{idx + 1}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Observações (opcional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder='Ex: "Cortei o cabelo esta semana"'
                className={INPUT_CLASS}
              />
            </div>
          </section>

          {/* Barra de Progresso + CTA Único Branco */}
          <div className="space-y-3 pt-1">
            {isSubmitting && (
              <div className="bg-[#141417] border border-[#27272A] rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#F4F4F5] font-medium">
                    {uploadProgress.stage === 'uploading' &&
                    uploadProgress.total > 0
                      ? `Enviando polas (${uploadProgress.completed} de ${uploadProgress.total})...`
                      : 'Registrando atualização na agência...'}
                  </span>
                  <span className="text-[#A1A1AA] tabular-nums">
                    {progressPercent}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#09090B] overflow-hidden">
                  <div
                    className="h-full bg-[#FAFAFA] transition-all duration-300"
                    style={{ width: `${Math.max(8, progressPercent)}%` }}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-6 rounded-xl bg-[#FAFAFA] hover:bg-zinc-200 disabled:opacity-60 text-[#09090B] text-xs sm:text-sm font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>ENVIANDO ATUALIZAÇÃO...</span>
                </>
              ) : (
                <span>ENVIAR ATUALIZAÇÃO</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
