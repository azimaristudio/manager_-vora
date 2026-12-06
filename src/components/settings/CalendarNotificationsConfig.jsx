import React, { useState } from 'react';

export default function CalendarNotificationsConfig() {
  const [activeChannel, setActiveChannel] = useState('email'); // 'email' | 'whatsapp'

  return (
    <div className="pt-3">
      {/* Duas pequenas abas no topo: Email e Whatsapp + Linha separadora horizontal subtil */}
      <div className="border-b border-[#27272A] flex items-end gap-0.5">
        <button
          type="button"
          onClick={() => setActiveChannel('email')}
          className={`px-3 py-2 text-[11px] transition-colors cursor-pointer ${
            activeChannel === 'email'
              ? 'bg-[#141417] border-t border-l border-r border-[#27272A] rounded-t-xs -mb-px text-[#A1A1AA]'
              : 'bg-[#09090B] hover:bg-[#141417] border-t border-l border-r border-[#27272A] rounded-t-xs text-[#A1A1AA]'
          }`}
        >
          Email
        </button>

        <button
          type="button"
          onClick={() => setActiveChannel('whatsapp')}
          className={`px-3 py-2 text-[11px] transition-colors cursor-pointer ${
            activeChannel === 'whatsapp'
              ? 'bg-[#141417] border-t border-l border-r border-[#27272A] rounded-t-xs -mb-px text-[#A1A1AA]'
              : 'bg-[#09090B] hover:bg-[#141417] border-t border-l border-r border-[#27272A] rounded-t-xs text-[#A1A1AA]'
          }`}
        >
          Whatsapp
        </button>
      </div>

      {/* Área de conteúdo vazia abaixo da linha separadora (Imagem 103) */}
      <div className="min-h-[80px]" />
    </div>
  );
}

