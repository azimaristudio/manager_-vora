import React, { useState } from 'react';
import { Search, AlertTriangle } from 'lucide-react';

export function BouncedEmailsTopBar() {
  return null;
}

export default function BouncedEmails() {
  const [emailQuery, setEmailQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
  };

  return (
    <div className="bg-[#141417] border border-[#27272A] rounded-2xl overflow-hidden select-none">
      <form
        onSubmit={handleSearch}
        className="bg-[#09090B]/60 border-b border-[#27272A] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={emailQuery}
            onChange={(e) => setEmailQuery(e.target.value)}
            placeholder="Buscar por e-mail devolvido..."
            className="w-full pl-9 pr-3 py-2 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg text-sm text-[#F4F4F5] placeholder:text-zinc-500 outline-none"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Search className="w-3.5 h-3.5 text-[#A1A1AA]" />
          <span>Pesquisar</span>
        </button>
      </form>

      <div className="overflow-x-auto whitespace-nowrap">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-[#09090B]/40 border-b border-[#27272A] text-[11px] uppercase tracking-wider text-[#A1A1AA] font-medium">
              <th className="py-3 px-4">Hora (UTC)</th>
              <th className="py-3 px-4">Destinatário</th>
              <th className="py-3 px-4">Razão</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={3} className="p-0">
                <div className="py-16 px-6 flex flex-col items-center justify-center text-center animate-content-fade">
                  <div className="w-12 h-12 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] mb-4">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-lg font-medium text-[#F4F4F5]">
                    Nenhum e-mail devolvido
                  </h3>
                  <p className="text-xs text-[#A1A1AA] mt-1.5 max-w-md leading-relaxed whitespace-normal">
                    Todos os disparos recentes foram entregues sem erros de
                    retorno.
                  </p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
