import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  ChevronRight,
  Folder,
  Loader2,
  MoreHorizontal,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { updateTalent } from '../../services/talentsService';
import { uploadMediaToR2 } from '../../services/storageService';
import { resolvePhotoFolders } from './TalentPhotosManager';

const SOURCE_LABEL_MAP = {
  registro: 'Registro',
  upload: 'Estúdio',
};

export function extractCuratedPolas(
  talent,
  { addedItems = [], deletedUrls = new Set() } = {}
) {
  if (!talent) return [];

  const rawList = [
    ...(Array.isArray(talent.curatedPolas) ? talent.curatedPolas : []),
    ...(Array.isArray(addedItems) ? addedItems : []),
  ];

  const seen = new Set();
  const normalized = [];

  rawList.forEach((entry, idx) => {
    const rawUrl =
      typeof entry === 'string'
        ? entry
        : entry && typeof entry === 'object'
        ? entry.url || entry.src
        : '';
    if (typeof rawUrl !== 'string') return;
    const cleanUrl = rawUrl.trim();
    if (!cleanUrl || seen.has(cleanUrl) || deletedUrls.has(cleanUrl)) return;
    seen.add(cleanUrl);

    const source =
      entry && typeof entry === 'object' && entry.source
        ? String(entry.source)
        : 'upload';
    const createdAt =
      entry && typeof entry === 'object' ? entry.createdAt || '' : '';
    const tag = SOURCE_LABEL_MAP[source] || 'Estúdio';

    normalized.push({
      id: `curated-${idx}-${cleanUrl.slice(-10)}`,
      url: cleanUrl,
      source,
      createdAt,
      tag,
      label: `${tag} #${normalized.length + 1}`,
    });
  });

  return normalized;
}

