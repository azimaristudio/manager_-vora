import React, { useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Trash2,
  X,
} from 'lucide-react';

export function ClearFormConfirmModal({ isOpen, onCancel, onConfirm }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="clear-form-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-content-fade"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#141417] border border-[#27272A] rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-6 flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/25 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h3
              id="clear-form-title"
              className="font-serif text-lg font-medium text-[#FAFAFA]"
            >
              Limpar todo o formulário?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-300 mt-1.5 leading-relaxed">
              Todos os dados preenchidos e a foto selecionada serão apagados.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Fechar confirmação"
            className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-4 bg-[#09090B]/60 border-t border-[#27272A] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg bg-transparent border border-[#27272A] hover:bg-[#27272A]/60 text-xs font-medium text-[#F4F4F5] transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="theme-dark-preserve inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-medium transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Sim, limpar tudo</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div className="space-y-0.5 min-w-0">
      <dt className="text-[11px] uppercase tracking-wider text-[#A1A1AA]">
        {label}
      </dt>
      <dd className="text-xs sm:text-sm text-[#F4F4F5] font-medium break-words">
        {value || 'Não informado'}
      </dd>
    </div>
  );
}

export function FichaReviewModal({
  isOpen,
  isSubmitting = false,
  uploadProgress = { stage: 'idle', completed: 0, total: 0 },
  progressPercent = 0,
  summary,
  onBack,
  onConfirm,
}) {
  useEffect(() => {
    if (!isOpen || isSubmitting) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onBack?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onBack]);

  if (!isOpen || !summary) return null;

  return (
    <div
      onClick={() => {
        if (!isSubmitting) onBack?.();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ficha-review-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-content-fade"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] bg-[#141417] border border-[#27272A] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#27272A] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#09090B] border border-[#27272A] flex items-center justify-center text-[#F4F4F5] shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="ficha-review-title"
                className="font-serif text-lg sm:text-xl font-medium text-[#FAFAFA]"
              >
                Confira seus dados antes de enviar
              </h2>
              <p className="text-xs text-zinc-300 mt-0.5">
                Revise suas informações. Você pode voltar para ajustar qualquer
                campo.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onBack}
            aria-label="Voltar e editar"
            className="p-2 rounded-lg bg-[#09090B] border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] disabled:opacity-40 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Summary Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Foto + Identificação */}
          <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-4 flex items-start gap-4">
            {summary.profilePhotoPreview && (
              <div className="w-20 aspect-[3/4] rounded-lg overflow-hidden border border-[#27272A] shrink-0">
                <img
                  src={summary.profilePhotoPreview}
                  alt={summary.stageName || 'Foto de perfil'}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            )}
            <dl className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ReviewRow label="Nome Artístico" value={summary.stageName} />
              <ReviewRow label="Nome Completo" value={summary.fullName} />
              <ReviewRow
                label="Data de Nascimento"
                value={summary.birthDateFormatted}
              />
              <ReviewRow label="Gênero" value={summary.genderLabel} />
              <ReviewRow label="Etnia" value={summary.ethnicityLabel} />
              <ReviewRow
                label="Cidade de Nascimento"
                value={summary.birthCity}
              />
            </dl>
          </div>

          {/* Medidas & Características */}
          <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F4F5]">
              Medidas &amp; Características
            </h3>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <ReviewRow label="Altura" value={summary.height} />
              <ReviewRow label="Peso" value={summary.weight} />
              <ReviewRow label="Busto / Tórax" value={summary.bust} />
              <ReviewRow label="Cintura" value={summary.waist} />
              <ReviewRow label="Quadril" value={summary.hips} />
              <ReviewRow label="Manequim" value={summary.mannequin} />
              <ReviewRow label="Camisa" value={summary.shirt} />
              <ReviewRow label="Sapato" value={summary.shoes} />
              <ReviewRow label="Olhos" value={summary.eyes} />
              <ReviewRow label="Cabelo" value={summary.hairColor} />
              <ReviewRow label="Tamanho do Cabelo" value={summary.hairLength} />
              <ReviewRow label="Tipo de Cabelo" value={summary.hairType} />
              <ReviewRow label="Tom da Pele" value={summary.skinTone} />
            </dl>
          </div>

          {/* Endereço */}
          <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-4 space-y-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F4F5]">
              Endereço
            </h3>
            <p className="text-xs sm:text-sm text-[#F4F4F5] leading-relaxed">
              {summary.fullAddress || 'Não informado'}
            </p>
          </div>

          {/* Contato, Redes & Idiomas */}
          <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F4F5]">
              Contato, Redes &amp; Idiomas
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ReviewRow label="E-mail" value={summary.email} />
              <ReviewRow label="Telefone / WhatsApp" value={summary.phone} />
              <ReviewRow label="Instagram" value={summary.instagramDisplay} />
              <ReviewRow label="TikTok" value={summary.tiktokDisplay} />
              {summary.portfolioLinkDisplay && (
                <div className="sm:col-span-2">
                  <ReviewRow
                    label="Portfólio / Links"
                    value={summary.portfolioLinkDisplay}
                  />
                </div>
              )}
              <div className="sm:col-span-2">
                <ReviewRow label="Idiomas" value={summary.languagesDisplay} />
              </div>
            </dl>
          </div>

          {/* Contatos de Emergência */}
          <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-4 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F4F5]">
              Contatos de Emergência
            </h3>
            <div className="space-y-1.5">
              {summary.emergencyContacts.map((c, idx) => (
                <p key={idx} className="text-xs sm:text-sm text-[#F4F4F5]">
                  <span className="text-[#A1A1AA]">{c.relation}:</span>{' '}
                  {c.name} • {c.phone}
                </p>
              ))}
            </div>
          </div>

          {/* DRT */}
          <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-4 space-y-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F4F5]">
              DRT
            </h3>
            <p className="text-xs sm:text-sm text-[#F4F4F5]">
              {summary.drtDisplay}
            </p>
          </div>

          {/* Dados Bancários / PIX */}
          <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#F4F4F5]">
              Dados Bancários &amp; PIX
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ReviewRow label="Chave PIX" value={summary.pixSummary} />
              <ReviewRow label="Recebedor PIX" value={summary.pixHolderName} />
              <ReviewRow label="Banco / Conta" value={summary.bankSummary} />
              <ReviewRow
                label="Titular / Documento"
                value={summary.bankHolderSummary}
              />
            </dl>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 bg-[#09090B]/70 border-t border-[#27272A] space-y-3 shrink-0">
          {isSubmitting && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#F4F4F5] font-medium">
                  {uploadProgress.stage === 'uploading' &&
                  uploadProgress.total > 0
                    ? 'Enviando foto de perfil...'
                    : 'Salvando ficha na agência...'}
                </span>
                <span className="text-[#A1A1AA] tabular-nums">
                  {progressPercent}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#141417] overflow-hidden">
                <div
                  className="h-full bg-[#FAFAFA] transition-all duration-300"
                  style={{ width: `${Math.max(8, progressPercent)}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onBack}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-transparent border border-[#27272A] hover:bg-[#27272A]/60 text-xs font-medium text-[#F4F4F5] disabled:opacity-40 transition-colors cursor-pointer"
            >
              Voltar e editar
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onConfirm}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#FAFAFA] hover:bg-zinc-200 disabled:opacity-60 text-[#09090B] text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Enviando ficha...</span>
                </>
              ) : (
                <span>Confirmar e enviar ficha</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
