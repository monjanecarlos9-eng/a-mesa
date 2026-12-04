import { useState } from 'react';
import { urlImagem } from '../lib/api';

const EMOJIS: [RegExp, string][] = [
  [/caf[eé]/i, '☕'],
  [/vinho/i, '🍷'],
  [/imperial|cerveja/i, '🍺'],
  [/[aá]gua|sumo/i, '🥤'],
  [/bacalhau|sardinha|polvo|peixe/i, '🐟'],
  [/nata|doce|baba|bolo/i, '🍮'],
  [/caldo|sopa/i, '🥣'],
  [/queijo/i, '🧀'],
  [/p[aã]o/i, '🥖'],
  [/legumes|gr[aã]o|salada/i, '🥗'],
];

/** Tons suaves da paleta (terracota, azulejo, azeitona, mostarda, rosa) para os pratos sem foto. */
const FUNDOS = [
  'from-azulejo-50 to-azulejo-200 dark:from-azulejo-900/70 dark:to-stone-800',
  'from-terracota-50 to-terracota-200 dark:from-terracota-900/70 dark:to-stone-800',
  'from-lime-50 to-lime-200/70 dark:from-lime-950/60 dark:to-stone-800',
  'from-amber-50 to-amber-200 dark:from-amber-950/60 dark:to-stone-800',
  'from-rose-50 to-rose-200 dark:from-rose-950/60 dark:to-stone-800',
];

/** O mesmo prato tem sempre a mesma cor (escolhida a partir do nome). */
function fundoDoPrato(nome: string): string {
  let soma = 0;
  for (const letra of nome) soma = (soma * 31 + letra.charCodeAt(0)) >>> 0;
  return FUNDOS[soma % FUNDOS.length];
}

/** Mostra a foto do prato ou, se não houver, um fundo com um emoji a condizer. */
export function ImagemPrato({ url, nome, className = '' }: { url: string | null; nome: string; className?: string }) {
  const [falhou, setFalhou] = useState(false);
  const src = urlImagem(url);
  if (src && !falhou) {
    return <img src={src} alt={nome} loading="lazy" onError={() => setFalhou(true)} className={`object-cover ${className}`} />;
  }
  const emoji = EMOJIS.find(([re]) => re.test(nome))?.[1] ?? '🍽️';
  return (
    <div className={`flex items-center justify-center bg-linear-to-br text-4xl ${fundoDoPrato(nome)} ${className}`} aria-hidden>
      {emoji}
    </div>
  );
}