export default function TalentCuratedPolasTab({
  talent,
  curatedPolas,
  onOpenLightbox,
  onCuratedPolasAdded,
  onCuratedPolaDeleted,
  onCuratedPolaDeleteRevert,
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
  const [uploadProgress, setUploadProgress] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [showMoveSubmenu, setShowMoveSubmenu] = useState(false);
  const [confirmDeleteItem, setConfirmDeleteItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const fileInputRef = useRef(null);
  const menuRef = useRef(null);
  const prevTalentIdRef = useRef(talent?.id);

  useEffect(() => {
    setFolderMap(
      talent?.photoFolderMap && typeof talent.photoFolderMap === 'object'
        ? { ...talent.photoFolderMap }
        : {}
    );

    if (prevTalentIdRef.current !== talent?.id) {
      prevTalentIdRef.current = talent?.id;
      setUploadProgress(null);
      setUploadError(null);
      setContextMenu(null);
      setShowMoveSubmenu(false);
      setConfirmDeleteItem(null);
      setToast(null);
    }
  }, [talent?.id, talent?.photoFolderMap]);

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

  const openCardContextMenu = (clientX, clientY, item) => {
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

  const handleFilesSelected = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length || !talent?.id || uploadProgress) return;

    setUploadError(null);
    const uploadedEntries = [];
    const failedFiles = [];
    const nowIso = new Date().toISOString();

    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        setUploadProgress({ current: i + 1, total: files.length });
        try {
          const publicUrl = await uploadMediaToR2(file, 'polas');
          if (publicUrl) {
            uploadedEntries.push({
              url: publicUrl.trim(),
              source: 'upload',
              createdAt: nowIso,
            });
          }
        } catch (err) {
          console.error(`Erro no upload de Pola (${file.name}):`, err);
          failedFiles.push({
            name: file.name,
            message: err?.message || 'Falha no envio da imagem.',
          });
        }
      }

      if (uploadedEntries.length > 0) {
        const existingCurated = Array.isArray(talent.curatedPolas)
          ? [...talent.curatedPolas]
          : [];
        const existingUrls = new Set(
          existingCurated
            .map((e) =>
              typeof e === 'string' ? e.trim() : String(e?.url || '').trim()
            )
            .filter(Boolean)
        );
        curatedPolas.forEach((item) => {
          if (item?.url) existingUrls.add(item.url);
        });

        const nextCurated = [...existingCurated];
        const newlyAdded = [];
        uploadedEntries.forEach((entry) => {
          if (!existingUrls.has(entry.url)) {
            existingUrls.add(entry.url);
            nextCurated.push(entry);
            newlyAdded.push(entry);
          }
        });

        try {
          await updateTalent(talent.id, { curatedPolas: nextCurated });
          onCuratedPolasAdded?.(newlyAdded);
          setToast({
            type: 'success',
            message: `${newlyAdded.length} ${
              newlyAdded.length === 1
                ? 'pola de estúdio adicionada'
                : 'polas de estúdio adicionadas'
            }.`,
          });
        } catch (err) {
          console.error('Erro ao salvar Polas (Estúdio):', err);
          setUploadError(
            'As imagens foram enviadas ao armazenamento, mas não foi possível salvar na ficha do talento.'
          );
        }
      }

      if (failedFiles.length > 0) {
        const reason = failedFiles[0].message;
        if (uploadedEntries.length > 0) {
          setUploadError(
            `${uploadedEntries.length} enviada(s), mas ${failedFiles.length} falhou(aram): ${reason}`
          );
        } else {
          setUploadError(
            `Não foi possível enviar ${
              failedFiles.length === 1
                ? `"${failedFiles[0].name}"`
                : `${failedFiles.length} polas`
            }: ${reason}`
          );
        }
      }
    } finally {
      setUploadProgress(null);
    }
  };

  const handleSendToFolder = async (polaUrl, targetFolder) => {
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

  const handleConfirmDelete = async (item) => {
    if (!talent?.id || !item?.url) return;
    const cleanUrl = item.url.trim();

    setConfirmDeleteItem(null);
    setContextMenu(null);
    setShowMoveSubmenu(false);
    onCuratedPolaDeleted?.(cleanUrl);

    const existingCurated = Array.isArray(talent.curatedPolas)
      ? talent.curatedPolas
      : [];
    const nextCurated = existingCurated.filter((entry) => {
      const candidate =
        typeof entry === 'string'
          ? entry.trim()
          : String(entry?.url || entry?.src || '').trim();
      return candidate !== cleanUrl;
    });

    setSaving(true);
    try {
      await updateTalent(talent.id, { curatedPolas: nextCurated });
      setToast({
        type: 'success',
        message: 'Pola de estúdio removida.',
      });
    } catch (err) {
      console.error('Erro ao excluir pola de estúdio:', err);
      onCuratedPolaDeleteRevert?.(cleanUrl);
      setToast({
        type: 'error',
        message: 'Não foi possível excluir esta Pola de estúdio.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFilesSelected}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-[#F4F4F5]">
              Polas (Estúdio)
            </h3>
            {saving && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA]">
                <Loader2 className="w-3 h-3 animate-spin" />
                Salvando...
              </span>
            )}
          </div>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            {curatedPolas.length > 0
              ? `${curatedPolas.length} ${
                  curatedPolas.length === 1
                    ? 'pola de estúdio pronta para clientes'
                    : 'polas de estúdio prontas para clientes'
                }`
              : 'Polas oficiais prontas para envio a clientes'}
          </p>
        </div>

        <button
          type="button"
          disabled={Boolean(uploadProgress)}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 disabled:opacity-60 disabled:cursor-not-allowed text-xs font-semibold text-[#09090B] transition-colors cursor-pointer shrink-0"
        >
          {uploadProgress ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>
                Enviando {uploadProgress.current}/{uploadProgress.total}...
              </span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar Polas</span>
            </>
          )}
        </button>
      </div>

      {uploadError && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-400">
          <span>{uploadError}</span>
          <button
            type="button"
            onClick={() => setUploadError(null)}
            className="text-red-300 hover:text-white cursor-pointer shrink-0"
            aria-label="Fechar aviso"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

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

      {curatedPolas.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {curatedPolas.map((item, idx) => (
            <div
              key={item.id}
              onContextMenu={(e) => {
                e.preventDefault();
                openCardContextMenu(e.clientX, e.clientY, item);
              }}
              className="group relative aspect-[3/4] bg-[#09090B] border border-[#27272A] hover:border-zinc-500 rounded-xl overflow-hidden transition-colors"
            >
              <button
                type="button"
                onClick={() => onOpenLightbox(curatedPolas, idx)}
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
                {item.tag}
              </span>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const rect = e.currentTarget.getBoundingClientRect();
                  openCardContextMenu(rect.right - 190, rect.bottom + 6, item);
                }}
                title="Opções da Pola"
                aria-label="Opções da Pola"
                className="photo-overlay-badge absolute top-2 right-2 p-1.5 rounded-lg bg-black/75 hover:bg-[#141417] border border-white/10 text-[#F4F4F5] opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
              >
                <MoreHorizontal className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#141417] border border-[#27272A] rounded-xl p-8 text-center space-y-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-center mx-auto text-[#F4F4F5]">
            <Camera className="w-5 h-5" />
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <h4 className="text-sm font-semibold text-[#F4F4F5]">
              Polas (Estúdio) — Sem registros
            </h4>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Nenhuma pola de estúdio adicionada ainda. Envie fotos diretamente
              aqui para disponibilizá-las nos pacotes de clientes.
            </p>
          </div>
          <div>
            <button
              type="button"
              disabled={Boolean(uploadProgress)}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 disabled:opacity-60 text-[#09090B] text-xs font-semibold transition-colors cursor-pointer"
            >
              {uploadProgress ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>
                    Enviando {uploadProgress.current}/{uploadProgress.total}...
                  </span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  <span>Adicionar Polas</span>
                </>
              )}
            </button>
          </div>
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
                } bg-[#141417] border border-[#27272A] rounded-xl shadow-2xl py-1.5 min-w-[180px] max-h-60 overflow-y-auto`}
              >
                {folders.map((targetFolder) => {
                  const isAssignedHere =
                    folderMap[contextMenu.item.url] === targetFolder.id;
                  return (
                    <button
                      key={targetFolder.id}
                      type="button"
                      onClick={() =>
                        handleSendToFolder(contextMenu.item.url, targetFolder)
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

      {/* Confirmation Modal (Delete Curated Pola) */}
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
                  Remover esta Pola de estúdio?
                </h4>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  A imagem será removida da aba Polas (Estúdio) deste talento.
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
                onClick={() => handleConfirmDelete(confirmDeleteItem)}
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
