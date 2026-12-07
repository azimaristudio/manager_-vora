import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCountUp } from '../hooks/useCountUp';
import { useAuth } from '../context/AuthContext';
import { KpiCardSkeleton, AgendaItemSkeleton } from '../components/ui/Skeleton';
import {
  Plus,
  Calendar,
  Users,
  FileSignature,
  Mail,
  Clock,
  TrendingUp,
  Cake,
  AlertTriangle,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  Send,
  Eye,
  EyeOff,
} from 'lucide-react';

const UPCOMING_EVENTS_48H = [
  {
    id: 'evt-1',
    dayLabel: 'Hoje',
    time: '09:30',
    type: 'Casting',
    badgeBg: 'bg-amber-500/15 text-amber-400 border border-amber-500/20',
    talent: 'Sophia Évora',
    client: 'Vogue Brasil • Editorial Resort',
    location: 'Estúdio Bob Wolfenson (SP)',
  },
  {
    id: 'evt-2',
    dayLabel: 'Hoje',
    time: '11:00',
    type: 'P. Roupa',
    badgeBg: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20',
    talent: 'Helena Valente',
    client: 'Animale • Coleção Inverno',
    location: 'Showroom Jardins',
  },
  {
    id: 'evt-3',
    dayLabel: 'Hoje',
    time: '14:30',
    type: 'Trabalho',
    badgeBg: 'bg-blue-500/15 text-blue-400 border border-blue-500/20',
    talent: 'Lucas Montenegro',
    client: 'Natura Homem • Campanha TV',
    location: 'O2 Filmes • Cotia',
  },
  {
    id: 'evt-4',
    dayLabel: 'Hoje',
    time: '17:00',
    type: 'Callback',
    badgeBg: 'bg-violet-500/15 text-violet-400 border border-violet-500/20',
    talent: 'Valentina Costa',
    client: 'Arezzo • Campanha Digital',
    location: 'Online / Zoom Casting',
  },
  {
    id: 'evt-5',
    dayLabel: 'Amanhã',
    time: '08:15',
    type: 'Vôo',
    badgeBg: 'bg-zinc-500/15 text-zinc-300 border border-zinc-500/25',
    talent: 'Gabriel Albuquerque',
    client: 'LATAM LA3412 (REC → GRU)',
    location: 'Aeroporto Internacional do Recife',
  },
  {
    id: 'evt-6',
    dayLabel: 'Amanhã',
    time: '13:00',
    type: 'Ensaio fotográfico',
    badgeBg: 'bg-zinc-500/15 text-zinc-300 border border-zinc-500/25',
    talent: 'Amber Rodrigues',
    client: 'Atualização de Book & Polaroids',
    location: 'Azimari Studio • Recife',
  },
];

const SIX_MONTH_PERFORMANCE = [
  { month: 'Jun', revenue: 94, jobs: 11, label: 'R$ 94k' },
  { month: 'Jul', revenue: 112, jobs: 14, label: 'R$ 112k' },
  { month: 'Ago', revenue: 105, jobs: 12, label: 'R$ 105k' },
  { month: 'Set', revenue: 138, jobs: 16, label: 'R$ 138k' },
  { month: 'Out', revenue: 156, jobs: 19, label: 'R$ 156k' },
  { month: 'Nov', revenue: 148.5, jobs: 18, label: 'R$ 148,5k', isCurrent: true },
];

const BIRTHDAYS_TODAY = [
  {
    id: 'bday-1',
    name: 'Helena Valente',
    role: 'Talento • Modelo Fashion',
    ageOrNote: 'Completa 24 anos hoje',
    email: 'helena.valente@evoramodels.com.br',
    category: 'Talento',
  },
  {
    id: 'bday-2',
    name: 'Ricardo Vasconcelos',
    role: 'Cliente • Diretor de Casting (O2 Filmes)',
    ageOrNote: 'Contato VIP • São Paulo',
    email: 'ricardo.casting@o2filmes.com.br',
    category: 'Cliente',
  },
  {
    id: 'bday-3',
    name: 'Camila Queiroz',
    role: 'Cliente • Produtora Executiva (Conspiração)',
    ageOrNote: 'Parceira Comercial • Rio de Janeiro',
    email: 'camila@conspiracao.com.br',
    category: 'Cliente',
  },
];

