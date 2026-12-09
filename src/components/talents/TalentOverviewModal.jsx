import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  User,
  Calendar,
  Activity,
  FileSignature,
  Plane,
  LayoutGrid,
  BookOpen,
  Camera,
  Video,
  FileText,
  Sparkles,
  ExternalLink,
  Trash2,
  Pencil,
  Image as ImageIcon,
  Download,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Copy,
  Check,
  PhoneCall,
  CreditCard,
  ClipboardList,
} from 'lucide-react';
import {
  STATUS_BADGE_MAP,
  formatTitleCase,
  getTalentInitials,
} from './TalentCard';
import TalentPhotosManager, {
  collectTalentPhotos,
} from './TalentPhotosManager';
import TalentCuratedPolasTab, {
  extractCuratedPolas,
} from './TalentCuratedPolasTab';
import TalentPolasTab from './TalentPolasTab';
import { POLA_SLOT_DEFS } from '../../services/talentUpdatesService';

export const OVERVIEW_SECTIONS = [
  { id: 'Info', key: 'info', label: 'Info', icon: User },
  { id: 'Fotos', key: 'fotos', label: 'Fotos', icon: ImageIcon },
  { id: 'Polas', key: 'polas', label: 'Polas', icon: Camera },
  { id: 'Compo', key: 'compo', label: 'Compo', icon: LayoutGrid },
  { id: 'Registro', key: 'registro', label: 'Registro', icon: ClipboardList },
  { id: 'Agenda', key: 'agenda', label: 'Agenda', icon: Calendar },
  { id: 'Atividades', key: 'atividades', label: 'Atividades', icon: Activity },
  { id: 'Contratos', key: 'contratos', label: 'Contratos', icon: FileSignature },
  { id: 'Vôos', key: 'voos', label: 'Vôos', icon: Plane },
  { id: 'Book', key: 'book', label: 'Book', icon: BookOpen },
  { id: 'Snaps', key: 'snaps', label: 'Snaps', icon: Camera },
  { id: 'Video', key: 'video', label: 'Video', icon: Video },
  { id: 'Docs', key: 'docs', label: 'Docs', icon: FileText },
];

const INFO_FIELD_LABELS = [
  ['codigo', 'Código'],
  ['nomeArtistico', 'Nome artístico'],
  ['nomeCompleto', 'Nome completo'],
  ['unidade', 'Unidade'],
  ['status', 'Status'],
  ['categorias', 'Categorias'],
  ['cidade', 'Cidade / UF'],
  ['idade', 'Idade'],
  ['altura', 'Altura'],
  ['olhos', 'Olhos'],
  ['cabelo', 'Cabelo'],
  ['manequim', 'Manequim'],
  ['sapato', 'Sapato'],
  ['drt', 'DRT'],
  ['idiomas', 'Idiomas'],
  ['email', 'E-mail'],
  ['telefone', 'Telefone'],
];

const EMPTY_DESCRIPTIONS = {
  agenda: 'Nenhum compromisso, casting ou job agendado no momento.',
  atividades: 'Nenhuma atividade recente registrada para este talento.',
  contratos: 'Nenhum contrato ou termo vinculado até o momento.',
  voos: 'Nenhuma reserva aérea cadastrada para este talento.',
  compo: 'Nenhum composite salvo ainda. Crie um layout personalizado no CompoMake.',
  book: 'Nenhuma fotografia adicionada ao Book ainda.',
  snaps: 'Nenhum polaroid ou snap recente cadastrado.',
  video: 'Nenhum showreel ou vídeo cadastrado ainda.',
  docs: 'Nenhum documento anexado ao prontuário do talento.',
};

function formatDatePtBr(isoString) {
  if (!isoString) return 'Sem data';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Sem data';
  return date.toLocaleDateString('pt-BR');
}

