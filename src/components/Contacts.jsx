import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  User,
  Handshake,
  IdCard,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Building2,
  Star,
  Pencil,
} from 'lucide-react';
import { TableRowSkeleton } from './ui/Skeleton';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const TABS = [
  { id: 'clientes', label: 'Clientes', icon: User },
  { id: 'fornecedores', label: 'Fornecedores', icon: Handshake },
  { id: 'outros', label: 'Outros Contatos', icon: IdCard },
];

export default function Contacts({
  contactsData,
  onUpdateContactBooker,
  isLoading: externalLoading,
}) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('fornecedores'); // 'clientes' | 'fornecedores' | 'outros'
  const [activeLetter, setActiveLetter] = useState('TODOS');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookerDrafts, setBookerDrafts] = useState({});
  const [localLoading, setLocalLoading] = useState(true);

  const isLoading = externalLoading ?? localLoading;

  useEffect(() => {
    const timer = setTimeout(() => {
      setLocalLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const currentList = contactsData?.[activeTab] || [];

  const filteredList = currentList.filter((item) => {
    const matchesLetter =
      activeLetter === 'TODOS' ||
      item.name?.charAt(0).toUpperCase() === activeLetter;
    const matchesSearch =
      !searchQuery.trim() ||
      item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesLetter && matchesSearch;
  });

  const handleGoToNewContact = () => {
    navigate('/contatos/novo', {
      state: {
        contactGroup: activeTab,
      },
    });
  };

  return (
    <div className="w-full pb-20 select-none">
      {/* 1. Sub-Cabeçalho: Breadcrumb "Início > Contatos" + Busca + Botão "+" */}
      <div className="w-full bg-[#09090B] border border-[#27272A] rounded-xs px-4 py-2.5 mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
          <Link
            to="/"
            className="text-[#F4F4F5] hover:underline font-normal cursor-pointer"
          >
            Início
          </Link>
          <span>&gt;</span>
          <Link
            to="/contatos"
            className="text-[#F4F4F5] hover:underline font-normal cursor-pointer"
          >
            Contatos
          </Link>
        </div>

        {/* Barra de Busca "Buscar um contato" + Botão Azul "+" */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#141417] border border-[#27272A] rounded-xs overflow-hidden focus-within:border-[#FAFAFA]/45 transition-colors w-full sm:w-64">
            <span className="px-2.5 py-1.5 bg-[#09090B] border-r border-[#27272A] text-[#A1A1AA]">
              <Search className="w-3.5 h-3.5" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar um contato"
              className="w-full px-2.5 py-1 text-xs text-white placeholder:text-[#A1A1AA] outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleGoToNewContact}
            title="Adicionar Novo Contato"
            className="px-2.5 py-1.5 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] rounded-xs shadow-2xs transition-colors flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* 2. Navegação por Abas: Clientes | Fornecedores | Outros Contatos */}
      <div className="flex flex-wrap items-end border-b border-[#27272A]">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setActiveLetter('TODOS');
              }}
              className={`px-4 py-3 flex items-center gap-2.5 text-xs border-t border-x rounded-t-xs transition-colors cursor-pointer mr-1 ${
                isActive
                  ? 'bg-[#141417] border-[#27272A] text-white font-semibold -mb-px pb-[13px]'
                  : 'bg-[#09090B] border-[#27272A] text-[#A1A1AA] hover:bg-[#141417]'
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-[#141417] text-white flex items-center justify-center shrink-0">
                <Icon className="w-3.5 h-3.5" />
              </span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Barra Alfabética (TODOS + A..Z) + Botão Reset + Paginação */}
      <div className="py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center border border-[#27272A] rounded-xs overflow-hidden bg-[#09090B]">
          <button
            type="button"
            onClick={() => setActiveLetter('TODOS')}
            className={`px-3.5 py-1.5 text-[11px] font-semibold uppercase transition-colors cursor-pointer ${
              activeLetter === 'TODOS'
                ? 'bg-[#27272A] text-white'
                : 'text-[#A1A1AA] hover:bg-[#141417]'
            }`}
          >
            TODOS
          </button>
          {ALPHABET.map((letter) => {
            const isCurrent = activeLetter === letter;
            return (
              <button
                key={letter}
                type="button"
                onClick={() => setActiveLetter(letter)}
                className={`w-6 py-1.5 text-[10px] border-l border-[#27272A] transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-[#27272A] text-white font-bold'
                    : 'text-[#A1A1AA] hover:bg-[#141417]'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>

        {/* Botão Reset Azul Claro + Contador de Paginação */}
        <div className="flex items-center gap-4 ml-auto">
          <button
            type="button"
            onClick={() => {
              setActiveLetter('TODOS');
              setSearchQuery('');
            }}
            title="Limpar filtro alfabético"
            className="p-1.5 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] rounded-xs transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
            <span>
              <strong className="font-bold text-white">1</strong> -{' '}
              <strong className="font-bold text-white">
                {filteredList.length}
              </strong>{' '}
              de{' '}
              <strong className="font-bold text-white">
                {filteredList.length}
              </strong>
            </span>

            <div className="inline-flex border border-[#27272A] rounded-xs overflow-hidden bg-[#09090B]">
              <button
                type="button"
                className="p-1.5 text-[#A1A1AA] hover:bg-[#141417] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                className="p-1.5 border-l border-[#27272A] text-[#A1A1AA] hover:bg-[#141417] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Tabela de Dados de Contatos (Fiel às imagens 14, 15 e 16) */}
      <div className="w-full border border-[#27272A] rounded-xs overflow-x-auto whitespace-nowrap shadow-2xs">
        <table className="w-full border-collapse text-left min-w-[820px]">
          <thead>
            <tr className="bg-[#27272A] text-white text-[11px] font-medium">
              <th className="py-2.5 px-3 w-[6%]">
                <div className="inline-flex items-center gap-1">
                  <span>#</span>
                  <Search className="w-3 h-3 opacity-85" />
                </div>
              </th>
              <th className="py-2.5 px-3 w-[18%]">
                <div className="inline-flex items-center gap-1">
                  <span>Nome</span>
                  <Search className="w-3 h-3 opacity-85" />
                </div>
              </th>
              <th className="py-2.5 px-3 w-[10%] text-center">
                <div className="inline-flex items-center justify-center gap-1">
                  <span>
                    {activeTab === 'clientes' ? 'Todos os tipos' : 'Tipo'}
                  </span>
                  <Search className="w-3 h-3 opacity-85" />
                </div>
              </th>
              <th className="py-2.5 px-3 w-[9%] bg-[#141417] text-center">
                <div className="inline-flex items-center justify-center gap-1">
                  <span>Ativo</span>
                  <Search className="w-3 h-3 opacity-85" />
                </div>
              </th>
              <th className="py-2.5 px-3 w-[14%]">
                <div className="inline-flex items-center gap-1">
                  <span>Categoria</span>
                  <Search className="w-3 h-3 opacity-85" />
                </div>
              </th>
              <th className="py-2.5 px-3 w-[16%]">
                <div className="inline-flex items-center gap-1">
                  <span>
                    {activeTab === 'clientes'
                      ? 'Todas as localizações'
                      : 'Localização'}
                  </span>
                  <Search className="w-3 h-3 opacity-85" />
                </div>
              </th>
              <th className="py-2.5 px-3 w-[15%]">
                <div className="inline-flex items-center gap-1">
                  <span>
                    {activeTab === 'clientes' ? 'Todos os bookers' : 'Booker'}
                  </span>
                  <Search className="w-3 h-3 opacity-85" />
                </div>
              </th>
              <th className="py-2.5 px-3 w-[12%]">
                <div className="inline-flex items-center gap-1">
                  <span>
                    {activeTab === 'clientes'
                      ? 'Todas as classificações'
                      : 'Classificação'}
                  </span>
                  <Search className="w-3 h-3 opacity-85" />
                </div>
              </th>
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <TableRowSkeleton columns={8} rows={5} />
            ) : filteredList.length > 0 ? (
              filteredList.map((contact, idx) => (
                <tr
                  key={contact.id}
                  className="bg-[#09090B] hover:bg-[#141417] border-b border-[#27272A] text-xs text-[#A1A1AA] transition-colors animate-content-fade"
                >
                  {/* # */}
                  <td className="py-2.5 px-3 text-[#A1A1AA]">{idx + 1}</td>

                  {/* Nome */}
                  <td className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={() =>
                        navigate('/contatos/novo', {
                          state: {
                            contactGroup: activeTab,
                            contactToEdit: contact,
                          },
                        })
                      }
                      className="font-bold text-[#F4F4F5] hover:underline cursor-pointer text-left"
                    >
                      {contact.name}
                    </button>
                  </td>

                  {/* Tipo (Ícone de Empresa ou Pessoa) */}
                  <td className="py-2.5 px-3 text-center">
                    <div className="inline-flex items-center justify-center text-[#A1A1AA]">
                      {contact.entityType === 'person' ? (
                        <User className="w-3.5 h-3.5" />
                      ) : (
                        <Building2 className="w-3.5 h-3.5" />
                      )}
                    </div>
                  </td>

                  {/* Ativo */}
                  <td className="py-2.5 px-3 text-center text-[#A1A1AA]">
                    {contact.statusLabel || 'Ativo'}
                  </td>

                  {/* Categoria (Tag Azul) */}
                  <td className="py-2.5 px-3">
                    <span className="inline-block px-2 py-0.5 bg-[#27272A] text-white text-[10px] font-semibold rounded-xs">
                      {contact.category || 'Agencia'}
                    </span>
                  </td>

                  {/* Localização */}
                  <td className="py-2.5 px-3 text-[#A1A1AA]">
                    {contact.location || 'Recife, Brazil'}
                  </td>

                  {/* Booker (Select + Botão OK) */}
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1">
                      <select
                        value={
                          bookerDrafts[contact.id] ?? contact.booker ?? ''
                        }
                        onChange={(e) =>
                          setBookerDrafts((prev) => ({
                            ...prev,
                            [contact.id]: e.target.value,
                          }))
                        }
                        className="px-2 py-1 text-[11px] bg-[#141417] border border-[#27272A] rounded-xs text-[#A1A1AA] outline-none focus:border-[#FAFAFA]/45 max-w-[105px]"
                      >
                        <option value="">Faça uma seleção</option>
                        <option value="Sophia Booker">Sophia Booker</option>
                        <option value="Equipe Évora">Equipe Évora</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          if (onUpdateContactBooker) {
                            onUpdateContactBooker(
                              activeTab,
                              contact.id,
                              bookerDrafts[contact.id] ?? ''
                            );
                          }
                        }}
                        className="px-2 py-1 bg-[#FAFAFA] hover:bg-zinc-200 text-[#09090B] text-[10px] font-bold uppercase rounded-xs cursor-pointer"
                      >
                        OK
                      </button>
                    </div>
                  </td>

                  {/* Classificação (Estrelas + Ícone de Lápis) */}
                  <td className="py-2.5 px-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-[#A1A1AA]">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3 h-3 ${
                              star <= (contact.rating || 0)
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-[#A1A1AA]'
                            }`}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          navigate('/contatos/novo', {
                            state: {
                              contactGroup: activeTab,
                              contactToEdit: contact,
                            },
                          })
                        }
                        title="Editar Contato"
                        className="text-[#F4F4F5] hover:text-[#F4F4F5] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              /* Empty State para Clientes e Outros Contatos (Imagens 14 e 16) */
              <tr>
                <td
                  colSpan={8}
                  className="bg-[#09090B] py-10 px-4 text-center text-xs text-[#A1A1AA] animate-content-fade"
                >
                  Nenhum resultado para esta consulta
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

