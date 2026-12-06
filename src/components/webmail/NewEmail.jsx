import React, { useState, useRef } from 'react';
import {
  Send,
  Save,
  Check,
  Search,
  Paperclip,
  Package,
  Bold,
  Italic,
  Underline,
  Eraser,
  Strikethrough,
  Superscript,
  List,
  ListOrdered,
  AlignLeft,
  Image as ImageIcon,
  Link2,
  ChevronDown,
  X,
} from 'lucide-react';

export default function NewEmail({ onSendEmail, onSaveDraft }) {
  const fileInputRef = useRef(null);

  const [oneByOneMode, setOneByOneMode] = useState(true);
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('Olá /*contact_name*/,');
  const [attachments, setAttachments] = useState([]);
  const [fontSize, setFontSize] = useState('11');
  const [fontFamily, setFontFamily] = useState('HELVETICA NEUE');

  const handleAttachFile = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setAttachments((prev) => [
        ...prev,
        ...files.map((f) => ({
          id: Date.now() + Math.random(),
          name: f.name,
          type: 'file',
        })),
      ]);
    }
    e.target.value = '';
  };

  const handleAttachPackage = () => {
    setAttachments((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: 'Selecao_Talentos_Pacote.pdf',
        type: 'package',
      },
    ]);
  };

  const handleSend = (e) => {
    e.preventDefault();
    const payload = {
      id: `mail_${Date.now()}`,
      to: to.trim() || 'cliente@agencia.com',
      subject: subject.trim() || 'Seleção de Talentos',
      body,
      oneByOneMode,
      attachments,
      date: new Date().toLocaleDateString('pt-BR'),
    };
    if (onSendEmail) {
      onSendEmail(payload);
    }
  };

  const handleSave = () => {
    const payload = {
      id: `draft_${Date.now()}`,
      to: to.trim() || '(Rascunho sem destinatário)',
      subject: subject.trim() || '(Sem assunto)',
      body,
      oneByOneMode,
      attachments,
      date: new Date().toLocaleDateString('pt-BR'),
    };
    if (onSaveDraft) {
      onSaveDraft(payload);
    }
  };

  return (
    <form
      onSubmit={handleSend}
      className="border border-[#27272A] rounded-2xl bg-[#141417] overflow-hidden select-none"
    >
      {/* Top Action Bar */}
      <div className="bg-[#09090B]/60 border-b border-[#27272A] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-xs font-medium transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Enviar</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-transparent border border-[#27272A] text-[#F4F4F5] hover:bg-[#27272A]/60 text-xs font-medium transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-[#A1A1AA]" />
            <span>Salvar rascunho</span>
          </button>
        </div>

        {/* Toggle "Modo individual" */}
        <div className="flex items-center gap-2.5">
          <span className="text-xs text-[#A1A1AA]">Modo individual</span>
          <button
            type="button"
            onClick={() => setOneByOneMode((prev) => !prev)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
              oneByOneMode
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'
                : 'bg-[#09090B] text-[#A1A1AA] border-[#27272A]'
            }`}
          >
            <span>{oneByOneMode ? 'Sim' : 'Não'}</span>
            {oneByOneMode && <Check className="w-3 h-3 stroke-[2.5]" />}
          </button>
        </div>
      </div>

      {/* Form Fields */}
      <div className="p-6 space-y-4">
        {/* To */}
        <div className="grid grid-cols-12 items-center gap-3">
          <label className="col-span-12 sm:col-span-2 lg:col-span-1 sm:text-right text-xs text-[#A1A1AA]">
            Para
          </label>
          <div className="col-span-12 sm:col-span-10 lg:col-span-11 flex items-center gap-2">
            <input
              type="text"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="nome@empresa.com"
              className="flex-1 px-3 py-2 text-sm text-[#F4F4F5] placeholder:text-zinc-500 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg outline-none"
            />
            <button
              type="button"
              onClick={() =>
                setTo((prev) =>
                  prev
                    ? `${prev}, casting@agencia.com`
                    : 'casting@agencia.com'
                )
              }
              title="Buscar contato ou talento"
              className="p-2.5 bg-transparent border border-[#27272A] hover:bg-[#27272A]/60 text-[#A1A1AA] hover:text-[#F4F4F5] rounded-lg transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Subject */}
        <div className="grid grid-cols-12 items-center gap-3">
          <label className="col-span-12 sm:col-span-2 lg:col-span-1 sm:text-right text-xs text-[#A1A1AA]">
            Assunto
          </label>
          <div className="col-span-12 sm:col-span-10 lg:col-span-11">
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Assunto do e-mail"
              className="w-full px-3 py-2 text-sm text-[#F4F4F5] placeholder:text-zinc-500 bg-[#09090B] border border-[#27272A] focus:border-zinc-400 rounded-lg outline-none"
            />
          </div>
        </div>

        {/* Attachments */}
        <div className="grid grid-cols-12 items-center gap-3">
          <label className="col-span-12 sm:col-span-2 lg:col-span-1 sm:text-right text-xs text-[#A1A1AA]">
            Anexar
          </label>
          <div className="col-span-12 sm:col-span-10 lg:col-span-11 flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleAttachFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-transparent border border-[#27272A] text-xs text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
            >
              <Paperclip className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Arquivo</span>
            </button>

            <button
              type="button"
              onClick={handleAttachPackage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-transparent border border-[#27272A] text-xs text-[#F4F4F5] hover:bg-[#27272A]/60 transition-colors cursor-pointer"
            >
              <Package className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span>Pacote</span>
            </button>

            {attachments.map((att) => (
              <span
                key={att.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#09090B] text-[#F4F4F5] border border-[#27272A] rounded-full text-xs"
              >
                <span>{att.name}</span>
                <button
                  type="button"
                  onClick={() =>
                    setAttachments((prev) =>
                      prev.filter((item) => item.id !== att.id)
                    )
                  }
                  className="text-[#A1A1AA] hover:text-red-400 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Rich Text Editor */}
        <div className="grid grid-cols-12 gap-3 pt-1">
          <div className="hidden lg:block lg:col-span-1" />
          <div className="col-span-12 lg:col-span-11 space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="inline-flex items-center bg-[#09090B] border border-[#27272A] rounded-lg overflow-hidden">
                <button
                  type="button"
                  title="Negrito"
                  className="p-2 hover:bg-[#27272A]/60 text-[#F4F4F5] cursor-pointer"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="Itálico"
                  className="p-2 hover:bg-[#27272A]/60 text-[#F4F4F5] border-l border-[#27272A] cursor-pointer"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="Sublinhado"
                  className="p-2 hover:bg-[#27272A]/60 text-[#F4F4F5] border-l border-[#27272A] cursor-pointer"
                >
                  <Underline className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="Limpar formatação"
                  className="p-2 hover:bg-[#27272A]/60 text-[#F4F4F5] border-l border-[#27272A] cursor-pointer"
                >
                  <Eraser className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="Tachado"
                  className="p-2 hover:bg-[#27272A]/60 text-[#F4F4F5] border-l border-[#27272A] cursor-pointer"
                >
                  <Strikethrough className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="Sobrescrito"
                  className="p-2 hover:bg-[#27272A]/60 text-[#F4F4F5] border-l border-[#27272A] cursor-pointer"
                >
                  <Superscript className="w-3.5 h-3.5" />
                </button>
              </div>

              <select
                value={fontSize}
                onChange={(e) => setFontSize(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-[#09090B] border border-[#27272A] rounded-lg text-[#F4F4F5] outline-none cursor-pointer"
              >
                <option value="10">10</option>
                <option value="11">11</option>
                <option value="12">12</option>
                <option value="14">14</option>
                <option value="16">16</option>
              </select>

              <select
                value={fontFamily}
                onChange={(e) => setFontFamily(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-[#09090B] border border-[#27272A] rounded-lg text-[#F4F4F5] uppercase outline-none cursor-pointer"
              >
                <option value="HELVETICA NEUE">HELVETICA NEUE</option>
                <option value="ARIAL">ARIAL</option>
                <option value="GEORGIA">GEORGIA</option>
              </select>

              <div className="inline-flex items-center bg-[#09090B] border border-[#27272A] rounded-lg overflow-hidden">
                <button
                  type="button"
                  title="Lista com marcadores"
                  className="p-2 hover:bg-[#27272A]/60 text-[#F4F4F5] cursor-pointer"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="Lista numerada"
                  className="p-2 hover:bg-[#27272A]/60 text-[#F4F4F5] border-l border-[#27272A] cursor-pointer"
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="Alinhamento"
                  className="p-2 hover:bg-[#27272A]/60 text-[#F4F4F5] border-l border-[#27272A] flex items-center gap-0.5 cursor-pointer"
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                  <ChevronDown className="w-2.5 h-2.5" />
                </button>
              </div>

              <div className="inline-flex items-center bg-[#09090B] border border-[#27272A] rounded-lg overflow-hidden">
                <button
                  type="button"
                  title="Inserir imagem"
                  className="p-2 hover:bg-[#27272A]/60 text-[#F4F4F5] cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="Inserir link"
                  className="p-2 hover:bg-[#27272A]/60 text-[#F4F4F5] border-l border-[#27272A] cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="border border-[#27272A] rounded-xl overflow-hidden bg-[#09090B]">
              <textarea
                rows={15}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full p-4 text-sm text-[#F4F4F5] bg-[#09090B] outline-none resize-y leading-relaxed font-sans"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
