import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api, mensagemErro } from '../lib/api';
import { useAuth } from '../lib/auth';
import { criarSocket } from '../lib/socket';
import { formatarHora, formatarPreco, haQuantoTempo } from '../lib/formatar';
import { agruparPartes, dividirConta, linhasDaConta } from '../lib/conta';
import type { ContaMesa, MetodoPagamento } from '../tipos';
import { Logo } from '../components/Logo';
import { BotaoTema } from '../components/BotaoTema';
import { useAvisos } from '../components/Aviso';
import { Modal } from '../components/Modal';
import { Rodape } from '../components/Rodape';

const METODOS: { valor: MetodoPagamento; rotulo: string; emoji: string }[] = [
  { valor: 'dinheiro', rotulo: 'Dinheiro', emoji: '💶' },
  { valor: 'cartao', rotulo: 'Cartão', emoji: '💳' },
  { valor: 'mbway', rotulo: 'MB WAY', emoji: '📱' },
];

/** Equipa: mesas com conta aberta, pedidos de conta e fechar a conta. */
export default function Contas() {
  const { token, utilizador, sair } = useAuth();
  const navegar = useNavigate();
  const { mostrar, elemento: avisos } = useAvisos();
  const [contas, setContas] = useState<ContaMesa[] | null>(null);
  const [ligado, setLigado] = useState(false);
  const [aFechar, setAFechar] = useState<ContaMesa | null>(null);
  const [agora, setAgora] = useState(Date.now());
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  const carregar = useCallback(() => {
    api<ContaMesa[]>('/contas')
      .then(setContas)
      .catch((e) => mostrar(mensagemErro(e), 'erro'));
  }, [mostrar]);

  // Vários eventos seguidos (ex.: fechar uma conta com 5 pedidos) → um só pedido ao servidor
  const recarregarEmBreve = useCallback(() => {
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(carregar, 300);
  }, [carregar]);

  useEffect(() => {
    const socket = criarSocket(token);
    socket.on('connect', () => {
      setLigado(true);
      carregar();
    });
    socket.on('disconnect', () => setLigado(false));
    socket.on('novo_pedido', recarregarEmBreve);
    socket.on('estado_atualizado', recarregarEmBreve);
    socket.on('conta_fechada', recarregarEmBreve);
    socket.on('conta_pedida', (c: { mesa: { numero: number } }) => {
      mostrar(`🧾 A mesa ${c.mesa.numero} pediu a conta`, 'info', 6000);
      recarregarEmBreve();
    });
    return () => {
      socket.disconnect();
    };
  }, [token, carregar, recarregarEmBreve, mostrar]);

  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const pedidas = contas?.filter((c) => c.contaPedidaEm).length ?? 0;
  const totalAberto = contas?.reduce((s, c) => s + c.emFalta, 0) ?? 0;

  return (
    <div className="flex min-h-screen flex-col">
      {avisos}
      <header className="border-b border-stone-200/80 bg-white/90 backdrop-blur-md dark:border-stone-800 dark:bg-stone-900/90">
        <div className="fundo-marca h-1" aria-hidden />
        <div className="flex flex-wrap items-center gap-3 px-4 py-3">
          <Logo pequeno />
          <h1 className="font-display text-xl font-semibold tracking-tight text-stone-400">/ Contas</h1>
          <span
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
              ligado ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${ligado ? 'animate-pulse bg-emerald-500' : 'bg-red-500'}`} />
            {ligado ? 'Ao vivo' : 'Sem ligação'}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <Link to="/cozinha" className="botao-secundario py-1.5!">
              👨‍🍳 Cozinha
            </Link>
            {utilizador?.papel === 'admin' && (
              <Link to="/admin/pratos" className="botao-secundario py-1.5!">
                Admin
              </Link>
            )}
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

      <main className="animar-pagina mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <Resumo rotulo="Mesas com conta aberta" valor={String(contas?.length ?? '–')} />
          <Resumo rotulo="Pediram a conta" valor={String(pedidas)} destaque={pedidas > 0} />
          <Resumo rotulo="Por receber" valor={formatarPreco(totalAberto)} />
        </div>

        {contas === null && <p className="text-stone-500">A carregar…</p>}
        {contas?.length === 0 && (
          <div className="cartao py-16 text-center">
            <p className="text-5xl">🍽️</p>
            <p className="mt-3 font-semibold">Nenhuma conta aberta</p>
            <p className="text-sm text-stone-500">As mesas aparecem aqui assim que fizerem o primeiro pedido.</p>
          </div>
        )}

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {contas?.map((c) => (
            <li key={c.mesa.id}>
              <article
                className={`cartao flex h-full flex-col p-5 ${c.contaPedidaEm ? 'ring-2 ring-amber-400 dark:ring-amber-500' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-3xl font-semibold">Mesa {c.mesa.numero}</h2>
                    <p className="text-xs text-stone-500">
                      {c.pedidos.length} {c.pedidos.length === 1 ? 'pedido' : 'pedidos'}
                      {c.desde && ` · desde ${formatarHora(c.desde)} (${haQuantoTempo(c.desde, agora)})`}
                    </p>
                  </div>
                  {c.contaPedidaEm && (
                    <span className="animate-pulse rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900 dark:bg-amber-900/60 dark:text-amber-100">
                      🧾 Pediu a conta
                    </span>
                  )}
                </div>

                <dl className="mt-4 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-stone-500">Total</dt>
                    <dd className="tabular-nums">{formatarPreco(c.total)}</dd>
                  </div>
                  {c.pago > 0 && (
                    <div className="flex justify-between text-emerald-700 dark:text-emerald-300">
                      <dt>Pago no telemóvel</dt>
                      <dd className="tabular-nums">− {formatarPreco(c.pago)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-stone-200 pt-1.5 text-lg font-bold dark:border-stone-800">
                    <dt>Em falta</dt>
                    <dd className="tabular-nums">{formatarPreco(c.emFalta)}</dd>
                  </div>
                </dl>

                {c.porEntregar > 0 && (
                  <p className="mt-3 rounded-lg bg-terracota-50 px-3 py-2 text-xs font-medium text-terracota-900 dark:bg-terracota-950 dark:text-terracota-200">
                    👨‍🍳 {c.porEntregar} {c.porEntregar === 1 ? 'pedido ainda por entregar' : 'pedidos ainda por entregar'}
                  </p>
                )}

                <div className="flex-1" />
                <button onClick={() => setAFechar(c)} className="botao-primario mt-5 w-full py-3!">
                  Fechar conta
                </button>
              </article>
            </li>
          ))}
        </ul>
      </main>
      <Rodape />

      <Modal aberto={!!aFechar} aoFechar={() => setAFechar(null)} titulo={`Fechar conta · Mesa ${aFechar?.mesa.numero ?? ''}`}>
        {aFechar && (
          <FecharConta
            conta={aFechar}
            aoFechar={(total) => {
              mostrar(`✅ Conta da mesa ${aFechar.mesa.numero} fechada (${formatarPreco(total)})`, 'sucesso');
              setAFechar(null);
              carregar();
            }}
          />
        )}
      </Modal>
    </div>
  );
}

function Resumo({ rotulo, valor, destaque = false }: { rotulo: string; valor: string; destaque?: boolean }) {
  return (
    <div className={`cartao p-4 ${destaque ? 'ring-2 ring-amber-400 dark:ring-amber-500' : ''}`}>
      <p className="text-sm text-stone-500">{rotulo}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{valor}</p>
    </div>
  );
}

function FecharConta({ conta, aoFechar }: { conta: ContaMesa; aoFechar: (total: number) => void }) {
  const [metodo, setMetodo] = useState<MetodoPagamento>('dinheiro');
  const [pessoas, setPessoas] = useState(1);
  const [aEnviar, setAEnviar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const linhas = linhasDaConta(conta.pedidos);
  const partes = agruparPartes(dividirConta(conta.emFalta, pessoas));
  const bloqueado = conta.porEntregar > 0;

  async function fechar() {
    setErro(null);
    setAEnviar(true);
    try {
      const r = await api<{ total: number }>(`/contas/${conta.mesa.id}/fechar`, { method: 'POST', json: { metodo } });
      aoFechar(r.total);
    } catch (e) {
      setErro(mensagemErro(e));
      setAEnviar(false);
    }
  }

  return (
    <div>
      {/* Talão: pratos iguais juntos */}
      <ul className="divide-y divide-dashed divide-stone-200 text-sm dark:divide-stone-800">
        {linhas.map((l) => (
          <li key={`${l.nome}-${l.precoUnitario}`} className="flex justify-between gap-3 py-1.5">
            <span>
              {l.quantidade}× {l.nome}
            </span>
            <span className="tabular-nums text-stone-500">{formatarPreco(l.subtotal)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-3 space-y-1 border-t border-stone-200 pt-3 text-sm dark:border-stone-800">
        <div className="flex justify-between">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatarPreco(conta.total)}</dd>
        </div>
        {conta.pago > 0 && (
          <div className="flex justify-between text-emerald-700 dark:text-emerald-300">
            <dt>Já pago no telemóvel</dt>
            <dd className="tabular-nums">− {formatarPreco(conta.pago)}</dd>
          </div>
        )}
        <div className="flex justify-between text-xl font-bold">
          <dt>A receber</dt>
          <dd className="tabular-nums">{formatarPreco(conta.emFalta)}</dd>
        </div>
      </dl>

      {conta.emFalta > 0 && (
        <>
          <p className="mb-2 mt-5 text-sm font-semibold">Como pagam?</p>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Método de pagamento">
            {METODOS.map((m) => (
              <button
                key={m.valor}
                role="radio"
                aria-checked={metodo === m.valor}
                onClick={() => setMetodo(m.valor)}
                className={`rounded-xl border-2 px-2 py-3 text-sm font-semibold transition ${
                  metodo === m.valor
                    ? 'border-azulejo-600 bg-azulejo-50 text-azulejo-800 dark:bg-azulejo-900/40 dark:text-azulejo-100'
                    : 'border-stone-200 hover:border-azulejo-300 dark:border-stone-700'
                }`}
              >
                <span className="block text-xl">{m.emoji}</span>
                {m.rotulo}
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-stone-100 px-4 py-3 dark:bg-stone-800/60">
            <span className="text-sm">Dividir por</span>
            <div className="flex items-center gap-2">
              <button onClick={() => setPessoas((n) => Math.max(1, n - 1))} disabled={pessoas <= 1} className="h-8 w-8 rounded-full bg-white font-bold disabled:opacity-30 dark:bg-stone-900" aria-label="−1">
                −
              </button>
              <span className="w-6 text-center font-semibold tabular-nums">{pessoas}</span>
              <button onClick={() => setPessoas((n) => Math.min(20, n + 1))} disabled={pessoas >= 20} className="h-8 w-8 rounded-full bg-white font-bold disabled:opacity-30 dark:bg-stone-900" aria-label="+1">
                +
              </button>
            </div>
            <span className="text-right text-sm font-semibold tabular-nums">
              {partes.map((g) => `${pessoas > 1 ? `${g.vezes} × ` : ''}${formatarPreco(g.valor)}`).join(' + ')}
            </span>
          </div>
        </>
      )}

      {bloqueado && (
        <p className="mt-4 rounded-xl bg-terracota-50 p-3 text-sm text-terracota-900 dark:bg-terracota-950 dark:text-terracota-200">
          👨‍🍳 Ainda há {conta.porEntregar === 1 ? '1 pedido' : `${conta.porEntregar} pedidos`} por entregar. Entrega-os na cozinha antes de fechar a conta.
        </p>
      )}
      {erro && <p className="mt-3 text-sm text-red-600">{erro}</p>}

      <button onClick={fechar} disabled={aEnviar || bloqueado} className="botao-primario mt-5 w-full py-3.5! text-base">
        {aEnviar ? 'A fechar…' : conta.emFalta > 0 ? `Recebi ${formatarPreco(conta.emFalta)} · fechar conta` : 'Fechar conta'}
      </button>
      <p className="mt-2 text-center text-xs text-stone-500">A mesa fica livre para os próximos clientes.</p>
    </div>
  );
}
