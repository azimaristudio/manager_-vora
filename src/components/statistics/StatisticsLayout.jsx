import React, { useState, useRef, useEffect } from 'react';
import {
  ListOrdered,
  Activity,
  Mail,
  Download,
  ChevronDown,
  BarChart3,
} from 'lucide-react';
import ActivitiesStats from './ActivitiesStats';
import PackagesStats from './PackagesStats';

const MAIN_TABS = [
  { key: 'ranking', label: 'Ranking', Icon: ListOrdered },
  { key: 'atividades', label: 'Atividades', Icon: Activity },
  { key: 'pacotes', label: 'Pacotes', Icon: Mail },
];

const RANKING_SUB_MENUS = [
  {
    key: 'talentos',
    label: 'Talentos',
    pageTitle: 'Ranking de Talentos',
    tableColumnHeader: 'Talento',
  },
  {
    key: 'clientes',
    label: 'Clientes',
    pageTitle: 'Ranking de Clientes',
    tableColumnHeader: 'Cliente',
  },
  {
    key: 'departamentos',
    label: 'Departamentos',
    pageTitle: 'Ranking de Departamentos',
    tableColumnHeader: 'Departamento',
  },
];

function getCurrencySymbol(currencyLabel) {
  if (currencyLabel.startsWith('USD')) return '$';
  if (currencyLabel.startsWith('EUR')) return '€';
  return 'R$';
}

