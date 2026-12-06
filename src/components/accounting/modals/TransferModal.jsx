import React, { useState } from 'react';
import { X, ChevronDown } from 'lucide-react';

export default function TransferModal({ isOpen, onClose }) {
  const [sourceAccount, setSourceAccount] = useState('');
  const [amount, setAmount] = useState('0.00');
  const [targetAccount, setTargetAccount] = useState('');
  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [date, setDate] = useState('30/10/2026');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center overflow-y-auto py-8 px-4"
      onClick={onClose}
    >
      <div
        className="bg-[#141417] w-full max-w-[500px] rounded-xs shadow-2xl border border-[#27272A] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho (Imagem 57) */}
        <div className="relative flex items-center justify-center px-6 py-4 border-b border-[#27272A]">
          <h2 className="text-[15px] text-white font-normal">
            Transferência entre contas
          </h2>
          <button
            type="button"
            onClick={onClose}
            title="Fechar"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-white p-1 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Corpo do Modal */}
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-6 space-y-3 text-[11px] text-[#A1A1AA]">
            {/* Conta Origem + Input de Valor abaixo */}
            <div className="grid grid-cols-12 items-start gap-3">
              <label className="col-span-4 text-right text-white pt-1.5">
                Conta Origem
              </label>
              <div className="col-span-8 space-y-2">
                <div className="relative w-56">
                  <select
                    value={sourceAccount}
                    onChange={(e) => setSourceAccount(e.target.value)}
                    className="w-full h-8 px-2.5 pr-7 bg-[#141417] border border-[#27272A] rounded-xs text-[11px] text-[#A1A1AA] appearance-none focus:outline-none focus:border-[#FAFAFA]/45"
                  >
                    <option value="">Selecionar an Conta</option>
                    <option value="DEFAULT ACCOUNT -">DEFAULT ACCOUNT -</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <input
                  type="text"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-36 h-8 px-2.5 bg-[#141417] border border-[#27272A] rounded-xs text-right text-[11px] text-[#A1A1AA] focus:outline-none focus:border-[#FAFAFA]/45"
                />
              </div>
            </div>

            {/* Conta Destino */}
            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-4 text-right text-white">
                Conta Destino
              </label>
              <div className="col-span-8">
                <div className="relative w-56">
                  <select
                    value={targetAccount}
                    onChange={(e) => setTargetAccount(e.target.value)}
                    className="w-full h-8 px-2.5 pr-7 bg-[#141417] border border-[#27272A] rounded-xs text-[11px] text-[#A1A1AA] appearance-none focus:outline-none focus:border-[#FAFAFA]/45"
                  >
                    <option value="">Selecionar an Conta</option>
                    <option value="DEFAULT ACCOUNT -">DEFAULT ACCOUNT -</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Categoria */}
            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-4 text-right text-white">
                Categoria
              </label>
              <div className="col-span-8">
                <div className="relative w-56">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-8 px-2.5 pr-7 bg-[#141417] border border-[#27272A] rounded-xs text-[11px] text-[#A1A1AA] appearance-none focus:outline-none focus:border-[#FAFAFA]/45"
                  >
                    <option value="">Selecionar a Categoria</option>
                    <option value="Transferência">Transferência</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Sub categoria */}
            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-4 text-right text-white">
                Sub categoria
              </label>
              <div className="col-span-8">
                <div className="relative w-56">
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className="w-full h-8 px-2.5 pr-7 bg-[#141417] border border-[#27272A] rounded-xs text-[11px] text-[#A1A1AA] appearance-none focus:outline-none focus:border-[#FAFAFA]/45"
                  >
                    <option value="">Selecionar a Sub categoria</option>
                    <option value="Padrão">Padrão</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Data */}
            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-4 text-right text-white">
                Data
              </label>
              <div className="col-span-8">
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-36 h-8 px-2.5 bg-[#141417] border border-[#27272A] rounded-xs text-[11px] text-[#A1A1AA] focus:outline-none focus:border-[#FAFAFA]/45"
                />
              </div>
            </div>

            {/* Descrição */}
            <div className="grid grid-cols-12 items-center gap-3">
              <label className="col-span-4 text-right text-white">
                Descrição
              </label>
              <div className="col-span-8">
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-56 h-8 px-2.5 bg-[#141417] border border-[#27272A] rounded-xs text-[11px] text-white focus:outline-none focus:border-[#FAFAFA]/45"
                />
              </div>
            </div>

            {/* Notas */}
            <div className="grid grid-cols-12 items-start gap-3">
              <label className="col-span-4 text-right text-white pt-1.5">
                Notas
              </label>
              <div className="col-span-8">
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-56 p-2 bg-[#141417] border border-[#27272A] rounded-xs text-[11px] text-white focus:outline-none focus:border-[#FAFAFA]/45"
                />
              </div>
            </div>
          </div>

          {/* Rodapé: FECHAR e SALVAR MUDANÇAS */}
          <div className="px-6 py-4 border-t border-[#27272A] flex items-center justify-end gap-2 bg-[#141417]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 bg-[#141417] hover:bg-[#141417] border border-[#27272A] rounded-xs text-[10px] text-[#A1A1AA] uppercase font-medium cursor-pointer"
            >
              FECHAR
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-[10px] font-semibold uppercase rounded-xs transition-colors cursor-pointer"
            >
              SALVAR MUDANÇAS
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

