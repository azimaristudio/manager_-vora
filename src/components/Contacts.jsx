import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Users,
  User,
  Handshake,
  IdCard,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Building2,
  Star,
  Pencil,
  Check,
} from 'lucide-react';
import { TableRowSkeleton } from './ui/Skeleton';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const TABS = [
  { id: 'clientes', label: 'Clientes', icon: User },
  { id: 'fornecedores', label: 'Fornecedores', icon: Handshake },
  { id: 'outros', label: 'Outros Contatos', icon: IdCard },
];

export default function Contacts({
  contactsData,
  onUpdateContactBooker,
  isLoading: externalLoading,
}) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('fornecedores');
  const [activeLetter, setActiveLetter] = useState('TODOS');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookerDrafts, setBookerDrafts] = useState({});
  const [localLoading, setLocalLoading] = useState(true);

  const isLoading = externalLoading ?? localLoading;

  useEffect(() => {
    const timer = setTimeout(() => {
      setLocalLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const counts = useMemo(() => {
    const clientes = contactsData?.clientes?.length || 0;
    const fornecedores = contactsData?.fornecedores?.length || 0;
    const outros = contactsData?.outros?.length || 0;
    return {
      total: clientes + fornecedores + outros,
      clientes,
      fornecedores,
      outros,
    };
  }, [contactsData]);

  const currentList = contactsData?.[activeTab] || [];

  const filteredList = currentList.filter((item) => {
    const matchesLetter =
      activeLetter === 'TODOS' ||
      item.name?.charAt(0).toUpperCase() === activeLetter;
    const matchesSearch =
      !searchQuery.trim() ||
      item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesLetter && matchesSearch;
  });

  const handleGoToNewContact = () => {
    navigate('/contatos/novo', {
      state: {
        contactGroup: activeTab,
      },
    });
  };

  const hasActiveFilters =
    activeLetter !== 'TODOS' || Boolean(searchQuery.trim());

  return (
    <div className="w-full space-y-6 pb-12 select-none">
      {/* Editorial Header */}
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="border-l-2 border-white pl-4">
          <h1 className="font-serif text-3xl text-[#F4F4F5] tracking-tight">
            Contatos
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Gestão de clientes, fornecedores e parceiros
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-[#141417] border border-[#27272A] rounded-xl px-4 py-2.5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="text-lg font-bold text-[#F4F4F5] leading-none tabular-nums">
                  {counts.total}
                </div>
                <div className="text-[11px] text-[#A1A1AA] mt-1">Total</div>
              </div>
            </div>

            <div className="bg-[#141417] border border-[#27272A] rounded-xl px-4 py-2.5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div>
                <div className="text-lg font-bold text-[#F4F4F5] leading-none tabular-nums">
                  {counts.clientes}
                </div>
                <div className="text-[11px] text-[#A1A1AA] mt-1">Clientes</div>
              </div>
            </div>

            <div className="bg-[#141417] border border-[#27272A] rounded-xl px-4 py-2.5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] shrink-0">
                <Handshake className="w-4 h-4" />
              </div>
              <div>
                <div className="text-lg font-bold text-[#F4F4F5] leading-none tabular-nums">
                  {counts.fornecedores}
                </div>
                <div className="text-[11px] text-[#A1A1AA] mt-1">
                  Fornecedores
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGoToNewContact}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] font-medium text-xs sm:text-sm transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.25]" />
            <span>Novo contato</span>
          </button>
        </div>
      </header>

      {/* Segmented Control & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="bg-[#141417] border border-[#27272A] p-1 rounded-xl inline-flex flex-wrap items-center gap-1 self-start">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const tabCount = counts[tab.id] || 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setActiveLetter('TODOS');
                }}
                className={`px-3.5 py-2 rounded-lg inline-flex items-center gap-2 text-xs transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#27272A] text-white border border-zinc-600/60 font-medium'
                    : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.03] border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                    isActive
                      ? 'bg-[#09090B] text-[#F4F4F5]'
                      : 'bg-[#09090B]/70 text-[#A1A1AA]'
                  }`}
                >
                  {tabCount}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar contato, cidade ou categoria..."
            className="w-full pl-9 pr-3 py-2 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-sm text-[#F4F4F5] placeholder:text-zinc-500 outline-none transition-colors"
          />
        </div>
      </div>

      {/* A-Z Alphabet Filter Bar */}
      <div className="bg-[#141417] border border-[#27272A] rounded-xl px-2.5 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveLetter('TODOS')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              activeLetter === 'TODOS'
                ? 'bg-[#27272A] text-white border border-zinc-600/60'
                : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.04] border border-transparent'
            }`}
          >
            Todos
          </button>
          {ALPHABET.map((letter) => {
            const isCurrent = activeLetter === letter;
            return (
              <button
                key={letter}
                type="button"
                onClick={() => setActiveLetter(letter)}
                className={`w-7 h-7 rounded-lg text-[11px] font-medium transition-colors cursor-pointer flex items-center justify-center ${
                  isCurrent
                    ? 'bg-[#27272A] text-white border border-zinc-600/60'
                    : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.04]'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 ml-auto">
          <button
            type="button"
            onClick={() => {
              setActiveLetter('TODOS');
              setSearchQuery('');
            }}
            title="Limpar filtros"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span className="hidden sm:inline">Limpar</span>
          </button>

          <span className="text-xs text-[#A1A1AA] tabular-nums px-1">
            <strong className="font-semibold text-[#F4F4F5]">
              {filteredList.length > 0 ? 1 : 0}
            </strong>{' '}
            -{' '}
            <strong className="font-semibold text-[#F4F4F5]">
              {filteredList.length}
            </strong>{' '}
            de{' '}
            <strong className="font-semibold text-[#F4F4F5]">
              {filteredList.length}
            </strong>
          </span>

          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              aria-label="Página anterior"
              className="p-1.5 rounded-lg border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="Próxima página"
              className="p-1.5 rounded-lg border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Contacts Table */}
      <div className="w-full rounded-2xl border border-[#27272A] bg-[#141417] overflow-hidden">
        <div className="overflow-x-auto whitespace-nowrap">
          <table className="w-full border-collapse text-left min-w-[880px]">
            <thead>
              <tr className="bg-[#09090B]/70 border-b border-[#27272A] text-[11px] uppercase tracking-wider text-[#A1A1AA] font-medium">
                <th className="py-3 px-4 w-[6%]">#</th>
                <th className="py-3 px-4 w-[20%]">Nome</th>
                <th className="py-3 px-4 w-[9%] text-center">
                  {activeTab === 'clientes' ? 'Todos os tipos' : 'Tipo'}
                </th>
                <th className="py-3 px-4 w-[11%] text-center">Status</th>
                <th className="py-3 px-4 w-[13%]">Categoria</th>
                <th className="py-3 px-4 w-[15%]">
                  {activeTab === 'clientes' ? 'Localizações' : 'Localização'}
                </th>
                <th className="py-3 px-4 w-[15%]">
                  {activeTab === 'clientes' ? 'Bookers' : 'Booker'}
                </th>
                <th className="py-3 px-4 w-[11%]">Classificação</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <TableRowSkeleton columns={8} rows={5} />
              ) : filteredList.length > 0 ? (
                filteredList.map((contact, idx) => {
                  const statusText = contact.statusLabel || 'Ativo';
                  const isActiveStatus = statusText.toLowerCase() === 'ativo';
                  return (
                    <tr
                      key={contact.id}
                      className="border-b last:border-b-0 border-[#27272A]/80 hover:bg-white/[0.02] text-xs text-[#A1A1AA] transition-colors animate-content-fade"
                    >
                      <td className="py-3 px-4 tabular-nums text-zinc-500">
                        {idx + 1}
                      </td>

                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            navigate('/contatos/novo', {
                              state: {
                                contactGroup: activeTab,
                                contactToEdit: contact,
                              },
                            })
                          }
                          className="font-semibold text-[#F4F4F5] hover:underline cursor-pointer text-left"
                        >
                          {contact.name}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#09090B] border border-[#27272A] text-[#A1A1AA]">
                          {contact.entityType === 'person' ? (
                            <User className="w-3.5 h-3.5" />
                          ) : (
                            <Building2 className="w-3.5 h-3.5" />
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                            isActiveStatus
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'
                              : 'bg-zinc-500/15 text-zinc-300 border-zinc-500/20'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActiveStatus ? 'bg-emerald-400' : 'bg-zinc-400'
                            }`}
                          />
                          {statusText}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-800/80 text-zinc-300 border border-[#27272A]">
                          {contact.category || 'Agencia'}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-[#A1A1AA]">
                        {contact.location || 'Recife, Brazil'}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <select
                            value={
                              bookerDrafts[contact.id] ?? contact.booker ?? ''
                            }
                            onChange={(e) =>
                              setBookerDrafts((prev) => ({
                                ...prev,
                                [contact.id]: e.target.value,
                              }))
                            }
                            className="px-2.5 py-1.5 text-xs bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-[#F4F4F5] outline-none max-w-[130px] cursor-pointer"
                          >
                            <option value="">Selecionar</option>
                            <option value="Sophia Booker">Sophia Booker</option>
                            <option value="Equipe Évora">Equipe Évora</option>
                          </select>
                          <button
                            type="button"
                            title="Salvar booker"
                            onClick={() => {
                              if (onUpdateContactBooker) {
                                onUpdateContactBooker(
                                  activeTab,
                                  contact.id,
                                  bookerDrafts[contact.id] ?? ''
                                );
                              }
                            }}
                            className="p-1.5 bg-transparent border border-[#27272A] hover:bg-[#27272A] text-[#F4F4F5] rounded-lg transition-colors cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3 h-3 ${
                                  star <= (contact.rating || 0)
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-zinc-600'
                                }`}
                              />
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              navigate('/contatos/novo', {
                                state: {
                                  contactGroup: activeTab,
                                  contactToEdit: contact,
                                },
                              })
                            }
                            title="Editar contato"
                            className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="p-0">
                    <div className="py-16 px-6 flex flex-col items-center justify-center text-center animate-content-fade">
                      <div className="w-12 h-12 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] mb-4">
                        <Users className="w-5 h-5" />
                      </div>
                      <h3 className="font-serif text-lg font-medium text-[#F4F4F5]">
                        Nenhum contato encontrado
                      </h3>
                      <p className="text-xs text-[#A1A1AA] mt-1.5 max-w-md leading-relaxed whitespace-normal">
                        {hasActiveFilters
                          ? 'Ajuste a busca ou o filtro alfabético para visualizar contatos nesta categoria.'
                          : 'Adicione clientes, fornecedores ou parceiros para centralizar os relacionamentos da agência.'}
                      </p>
                      <div className="mt-5 flex items-center gap-2.5">
                        {hasActiveFilters ? (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveLetter('TODOS');
                              setSearchQuery('');
                            }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Limpar filtros</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleGoToNewContact}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] font-medium text-xs transition-colors cursor-pointer"
                          >
                            <Plus className="w-4 h-4 stroke-[2.25]" />
                            <span>Novo contato</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
