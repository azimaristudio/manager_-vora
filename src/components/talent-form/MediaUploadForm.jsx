import React, { useRef } from 'react';
import {
  FolderOpen,
  Upload,
  Trash2,
  Star,
  LayoutGrid,
  Image as ImageIcon,
  Camera,
  X,
} from 'lucide-react';

export default function MediaUploadForm({
  mediaItems = [],
  profilePhotoUrl = '',
  onSelectProfileFile,
  onClearProfilePhoto,
  onAddMediaFiles,
  onRemoveMediaItem,
  onUpdateMediaCategory,
  onSetProfilePhoto,
  onOpenCompoMake,
  compact = false,
}) {
  const profileInputRef = useRef(null);
  const multiInputRef = useRef(null);

  const handleProfileFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (onSelectProfileFile) {
        onSelectProfileFile(file);
      } else {
        onAddMediaFiles?.([file], 'Perfil', true);
      }
    }
    e.target.value = '';
  };

  const handleMultipleFilesChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onAddMediaFiles?.(files, 'Polaroid / Snap', false);
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Bloco 1: Foto de Perfil */}
      <div className="bg-[#141417] border border-[#27272A] rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#27272A]">
          <div className="flex items-center gap-2 min-w-0">
            <ImageIcon className="w-4 h-4 text-[#A1A1AA] shrink-0" />
            <h3 className="text-sm font-semibold text-[#F4F4F5] truncate">
              {compact ? 'Foto de perfil' : 'Foto de Perfil'}
            </h3>
          </div>
          {onOpenCompoMake && (
            <button
              type="button"
              onClick={onOpenCompoMake}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-transparent hover:bg-[#27272A]/60 text-[#F4F4F5] border border-[#27272A] rounded-lg text-[11px] font-medium transition-colors cursor-pointer shrink-0"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>CompoMake</span>
            </button>
          )}
        </div>

        <div className="flex flex-col items-center">
          <div
            className={`${
              compact ? 'w-full aspect-[3/4] max-w-[240px]' : 'w-44 h-56'
            } mb-4 rounded-xl border border-dashed border-[#27272A] bg-[#09090B] flex flex-col items-center justify-center overflow-hidden relative group`}
          >
            {profilePhotoUrl ? (
              <>
                <img
                  src={profilePhotoUrl}
                  alt="Preview Foto de Perfil"
                  className="w-full h-full object-cover object-top"
                />
                {onClearProfilePhoto && (
                  <button
                    type="button"
                    onClick={onClearProfilePhoto}
                    title="Remover foto de perfil"
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/75 hover:bg-[#EF4444] text-white transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent py-2 px-3 opacity-0 group-hover:opacity-100 transition-opacity text-center">
                  <span className="text-[10px] font-medium text-[#F4F4F5]">
                    Foto de Capa Ativa
                  </span>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center text-[#A1A1AA] p-4 text-center">
                <Camera className="w-8 h-8 mb-2 stroke-[1.5] text-zinc-500" />
                <span className="text-xs font-medium text-[#F4F4F5]">
                  Nenhuma foto de perfil selecionada
                </span>
                <span className="text-[11px] text-[#A1A1AA] mt-1">
                  {compact
                    ? 'Recomendado: 3:4 • JPG, PNG ou WEBP'
                    : '3:4 recomendado'}
                </span>
              </div>
            )}
          </div>

          <input
            ref={profileInputRef}
            type="file"
            accept="image/*"
            onChange={handleProfileFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => profileInputRef.current?.click()}
            className={`${
              compact
                ? 'w-full max-w-[240px] justify-center bg-transparent hover:bg-[#27272A]/60 text-[#F4F4F5] border border-[#27272A]'
                : 'px-5 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B]'
            } py-2.5 text-[11px] font-medium uppercase tracking-wider rounded-lg shadow-xs flex items-center gap-2 transition-all cursor-pointer`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>SELECIONAR ARQUIVO</span>
          </button>
        </div>
      </div>

      {/* Bloco 2: Composites, Polaroids & Book */}
      <div className="bg-[#141417] border border-[#27272A] rounded-xl p-5 shadow-xs">
        <div className="flex items-start justify-between gap-2 pb-3 mb-4 border-b border-[#27272A]">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#A1A1AA] shrink-0" />
              <h3 className="text-sm font-semibold text-[#F4F4F5]">
                Composites, Polaroids &amp; Book
              </h3>
            </div>
            <p className="text-[11px] text-[#A1A1AA] mt-1 leading-relaxed">
              Selecione múltiplas imagens para enviar à galeria do talento ao salvar.
            </p>
          </div>

          <span className="px-2.5 py-0.5 bg-[#09090B] text-[#F4F4F5] border border-[#27272A] rounded-full text-[11px] font-semibold shrink-0 tabular-nums">
            {mediaItems.length} {mediaItems.length === 1 ? 'foto' : 'fotos'}
          </span>
        </div>

        <input
          ref={multiInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleMultipleFilesChange}
          className="hidden"
        />

        <div
          onClick={() => multiInputRef.current?.click()}
          className="border border-dashed border-[#27272A] hover:border-zinc-500 bg-[#09090B] rounded-xl p-6 text-center transition-colors cursor-pointer"
        >
          <Upload className="w-6 h-6 text-[#F4F4F5] mx-auto mb-2" />
          <p className="text-xs font-semibold text-[#F4F4F5]">
            Clique para selecionar múltiplas fotos (Composites / Polaroids)
          </p>
          <p className="text-[11px] text-[#A1A1AA] mt-1">
            JPG, PNG ou WEBP • Múltiplos arquivos permitidos
          </p>
        </div>

        {mediaItems.length > 0 ? (
          <div
            className={`mt-4 grid gap-3 ${
              compact
                ? 'grid-cols-2'
                : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'
            }`}
          >
            {mediaItems.map((item) => {
              const isCover = profilePhotoUrl === item.previewUrl;
              return (
                <div
                  key={item.id}
                  className={`group relative bg-[#09090B] border rounded-xl overflow-hidden transition-all ${
                    isCover
                      ? 'border-[#FAFAFA] ring-1 ring-[#FAFAFA]/30'
                      : 'border-[#27272A] hover:border-zinc-500'
                  }`}
                >
                  <div className="aspect-[3/4] w-full bg-[#141417] overflow-hidden relative">
                    <img
                      src={item.previewUrl}
                      alt={item.name}
                      className="w-full h-full object-cover object-top"
                    />

                    <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onSetProfilePhoto?.(item.previewUrl)}
                        title="Definir como Foto de Perfil"
                        className={`p-1.5 rounded-lg shadow-xs transition-colors cursor-pointer ${
                          isCover
                            ? 'bg-[#FAFAFA] text-[#09090B]'
                            : 'bg-black/75 text-zinc-300 hover:bg-[#FAFAFA] hover:text-[#09090B]'
                        }`}
                      >
                        <Star className="w-3 h-3 fill-current" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveMediaItem?.(item.id)}
                        title="Remover imagem"
                        className="p-1.5 bg-black/75 hover:bg-[#EF4444] text-zinc-300 hover:text-white rounded-lg shadow-xs transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="p-2.5 bg-[#141417] space-y-1.5 border-t border-[#27272A]">
                    <p
                      className="text-[11px] font-medium text-[#A1A1AA] truncate"
                      title={item.name}
                    >
                      {item.name}
                    </p>
                    <select
                      value={item.category}
                      onChange={(e) =>
                        onUpdateMediaCategory?.(item.id, e.target.value)
                      }
                      className="w-full px-2 py-1 text-[11px] font-medium bg-[#09090B] border border-[#27272A] rounded-lg text-[#F4F4F5] outline-none cursor-pointer"
                    >
                      <option value="Polaroid / Snap">Polaroid / Snap</option>
                      <option value="Composite">Composite</option>
                      <option value="Book">Book / Portfolio</option>
                      <option value="Perfil">Foto de Perfil</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 py-3 text-center text-xs text-[#A1A1AA] flex items-center justify-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-zinc-500" />
            <span>Nenhuma foto adicionada à galeria ainda.</span>
          </div>
        )}
      </div>
    </div>
  );
}
