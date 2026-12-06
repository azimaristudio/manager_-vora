import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Plus,
  Download,
  Search,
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
    <div className="pt-2">
      {/* Barra Superior de Extratos Talentos (Imagem 62) */}
      <div className="bg-[#09090B] border border-[#27272A] rounded-xs px-3 py-2.5 flex flex-wrap items-center justify-between gap-3 mb-2">
        {/* Botões à Esquerda */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            className="h-8 px-3 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-[10px] font-semibold uppercase rounded-xs transition-colors cursor-pointer"
          >
            NOVO EXTRATO
          </button>

          <button
            type="button"
            className="h-8 px-3 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-[10px] font-semibold uppercase rounded-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3 h-3 stroke-[2.5]" />
            <span>ATUALIZAR SALDOS</span>
          </button>

          <button
            type="button"
            className="h-8 px-3 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-[10px] font-semibold uppercase rounded-xs inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Plus className="w-3 h-3 stroke-[3]" />
            <span>ADICIONAR ENTRADAS/SAÍDAS</span>
          </button>

          <button
            type="button"
            className="h-8 px-3 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-[10px] font-semibold uppercase rounded-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3 h-3 stroke-[2.5]" />
            <span>EXPORTAÇÃO EXCEL</span>
          </button>
        </div>

        {/* Filtros à Direita: Status do talento, Currency e Paginação */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#A1A1AA]">
          <button
            type="button"
            title="Atualizar"
            className="text-[#F4F4F5] hover:text-[#E4E4E7] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>

          <span>Status do talento</span>
          <div className="relative w-24">
            <select
              value={talentStatus}
              onChange={(e) => setTalentStatus(e.target.value)}
              className="w-full h-8 px-2.5 pr-6 bg-[#141417] border border-[#27272A] rounded-xs text-[11px] font-bold text-white appearance-none focus:outline-none focus:border-[#FAFAFA]/45"
            >
              <option value="Ativo">Ativo</option>
              <option value="Inativo">Inativo</option>
              <option value="Todos">Todos</option>
            </select>
            <ChevronDown className="w-3 h-3 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <span className="ml-1">Currency</span>
          <div className="relative w-20">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full h-8 px-2.5 pr-6 bg-[#141417] border border-[#27272A] rounded-xs text-[11px] font-bold text-white appearance-none focus:outline-none focus:border-[#FAFAFA]/45"
            >
              <option value="BRL">BRL</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
            <ChevronDown className="w-3 h-3 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <span className="px-2 text-xs text-white">
            <strong>1</strong> - <strong>10</strong> de <strong>1</strong>
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              className="w-6 h-7 bg-[#141417] hover:bg-[#141417] text-[#A1A1AA] rounded-xs flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              className="w-6 h-7 bg-[#141417] hover:bg-[#141417] text-[#A1A1AA] rounded-xs flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Tabela com Dados do Talento Simulado: sophia évora */}
      <div className="border border-[#27272A] rounded-xs overflow-hidden bg-[#141417]">
        <div className="overflow-x-auto whitespace-nowrap">
          <table className="w-full min-w-[960px] border-collapse">
            <thead>
              <tr className="bg-[#27272A] text-white text-[10px] font-normal">
                <th className="py-2.5 px-3 text-left w-56">
                  <div className="inline-flex items-center gap-1">
                    <span>Talento</span>
                    <Search className="w-3 h-3 stroke-[2.5]" />
                  </div>
                </th>
                <th className="py-2.5 px-2 text-left">Contas Bancárias</th>
                <th className="py-2.5 px-2 text-left">Período</th>
                <th className="py-2.5 px-2 text-left">Saldo Inicial</th>
                <th className="py-2.5 px-2 text-left">Líquido</th>
                <th className="py-2.5 px-2 text-left">Outras Entradas</th>
                <th className="py-2.5 px-2 text-left">Imposto</th>
                <th className="py-2.5 px-2 text-left">Saídas</th>
                <th className="py-2.5 px-2 text-left">Direct Talent</th>
                <th className="py-2.5 px-2 text-left">Recebido</th>
                <th className="py-2.5 px-3 text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    <span>Pendente</span>
                    <Search className="w-3 h-3 stroke-[2.5]" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableRowSkeleton columns={11} rows={5} />
              ) : (
                <tr className="border-b border-[#27272A] text-[11px] text-white hover:bg-[#141417] animate-content-fade">
                  {/* Coluna Talento: avatar ÉVORA + sophia évora */}
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full border border-[#27272A] bg-[#141417] flex flex-col items-center justify-center shrink-0">
                        <span className="text-[5px] font-serif tracking-widest text-white">
                          ÉVORA
                        </span>
                      </div>
                      <span className="font-bold text-white">
                        sophia évora
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-2" />
                  <td className="py-3 px-2 text-[10px] text-[#A1A1AA] leading-tight">
                    30/Oct/26 - 30/
                    <br />
                    Oct/31
                  </td>
                  <td className="py-3 px-2 text-[10px] text-[#A1A1AA]">
                    0.00 <span className="text-[#A1A1AA]">BRL</span>
                  </td>
                  <td className="py-3 px-2" />
                  <td className="py-3 px-2" />
                  <td className="py-3 px-2" />
                  <td className="py-3 px-2" />
                  <td className="py-3 px-2" />
                  <td className="py-3 px-2" />
                  <td className="py-3 px-3 text-right font-bold text-white text-[11px]">
                    0.00 <span className="font-normal text-[#A1A1AA]">BRL</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Notas em rodapé com asteriscos explicando os valores */}
        <div className="px-3 pt-3 pb-36 text-right text-[10px] text-[#A1A1AA] space-y-1 bg-[#141417]">
          <p>* Valor disponível a receber</p>
          <p>**Valor pago diretamente ao talento pelo cliente</p>
        </div>
      </div>
    </div>
  );
}

