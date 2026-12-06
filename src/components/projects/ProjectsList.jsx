import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Filter,
  Calendar,
  ArrowDownWideNarrow,
  RefreshCw,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Globe,
} from 'lucide-react';
import CreateProjectModal from './CreateProjectModal';
import { TableRowSkeleton } from '../ui/Skeleton';

const STATUS_LEGEND = [
  { label: 'Sem Status', color: 'bg-[#777777]' },
  { label: 'Ativo', color: 'bg-[#27272A]' },
  { label: 'Confirmado', color: 'bg-[#27272A]' },
  { label: 'Expirado', color: 'bg-[#ff0080]' },
  { label: 'Cancelado', color: 'bg-[#999999]' },
  { label: 'Fechado', color: 'bg-[#f37021]' },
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

  // Estado para abrir/fechar o modal de criação de projeto (Imagem 29)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Estados locais dos filtros da barra de ferramentas (Imagem 28)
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
    <div className="min-h-[calc(100vh-4rem)] bg-[#09090B] flex flex-col justify-between py-4 px-4 sm:px-8">
      <div className="max-w-[1160px] w-full mx-auto">
        {/* Topo: Breadcrumb 'Início > Projetos' e barra de pesquisa com botão '+' */}
        <div className="bg-[#09090B] border border-[#27272A] rounded-xs px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-1.5 text-xs">
            <Link
              to="/"
              className="text-[#F4F4F5] hover:underline font-normal"
            >
              Início
            </Link>
            <span className="text-[#A1A1AA]">&gt;</span>
            <span className="text-[#A1A1AA] font-normal">Projetos</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[#141417] border border-[#27272A] rounded-xs overflow-hidden">
              <span className="px-2.5 py-1.5 bg-[#141417] border-r border-[#27272A] text-[#A1A1AA] flex items-center justify-center">
                <Search className="w-3.5 h-3.5 stroke-[2.2]" />
              </span>
              <input
                type="text"
                value={topSearch}
                onChange={(e) => setTopSearch(e.target.value)}
                placeholder="Pesquisar projeto"
                className="w-48 sm:w-60 px-2.5 py-1 text-xs text-white placeholder:text-[#A1A1AA] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              title="Criar novo projeto"
              className="w-7 h-7 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] rounded-xs flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.8]" />
            </button>
          </div>
        </div>

        {/* Barra de Ferramentas (Filtros) */}
        <div className="flex flex-wrap items-end gap-2.5 mb-3">
          {/* Ícone de Funil Azul à esquerda */}
          <div className="pb-1.5 pr-0.5 text-[#F4F4F5]">
            <Filter className="w-3.5 h-3.5 fill-[#F4F4F5]" />
          </div>

          {/* Criador */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[#A1A1AA]">Criador</label>
            <div className="relative w-32">
              <select
                value={creatorFilter}
                onChange={(e) => setCreatorFilter(e.target.value)}
                className="w-full h-8 px-2.5 pr-6 border border-[#27272A] rounded-xs bg-[#141417] text-xs text-[#A1A1AA] appearance-none focus:outline-none focus:border-[#FAFAFA]/45"
              >
                <option value="Todos">Todos</option>
                <option value="Mozart de Marias">Mozart de Marias</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Status */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[#A1A1AA]">Status</label>
            <div className="relative w-28">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full h-8 px-2.5 pr-6 border border-[#27272A] rounded-xs bg-[#141417] text-xs text-[#A1A1AA] appearance-none focus:outline-none focus:border-[#FAFAFA]/45"
              >
                <option value="Todos">Todos</option>
                <option value="Sem Status">Sem Status</option>
                <option value="Ativo">Ativo</option>
                <option value="Confirmado">Confirmado</option>
                <option value="Expirado">Expirado</option>
                <option value="Cancelado">Cancelado</option>
                <option value="Fechado">Fechado</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Período de datas */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[#A1A1AA]">
              Período de datas
            </label>
            <div className="relative w-64">
              <Calendar className="w-3.5 h-3.5 text-[#A1A1AA] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={dateRangeFilter}
                onChange={(e) => setDateRangeFilter(e.target.value)}
                placeholder="-"
                className="w-full h-8 pl-8 pr-3 border border-[#27272A] rounded-xs bg-[#141417] text-xs text-center text-[#A1A1AA] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#FAFAFA]/45"
              />
            </div>
          </div>

          {/* Data de referência */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[#A1A1AA]">
              Data de referência
            </label>
            <div className="relative w-36">
              <select
                value={referenceDateFilter}
                onChange={(e) => setReferenceDateFilter(e.target.value)}
                className="w-full h-8 px-2.5 pr-6 border border-[#27272A] rounded-xs bg-[#141417] text-xs text-[#A1A1AA] truncate appearance-none focus:outline-none focus:border-[#FAFAFA]/45"
              >
                <option value="Primeira data do projeto">
                  Primeira data do projeto
                </option>
                <option value="Data de criação">Data de criação</option>
                <option value="Última atualização">Última atualização</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Nome do Projeto */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[#A1A1AA]">
              Nome do Projeto
            </label>
            <input
              type="text"
              value={projectNameFilter}
              onChange={(e) => setProjectNameFilter(e.target.value)}
              className="w-28 h-8 px-2.5 border border-[#27272A] rounded-xs bg-[#141417] text-xs text-white focus:outline-none focus:border-[#FAFAFA]/45"
            />
          </div>

          {/* Ícone de Ordenação */}
          <div className="pb-1.5 pl-1 text-[#F4F4F5]">
            <ArrowDownWideNarrow className="w-4 h-4" />
          </div>

          {/* Ordenar por */}
          <div className="flex flex-col gap-1">
            <label className="text-[11px] text-[#A1A1AA]">Ordenar por</label>
            <div className="flex items-center gap-1.5">
              <div className="relative w-36">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full h-8 px-2.5 pr-6 border border-[#27272A] rounded-xs bg-[#141417] text-xs text-[#A1A1AA] appearance-none focus:outline-none focus:border-[#FAFAFA]/45"
                >
                  <option value="Data de criação">Data de criação</option>
                  <option value="Nome do Projeto">Nome do Projeto</option>
                  <option value="Data do trabalho">Data do trabalho</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <div className="relative w-20">
                <select
                  value={sortDirection}
                  onChange={(e) => setSortDirection(e.target.value)}
                  className="w-full h-8 px-2.5 pr-6 border border-[#27272A] rounded-xs bg-[#141417] text-xs text-[#A1A1AA] appearance-none focus:outline-none focus:border-[#FAFAFA]/45"
                >
                  <option value="DESC">DESC</option>
                  <option value="ASC">ASC</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Botão Refresh Verde */}
          <button
            type="button"
            onClick={handleResetFilters}
            title="Redefinir filtros"
            className="h-8 px-1.5 text-[#F4F4F5] hover:text-[#E4E4E7] flex items-center justify-center transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 stroke-[2.5]" />
          </button>

          {/* Botão PESQUISAR Azul */}
          <button
            type="button"
            className="h-8 px-3 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-[11px] font-semibold rounded-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Search className="w-3 h-3 stroke-[2.5]" />
            <span>PESQUISAR</span>
          </button>
        </div>

        {/* Legenda de Status à esquerda + Exportação Excel e Paginação à direita */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          {/* Legenda de Status */}
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-[#A1A1AA]">
            {STATUS_LEGEND.map((item) => (
              <div key={item.label} className="flex items-center gap-1">
                <span
                  className={`w-2.5 h-2.5 rounded-full inline-block ${item.color}`}
                />
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          {/* Exportação Excel e Paginação */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              className="h-7 px-2.5 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-[10px] font-semibold uppercase rounded-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3 h-3 stroke-[2.5]" />
              <span>EXPORTAÇÃO EXCEL</span>
            </button>

            <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
              <button
                type="button"
                className="w-6 h-7 bg-[#141417] hover:bg-[#141417] text-[#A1A1AA] rounded-xs flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-xs text-[#A1A1AA]">
                - <strong className="text-white">De</strong> 0
              </span>
              <button
                type="button"
                className="w-6 h-7 bg-[#141417] hover:bg-[#141417] text-[#A1A1AA] rounded-xs flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="relative w-16 ml-1">
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value)}
                className="w-full h-7 px-2 pr-5 border border-[#27272A] rounded-xs bg-[#141417] text-xs text-[#A1A1AA] appearance-none focus:outline-none focus:border-[#FAFAFA]/45"
              >
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
              <ChevronDown className="w-3 h-3 text-[#A1A1AA] absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Corpo Principal: Skeleton de Tabela ou Estado Vazio ('Nenhum registro encontrado') */}
        {isLoading ? (
          <div className="mt-5 w-full border border-[#27272A] rounded-xs overflow-x-auto whitespace-nowrap bg-[#141417]">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="bg-[#27272A] text-white text-[11px] font-medium">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Projeto</th>
                  <th className="py-2.5 px-3">Cliente</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Datas</th>
                  <th className="py-2.5 px-3">Booker</th>
                </tr>
              </thead>
              <tbody>
                <TableRowSkeleton columns={6} rows={5} />
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-24 flex flex-col items-center justify-center text-center animate-content-fade transition-opacity duration-300">
            <p className="text-[19px] text-[#A1A1AA] font-normal">
              Nenhum registro encontrado
            </p>
          </div>
        )}
      </div>

      {/* Rodapé Padrão Évora Models */}
      <footer className="mt-12 pb-6 text-center space-y-2 text-xs text-[#A1A1AA]">
        <div className="flex items-center justify-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#A1A1AA]">
            <Globe className="w-3.5 h-3.5" />
            <span>Idiomas</span>
          </span>
          <button
            type="button"
            className="text-[#F4F4F5] underline font-normal text-[11px] uppercase cursor-pointer"
          >
            ENGLISH
          </button>
          <button
            type="button"
            className="text-[#F4F4F5] hover:underline font-normal text-[11px] uppercase cursor-pointer"
          >
            ESPAÑOL
          </button>
          <button
            type="button"
            className="text-[#F4F4F5] hover:underline font-normal text-[11px] uppercase cursor-pointer"
          >
            PORTUGUÊS
          </button>
        </div>
        <p className="text-[#A1A1AA] text-xs">© Évora Models</p>
      </footer>

      {/* Modal de Criação de Projeto (Imagem 29) */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSaveProject={handleSaveNewProject}
      />
    </div>
  );
}

