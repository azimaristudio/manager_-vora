import React, { useState } from 'react';
import { Search } from 'lucide-react';

/**
 * Barra de pesquisa extra específica de Bounced Emails posicionada acima do breadcrumb
 * (Fiel à Imagem 26 `26_webmail_bounced_emails.png`)
 */
export function BouncedEmailsTopBar() {
  const [emailQuery, setEmailQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    console.log('🔍 [BouncedEmails] Pesquisa por Email:', emailQuery);
  };

  return (
    <div className="mb-6 border border-[#27272A] rounded-xs overflow-hidden shadow-2xs select-none">
      {/* Linha Superior Cinza: Input "Pesquisa por Email" + Botão "PESQUISA" + Cabeçalhos "Hora (UTC)" e "Razão" */}
      <form
        onSubmit={handleSearch}
        className="bg-[#09090B] px-3 py-2 flex flex-wrap items-center gap-6 border-b border-[#27272A]"
      >
        <div className="flex items-center">
          <div className="flex items-center bg-[#141417] border border-[#27272A] rounded-l-xs overflow-hidden w-64 sm:w-80">
            <span className="px-2.5 py-1.5 bg-[#09090B] border-r border-[#27272A] text-[#A1A1AA]">
              <Search className="w-3.5 h-3.5" />
            </span>
            <input
              type="text"
              value={emailQuery}
              onChange={(e) => setEmailQuery(e.target.value)}
              placeholder="Pesquisa por Email"
              className="w-full px-2.5 py-1 text-xs text-white placeholder:text-[#A1A1AA] outline-none"
            />
          </div>

          <button
            type="submit"
            className="px-3.5 py-1.5 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-[11px] font-semibold uppercase rounded-r-xs transition-colors cursor-pointer"
          >
            PESQUISA
          </button>
        </div>

        <div className="flex items-center gap-24 text-[11px] font-bold text-white">
          <span>Hora (UTC)</span>
          <span>Razão</span>
        </div>
      </form>

      {/* Linha Inferior Branca (Estado Vazio fiel à Imagem 26) */}
      <div className="bg-[#141417] h-7" />
    </div>
  );
}

export default function BouncedEmails() {
  return (
    <div className="py-4 text-xs text-[#A1A1AA] select-none">
      {/* Na Imagem 26, a área à direita da sidebar em Bounced emails permanece limpa pois os resultados ficam na tabela superior */}
    </div>
  );
}

