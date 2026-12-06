import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Download,
  Search,
  ChevronDown,
  FileText,
} from 'lucide-react';
import TransferModal from './modals/TransferModal';

const STATEMENT_COLUMNS = [
  'Categoria',
  'Subcategoria',
  'Descrição',
  'Cliente / Fornecedor',
  'Método',
  'Notas',
  'Crédito',
  'Débito',
  'Saldo',
];

export default function BankStatements() {
  const [account, setAccount] = useState('DEFAULT ACCOUNT -');
  const [dateFrom, setDateFrom] = useState('01/10/2026');
  const [dateTo, setDateTo] = useState('31/10/2026');
  const [currency, setCurrency] = useState('Todos');
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

  return (
    <div className="space-y-4 select-none">
      {/* Filter Card */}
      <div className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium text-[#A1A1AA]">
              Conta
            </label>
            <div className="relative">
              <select
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
              >
                <option value="DEFAULT ACCOUNT -">DEFAULT ACCOUNT -</option>
                <option value="Todas as contas">Todas as contas</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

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
                <option value="Todos">Todos</option>
                <option value="BRL">BRL</option>
                <option value="USD">USD</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[#27272A] flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setIsTransferModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Transferência</span>
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Exportar Excel</span>
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-xs font-medium transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Pesquisar</span>
          </button>
        </div>
      </div>

      {/* Statements Table & Summary */}
      <div className="bg-[#141417] border border-[#27272A] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto whitespace-nowrap">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="bg-[#09090B]/70 border-b border-[#27272A] text-[11px] uppercase tracking-wider text-[#A1A1AA] font-medium">
                {STATEMENT_COLUMNS.map((col, idx) => (
                  <th
                    key={col}
                    className={`py-3 px-4 ${idx >= 6 ? 'text-right' : ''}`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td
                  colSpan={9}
                  className="py-12 px-4 text-center text-xs text-[#A1A1AA]"
                >
                  Nenhuma movimentação encontrada para esta conta no período.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Summary & Attachments */}
        <div className="p-5 border-t border-[#27272A] space-y-6 bg-[#09090B]/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-xs text-[#A1A1AA]">
              * Registros gerados diretamente pela ficha de Talento
            </span>

            <div className="flex flex-wrap items-center gap-6 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-[#A1A1AA]">Saldo do período:</span>
                <span className="font-semibold text-[#F4F4F5] tabular-nums">
                  R$ 0,00
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[#A1A1AA]">Balanço geral:</span>
                <span className="font-semibold text-emerald-400 tabular-nums">
                  R$ 0,00
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#27272A] flex items-center gap-2 text-xs font-medium text-[#F4F4F5]">
            <FileText className="w-4 h-4 text-[#A1A1AA]" />
            <span>Arquivos Anexados</span>
          </div>
        </div>
      </div>

      {/* Modal de Transferência */}
      <TransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
      />
    </div>
  );
}
