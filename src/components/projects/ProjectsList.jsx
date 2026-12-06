import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Filter,
  Calendar,
  ArrowDownWideNarrow,
  RotateCcw,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Briefcase,
  CheckCircle2,
  FolderKanban,
} from 'lucide-react';
import CreateProjectModal from './CreateProjectModal';
import { TableRowSkeleton } from '../ui/Skeleton';

const STATUS_FILTERS = [
  {
    value: 'Todos',
    label: 'Todos',
    pill: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/20',
    dot: 'bg-zinc-400',
  },
  {
    value: 'Sem Status',
    label: 'Sem Status',
    pill: 'bg-zinc-600/20 text-zinc-300 border-zinc-600/30',
    dot: 'bg-zinc-400',
  },
  {
    value: 'Ativo',
    label: 'Ativo',
    pill: 'bg-sky-500/15 text-sky-400 border-sky-500/20',
    dot: 'bg-sky-400',
  },
  {
    value: 'Confirmado',
    label: 'Confirmado',
    pill: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
    dot: 'bg-emerald-400',
  },
  {
    value: 'Expirado',
    label: 'Expirado',
    pill: 'bg-rose-500/15 text-rose-400 border-rose-500/20',
    dot: 'bg-rose-400',
  },
  {
    value: 'Cancelado',
    label: 'Cancelado',
    pill: 'bg-red-500/15 text-red-400 border-red-500/20',
    dot: 'bg-red-400',
  },
  {
    value: 'Fechado',
    label: 'Fechado',
    pill: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
    dot: 'bg-amber-400',
  },
];

