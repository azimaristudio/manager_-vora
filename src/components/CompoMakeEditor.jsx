import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  RotateCw,
  FlipHorizontal2,
  FlipVertical2,
  RefreshCw,
  Upload,
  Check,
  CheckCircle2,
  Eye,
  X,
  Plus,
  Users,
  Loader2,
  Trash2,
  Image as ImageIcon,
  Share2,
  Download,
  FileDown,
  Copy,
  Mail,
  MessageCircle,
  FileJson,
  UploadCloud,
  ExternalLink,
  Camera,
} from 'lucide-react';
import CompoMakeModal, { COMPOMAKE_DESIGNS } from './CompoMakeModal';
import { uploadImageToCloudinary } from '../services/cloudinaryService';
import { updateTalent } from '../services/talentsService';
import {
  AGENCY_CONTACT,
  EDITOR_FRAME_WIDTH,
  buildBackMeasurementColumns,
  renderCompositeToCanvas,
  canvasToFile,
  downloadCompositeSpreadPng,
  downloadCompositeFrontAndBackPngs,
  downloadCompositePdf,
  exportLayoutPresetJson,
  sanitizeFileName,
} from '../utils/compositeExporter';

function createDefaultSlot(index, imageUrl = null) {
  return {
    id: `slot-${index}`,
    index,
    label: index === 0 ? 'Capa' : `Verso ${index}`,
    imageUrl: imageUrl || null,
    localFile: null,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
    rotation: 0,
    flipX: false,
    flipY: false,
  };
}

function getTalentDisplayName(talent) {
  const raw =
    talent?.stageName || talent?.fullName || talent?.name || 'Novo Composite';
  return String(raw)
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function collectTalentPhotoPool(talent) {
  if (!talent) return [];
  const seen = new Set();
  const urls = [];
  const addUrl = (u) => {
    if (!u || typeof u !== 'string') return;
    const trimmed = u.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    urls.push(trimmed);
  };

  addUrl(talent.photoUrl);
  addUrl(talent.coverUrl);
  if (Array.isArray(talent.galleryUrls)) {
    talent.galleryUrls.forEach(addUrl);
  }
  if (Array.isArray(talent.galleryMedia)) {
    talent.galleryMedia.forEach((item) => addUrl(item?.url));
  }
  if (Array.isArray(talent.overview?.book)) {
    talent.overview.book.forEach((item) => addUrl(item?.url));
  }
  if (Array.isArray(talent.overview?.snaps)) {
    talent.overview.snaps.forEach((item) => addUrl(item?.url));
  }

  return urls;
}

function cleanVal(val) {
  if (val === null || val === undefined) return '';
  const str = String(val).trim();
  if (!str || str === '—' || str === '-' || str === 'Não informado') return '';
  return str;
}

function extractTalentSpecs(talent) {
  if (!talent) {
    return {
      selected: [
        { id: 'altura', label: 'Altura', value: '178 cm' },
        { id: 'busto', label: 'Busto', value: '84 cm' },
        { id: 'cintura', label: 'Cintura', value: '60 cm' },
        { id: 'quadril', label: 'Quadril', value: '89 cm' },
        { id: 'sapato', label: 'Sapato', value: '37 BR' },
        { id: 'manequim', label: 'Manequim', value: '36 BR' },
      ],
      available: [
        { id: 'olhos', label: 'Olhos', value: 'Castanhos' },
        { id: 'cabelo', label: 'Cabelo', value: 'Castanho' },
      ],
    };
  }

  const info = talent.overview?.info || {};
  const attrs = talent.attributes || {};
  const meas = talent.measurements || {};

  const candidates = [
    {
      id: 'altura',
      label: 'Altura',
      value:
        cleanVal(info.altura) ||
        (meas.height ? `${meas.height} cm` : '') ||
        (attrs.height ? `${attrs.height} cm` : ''),
      defaultSelected: true,
    },
    {
      id: 'busto',
      label: 'Busto',
      value:
        cleanVal(info.busto) || (meas.bust ? `${meas.bust} cm` : ''),
      defaultSelected: true,
    },
    {
      id: 'cintura',
      label: 'Cintura',
      value:
        cleanVal(info.cintura) || (meas.waist ? `${meas.waist} cm` : ''),
      defaultSelected: true,
    },
    {
      id: 'quadril',
      label: 'Quadril',
      value:
        cleanVal(info.quadril) || (meas.hips ? `${meas.hips} cm` : ''),
      defaultSelected: true,
    },
    {
      id: 'sapato',
      label: 'Sapato',
      value:
        cleanVal(info.sapato) || cleanVal(meas.shoes) || cleanVal(attrs.sapato),
      defaultSelected: true,
    },
    {
      id: 'manequim',
      label: 'Manequim',
      value:
        cleanVal(info.manequim) ||
        cleanVal(meas.mannequin) ||
        cleanVal(attrs.manequim),
      defaultSelected: true,
    },
    {
      id: 'olhos',
      label: 'Olhos',
      value: cleanVal(info.olhos) || cleanVal(attrs.eyesLabel),
      defaultSelected: false,
    },
    {
      id: 'cabelo',
      label: 'Cabelo',
      value: cleanVal(info.cabelo) || cleanVal(attrs.hairLabel),
      defaultSelected: false,
    },
    {
      id: 'peso',
      label: 'Peso',
      value:
        cleanVal(info.peso) ||
        (meas.weight ? `${meas.weight} kg` : '') ||
        (attrs.weight ? `${attrs.weight} kg` : ''),
      defaultSelected: false,
    },
    {
      id: 'tipo_cabelo',
      label: 'Tipo de cabelo',
      value: cleanVal(attrs.hairTypeLabel),
      defaultSelected: false,
    },
    {
      id: 'pele',
      label: 'Pele',
      value: cleanVal(attrs.skinTone),
      defaultSelected: false,
    },
    {
      id: 'cidade',
      label: 'Cidade',
      value: cleanVal(info.cidade) || cleanVal(attrs.city),
      defaultSelected: false,
    },
    {
      id: 'idiomas',
      label: 'Idiomas',
      value:
        cleanVal(info.idiomas) ||
        (Array.isArray(attrs.languagesLabel)
          ? attrs.languagesLabel.join(', ')
          : ''),
      defaultSelected: false,
    },
    {
      id: 'categoria',
      label: 'Categoria',
      value: cleanVal(talent.category) || cleanVal(info.categorias),
      defaultSelected: false,
    },
  ];

  const populated = candidates
    .filter((item) => Boolean(item.value))
    .map(({ defaultSelected: _d, ...rest }) => rest);

  if (populated.length === 0) {
    return {
      selected: [
        {
          id: 'categoria',
          label: 'Categoria',
          value: talent.category || 'Modelo',
        },
        {
          id: 'unidade',
          label: 'Unidade',
          value: `${talent.officeName || 'ÉVORA'} ${
            talent.officeSubtitle || 'MODELS'
          }`.trim(),
        },
      ],
      available: [],
    };
  }

  const defaultIds = new Set(
    candidates.filter((c) => c.value && c.defaultSelected).map((c) => c.id)
  );

  let selected = populated.filter((item) => defaultIds.has(item.id));
  if (selected.length === 0) {
    selected = populated.slice(0, 4);
  }
  const selectedIdSet = new Set(selected.map((item) => item.id));
  const available = populated.filter((item) => !selectedIdSet.has(item.id));

  return { selected, available };
}

function CompositeSlotImage({ slot, fixedRatio = null, className = '' }) {
  const boxRef = useRef(null);
  const [ratio, setRatio] = useState(fixedRatio || 1);

  useEffect(() => {
    if (fixedRatio !== null) {
      setRatio(fixedRatio);
      return;
    }
    const el = boxRef.current;
    if (!el) return;

    const updateRatio = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setRatio(width / EDITOR_FRAME_WIDTH);
      }
    };

    updateRatio();
    const observer = new ResizeObserver(updateRatio);
    observer.observe(el);
    return () => observer.disconnect();
  }, [fixedRatio]);

  if (!slot?.imageUrl) return null;

  const tx = (slot.offsetX || 0) * ratio;
  const ty = (slot.offsetY || 0) * ratio;
  const sx = (slot.zoom || 1) * (slot.flipX ? -1 : 1);
  const sy = (slot.zoom || 1) * (slot.flipY ? -1 : 1);
  const rot = slot.rotation || 0;

  return (
    <div ref={boxRef} className={`w-full h-full overflow-hidden ${className}`}>
      <img
        src={slot.imageUrl}
        alt={slot.label || 'Slot do composite'}
        draggable={false}
        onDragStart={(e) => e.preventDefault()}
        className="w-full h-full object-cover object-center select-none pointer-events-none will-change-transform"
        style={{
          transform: `translate(${tx}px, ${ty}px) scale(${sx}, ${sy}) rotate(${rot}deg)`,
          transformOrigin: 'center center',
        }}
      />
    </div>
  );
}

