import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowDownWideNarrow,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Plus,
  Package,
  PackageOpen,
  Send,
  Search,
} from 'lucide-react';
import Header from '../Header';

export default function PackagesList() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('criados'); // 'criados' | 'enviados'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedDateMode, setSelectedDateMode] = useState('Datas');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [pageSize, setPageSize] = useState('30');

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] flex flex-col font-sans select-none">
      {/* Cabeçalho Superior Responsivo */}
      <Header />

      {/* Container Principal */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto p-4 md:px-8 md:py-5 space-y-6 pb-12">
        {/* Editorial Header */}
        <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="border-l-2 border-white pl-4">
            <h1 className="font-serif text-3xl text-[#F4F4F5] tracking-tight">
              Pacotes
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Seleções de talentos enviadas para aprovação de clientes
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[#141417] border border-[#27272A] rounded-xl px-4 py-2.5 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] shrink-0">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-lg font-bold text-[#F4F4F5] leading-none tabular-nums">
                    0
                  </div>
                  <div className="text-[11px] text-[#A1A1AA] mt-1">Criados</div>
                </div>
              </div>

              <div className="bg-[#141417] border border-[#27272A] rounded-xl px-4 py-2.5 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-emerald-400 shrink-0">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-lg font-bold text-[#F4F4F5] leading-none tabular-nums">
                    0
                  </div>
                  <div className="text-[11px] text-[#A1A1AA] mt-1">Enviados</div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/pacotes/novo')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] font-medium text-xs sm:text-sm transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.25]" />
              <span>Criar pacote</span>
            </button>
          </div>
        </header>

        {/* Segmented Tabs + Filter Bar */}
        <div className="space-y-4">
          <div className="bg-[#141417] border border-[#27272A] p-1 rounded-xl inline-flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('criados')}
              className={`px-4 py-2 rounded-lg inline-flex items-center gap-2 text-xs transition-colors cursor-pointer ${
                activeTab === 'criados'
                  ? 'bg-[#27272A] text-white border border-zinc-600/60 font-medium'
                  : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.03] border border-transparent'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Pacotes Criados</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('enviados')}
              className={`px-4 py-2 rounded-lg inline-flex items-center gap-2 text-xs transition-colors cursor-pointer ${
                activeTab === 'enviados'
                  ? 'bg-[#27272A] text-white border border-zinc-600/60 font-medium'
                  : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.03] border border-transparent'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Pacotes Enviados</span>
            </button>
          </div>

          <div className="bg-[#141417] border border-[#27272A] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 flex-1">
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Pesquisar pacote..."
                    className="w-full h-9 pl-8 pr-3 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 text-xs text-[#F4F4F5] placeholder:text-zinc-500 rounded-lg outline-none"
                  />
                </div>

                <div className="relative w-40">
                  <select
                    value={selectedUser}
                    onChange={(e) => setSelectedUser(e.target.value)}
                    className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 text-xs text-[#F4F4F5] rounded-lg appearance-none outline-none cursor-pointer"
                  >
                    <option value="">Usuário</option>
                    <option value="mozart">Mozart de Marias</option>
                    <option value="equipe">Equipe da Agência</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <div className="relative w-40">
                  <select
                    value={selectedDateMode}
                    onChange={(e) => setSelectedDateMode(e.target.value)}
                    className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 text-xs text-[#F4F4F5] rounded-lg appearance-none outline-none cursor-pointer"
                  >
                    <option value="Datas">Datas</option>
                    <option value="Criado em">Data de Criação</option>
                    <option value="Enviado em">Data de Envio</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <button
                  type="button"
                  title="Inverter ordenação"
                  className="p-2 rounded-lg bg-transparent border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
                >
                  <ArrowDownWideNarrow className="w-4 h-4" />
                </button>

                <div className="relative w-28">
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 text-xs text-[#F4F4F5] rounded-lg appearance-none outline-none cursor-pointer"
                  >
                    <option value="">Ano</option>
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <div className="relative w-32">
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 text-xs text-[#F4F4F5] rounded-lg appearance-none outline-none cursor-pointer"
                  >
                    <option value="">Mês</option>
                    <option value="01">Janeiro</option>
                    <option value="02">Fevereiro</option>
                    <option value="03">Março</option>
                    <option value="10">Outubro</option>
                    <option value="11">Novembro</option>
                    <option value="12">Dezembro</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Summary & Pagination */}
            <div className="pt-3 border-t border-[#27272A] flex flex-wrap items-center justify-between gap-3 text-xs text-[#A1A1AA]">
              <div>
                <span>Total de pacotes: </span>
                <strong className="font-semibold text-[#F4F4F5] tabular-nums">
                  0
                </strong>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="relative w-16">
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(e.target.value)}
                    className="w-full h-8 px-2.5 pr-6 bg-[#09090B] border border-[#27272A] text-[#F4F4F5] text-xs rounded-lg appearance-none outline-none cursor-pointer"
                  >
                    <option value="30">30</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                  </select>
                  <ChevronDown className="w-3 h-3 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <span className="tabular-nums">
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
              </div>
            </div>
          </div>
        </div>

        {/* Standardized Empty State */}
        <div className="bg-[#141417] border border-[#27272A] rounded-2xl py-16 px-6 flex flex-col items-center justify-center text-center animate-content-fade">
          <div className="w-12 h-12 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] mb-4">
            <PackageOpen className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-lg font-medium text-[#F4F4F5]">
            Nenhum pacote encontrado
          </h3>
          <p className="text-xs text-[#A1A1AA] mt-1.5 max-w-md leading-relaxed">
            {activeTab === 'criados'
              ? 'Crie um pacote personalizado de talentos para apresentar portfólios e composites aos seus clientes.'
              : 'Nenhum pacote foi enviado no período ou filtros selecionados.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/pacotes/novo')}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Criar pacote</span>
          </button>
        </div>
      </main>
    </div>
  );
}
