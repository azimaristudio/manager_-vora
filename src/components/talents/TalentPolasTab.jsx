import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  ChevronRight,
  Folder,
  Loader2,
  MoreHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { updateTalent } from '../../services/talentsService';
import { resolvePhotoFolders } from './TalentPhotosManager';

function removeUrlFromList(list, targetUrl) {
  if (!Array.isArray(list)) return list;
  return list.filter((item) => {
    if (typeof item === 'string') return item.trim() !== targetUrl;
    if (item && typeof item === 'object') {
      const candidate = String(item.url || item.src || '').trim();
      return candidate !== targetUrl;
    }
    return true;
  });
}

function buildDeletedPolaPayload(talent, targetUrl) {
  const payload = {};

  if (Array.isArray(talent?.polas)) {
    payload.polas = removeUrlFromList(talent.polas, targetUrl);
  }

  if (Array.isArray(talent?.registroPolas)) {
    payload.registroPolas = removeUrlFromList(talent.registroPolas, targetUrl);
  }

  if (Array.isArray(talent?.polaHistory)) {
    payload.polaHistory = talent.polaHistory
      .map((entry) => {
        if (!entry || typeof entry !== 'object') return entry;
        const nextEntry = { ...entry };

        if (entry.slots && typeof entry.slots === 'object') {
          const nextSlots = { ...entry.slots };
          Object.keys(nextSlots).forEach((slotKey) => {
            if (
              typeof nextSlots[slotKey] === 'string' &&
              nextSlots[slotKey].trim() === targetUrl
            ) {
              delete nextSlots[slotKey];
            }
          });
          nextEntry.slots = nextSlots;
        }

        if (Array.isArray(entry.urls)) {
          nextEntry.urls = removeUrlFromList(entry.urls, targetUrl);
        }

        if (Array.isArray(entry.polas)) {
          nextEntry.polas = removeUrlFromList(entry.polas, targetUrl);
        }

        return nextEntry;
      })
      .filter((entry) => {
        if (!entry || typeof entry !== 'object') return false;
        const hasSlotUrls =
          entry.slots &&
          typeof entry.slots === 'object' &&
          Object.values(entry.slots).some(
            (val) => typeof val === 'string' && val.trim().length > 0
          );
        const hasUrls = Array.isArray(entry.urls) && entry.urls.length > 0;
        const hasPolas = Array.isArray(entry.polas) && entry.polas.length > 0;
        return Boolean(hasSlotUrls || hasUrls || hasPolas);
      });
  }

  if (talent?.polaSlots && typeof talent.polaSlots === 'object') {
    const nextSlots = { ...talent.polaSlots };
    let changed = false;
    Object.keys(nextSlots).forEach((slotKey) => {
      if (
        typeof nextSlots[slotKey] === 'string' &&
        nextSlots[slotKey].trim() === targetUrl
      ) {
        delete nextSlots[slotKey];
        changed = true;
      }
    });
    if (changed) {
      payload.polaSlots = nextSlots;
    }
  }

  if (
    talent?.overview &&
    typeof talent.overview === 'object' &&
    Array.isArray(talent.overview.snaps)
  ) {
    const filteredSnaps = removeUrlFromList(talent.overview.snaps, targetUrl);
    if (filteredSnaps.length !== talent.overview.snaps.length) {
      payload.overview = {
        ...talent.overview,
        snaps: filteredSnaps,
      };
    }
  }

  return payload;
}

