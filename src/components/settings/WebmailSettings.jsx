import React, { useState } from 'react';
import OutgoingEmailsConfig from './OutgoingEmailsConfig';
import IncomingEmailsConfig from './IncomingEmailsConfig';

export const WEBMAIL_SIDEBAR_SECTIONS = [
  { key: 'saida', label: 'Emails de Saída' },
  { key: 'entrada', label: 'Emails de Entrada' },
];

const WEBMAIL_SECTION_COMPONENTS = {
  saida: OutgoingEmailsConfig,
  entrada: IncomingEmailsConfig,
};

export default function WebmailSettings() {
  const [activeSection, setActiveSection] = useState('saida');

  const ActiveComponent = WEBMAIL_SECTION_COMPONENTS[activeSection];

  return (
    <div className="flex flex-col md:flex-row gap-4 lg:gap-6 pt-1 items-start">
      {/* Barra Lateral Esquerda (Duas opções: Emails de Saída e Emails de Entrada - Imagens 90 e 91) */}
      <aside className="w-full md:w-52 shrink-0 bg-[#141417]">
        {/* Espaçamento superior cinzento */}
        <div className="h-8 bg-[#141417]" />

        <nav className="flex flex-col">
          {WEBMAIL_SIDEBAR_SECTIONS.map((section) => {
            const isActive = activeSection === section.key;

            return (
              <button
                key={section.key}
                type="button"
                onClick={() => setActiveSection(section.key)}
                className={`w-full text-left px-3 py-2 text-xs transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#141417] text-[#F4F4F5] font-normal'
                    : 'bg-[#141417] hover:bg-[#141417] text-[#F4F4F5] font-normal'
                }`}
              >
                {section.label}
              </button>
            );
          })}
        </nav>

        {/* Espaçamento inferior cinzento fiel às Imagens 90 e 91 */}
        <div className="h-32 bg-[#141417]" />
      </aside>

      {/* Área de Conteúdo Principal (Direita) */}
      <div className="flex-1 min-w-0 w-full">
        {ActiveComponent ? <ActiveComponent key={activeSection} /> : null}
      </div>
    </div>
  );
}