const INCOMPLETE_PROFILES = [
  {
    id: 'inc-1',
    talentName: 'Sophia Évora',
    status: 'Ativo',
    missing: ['Snaps', 'Docs'],
    note: 'Aguardando upload de Polaroids atuais e RG/CPF digitalizado',
  },
  {
    id: 'inc-2',
    talentName: 'Gabriel Albuquerque',
    status: 'Ativo',
    missing: ['Book'],
    note: 'CompoMake possui apenas 2 de 5 fotos obrigatórias',
  },
  {
    id: 'inc-3',
    talentName: 'Amber Rodrigues',
    status: 'Ativo',
    missing: ['Docs'],
    note: 'Autorização de Direito de Imagem (Kids & Teens) pendente',
  },
  {
    id: 'inc-4',
    talentName: 'Lucas Montenegro',
    status: 'Ativo',
    missing: ['Snaps', 'Book'],
    note: 'Atualizar medidas de manequim e vídeo de apresentação',
  },
];

const MINI_CALENDAR_WEEKDAYS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const EVENT_DAYS_NOV = new Set([2, 4, 6, 9, 11, 14, 17, 18, 20, 23, 24, 26, 28, 30]);

function FinancialBarColumn({ item, index, maxRevenue, showFinancials }) {
  const heightPercent = Math.round((item.revenue / maxRevenue) * 100);
  const animatedRevenue = useCountUp(item.revenue, showFinancials, 850, index * 50);
  const animatedJobs = useCountUp(item.jobs, showFinancials, 850, index * 50);

  const hasDecimal = item.revenue % 1 !== 0;
  const formattedLabel = showFinancials
    ? `R$ ${
        hasDecimal
          ? animatedRevenue.toFixed(1).replace('.', ',')
          : Math.round(animatedRevenue)
      }k`
    : 'R$ 0';

  return (
    <div className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
      <span
        className={`text-[10px] font-semibold tabular-nums transition-opacity duration-300 ${
          showFinancials
            ? item.isCurrent
              ? 'text-emerald-400 opacity-95'
              : 'text-[#A1A1AA] opacity-85 group-hover:opacity-100'
            : 'text-[#A1A1AA] opacity-60'
        }`}
      >
        {formattedLabel}
      </span>
      <div className="w-full max-w-[38px] bg-white/5 rounded-t-md h-24 flex items-end overflow-hidden p-0.5 border border-[#27272A]">
        <div
          style={{
            height: showFinancials ? `${heightPercent}%` : '0%',
            transitionDelay: showFinancials ? `${index * 50}ms` : '0ms',
          }}
          className={`w-full rounded-t-sm ${
            showFinancials ? 'transition-all duration-700 ease-out' : 'transition-none'
          } ${
            item.isCurrent
              ? 'bg-gradient-to-t from-emerald-600 to-emerald-400'
              : 'bg-indigo-500/40 group-hover:bg-indigo-500/60'
          }`}
        />
      </div>
      <div className="text-center">
        <span
          className={`block text-[11px] font-semibold ${
            item.isCurrent ? 'text-[#F4F4F5]' : 'text-[#A1A1AA]'
          }`}
        >
          {item.month}
        </span>
        <span className="block text-[9px] text-[#A1A1AA] tabular-nums">
          {Math.round(animatedJobs)} jobs
        </span>
      </div>
    </div>
  );
}