export default function TalentPolasTab({
  talent,
  polaGroups,
  allPolasFlat,
  onOpenLightbox,
  onSharePolas,
  onPolaDeleted,
  onPolaDeleteRevert,
  onSentToCuratedPolas,
}) {
  const folders = useMemo(
    () => resolvePhotoFolders(talent?.photoFolders),
    [talent?.photoFolders]
  );

  const [folderMap, setFolderMap] = useState(() =>
    talent?.photoFolderMap && typeof talent.photoFolderMap === 'object'
      ? { ...talent.photoFolderMap }
      : {}
  );
  const [contextMenu, setContextMenu] = useState(null);
  const [showMoveSubmenu, setShowMoveSubmenu] = useState(false);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const menuRef = useRef(null);
  const prevTalentIdRef = useRef(talent?.id);

  // Sync folderMap from Firestore updates & reset transient UI on talent change
  useEffect(() => {
    setFolderMap(
      talent?.photoFolderMap && typeof talent.photoFolderMap === 'object'
        ? { ...talent.photoFolderMap }
        : {}
    );

    if (prevTalentIdRef.current !== talent?.id) {
      prevTalentIdRef.current = talent?.id;
      setContextMenu(null);
      setShowMoveSubmenu(false);
      setConfirmDeleteItem(null);
      setToast(null);
    }
  }, [talent?.id, talent?.photoFolderMap]);

  // Auto-dismiss confirmation/error toast
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Capture Escape when context menu or confirmation modal is open so Drawer stays open
  useEffect(() => {
    if (!contextMenu && !confirmDeleteItem) return undefined;
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      event.preventDefault();
      if (confirmDeleteItem) {
        setConfirmDeleteItem(null);
      } else if (contextMenu) {
        setContextMenu(null);
        setShowMoveSubmenu(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [contextMenu, confirmDeleteItem]);

  // Close context menu on outside click or scroll
  useEffect(() => {
    if (!contextMenu) return undefined;
    const handlePointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setContextMenu(null);
        setShowMoveSubmenu(false);
      }
    };
    const handleScroll = () => {
      setContextMenu(null);
      setShowMoveSubmenu(false);
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [contextMenu]);

  const openPolaContextMenu = (clientX, clientY, item) => {
    const menuWidth = 204;
    const menuHeight = 104;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 768;

    const x = Math.min(Math.max(8, clientX), vw - menuWidth - 8);
    const y = Math.min(Math.max(8, clientY), vh - menuHeight - 8);
    const openSubmenuLeft = x + menuWidth + 190 > vw;

    setContextMenu({
      x,
      y,
      item,
      openSubmenuLeft,
    });
    setShowMoveSubmenu(false);
  };

  const handleSendPolaToFolder = async (polaUrl, targetFolder) => {
    if (!talent?.id || !polaUrl || !targetFolder?.id) return;
    const cleanUrl = polaUrl.trim();

    setContextMenu(null);
    setShowMoveSubmenu(false);

    const existingPhotos = Array.isArray(talent.photos) ? [...talent.photos] : [];
    const existingUrls = new Set(
      existingPhotos
        .map((item) =>
          typeof item === 'string' ? item.trim() : String(item?.url || '').trim()
        )
        .filter(Boolean)
    );

    const nextPhotos = existingUrls.has(cleanUrl)
      ? existingPhotos
      : [...existingPhotos, cleanUrl];
    const nextFolderMap = { ...folderMap, [cleanUrl]: targetFolder.id };

    const payload = {
      photos: nextPhotos,
      photoFolderMap: nextFolderMap,
    };

    if (
      Array.isArray(talent.deletedPhotoUrls) &&
      talent.deletedPhotoUrls.some((u) => String(u || '').trim() === cleanUrl)
    ) {
      payload.deletedPhotoUrls = talent.deletedPhotoUrls.filter(
        (u) => String(u || '').trim() !== cleanUrl
      );
    }

    const previousMap = folderMap;
    setFolderMap(nextFolderMap);
    setSaving(true);
    try {
      await updateTalent(talent.id, payload);
      setToast({
        type: 'success',
        message: `Pola enviada para ${targetFolder.name}`,
      });
    } catch (err) {
      console.error('Erro ao enviar pola para pasta:', err);
      setFolderMap(previousMap);
      setToast({
        type: 'error',
        message: `Não foi possível enviar a Pola para ${targetFolder.name}.`,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSendRegistroToCuratedPolas = async (polaUrl) => {
    if (!talent?.id || !polaUrl) return;
    const cleanUrl = polaUrl.trim();
    const nowIso = new Date().toISOString();

    setContextMenu(null);
    setShowMoveSubmenu(false);

    const existingCurated = Array.isArray(talent.curatedPolas)
      ? [...talent.curatedPolas]
      : [];
    const alreadyExists = existingCurated.some((entry) => {
      const candidate =
        typeof entry === 'string'
          ? entry.trim()
          : String(entry?.url || entry?.src || '').trim();
      return candidate === cleanUrl;
    });

    const newEntry = {
      url: cleanUrl,
      source: 'registro',
      createdAt: nowIso,
    };
    const nextCurated = alreadyExists
      ? existingCurated
      : [...existingCurated, newEntry];

    setSaving(true);
    try {
      await updateTalent(talent.id, { curatedPolas: nextCurated });
      if (!alreadyExists) {
        onSentToCuratedPolas?.(newEntry);
      }
      setToast({
        type: 'success',
        message: 'Pola enviada para Polas (Estúdio)',
      });
    } catch (err) {
      console.error('Erro ao enviar pola para Polas (Estúdio):', err);
      setToast({
        type: 'error',
        message: 'Não foi possível enviar a Pola para Polas (Estúdio).',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDeletePola = async (item) => {
    if (!talent?.id || !item?.url) return;
    const cleanUrl = item.url.trim();

    setConfirmDeleteItem(null);
    setContextMenu(null);
    setShowMoveSubmenu(false);
    onPolaDeleted?.(cleanUrl);

    const payload = buildDeletedPolaPayload(talent, cleanUrl);
    setSaving(true);
    try {
      await updateTalent(talent.id, payload);
      setToast({
        type: 'success',
        message: 'Pola excluída com sucesso.',
      });
    } catch (err) {
      console.error('Erro ao excluir pola:', err);
      onPolaDeleteRevert?.(cleanUrl);
      setToast({
        type: 'error',
        message: 'Não foi possível excluir esta Pola.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-[#F4F4F5]">
              Registro de Polas &amp; Medidas
            </h3>
            {saving && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA]">
                <Loader2 className="w-3 h-3 animate-spin" />
                Salvando...
              </span>
            )}
          </div>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            {allPolasFlat.length > 0
              ? `${allPolasFlat.length} ${
                  allPolasFlat.length === 1
                    ? 'pola arquivada'
                    : 'polas arquivadas'
                } em ordem cronológica`
              : 'Nenhuma atualização semanal recebida até o momento'}
          </p>
        </div>

        {onSharePolas && (
          <button
            type="button"
            onClick={() => onSharePolas(talent)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-transparent border border-[#27272A] hover:bg-[#27272A]/60 text-xs font-medium text-[#F4F4F5] transition-colors cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Pedir novas Polas</span>
          </button>
        )}
      </div>

      {toast && (
        <div
          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs ${
            toast.type === 'error'
              ? 'bg-red-500/10 border-red-500/30 text-red-400'
              : 'bg-[#141417] border-[#27272A] text-[#F4F4F5]'
          }`}
        >
          <span className="flex items-center gap-2">
            {toast.type === 'success' && (
              <Check className="w-3.5 h-3.5 text-[#FAFAFA] shrink-0" />
            )}
            <span>{toast.message}</span>
          </span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer shrink-0"
            aria-label="Fechar notificação"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {polaGroups.length > 0 ? (
        <div className="space-y-5">
          {polaGroups.map((group) => (
            <div
              key={group.id}
              className="bg-[#141417] border border-[#27272A] rounded-xl p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#27272A]">
                <span className="text-xs font-semibold text-[#F4F4F5]">
                  {group.dateLabel}
                </span>
                <span className="text-[11px] text-[#A1A1AA] tabular-nums">
                  {group.items.length}{' '}
                  {group.items.length === 1 ? 'foto' : 'fotos'}
                </span>
              </div>

              {group.notes && (
                <p className="text-xs text-[#A1A1AA] bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2">
                  <span className="font-medium text-[#F4F4F5]">Obs:</span>{' '}
                  {group.notes}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3">
                {group.items.map((item) => {
                  const flatIdx = allPolasFlat.findIndex(
                    (p) => p.url === item.url && p.id === item.id
                  );
                  return (
                    <div
                      key={item.id}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        openPolaContextMenu(e.clientX, e.clientY, item);
                      }}
                      className="group relative aspect-[3/4] bg-[#09090B] border border-[#27272A] hover:border-zinc-500 rounded-xl overflow-hidden transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onOpenLightbox(
                            allPolasFlat,
                            flatIdx >= 0 ? flatIdx : 0
                          )
                        }
                        className="w-full h-full block text-left cursor-pointer"
                      >
                        <img
                          src={item.url}
                          alt={item.label}
                          className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-300"
                          loading="lazy"
                        />
                      </button>

                      <span className="photo-overlay-badge pointer-events-none absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/75 border border-white/10 text-[10px] font-medium text-[#F4F4F5]">
                        {item.label}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const rect = e.currentTarget.getBoundingClientRect();
                          openPolaContextMenu(
                            rect.right - 190,
                            rect.bottom + 6,
                            item
                          );
                        }}
                        title="Opções da Pola"
                        aria-label="Opções da Pola"
                        className="photo-overlay-badge absolute top-2 right-2 p-1.5 rounded-lg bg-black/75 hover:bg-[#141417] border border-white/10 text-[#F4F4F5] opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                      >
                        <MoreHorizontal className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#141417] border border-[#27272A] rounded-xl p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-center mx-auto text-[#F4F4F5]">
            <Camera className="w-5 h-5" />
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <h3 className="text-sm font-semibold text-[#F4F4F5]">
              Registro — Sem registros
            </h3>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Envie o link semanal para o talento mandar as 4 fotos guiadas
              (Frente, Costas, Lado Esquerdo e Lado Direito).
            </p>
          </div>
          {onSharePolas && (
            <button
              type="button"
              onClick={() => onSharePolas(talent)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-xs font-medium transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Pedir novas Polas</span>
            </button>
          )}
        </div>
      )}

      {/* Fixed Monochrome Context Menu */}
      {contextMenu && (
        <div
          ref={menuRef}
          style={{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }}
          className="fixed z-[65] bg-[#141417] border border-[#27272A] rounded-xl shadow-2xl py-1.5 min-w-[196px] text-xs"
          onContextMenu={(e) => e.preventDefault()}
        >
          <div
            className="relative"
            onMouseEnter={() => setShowMoveSubmenu(true)}
            onMouseLeave={() => setShowMoveSubmenu(false)}
          >
            <button
              type="button"
              onClick={() => setShowMoveSubmenu((prev) => !prev)}
              className="w-full px-3 py-2 flex items-center justify-between gap-3 text-left text-[#F4F4F5] hover:bg-[#1C1C21] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Folder className="w-3.5 h-3.5 text-[#A1A1AA]" />
                Enviar para
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-[#71717A]" />
            </button>

            {showMoveSubmenu && (
              <div
                className={`absolute top-0 ${
                  contextMenu.openSubmenuLeft ? 'right-full mr-1' : 'left-full ml-1'
                } bg-[#141417] border border-[#27272A] rounded-xl shadow-2xl py-1.5 min-w-[185px] max-h-64 overflow-y-auto`}
              >
                <button
                  type="button"
                  onClick={() =>
                    handleSendRegistroToCuratedPolas(contextMenu.item.url)
                  }
                  className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-[#F4F4F5] hover:bg-[#1C1C21] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Camera className="w-3.5 h-3.5 text-[#FAFAFA] shrink-0" />
                    <span className="truncate font-medium">Polas (Estúdio)</span>
                  </span>
                  {Array.isArray(talent?.curatedPolas) &&
                    talent.curatedPolas.some((e) => {
                      const u = typeof e === 'string' ? e.trim() : e?.url?.trim();
                      return u === contextMenu.item.url;
                    }) && (
                      <Check className="w-3.5 h-3.5 text-[#FAFAFA] shrink-0" />
                    )}
                </button>

                <div className="my-1 border-t border-[#27272A]" />

                {folders.map((targetFolder) => {
                  const isAssignedHere =
                    folderMap[contextMenu.item.url] === targetFolder.id;
                  return (
                    <button
                      key={targetFolder.id}
                      type="button"
                      onClick={() =>
                        handleSendPolaToFolder(contextMenu.item.url, targetFolder)
                      }
                      className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-[#F4F4F5] hover:bg-[#1C1C21] transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Folder className="w-3.5 h-3.5 text-[#A1A1AA] shrink-0" />
                        <span className="truncate">{targetFolder.name}</span>
                      </span>
                      {isAssignedHere && (
                        <Check className="w-3.5 h-3.5 text-[#FAFAFA] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="my-1 border-t border-[#27272A]" />

          <button
            type="button"
            onClick={() => {
              const targetItem = contextMenu.item;
              setContextMenu(null);
              setShowMoveSubmenu(false);
              setConfirmDeleteItem(targetItem);
            }}
            className="w-full px-3 py-2 flex items-center gap-2 text-left text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Excluir
          </button>
        </div>
      )}

      {/* Confirmation Modal (Delete Pola) */}
      {confirmDeleteItem && (
        <div
          className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setConfirmDeleteItem(null)}
        >
          <div
            className="w-full max-w-sm bg-[#141417] border border-[#27272A] rounded-2xl p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-[#F4F4F5]">
                  Excluir esta Pola?
                </h4>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  A imagem será removida do histórico de Polas deste talento e a
                  contagem da aba será atualizada.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmDeleteItem(null)}
                className="px-3.5 py-2 rounded-lg border border-[#27272A] bg-[#09090B] hover:bg-[#1C1C21] text-xs font-medium text-[#F4F4F5] transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDeletePola(confirmDeleteItem)}
                className="px-3.5 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                Excluir Pola
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