function buildTalentPolaGroups(talent, excludedUrls = new Set()) {
  if (!talent) return { groups: [], flatItems: [] };

  const usedInHistory = new Set();
  const groups = [];

  if (Array.isArray(talent.polaHistory) && talent.polaHistory.length > 0) {
    const sortedHistory = [...talent.polaHistory].sort((a, b) => {
      const msA = Date.parse(a?.date || '') || 0;
      const msB = Date.parse(b?.date || '') || 0;
      return msB - msA;
    });

    sortedHistory.forEach((entry, idx) => {
      const items = [];
      if (entry?.slots && typeof entry.slots === 'object') {
        POLA_SLOT_DEFS.forEach((def) => {
          const url = entry.slots[def.key];
          if (url && typeof url === 'string') {
            const clean = url.trim();
            if (!clean || excludedUrls.has(clean)) return;
            usedInHistory.add(clean);
            items.push({
              id: `${entry.id || idx}-${def.key}`,
              url: clean,
              label: def.label,
              tag: def.label,
            });
          }
        });
      }

      if (Array.isArray(entry?.urls)) {
        entry.urls.forEach((u, uIdx) => {
          if (!u || typeof u !== 'string') return;
          const clean = u.trim();
          if (!clean || excludedUrls.has(clean)) return;
          if (items.some((i) => i.url === clean)) return;
          usedInHistory.add(clean);
          items.push({
            id: `${entry.id || idx}-url-${uIdx}`,
            url: clean,
            label: `Pola #${items.length + 1}`,
            tag: `Pola #${items.length + 1}`,
          });
        });
      }

      if (items.length > 0) {
        groups.push({
          id: entry.id || `history-${idx}`,
          dateLabel: formatDatePtBr(entry.date),
          notes: entry.notes || '',
          items,
        });
      }
    });
  }

  // Fallback compatível para array plano `polas`, `polaSlots` ou `overview.snaps`
  const fallbackItems = [];
  const seenFallback = new Set(usedInHistory);

  const pushFallback = (url, label) => {
    if (!url || typeof url !== 'string') return;
    const clean = url.trim();
    if (!clean || seenFallback.has(clean) || excludedUrls.has(clean)) return;
    seenFallback.add(clean);
    fallbackItems.push({
      id: `fallback-${fallbackItems.length}`,
      url: clean,
      label: label || `Pola #${fallbackItems.length + 1}`,
      tag: label || `Pola #${fallbackItems.length + 1}`,
    });
  };

  if (talent.polaSlots && typeof talent.polaSlots === 'object') {
    POLA_SLOT_DEFS.forEach((def) => {
      pushFallback(talent.polaSlots[def.key], def.label);
    });
  }

  if (Array.isArray(talent.polas)) {
    talent.polas.forEach((p, idx) => {
      if (typeof p === 'string') {
        pushFallback(p, `Pola #${idx + 1}`);
      } else if (p?.url) {
        pushFallback(p.url, p.angle || `Pola #${idx + 1}`);
      }
    });
  }

  if (Array.isArray(talent.registroPolas)) {
    talent.registroPolas.forEach((p, idx) => {
      if (typeof p === 'string') {
        pushFallback(p, `Pola #${idx + 1}`);
      } else if (p?.url) {
        pushFallback(p.url, p.angle || `Pola #${idx + 1}`);
      }
    });
  }

  if (Array.isArray(talent.overview?.snaps)) {
    talent.overview.snaps.forEach((s, idx) => {
      pushFallback(s?.url, s?.title || `Pola #${idx + 1}`);
    });
  }

  if (fallbackItems.length > 0) {
    groups.push({
      id: 'legacy-polas',
      dateLabel: talent.lastPolasUpdateAtIso
        ? formatDatePtBr(talent.lastPolasUpdateAtIso)
        : 'Polas registradas',
      notes: '',
      items: fallbackItems,
    });
  }

  const flatItems = groups.flatMap((g) => g.items);
  return { groups, flatItems };
}

