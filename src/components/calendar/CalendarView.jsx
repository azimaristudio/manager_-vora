import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Plus,
  LayoutList,
  Filter,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  Download,
  X,
} from 'lucide-react';
import AddForaModal from './modals/AddForaModal';
import AddFeriasModal from './modals/AddFeriasModal';
import AddVooModal from './modals/AddVooModal';
import AddOpcaoModal from './modals/AddOpcaoModal';
import AddPRoupaModal from './modals/AddPRoupaModal';
import AddTrabalhoModal from './modals/AddTrabalhoModal';
import AddVisitaModal from './modals/AddVisitaModal';

const EVENT_LEGEND_ROW_1 = [
  { label: 'Casting', dotColor: 'bg-amber-400', modalKey: null },
  { label: 'Callback', dotColor: 'bg-violet-400', modalKey: null },
  { label: 'Opção', dotColor: 'bg-orange-400', modalKey: 'opcao' },
  { label: 'P. Roupa', dotColor: 'bg-emerald-400', modalKey: 'proupa' },
  { label: 'Trabalho', dotColor: 'bg-blue-400', modalKey: 'trabalho' },
  { label: 'Ensaio fotográfico', dotColor: 'bg-purple-400', modalKey: null },
  { label: 'Fora', dotColor: 'bg-rose-400', modalKey: 'fora' },
  { label: 'Férias', dotColor: 'bg-sky-400', modalKey: 'ferias' },
  { label: 'Compromisso', dotColor: 'bg-indigo-400', modalKey: null },
  { label: 'Visita', dotColor: 'bg-teal-400', modalKey: 'visita' },
  { label: 'Evento', dotColor: 'bg-red-400', modalKey: null },
  { label: 'Vôo', dotColor: 'bg-cyan-400', modalKey: 'voo' },
  {
    label: 'Contratos Internacionais',
    dotColor: 'bg-lime-400',
    modalKey: null,
  },
];

const EVENT_LEGEND_ROW_2 = [
  { label: 'Aniversário', dotColor: 'bg-zinc-300', modalKey: null },
  { label: 'Aniversário do Contato', dotColor: 'bg-zinc-500', modalKey: null },
];

const EVENT_MODAL_OPTIONS = [
  { key: 'fora', label: 'Fora', dotColor: 'bg-rose-400' },
  { key: 'ferias', label: 'Férias', dotColor: 'bg-sky-400' },
  { key: 'voo', label: 'Vôo', dotColor: 'bg-cyan-400' },
  { key: 'opcao', label: 'Opção', dotColor: 'bg-orange-400' },
  { key: 'proupa', label: 'P. Roupa', dotColor: 'bg-emerald-400' },
  { key: 'trabalho', label: 'Trabalho', dotColor: 'bg-blue-400' },
  { key: 'visita', label: 'Visita', dotColor: 'bg-teal-400' },
];

const WEEKDAY_HEADERS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

function formatDateKey(day, monthIndex, year) {
  const dd = String(day).padStart(2, '0');
  const mm = String(monthIndex + 1).padStart(2, '0');
  return `${dd}/${mm}/${year}`;
}

function buildMonthGrid(currentDate) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;

  const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const prevMonthDate = new Date(year, month - 1, 1);
  const nextMonthDate = new Date(year, month + 1, 1);

  const cells = [];

  for (let i = startOffset - 1; i >= 0; i -= 1) {
    const dayNum = daysInPrevMonth - i;
    const m = prevMonthDate.getMonth();
    const y = prevMonthDate.getFullYear();
    cells.push({
      day: dayNum,
      month: m,
      year: y,
      dateKey: formatDateKey(dayNum, m, y),
      isCurrentMonth: false,
      isHighlighted: false,
    });
  }

  for (let dayNum = 1; dayNum <= daysInCurrentMonth; dayNum += 1) {
    const dateKey = formatDateKey(dayNum, month, year);
    cells.push({
      day: dayNum,
      month,
      year,
      dateKey,
      isCurrentMonth: true,
      isHighlighted: dayNum === 30 && month === 9 && year === 2026,
    });
  }

  const remainingCells = 42 - cells.length;
  for (let dayNum = 1; dayNum <= remainingCells; dayNum += 1) {
    const m = nextMonthDate.getMonth();
    const y = nextMonthDate.getFullYear();
    cells.push({
      day: dayNum,
      month: m,
      year: y,
      dateKey: formatDateKey(dayNum, m, y),
      isCurrentMonth: false,
      isHighlighted: false,
    });
  }

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return weeks;
}

