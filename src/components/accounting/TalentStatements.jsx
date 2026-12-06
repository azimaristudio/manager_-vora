import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Plus,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { TableRowSkeleton } from '../ui/Skeleton';

export default function TalentStatements({ isLoading: externalLoading }) {
  const [talentStatus, setTalentStatus] = useState('Ativo');
  const [currency, setCurrency] = useState('BRL');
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
      <div className="bg-[#141417] border border-[#27272A] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-xs font-medium transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.25]" />
            <span>Novo extrato</span>
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Atualizar saldos</span>
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Adicionar entradas / saídas</span>
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Exportar Excel</span>
          </button>
        </div>

        {/* Filters & Pagination */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#A1A1AA]">
          <button
            type="button"
            title="Atualizar"
            className="p-2 rounded-lg bg-transparent border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          <span>Status</span>
          <div className="relative w-28">
            <select
              value={talentStatus}
              onChange={(e) => setTalentStatus(e.target.value)}
              className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
            >
              <option value="Ativo">Ativo</option>
              <option value="Inativo">Inativo</option>
              <option value="Todos">Todos</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <span>Moeda</span>
          <div className="relative w-24">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
            >
              <option value="BRL">BRL</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <span className="px-1 text-xs text-[#A1A1AA] tabular-nums">
            <strong className="text-[#F4F4F5]">1</strong> -{' '}
            <strong className="text-[#F4F4F5]">10</strong> de{' '}
            <strong className="text-[#F4F4F5]">1</strong>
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

      {/* Talent Statements Table */}
      <div className="bg-[#141417] border border-[#27272A] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto whitespace-nowrap">
          <table className="w-full min-w-[1040px] border-collapse text-left">
            <thead>
              <tr className="bg-[#09090B]/70 border-b border-[#27272A] text-[11px] uppercase tracking-wider text-[#A1A1AA] font-medium">
                <th className="py-3 px-4 w-56">Talento</th>
                <th className="py-3 px-3">Contas Bancárias</th>
                <th className="py-3 px-3">Período</th>
                <th className="py-3 px-3 text-right">Saldo Inicial</th>
                <th className="py-3 px-3 text-right">Líquido</th>
                <th className="py-3 px-3 text-right">Outras Entradas</th>
                <th className="py-3 px-3 text-right">Imposto</th>
                <th className="py-3 px-3 text-right">Saídas</th>
                <th className="py-3 px-3 text-right">Direct Talent</th>
                <th className="py-3 px-3 text-right">Recebido</th>
                <th className="py-3 px-4 text-right">Pendente</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableRowSkeleton columns={11} rows={5} />
              ) : (
                <tr className="border-b border-[#27272A]/80 text-xs text-[#F4F4F5] hover:bg-white/[0.02] transition-colors animate-content-fade">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full border border-[#27272A] bg-[#09090B] flex items-center justify-center shrink-0">
                        <span className="text-[11px] font-serif font-medium text-[#F4F4F5]">
                          SÉ
                        </span>
                      </div>
                      <span className="font-semibold text-[#F4F4F5] capitalize">
                        sophia évora
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-[#A1A1AA]">—</td>
                  <td className="py-3.5 px-3 text-xs text-[#A1A1AA] tabular-nums">
                    30/Out/26 — 30/Out/31
                  </td>
                  <td className="py-3.5 px-3 text-right text-[#A1A1AA] tabular-nums">
                    0,00 <span className="text-zinc-500">{currency}</span>
                  </td>
                  <td className="py-3.5 px-3 text-right text-[#A1A1AA] tabular-nums">
                    —
                  </td>
                  <td className="py-3.5 px-3 text-right text-[#A1A1AA] tabular-nums">
                    —
                  </td>
                  <td className="py-3.5 px-3 text-right text-[#A1A1AA] tabular-nums">
                    —
                  </td>
                  <td className="py-3.5 px-3 text-right text-[#A1A1AA] tabular-nums">
                    —
                  </td>
                  <td className="py-3.5 px-3 text-right text-[#A1A1AA] tabular-nums">
                    —
                  </td>
                  <td className="py-3.5 px-3 text-right text-[#A1A1AA] tabular-nums">
                    —
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-[#F4F4F5] tabular-nums">
                    0,00{' '}
                    <span className="font-normal text-[#A1A1AA]">
                      {currency}
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-4 bg-[#09090B]/30 border-t border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#A1A1AA]">
          <span>* Valor disponível a receber</span>
          <span>** Valor pago diretamente ao talento pelo cliente</span>
        </div>
      </div>
    </div>
  );
}
