import React, { useState } from 'react';
import { ChevronDown, Search, PackageOpen } from 'lucide-react';

export default function PackagesStats() {
  const [byFilter, setByFilter] = useState('Usuário');
  const [sentByYou, setSentByYou] = useState('Você');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [clientQuery, setClientQuery] = useState('');
  const [talentQuery, setTalentQuery] = useState('');

  return (
    <div className="space-y-6 select-none">
      {/* Filter Card */}
      <div className="bg-[#141417] border border-[#27272A] rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium text-[#A1A1AA]">
              Agrupar por
            </label>
            <div className="relative">
              <select
                value={byFilter}
                onChange={(e) => setByFilter(e.target.value)}
                className="w-full h-9 px-3 pr-7 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] appearance-none outline-none cursor-pointer"
              >
                <option value="Usuário">Usuário</option>
                <option value="Cliente">Cliente</option>
                <option value="Talento">Talento</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium text-[#A1A1AA]">
              Pacotes enviados por
            </label>
            <div className="relative">
              <select
                value={sentByYou}
                onChange={(e) => setSentByYou(e.target.value)}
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
              De
            </label>
            <input
              type="text"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              placeholder="dd/mm/aaaa"
              className="w-full h-9 px-3 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] placeholder:text-zinc-500 outline-none tabular-nums"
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
              placeholder="dd/mm/aaaa"
              className="w-full h-9 px-3 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] placeholder:text-zinc-500 outline-none tabular-nums"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium text-[#A1A1AA]">
              Cliente
            </label>
            <input
              type="text"
              value={clientQuery}
              onChange={(e) => setClientQuery(e.target.value)}
              placeholder="Pesquisar..."
              className="w-full h-9 px-3 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] placeholder:text-zinc-500 outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium text-[#A1A1AA]">
              Talento
            </label>
            <input
              type="text"
              value={talentQuery}
              onChange={(e) => setTalentQuery(e.target.value)}
              placeholder="Pesquisar..."
              className="w-full h-9 px-3 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-xs text-[#F4F4F5] placeholder:text-zinc-500 outline-none"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-[#27272A] flex justify-end">
          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-xs font-medium transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Pesquisar</span>
          </button>
        </div>
      </div>

      {/* Standardized Empty State */}
      <div className="bg-[#141417] border border-[#27272A] rounded-2xl py-16 px-6 flex flex-col items-center justify-center text-center animate-content-fade">
        <div className="w-12 h-12 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] mb-4">
          <PackageOpen className="w-5 h-5" />
        </div>
        <h3 className="font-serif text-lg font-medium text-[#F4F4F5]">
          Nenhum dado de envio de pacotes
        </h3>
        <p className="text-xs text-[#A1A1AA] mt-1.5 max-w-md leading-relaxed">
          Ajuste o intervalo de datas, cliente ou talento para acompanhar a taxa
          de abertura e conversão dos pacotes.
        </p>
      </div>
    </div>
  );
}
