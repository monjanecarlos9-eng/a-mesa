import { useEffect, useState } from 'react';
import { api, mensagemErro } from '../lib/api';
import { formatarPreco } from '../lib/formatar';
import { AdminLayout } from '../components/AdminLayout';
import { PAGAMENTO_ONLINE } from '../lib/config';

interface Estatisticas {
  hoje: { faturacao: number; pedidos: number; ticketMedio: number; emCurso: number; pagoOnline: number; pedidosPagosOnline: number };
  ultimos7Dias: { dia: string; faturacao: number; pedidos: number }[];
  topPratos: { id: number; nome: string; quantidade: number; receita: number }[];
}

/** "Dom 22" — curto para caber por baixo da barra, mesmo no telemóvel. */
function nomeDia(iso: string): string {
  const data = new Date(`${iso}T12:00:00`);
  return `${data.toLocaleDateString('pt-PT', { weekday: 'long' }).slice(0, 3)} ${data.getDate()}`;
}

export default function AdminEstatisticas() {
  const [dados, setDados] = useState<Estatisticas | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    const carregar = () =>
      api<Estatisticas>('/estatisticas')
        .then(setDados)
        .catch((e) => setErro(mensagemErro(e)));
    carregar();
    const t = setInterval(carregar, 30_000);
    return () => clearInterval(t);
  }, []);

  const maxDia = Math.max(1, ...(dados?.ultimos7Dias.map((d) => d.faturacao) ?? []));
  const maxPrato = Math.max(1, ...(dados?.topPratos.map((p) => p.quantidade) ?? []));
  const totalSemana = dados?.ultimos7Dias.reduce((s, d) => s + d.faturacao, 0) ?? 0;
  const pedidosSemana = dados?.ultimos7Dias.reduce((s, d) => s + d.pedidos, 0) ?? 0;
  // Linhas de referência do gráfico: 4 degraus "redondos" até ao máximo
  const passo = Math.max(10, Math.ceil(maxDia / 4 / 50) * 50);
  const topo = passo * 4;

  return (
    <AdminLayout titulo="Vendas">
      {erro && <p className="text-red-600">{erro}</p>}
      {!dados && !erro && <p className="text-stone-500">A carregar…</p>}
      {dados && (
        <>
          <div className={`grid grid-cols-2 gap-3 ${PAGAMENTO_ONLINE ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
            <Indicador icone="💶" rotulo="Faturação hoje" valor={formatarPreco(dados.hoje.faturacao)} destaque />
            <Indicador icone="🧾" rotulo="Pedidos hoje" valor={String(dados.hoje.pedidos)} />
            <Indicador icone="📈" rotulo="Valor médio por pedido" valor={formatarPreco(dados.hoje.ticketMedio)} />
            <Indicador icone="👨‍🍳" rotulo="Pedidos em curso" valor={String(dados.hoje.emCurso)} />
            {PAGAMENTO_ONLINE && (
              <Indicador icone="📱" rotulo={`Pago no telemóvel (${dados.hoje.pedidosPagosOnline})`} valor={formatarPreco(dados.hoje.pagoOnline)} />
            )}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            <section className="cartao flex flex-col p-5 sm:p-6">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-semibold tracking-tight">Faturação dos últimos 7 dias</h2>
                  <p className="text-sm text-stone-500">{pedidosSemana} pedidos</p>
                </div>
                <p className="font-display text-2xl font-semibold tabular-nums text-azulejo-700 dark:text-azulejo-300">{formatarPreco(totalSemana)}</p>
              </div>

              <div className="relative min-h-64 flex-1 pl-10">
                {/* Linhas de referência */}
                {[4, 3, 2, 1, 0].map((n) => (
                  <div key={n} className="absolute inset-x-0 flex items-center gap-2" style={{ bottom: `calc((100% - 1.75rem) * 0.86 * ${n / 4} + 1.75rem)`, transform: "translateY(50%)" }}>
                    <span className="w-8 text-right text-[10px] tabular-nums text-stone-400">{passo * n}</span>
                    <span className={`h-px flex-1 ${n === 0 ? 'bg-stone-300 dark:bg-stone-700' : 'border-t border-dashed border-stone-200 dark:border-stone-800'}`} />
                  </div>
                ))}
                <div className="relative flex h-full items-end gap-2 sm:gap-3">
                  {dados.ultimos7Dias.map((d, i) => {
                    const hoje = i === dados.ultimos7Dias.length - 1;
                    return (
                      <div key={d.dia} className="group flex h-full flex-1 flex-col items-center justify-end" title={`${d.pedidos} pedidos`}>
                        <span className="mb-1 text-[11px] font-semibold tabular-nums text-stone-500 opacity-0 transition group-hover:opacity-100">
                          {Math.round(d.faturacao)} €
                        </span>
                        <div className="flex w-full justify-center" style={{ height: `calc((100% - 1.75rem) * 0.86 * ${d.faturacao / topo})` }}>
                          <div
                            className={`animar-barra w-full max-w-11 rounded-t-lg bg-linear-to-t shadow-sm transition group-hover:brightness-110 ${
                              hoje ? 'from-terracota-600 to-terracota-400' : 'from-azulejo-700 to-azulejo-400'
                            }`}
                            style={{ height: '100%', minHeight: 3, animationDelay: `${i * 60}ms` }}
                          />
                        </div>
                        <span className={`mt-2 h-5 whitespace-nowrap text-xs capitalize ${hoje ? 'font-bold text-terracota-700 dark:text-terracota-300' : 'text-stone-500'}`}>
                          {hoje ? 'Hoje' : nomeDia(d.dia)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="cartao p-5 sm:p-6">
              <h2 className="mb-5 font-display text-lg font-semibold tracking-tight">Pratos mais pedidos</h2>
              {dados.topPratos.length === 0 ? (
                <p className="text-sm text-stone-500">Ainda não há pedidos.</p>
              ) : (
                <ol className="space-y-3">
                  {dados.topPratos.map((p, i) => (
                    <li key={p.id} className="flex items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold tabular-nums ${
                          i < 3 ? 'text-2xl' : 'bg-stone-100 text-sm text-stone-500 dark:bg-stone-800'
                        }`}
                      >
                        {['🥇', '🥈', '🥉'][i] ?? i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex justify-between gap-2 text-sm">
                          <span className="truncate font-medium">{p.nome}</span>
                          <span className="shrink-0 tabular-nums text-stone-500">
                            {p.quantidade}× · {formatarPreco(p.receita)}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                          <div
                            className={`h-2 rounded-full bg-linear-to-r ${i === 0 ? 'from-terracota-500 to-terracota-400' : 'from-azulejo-600 to-azulejo-400'}`}
                            style={{ width: `${(p.quantidade / maxPrato) * 100}%` }}
                          />
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </>
      )}
    </AdminLayout>
  );
}

function Indicador({ icone, rotulo, valor, destaque = false }: { icone: string; rotulo: string; valor: string; destaque?: boolean }) {
  if (destaque) {
    return (
      <div className="fundo-marca relative overflow-hidden rounded-2xl p-4 text-white shadow-lg shadow-azulejo-900/20 sm:p-5">
        <div className="padrao-azulejo absolute inset-0" aria-hidden />
        <div className="relative">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-lg ring-1 ring-white/20">{icone}</span>
          <p className="mt-3 text-sm text-azulejo-100">{rotulo}</p>
          <p className="mt-0.5 font-display text-3xl font-semibold tabular-nums tracking-tight">{valor}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="cartao p-4 sm:p-5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-azulejo-50 text-lg ring-1 ring-azulejo-100 dark:bg-azulejo-900/40 dark:ring-azulejo-900">
        {icone}
      </span>
      <p className="mt-3 text-sm text-stone-500">{rotulo}</p>
      <p className="mt-0.5 font-display text-3xl font-semibold tabular-nums tracking-tight">{valor}</p>
    </div>
  );
}