export default function CalendarView() {
  const [currentDate, setCurrentDate] = useState(() => new Date(2026, 9, 1));

  const [talentSearch, setTalentSearch] = useState('');
  const [userFilter, setUserFilter] = useState('Você');
  const [activityFilter, setActivityFilter] = useState('11 de 15 selecionados');
  const [divisionFilter, setDivisionFilter] = useState('Todos selecionados');

  const [activeViewMode, setActiveViewMode] = useState('MÊS');
  const [searchDateInput, setSearchDateInput] = useState('');

  const [isAddDropdownOpen, setIsAddDropdownOpen] = useState(false);
  const [isCategoryPopupOpen, setIsCategoryPopupOpen] = useState(false);
  const [activeModalKey, setActiveModalKey] = useState(null);

  const [eventsList, setEventsList] = useState([]);

  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsAddDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePrevMonth = () => {
    setCurrentDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  const handleGoToReferenceMonth = () => {
    setCurrentDate(new Date(2026, 9, 1));
  };

  const handleSearchDate = () => {
    const parts = searchDateInput.trim().split('/');
    if (parts.length === 3) {
      const m = parseInt(parts[1], 10) - 1;
      const y = parseInt(parts[2], 10);
      if (
        !Number.isNaN(m) &&
        !Number.isNaN(y) &&
        m >= 0 &&
        m <= 11 &&
        y > 1900
      ) {
        setCurrentDate(new Date(y, m, 1));
      }
    }
  };

  const dynamicWeeksGrid = useMemo(
    () => buildMonthGrid(currentDate),
    [currentDate]
  );

  const formattedMonthYearLabel = `${
    MONTH_NAMES_PT[currentDate.getMonth()]
  } ${currentDate.getFullYear()}`;

  const handleSelectEventModal = (modalKey) => {
    setIsAddDropdownOpen(false);
    setIsCategoryPopupOpen(false);
    setActiveModalKey(modalKey);
  };

  const handleSaveNewEvent = (eventPayload) => {
    const rawDate = (eventPayload.date || '30/10/2026').trim();
    const matchedOpt = EVENT_MODAL_OPTIONS.find(
      (opt) => opt.color === eventPayload.color || opt.label === eventPayload.type
    );
    setEventsList((prev) => [
      ...prev,
      {
        id: `evt-${Date.now()}`,
        dateKey: rawDate,
        dotColor: matchedOpt?.dotColor || 'bg-zinc-400',
        ...eventPayload,
      },
    ]);
  };

  return (
    <div className="w-full space-y-6 pb-12 select-none">
      {/* Editorial Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="border-l-2 border-white pl-4">
          <h1 className="font-serif text-3xl text-[#F4F4F5] tracking-tight">
            Calendário
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Agenda integrada de castings, provas e trabalhos
          </p>
        </div>

        <div ref={dropdownRef} className="relative self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setIsAddDropdownOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] font-medium text-xs sm:text-sm transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.25]" />
            <span>Novo evento</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {isAddDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-[#141417] border border-[#27272A] rounded-xl shadow-2xl z-40 py-1.5">
              <div className="px-3.5 py-2 border-b border-[#27272A] text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
                Selecione o tipo de evento
              </div>
              {EVENT_MODAL_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleSelectEventModal(opt.key)}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#F4F4F5] hover:bg-[#27272A]/60 flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${opt.dotColor}`}
                  />
                  <span>{opt.label}</span>
                </button>
              ))}
              <div className="border-t border-[#27272A] mt-1 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddDropdownOpen(false);
                    setIsCategoryPopupOpen(true);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 font-medium transition-colors cursor-pointer"
                >
                  Abrir seletor de categoria...
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Two-Column Layout */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* Left Sidebar */}
        <aside className="w-full lg:w-[250px] shrink-0 bg-[#141417] border border-[#27272A] rounded-2xl p-5 space-y-5">
          {/* Multi Horário */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[#F4F4F5]">
              <LayoutList className="w-4 h-4 text-[#A1A1AA]" />
              <h2 className="text-sm font-medium">Multi Horário</h2>
            </div>

            <input
              type="text"
              value={talentSearch}
              onChange={(e) => setTalentSearch(e.target.value)}
              placeholder="Pesquisar talento..."
              className="w-full px-3 py-2 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] placeholder:text-zinc-500 outline-none"
            />

            <button
              type="button"
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Pesquisar</span>
            </button>
          </div>

          <hr className="border-[#27272A]" />

          {/* Filtros */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 text-[#F4F4F5]">
              <Filter className="w-4 h-4 text-[#A1A1AA]" />
              <h2 className="text-sm font-medium">Filtros</h2>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium text-[#A1A1AA]">
                Por usuário
              </label>
              <div className="relative">
                <select
                  value={userFilter}
                  onChange={(e) => setUserFilter(e.target.value)}
                  className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
                >
                  <option value="Você">Você</option>
                  <option value="Todos">Todos</option>
                  <option value="Mozart de Marias">Mozart de Marias</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium text-[#A1A1AA]">
                Por atividade
              </label>
              <div className="relative">
                <select
                  value={activityFilter}
                  onChange={(e) => setActivityFilter(e.target.value)}
                  className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
                >
                  <option value="11 de 15 selecionados">
                    11 de 15 selecionados
                  </option>
                  <option value="Todas as atividades">
                    Todas as atividades
                  </option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium text-[#A1A1AA]">
                Por divisão
              </label>
              <div className="relative">
                <select
                  value={divisionFilter}
                  onChange={(e) => setDivisionFilter(e.target.value)}
                  className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
                >
                  <option value="Todos selecionados">
                    Todos selecionados
                  </option>
                  <option value="Fashion">Fashion</option>
                  <option value="Comercial">Comercial</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="pt-1">
              <button
                type="button"
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#A1A1AA]" />
                <span>Exportar calendário</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Right Main Calendar Area */}
        <main className="flex-1 min-w-0 w-full space-y-4">
          {/* Calendar Toolbar Card */}
          <div className="bg-[#141417] border border-[#27272A] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  title="Mês anterior"
                  className="p-2 rounded-lg bg-transparent border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  title="Próximo mês"
                  className="p-2 rounded-lg bg-transparent border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleGoToReferenceMonth}
                title="Voltar para Outubro 2026"
                className="px-3 py-1.5 rounded-lg bg-transparent border border-[#27272A] text-xs font-medium text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
              >
                Hoje
              </button>

              <h2 className="font-serif text-xl sm:text-2xl text-[#F4F4F5] tracking-tight ml-1">
                {formattedMonthYearLabel}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="bg-[#09090B] border border-[#27272A] p-1 rounded-xl inline-flex flex-wrap items-center gap-0.5">
                {[
                  { key: 'LISTA MÊS', label: 'Lista Mês' },
                  { key: 'LISTA SEMANA', label: 'Lista Semana' },
                  { key: 'LISTA DIA', label: 'Lista Dia' },
                  { key: 'MÊS', label: 'Mês' },
                  { key: 'SEMANA', label: 'Semana' },
                  { key: 'DIA', label: 'Dia' },
                ].map((mode) => {
                  const isActive = activeViewMode === mode.key;
                  return (
                    <button
                      key={mode.key}
                      type="button"
                      onClick={() => setActiveViewMode(mode.key)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#27272A] text-white border border-zinc-600/60 font-medium'
                          : 'text-[#A1A1AA] hover:text-[#F4F4F5] border border-transparent'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>

              <div className="inline-flex items-center bg-[#09090B] border border-[#27272A] focus-within:border-zinc-400 rounded-lg overflow-hidden h-9">
                <CalendarIcon className="w-3.5 h-3.5 text-[#A1A1AA] ml-2.5 shrink-0" />
                <input
                  type="text"
                  value={searchDateInput}
                  onChange={(e) => setSearchDateInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearchDate();
                  }}
                  placeholder="dd/mm/aaaa"
                  className="w-24 h-full px-2 bg-transparent text-xs text-[#F4F4F5] placeholder:text-zinc-500 outline-none tabular-nums"
                />
                <button
                  type="button"
                  onClick={handleSearchDate}
                  title="Ir para data"
                  className="px-2.5 h-full border-l border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Refined Monochrome Semantic Dot Legend */}
          <div className="space-y-1.5 flex flex-col items-center">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {EVENT_LEGEND_ROW_1.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    if (item.modalKey) {
                      handleSelectEventModal(item.modalKey);
                    }
                  }}
                  title={
                    item.modalKey
                      ? `Clique para criar ${item.label}`
                      : item.label
                  }
                  className={`bg-[#141417] border border-[#27272A] text-[#F4F4F5] text-[11px] font-medium px-2.5 py-1 rounded-full inline-flex items-center gap-1.5 transition-colors ${
                    item.modalKey
                      ? 'hover:border-zinc-500 hover:bg-[#27272A]/60 cursor-pointer'
                      : 'cursor-default'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${item.dotColor}`}
                  />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {EVENT_LEGEND_ROW_2.map((item) => (
                <span
                  key={item.label}
                  className="bg-[#141417] border border-[#27272A] text-[#A1A1AA] text-[11px] font-medium px-2.5 py-1 rounded-full inline-flex items-center gap-1.5"
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${item.dotColor}`}
                  />
                  <span>{item.label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Monthly Calendar Grid */}
          <div className="border border-[#27272A] rounded-2xl overflow-hidden bg-[#141417]">
            <div className="overflow-x-auto">
              <div className="min-w-[680px]">
                {/* Weekday Headers */}
                <div className="grid grid-cols-7 border-b border-[#27272A] bg-[#09090B]/70">
                  {WEEKDAY_HEADERS.map((weekday) => (
                    <div
                      key={weekday}
                      className="py-2.5 text-center text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA] border-r last:border-r-0 border-[#27272A]"
                    >
                      {weekday}
                    </div>
                  ))}
                </div>

                {/* Day Cells */}
                <div className="divide-y divide-[#27272A]">
                  {dynamicWeeksGrid.map((week, weekIdx) => (
                    <div key={weekIdx} className="grid grid-cols-7">
                      {week.map((cell) => {
                        const dayEvents = eventsList.filter(
                          (ev) => ev.dateKey === cell.dateKey
                        );

                        return (
                          <div
                            key={cell.dateKey}
                            onClick={() => setIsCategoryPopupOpen(true)}
                            className={`min-h-[110px] p-2 border-r last:border-r-0 border-[#27272A] flex flex-col justify-between transition-colors cursor-pointer ${
                              cell.isCurrentMonth
                                ? 'bg-[#141417] hover:bg-white/[0.03]'
                                : 'bg-[#09090B]/40 hover:bg-white/[0.02]'
                            }`}
                          >
                            <div className="flex justify-end">
                              <span
                                className={`text-xs leading-none tabular-nums flex items-center justify-center ${
                                  cell.isHighlighted
                                    ? 'w-6 h-6 rounded-full bg-[#FAFAFA] text-[#09090B] font-semibold shadow-sm'
                                    : cell.isCurrentMonth
                                    ? 'text-[#F4F4F5] font-medium p-1'
                                    : 'text-zinc-600 font-normal p-1'
                                }`}
                              >
                                {cell.day}
                              </span>
                            </div>

                            {dayEvents.length > 0 && (
                              <div
                                className="mt-1.5 space-y-1"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {dayEvents.map((ev) => (
                                  <div
                                    key={ev.id}
                                    className="bg-[#09090B] border border-[#27272A] text-[#F4F4F5] text-[10px] px-2 py-1 rounded-md truncate font-medium flex items-center gap-1.5"
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                        ev.dotColor || 'bg-zinc-400'
                                      }`}
                                    />
                                    <span className="truncate">{ev.title}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Category Selector Popup */}
      {isCategoryPopupOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-content-fade"
          onClick={() => setIsCategoryPopupOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-[#141417] w-full max-w-sm rounded-2xl shadow-2xl border border-[#27272A] ring-1 ring-inset ring-white/[0.06] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#27272A]">
              <h3 className="font-serif text-lg font-medium text-[#F4F4F5]">
                O que você gostaria de agendar?
              </h3>
              <button
                type="button"
                onClick={() => setIsCategoryPopupOpen(false)}
                className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6">
              <div className="relative">
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      handleSelectEventModal(e.target.value);
                    }
                  }}
                  className="w-full h-10 px-3 pr-8 border border-[#27272A] focus:border-zinc-400 rounded-lg bg-[#09090B] text-xs font-medium text-[#F4F4F5] appearance-none outline-none cursor-pointer"
                >
                  <option value="" disabled>
                    Selecione a categoria do evento
                  </option>
                  {EVENT_MODAL_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#A1A1AA] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Event Creation Modals */}
      <AddForaModal
        isOpen={activeModalKey === 'fora'}
        onClose={() => setActiveModalKey(null)}
        onSave={handleSaveNewEvent}
      />

      <AddFeriasModal
        isOpen={activeModalKey === 'ferias'}
        onClose={() => setActiveModalKey(null)}
        onSave={handleSaveNewEvent}
      />

      <AddVooModal
        isOpen={activeModalKey === 'voo'}
        onClose={() => setActiveModalKey(null)}
        onSave={handleSaveNewEvent}
      />

      <AddOpcaoModal
        isOpen={activeModalKey === 'opcao'}
        onClose={() => setActiveModalKey(null)}
        onSave={handleSaveNewEvent}
      />

      <AddPRoupaModal
        isOpen={activeModalKey === 'proupa'}
        onClose={() => setActiveModalKey(null)}
        onSave={handleSaveNewEvent}
      />

      <AddTrabalhoModal
        isOpen={activeModalKey === 'trabalho'}
        onClose={() => setActiveModalKey(null)}
        onSave={handleSaveNewEvent}
      />

      <AddVisitaModal
        isOpen={activeModalKey === 'visita'}
        onClose={() => setActiveModalKey(null)}
        onSave={handleSaveNewEvent}
      />
    </div>
  );
}
