import React, { useEffect, useState } from 'react';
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
} from 'lucide-react';
import {
  STATUS_BADGE_MAP,
  formatTitleCase,
  getTalentInitials,
} from './TalentCard';

export const OVERVIEW_SECTIONS = [
  { id: 'Info', key: 'info', label: 'Info', icon: User },
  { id: 'Agenda', key: 'agenda', label: 'Agenda', icon: Calendar },
  { id: 'Atividades', key: 'atividades', label: 'Atividades', icon: Activity },
  { id: 'Contratos', key: 'contratos', label: 'Contratos', icon: FileSignature },
  { id: 'Vôos', key: 'voos', label: 'Vôos', icon: Plane },
  { id: 'Compo', key: 'compo', label: 'Compo', icon: LayoutGrid },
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

  useEffect(() => {
    setActiveTab(initialTab || 'Info');
  }, [talent?.id, initialTab]);

  useEffect(() => {
    if (!talent) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [talent, onClose]);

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

  const sectionItems =
    currentSection.key === 'book' &&
    (!Array.isArray(overview.book) || overview.book.length === 0) &&
    Array.isArray(talent.galleryMedia) &&
    talent.galleryMedia.length > 0
      ? talent.galleryMedia.map((m) => ({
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
                  <span className="px-2 py-0.5 rounded-md bg-[#09090B] border border-[#27272A] text-[11px] font-mono text-[#A1A1AA]">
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
            onClick={onClose}
            aria-label="Fechar panorama"
            className="p-2 rounded-lg bg-[#09090B] border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-zinc-500 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Barra de Navegação das 10 Seções */}
        <div className="px-4 py-2.5 bg-[#141417]/70 border-b border-[#27272A] flex items-center gap-1.5 overflow-x-auto shrink-0">
          {OVERVIEW_SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const isActive = sec.id === activeTab;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveTab(sec.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#27272A] border-[#27272A] text-white'
                    : 'bg-[#09090B] border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#141417]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{sec.label}</span>
              </button>
            );
          })}
        </div>

        {/* Conteúdo da Seção */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab === 'Info' ? (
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
    </div>
  );
}
