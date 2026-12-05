import { useEffect, type ReactNode } from 'react';

/** Janela modal: no telemóvel abre como "folha" a partir de baixo; no computador fica centrada. */
export function Modal({ aberto, aoFechar, titulo, children }: { aberto: boolean; aoFechar: () => void; titulo?: string; children: ReactNode }) {
  useEffect(() => {
    if (!aberto) return;
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && aoFechar();
    window.addEventListener('keydown', tecla);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', tecla);
      document.body.style.overflow = '';
    };
  }, [aberto, aoFechar]);

  if (!aberto) return null;
  return (
    <div className="animar-fundo fixed inset-0 z-50 flex items-end justify-center bg-stone-950/50 backdrop-blur-[3px] sm:items-center sm:p-4" onClick={aoFechar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className="animar-subir max-h-[92vh] w-full overflow-y-auto rounded-t-[1.75rem] bg-white p-5 shadow-2xl shadow-stone-950/30 ring-1 ring-stone-900/5 sm:max-w-lg sm:rounded-[1.75rem] sm:p-6 dark:bg-stone-900 dark:ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pega para arrastar, como nas apps (só no telemóvel) */}
        <div className="mx-auto -mt-1 mb-3 h-1.5 w-10 rounded-full bg-stone-200 sm:hidden dark:bg-stone-700" aria-hidden />
        {titulo && (
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="font-display text-xl font-semibold tracking-tight">{titulo}</h2>
            <button
              onClick={aoFechar}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-100 text-lg leading-none text-stone-500 transition hover:bg-stone-200 hover:text-stone-800 dark:bg-stone-800 dark:hover:bg-stone-700 dark:hover:text-stone-100"
              aria-label="Fechar"
            >
              ✕
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