export default function CompoMakeEditor({ talents = [] }) {
  const location = useLocation();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const jsonInputRef = useRef(null);
  const canvasFrameRef = useRef(null);
  const createdObjectUrlsRef = useRef([]);
  const hydratedTalentKeyRef = useRef(null);

  const [switchedContext, setSwitchedContext] = useState(null);
  const [isSwitchModalOpen, setIsSwitchModalOpen] = useState(false);

  const activeTalent = useMemo(() => {
    const requested = switchedContext?.talent || location.state?.talent || null;
    if (requested?.id) {
      const liveMatch = talents.find((t) => t.id === requested.id);
      if (liveMatch) return liveMatch;
      return requested;
    }
    if (requested) {
      const reqName = String(
        requested.stageName || requested.name || requested.fullName || ''
      )
        .trim()
        .toLowerCase();
      if (reqName) {
        const nameMatch = talents.find(
          (t) =>
            String(t.stageName || t.fullName || '')
              .trim()
              .toLowerCase() === reqName
        );
        if (nameMatch) return nameMatch;
      }
      return requested;
    }
    return talents[0] || null;
  }, [switchedContext, location.state, talents]);

  const savedTalentComposite =
    activeTalent?.compositeData || activeTalent?.lastComposite || null;

  const designTemplate =
    switchedContext?.designTemplate ||
    location.state?.designTemplate ||
    savedTalentComposite?.designTemplate ||
    COMPOMAKE_DESIGNS[0];

  const talentDisplayName = getTalentDisplayName(activeTalent);
  const talentAgencyLabel = `${activeTalent?.officeName || 'ÉVORA'} ${
    activeTalent?.officeSubtitle || 'MODELS'
  }`.trim();
  const photoPool = useMemo(
    () => collectTalentPhotoPool(activeTalent),
    [activeTalent]
  );

  const [slots, setSlots] = useState(() =>
    Array.from({ length: 5 }, (_, idx) => createDefaultSlot(idx))
  );
  const [activeSlotIndex, setActiveSlotIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef(null);

  const [infoPreset, setInfoPreset] = useState('editorial');
  const [selectedAttrs, setSelectedAttrs] = useState([]);
  const [availableAttrs, setAvailableAttrs] = useState([]);
  const [showAgencyContact, setShowAgencyContact] = useState(true);

  const [toast, setToast] = useState(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingPola, setIsSavingPola] = useState(false);
  const [exportBusyKey, setExportBusyKey] = useState('');
  const [savedCompositeUrl, setSavedCompositeUrl] = useState('');
  const [isCompositeDirty, setIsCompositeDirty] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [pendingShareLink, setPendingShareLink] = useState(null);

  const showToast = useCallback((title, subtitle, tone = 'success') => {
    setToast({ title, subtitle, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.title === title ? null : curr));
    }, 4500);
  }, []);

  // Revoga object URLs ao desmontar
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

  // Hidrata os 5 slots, atributos e configurações apenas quando o talento ativo muda
  useEffect(() => {
    const key = activeTalent
      ? `${activeTalent.id || ''}:${activeTalent.stageName || activeTalent.name || ''}`
      : 'empty';

    if (hydratedTalentKeyRef.current === key) return;
    hydratedTalentKeyRef.current = key;

    const saved = activeTalent?.compositeData || activeTalent?.lastComposite;
    const initialContactFlag =
      switchedContext?.showEmailInCard ??
      location.state?.showEmailInCard ??
      saved?.showAgencyContact ??
      saved?.showEmailInCard ??
      true;
    setShowAgencyContact(Boolean(initialContactFlag));
    setSavedCompositeUrl(
      activeTalent?.compositeImageUrl || saved?.compositeImageUrl || ''
    );
    setIsCompositeDirty(false);
    setPendingShareLink(null);

    if (saved && Array.isArray(saved.slots) && saved.slots.length === 5) {
      setSlots(
        saved.slots.map((s, idx) => ({
          ...createDefaultSlot(idx),
          ...s,
          localFile: null,
        }))
      );
      if (saved.infoPreset) {
        setInfoPreset(saved.infoPreset);
      }
      if (Array.isArray(saved.selectedSpecs) && saved.selectedSpecs.length > 0) {
        const { selected: baseSel, available: baseAvail } =
          extractTalentSpecs(activeTalent);
        const allPool = [...baseSel, ...baseAvail];
        const savedIds = new Set(saved.selectedSpecs.map((item) => item.id));
        const matchedSelected = saved.selectedSpecs.map((item) => {
          const fresh = allPool.find((p) => p.id === item.id);
          return fresh || item;
        });
        const remaining = allPool.filter((item) => !savedIds.has(item.id));
        setSelectedAttrs(matchedSelected);
        setAvailableAttrs(remaining);
      } else {
        const specs = extractTalentSpecs(activeTalent);
        setSelectedAttrs(specs.selected);
        setAvailableAttrs(specs.available);
      }
      setActiveSlotIndex(0);
      return;
    }

    const pool = collectTalentPhotoPool(activeTalent);
    setSlots(
      Array.from({ length: 5 }, (_, idx) =>
        createDefaultSlot(idx, pool[idx] || null)
      )
    );
    const specs = extractTalentSpecs(activeTalent);
    setSelectedAttrs(specs.selected);
    setAvailableAttrs(specs.available);
    setActiveSlotIndex(0);
  }, [activeTalent, location.state, switchedContext]);

  const activeSlot = slots[activeSlotIndex] || slots[0];

  const updateActiveSlot = useCallback(
    (updater) => {
      setSlots((prev) =>
        prev.map((slot, idx) => {
          if (idx !== activeSlotIndex) return slot;
          const patch = typeof updater === 'function' ? updater(slot) : updater;
          return { ...slot, ...patch };
        })
      );
      setIsCompositeDirty(true);
    },
    [activeSlotIndex]
  );

  // Wheel zoom non-passive listener no canvas editor
  useEffect(() => {
    const frameEl = canvasFrameRef.current;
    if (!frameEl) return;

    const handleWheel = (e) => {
      if (!activeSlot?.imageUrl) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      updateActiveSlot((slot) => ({
        zoom: Number(
          Math.min(3.0, Math.max(0.5, (slot.zoom || 1) + delta)).toFixed(2)
        ),
      }));
    };

    frameEl.addEventListener('wheel', handleWheel, { passive: false });
    return () => frameEl.removeEventListener('wheel', handleWheel);
  }, [activeSlot?.imageUrl, updateActiveSlot]);

  const handlePointerDown = (e) => {
    if (!activeSlot?.imageUrl) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if unsupported
    }
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: activeSlot.offsetX || 0,
      origOffsetY: activeSlot.offsetY || 0,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    updateActiveSlot({
      offsetX: Math.round(drag.origOffsetX + dx),
      offsetY: Math.round(drag.origOffsetY + dy),
    });
  };

  const handlePointerUp = (e) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    dragStateRef.current = null;
    setIsDragging(false);
  };

  const handleResetTransform = () => {
    updateActiveSlot({
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
      flipX: false,
      flipY: false,
    });
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    createdObjectUrlsRef.current.push(objectUrl);
    updateActiveSlot({
      imageUrl: objectUrl,
      localFile: file,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
      flipX: false,
      flipY: false,
    });
    e.target.value = '';
  };

  const handleAssignGalleryPhoto = (url) => {
    updateActiveSlot({
      imageUrl: url,
      localFile: null,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
      flipX: false,
      flipY: false,
    });
  };

  const handleClearSlot = (index, e) => {
    if (e) e.stopPropagation();
    setSlots((prev) =>
      prev.map((slot, idx) =>
        idx === index ? createDefaultSlot(idx, null) : slot
      )
    );
    setIsCompositeDirty(true);
  };

  const handleApplySlot = () => {
    const nextEmptyIdx = slots.findIndex(
      (s, idx) => idx !== activeSlotIndex && !s.imageUrl
    );
    showToast(
      `Enquadramento aplicado (${activeSlot.label})`,
      nextEmptyIdx !== -1
        ? `Avançando para o próximo slot vazio (${slots[nextEmptyIdx].label}).`
        : 'Todos os ajustes deste slot foram confirmados.'
    );
    if (nextEmptyIdx !== -1) {
      setActiveSlotIndex(nextEmptyIdx);
    }
  };

  const moveToAvailable = (attr) => {
    setSelectedAttrs((prev) => prev.filter((item) => item.id !== attr.id));
    setAvailableAttrs((prev) => [...prev, attr]);
    setIsCompositeDirty(true);
  };

  const moveToSelected = (attr) => {
    setAvailableAttrs((prev) => prev.filter((item) => item.id !== attr.id));
    setSelectedAttrs((prev) => [...prev, attr]);
    setIsCompositeDirty(true);
  };

  const handleToggleAgencyContact = () => {
    setShowAgencyContact((prev) => !prev);
    setIsCompositeDirty(true);
  };

  const handleSwitchTalent = (payload) => {
    hydratedTalentKeyRef.current = null;
    setSwitchedContext(payload);
    showToast(
      'Talento carregado no CompoMake',
      `${getTalentDisplayName(payload.talent)} selecionado para edição.`
    );
  };

  const buildExportOptions = useCallback(
    (overrideSlots = slots) => ({
      slots: overrideSlots,
      talentName: talentDisplayName,
      category: activeTalent?.category || 'Modelo',
      officeName: activeTalent?.officeName || 'ÉVORA',
      officeSubtitle: activeTalent?.officeSubtitle || 'MODELS',
      selectedSpecs: selectedAttrs,
      showAgencyContact,
    }),
    [slots, talentDisplayName, activeTalent, selectedAttrs, showAgencyContact]
  );

  const persistAndUploadComposite = async ({ saveToCuratedPolas = false } = {}) => {
    // 1. Sobe para o R2/Cloudinary qualquer imagem local recém-importada nos slots
    const persistedSlots = await Promise.all(
      slots.map(async (slot) => {
        let finalUrl = slot.imageUrl;
        if (slot.localFile instanceof File) {
          finalUrl = await uploadImageToCloudinary(slot.localFile, 'talents');
        }
        return {
          id: slot.id,
          index: slot.index,
          label: slot.label,
          imageUrl: finalUrl || null,
          zoom: slot.zoom ?? 1,
          offsetX: slot.offsetX ?? 0,
          offsetY: slot.offsetY ?? 0,
          rotation: slot.rotation ?? 0,
          flipX: Boolean(slot.flipX),
          flipY: Boolean(slot.flipY),
        };
      })
    );

    setSlots(
      persistedSlots.map((s) => ({
        ...s,
        localFile: null,
      }))
    );

    // 2. Renderiza o composite em alta resolução e envia o PNG gerado para o R2/Cloudinary
    const spreadCanvas = await renderCompositeToCanvas({
      ...buildExportOptions(persistedSlots),
      mode: 'spread',
    });
    const safeName = sanitizeFileName(talentDisplayName);
    const compositePngFile = await canvasToFile(
      spreadCanvas,
      `Composite_${safeName}_EvoraModels.png`,
      'image/png',
      0.96
    );
    const compositeImageUrl = await uploadImageToCloudinary(
      compositePngFile,
      saveToCuratedPolas ? 'polas' : 'composites'
    );

    const nowIso = new Date().toISOString();
    const filledCount = persistedSlots.filter((s) => Boolean(s.imageUrl)).length;

    const compositeData = {
      version: 1,
      designTemplate,
      infoPreset,
      showAgencyContact,
      compositeImageUrl,
      slots: persistedSlots,
      selectedSpecs: selectedAttrs,
      updatedAtIso: nowIso,
    };

    if (activeTalent?.id) {
      const existingCompo = Array.isArray(activeTalent.overview?.compo)
        ? activeTalent.overview.compo
        : [];
      const newCompoEntry = {
        id: `compo-${Date.now()}`,
        title: `Composite — ${talentDisplayName}`,
        subtitle: `${designTemplate} • ${filledCount}/5 fotos`,
        url: compositeImageUrl,
        status: 'Salvo',
        updatedAtIso: nowIso,
      };
      const nextCompoList = [
        newCompoEntry,
        ...existingCompo.filter(
          (item) => item?.id !== newCompoEntry.id && item?.url !== compositeImageUrl
        ),
      ].slice(0, 12);

      const existingGalleryUrls = Array.isArray(activeTalent.galleryUrls)
        ? activeTalent.galleryUrls.filter(Boolean)
        : [];
      const nextGalleryUrls = existingGalleryUrls.includes(compositeImageUrl)
        ? existingGalleryUrls
        : [compositeImageUrl, ...existingGalleryUrls];

      const existingGalleryMedia = Array.isArray(activeTalent.galleryMedia)
        ? activeTalent.galleryMedia
        : [];
      const hasMediaEntry = existingGalleryMedia.some(
        (m) => m?.url === compositeImageUrl
      );
      const nextGalleryMedia = hasMediaEntry
        ? existingGalleryMedia
        : [
            {
              id: newCompoEntry.id,
              name: `Composite_${safeName}_EvoraModels.png`,
              category: 'Composite',
              sizeKB: Math.round(compositePngFile.size / 1024),
              mimeType: 'image/png',
              url: compositeImageUrl,
            },
            ...existingGalleryMedia,
          ];

      const updatePayload = {
        compositeImageUrl,
        compositeData,
        lastComposite: compositeData,
        'overview.compo': nextCompoList,
        galleryUrls: nextGalleryUrls,
        galleryMedia: nextGalleryMedia,
      };

      if (saveToCuratedPolas) {
        const existingCurated = Array.isArray(activeTalent.curatedPolas)
          ? activeTalent.curatedPolas
          : [];
        const alreadyInCurated = existingCurated.some((entry) => {
          const u =
            typeof entry === 'string' ? entry.trim() : entry?.url?.trim();
          return u === compositeImageUrl;
        });
        updatePayload.curatedPolas = alreadyInCurated
          ? existingCurated
          : [
              ...existingCurated,
              {
                url: compositeImageUrl,
                source: 'compomake',
                createdAt: nowIso,
              },
            ];
      }

      await updateTalent(activeTalent.id, updatePayload);
    }

    setSavedCompositeUrl(compositeImageUrl);
    setIsCompositeDirty(false);
    return { compositeImageUrl, compositeData, filledCount };
  };

  const handleSaveComposite = async () => {
    if (isSaving || isSavingPola) return;
    setIsSaving(true);

    try {
      const { filledCount } = await persistAndUploadComposite();

      if (activeTalent?.id) {
        showToast(
          'Composite salvo no perfil!',
          `Card de ${talentDisplayName} exportado e salvo (${filledCount}/5 fotos).`
        );
      } else {
        showToast(
          'Composite hospedado no Cloudinary!',
          'Selecione um talento do Firestore para vincular o card ao perfil.'
        );
      }

      setIsPreviewModalOpen(false);
    } catch (error) {
      console.error('Erro ao salvar composite:', error);
      showToast(
        'Erro ao salvar composite',
        error?.message || 'Não foi possível concluir o salvamento.',
        'error'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveToCuratedPolas = async () => {
    if (isSaving || isSavingPola) return;
    if (!activeTalent?.id) {
      showToast(
        'Selecione um talento',
        'Abra ou selecione um talento do Firestore para salvar em Polas Oficiais.',
        'error'
      );
      return;
    }

    setIsSavingPola(true);
    try {
      await persistAndUploadComposite({ saveToCuratedPolas: true });
      showToast(
        'Salvo em Polas Oficiais!',
        `Imagem de ${talentDisplayName} adicionada diretamente na aba Polas.`
      );
      setIsPreviewModalOpen(false);
    } catch (error) {
      console.error('Erro ao salvar em Polas Oficiais:', error);
      showToast(
        'Erro ao salvar em Polas',
        error?.message || 'Não foi possível adicionar à aba Polas.',
        'error'
      );
    } finally {
      setIsSavingPola(false);
    }
  };

  const ensureHostedCompositeUrl = async () => {
    const hasLocalFiles = slots.some((s) => s.localFile instanceof File);
    if (savedCompositeUrl && !isCompositeDirty && !hasLocalFiles) {
      return savedCompositeUrl;
    }
    const { compositeImageUrl } = await persistAndUploadComposite();
    return compositeImageUrl;
  };

  const handleDownloadAction = async (kind) => {
    if (exportBusyKey) return;
    setExportBusyKey(kind);
    try {
      const opts = buildExportOptions();
      if (kind === 'png') {
        const filename = await downloadCompositeSpreadPng(opts);
        showToast('PNG exportado!', `Download iniciado: ${filename}`);
      } else if (kind === 'split') {
        await downloadCompositeFrontAndBackPngs(opts);
        showToast(
          'Frente e Verso exportados!',
          'Os 2 arquivos PNG foram baixados em alta resolução.'
        );
      } else if (kind === 'pdf') {
        const filename = await downloadCompositePdf(opts);
        showToast(
          'PDF Editorial gerado!',
          `Arquivo "${filename}" (2 páginas) baixado.`
        );
      }
    } catch (error) {
      console.error('Erro ao exportar composite:', error);
      showToast(
        'Erro ao exportar arquivo',
        error?.message || 'Verifique se as fotos estão acessíveis.',
        'error'
      );
    } finally {
      setExportBusyKey('');
    }
  };

  const handleExportPresetJson = () => {
    const filename = exportLayoutPresetJson(
      {
        version: 1,
        talentName: talentDisplayName,
        designTemplate,
        infoPreset,
        showAgencyContact,
        slots: slots.map(({ localFile: _f, ...rest }) => rest),
        selectedSpecs: selectedAttrs,
      },
      talentDisplayName
    );
    showToast('Layout exportado!', `Preset salvo em ${filename}`);
  };

  const handleImportLayoutJson = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed?.slots) || parsed.slots.length !== 5) {
        throw new Error('Arquivo JSON inválido: os 5 slots não foram encontrados.');
      }
      setSlots(
        parsed.slots.map((s, idx) => ({
          ...createDefaultSlot(idx),
          ...s,
          localFile: null,
        }))
      );
      if (typeof parsed.showAgencyContact === 'boolean') {
        setShowAgencyContact(parsed.showAgencyContact);
      }
      if (parsed.infoPreset) {
        setInfoPreset(parsed.infoPreset);
      }
      if (Array.isArray(parsed.selectedSpecs) && parsed.selectedSpecs.length > 0) {
        const { selected: baseSel, available: baseAvail } =
          extractTalentSpecs(activeTalent);
        const allPool = [...baseSel, ...baseAvail];
        const importedIds = new Set(parsed.selectedSpecs.map((i) => i.id));
        setSelectedAttrs(parsed.selectedSpecs);
        setAvailableAttrs(allPool.filter((i) => !importedIds.has(i.id)));
      }
      setIsCompositeDirty(true);
      showToast(
        'Layout JSON importado!',
        'Os 5 slots e ajustes foram restaurados no estúdio.'
      );
    } catch (error) {
      showToast(
        'Falha ao importar JSON',
        error?.message || 'O arquivo selecionado não é um layout válido.',
        'error'
      );
    }
  };

  const buildSharePresentationText = (hostedUrl) => {
    const specsLine = selectedAttrs
      .slice(0, 6)
      .map((a) => `${a.label}: ${a.value}`)
      .join(' • ');
    const lines = [
      `✨ *${talentDisplayName}* — ${AGENCY_CONTACT.brand}`,
      specsLine ? `📏 ${specsLine}` : '',
      '',
      `📎 Composite em alta resolução:`,
      hostedUrl,
      '',
      `— ${AGENCY_CONTACT.brand}`,
      `Instagram: ${AGENCY_CONTACT.instagram} | WhatsApp: ${AGENCY_CONTACT.phone} | E-mail: ${AGENCY_CONTACT.email}`,
    ].filter((l) => l !== '');
    return lines.join('\n');
  };

  const handleShareWhatsApp = async () => {
    if (exportBusyKey) return;
    setExportBusyKey('whatsapp');
    setPendingShareLink(null);
    try {
      const url = await ensureHostedCompositeUrl();
      const message = buildSharePresentationText(url);
      const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
      const win = window.open(waUrl, '_blank', 'noopener,noreferrer');
      if (!win) {
        setPendingShareLink({ label: 'Abrir WhatsApp Web', url: waUrl });
      }
      showToast(
        'Pronto para enviar via WhatsApp!',
        'Link do composite gerado e mensagem preenchida.'
      );
    } catch (error) {
      showToast(
        'Erro ao preparar WhatsApp',
        error?.message || 'Não foi possível hospedar o composite.',
        'error'
      );
    } finally {
      setExportBusyKey('');
    }
  };

  const handleShareEmail = async () => {
    if (exportBusyKey) return;
    setExportBusyKey('email');
    setPendingShareLink(null);
    try {
      const url = await ensureHostedCompositeUrl();
      const subject = `Composite — ${talentDisplayName} | Évora Models`;
      const specsText = selectedAttrs
        .map((a) => `${a.label}: ${a.value}`)
        .join(' | ');
      const body = [
        'Olá,',
        '',
        `Segue o composite atualizado de ${talentDisplayName} (${AGENCY_CONTACT.brand}):`,
        specsText ? `\nMedidas: ${specsText}` : '',
        `\nLink do Composite (Alta Resolução):\n${url}`,
        '\nFicamos à disposição para disponibilidade, orçamento e booking.',
        '\nAtenciosamente,',
        AGENCY_CONTACT.brand,
        `Instagram: ${AGENCY_CONTACT.instagram}`,
        `WhatsApp / Telefone: ${AGENCY_CONTACT.phone}`,
        `E-mail: ${AGENCY_CONTACT.email}`,
      ]
        .filter(Boolean)
        .join('\n');

      const mailtoUrl = `mailto:?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoUrl;
      setPendingShareLink({ label: 'Abrir cliente de E-mail', url: mailtoUrl });
    } catch (error) {
      showToast(
        'Erro ao preparar E-mail',
        error?.message || 'Não foi possível hospedar o composite.',
        'error'
      );
    } finally {
      setExportBusyKey('');
    }
  };

  const handleCopyCompositeLink = async () => {
    if (exportBusyKey) return;
    setExportBusyKey('copy');
    try {
      const url = await ensureHostedCompositeUrl();
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
      showToast('Link copiado!', 'URL do composite copiada para a área de transferência.');
    } catch (error) {
      showToast(
        'Erro ao copiar link',
        error?.message || 'Não foi possível copiar o link.',
        'error'
      );
    } finally {
      setExportBusyKey('');
    }
  };

  const handleNativeShare = async () => {
    if (exportBusyKey || typeof navigator === 'undefined' || !navigator.share) {
      return;
    }
    setExportBusyKey('native');
    try {
      const spreadCanvas = await renderCompositeToCanvas({
        ...buildExportOptions(),
        mode: 'spread',
      });
      const safeName = sanitizeFileName(talentDisplayName);
      const pngFile = await canvasToFile(
        spreadCanvas,
        `Composite_${safeName}_EvoraModels.png`,
        'image/png',
        0.95
      );
      const shareTitle = `Composite — ${talentDisplayName} | ${AGENCY_CONTACT.brand}`;
      const shareText = `${talentDisplayName} • ${AGENCY_CONTACT.formattedLine}`;

      if (navigator.canShare && navigator.canShare({ files: [pngFile] })) {
        await navigator.share({
          files: [pngFile],
          title: shareTitle,
          text: shareText,
        });
      } else {
        const url = await ensureHostedCompositeUrl();
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url,
        });
      }
    } catch (error) {
      if (error?.name !== 'AbortError') {
        showToast(
          'Erro ao compartilhar',
          error?.message || 'Não foi possível concluir o compartilhamento nativo.',
          'error'
        );
      }
    } finally {
      setExportBusyKey('');
    }
  };

  const supportsNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const filledCount = slots.filter((s) => Boolean(s.imageUrl)).length;
  const zoomPercent = Math.round((activeSlot?.zoom || 1) * 100);
  const backColumns = useMemo(
    () => buildBackMeasurementColumns(selectedAttrs),
    [selectedAttrs]
  );

  return (
    <div className="w-full pb-16">
      {/* Toast Flutuante */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 max-w-md bg-[#141417] text-[#F4F4F5] px-4 py-3.5 rounded-xl shadow-2xl border flex items-start gap-3 animate-in fade-in slide-in-from-bottom-3 duration-150 ${
            toast.tone === 'error'
              ? 'border-red-500/40'
              : 'border-emerald-500/30'
          }`}
        >
          <CheckCircle2
            className={`w-5 h-5 shrink-0 mt-0.5 ${
              toast.tone === 'error' ? 'text-red-400' : 'text-emerald-400'
            }`}
          />
          <div className="flex-1 text-xs">
            <p className="font-semibold text-[#F4F4F5]">{toast.title}</p>
            <p className="text-[#A1A1AA] mt-0.5 leading-relaxed">
              {toast.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[#A1A1AA] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* CABEÇALHO EDITORIAL (Zero Button Fatigue, sem breadcrumb legado) */}
      <header className="mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-[#27272A]">
        <div className="flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            onClick={() => navigate('/talentos')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar</span>
          </button>

          <div className="border-l-2 border-white pl-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#F4F4F5] tracking-tight leading-none">
                CompoMake
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#141417] border border-[#27272A] text-xs font-medium text-[#F4F4F5]">
                {talentDisplayName}
              </span>
              <button
                type="button"
                onClick={() => setIsSwitchModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-transparent hover:bg-[#27272A]/60 border border-[#27272A] text-[11px] font-medium text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors cursor-pointer"
              >
                <Users className="w-3 h-3" />
                <span>Trocar talento</span>
              </button>
            </div>
            <p className="text-xs text-[#A1A1AA] mt-1.5">
              {designTemplate} • {talentAgencyLabel}
            </p>
          </div>
        </div>

        {/* Ações do Cabeçalho (Máx 1 CTA sólido branco) */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/talentos')}
            className="px-4 py-2 bg-transparent hover:bg-[#27272A]/60 border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] text-xs font-medium rounded-xl transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={() => setIsPreviewModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-transparent hover:bg-[#27272A]/60 border border-[#27272A] text-[#F4F4F5] text-xs font-medium rounded-xl transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Pré-visualizar</span>
          </button>

          <button
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-transparent hover:bg-[#27272A]/60 border border-[#27272A] text-[#F4F4F5] text-xs font-medium rounded-xl transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Exportar / Enviar</span>
          </button>

          <button
            type="button"
            disabled={isSaving || isSavingPola}
            onClick={handleSaveToCuratedPolas}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-transparent hover:bg-[#27272A]/60 disabled:opacity-60 border border-[#27272A] text-[#F4F4F5] text-xs font-medium rounded-xl transition-colors cursor-pointer"
          >
            {isSavingPola ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#A1A1AA]" />
            ) : (
              <Camera className="w-3.5 h-3.5 text-[#A1A1AA]" />
            )}
            <span>{isSavingPola ? 'Salvando...' : 'Salvar em Polas'}</span>
          </button>

          <button
            type="button"
            disabled={isSaving || isSavingPola}
            onClick={handleSaveComposite}
            className="inline-flex items-center gap-2 px-5 py-2 bg-[#FAFAFA] hover:bg-zinc-200 disabled:opacity-60 active:scale-[0.99] text-[#09090B] text-xs font-semibold rounded-xl transition-all cursor-pointer"
          >
            {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isSaving ? 'Salvando...' : 'Salvar Composite'}</span>
          </button>
        </div>
      </header>

      {/* LAYOUT PRINCIPAL EM DUAS COLUNAS */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* COLUNA ESQUERDA (7 colunas): Editor Interativo + Toolbar + Galeria do Talento */}
        <div className="xl:col-span-7 space-y-4">
          {/* Card do Canvas Editor */}
          <div className="bg-[#141417] border border-[#27272A] rounded-2xl p-4 sm:p-5 space-y-4">
            {/* Barra do Slot Ativo */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#27272A]">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-[#09090B] border border-[#27272A] text-xs font-semibold text-[#F4F4F5]">
                  Editando: {activeSlot.label}
                </span>
                <span className="text-xs text-[#A1A1AA] tabular-nums">
                  Zoom {zoomPercent}%
                </span>
                {(activeSlot.offsetX !== 0 || activeSlot.offsetY !== 0) && (
                  <span className="text-[11px] text-zinc-400 tabular-nums hidden sm:inline">
                    • Posição ({activeSlot.offsetX}px, {activeSlot.offsetY}px)
                  </span>
                )}
              </div>

              {activeSlot.imageUrl && (
                <button
                  type="button"
                  onClick={() => handleClearSlot(activeSlotIndex)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-transparent hover:bg-red-500/10 border border-[#27272A] hover:border-red-500/30 text-[11px] font-medium text-[#A1A1AA] hover:text-red-400 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remover foto</span>
                </button>
              )}
            </div>

            {/* Palco Escuro do Estúdio */}
            <div className="bg-[#09090B] border border-[#27272A] rounded-xl py-6 px-4 flex flex-col items-center justify-center relative overflow-hidden">
              {/* Moldura Fixa 3:4 do Slot Ativo */}
              <div
                ref={canvasFrameRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onClick={() => {
                  if (!activeSlot.imageUrl) {
                    fileInputRef.current?.click();
                  }
                }}
                className={`relative w-[280px] aspect-[3/4] rounded-xl overflow-hidden border bg-[#141417] select-none touch-none transition-colors ${
                  activeSlot.imageUrl
                    ? isDragging
                      ? 'border-white cursor-grabbing shadow-2xl'
                      : 'border-zinc-500 cursor-grab shadow-xl'
                    : 'border-dashed border-[#27272A] hover:border-zinc-500 cursor-pointer flex items-center justify-center'
                }`}
              >
                {activeSlot.imageUrl ? (
                  <>
                    <CompositeSlotImage slot={activeSlot} fixedRatio={1} />

                    {/* Grade sutil de Regra dos Terços (pointer-events-none) */}
                    <div className="absolute inset-0 pointer-events-none">
                      <div className="w-full h-full grid grid-cols-3 grid-rows-3">
                        <div className="border-r border-b border-white/[0.08]" />
                        <div className="border-r border-b border-white/[0.08]" />
                        <div className="border-b border-white/[0.08]" />
                        <div className="border-r border-b border-white/[0.08]" />
                        <div className="border-r border-b border-white/[0.08]" />
                        <div className="border-b border-white/[0.08]" />
                        <div className="border-r border-white/[0.08]" />
                        <div className="border-r border-white/[0.08]" />
                        <div />
                      </div>
                      <span className="w-2.5 h-2.5 border-t-2 border-l-2 border-white/60 absolute top-2 left-2" />
                      <span className="w-2.5 h-2.5 border-t-2 border-r-2 border-white/60 absolute top-2 right-2" />
                      <span className="w-2.5 h-2.5 border-b-2 border-l-2 border-white/60 absolute bottom-2 left-2" />
                      <span className="w-2.5 h-2.5 border-b-2 border-r-2 border-white/60 absolute bottom-2 right-2" />
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-center space-y-2.5">
                    <div className="w-11 h-11 rounded-full bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#F4F4F5]">
                      <Upload className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#F4F4F5]">
                        Importar foto para {activeSlot.label}
                      </p>
                      <p className="text-[11px] text-[#A1A1AA] mt-1">
                        Clique aqui ou escolha na galeria do talento abaixo
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Controle Deslizante de Zoom */}
              <div className="w-full max-w-[280px] mt-4 flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={!activeSlot.imageUrl}
                  onClick={() =>
                    updateActiveSlot((s) => ({
                      zoom: Number(Math.max(0.5, (s.zoom || 1) - 0.1).toFixed(2)),
                    }))
                  }
                  title="Diminuir zoom"
                  className="p-1.5 rounded-lg bg-[#141417] border border-[#27272A] text-[#A1A1AA] hover:text-white disabled:opacity-40 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>

                <input
                  type="range"
                  min={0.5}
                  max={3}
                  step={0.05}
                  disabled={!activeSlot.imageUrl}
                  value={activeSlot.zoom || 1}
                  onChange={(e) =>
                    updateActiveSlot({ zoom: Number(e.target.value) })
                  }
                  aria-label="Zoom da foto"
                  className="flex-1 h-1.5 bg-[#27272A] rounded-lg appearance-none cursor-pointer accent-[#FAFAFA] disabled:opacity-40"
                />

                <button
                  type="button"
                  disabled={!activeSlot.imageUrl}
                  onClick={() =>
                    updateActiveSlot((s) => ({
                      zoom: Number(Math.min(3.0, (s.zoom || 1) + 0.1).toFixed(2)),
                    }))
                  }
                  title="Aumentar zoom"
                  className="p-1.5 rounded-lg bg-[#141417] border border-[#27272A] text-[#A1A1AA] hover:text-white disabled:opacity-40 cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[10px] text-[#A1A1AA] mt-2">
                {activeSlot.imageUrl
                  ? 'Arraste a foto para reposicionar • Use o scroll do mouse para ajustar o zoom'
                  : 'Aceita JPG, PNG e WebP em alta resolução'}
              </p>
            </div>

            {/* Toolbar de Transformação (Sem botões sólidos brancos — zero poluição) */}
            <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {/* Zoom */}
                <button
                  type="button"
                  disabled={!activeSlot.imageUrl}
                  onClick={() =>
                    updateActiveSlot((s) => ({
                      zoom: Number(Math.min(3.0, (s.zoom || 1) + 0.1).toFixed(2)),
                    }))
                  }
                  title="Aumentar zoom (+0.1)"
                  className="p-2 rounded-lg bg-[#141417] border border-[#27272A] hover:border-zinc-500 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!activeSlot.imageUrl}
                  onClick={() =>
                    updateActiveSlot((s) => ({
                      zoom: Number(Math.max(0.5, (s.zoom || 1) - 0.1).toFixed(2)),
                    }))
                  }
                  title="Diminuir zoom (-0.1)"
                  className="p-2 rounded-lg bg-[#141417] border border-[#27272A] hover:border-zinc-500 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>

                <span className="h-5 w-px bg-[#27272A] mx-0.5" />

                {/* Setas de Nudge (±10px) */}
                <button
                  type="button"
                  disabled={!activeSlot.imageUrl}
                  onClick={() =>
                    updateActiveSlot((s) => ({ offsetX: (s.offsetX || 0) - 10 }))
                  }
                  title="Mover esquerda (-10px)"
                  className="p-2 rounded-lg bg-[#141417] border border-[#27272A] hover:border-zinc-500 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!activeSlot.imageUrl}
                  onClick={() =>
                    updateActiveSlot((s) => ({ offsetX: (s.offsetX || 0) + 10 }))
                  }
                  title="Mover direita (+10px)"
                  className="p-2 rounded-lg bg-[#141417] border border-[#27272A] hover:border-zinc-500 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!activeSlot.imageUrl}
                  onClick={() =>
                    updateActiveSlot((s) => ({ offsetY: (s.offsetY || 0) - 10 }))
                  }
                  title="Mover cima (-10px)"
                  className="p-2 rounded-lg bg-[#141417] border border-[#27272A] hover:border-zinc-500 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!activeSlot.imageUrl}
                  onClick={() =>
                    updateActiveSlot((s) => ({ offsetY: (s.offsetY || 0) + 10 }))
                  }
                  title="Mover baixo (+10px)"
                  className="p-2 rounded-lg bg-[#141417] border border-[#27272A] hover:border-zinc-500 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>

                <span className="h-5 w-px bg-[#27272A] mx-0.5" />

                {/* Rotação ±90° */}
                <button
                  type="button"
                  disabled={!activeSlot.imageUrl}
                  onClick={() =>
                    updateActiveSlot((s) => ({
                      rotation: ((s.rotation || 0) - 90) % 360,
                    }))
                  }
                  title="Girar -90°"
                  className="p-2 rounded-lg bg-[#141417] border border-[#27272A] hover:border-zinc-500 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!activeSlot.imageUrl}
                  onClick={() =>
                    updateActiveSlot((s) => ({
                      rotation: ((s.rotation || 0) + 90) % 360,
                    }))
                  }
                  title="Girar +90°"
                  className="p-2 rounded-lg bg-[#141417] border border-[#27272A] hover:border-zinc-500 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>

                {/* Espelhar H / V */}
                <button
                  type="button"
                  disabled={!activeSlot.imageUrl}
                  onClick={() =>
                    updateActiveSlot((s) => ({ flipX: !s.flipX }))
                  }
                  title="Espelhar horizontalmente"
                  className={`p-2 rounded-lg border transition-colors cursor-pointer disabled:opacity-40 ${
                    activeSlot.flipX
                      ? 'bg-[#27272A] border-zinc-400 text-white'
                      : 'bg-[#141417] border-[#27272A] hover:border-zinc-500 text-zinc-300 hover:text-white'
                  }`}
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!activeSlot.imageUrl}
                  onClick={() =>
                    updateActiveSlot((s) => ({ flipY: !s.flipY }))
                  }
                  title="Espelhar verticalmente"
                  className={`p-2 rounded-lg border transition-colors cursor-pointer disabled:opacity-40 ${
                    activeSlot.flipY
                      ? 'bg-[#27272A] border-zinc-400 text-white'
                      : 'bg-[#141417] border-[#27272A] hover:border-zinc-500 text-zinc-300 hover:text-white'
                  }`}
                >
                  <FlipVertical2 className="w-3.5 h-3.5" />
                </button>

                {/* Resetar */}
                <button
                  type="button"
                  disabled={!activeSlot.imageUrl}
                  onClick={handleResetTransform}
                  title="Resetar enquadramento"
                  className="p-2 rounded-lg bg-[#141417] border border-[#27272A] hover:border-zinc-500 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Ações Outline à direita da Toolbar */}
              <div className="flex items-center gap-2 ml-auto">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImportFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-transparent hover:bg-[#27272A]/60 border border-[#27272A] hover:border-zinc-500 text-xs font-medium text-[#F4F4F5] transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-[#A1A1AA]" />
                  <span>Importar foto</span>
                </button>

                <button
                  type="button"
                  disabled={!activeSlot.imageUrl}
                  onClick={handleApplySlot}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141417] hover:bg-[#27272A]/70 border border-[#27272A] hover:border-zinc-400 text-xs font-medium text-[#F4F4F5] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Aplicar</span>
                </button>
              </div>
            </div>
          </div>

          {/* Tira Rápida de Fotos do Talento (Cloudinary) */}
          <div className="bg-[#141417] border border-[#27272A] rounded-2xl p-4">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#A1A1AA]" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#F4F4F5]">
                  Fotos do Talento
                </h2>
              </div>
              <span className="text-[11px] text-[#A1A1AA]">
                Clique para aplicar em{' '}
                <strong className="text-[#F4F4F5]">{activeSlot.label}</strong>
              </span>
            </div>

            {photoPool.length > 0 ? (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {photoPool.map((url, idx) => {
                  const isCurrentActive = activeSlot.imageUrl === url;
                  const assignedLabels = slots
                    .filter((s) => s.imageUrl === url)
                    .map((s) => s.label);
                  return (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => handleAssignGalleryPhoto(url)}
                      className={`relative w-16 h-20 rounded-xl overflow-hidden shrink-0 border transition-all cursor-pointer group ${
                        isCurrentActive
                          ? 'border-white ring-2 ring-white/40'
                          : 'border-[#27272A] hover:border-zinc-400'
                      }`}
                    >
                      <img
                        src={url}
                        alt={`Foto ${idx + 1} de ${talentDisplayName}`}
                        className="w-full h-full object-cover object-top"
                        loading="lazy"
                      />
                      {assignedLabels.length > 0 && (
                        <span className="absolute bottom-1 left-1 right-1 px-1 py-0.5 rounded bg-black/80 text-[8px] font-semibold text-white truncate text-center">
                          {assignedLabels[0]}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="py-4 px-3 rounded-xl bg-[#09090B] border border-dashed border-[#27272A] text-center text-xs text-[#A1A1AA]">
                Nenhuma foto cadastrada na galeria deste talento. Use{' '}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[#F4F4F5] underline hover:text-white cursor-pointer"
                >
                  Importar foto
                </button>{' '}
                para enviar novas imagens.
              </div>
            )}
          </div>
        </div>

        {/* COLUNA DIREITA (5 colunas): Preview 5 Slots + Informações do Talento */}
        <div className="xl:col-span-5 space-y-5">
          {/* Bloco 1: Preview Interativo de 5 Slots (Capa + 4 Verso) */}
          <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold text-[#F4F4F5]">
                  Estrutura do Composite
                </h2>
                <p className="text-[11px] text-[#A1A1AA] mt-0.5">
                  Clique em qualquer slot para editar foto e recorte
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#09090B] border border-[#27272A] text-[11px] font-medium text-[#F4F4F5] tabular-nums">
                {filledCount}/5 fotos
              </span>
            </div>

            <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-3.5">
              <div className="grid grid-cols-12 gap-3.5 items-stretch">
                {/* Frente / Capa (Slot 0) */}
                <div className="col-span-5 flex flex-col justify-between">
                  <div className="text-center mb-2">
                    <span className="block font-serif text-[10px] tracking-[0.2em] text-[#F4F4F5] uppercase leading-tight">
                      {talentAgencyLabel}
                    </span>
                  </div>

                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveSlotIndex(0)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveSlotIndex(0);
                      }
                    }}
                    className={`group relative w-full aspect-[3/4] rounded-lg overflow-hidden flex items-center justify-center cursor-pointer transition-all ${
                      activeSlotIndex === 0
                        ? 'ring-2 ring-white border border-white'
                        : slots[0]?.imageUrl
                        ? 'border border-[#27272A] hover:border-zinc-500'
                        : 'border border-dashed border-[#27272A] hover:border-zinc-500 bg-[#141417]'
                    }`}
                  >
                    {slots[0]?.imageUrl ? (
                      <>
                        <CompositeSlotImage slot={slots[0]} />
                        <button
                          type="button"
                          onClick={(e) => handleClearSlot(0, e)}
                          title="Limpar Capa"
                          aria-label="Limpar Capa"
                          className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/75 hover:bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center p-2 text-center gap-1">
                        <Plus className="w-4 h-4 text-[#A1A1AA]" />
                        <span className="text-[10px] font-medium text-[#A1A1AA]">
                          Capa
                        </span>
                      </div>
                    )}
                    <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 text-[8px] font-semibold uppercase tracking-wider text-white pointer-events-none">
                      Capa
                    </span>
                  </div>

                  <div className="mt-2 text-center space-y-1">
                    <p className="font-serif text-xs font-medium text-[#F4F4F5] truncate">
                      {talentDisplayName}
                    </p>
                    {showAgencyContact && (
                      <div className="pt-1 border-t border-[#27272A]/80 text-[8.5px] leading-relaxed text-[#A1A1AA] space-y-0.5">
                        <p className="truncate">{AGENCY_CONTACT.phone}</p>
                        <p className="truncate">{AGENCY_CONTACT.email}</p>
                        <p className="truncate">{AGENCY_CONTACT.instagram}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Verso (Grid 2x2: Slots 1..4 + Medidas em 2 colunas) */}
                <div className="col-span-7 flex flex-col justify-between gap-2.5">
                  <div className="grid grid-cols-2 grid-rows-2 gap-2 flex-1">
                    {[1, 2, 3, 4].map((slotIdx) => {
                      const slot = slots[slotIdx];
                      const isActive = activeSlotIndex === slotIdx;
                      const hasImg = Boolean(slot?.imageUrl);
                      return (
                        <div
                          key={slot.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => setActiveSlotIndex(slotIdx)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setActiveSlotIndex(slotIdx);
                            }
                          }}
                          className={`group relative aspect-[3/4] rounded-lg overflow-hidden flex items-center justify-center cursor-pointer transition-all ${
                            isActive
                              ? 'ring-2 ring-white border border-white'
                              : hasImg
                              ? 'border border-[#27272A] hover:border-zinc-500'
                              : 'border border-dashed border-[#27272A] hover:border-zinc-500 bg-[#141417]'
                          }`}
                        >
                          {hasImg ? (
                            <>
                              <CompositeSlotImage slot={slot} />
                              <button
                                type="button"
                                onClick={(e) => handleClearSlot(slotIdx, e)}
                                title={`Remover ${slot.label}`}
                                aria-label={`Remover ${slot.label}`}
                                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/75 hover:bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </>
                          ) : (
                            <div className="flex flex-col items-center justify-center p-1 text-center gap-0.5">
                              <Plus className="w-3.5 h-3.5 text-[#A1A1AA]" />
                              <span className="text-[9px] font-medium text-[#A1A1AA]">
                                {slot.label}
                              </span>
                            </div>
                          )}

                          <span className="absolute bottom-1 left-1 px-1 py-0.5 rounded bg-black/75 text-[8px] font-medium text-white pointer-events-none">
                            {slot.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Rodapé em 2 colunas de medidas (sem repetir contatos no verso) */}
                  <div className="border border-dashed border-[#27272A] rounded-lg py-2 px-2.5">
                    {selectedAttrs.length > 0 ? (
                      <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-left text-[9.5px] leading-snug">
                        <div className="space-y-0.5 min-w-0">
                          {backColumns.left.map((a) => (
                            <p key={a.id} className="truncate text-[#A1A1AA]">
                              {a.label}:{' '}
                              <span className="font-semibold text-[#F4F4F5]">
                                {a.value}
                              </span>
                            </p>
                          ))}
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          {backColumns.right.map((a) => (
                            <p key={a.id} className="truncate text-[#A1A1AA]">
                              {a.label}:{' '}
                              <span className="font-semibold text-[#F4F4F5]">
                                {a.value}
                              </span>
                            </p>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-center text-[10px] text-[#A1A1AA]">
                        Selecione medidas abaixo
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Toggle: Exibir contatos da agência */}
            <div className="mt-3.5 pt-3.5 border-t border-[#27272A] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#F4F4F5]">
                  Exibir contatos da agência
                </p>
                <p className="text-[11px] text-[#A1A1AA] truncate">
                  {AGENCY_CONTACT.instagram} • {AGENCY_CONTACT.phone} •{' '}
                  {AGENCY_CONTACT.email}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={showAgencyContact}
                onClick={handleToggleAgencyContact}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                  showAgencyContact
                    ? 'bg-[#FAFAFA] border-[#FAFAFA]'
                    : 'bg-[#09090B] border-[#27272A]'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full transition-transform ${
                    showAgencyContact
                      ? 'translate-x-4 bg-[#09090B]'
                      : 'translate-x-0.5 bg-zinc-400'
                  }`}
                />
              </button>
            </div>
          </section>

          {/* Bloco 2: Informações do Talento */}
          <section className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[#F4F4F5]">
                  Informações do talento
                </h2>
                <p className="text-[11px] text-[#A1A1AA] mt-0.5">
                  Clique nos itens para incluir ou remover do rodapé
                </p>
              </div>
              <select
                value={infoPreset}
                onChange={(e) => setInfoPreset(e.target.value)}
                className="px-2.5 py-1.5 text-xs font-medium text-[#F4F4F5] bg-[#09090B] border border-[#27272A] rounded-lg focus:border-zinc-500 outline-none cursor-pointer"
              >
                <option value="editorial">Editorial</option>
                <option value="fashion">Fashion</option>
                <option value="commercial">Comercial</option>
                <option value="kids">Kids</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
              {/* Selecionado */}
              <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#F4F4F5]">
                    Selecionado
                  </span>
                  <span className="text-[10px] text-[#A1A1AA] tabular-nums">
                    {selectedAttrs.length}
                  </span>
                </div>

                {selectedAttrs.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedAttrs.map((attr) => (
                      <button
                        key={attr.id}
                        type="button"
                        onClick={() => moveToAvailable(attr)}
                        title="Mover para Disponibilidade"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#141417] border border-[#27272A] hover:border-zinc-500 text-left text-[11px] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="text-[#A1A1AA] truncate">
                          {attr.label}
                        </span>
                        <span className="font-semibold text-[#F4F4F5] shrink-0">
                          {attr.value}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-[#A1A1AA] py-3 text-center">
                    Nenhum item selecionado
                  </p>
                )}
              </div>

              {/* Disponibilidade */}
              <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Disponibilidade
                  </span>
                  <span className="text-[10px] text-[#A1A1AA] tabular-nums">
                    {availableAttrs.length}
                  </span>
                </div>

                {availableAttrs.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {availableAttrs.map((attr) => (
                      <button
                        key={attr.id}
                        type="button"
                        onClick={() => moveToSelected(attr)}
                        title="Mover para Selecionado"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-transparent border border-dashed border-[#27272A] hover:border-zinc-500 text-left text-[11px] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="text-[#A1A1AA] truncate">
                          {attr.label}
                        </span>
                        <span className="font-medium text-zinc-300 shrink-0">
                          {attr.value}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-[#A1A1AA] py-3 text-center">
                    Todos os dados incluídos
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Modal de Pré-Visualização do Composite (Frente + Verso) */}
      {isPreviewModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setIsPreviewModalOpen(false)}
        >
          <div
            className="bg-[#141417] border border-[#27272A] ring-1 ring-inset ring-white/[0.06] rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#27272A]">
              <div>
                <h3 className="font-serif text-xl font-medium text-[#F4F4F5]">
                  Pré-visualização — {talentDisplayName}
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  {designTemplate} • Frente e Verso ({filledCount}/5 fotos)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPreviewModalOpen(false)}
                aria-label="Fechar pré-visualização"
                className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#27272A]/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Pré-visualização Fiel em Papel Branco (#FFFFFF) — Frente e Verso */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Página 1 — Frente (Capa) */}
              <div className="bg-white text-[#111111] border border-zinc-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between shadow-lg">
                <div className="text-center pb-4">
                  <span className="font-serif text-base tracking-[0.26em] font-semibold text-[#111111] uppercase">
                    {talentAgencyLabel}
                  </span>
                </div>

                <div className="w-full max-w-[300px] mx-auto aspect-[3/4] rounded-lg border border-zinc-200 bg-zinc-100 overflow-hidden flex items-center justify-center">
                  {slots[0]?.imageUrl ? (
                    <CompositeSlotImage slot={slots[0]} />
                  ) : (
                    <div className="text-center p-4">
                      <p className="font-serif text-xl tracking-[0.25em] text-[#111111] uppercase">
                        {activeTalent?.officeName || 'ÉVORA'}
                      </p>
                      <p className="text-[10px] tracking-[0.28em] text-zinc-500 uppercase mt-1">
                        Capa vazia
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-5 text-center space-y-2.5">
                  <p className="font-serif text-2xl font-medium text-[#111111] tracking-wide">
                    {talentDisplayName}
                  </p>
                  {showAgencyContact && (
                    <div className="pt-2.5 border-t border-zinc-200 w-44 mx-auto space-y-1 text-[11px] text-[#52525B] leading-relaxed">
                      <p>{AGENCY_CONTACT.phone}</p>
                      <p>{AGENCY_CONTACT.email}</p>
                      <p>{AGENCY_CONTACT.instagram}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Página 2 — Verso (4 Fotos + Medidas em 2 Colunas) */}
              <div className="bg-white text-[#111111] border border-zinc-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between shadow-lg">
                <div className="grid grid-cols-2 gap-3.5 flex-1">
                  {[1, 2, 3, 4].map((slotIdx) => {
                    const slot = slots[slotIdx];
                    return (
                      <div
                        key={slot.id}
                        className="aspect-[3/4] rounded-lg bg-zinc-100 border border-zinc-200 overflow-hidden flex items-center justify-center"
                      >
                        {slot?.imageUrl ? (
                          <CompositeSlotImage slot={slot} />
                        ) : (
                          <span className="text-[11px] text-zinc-500">
                            {slot.label}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 pt-4 border-t border-zinc-200">
                  {selectedAttrs.length > 0 ? (
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-left text-xs leading-relaxed">
                      <div className="space-y-1.5 min-w-0">
                        {backColumns.left.map((a) => (
                          <p key={a.id} className="text-[#52525B] truncate">
                            {a.label}:{' '}
                            <strong className="font-semibold text-[#111111]">
                              {a.value}
                            </strong>
                          </p>
                        ))}
                      </div>
                      <div className="space-y-1.5 min-w-0">
                        {backColumns.right.map((a) => (
                          <p key={a.id} className="text-[#52525B] truncate">
                            {a.label}:{' '}
                            <strong className="font-semibold text-[#111111]">
                              {a.value}
                            </strong>
                          </p>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-center text-xs text-zinc-500">
                      Nenhuma medida selecionada
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsPreviewModalOpen(false);
                  setIsExportModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-transparent hover:bg-[#27272A]/60 border border-[#27272A] text-[#F4F4F5] text-xs font-medium rounded-xl transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-[#A1A1AA]" />
                <span>Exportar / Enviar</span>
              </button>

              <div className="flex items-center gap-2.5 ml-auto">
                <button
                  type="button"
                  onClick={() => setIsPreviewModalOpen(false)}
                  className="px-4 py-2 bg-transparent hover:bg-[#27272A]/60 border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] text-xs font-medium rounded-xl transition-colors cursor-pointer"
                >
                  Fechar
                </button>

                <button
                  type="button"
                  disabled={isSaving || isSavingPola}
                  onClick={handleSaveToCuratedPolas}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-transparent hover:bg-[#27272A]/60 disabled:opacity-60 border border-[#27272A] text-[#F4F4F5] text-xs font-medium rounded-xl transition-colors cursor-pointer"
                >
                  {isSavingPola ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#A1A1AA]" />
                  ) : (
                    <Camera className="w-3.5 h-3.5 text-[#A1A1AA]" />
                  )}
                  <span>{isSavingPola ? 'Salvando...' : 'Salvar em Polas'}</span>
                </button>

                <button
                  type="button"
                  disabled={isSaving || isSavingPola}
                  onClick={handleSaveComposite}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#FAFAFA] hover:bg-zinc-200 disabled:opacity-60 text-[#09090B] text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isSaving ? 'Salvando...' : 'Salvar Composite'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Input oculto para importar layout JSON */}
      <input
        ref={jsonInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportLayoutJson}
        className="hidden"
      />

      {/* Modal Exportar / Enviar */}
      {isExportModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setIsExportModalOpen(false)}
        >
          <div
            className="bg-[#141417] border border-[#27272A] ring-1 ring-inset ring-white/[0.06] rounded-2xl shadow-2xl max-w-xl w-full p-6 space-y-5 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#27272A]">
              <div className="border-l-2 border-white pl-3.5">
                <h3 className="font-serif text-xl font-medium text-[#F4F4F5]">
                  Exportar &amp; Enviar
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  {talentDisplayName} • Alta resolução ({filledCount}/5 fotos)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                aria-label="Fechar modal de exportação"
                className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#27272A]/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Seção 1: Salvar para você (Download) */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Salvar para você (Download)
              </p>

              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  disabled={Boolean(exportBusyKey)}
                  onClick={() => handleDownloadAction('png')}
                  className="w-full px-4 py-3 rounded-xl bg-[#09090B] border border-[#27272A] hover:border-zinc-500 text-left flex items-center justify-between gap-3 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Download className="w-4 h-4 text-[#F4F4F5] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F4F4F5]">
                        Baixar PNG (Frente + Verso)
                      </p>
                      <p className="text-[11px] text-[#A1A1AA]">
                        Imagem horizontal em alta definição ideal para WhatsApp
                      </p>
                    </div>
                  </div>
                  {exportBusyKey === 'png' && (
                    <Loader2 className="w-4 h-4 animate-spin text-[#F4F4F5] shrink-0" />
                  )}
                </button>

                <button
                  type="button"
                  disabled={Boolean(exportBusyKey)}
                  onClick={() => handleDownloadAction('split')}
                  className="w-full px-4 py-3 rounded-xl bg-[#09090B] border border-[#27272A] hover:border-zinc-500 text-left flex items-center justify-between gap-3 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileDown className="w-4 h-4 text-[#F4F4F5] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F4F4F5]">
                        Baixar Frente e Verso separados
                      </p>
                      <p className="text-[11px] text-[#A1A1AA]">
                        2 arquivos PNG individuais (Capa + Verso 2×2)
                      </p>
                    </div>
                  </div>
                  {exportBusyKey === 'split' && (
                    <Loader2 className="w-4 h-4 animate-spin text-[#F4F4F5] shrink-0" />
                  )}
                </button>

                <button
                  type="button"
                  disabled={Boolean(exportBusyKey)}
                  onClick={() => handleDownloadAction('pdf')}
                  className="w-full px-4 py-3 rounded-xl bg-[#09090B] border border-[#27272A] hover:border-zinc-500 text-left flex items-center justify-between gap-3 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <FileDown className="w-4 h-4 text-[#F4F4F5] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#F4F4F5]">
                        Baixar PDF Editorial (2 páginas)
                      </p>
                      <p className="text-[11px] text-[#A1A1AA]">
                        Documento pronto para envio profissional e impressão
                      </p>
                    </div>
                  </div>
                  {exportBusyKey === 'pdf' && (
                    <Loader2 className="w-4 h-4 animate-spin text-[#F4F4F5] shrink-0" />
                  )}
                </button>
              </div>

              {/* Opção discreta de Preset JSON */}
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportPresetJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-transparent border border-[#27272A] hover:border-zinc-500 text-[11px] text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors cursor-pointer"
                >
                  <FileJson className="w-3.5 h-3.5" />
                  <span>Exportar layout (.json)</span>
                </button>
                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-transparent border border-[#27272A] hover:border-zinc-500 text-[11px] text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors cursor-pointer"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Importar layout (.json)</span>
                </button>
              </div>
            </div>

            {/* Seção 2: Enviar para Clientes e Agências */}
            <div className="space-y-2.5 pt-4 border-t border-[#27272A]">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Enviar para Clientes e Agências
                </p>
                {savedCompositeUrl && !isCompositeDirty && (
                  <span className="text-[10px] text-emerald-400">
                    Link hospedado pronto
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={Boolean(exportBusyKey)}
                  onClick={handleShareWhatsApp}
                  className="px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-[#27272A] hover:border-zinc-500 flex items-center justify-between gap-2 text-xs font-medium text-[#F4F4F5] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-emerald-400" />
                    <span>Enviar via WhatsApp</span>
                  </span>
                  {exportBusyKey === 'whatsapp' && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                </button>

                <button
                  type="button"
                  disabled={Boolean(exportBusyKey)}
                  onClick={handleShareEmail}
                  className="px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-[#27272A] hover:border-zinc-500 flex items-center justify-between gap-2 text-xs font-medium text-[#F4F4F5] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#A1A1AA]" />
                    <span>Enviar por E-mail</span>
                  </span>
                  {exportBusyKey === 'email' && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                </button>

                <button
                  type="button"
                  disabled={Boolean(exportBusyKey)}
                  onClick={handleCopyCompositeLink}
                  className="px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-[#27272A] hover:border-zinc-500 flex items-center justify-between gap-2 text-xs font-medium text-[#F4F4F5] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    {copiedLink ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-[#A1A1AA]" />
                    )}
                    <span>
                      {copiedLink ? 'Link copiado!' : 'Copiar link do Composite'}
                    </span>
                  </span>
                  {exportBusyKey === 'copy' && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                </button>

                {supportsNativeShare && (
                  <button
                    type="button"
                    disabled={Boolean(exportBusyKey)}
                    onClick={handleNativeShare}
                    className="px-3.5 py-2.5 rounded-xl bg-[#09090B] border border-[#27272A] hover:border-zinc-500 flex items-center justify-between gap-2 text-xs font-medium text-[#F4F4F5] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Share2 className="w-4 h-4 text-[#A1A1AA]" />
                      <span>Compartilhar nativo</span>
                    </span>
                    {exportBusyKey === 'native' && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                  </button>
                )}
              </div>

              {pendingShareLink && (
                <a
                  href={pendingShareLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:underline pt-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{pendingShareLink.label}</span>
                </a>
              )}
            </div>

            <div className="pt-3 border-t border-[#27272A] flex items-center justify-between gap-3">
              <span className="text-[11px] text-[#A1A1AA] truncate">
                {showAgencyContact
                  ? `Com rodapé: ${AGENCY_CONTACT.instagram}`
                  : 'Sem contatos da agência (White-label)'}
              </span>
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                className="px-4 py-2 bg-transparent hover:bg-[#27272A]/60 border border-[#27272A] text-[#F4F4F5] text-xs font-medium rounded-xl transition-colors cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Trocar Talento */}
      <CompoMakeModal
        isOpen={isSwitchModalOpen}
        onClose={() => setIsSwitchModalOpen(false)}
        customTalents={talents}
        initialTalentName={talentDisplayName}
        initialDesign={designTemplate}
        mode="switch"
        onSelectTalent={handleSwitchTalent}
      />
    </div>
  );
}
