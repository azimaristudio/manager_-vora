import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Settings,
  Download,
  ArrowLeftRight,
  Printer,
  Plus,
  Receipt,
} from 'lucide-react';
import DirectEntryModal from './modals/DirectEntryModal';
import NewEntryModal from './modals/NewEntryModal';
import TransferModal from './modals/TransferModal';
import ColumnsConfigModal from './modals/ColumnsConfigModal';
import { TableRowSkeleton } from '../ui/Skeleton';

const STATUS_LEGEND = [
  {
    value: 'Todos',
    label: 'Todos',
    pill: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/20',
    dot: 'bg-zinc-400',
  },
  {
    value: 'Pendente',
    label: 'Pendente',
    pill: 'bg-zinc-500/15 text-zinc-200 border-zinc-500/25',
    dot: 'bg-zinc-300',
  },
  {
    value: 'Pendente - Na Hora',
    label: 'Pendente - Na Hora',
    pill: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
    dot: 'bg-amber-400',
  },
  {
    value: 'Pendente - Atrasado',
    label: 'Pendente - Atrasado',
    pill: 'bg-red-500/15 text-red-400 border-red-500/20',
    dot: 'bg-red-400',
  },
  {
    value: 'Parcial - Na Hora',
    label: 'Parcial - Na Hora',
    pill: 'bg-orange-500/15 text-orange-400 border-orange-500/20',
    dot: 'bg-orange-400',
  },
  {
    value: 'Parcial - Atrasado',
    label: 'Parcial - Atrasado',
    pill: 'bg-rose-500/15 text-rose-400 border-rose-500/20',
    dot: 'bg-rose-400',
  },
  {
    value: 'Pago',
    label: 'Pago',
    pill: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
    dot: 'bg-emerald-400',
  },
  {
    value: 'Cancelado',
    label: 'Cancelado',
    pill: 'bg-zinc-700/30 text-zinc-400 border-zinc-600/30',
    dot: 'bg-zinc-500',
  },
];

export default function Incomes({ isLoading: externalLoading }) {
  const [activeModal, setActiveModal] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('Todos');
  const [localLoading, setLocalLoading] = useState(true);

  const isLoading = externalLoading ?? localLoading;

  useEffect(() => {
    const timer = setTimeout(() => {
      setLocalLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-4 select-none">
      {/* Toolbar Card */}
      <div className="bg-[#141417] border border-[#27272A] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              title="Atualizar lançamentos"
              className="p-2 rounded-lg bg-transparent border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setActiveModal('columns')}
              title="Configurar Colunas"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Colunas</span>
            </button>

            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Exportar Excel</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveModal('transfer')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Transferência</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveModal('direct')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
            >
              <span>Lançamento direto</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveModal('new')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-xs font-medium transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.25]" />
              <span>Nova entrada</span>
            </button>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="pt-3 border-t border-[#27272A] flex flex-wrap items-center gap-2">
          {STATUS_LEGEND.map((st) => {
            const isActive = selectedStatus === st.value;
            return (
              <button
                key={st.value}
                type="button"
                onClick={() => setSelectedStatus(st.value)}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border transition-all cursor-pointer ${
                  st.pill
                } ${
                  isActive
                    ? 'ring-1 ring-[#FAFAFA]/50'
                    : 'opacity-75 hover:opacity-100'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Incomes Data Table */}
      <div className="bg-[#141417] border border-[#27272A] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto whitespace-nowrap">
          <table className="w-full min-w-[1180px] border-collapse text-left">
            <thead>
              <tr className="bg-[#09090B]/70 border-b border-[#27272A] text-[11px] uppercase tracking-wider text-[#A1A1AA] font-medium">
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3 text-center">2026/Out</th>
                <th className="py-3 px-3">Tipo</th>
                <th className="py-3 px-3">Categoria</th>
                <th className="py-3 px-3">Subcategoria</th>
                <th className="py-3 px-3">Descrição</th>
                <th className="py-3 px-3">Cliente</th>
                <th className="py-3 px-3 text-center">Usuário</th>
                <th className="py-3 px-3">Talento</th>
                <th className="py-3 px-3 text-center">
                  <Printer className="w-3.5 h-3.5 mx-auto" />
                </th>
                <th className="py-3 px-3 text-right">Bruto / Extra</th>
                <th className="py-3 px-3 text-center">Invoice</th>
                <th className="py-3 px-3 text-right">Valor Faturado</th>
                <th className="py-3 px-3 text-center">Vencimento</th>
                <th className="py-3 px-3 text-right">Recebido</th>
                <th className="py-3 px-3 text-center">Método</th>
                <th className="py-3 px-3 text-center">Dt. Pagamento</th>
                <th className="py-3 px-3">Conta Bancária</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableRowSkeleton columns={18} rows={5} />
              ) : (
                <tr>
                  <td colSpan={18} className="p-0">
                    <div className="py-16 px-6 flex flex-col items-center justify-center text-center animate-content-fade">
                      <div className="w-12 h-12 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] mb-4">
                        <Receipt className="w-5 h-5" />
                      </div>
                      <h3 className="font-serif text-lg font-medium text-[#F4F4F5]">
                        Nenhuma entrada registrada
                      </h3>
                      <p className="text-xs text-[#A1A1AA] mt-1.5 max-w-md leading-relaxed whitespace-normal">
                        Adicione faturas, recebimentos de clientes ou
                        lançamentos diretos para acompanhar as receitas da
                        agência.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveModal('new')}
                        className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Nova entrada</span>
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modais sobrepostos */}
      <DirectEntryModal
        isOpen={activeModal === 'direct'}
        onClose={() => setActiveModal(null)}
      />

      <NewEntryModal
        isOpen={activeModal === 'new'}
        onClose={() => setActiveModal(null)}
        mode="entrada"
        onOpenDirectPayment={() => setActiveModal('direct')}
      />

      <TransferModal
        isOpen={activeModal === 'transfer'}
        onClose={() => setActiveModal(null)}
      />

      <ColumnsConfigModal
        isOpen={activeModal === 'columns'}
        onClose={() => setActiveModal(null)}
        titleLabel="Colunas de Entradas"
      />
    </div>
  );
}
