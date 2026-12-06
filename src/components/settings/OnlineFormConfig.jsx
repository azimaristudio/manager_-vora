import React, { useState } from 'react';

export default function OnlineFormConfig() {
  const [notifyNewOrder, setNotifyNewOrder] = useState(true);
  const [notifyUpdateOrder, setNotifyUpdateOrder] = useState(true);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleSave = () => {
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2000);
  };

  return (
    <div className="max-w-3xl pt-3">
      {/* Bloco 1: Novo pedido */}
      <div className="pb-6 border-b border-[#27272A]">
        <h3 className="text-[15px] font-normal text-[#A1A1AA] mb-3">
          Novo pedido
        </h3>
        <label className="inline-flex items-center gap-2 text-xs text-[#A1A1AA] pl-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={notifyNewOrder}
            onChange={(e) => setNotifyNewOrder(e.target.checked)}
            className="w-3.5 h-3.5 rounded-xs border-[#27272A] text-[#F4F4F5] accent-[#FAFAFA] cursor-pointer"
          />
          <span>Notificar quando o talento preencher a ficha de cadastro</span>
        </label>
      </div>

      {/* Bloco 2: Pedido de atualização */}
      <div className="py-6 border-b border-[#27272A]">
        <h3 className="text-[15px] font-normal text-[#A1A1AA] mb-3">
          Pedido de atualização
        </h3>
        <label className="inline-flex items-center gap-2 text-xs text-[#A1A1AA] pl-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={notifyUpdateOrder}
            onChange={(e) => setNotifyUpdateOrder(e.target.checked)}
            className="w-3.5 h-3.5 rounded-xs border-[#27272A] text-[#F4F4F5] accent-[#FAFAFA] cursor-pointer"
          />
          <span>Notificar quando o talento preencher a ficha de cadastro</span>
        </label>
      </div>

      {/* Rodapé com botão verde SALVAR */}
      <div className="pt-4 pl-3 flex items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          className="px-3.5 py-2 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-[10px] font-semibold uppercase tracking-wide rounded-xs shadow-2xs transition-colors cursor-pointer"
        >
          SALVAR
        </button>

        {savedFeedback && (
          <span className="text-xs text-[#F4F4F5] font-medium">
            Configurações salvas!
          </span>
        )}
      </div>
    </div>
  );
}

