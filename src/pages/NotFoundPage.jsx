import React from 'react';
import { Link } from 'react-router-dom';
import { Film, ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-screen pt-36 pb-20 px-4 text-center max-w-md mx-auto flex flex-col items-center justify-center gap-4 transition-colors duration-300">
      <div className="w-16 h-16 rounded-3xl bg-amber-400 text-black flex items-center justify-center font-bold shadow-sm">
        <Film className="w-8 h-8" />
      </div>
      <h1 className="font-display text-5xl font-black text-paper-text dark:text-white">404</h1>
      <h2 className="font-display text-lg font-bold text-paper-muted dark:text-slate-300">Página Fuera de Cartelera</h2>
      <p className="text-xs text-paper-muted dark:text-slate-400">
        La sección que estás buscando no existe o fue movida a otra sala.
      </p>
      <Link
        to="/"
        className="mt-2 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs shadow-sm hover:scale-105 transition-all"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Volver a la Cartelera</span>
      </Link>
    </div>
  );
}