export default function ProjectsList({
  onProjectCreated,
  isLoading: externalLoading,
}) {
  const navigate = useNavigate();
  const [localLoading, setLocalLoading] = useState(true);

  const isLoading = externalLoading ?? localLoading;

  useEffect(() => {
    const timer = setTimeout(() => {
      setLocalLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [topSearch, setTopSearch] = useState('');
  const [creatorFilter, setCreatorFilter] = useState('Todos');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [dateRangeFilter, setDateRangeFilter] = useState('');
  const [referenceDateFilter, setReferenceDateFilter] = useState(
    'Primeira data do projeto'
  );
  const [projectNameFilter, setProjectNameFilter] = useState('');
  const [sortBy, setSortBy] = useState('Data de criação');
  const [sortDirection, setSortDirection] = useState('DESC');
  const [pageSize, setPageSize] = useState('10');

  const handleResetFilters = () => {
    setTopSearch('');
    setCreatorFilter('Todos');
    setStatusFilter('Todos');
    setDateRangeFilter('');
    setReferenceDateFilter('Primeira data do projeto');
    setProjectNameFilter('');
    setSortBy('Data de criação');
    setSortDirection('DESC');
  };

  const handleSaveNewProject = (projectFormData) => {
    if (onProjectCreated) {
      const createdId = onProjectCreated(projectFormData);
      navigate(`/projetos/${createdId || '1'}`);
    } else {
      navigate('/projetos/1');
    }
  };

  return (
    <div className="w-full space-y-6 pb-12 select-none">
      {/* Editorial Header */}
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="border-l-2 border-white pl-4">
          <h1 className="font-serif text-3xl text-[#F4F4F5] tracking-tight">
            Projetos
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Campanhas, editoriais e produções da agência
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-[#141417] border border-[#27272A] rounded-xl px-4 py-2.5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] shrink-0">
                <FolderKanban className="w-4 h-4" />
              </div>
              <div>
                <div className="text-lg font-bold text-[#F4F4F5] leading-none tabular-nums">
                  0
                </div>
                <div className="text-[11px] text-[#A1A1AA] mt-1">Total</div>
              </div>
            </div>

            <div className="bg-[#141417] border border-[#27272A] rounded-xl px-4 py-2.5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-sky-400 shrink-0">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <div className="text-lg font-bold text-[#F4F4F5] leading-none tabular-nums">
                  0
                </div>
                <div className="text-[11px] text-[#A1A1AA] mt-1">Ativos</div>
              </div>
            </div>

            <div className="bg-[#141417] border border-[#27272A] rounded-xl px-4 py-2.5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-emerald-400 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-lg font-bold text-[#F4F4F5] leading-none tabular-nums">
                  0
                </div>
                <div className="text-[11px] text-[#A1A1AA] mt-1">
                  Confirmados
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] font-medium text-xs sm:text-sm transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.25]" />
            <span>Novo projeto</span>
          </button>
        </div>
      </header>

      {/* Unified Filter Bar */}
      <div className="bg-[#141417] border border-[#27272A] rounded-xl p-4 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#27272A]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#F4F4F5]">
            <Filter className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Filtros & Ordenação</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Limpar</span>
            </button>

            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Pesquisar</span>
            </button>

            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Exportar Excel</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {/* Top Search */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium text-[#A1A1AA]">
              Busca rápida
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={topSearch}
                onChange={(e) => setTopSearch(e.target.value)}
                placeholder="Pesquisar projeto"
                className="w-full h-9 pl-8 pr-3 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] placeholder:text-zinc-500 outline-none"
              />
            </div>
          </div>

          {/* Criador */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium text-[#A1A1AA]">
              Criador
            </label>
            <div className="relative">
              <select
                value={creatorFilter}
                onChange={(e) => setCreatorFilter(e.target.value)}
                className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
              >
                <option value="Todos">Todos</option>
                <option value="Mozart de Marias">Mozart de Marias</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Status */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium text-[#A1A1AA]">
              Status
            </label>
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
              >
                <option value="Todos">Todos</option>
                <option value="Sem Status">Sem Status</option>
                <option value="Ativo">Ativo</option>
                <option value="Confirmado">Confirmado</option>
                <option value="Expirado">Expirado</option>
                <option value="Cancelado">Cancelado</option>
                <option value="Fechado">Fechado</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Período */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium text-[#A1A1AA]">
              Período de datas
            </label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={dateRangeFilter}
                onChange={(e) => setDateRangeFilter(e.target.value)}
                placeholder="dd/mm/aaaa - dd/mm/aaaa"
                className="w-full h-9 pl-8 pr-3 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] placeholder:text-zinc-500 outline-none"
              />
            </div>
          </div>

          {/* Data de referência */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium text-[#A1A1AA]">
              Data de referência
            </label>
            <div className="relative">
              <select
                value={referenceDateFilter}
                onChange={(e) => setReferenceDateFilter(e.target.value)}
                className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] truncate appearance-none outline-none cursor-pointer"
              >
                <option value="Primeira data do projeto">
                  Primeira data do projeto
                </option>
                <option value="Data de criação">Data de criação</option>
                <option value="Última atualização">Última atualização</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Nome do Projeto */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium text-[#A1A1AA]">
              Nome do projeto
            </label>
            <input
              type="text"
              value={projectNameFilter}
              onChange={(e) => setProjectNameFilter(e.target.value)}
              placeholder="Filtrar por nome..."
              className="w-full h-9 px-3 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] placeholder:text-zinc-500 outline-none"
            />
          </div>

          {/* Ordenar por */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium text-[#A1A1AA] inline-flex items-center gap-1">
              <ArrowDownWideNarrow className="w-3 h-3" />
              <span>Ordenar por</span>
            </label>
            <div className="flex items-center gap-1.5">
              <div className="relative flex-1">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full h-9 px-2.5 pr-6 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
                >
                  <option value="Data de criação">Criação</option>
                  <option value="Nome do Projeto">Nome</option>
                  <option value="Data do trabalho">Trabalho</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <div className="relative w-20">
                <select
                  value={sortDirection}
                  onChange={(e) => setSortDirection(e.target.value)}
                  className="w-full h-9 px-2.5 pr-6 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
                >
                  <option value="DESC">DESC</option>
                  <option value="ASC">ASC</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Status Legend Pills + Pagination */}
        <div className="pt-3 border-t border-[#27272A] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_FILTERS.map((item) => {
              const isSelected = statusFilter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setStatusFilter(item.value)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border transition-all cursor-pointer ${
                    item.pill
                  } ${
                    isSelected
                      ? 'ring-1 ring-[#FAFAFA]/50 shadow-sm'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 self-end lg:self-auto">
            <span className="text-xs text-[#A1A1AA] tabular-nums">
              <strong className="text-[#F4F4F5] font-semibold">0</strong> de{' '}
              <strong className="text-[#F4F4F5] font-semibold">0</strong>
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

            <div className="relative w-16">
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value)}
                className="w-full h-8 px-2.5 pr-6 border border-[#27272A] rounded-lg bg-[#09090B] text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
              >
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
              <ChevronDown className="w-3 h-3 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Skeleton Table or Standardized Empty State */}
      {isLoading ? (
        <div className="w-full border border-[#27272A] rounded-2xl overflow-x-auto whitespace-nowrap bg-[#141417]">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="bg-[#09090B]/70 border-b border-[#27272A] text-[11px] uppercase tracking-wider text-[#A1A1AA] font-medium">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Projeto</th>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Datas</th>
                <th className="py-3 px-4">Booker</th>
              </tr>
            </thead>
            <tbody>
              <TableRowSkeleton columns={6} rows={5} />
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-[#141417] border border-[#27272A] rounded-2xl py-16 px-6 flex flex-col items-center justify-center text-center animate-content-fade">
          <div className="w-12 h-12 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] mb-4">
            <Briefcase className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-lg font-medium text-[#F4F4F5]">
            Nenhum projeto encontrado
          </h3>
          <p className="text-xs text-[#A1A1AA] mt-1.5 max-w-md leading-relaxed">
            Crie um novo projeto ou ajuste os filtros acima para acompanhar
            campanhas, editoriais e produções.
          </p>
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Novo projeto</span>
          </button>
        </div>
      )}

      {/* Modal de Criação de Projeto */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSaveProject={handleSaveNewProject}
      />
    </div>
  );
}
