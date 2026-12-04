import { Link } from 'react-router';
import { Logo } from '../components/Logo';
import { BotaoTema } from '../components/BotaoTema';
import { BotaoIdioma, useIdioma, type ChaveTexto } from '../lib/idioma';
import { Rodape } from '../components/Rodape';

// Cada passo com uma cor da paleta: azul azulejo, terracota e verde azeitona
const PASSOS: { emoji: string; titulo: ChaveTexto; texto: ChaveTexto; icone: string; numero: string; barra: string }[] = [
  {
    emoji: '📱', titulo: 'passo1Titulo', texto: 'passo1Texto',
    icone: 'bg-azulejo-50 ring-azulejo-100 dark:bg-azulejo-900/40 dark:ring-azulejo-900',
    numero: 'text-azulejo-100 dark:text-azulejo-900/70', barra: 'from-azulejo-500 to-azulejo-300',
  },
  {
    emoji: '🛒', titulo: 'passo2Titulo', texto: 'passo2Texto',
    icone: 'bg-terracota-50 ring-terracota-100 dark:bg-terracota-900/40 dark:ring-terracota-900',
    numero: 'text-terracota-100 dark:text-terracota-900/70', barra: 'from-terracota-500 to-terracota-300',
  },
  {
    emoji: '🔔', titulo: 'passo3Titulo', texto: 'passo3Texto',
    icone: 'bg-lime-50 ring-lime-100 dark:bg-lime-950/50 dark:ring-lime-900',
    numero: 'text-lime-100 dark:text-lime-950', barra: 'from-lime-600 to-lime-300',
  },
];

export default function Inicio() {
  const { t } = useIdioma();
  return (
    <div className="flex min-h-screen flex-col">
      {/* Destaque com o fundo azul e o padrão de azulejo */}
      <section className="fundo-marca relative overflow-hidden rounded-b-[2.5rem] text-white shadow-xl shadow-azulejo-900/20">
        <div className="padrao-azulejo absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-5xl px-6 pb-16 pt-5 sm:pb-24">
          <header className="flex items-center justify-between">
            <Logo claro />
            <div className="flex items-center gap-1">
              <BotaoIdioma claro />
              <BotaoTema claro />
            </div>
          </header>

          <div className="mt-12 grid items-center gap-14 md:mt-16 md:grid-cols-[1.2fr_1fr]">
            <div className="animar-entrada">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-semibold ring-1 ring-white/20 backdrop-blur">
                📱 {t('heroEtiqueta')}
              </span>
              <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">{t('heroTitulo')}</h1>
              <p className="mt-5 max-w-md text-lg text-azulejo-100">{t('leiaQr')}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/menu" className="botao w-full bg-white px-6! py-3.5! text-base text-azulejo-800 sm:w-auto shadow-lg shadow-black/20 hover:bg-azulejo-50 active:scale-[0.98]">
                  {t('verComoConvidado')}
                </Link>
                <Link to="/login" className="botao w-full border border-white/40 px-6! py-3.5! text-base text-white hover:bg-white/10 sm:w-auto">
                  {t('souEquipa')}
                </Link>
              </div>
            </div>
            <TelemovelDemo />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 py-16">
        <h2 className="text-center font-display text-3xl font-semibold tracking-tight">{t('comoFunciona')}</h2>
        <ol className="mt-10 grid gap-5 sm:grid-cols-3">
          {PASSOS.map((p, i) => (
            <li key={p.titulo} className="cartao relative overflow-hidden p-6">
              <span className={`absolute inset-x-0 top-0 h-1 bg-linear-to-r ${p.barra}`} aria-hidden />
              <span className={`absolute right-5 top-4 font-display text-5xl font-semibold ${p.numero}`} aria-hidden>
                {i + 1}
              </span>
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ring-1 ${p.icone}`}>
                {p.emoji}
              </span>
              <h3 className="mt-4 text-lg font-semibold">{t(p.titulo)}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-stone-400">{t(p.texto)}</p>
            </li>
          ))}
        </ol>
      </section>

      <Rodape className="mt-auto" />
    </div>
  );
}

/** Ilustração de um telemóvel com o menu, feita só com HTML (sem imagens). */
function TelemovelDemo() {
  const { t } = useIdioma();
  const pratos = [
    { nome: 'Caldo verde', preco: '3,50 €', emoji: '🥣' },
    { nome: 'Francesinha', preco: '12,90 €', emoji: '🍽️' },
    { nome: 'Polvo à lagareiro', preco: '18,00 €', emoji: '🐟' },
  ];
  return (
    <div className="relative mx-auto hidden w-64 sm:block" aria-hidden>
      <div className="rotate-6 rounded-[2.5rem] bg-stone-900 p-2.5 shadow-2xl shadow-black/40">
        <div className="rounded-[2rem] bg-linear-to-b from-azulejo-50 to-azulejo-100 px-4 pb-4 pt-6 text-stone-900">
          <div className="mx-auto -mt-3 mb-4 h-1.5 w-14 rounded-full bg-stone-900" />
          <div className="mb-3 flex items-center gap-2">
            <img src="/logo.svg" alt="" className="h-7 w-7" />
            <span className="font-display text-sm font-semibold">Tasca do Zé</span>
            <span className="ml-auto rounded-full bg-azulejo-700 px-2 py-0.5 text-[10px] font-bold text-white">{t('mesa')} 4</span>
          </div>
          <ul className="space-y-2">
            {pratos.map((p) => (
              <li key={p.nome} className="flex items-center rounded-xl bg-white px-3 py-2.5 shadow-sm">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold">{p.nome}</span>
                  <span className="text-[11px] font-bold text-azulejo-700">{p.preco}</span>
                </span>
                <span className="text-xl">{p.emoji}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 rounded-xl bg-azulejo-700 py-2.5 text-center text-xs font-bold text-white">{t('verCarrinho')} · 34,40 €</div>
        </div>
      </div>
      <div className="absolute -bottom-6 -right-10 -rotate-6 rounded-2xl bg-white p-3 shadow-xl">
        <QrDecorativo />
      </div>
    </div>
  );
}

function QrDecorativo() {
  return (
    <svg viewBox="0 0 21 21" className="h-20 w-20 text-stone-900" shapeRendering="crispEdges">
      <g fill="currentColor">
        {[
          [0, 0], [14, 0], [0, 14],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width="7" height="7" />
            <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
            <rect x={x + 2} y={y + 2} width="3" height="3" />
          </g>
        ))}
        {[
          [9, 1], [10, 3], [8, 5], [9, 8], [1, 9], [4, 10], [10, 10], [13, 9], [16, 10], [19, 9],
          [9, 13], [11, 15], [14, 14], [17, 13], [19, 16], [9, 18], [12, 19], [15, 17], [18, 19],
        ].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="2" height="2" />
        ))}
      </g>
    </svg>
  );
}

export function NaoEncontrado() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <Logo />
      <p className="mt-4 font-display text-7xl font-semibold text-azulejo-200 dark:text-azulejo-900">404</p>
      <p className="text-stone-600 dark:text-stone-300">Esta página não existe.</p>
      <Link to="/" className="botao-primario">
        Voltar ao início
      </Link>
    </div>
  );
}
