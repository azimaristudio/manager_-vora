import React, { useState, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  MessageCircle,
  ExternalLink,
  Link2,
} from 'lucide-react';

export function OnlineInfosheetModal({
  isOpen,
  onClose,
  unit = 'ÉVORA MODELS',
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const trimmedUnit = String(unit || '').trim();
  const querySuffix =
    trimmedUnit && trimmedUnit.toUpperCase() !== 'ÉVORA MODELS'
      ? `?unidade=${encodeURIComponent(trimmedUnit)}`
      : '';

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/ficha-online${querySuffix}`
      : `/ficha-online${querySuffix}`;

  const whatsappText = encodeURIComponent(
    `Olá! Para completar ou atualizar seu cadastro na agência, acesse nossa Ficha Online pelo link abaixo:\n\n${shareUrl}`
  );
  const whatsappUrl = `https://wa.me/?text=${whatsappText}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const tempInput = document.createElement('input');
      tempInput.value = shareUrl;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand('copy');
      document.body.removeChild(tempInput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-content-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-ficha-title"
    >
      <div
        className="w-full max-w-lg bg-[#141417] border border-[#27272A] ring-1 ring-inset ring-white/[0.06] rounded-2xl p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#F4F4F5] shrink-0">
              <Link2 className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="share-ficha-title"
                className="font-serif text-xl font-medium text-[#F4F4F5] tracking-tight"
              >
                Enviar Ficha Online
              </h2>
              <p className="text-xs text-[#A1A1AA] mt-0.5 leading-relaxed">
                Compartilhe este link para que o talento preencha dados, medidas
                e fotos diretamente no sistema.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* URL Box */}
        <div className="space-y-2">
          <label className="block text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
            Link público da ficha
          </label>
          <div className="bg-[#09090B] border border-[#27272A] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-[#F4F4F5] truncate select-all">
              {shareUrl}
            </span>
          </div>
          <p className="text-[11px] text-zinc-500">
            Perfis enviados entram automaticamente com status{' '}
            <span className="text-amber-400 font-medium">Stand by</span> para
            aprovação da equipe.
          </p>
        </div>

        {/* Actions */}
        <div className="pt-2 border-t border-[#27272A] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Enviar por WhatsApp</span>
            </a>

            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Abrir prévia</span>
            </a>
          </div>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />
                <span>Link copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar link</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
