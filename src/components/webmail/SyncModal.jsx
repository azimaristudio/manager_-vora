import React from 'react';
import { RefreshCw, Mail, X } from 'lucide-react';

export default function SyncModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 select-none animate-content-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-[#141417] rounded-2xl shadow-2xl w-full max-w-md border border-[#27272A] ring-1 ring-inset ring-white/[0.06] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#27272A] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[#F4F4F5]">
            <div className="w-8 h-8 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center">
              <RefreshCw className="w-4 h-4 text-[#A1A1AA]" />
            </div>
            <h2 className="font-serif text-lg font-medium tracking-tight">
              Sincronizar caixa de entrada
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-10 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] mb-4">
            <Mail className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-[#F4F4F5]">
            Nenhuma nova mensagem encontrada
          </p>
          <p className="text-xs text-[#A1A1AA] mt-1">
            Sua caixa de entrada está atualizada com o servidor.
          </p>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#09090B]/60 border-t border-[#27272A] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
