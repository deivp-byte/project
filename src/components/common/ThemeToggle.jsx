import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

/**
 * ThemeToggle Component
 * Tactile Apple-grade toggle switch to seamlessly shift between
 * "Editorial Light" (Papel Galería / Cream) and "Cinema Dark" (Midnight Noir).
 */
export function ThemeToggle({ showLabel = false }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="flex items-center gap-2">
      {showLabel && (
        <span className="text-xs font-medium text-paper-muted dark:text-cinema-muted">
          {isDark ? 'Modo Sala' : 'Modo Galería'}
        </span>
      )}

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? 'Cambiar a modo claro (editorial)' : 'Cambiar a modo oscuro (sala de cine)'}
        title={isDark ? 'Activar iluminación de sala (Modo Claro)' : 'Atenuar luces (Modo Cine)'}
        className="relative flex items-center w-14 h-8 p-1 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/50 bg-[#E8E4DC] hover:bg-[#DDD8CE] dark:bg-white/10 dark:hover:bg-white/15 border border-black/5 dark:border-white/10"
      >
        {/* Background icon hints */}
        <div className="w-full flex justify-between items-center px-1 text-[10px] pointer-events-none">
          <Sun className={`w-3.5 h-3.5 transition-opacity ${!isDark ? 'opacity-0' : 'text-amber-500/70'}`} />
          <Moon className={`w-3.5 h-3.5 transition-opacity ${isDark ? 'opacity-0' : 'text-slate-400'}`} />
        </div>

        {/* Sliding Knob */}
        <motion.div
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute top-1 bottom-1 w-6 h-6 rounded-full flex items-center justify-center shadow-md bg-white text-slate-800 dark:bg-amber-400 dark:text-black font-bold"
          style={{ left: isDark ? 'auto' : '4px', right: isDark ? '4px' : 'auto' }}
        >
          {isDark ? (
            <Moon className="w-3.5 h-3.5 text-black fill-black" />
          ) : (
            <Sun className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          )}
        </motion.div>
      </button>
    </div>
  );
}
