import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { useAuth } from '../lib/auth';
import { BotaoTema } from './BotaoTema';
import { Logo } from './Logo';
import { Rodape } from './Rodape';

const LIGACOES = [
  { para: '/admin/pratos', rotulo: 'Menu' },
  { para: '/admin/mesas', rotulo: 'Mesas e QR' },
  { para: '/admin/estatisticas', rotulo: 'Vendas' },
  { para: '/admin/equipa', rotulo: 'Equipa' },
  { para: '/contas', rotulo: 'Contas ↗' },
  { para: '/cozinha', rotulo: 'Cozinha ↗' },
];

export function AdminLayout({ titulo, acoes, children }: { titulo: string; acoes?: ReactNode; children: ReactNode }) {
  const { utilizador, sair } = useAuth();
  const navegar = useNavigate();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/80 backdrop-blur-md print:hidden dark:border-stone-800 dark:bg-stone-950/80">
        <div className="fundo-marca h-1" aria-hidden />
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Logo pequeno />
          <nav className="order-last flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
            {LIGACOES.map((l) => (
              <NavLink
                key={l.para}
                to={l.para}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-azulejo-700 text-white shadow-sm shadow-azulejo-900/25 dark:bg-azulejo-600'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-white'
                  }`
                }
              >
                {l.rotulo}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-2 text-sm text-stone-600 md:flex dark:text-stone-300">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-azulejo-100 text-xs font-bold text-azulejo-800 dark:bg-azulejo-900 dark:text-azulejo-100" aria-hidden>
                {utilizador?.nome?.trim().charAt(0).toUpperCase()}
              </span>
              {utilizador?.nome}
            </span>
            <BotaoTema />
            <button
              className="botao-secundario py-1.5!"
              onClick={() => {
                sair();
                navegar('/login');
              }}
            >
              Sair
            </button>
          </div>
        </div>
      </header>
      <main className="animar-pagina mx-auto max-w-6xl px-4 py-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3 print:hidden">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-azulejo-600 dark:text-azulejo-400">Administração</p>
            <h1 className="font-display text-3xl font-semibold tracking-tight">{titulo}</h1>
          </div>
          {acoes}
        </div>
        {children}
      </main>
      <Rodape />
    </div>
  );
}