export default function TalentOverviewModal({
  talent,
  initialTab = 'Info',
  onClose,
  onOpenCompoMake,
  onSharePolas,
  onEditTalent,
  onRequestDelete,
}) {
  const [activeTab, setActiveTab] = useState(initialTab || 'Info');
  const [lightboxState, setLightboxState] = useState(null);
  const [isDownloadingLightbox, setIsDownloadingLightbox] = useState(false);
  const [copiedPaymentTarget, setCopiedPaymentTarget] = useState(null);
  const [locallyDeletedPolaUrls, setLocallyDeletedPolaUrls] = useState(
    () => new Set()
  );
  const [locallyAddedCuratedPolas, setLocallyAddedCuratedPolas] = useState([]);
  const [locallyDeletedCuratedPolaUrls, setLocallyDeletedCuratedPolaUrls] =
    useState(() => new Set());

  useEffect(() => {
    setActiveTab(initialTab || 'Info');
    setLightboxState(null);
    setCopiedPaymentTarget(null);
    setLocallyDeletedPolaUrls(new Set());
    setLocallyAddedCuratedPolas([]);
    setLocallyDeletedCuratedPolaUrls(new Set());
  }, [talent?.id, initialTab]);

  useEffect(() => {
    if (!copiedPaymentTarget) return undefined;
    const timer = setTimeout(() => setCopiedPaymentTarget(null), 2200);
    return () => clearTimeout(timer);
  }, [copiedPaymentTarget]);

  const handleCopyPaymentValue = async (targetKey, text) => {
    if (!text) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedPaymentTarget(targetKey);
    } catch (err) {
      console.error('Erro ao copiar dados de pagamento:', err);
    }
  };

  useEffect(() => {
    if (!talent) return;
    const handleKeyDown = (event) => {
      if (lightboxState) {
        if (event.key === 'Escape') {
          event.stopPropagation();
          setLightboxState(null);
        } else if (event.key === 'ArrowLeft') {
          setLightboxState((prev) =>
            prev
              ? {
                  ...prev,
                  index:
                    (prev.index - 1 + prev.items.length) % prev.items.length,
                }
              : null
          );
        } else if (event.key === 'ArrowRight') {
          setLightboxState((prev) =>
            prev
              ? {
                  ...prev,
                  index: (prev.index + 1) % prev.items.length,
                }
              : null
          );
        }
        return;
      }

      if (event.key === 'Escape') onClose?.();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [talent, onClose, lightboxState]);

  const allTalentPhotos = useMemo(() => collectTalentPhotos(talent), [talent]);
  const curatedPolasList = useMemo(
    () =>
      extractCuratedPolas(talent, {
        addedItems: locallyAddedCuratedPolas,
        deletedUrls: locallyDeletedCuratedPolaUrls,
      }),
    [talent, locallyAddedCuratedPolas, locallyDeletedCuratedPolaUrls]
  );
  const { groups: polaGroups, flatItems: allPolasFlat } = useMemo(
    () => buildTalentPolaGroups(talent, locallyDeletedPolaUrls),
    [talent, locallyDeletedPolaUrls]
  );

  const compoItems = useMemo(() => {
    if (!talent || typeof talent !== 'object') return [];
    const seen = new Set();
    const list = [];

    const extractSafeUrl = (entry) => {
      if (typeof entry === 'string') return entry.trim();
      if (!entry || typeof entry !== 'object') return '';
      const candidate = entry.url || entry.imageUrl || entry.compositeUrl || entry.src;
      return typeof candidate === 'string' ? candidate.trim() : '';
    };

    const pushCompo = (entry, fallbackTitle = 'Composite') => {
      const url = extractSafeUrl(entry);
      if (!url || seen.has(url)) return;
      seen.add(url);
      const isObj = entry && typeof entry === 'object';
      list.push({
        id:
          (isObj && typeof entry.id === 'string' && entry.id) ||
          `compo-${list.length}-${url.slice(-10)}`,
        title:
          (isObj &&
            typeof (entry.title || entry.name) === 'string' &&
            (entry.title || entry.name)) ||
          fallbackTitle,
        subtitle:
          (isObj && typeof entry.subtitle === 'string' && entry.subtitle) ||
          'Composite',
        url,
        status:
          (isObj && typeof entry.status === 'string' && entry.status) ||
          'Salvo',
      });
    };

    if (Array.isArray(talent.overview?.compo)) {
      talent.overview.compo.forEach((item) => pushCompo(item));
    }
    if (Array.isArray(talent.composites)) {
      talent.composites.forEach((item) => pushCompo(item));
    }
    if (Array.isArray(talent.galleryMedia)) {
      talent.galleryMedia.forEach((item) => {
        const cat = String(item?.category || '').toLowerCase();
        if (cat.includes('composite')) pushCompo(item);
      });
    }
    if (typeof talent.compositeUrl === 'string' && talent.compositeUrl.trim()) {
      pushCompo(talent.compositeUrl);
    }
    if (
      typeof talent.compositeImageUrl === 'string' &&
      talent.compositeImageUrl.trim()
    ) {
      pushCompo(talent.compositeImageUrl);
    }
    if (
      typeof talent.compositeData?.compositeImageUrl === 'string' &&
      talent.compositeData.compositeImageUrl.trim()
    ) {
      pushCompo(talent.compositeData.compositeImageUrl);
    }

    return list;
  }, [talent]);

  if (!talent) return null;

  const photoSrc = talent.photoUrl || talent.coverUrl || null;
  const displayName = formatTitleCase(talent.stageName || talent.fullName);
  const fullName = formatTitleCase(talent.fullName || talent.stageName);
  const initials = getTalentInitials(talent);
  const categories =
    Array.isArray(talent.categories) && talent.categories.length > 0
      ? talent.categories
      : [talent.category || 'Modelo'];
  const statusStyle =
    STATUS_BADGE_MAP[talent.status] || STATUS_BADGE_MAP.Ativo;

  const overview = talent.overview || {};
  const currentSection =
    OVERVIEW_SECTIONS.find((sec) => sec.id === activeTab) ||
    OVERVIEW_SECTIONS[0];

  const mergedInfo = {
    codigo: talent.code || '—',
    nomeArtistico: displayName,
    nomeCompleto: fullName,
    unidade: `${talent.officeName || 'ÉVORA'} ${
      talent.officeSubtitle || 'MODELS'
    }`.trim(),
    status: talent.status || 'Ativo',
    categorias: categories.join(', '),
    cidade: talent.attributes?.city || '—',
    idade: talent.attributes?.age ? `${talent.attributes.age} anos` : '—',
    altura: talent.attributes?.height ? `${talent.attributes.height} cm` : '—',
    olhos: talent.attributes?.eyesLabel || '—',
    cabelo: talent.attributes?.hairLabel || '—',
    manequim: talent.attributes?.manequim || '—',
    sapato: talent.attributes?.sapato || '—',
    drt: talent.attributes?.drt || '—',
    idiomas: Array.isArray(talent.attributes?.languagesLabel)
      ? talent.attributes.languagesLabel.join(', ')
      : talent.attributes?.languages?.join(', ') || '—',
    email: talent.attributes?.email || '—',
    telefone: talent.attributes?.phone || '—',
    ...(overview.info || {}),
  };

  const emergencyContactsList = (() => {
    if (
      Array.isArray(talent.emergencyContacts) &&
      talent.emergencyContacts.length > 0
    ) {
      return talent.emergencyContacts
        .filter((c) => c && (c.name || c.phone || c.relation))
        .map((c, idx) => ({
          id: c.id || idx,
          relation: c.relation || 'Contato',
          name: c.name || 'Não informado',
          phone: c.phone || 'Não informado',
        }));
    }
    if (
      Array.isArray(talent.personal?.relatedContacts) &&
      talent.personal.relatedContacts.length > 0
    ) {
      return talent.personal.relatedContacts
        .filter((c) => c && (c.name || c.phone))
        .map((c, idx) => ({
          id: c.id || idx,
          relation: c.relation || 'Contato',
          name: c.name || 'Não informado',
          phone: c.phone
            ? `${c.ddi ? `${c.ddi} ` : ''}${c.phone}`.trim()
            : 'Não informado',
        }));
    }
    return [];
  })();

  const resolvedPix = (() => {
    const p = talent.paymentInfo;
    if (p?.pix && typeof p.pix === 'object') {
      const { keyType = '', pixKey = '', holderName = '' } = p.pix;
      if (pixKey || holderName) {
        return { keyType, pixKey, holderName };
      }
    }
    if (p && (p.method === 'pix' || p.method === 'both' || p.pixKey)) {
      const holderName = p.pixHolderName || p.holderName || '';
      if (p.pixKey || holderName) {
        return {
          keyType: p.keyType || '',
          pixKey: p.pixKey || '',
          holderName,
        };
      }
    }
    return null;
  })();

  const resolvedBank = (() => {
    const p = talent.paymentInfo;
    if (p?.bank && typeof p.bank === 'object') {
      const b = p.bank;
      if (
        b.bankName ||
        b.agency ||
        b.accountNumber ||
        b.holderName ||
        b.holderDocument
      ) {
        return {
          bankName: b.bankName || '',
          accountType: b.accountType || '',
          agency: b.agency || '',
          accountNumber: b.accountNumber || '',
          holderName: b.holderName || '',
          holderDocument: b.holderDocument || '',
        };
      }
    }
    if (
      p &&
      (p.method === 'bank' ||
        p.method === 'both' ||
        p.bankName ||
        p.accountNumber)
    ) {
      if (
        p.bankName ||
        p.agency ||
        p.accountNumber ||
        (p.method === 'bank' && p.holderName) ||
        p.holderDocument
      ) {
        return {
          bankName: p.bankName || '',
          accountType: p.accountType || '',
          agency: p.agency || '',
          accountNumber: p.accountNumber || '',
          holderName: p.holderName || '',
          holderDocument: p.holderDocument || '',
        };
      }
    }
    const legacyAccount = Array.isArray(talent.bankAccounts)
      ? talent.bankAccounts.find((b) => b && (b.bankName || b.accountNumber))
      : null;
    if (!legacyAccount) return null;
    return {
      bankName: legacyAccount.bankName || '',
      accountType:
        legacyAccount.accountType === 'checking'
          ? 'Conta Corrente'
          : legacyAccount.accountType === 'savings'
          ? 'Conta Poupança'
          : legacyAccount.accountType || '',
      agency: legacyAccount.branch || '',
      accountNumber: legacyAccount.accountNumber || '',
      holderName: legacyAccount.beneficiary || '',
      holderDocument: legacyAccount.notes || '',
    };
  })();

  const pixCopyString = resolvedPix?.pixKey || resolvedPix?.holderName || '';

  const bankCopyString = resolvedBank
    ? [
        resolvedBank.bankName ? `Banco: ${resolvedBank.bankName}` : '',
        resolvedBank.accountType ? `Tipo: ${resolvedBank.accountType}` : '',
        resolvedBank.agency ? `Agência: ${resolvedBank.agency}` : '',
        resolvedBank.accountNumber
          ? `Conta: ${resolvedBank.accountNumber}`
          : '',
        resolvedBank.holderName ? `Titular: ${resolvedBank.holderName}` : '',
        resolvedBank.holderDocument
          ? `CPF/CNPJ: ${resolvedBank.holderDocument}`
          : '',
      ]
        .filter(Boolean)
        .join(' | ')
    : '';

  const sectionItems =
    currentSection.key === 'compo'
      ? compoItems
      : currentSection.key === 'book' &&
        (!Array.isArray(overview.book) || overview.book.length === 0) &&
        Array.isArray(talent.galleryMedia) &&
        talent.galleryMedia.length > 0
      ? talent.galleryMedia
          .filter(
            (m) => !String(m?.category || '').toLowerCase().includes('composite')
          )
          .map((m) => ({
            id: m.id,
            title: m.name,
            subtitle: m.category || 'Book',
            url: m.url,
            status: m.sizeKB ? `${m.sizeKB} KB` : undefined,
          }))
      : Array.isArray(overview[currentSection.key])
      ? overview[currentSection.key]
      : [];

  const isMediaSection = ['compo', 'book', 'snaps'].includes(
    currentSection.key
  );

  const openLightbox = (items, index = 0) => {
    if (!Array.isArray(items) || items.length === 0) return;
    setLightboxState({ items, index });
  };

  const activeLightboxItem = lightboxState
    ? lightboxState.items[lightboxState.index] || null
    : null;

  const handleDownloadActiveLightbox = async () => {
    if (!activeLightboxItem?.url || isDownloadingLightbox) return;
    setIsDownloadingLightbox(true);
    try {
      const response = await fetch(activeLightboxItem.url);
      if (!response.ok) throw new Error('Download fallback');
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      const safeTitle = String(displayName || 'talento')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      const ext = blob.type.includes('webp')
        ? 'webp'
        : blob.type.includes('png')
        ? 'png'
        : 'jpg';
      anchor.href = blobUrl;
      anchor.download = `${safeTitle}-${activeLightboxItem.tag || 'foto'}.${ext}`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setTimeout(() => {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {
          // ignore
        }
      }, 1500);
    } catch {
      window.open(activeLightboxItem.url, '_blank', 'noopener,noreferrer');
    } finally {
      setIsDownloadingLightbox(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex justify-end animate-content-fade"
      role="dialog"
      aria-modal="true"
      aria-label={`Panorama de ${displayName}`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl h-full bg-[#09090B] border-l border-[#27272A] shadow-2xl flex flex-col"
      >
        {/* Header do Panorama */}
        <div className="p-5 bg-[#141417] border-b border-[#27272A] flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-20 rounded-xl bg-[#09090B] border border-[#27272A] overflow-hidden shrink-0 flex items-center justify-center">
              {photoSrc ? (
                <img
                  src={photoSrc}
                  alt={displayName}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <span className="font-serif text-lg font-semibold text-[#F4F4F5]">
                  {initials}
                </span>
              )}
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#F4F4F5] truncate">
                  {displayName}
                </h2>
                {talent.code && (
                  <span
                    data-drawer-code="true"
                    className="px-2 py-0.5 rounded-md bg-[#09090B] border border-[#27272A] text-[11px] font-mono text-[#A1A1AA]"
                  >
                    {talent.code}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#A1A1AA] truncate">
                {fullName} • {mergedInfo.unidade}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusStyle.wrapper}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                  {talent.status || 'Ativo'}
                </span>
                {talent.source === 'ficha_online' &&
                  talent.status === 'Stand by' && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[10px] font-medium">
                      Ficha Online
                    </span>
                  )}
                {categories.map((cat) => (
                  <span
                    key={cat}
                    className="px-2 py-0.5 rounded-md bg-[#27272A]/60 border border-[#27272A] text-[10px] text-[#F4F4F5]"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            data-drawer-close="true"
            onClick={onClose}
            aria-label="Fechar panorama"
            className="p-2 rounded-lg bg-[#09090B] border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-zinc-500 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Barra de Navegação das Seções */}
        <div className="px-4 py-2.5 bg-[#141417]/70 border-b border-[#27272A] flex items-center gap-1.5 overflow-x-auto shrink-0">
          {OVERVIEW_SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const isActive = sec.id === activeTab;
            const badgeCount =
              sec.id === 'Fotos'
                ? allTalentPhotos.length
                : sec.id === 'Polas'
                ? curatedPolasList.length
                : sec.id === 'Compo'
                ? compoItems.length
                : sec.id === 'Registro'
                ? allPolasFlat.length
                : 0;

            return (
              <button
                key={sec.id}
                type="button"
                data-drawer-tab={isActive ? 'active' : 'inactive'}
                onClick={() => setActiveTab(sec.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#27272A] border-[#27272A] text-white'
                    : 'bg-[#09090B] border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#141417]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{sec.label}</span>
                {badgeCount > 0 && (
                  <span className="text-[10px] text-[#A1A1AA] tabular-nums">
                    ({badgeCount})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Conteúdo da Seção */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab === 'Info' ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {INFO_FIELD_LABELS.map(([key, label]) => (
                  <div
                    key={key}
                    className="bg-[#141417] border border-[#27272A] rounded-xl px-3.5 py-2.5"
                  >
                    <span className="block text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                      {label}
                    </span>
                    <span className="block text-sm font-medium text-[#F4F4F5] mt-0.5 break-words">
                      {mergedInfo[key] || '—'}
                    </span>
                  </div>
                ))}
              </div>

              {/* Contatos de Emergência */}
              <div className="pt-4 border-t border-[#27272A] space-y-3">
                <div className="flex items-center gap-2">
                  <PhoneCall className="w-3.5 h-3.5 text-[#A1A1AA]" />
                  <h4 className="text-[11px] font-semibold uppercase tracking-widest text-[#71717A]">
                    Contatos de Emergência
                  </h4>
                </div>

                {emergencyContactsList.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {emergencyContactsList.map((contact) => (
                      <div
                        key={contact.id}
                        className="bg-[#141417] border border-[#27272A] rounded-xl px-3.5 py-3 space-y-1.5"
                      >
                        <span className="inline-block px-2 py-0.5 rounded-md bg-[#09090B] border border-[#27272A] text-[10px] font-medium text-[#A1A1AA]">
                          {contact.relation}
                        </span>
                        <p className="text-sm font-medium text-[#F4F4F5] break-words">
                          {contact.name}
                        </p>
                        <p className="text-xs text-[#A1A1AA] tabular-nums">
                          {contact.phone}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-[#141417] border border-[#27272A] rounded-xl px-3.5 py-3 text-xs text-[#71717A]">
                    Não informado
                  </div>
                )}
              </div>

              {/* Dados para Recebimento (PIX & Dados Bancários) */}
              <div className="pt-4 border-t border-[#27272A] space-y-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-3.5 h-3.5 text-[#A1A1AA]" />
                  <h4 className="text-[11px] font-semibold uppercase tracking-widest text-[#71717A]">
                    Dados para Recebimento
                  </h4>
                </div>

                {resolvedPix || resolvedBank ? (
                  <div className="space-y-3">
                    {resolvedPix && (
                      <div className="bg-[#141417] border border-[#27272A] rounded-xl p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#09090B] border border-[#27272A] text-[10px] font-semibold uppercase tracking-wider text-[#FAFAFA]">
                              PIX
                            </span>
                            {resolvedPix.keyType && (
                              <span className="text-[11px] text-[#A1A1AA]">
                                Tipo: {resolvedPix.keyType}
                              </span>
                            )}
                          </div>

                          {pixCopyString && (
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyPaymentValue('pix', pixCopyString)
                              }
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#09090B] border border-[#27272A] hover:border-zinc-500 text-[11px] font-medium text-[#F4F4F5] transition-colors cursor-pointer"
                            >
                              {copiedPaymentTarget === 'pix' ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span className="text-emerald-400">
                                    Copiado!
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3 text-[#A1A1AA]" />
                                  <span>Copiar</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-[#71717A]">
                              Chave PIX
                            </span>
                            <span className="block text-sm font-medium text-[#F4F4F5] mt-0.5 break-all">
                              {resolvedPix.pixKey || 'Não informado'}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-[#71717A]">
                              Recebedor
                            </span>
                            <span className="block text-sm font-medium text-[#F4F4F5] mt-0.5 break-words">
                              {resolvedPix.holderName || 'Não informado'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {resolvedBank && (
                      <div className="bg-[#141417] border border-[#27272A] rounded-xl p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#09090B] border border-[#27272A] text-[10px] font-semibold uppercase tracking-wider text-[#FAFAFA]">
                            Dados Bancários
                          </span>

                          {bankCopyString && (
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyPaymentValue('bank', bankCopyString)
                              }
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#09090B] border border-[#27272A] hover:border-zinc-500 text-[11px] font-medium text-[#F4F4F5] transition-colors cursor-pointer"
                            >
                              {copiedPaymentTarget === 'bank' ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span className="text-emerald-400">
                                    Copiado!
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3 text-[#A1A1AA]" />
                                  <span>Copiar</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-[#71717A]">
                              Banco
                            </span>
                            <span className="block text-sm font-medium text-[#F4F4F5] mt-0.5">
                              {resolvedBank.bankName || 'Não informado'}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-[#71717A]">
                              Tipo de Conta
                            </span>
                            <span className="block text-sm font-medium text-[#F4F4F5] mt-0.5">
                              {resolvedBank.accountType || 'Não informado'}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-[#71717A]">
                              Agência
                            </span>
                            <span className="block text-sm font-medium text-[#F4F4F5] mt-0.5 tabular-nums">
                              {resolvedBank.agency || 'Não informado'}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-[#71717A]">
                              Conta
                            </span>
                            <span className="block text-sm font-medium text-[#F4F4F5] mt-0.5 tabular-nums">
                              {resolvedBank.accountNumber || 'Não informado'}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-[#71717A]">
                              Titular
                            </span>
                            <span className="block text-sm font-medium text-[#F4F4F5] mt-0.5 break-words">
                              {resolvedBank.holderName || 'Não informado'}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-[#71717A]">
                              CPF / CNPJ
                            </span>
                            <span className="block text-sm font-medium text-[#F4F4F5] mt-0.5 tabular-nums">
                              {resolvedBank.holderDocument || 'Não informado'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-[#141417] border border-[#27272A] rounded-xl px-3.5 py-3 text-xs text-[#71717A]">
                    Não informado
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === 'Fotos' ? (
            <TalentPhotosManager
              talent={talent}
              photos={allTalentPhotos}
              onOpenLightbox={openLightbox}
            />
          ) : activeTab === 'Polas' ? (
            <TalentCuratedPolasTab
              talent={talent}
              curatedPolas={curatedPolasList}
              onOpenLightbox={openLightbox}
              onCuratedPolasAdded={(newEntries) =>
                setLocallyAddedCuratedPolas((prev) => [...prev, ...newEntries])
              }
              onCuratedPolaDeleted={(url) =>
                setLocallyDeletedCuratedPolaUrls((prev) => {
                  const next = new Set(prev);
                  next.add(url);
                  return next;
                })
              }
              onCuratedPolaDeleteRevert={(url) =>
                setLocallyDeletedCuratedPolaUrls((prev) => {
                  const next = new Set(prev);
                  next.delete(url);
                  return next;
                })
              }
            />
          ) : activeTab === 'Registro' ? (
            <TalentPolasTab
              talent={talent}
              polaGroups={polaGroups}
              allPolasFlat={allPolasFlat}
              onOpenLightbox={openLightbox}
              onSharePolas={onSharePolas}
              onSentToCuratedPolas={(newEntry) =>
                setLocallyAddedCuratedPolas((prev) => [...prev, newEntry])
              }
              onPolaDeleted={(url) =>
                setLocallyDeletedPolaUrls((prev) => {
                  const next = new Set(prev);
                  next.add(url);
                  return next;
                })
              }
              onPolaDeleteRevert={(url) =>
                setLocallyDeletedPolaUrls((prev) => {
                  const next = new Set(prev);
                  next.delete(url);
                  return next;
                })
              }
            />
          ) : sectionItems.length > 0 ? (
            isMediaSection && sectionItems.some((item) => item.url) ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {sectionItems.map((item, idx) => (
                  <a
                    key={item.id || idx}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group bg-[#141417] border border-[#27272A] hover:border-zinc-500 rounded-xl overflow-hidden transition-colors block"
                  >
                    <div className="aspect-[3/4] w-full bg-[#09090B] overflow-hidden">
                      {item.url ? (
                        <img
                          src={item.url}
                          alt={item.title || currentSection.label}
                          className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      ) : null}
                    </div>
                    <div className="p-2.5 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#F4F4F5] truncate">
                        {item.title ||
                          item.subtitle ||
                          `${currentSection.label} #${idx + 1}`}
                      </span>
                      {item.status && (
                        <span className="text-[10px] text-[#A1A1AA] shrink-0 tabular-nums">
                          {item.status}
                        </span>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {sectionItems.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="bg-[#141417] border border-[#27272A] rounded-xl p-4 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <h4 className="text-sm font-semibold text-[#F4F4F5]">
                        {item.title ||
                          item.name ||
                          `${currentSection.label} #${idx + 1}`}
                      </h4>
                      {item.subtitle && (
                        <p className="text-xs text-[#A1A1AA]">{item.subtitle}</p>
                      )}
                      {item.date && (
                        <span className="inline-block text-[11px] text-[#F4F4F5]">
                          {item.date}
                        </span>
                      )}
                    </div>
                    {item.status && (
                      <span className="px-2 py-0.5 rounded-full bg-[#27272A] text-[11px] text-[#F4F4F5] shrink-0">
                        {item.status}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="bg-[#141417] border border-[#27272A] rounded-xl p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-center mx-auto text-[#F4F4F5]">
                {React.createElement(currentSection.icon, {
                  className: 'w-5 h-5',
                })}
              </div>
              <div className="space-y-1 max-w-sm mx-auto">
                <h3 className="text-sm font-semibold text-[#F4F4F5]">
                  {currentSection.label} — Sem registros
                </h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  {EMPTY_DESCRIPTIONS[currentSection.key] ||
                    'Nenhum registro disponível nesta seção.'}
                </p>
              </div>
              {activeTab === 'Compo' && onOpenCompoMake && (
                <button
                  type="button"
                  onClick={() => onOpenCompoMake(talent)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-xs font-medium transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Abrir no CompoMake</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Rodapé */}
        <div className="px-5 py-3 bg-[#141417] border-t border-[#27272A] flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] text-[#A1A1AA]">
            Última atualização: {talent.updatedAtLabel || 'Recente'}
          </span>
          <div className="flex items-center gap-2">
            {onRequestDelete && (
              <button
                type="button"
                data-drawer-footer-btn="danger"
                onClick={() => onRequestDelete(talent)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 text-xs font-medium transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir</span>
              </button>
            )}
            {onEditTalent && (
              <button
                type="button"
                data-drawer-footer-btn="outline"
                onClick={() => onEditTalent(talent)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-[#A1A1AA]" />
                <span>Editar</span>
              </button>
            )}
            {onSharePolas && (
              <button
                type="button"
                data-drawer-footer-btn="outline"
                onClick={() => onSharePolas(talent)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-[#A1A1AA]" />
                <span>Pedir Polas / Medidas</span>
              </button>
            )}
            {onOpenCompoMake && (
              <button
                type="button"
                data-drawer-footer-btn="outline"
                onClick={() => onOpenCompoMake(talent)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#A1A1AA]" />
                <span>CompoMake</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-xs font-medium transition-colors cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox Full-Size de Fotos & Polas */}
      {activeLightboxItem && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setLightboxState(null);
          }}
          className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6 animate-content-fade theme-dark-preserve"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.label || 'Visualização em tela cheia'}
        >
          {/* Barra Superior do Lightbox */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-3 max-w-5xl w-full mx-auto"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="px-2.5 py-1 rounded-lg bg-[#141417] border border-[#27272A] text-xs font-medium text-[#F4F4F5] truncate">
                {activeLightboxItem.label || activeLightboxItem.tag}
              </span>
              <span className="text-xs text-[#A1A1AA] tabular-nums shrink-0">
                {lightboxState.index + 1} / {lightboxState.items.length}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isDownloadingLightbox}
                onClick={handleDownloadActiveLightbox}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#141417] hover:bg-[#27272A] border border-[#27272A] text-xs font-medium text-[#F4F4F5] transition-colors cursor-pointer disabled:opacity-60"
              >
                {isDownloadingLightbox ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5 text-[#A1A1AA]" />
                )}
                <span>Baixar</span>
              </button>

              <button
                type="button"
                onClick={() => setLightboxState(null)}
                aria-label="Fechar visualização"
                className="p-2 rounded-lg bg-[#141417] hover:bg-[#27272A] border border-[#27272A] text-[#F4F4F5] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Imagem Centralizada + Controles Anterior/Próxima */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex-1 flex items-center justify-center max-w-5xl w-full mx-auto my-4 min-h-0"
          >
            {lightboxState.items.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxState((prev) =>
                    prev
                      ? {
                          ...prev,
                          index:
                            (prev.index - 1 + prev.items.length) %
                            prev.items.length,
                        }
                      : null
                  )
                }
                aria-label="Foto anterior"
                className="absolute left-0 sm:left-2 z-10 p-2.5 rounded-full bg-[#141417]/90 hover:bg-[#27272A] border border-[#27272A] text-[#F4F4F5] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <img
              src={activeLightboxItem.url}
              alt={activeLightboxItem.label || displayName}
              className="max-h-[80vh] max-w-full rounded-xl border border-[#27272A] object-contain shadow-2xl"
            />

            {lightboxState.items.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxState((prev) =>
                    prev
                      ? {
                          ...prev,
                          index: (prev.index + 1) % prev.items.length,
                        }
                      : null
                  )
                }
                aria-label="Próxima foto"
                className="absolute right-0 sm:right-2 z-10 p-2.5 rounded-full bg-[#141417]/90 hover:bg-[#27272A] border border-[#27272A] text-[#F4F4F5] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="h-2" />
        </div>
      )}
    </div>
  );
}
