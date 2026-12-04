/** Logótipo do restaurante. "claro" = texto branco, para pôr sobre o fundo terracota. */
export function Logo({ pequeno = false, claro = false }: { pequeno?: boolean; claro?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img src="/logo.svg" alt="" className={`${pequeno ? 'h-8 w-8' : 'h-10 w-10'} ${claro ? 'rounded-full ring-2 ring-white/30' : ''}`} />
      <span className="leading-tight">
        <span className={`block font-display font-semibold tracking-tight ${pequeno ? 'text-lg' : 'text-xl'} ${claro ? 'text-white' : ''}`}>Tasca do Zé</span>
        {!pequeno && (
          <span className={`block text-xs ${claro ? 'text-tasca-100' : 'text-stone-500 dark:text-stone-400'}`}>Cozinha portuguesa desde 1987</span>
        )}
      </span>
    </span>
  );
}