export default function Dashboard({
  talents = [],
  projectsMap = {},
  workspaceName = 'Évora Models',
  isLoading: externalLoading,
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isMounted, setIsMounted] = useState(false);
  const [localLoading, setLocalLoading] = useState(true);
  const [selectedCalDay, setSelectedCalDay] = useState(23);
  const [eventFilter, setEventFilter] = useState('TODOS');
  const [showFinancials, setShowFinancials] = useState(false);

  const isLoading = externalLoading ?? localLoading;

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setIsMounted(true);
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLocalLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const activeTalentsCount = talents.filter((t) => t.status === 'Ativo').length;
  const standbyTalentsCount = talents.filter((t) => t.status === 'Stand by').length;
  const activeProjectsCount = Math.max(12, Object.keys(projectsMap).length + 11);

  const kpiActive = isMounted && !isLoading;
  const animatedTodayEvents = useCountUp(6, kpiActive, 800, 60);
  const animatedActiveTalents = useCountUp(activeTalentsCount, kpiActive, 900, 120);
  const animatedStandbyTalents = useCountUp(standbyTalentsCount, kpiActive, 900, 120);
  const animatedPendingCount = useCountUp(4, kpiActive, 800, 180);
  const animatedActiveProjects = useCountUp(activeProjectsCount, kpiActive, 900, 180);
  const animatedWebmailPackages = useCountUp(9, kpiActive, 850, 240);

  const animatedSemestralTotal = useCountUp(753500, showFinancials, 950);
  const animatedSemestralGrowth = useCountUp(18.4, showFinancials, 900);
  const animatedMonthlyRev = useCountUp(148500, showFinancials, 950);
  const animatedMonthlyGoal = useCountUp(180000, showFinancials, 950);
  const animatedMonthlyPct = useCountUp(82.5, showFinancials, 950);
  const animatedConvPct = useCountUp(34, showFinancials, 950);
  const animatedClosedJobs = useCountUp(18, showFinancials, 950);
  const animatedTotalCastings = useCountUp(53, showFinancials, 950);
  const animatedPkgPct = useCountUp(68, showFinancials, 950);
  const animatedSelectedPkgs = useCountUp(15, showFinancials, 950);
  const animatedSentPkgs = useCountUp(22, showFinancials, 950);
  const animatedCommissions = useCountUp(29700, showFinancials, 950);

  const filteredEvents =
    eventFilter === 'TODOS'
      ? UPCOMING_EVENTS_48H
      : UPCOMING_EVENTS_48H.filter((e) => e.dayLabel === eventFilter);

  const maxRevenue = Math.max(...SIX_MONTH_PERFORMANCE.map((m) => m.revenue));

  const novOffset = 6;
  const novDays = Array.from({ length: 30 }, (_, i) => i + 1);

  const entranceClass = isMounted
    ? 'opacity-100 translate-y-0'
    : 'opacity-0 translate-y-2';

  return (
    <div className="w-full pb-16 space-y-6 select-none">
      {/* 1. CABEÇALHO DE BOAS-VINDAS & AÇÕES RÁPIDAS */}
      <div
        style={{ transitionDelay: '0ms' }}
        className={`bg-[#141417] border border-[#27272A] rounded-xl p-5 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-lg transition-all duration-500 ease-out ${entranceClass}`}
      >
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#A1A1AA]">
            <Sparkles className="w-3.5 h-3.5 text-[#F4F4F5]" />
            <span>Painel Operacional • {workspaceName}</span>
          </div>
          <h1 className="font-serif text-2xl md:text-3xl font-semibold text-[#F4F4F5] tracking-tight">
            Bem-vindo de volta,{' '}
            {user?.displayName?.trim() ||
              (user?.email ? user.email.split('@')[0] : 'Usuário')}
          </h1>
          <p className="text-xs text-[#A1A1AA]">
            Resumo executivo de castings, talentos, pacotes e faturamento da agência em tempo real.
          </p>
        </div>

        {/* 1 Primário (#FAFAFA) + 3 Secundários (Outline #27272A) */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/talentos/novo')}
            className="px-3.5 py-2 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-xs font-medium rounded-lg flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.25]" />
            <span>Novo Talento</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/projetos')}
            className="px-3.5 py-2 bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Novo Projeto</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/pacotes/novo')}
            className="px-3.5 py-2 bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Criar Pacote</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/calendario')}
            className="px-3.5 py-2 bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Agendar Casting</span>
          </button>
        </div>
      </div>

      {/* 2. TOP KPI ROW */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <KpiCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-content-fade transition-opacity duration-300">
          {/* KPI 1 */}
          <button
            type="button"
            onClick={() => navigate('/calendario')}
            style={{ transitionDelay: '60ms' }}
            className={`group text-left bg-[#141417] border border-[#27272A] hover:border-zinc-500 rounded-xl p-5 transition-all duration-500 ease-out cursor-pointer shadow-md ${entranceClass}`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="w-10 h-10 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#F4F4F5]">
                <Calendar className="w-5 h-5" />
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A1A1AA] group-hover:text-[#F4F4F5] group-hover:translate-x-0.5 transition-all">
                <span>Ver agenda</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <p className="text-xs font-medium text-[#A1A1AA]">
              Trabalhos &amp; Castings Hoje
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#F4F4F5] tabular-nums">
                {Math.round(animatedTodayEvents)}
              </span>
              <span className="text-[11px] text-[#10B981] font-medium tabular-nums">
                +2 vs. ontem
              </span>
            </div>
            <p className="mt-2 text-[11px] text-[#A1A1AA]">
              2 Trabalhos • 2 Castings • 1 Callback • 1 P. Roupa
            </p>
          </button>

          {/* KPI 2 */}
          <button
            type="button"
            onClick={() => navigate('/talentos')}
            style={{ transitionDelay: '120ms' }}
            className={`group text-left bg-[#141417] border border-[#27272A] hover:border-zinc-500 rounded-xl p-5 transition-all duration-500 ease-out cursor-pointer shadow-md ${entranceClass}`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="w-10 h-10 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#F4F4F5]">
                <Users className="w-5 h-5" />
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A1A1AA] group-hover:text-[#F4F4F5] group-hover:translate-x-0.5 transition-all">
                <span>Casting completo</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <p className="text-xs font-medium text-[#A1A1AA]">Talentos Ativos</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#F4F4F5] tabular-nums">
                {Math.round(animatedActiveTalents)}
              </span>
              <span className="text-[11px] text-[#A1A1AA] tabular-nums">
                / {Math.round(animatedStandbyTalents)} em Stand-by
              </span>
            </div>
            <p className="mt-2 text-[11px] text-[#A1A1AA]">
              Base sincronizada em tempo real via Firestore
            </p>
          </button>

          {/* KPI 3 */}
          <button
            type="button"
            onClick={() => navigate('/projetos')}
            style={{ transitionDelay: '180ms' }}
            className={`group text-left bg-[#141417] border border-[#27272A] hover:border-zinc-500 rounded-xl p-5 transition-all duration-500 ease-out cursor-pointer shadow-md ${entranceClass}`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="w-10 h-10 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#F4F4F5]">
                <FileSignature className="w-5 h-5" />
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 text-[10px] font-semibold">
                1 Urgente
              </span>
            </div>
            <p className="text-xs font-medium text-[#A1A1AA]">
              Pendências &amp; Contratos
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#F4F4F5] tabular-nums">
                {Math.round(animatedPendingCount)}
              </span>
              <span className="text-[11px] text-[#A1A1AA] font-medium tabular-nums">
                {Math.round(animatedActiveProjects)} projetos ativos
              </span>
            </div>
            <p className="mt-2 text-[11px] text-[#A1A1AA]">
              1 contrato (Sophia Évora) vence em 30/Nov • 3 opções
            </p>
          </button>

          {/* KPI 4 */}
          <div
            style={{ transitionDelay: '240ms' }}
            className={`bg-[#141417] border border-[#27272A] hover:border-zinc-500 rounded-xl p-5 transition-all duration-500 ease-out shadow-md flex flex-col justify-between ${entranceClass}`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="w-10 h-10 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#F4F4F5]">
                  <Mail className="w-5 h-5" />
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => navigate('/webmail/inbox')}
                    className="px-2 py-1 rounded-md bg-transparent hover:bg-[#27272A]/60 text-[10px] font-medium text-[#F4F4F5] border border-[#27272A] transition-colors cursor-pointer"
                  >
                    Webmail
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/pacotes')}
                    className="px-2 py-1 rounded-md bg-transparent hover:bg-[#27272A]/60 text-[10px] font-medium text-[#F4F4F5] border border-[#27272A] transition-colors cursor-pointer"
                  >
                    Pacotes
                  </button>
                </div>
              </div>
              <p className="text-xs font-medium text-[#A1A1AA]">
                Webmail &amp; Pacotes
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-[#F4F4F5] tabular-nums">
                  {Math.round(animatedWebmailPackages)}
                </span>
                <span className="text-[11px] text-[#A1A1AA] font-medium">
                  5 pacotes abertos
                </span>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-[#A1A1AA]">
              4 e-mails não lidos • 5 pacotes visualizados por clientes
            </p>
          </div>
        </div>
      )}

      {/* 3. MIDDLE GRID */}
      <div
        style={{ transitionDelay: '300ms' }}
        className={`grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch transition-all duration-500 ease-out ${entranceClass}`}
      >
        {/* COLUNA ESQUERDA: Agenda + Mini-Calendário */}
        <div className="lg:col-span-7 bg-[#141417] border border-[#27272A] rounded-xl p-5 md:p-6 flex flex-col justify-between shadow-md">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-[#27272A]">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#F4F4F5]">
                  <Clock className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[#F4F4F5]">
                    Agenda do Dia (Próximas 48h)
                  </h2>
                  <p className="text-[11px] text-[#A1A1AA]">
                    Cronograma de castings, provas de roupa, vôos e trabalhos confirmados
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 bg-[#09090B] p-1 rounded-lg border border-[#27272A] self-start sm:self-auto">
                {['TODOS', 'Hoje', 'Amanhã'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setEventFilter(tab)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      eventFilter === tab
                        ? 'bg-[#27272A] text-white'
                        : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              <div className="md:col-span-7">
                {isLoading ? (
                  <div className="space-y-2.5">
                    {[0, 1, 2, 3].map((i) => (
                      <AgendaItemSkeleton key={i} />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2.5 animate-content-fade transition-opacity duration-300">
                    {filteredEvents.map((ev) => (
                      <div
                        key={ev.id}
                        onClick={() => navigate('/calendario')}
                        className="p-3 rounded-lg bg-[#09090B] hover:bg-[#09090B]/80 border border-[#27272A] hover:border-zinc-500 transition-all cursor-pointer flex items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="text-center shrink-0 pt-0.5">
                            <span className="block text-xs font-semibold text-[#F4F4F5] tabular-nums">
                              {ev.time}
                            </span>
                            <span className="block text-[9px] uppercase tracking-wider text-[#A1A1AA]">
                              {ev.dayLabel}
                            </span>
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide ${ev.badgeBg}`}
                              >
                                {ev.type}
                              </span>
                              <span className="text-xs font-semibold text-[#F4F4F5] truncate">
                                {ev.talent}
                              </span>
                            </div>
                            <p className="text-[11px] text-zinc-300 mt-1 truncate">
                              {ev.client}
                            </p>
                            <p className="text-[10px] text-[#A1A1AA] truncate">
                              {ev.location}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Mini-Calendário */}
              <div className="md:col-span-5 bg-[#09090B] border border-[#27272A] rounded-xl p-4">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#27272A]">
                  <span className="text-xs font-semibold text-[#F4F4F5]">
                    Novembro 2026
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => navigate('/calendario')}
                      className="p-1 text-[#A1A1AA] hover:text-[#F4F4F5] rounded cursor-pointer"
                      title="Abrir Calendário Completo"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/calendario')}
                      className="p-1 text-[#A1A1AA] hover:text-[#F4F4F5] rounded cursor-pointer"
                      title="Abrir Calendário Completo"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
                  {MINI_CALENDAR_WEEKDAYS.map((wd, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-semibold text-[#A1A1AA]"
                    >
                      {wd}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {Array.from({ length: novOffset }).map((_, idx) => (
                    <div key={`empty-${idx}`} className="h-7" />
                  ))}
                  {novDays.map((day) => {
                    const hasEvent = EVENT_DAYS_NOV.has(day);
                    const isSelected = selectedCalDay === day;
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setSelectedCalDay(day)}
                        className={`h-7 rounded-md text-[11px] tabular-nums flex flex-col items-center justify-center relative transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#FAFAFA] text-[#09090B] font-semibold'
                            : 'text-zinc-300 hover:bg-[#141417]'
                        }`}
                      >
                        <span className="leading-none">{day}</span>
                        {hasEvent && (
                          <span
                            className={`w-1 h-1 rounded-full mt-0.5 ${
                              isSelected ? 'bg-amber-500' : 'bg-amber-400'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 pt-3 border-t border-[#27272A] flex items-center justify-between text-[10px] text-[#A1A1AA]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <span>Dias com atividades</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/calendario')}
                    className="text-[#F4F4F5] hover:underline font-medium cursor-pointer"
                  >
                    Ver mês →
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3.5 border-t border-[#27272A] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A1A1AA]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Casting</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>P. Roupa</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-400" />
                <span>Trabalho</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-violet-400" />
                <span>Callback</span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate('/calendario')}
              className="text-[#F4F4F5] hover:underline font-medium cursor-pointer"
            >
              Abrir Calendário Completo →
            </button>
          </div>
        </div>

        {/* COLUNA DIREITA: Desempenho & Financeiro */}
        <div className="lg:col-span-5 bg-[#141417] border border-[#27272A] rounded-xl p-5 md:p-6 flex flex-col shadow-md">
          <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#27272A]">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#F4F4F5]">
                <TrendingUp className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[#F4F4F5]">
                  Desempenho &amp; Financeiro
                </h2>
                <p className="text-[11px] text-[#A1A1AA]">
                  Faturamento e trabalhos fechados (últimos 6 meses)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {showFinancials && (
                <button
                  type="button"
                  onClick={() => setShowFinancials(false)}
                  title="Ocultar valores financeiros"
                  aria-label="Ocultar valores financeiros"
                  className="p-1.5 rounded-lg bg-[#09090B] border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-zinc-500 transition-colors cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/contabilidade')}
                className="text-[11px] font-medium text-[#A1A1AA] hover:text-[#F4F4F5] hover:underline cursor-pointer"
              >
                Contabilidade →
              </button>
            </div>
          </div>

          <div className="relative flex-1 flex flex-col justify-between">
            <div
              role="button"
              tabIndex={showFinancials ? -1 : 0}
              aria-hidden={showFinancials}
              onClick={() => {
                if (!showFinancials) setShowFinancials(true);
              }}
              onKeyDown={(e) => {
                if (!showFinancials && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  setShowFinancials(true);
                }
              }}
              className={`absolute inset-0 flex flex-col items-center justify-center bg-[#09090B]/60 backdrop-blur-sm rounded-xl z-10 transition-all duration-500 ease-out ${
                showFinancials
                  ? 'opacity-0 scale-105 pointer-events-none'
                  : 'opacity-100 scale-100 cursor-pointer'
              }`}
            >
              <div className="px-4 py-2.5 rounded-xl bg-[#141417]/95 border border-[#27272A] shadow-lg flex items-center gap-2.5 hover:border-zinc-500 hover:scale-[1.02] transition-all">
                <Eye className="w-4 h-4 text-[#F4F4F5]" />
                <span className="text-xs font-medium text-[#F4F4F5]">
                  Clique para visualizar
                </span>
              </div>
            </div>

            <div
              className={`flex-1 flex flex-col justify-between transition-all duration-500 ${
                !showFinancials
                  ? 'blur-md select-none pointer-events-none'
                  : 'blur-0'
              }`}
            >
              <div>
                {/* Gráfico de Barras Monocromático */}
                <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-4 mb-5">
                  <div className="flex items-center justify-between text-xs mb-4">
                    <div>
                      <span className="text-[#A1A1AA]">Acumulado Semestral: </span>
                      <strong className="text-[#F4F4F5] font-bold tabular-nums">
                        {showFinancials
                          ? `R$ ${Math.round(animatedSemestralTotal).toLocaleString('pt-BR')}`
                          : 'R$ 0'}
                      </strong>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold tabular-nums">
                      {showFinancials
                        ? `+${animatedSemestralGrowth.toFixed(1).replace('.', ',')}% vs. semestre ant.`
                        : '0% vs. semestre ant.'}
                    </span>
                  </div>

                  <div className="h-40 flex items-end justify-between gap-2.5 pt-4 px-1">
                    {SIX_MONTH_PERFORMANCE.map((item, idx) => (
                      <FinancialBarColumn
                        key={item.month}
                        item={item}
                        index={idx}
                        maxRevenue={maxRevenue}
                        showFinancials={showFinancials}
                      />
                    ))}
                  </div>
                </div>

                {/* Barras de Progresso Horizontais */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300 font-medium">
                        Meta de Faturamento Mensal (Nov)
                      </span>
                      <span className="font-semibold text-[#F4F4F5] tabular-nums">
                        {showFinancials
                          ? `R$ ${Math.round(animatedMonthlyRev).toLocaleString('pt-BR')}`
                          : 'R$ 0'}{' '}
                        <span className="text-[#A1A1AA] font-normal">
                          / {showFinancials
                            ? `R$ ${Math.round(animatedMonthlyGoal).toLocaleString('pt-BR')}`
                            : 'R$ 0'}{' '}
                          ({showFinancials
                            ? `${animatedMonthlyPct.toFixed(1).replace('.', ',')}%`
                            : '0%'})
                        </span>
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-[#27272A]">
                      <div
                        className={`h-full bg-emerald-500 rounded-full ${
                          showFinancials
                            ? 'transition-all duration-1000 ease-out'
                            : 'transition-none'
                        }`}
                        style={{ width: showFinancials ? '82.5%' : '0%' }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300 font-medium">
                        Taxa de Conversão (Castings → Trabalhos)
                      </span>
                      <span className="font-semibold text-[#F4F4F5] tabular-nums">
                        {showFinancials ? `${Math.round(animatedConvPct)}%` : '0%'}{' '}
                        <span className="text-[#A1A1AA] font-normal">
                          ({Math.round(animatedClosedJobs)} fechados de{' '}
                          {Math.round(animatedTotalCastings)} castings)
                        </span>
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-[#27272A]">
                      <div
                        className={`h-full bg-amber-500 rounded-full ${
                          showFinancials
                            ? 'transition-all duration-1000 ease-out'
                            : 'transition-none'
                        }`}
                        style={{ width: showFinancials ? '34%' : '0%' }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300 font-medium">
                        Pacotes com Seleção de Clientes
                      </span>
                      <span className="font-semibold text-[#F4F4F5] tabular-nums">
                        {showFinancials ? `${Math.round(animatedPkgPct)}%` : '0%'}{' '}
                        <span className="text-[#A1A1AA] font-normal">
                          ({Math.round(animatedSelectedPkgs)} de{' '}
                          {Math.round(animatedSentPkgs)} pacotes enviados)
                        </span>
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-[#27272A]">
                      <div
                        className={`h-full bg-blue-500 rounded-full ${
                          showFinancials
                            ? 'transition-all duration-1000 ease-out'
                            : 'transition-none'
                        }`}
                        style={{ width: showFinancials ? '68%' : '0%' }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-[#27272A] flex items-center justify-between text-[11px] text-[#A1A1AA]">
                <span className="tabular-nums">
                  Comissões líquidas do mês:{' '}
                  {showFinancials
                    ? `R$ ${Math.round(animatedCommissions).toLocaleString('pt-BR')}`
                    : 'R$ 0'}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/estatisticas')}
                  className="text-[#F4F4F5] hover:underline font-medium cursor-pointer"
                >
                  Ver Ranking &amp; Estatísticas →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM ROW — CENTRAL DE ALERTAS */}
      <div
        style={{ transitionDelay: '380ms' }}
        className={`grid grid-cols-1 lg:grid-cols-2 gap-6 transition-all duration-500 ease-out ${entranceClass}`}
      >
        {/* Card Esquerdo: Aniversariantes */}
        <div className="bg-[#141417] border border-[#27272A] rounded-xl p-5 md:p-6 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-[#27272A]">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#F4F4F5]">
                  <Cake className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[#F4F4F5]">
                    Aniversariantes do Dia
                  </h2>
                  <p className="text-[11px] text-[#A1A1AA]">
                    Talentos e contatos de clientes celebrando aniversário hoje
                  </p>
                </div>
              </div>

              <span className="px-2.5 py-0.5 rounded-full bg-[#27272A] text-[#F4F4F5] text-[11px] font-medium tabular-nums">
                {BIRTHDAYS_TODAY.length} hoje
              </span>
            </div>

            <div className="space-y-3">
              {BIRTHDAYS_TODAY.map((person) => (
                <div
                  key={person.id}
                  className="p-3.5 rounded-lg bg-[#09090B] border border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#141417] text-[#F4F4F5] font-serif font-semibold text-xs flex items-center justify-center shrink-0 border border-[#27272A]">
                      {person.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-semibold text-[#F4F4F5] truncate">
                          {person.name}
                        </p>
                        <span className="px-1.5 py-0.5 rounded bg-[#141417] border border-[#27272A] text-[9px] font-medium text-[#A1A1AA] uppercase">
                          {person.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-300 truncate">
                        {person.role}
                      </p>
                      <p className="text-[10px] text-[#A1A1AA]">
                        {person.ageOrNote}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/webmail/new')}
                    className="px-3 py-1.5 bg-transparent hover:bg-[#27272A]/60 border border-[#27272A] text-[#F4F4F5] text-[11px] font-medium rounded-lg inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center transition-colors cursor-pointer"
                  >
                    <Send className="w-3 h-3 text-[#A1A1AA]" />
                    <span>Parabenizar</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#27272A] flex items-center justify-between text-[11px] text-[#A1A1AA]">
            <span>Próximos 7 dias: 5 aniversários programados</span>
            <button
              type="button"
              onClick={() => navigate('/contatos')}
              className="text-[#F4F4F5] hover:underline font-medium cursor-pointer"
            >
              Ver todos os contatos →
            </button>
          </div>
        </div>

        {/* Card Direito: Perfis Incompletos */}
        <div className="bg-[#141417] border border-[#27272A] rounded-xl p-5 md:p-6 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-[#27272A]">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#F59E0B]">
                  <AlertTriangle className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[#F4F4F5]">
                    Perfis Incompletos — Central de Alertas
                  </h2>
                  <p className="text-[11px] text-[#A1A1AA]">
                    Talentos ativos com pendências de Book, Snaps ou Documentação
                  </p>
                </div>
              </div>

              <span className="px-2.5 py-0.5 rounded-full bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 text-[11px] font-semibold tabular-nums">
                {INCOMPLETE_PROFILES.length} alertas
              </span>
            </div>

            <div className="space-y-3">
              {INCOMPLETE_PROFILES.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-lg bg-[#09090B] border border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-[#F4F4F5]">
                        {item.talentName}
                      </span>
                      {item.missing.map((badge) => (
                        <span
                          key={badge}
                          className="px-2 py-0.5 rounded bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-[#F59E0B] text-[10px] font-semibold uppercase"
                        >
                          Falta: {badge}
                        </span>
                      ))}
                    </div>
                    <p className="text-[11px] text-[#A1A1AA] leading-snug">
                      {item.note}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/talentos/novo')}
                    className="px-3 py-1.5 bg-transparent hover:bg-[#27272A]/60 border border-[#27272A] text-[#F4F4F5] text-[11px] font-medium rounded-lg shrink-0 self-start sm:self-center transition-colors cursor-pointer"
                  >
                    Completar Perfil
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#27272A] flex items-center justify-between text-[11px] text-[#A1A1AA]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
              <span>86% do casting ativo está com book e documentos 100% em dia</span>
            </span>
            <button
              type="button"
              onClick={() => navigate('/talentos')}
              className="text-[#F4F4F5] hover:underline font-medium cursor-pointer"
            >
              Auditar Talentos →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
