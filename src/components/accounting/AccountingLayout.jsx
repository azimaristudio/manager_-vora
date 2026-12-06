import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Scale,
  FileText,
  Wallet,
} from 'lucide-react';
import Incomes from './Incomes';
import Expenses from './Expenses';
import CashFlow from './CashFlow';
import BankStatements from './BankStatements';
import TalentStatements from './TalentStatements';

const LEFT_TABS = [
  { key: 'entradas', label: 'Entradas', Icon: ArrowDown },
  { key: 'saidas', label: 'Saídas', Icon: ArrowUp },
  { key: 'fluxo', label: 'Fluxo de Caixa', Icon: Scale },
];

const RIGHT_TABS = [
  { key: 'extratos-bancarios', label: 'Extratos Bancários', Icon: FileText },
  { key: 'extratos-talentos', label: 'Extratos Talentos', Icon: FileText },
];

export default function AccountingLayout() {
  const [activeTab, setActiveTab] = useState('entradas');

  return (
    <div className="w-full space-y-6 pb-12 select-none">
      {/* Editorial Header + Balance & KPI Cards */}
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="border-l-2 border-white pl-4">
          <h1 className="font-serif text-3xl text-[#F4F4F5] tracking-tight">
            Contabilidade
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Entradas, saídas, fluxo de caixa e extratos
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="bg-[#141417] border border-[#27272A] rounded-xl px-4 py-2.5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#F4F4F5] shrink-0">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold text-[#F4F4F5] leading-none tabular-nums">
                  R$ 0,00
                </span>
                <span className="px-1.5 py-0.5 rounded bg-[#09090B] border border-[#27272A] text-[10px] font-medium text-[#A1A1AA]">
                  BRL
                </span>
              </div>
              <div className="text-[11px] text-[#A1A1AA] mt-1">Saldo atual</div>
            </div>
          </div>

          <div className="bg-[#141417] border border-[#27272A] rounded-xl px-4 py-2.5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-emerald-400 shrink-0">
              <ArrowDown className="w-4 h-4" />
            </div>
            <div>
              <div className="text-lg font-bold text-[#F4F4F5] leading-none tabular-nums">
                R$ 0,00
              </div>
              <div className="text-[11px] text-[#A1A1AA] mt-1">Entradas</div>
            </div>
          </div>

          <div className="bg-[#141417] border border-[#27272A] rounded-xl px-4 py-2.5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-red-400 shrink-0">
              <ArrowUp className="w-4 h-4" />
            </div>
            <div>
              <div className="text-lg font-bold text-[#F4F4F5] leading-none tabular-nums">
                R$ 0,00
              </div>
              <div className="text-[11px] text-[#A1A1AA] mt-1">Saídas</div>
            </div>
          </div>
        </div>
      </header>

      {/* Sub-navigation Pills */}
      <nav className="bg-[#141417] border border-[#27272A] p-1 rounded-xl flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          {LEFT_TABS.map(({ key, label, Icon }) => {
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-3.5 py-2 rounded-lg inline-flex items-center gap-2 text-xs transition-colors cursor-pointer ${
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

        <div className="flex flex-wrap items-center gap-1">
          {RIGHT_TABS.map(({ key, label, Icon }) => {
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-3.5 py-2 rounded-lg inline-flex items-center gap-2 text-xs transition-colors cursor-pointer ${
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
      </nav>

      {/* Active Accounting Submodule */}
      {activeTab === 'entradas' && <Incomes />}
      {activeTab === 'saidas' && <Expenses />}
      {activeTab === 'fluxo' && <CashFlow />}
      {activeTab === 'extratos-bancarios' && <BankStatements />}
      {activeTab === 'extratos-talentos' && <TalentStatements />}
    </div>
  );
}
