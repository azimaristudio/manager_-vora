import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Download,
  Search,
  ChevronDown,
} from 'lucide-react';
import TransferModal from './modals/TransferModal';

const STATEMENT_COLUMNS = [
  'Categoria',
  'Sub categoria',
  'Descrição',
  'Cliente/Fornecedor',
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
    <div className="pt-2">
      {/* Container Principal de Extratos Bancários (Imagem 61) */}
      <div className="border border-[#27272A] rounded-xs overflow-hidden bg-[#141417]">
        {/* Painel de Filtro Cinzento */}
        <div className="bg-[#09090B] border-b border-[#27272A] p-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-4">
            {/* Título 'Filtro' à esquerda */}
            <div className="lg:col-span-1 pt-5">
              <span className="text-sm text-white font-normal">Filtro</span>
            </div>

            {/* Campos Conta, De, Até, Moeda e Botões */}
            <div className="lg:col-span-11 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                {/* Conta */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-[#A1A1AA]">Conta</label>
                  <div className="relative">
                    <select
                      value={account}
                      onChange={(e) => setAccount(e.target.value)}
                      className="w-full h-8 px-2.5 pr-6 bg-[#141417] border border-[#27272A] rounded-xs text-[11px] text-[#A1A1AA] appearance-none focus:outline-none focus:border-[#FAFAFA]/45"
                    >
                      <option value="DEFAULT ACCOUNT -">
                        DEFAULT ACCOUNT -
                      </option>
                      <option value="Todas as contas">Todas as contas</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                {/* De */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-[#A1A1AA]">De</label>
                  <input
                    type="text"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full h-8 px-2.5 bg-[#141417] border border-[#27272A] rounded-xs text-[11px] text-[#A1A1AA] focus:outline-none focus:border-[#FAFAFA]/45"
                  />
                </div>

                {/* Até */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-[#A1A1AA]">Até</label>
                  <input
                    type="text"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full h-8 px-2.5 bg-[#141417] border border-[#27272A] rounded-xs text-[11px] text-[#A1A1AA] focus:outline-none focus:border-[#FAFAFA]/45"
                  />
                </div>

                {/* Moeda */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-[#A1A1AA]">Moeda</label>
                  <div className="relative">
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full h-8 px-2.5 pr-6 bg-[#141417] border border-[#27272A] rounded-xs text-[11px] text-[#A1A1AA] appearance-none focus:outline-none focus:border-[#FAFAFA]/45"
                    >
                      <option value="Todos">Todos</option>
                      <option value="BRL">BRL</option>
                      <option value="USD">USD</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Botões: TRANSFERÊNCIA, EXPORTAÇÃO EXCEL e PESQUISA */}
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(true)}
                  className="h-8 px-3 bg-[#f38315] hover:bg-[#d9710c] text-white text-[10px] font-semibold uppercase rounded-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeftRight className="w-3 h-3 stroke-[2.5]" />
                  <span>TRANSFERÊNCIA</span>
                </button>

                <button
                  type="button"
                  className="h-8 px-3 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-[10px] font-semibold uppercase rounded-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3 h-3 stroke-[2.5]" />
                  <span>EXPORTAÇÃO EXCEL</span>
                </button>

                <button
                  type="button"
                  className="h-8 px-3 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-[10px] font-semibold uppercase rounded-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Search className="w-3 h-3 stroke-[2.5]" />
                  <span>PESQUISA</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabela Vazia com Cabeçalhos Simples e Totais */}
        <div className="px-4 py-5">
          <div className="pl-0 lg:pl-20 overflow-x-auto whitespace-nowrap">
            <div className="min-w-[720px] grid grid-cols-9 border-b border-[#27272A] pb-2 text-[10px] text-[#A1A1AA]">
              {STATEMENT_COLUMNS.map((col) => (
                <span key={col}>{col}</span>
              ))}
            </div>
          </div>

          {/* Nota à esquerda + Totais Saldo do Período e Balanço Geral */}
          <div className="pt-4 grid grid-cols-1 sm:grid-cols-12 items-start gap-4 text-[10px]">
            <div className="sm:col-span-6 text-[#A1A1AA]">
              * registros gerados desde a ficha de Talento
            </div>

            <div className="sm:col-span-3 text-right space-y-3 font-bold text-white">
              <p>Saldo do Período</p>
              <p>Balanço Geral</p>
            </div>
            <div className="sm:col-span-3" />
          </div>

          {/* Secção Arquivos Anexados */}
          <div className="pt-12 pb-2">
            <h3 className="text-xs font-bold text-white border-b border-[#27272A] pb-1.5">
              Arquivos Anexados
            </h3>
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

