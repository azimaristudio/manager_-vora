import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Check, Search, Layers, Sparkles } from 'lucide-react';

export const COMPOMAKE_DESIGNS = [
  'Editorial Clássico (1 Capa + 4 Verso)',
  'High Fashion Minimal (1 Capa + 4 Verso)',
  'Polaroid / Snap Card (1 Capa + 4 Verso)',
  'Comercial Clean (1 Capa + 4 Verso)',
];

function getTalentDisplayName(talent) {
  return talent?.stageName || talent?.fullName || talent?.name || 'Sem nome';
}

function getTalentInitials(name) {
  const parts = String(name || 'T')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'T';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getStatusDotClass(status) {
  if (status === 'Stand by') return 'bg-amber-400';
  if (status === 'Inativo') return 'bg-zinc-500';
  return 'bg-emerald-400';
}

function getTalentPhotoCount(talent) {
  if (!talent) return 0;
  const pool = new Set();
  if (talent.photoUrl) pool.add(talent.photoUrl);
  if (talent.coverUrl) pool.add(talent.coverUrl);
  if (Array.isArray(talent.galleryUrls)) {
    talent.galleryUrls.filter(Boolean).forEach((u) => pool.add(u));
  }
  if (Array.isArray(talent.galleryMedia)) {
    talent.galleryMedia.map((m) => m?.url).filter(Boolean).forEach((u) => pool.add(u));
  }
  return pool.size;
}

export default function CompoMakeModal({
  isOpen,
  onClose,
  onCreateSuccess,
  onSelectTalent,
  initialTalentName = '',
  initialDesign = COMPOMAKE_DESIGNS[0],
  customTalents = [],
  mode = 'create',
}) {
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const normalizedTalents = useMemo(() => {
    if (!Array.isArray(customTalents)) return [];
    return customTalents.filter((t) => t && (t.stageName || t.fullName || t.name));
  }, [customTalents]);

  const [searchQuery, setSearchQuery] = useState(initialTalentName);
  const [selectedTalent, setSelectedTalent] = useState(null);
  const [selectedDesign, setSelectedDesign] = useState(
    initialDesign || COMPOMAKE_DESIGNS[0]
  );
  const [showEmailInCard, setShowEmailInCard] = useState(true);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = String(initialTalentName || '').trim();
    const matched = trimmed
      ? normalizedTalents.find(
          (t) =>
            getTalentDisplayName(t).toLowerCase() === trimmed.toLowerCase()
        )
      : null;

    setSelectedTalent(
      matched || (trimmed ? { id: null, stageName: trimmed, name: trimmed } : null)
    );
    setSearchQuery(matched ? getTalentDisplayName(matched) : trimmed);
    setSelectedDesign(initialDesign || COMPOMAKE_DESIGNS[0]);
    setShowEmailInCard(true);
    setShowSuggestions(false);
  }, [isOpen, initialTalentName, initialDesign, normalizedTalents]);

  useEffect(() => {
    if (!showSuggestions) return;
    const handleOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showSuggestions]);

  if (!isOpen) return null;

  const filteredTalents = normalizedTalents.filter((talent) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const displayName = getTalentDisplayName(talent).toLowerCase();
    const fullName = String(talent.fullName || '').toLowerCase();
    const category = String(talent.category || '').toLowerCase();
    return (
      displayName.includes(q) ||
      fullName.includes(q) ||
      category.includes(q)
    );
  });

  const handleSelectItem = (talent) => {
    setSelectedTalent(talent);
    setSearchQuery(getTalentDisplayName(talent));
    setShowSuggestions(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const fallbackFirst = normalizedTalents[0] || null;
    const trimmedQuery = searchQuery.trim();

    let resolvedTalent = selectedTalent;
    if (!resolvedTalent) {
      if (trimmedQuery) {
        resolvedTalent =
          normalizedTalents.find(
            (t) =>
              getTalentDisplayName(t).toLowerCase() === trimmedQuery.toLowerCase()
          ) || {
            id: null,
            stageName: trimmedQuery,
            name: trimmedQuery,
            category: 'Modelo',
          };
      } else {
        resolvedTalent = fallbackFirst || {
          id: null,
          stageName: 'Novo Composite',
          name: 'Novo Composite',
          category: 'Modelo',
        };
      }
    }

    const payload = {
      talent: resolvedTalent,
      designTemplate: selectedDesign,
      showEmailInCard,
      timestamp: new Date().toISOString(),
    };

    if (onSelectTalent) {
      onSelectTalent(payload);
      onClose();
      return;
    }

    if (onCreateSuccess) {
      onCreateSuccess({
        ...payload,
        talent: {
          ...resolvedTalent,
          name: getTalentDisplayName(resolvedTalent),
        },
      });
    }

    onClose();
    navigate('/compomake', { state: payload });
  };

  const previewPhoto =
    selectedTalent?.photoUrl || selectedTalent?.coverUrl || null;
  const previewName = selectedTalent
    ? getTalentDisplayName(selectedTalent)
    : searchQuery.trim() || 'Selecione um talento';
  const previewPhotoCount = getTalentPhotoCount(selectedTalent);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-[#141417] border border-[#27272A] ring-1 ring-inset ring-white/[0.06] rounded-2xl shadow-2xl w-full max-w-[560px] overflow-visible relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho Editorial */}
        <div className="px-6 pt-6 pb-4 border-b border-[#27272A] flex items-start justify-between gap-4">
          <div className="border-l-2 border-white pl-3.5">
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-2xl font-medium text-[#F4F4F5] tracking-tight leading-none">
                {mode === 'switch' ? 'Trocar Talento' : 'CompoMake'}
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#27272A]/70 border border-[#27272A] text-[10px] font-medium text-[#A1A1AA]">
                <Layers className="w-3 h-3" />5 Slots
              </span>
            </div>
            <p className="text-xs text-[#A1A1AA] mt-1.5">
              {mode === 'switch'
                ? 'Escolha outro talento do elenco para editar no estúdio de composite.'
                : 'Selecione um talento cadastrado e o layout editorial do composite card.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal CompoMake"
            className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            {/* Preview Esquemático 1 Capa + 4 Verso */}
            <div className="sm:col-span-5">
              <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-3.5 space-y-2.5">
                <div className="grid grid-cols-12 gap-2 h-28">
                  {/* Capa */}
                  <div className="col-span-5 rounded-md border border-[#27272A] bg-[#141417] overflow-hidden flex items-center justify-center relative">
                    {previewPhoto ? (
                      <img
                        src={previewPhoto}
                        alt={previewName}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <span className="font-serif text-sm font-semibold text-[#A1A1AA]">
                        {getTalentInitials(previewName)}
                      </span>
                    )}
                    <span className="absolute bottom-1 left-1 px-1 py-0.5 rounded bg-black/75 text-[8px] font-medium text-white uppercase tracking-wider">
                      Capa
                    </span>
                  </div>

                  {/* Verso 2x2 */}
                  <div className="col-span-7 grid grid-cols-2 grid-rows-2 gap-1.5">
                    {[1, 2, 3, 4].map((slotNum) => (
                      <div
                        key={slotNum}
                        className="rounded-[4px] border border-dashed border-[#27272A] bg-[#141417]/60 flex items-center justify-center text-[9px] font-medium text-[#A1A1AA]"
                      >
                        V{slotNum}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#27272A] flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#F4F4F5] font-medium truncate">
                    {previewName}
                  </span>
                  {selectedTalent?.id && (
                    <span className="text-[#A1A1AA] shrink-0 tabular-nums">
                      {previewPhotoCount} {previewPhotoCount === 1 ? 'foto' : 'fotos'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Campos */}
            <div className="sm:col-span-7 space-y-4">
              {/* Campo 1: Selecione um talento */}
              <div ref={dropdownRef} className="relative">
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
                  Selecione um talento
                </label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onFocus={() => setShowSuggestions(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSelectedTalent(null);
                      setShowSuggestions(true);
                    }}
                    placeholder="Buscar talento por nome ou categoria..."
                    className="w-full pl-9 pr-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#A1A1AA] bg-[#09090B] border border-[#27272A] rounded-xl focus:border-zinc-500 outline-none transition-colors"
                  />
                </div>

                {showSuggestions && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-[#09090B] border border-[#27272A] rounded-xl shadow-2xl max-h-52 overflow-y-auto divide-y divide-[#27272A]/80">
                    {filteredTalents.length > 0 ? (
                      filteredTalents.map((talent) => {
                        const displayName = getTalentDisplayName(talent);
                        const avatarSrc = talent.photoUrl || talent.coverUrl;
                        const isSelected = selectedTalent?.id === talent.id;
                        const photoCount = getTalentPhotoCount(talent);
                        return (
                          <button
                            key={talent.id || displayName}
                            type="button"
                            onClick={() => handleSelectItem(talent)}
                            className="w-full px-3 py-2.5 text-left hover:bg-[#141417] flex items-center justify-between gap-2.5 transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-8 h-8 rounded-full bg-[#141417] border border-[#27272A] overflow-hidden flex items-center justify-center shrink-0">
                                {avatarSrc ? (
                                  <img
                                    src={avatarSrc}
                                    alt={displayName}
                                    className="w-full h-full object-cover object-top"
                                  />
                                ) : (
                                  <span className="font-serif text-[11px] font-semibold text-[#F4F4F5]">
                                    {getTalentInitials(displayName)}
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[#F4F4F5] truncate">
                                  {displayName}
                                </p>
                                <div className="flex items-center gap-1.5 text-[10px] text-[#A1A1AA]">
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${getStatusDotClass(
                                      talent.status
                                    )}`}
                                  />
                                  <span className="truncate">
                                    {talent.category || 'Modelo'}
                                  </span>
                                  {photoCount > 0 && (
                                    <span className="text-zinc-500">
                                      • {photoCount} fotos
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            {isSelected && (
                              <Check className="w-3.5 h-3.5 text-[#FAFAFA] shrink-0" />
                            )}
                          </button>
                        );
                      })
                    ) : (
                      <div className="px-3 py-3 text-xs text-[#A1A1AA] text-center">
                        {normalizedTalents.length === 0
                          ? 'Nenhum talento sincronizado no Firestore ainda.'
                          : `Nenhum talento encontrado para “${searchQuery}”.`}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Campo 2: Layout editorial */}
              <div>
                <label className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
                  Layout do Composite
                </label>
                <select
                  value={selectedDesign}
                  onChange={(e) => setSelectedDesign(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-medium text-[#F4F4F5] bg-[#09090B] border border-[#27272A] rounded-xl focus:border-zinc-500 outline-none cursor-pointer"
                >
                  {COMPOMAKE_DESIGNS.map((designName) => (
                    <option key={designName} value={designName}>
                      {designName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Opção discreta de rodapé */}
              <label className="flex items-center gap-2 text-xs text-[#A1A1AA] cursor-pointer select-none pt-0.5">
                <input
                  type="checkbox"
                  checked={showEmailInCard}
                  onChange={(e) => setShowEmailInCard(e.target.checked)}
                  className="w-3.5 h-3.5 rounded-xs accent-[#FAFAFA] cursor-pointer"
                />
                <span>Exibir contato da agência no verso do composite</span>
              </label>
            </div>
          </div>

          {/* Rodapé: Outline Fechar + Single White CTA */}
          <div className="pt-4 border-t border-[#27272A] flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
              <Sparkles className="w-3.5 h-3.5 text-zinc-400" />
              Sincronizado com elenco Firestore
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-transparent hover:bg-[#27272A]/60 border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] text-xs font-medium rounded-xl transition-colors cursor-pointer"
              >
                Fechar
              </button>

              <button
                type="submit"
                className="px-5 py-2 bg-[#FAFAFA] hover:bg-zinc-200 active:scale-[0.99] text-[#09090B] text-xs font-semibold rounded-xl transition-all cursor-pointer"
              >
                {mode === 'switch' ? 'Trocar Talento' : 'Criar'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