export default function StatisticsLayout() {
  const [activeMainTab, setActiveMainTab] = useState('ranking');
  const [activeRankingSubMenu, setActiveRankingSubMenu] = useState('talentos');

  const [dateFrom, setDateFrom] = useState('01/01/2026');
  const [dateTo, setDateTo] = useState('31/10/2026');
  const [currency, setCurrency] = useState('BRL - Brazil Real');
  const [gender, setGender] = useState('Todos');
  const [booker, setBooker] = useState('Você');
  const [responsibleBooker, setResponsibleBooker] = useState('Qualquer');
  const [jobType, setJobType] = useState('Apenas trabalhos fechados');
  const [analyzeByClosingDate, setAnalyzeByClosingDate] = useState(false);
  const [classificationLimit, setClassificationLimit] = useState('10');
  const [showActiveTalentsWithoutJobs, setShowActiveTalentsWithoutJobs] =
    useState(false);
  const [includeExtraCommission, setIncludeExtraCommission] = useState(true);

  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const exportRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exportRef.current && !exportRef.current.contains(event.target)) {
        setIsExportDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentRankingConfig =
    RANKING_SUB_MENUS.find((item) => item.key === activeRankingSubMenu) ||
    RANKING_SUB_MENUS[0];

  const currencySymbol = getCurrencySymbol(currency);
  const currencyCode = currency.split(' ')[0] || 'BRL';

  return (
    <div className="w-full space-y-6 pb-12 select-none">
      {/* Editorial Header + Main Segmented Control */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="border-l-2 border-white pl-4">
          <h1 className="font-serif text-3xl text-[#F4F4F5] tracking-tight">
            Estatísticas
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Rankings de faturamento, conversão e performance
          </p>
        </div>

        <div className="bg-[#141417] border border-[#27272A] p-1 rounded-xl inline-flex flex-wrap items-center gap-1 self-start lg:self-auto">
          {MAIN_TABS.map(({ key, label, Icon }) => {
            const isActive = activeMainTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveMainTab(key)}
                className={`px-4 py-2 rounded-lg inline-flex items-center gap-2 text-xs transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#27272A] text-white border border-zinc-600/60 font-medium'
                    : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.03] border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Tab Content: Ranking (12-column structured layout) */}
      {activeMainTab === 'ranking' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Vertical Navigation Card */}
          <aside className="lg:col-span-2 bg-[#141417] border border-[#27272A] rounded-2xl p-2 flex lg:flex-col gap-1 overflow-x-auto">
            {RANKING_SUB_MENUS.map((sub) => {
              const isSubActive = activeRankingSubMenu === sub.key;
              return (
                <button
                  key={sub.key}
                  type="button"
                  onClick={() => setActiveRankingSubMenu(sub.key)}
                  className={`w-auto lg:w-full whitespace-nowrap text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                    isSubActive
                      ? 'bg-[#27272A] text-white border border-zinc-600/60 font-medium'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.03] border border-transparent'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </aside>

          {/* Center: Opções & Filtros Card */}
          <section className="lg:col-span-5 bg-[#141417] border border-[#27272A] rounded-2xl p-6 space-y-5">
            <div className="pb-3 border-b border-[#27272A] flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-[#F4F4F5]">
                  Opções &amp; Filtros
                </h2>
                <p className="text-[11px] text-[#A1A1AA] mt-0.5">
                  Configure período, moeda e critérios de apuração
                </p>
              </div>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#09090B] border border-[#27272A] text-[#A1A1AA]">
                {currentRankingConfig.label}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* De */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-medium text-[#A1A1AA]">
                  De
                </label>
                <input
                  type="text"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full h-9 px-3 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] outline-none tabular-nums"
                />
              </div>

              {/* Até */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-medium text-[#A1A1AA]">
                  Até
                </label>
                <input
                  type="text"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full h-9 px-3 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] outline-none tabular-nums"
                />
              </div>

              {/* Moeda */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-medium text-[#A1A1AA]">
                  Moeda
                </label>
                <div className="relative">
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
                  >
                    <option value="BRL - Brazil Real">BRL - Brazil Real</option>
                    <option value="USD - US Dollar">USD - US Dollar</option>
                    <option value="EUR - Euro">EUR - Euro</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Gênero (Talentos) */}
              {activeRankingSubMenu === 'talentos' && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-medium text-[#A1A1AA]">
                    Gênero
                  </label>
                  <div className="relative">
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
                    >
                      <option value="Todos">Todos</option>
                      <option value="Feminino">Feminino</option>
                      <option value="Masculino">Masculino</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              )}

              {/* Booker (Talentos & Clientes) */}
              {(activeRankingSubMenu === 'talentos' ||
                activeRankingSubMenu === 'clientes') && (
                <>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-medium text-[#A1A1AA]">
                      Booker
                    </label>
                    <div className="relative">
                      <select
                        value={booker}
                        onChange={(e) => setBooker(e.target.value)}
                        className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
                      >
                        <option value="Você">Você</option>
                        <option value="Todos">Todos</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-medium text-[#A1A1AA]">
                      Booker responsável
                    </label>
                    <div className="relative">
                      <select
                        value={responsibleBooker}
                        onChange={(e) => setResponsibleBooker(e.target.value)}
                        className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
                      >
                        <option value="Qualquer">Qualquer</option>
                        <option value="Mozart de Marias">
                          Mozart de Marias
                        </option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </>
              )}

              {/* Tipo de Trabalhos */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-medium text-[#A1A1AA]">
                  Tipo de trabalhos
                </label>
                <div className="relative">
                  <select
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value)}
                    className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
                  >
                    <option value="Apenas trabalhos fechados">
                      Apenas trabalhos fechados
                    </option>
                    <option value="Todos os trabalhos">
                      Todos os trabalhos
                    </option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Classificação até */}
              {(activeRankingSubMenu === 'talentos' ||
                activeRankingSubMenu === 'clientes') && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-medium text-[#A1A1AA]">
                    Classificação até
                  </label>
                  <div className="relative">
                    <select
                      value={classificationLimit}
                      onChange={(e) => setClassificationLimit(e.target.value)}
                      className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
                    >
                      <option value="10">Top 10</option>
                      <option value="25">Top 25</option>
                      <option value="50">Top 50</option>
                      <option value="100">Top 100</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              )}
            </div>

            {/* Checkboxes */}
            <div className="space-y-2.5 pt-2 border-t border-[#27272A]">
              <label className="flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer">
                <input
                  type="checkbox"
                  checked={analyzeByClosingDate}
                  onChange={(e) => setAnalyzeByClosingDate(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#FAFAFA] cursor-pointer"
                />
                <span>Analisar por data de fechamento de trabalho</span>
              </label>

              {activeRankingSubMenu === 'talentos' && (
                <label className="flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showActiveTalentsWithoutJobs}
                    onChange={(e) =>
                      setShowActiveTalentsWithoutJobs(e.target.checked)
                    }
                    className="w-4 h-4 rounded accent-[#FAFAFA] cursor-pointer"
                  />
                  <span>Mostrar talentos ativos sem trabalhos</span>
                </label>
              )}

              {(activeRankingSubMenu === 'clientes' ||
                activeRankingSubMenu === 'departamentos') && (
                <label className="flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeExtraCommission}
                    onChange={(e) =>
                      setIncludeExtraCommission(e.target.checked)
                    }
                    className="w-4 h-4 rounded accent-[#FAFAFA] cursor-pointer"
                  />
                  <span>Incluir comissão extra</span>
                </label>
              )}
            </div>

            {/* Actions: 1 White CTA + 1 Outline Button */}
            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-xs font-medium transition-colors cursor-pointer"
              >
                <span>Carregar dados</span>
              </button>

              <div ref={exportRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsExportDropdownOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#A1A1AA]" />
                  <span>Exportar</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA]" />
                </button>

                {isExportDropdownOpen && (
                  <div className="absolute left-0 mt-1.5 w-40 bg-[#141417] border border-[#27272A] rounded-xl shadow-2xl py-1.5 z-30 text-xs text-[#F4F4F5]">
                    <button
                      type="button"
                      onClick={() => setIsExportDropdownOpen(false)}
                      className="w-full px-3.5 py-2 text-left hover:bg-[#27272A]/60 transition-colors cursor-pointer"
                    >
                      Exportar Excel
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsExportDropdownOpen(false)}
                      className="w-full px-3.5 py-2 text-left hover:bg-[#27272A]/60 transition-colors cursor-pointer"
                    >
                      Exportar PDF
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Right: Ranking Results Card */}
          <section className="lg:col-span-5 bg-[#141417] border border-[#27272A] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#27272A]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#A1A1AA]">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <h2 className="font-serif text-lg font-medium text-[#F4F4F5]">
                  {currentRankingConfig.pageTitle}
                </h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#09090B] border border-[#27272A] text-[#A1A1AA] tabular-nums">
                {currencyCode}
              </span>
            </div>

            {/* Subtle Emerald Total Summary Bar */}
            <div className="bg-[#09090B] border border-[#27272A] border-l-2 border-l-emerald-400 rounded-xl px-4 py-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                  Faturamento total
                </p>
                <p className="text-[11px] text-zinc-500 mt-0.5 tabular-nums">
                  {dateFrom} — {dateTo}
                </p>
              </div>
              <span className="text-xl font-bold text-[#F4F4F5] tabular-nums">
                {currencySymbol} 0,00
              </span>
            </div>

            {/* Ranking Table */}
            <div className="border border-[#27272A] rounded-xl overflow-hidden bg-[#09090B]/40">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-[#09090B]/80 border-b border-[#27272A] text-[11px] uppercase tracking-wider text-[#A1A1AA] font-medium">
                      <th className="py-3 px-4">#</th>
                      <th className="py-3 px-4">
                        {currentRankingConfig.tableColumnHeader}
                      </th>
                      <th className="py-3 px-4 text-right">Faturamento</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td
                        colSpan={3}
                        className="py-12 px-4 text-center text-xs text-[#A1A1AA]"
                      >
                        Nenhum dado de faturamento para os filtros selecionados.
                      </td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#141417] border-t border-[#27272A] text-xs font-semibold text-[#F4F4F5]">
                      <td colSpan={2} className="py-3 px-4">
                        Total
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-emerald-400">
                        {currencySymbol} 0,00
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeMainTab === 'atividades' && <ActivitiesStats />}

      {activeMainTab === 'pacotes' && <PackagesStats />}
    </div>
  );
}
