import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Folder,
  Grid3X3,
  LayoutGrid,
  Square,
  Trash2,
  X,
} from 'lucide-react';

const GRID_SIZE_STORAGE_KEY = 'pose_media_grid_size';
const GRID_SIZE_CHANGE_EVENT = 'pose-media-grid-size-change';

const VALID_GRID_SIZES = new Set(['large', 'medium', 'small']);

const GRID_CLASS_MAP = {
  large: 'grid-cols-2 gap-3',
  medium: 'grid-cols-3 gap-2.5',
  small: 'grid-cols-4 gap-2',
};

const GRID_SIZE_OPTIONS = [
  { id: 'large', label: 'Ícones grandes', icon: Square },
  { id: 'medium', label: 'Ícones médios', icon: LayoutGrid },
  { id: 'small', label: 'Ícones pequenos', icon: Grid3X3 },
];

function readStoredGridSize() {
  try {
    const saved = window.localStorage.getItem(GRID_SIZE_STORAGE_KEY);
    return VALID_GRID_SIZES.has(saved) ? saved : 'large';
  } catch {
    return 'large';
  }
}

export function useMediaGridSize() {
  const [gridSize, setGridSizeState] = useState(readStoredGridSize);

  useEffect(() => {
    const handleSync = (event) => {
      const next = event?.detail;
      if (VALID_GRID_SIZES.has(next)) {
        setGridSizeState(next);
      }
    };
    window.addEventListener(GRID_SIZE_CHANGE_EVENT, handleSync);
    return () => window.removeEventListener(GRID_SIZE_CHANGE_EVENT, handleSync);
  }, []);

  const setGridSize = useCallback((nextSize) => {
    if (!VALID_GRID_SIZES.has(nextSize)) return;
    setGridSizeState(nextSize);
    try {
      window.localStorage.setItem(GRID_SIZE_STORAGE_KEY, nextSize);
    } catch {
      // ignore storage errors in private mode
    }
    try {
      window.dispatchEvent(
        new CustomEvent(GRID_SIZE_CHANGE_EVENT, { detail: nextSize })
      );
    } catch {
      // ignore custom event failure
    }
  }, []);

  return {
    gridSize,
    setGridSize,
    gridClass: GRID_CLASS_MAP[gridSize] || GRID_CLASS_MAP.large,
    isCompact: gridSize === 'small',
  };
}

export function MediaGridSizeToggle({ gridSize, onChange }) {
  return (
    <div
      role="group"
      aria-label="Tamanho da visualização em grade"
      className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#09090B] border border-[#27272A]"
    >
      {GRID_SIZE_OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const isActive = gridSize === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            data-filter-preset={isActive ? 'active' : 'inactive'}
            onClick={() => onChange(opt.id)}
            title={opt.label}
            aria-label={opt.label}
            aria-pressed={isActive}
            className={`p-1.5 rounded-md border border-transparent transition-colors cursor-pointer ${
              isActive
                ? 'bg-[#FAFAFA] text-[#09090B]'
                : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#1C1C21]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
          </button>
        );
      })}
    </div>
  );
}

export function MediaBulkActionBar({
  selectedCount,
  destinations = [],
  actionLabel = 'Mover',
  disabled = false,
  onClearSelection,
  onBulkMove,
  onBulkDelete,
}) {
  const [targetId, setTargetId] = useState(destinations[0]?.id || '');

  useEffect(() => {
    if (destinations.length === 0) {
      setTargetId('');
      return;
    }
    if (!destinations.some((d) => d.id === targetId)) {
      setTargetId(destinations[0].id);
    }
  }, [destinations, targetId]);

  if (!selectedCount || selectedCount <= 0) return null;

  return (
    <div className="p-2.5 sm:p-3 rounded-xl bg-[#141417] border border-[#27272A] flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-2.5">
        <span className="text-xs font-semibold text-[#F4F4F5] tabular-nums">
          {selectedCount}{' '}
          {selectedCount === 1 ? 'selecionada' : 'selecionadas'}
        </span>
        <button
          type="button"
          onClick={onClearSelection}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A1A1AA] hover:text-[#F4F4F5] underline underline-offset-2 transition-colors cursor-pointer"
        >
          <X className="w-3 h-3" />
          <span>Cancelar</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {destinations.length > 0 && onBulkMove && (
          <div className="flex items-center gap-1.5">
            <div className="relative flex items-center">
              <Folder className="w-3 h-3 text-[#A1A1AA] absolute left-2.5 pointer-events-none" />
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                disabled={disabled}
                aria-label="Selecionar pasta de destino"
                className="pl-7 pr-2.5 py-1.5 rounded-lg bg-[#09090B] border border-[#27272A] text-xs text-[#F4F4F5] outline-none cursor-pointer max-w-[175px]"
              >
                {destinations.map((dest) => (
                  <option key={dest.id} value={dest.id}>
                    {dest.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              disabled={disabled || !targetId}
              onClick={() => onBulkMove(targetId)}
              className="px-3 py-1.5 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 disabled:opacity-50 text-[#09090B] text-xs font-semibold transition-colors cursor-pointer"
            >
              {actionLabel}
            </button>
          </div>
        )}

        {onBulkDelete && (
          <button
            type="button"
            disabled={disabled}
            onClick={onBulkDelete}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/25 text-xs font-medium text-red-400 hover:bg-red-500/10 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Excluir ({selectedCount})</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function useHoverSubmenu(delayMs = 200) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const closeTimerRef = useRef(null);

  const cancelClose = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const open = useCallback(() => {
    cancelClose();
    setIsOpen(true);
  }, [cancelClose]);

  const scheduleClose = useCallback(() => {
    if (isPinned) return;
    cancelClose();
    closeTimerRef.current = setTimeout(() => {
      setIsOpen(false);
      closeTimerRef.current = null;
    }, delayMs);
  }, [cancelClose, delayMs, isPinned]);

  const togglePin = useCallback(() => {
    cancelClose();
    setIsPinned((prevPinned) => {
      const nextPinned = !prevPinned;
      setIsOpen(nextPinned);
      return nextPinned;
    });
  }, [cancelClose]);

  const reset = useCallback(() => {
    cancelClose();
    setIsOpen(false);
    setIsPinned(false);
  }, [cancelClose]);

  useEffect(() => () => cancelClose(), [cancelClose]);

  return {
    isOpen,
    isPinned,
    open,
    scheduleClose,
    cancelClose,
    togglePin,
    reset,
  };
}
