import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ComingSoon({ moduleName = 'Módulo' }) {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-x-0 bottom-0 top-16 z-20 overflow-hidden flex items-center justify-center bg-[#09090B] theme-dark-preserve">
      {/* Looping background video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        src="/fundo_soon.mp4"
        className="absolute inset-0 w-full h-full object-cover scale-110 pointer-events-none"
      />

      {/* Dark editorial overlay filter */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"
      />

      {/* Centered Editorial Content */}
      <div className="relative z-10 text-center max-w-lg px-6 flex flex-col items-center">
        <img
          src="/Management.svg"
          alt="Pose Manager"
          className="h-10 md:h-12 w-auto mb-6 object-contain select-none"
        />

        <span className="bg-white/5 border border-white/15 text-zinc-300 text-xs uppercase tracking-[0.2em] px-3.5 py-1 rounded-full mb-4">
          {moduleName} • Em breve
        </span>

        <h1 className="font-serif text-3xl md:text-4xl text-[#FAFAFA] tracking-tight mb-3">
          Em desenvolvimento
        </h1>

        <p className="text-zinc-400 text-sm md:text-base leading-relaxed mb-8">
          Estamos preparando esta seção com novos recursos para a sua agência.
          Novidades em breve.
        </p>

        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="bg-[#FAFAFA] text-[#09090B] hover:bg-zinc-200 text-sm font-medium px-5 py-2.5 rounded-lg transition cursor-pointer"
        >
          Voltar ao Dashboard
        </button>
      </div>
    </div>
  );
}
