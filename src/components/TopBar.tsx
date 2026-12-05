import React from 'react';

export type ActiveView = 'config' | 'workspace' | 'guide';

interface TopBarProps {
  activeView: ActiveView;
  hasActiveCase: boolean;
  onNavigate: (view: ActiveView) => void;
  onNewCase: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  hasActiveCase,
  onNavigate,
  onNewCase,
}) => {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-4">
        <button
          type="button"
          onClick={() => onNavigate(hasActiveCase ? 'workspace' : 'config')}
          className="font-display text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          Clínica de Semiología Oculta
        </button>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onNavigate('config')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
              activeView === 'config'
                ? 'border-sky-700 text-slate-900'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Configuración
          </button>
          <button
            type="button"
            disabled={!hasActiveCase}
            onClick={() => hasActiveCase && onNavigate('workspace')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
              activeView === 'workspace'
                ? 'border-sky-700 text-slate-900'
                : hasActiveCase
                  ? 'border-transparent hover:text-slate-900 hover:border-slate-300'
                  : 'border-transparent text-slate-400 cursor-not-allowed'
            }`}
          >
            Espacio clínico
          </button>
          <button
            type="button"
            onClick={() => onNavigate('guide')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 ${
              activeView === 'guide'
                ? 'border-sky-700 text-slate-900'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Rúbrica y método
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNewCase}
            className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
          >
            Nuevo caso
          </button>
        </div>
      </div>

      {/* Mobile compact secondary navigation row */}
      <div className="flex md:hidden items-center gap-5 border-t border-slate-100 px-6 py-2 text-xs font-medium text-slate-600 overflow-x-auto">
        <button
          type="button"
          onClick={() => onNavigate('config')}
          className={`whitespace-nowrap shrink-0 py-1 ${
            activeView === 'config' ? 'text-sky-700 font-semibold' : ''
          }`}
        >
          Configuración
        </button>
        <button
          type="button"
          disabled={!hasActiveCase}
          onClick={() => hasActiveCase && onNavigate('workspace')}
          className={`whitespace-nowrap shrink-0 py-1 ${
            activeView === 'workspace'
              ? 'text-sky-700 font-semibold'
              : !hasActiveCase
                ? 'text-slate-400'
                : ''
          }`}
        >
          Espacio clínico
        </button>
        <button
          type="button"
          onClick={() => onNavigate('guide')}
          className={`whitespace-nowrap shrink-0 py-1 ${
            activeView === 'guide' ? 'text-sky-700 font-semibold' : ''
          }`}
        >
          Rúbrica y método
        </button>
      </div>
    </header>
  );
};
