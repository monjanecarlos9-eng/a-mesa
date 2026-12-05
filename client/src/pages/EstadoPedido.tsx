import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import { api, mensagemErro } from '../lib/api';
import { criarSocket } from '../lib/socket';
import { formatarHora, formatarPreco } from '../lib/formatar';
import { pedidosLocais } from '../lib/mesaLocal';
import { BotaoIdioma, useIdioma, type ChaveTexto } from '../lib/idioma';
import { ESTADOS, indiceEstado, type ContaMesa, type MetodoPagamento, type Pedido } from '../tipos';
import { agruparPartes, dividirConta } from '../lib/conta';
import { PAGAMENTO_ONLINE } from '../lib/config';
import { Logo } from '../components/Logo';
import { BotaoTema } from '../components/BotaoTema';
import { Modal } from '../components/Modal';
import { Rodape } from '../components/Rodape';
import { cvvValido, luhnValido, telemovelValido, validadeValida } from '../lib/pagamento';

const EMOJIS: Record<Pedido['estado'], string> = { pendente: '📨', em_preparacao: '👨‍🍳', pronto: '🛎️', entregue: '😋' };

export default function EstadoPedido() {
  const { token = '' } = useParams();
  const { t, traduzir } = useIdioma();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [aCarregar, setACarregar] = useState(true);
  const [ligado, setLigado] = useState(true);
  const [aPagar, setAPagar] = useState<Pedido | null>(null);
  const [conta, setConta] = useState<ContaMesa | null>(null);

  const carregarConta = useCallback(() => {
    api<ContaMesa>(`/mesas/${encodeURIComponent(token)}/conta`)
      .then(setConta)
      .catch(() => {});
  }, [token]);

  useEffect(() => {
    const ids = pedidosLocais.ler(token);

    const carregar = () =>
      Promise.all(ids.map((id) => api<Pedido>(`/pedidos/${id}?token=${encodeURIComponent(token)}`).catch(() => null)))
        .then((r) => setPedidos(r.filter((p): p is Pedido => !!p).sort((a, b) => b.id - a.id)))
        .catch((e) => setErro(mensagemErro(e)))
        .finally(() => setACarregar(false));

    const socket = criarSocket();
    socket.on('connect', () => {
      setLigado(true);
      ids.forEach((pedidoId) => socket.emit('seguir_pedido', { pedidoId, token }));
      carregar(); // ao (re)ligar, sincroniza o que possa ter mudado entretanto
      carregarConta();
    });
    socket.on('disconnect', () => setLigado(false));
    socket.on('estado_atualizado', (p: Pedido) => {
      setPedidos((lista) => lista.map((x) => (x.id === p.id ? p : x)));
      if (p.estado === 'pronto' && 'vibrate' in navigator) navigator.vibrate?.([200, 100, 200]);
      carregarConta();
    });
    // Os pedidos feitos noutros telemóveis da mesma mesa também entram na conta
    const intervalo = setInterval(carregarConta, 30_000);
    return () => {
      socket.disconnect();
      clearInterval(intervalo);
    };
  }, [token, carregarConta]);

  const nomeMetodo = (m: MetodoPagamento | null) => (m === 'mbway' ? 'MB WAY' : m === 'dinheiro' ? t('dinheiro') : t('cartao'));
  const contaFoiFechada = (!conta || conta.pedidos.length === 0) && pedidos.some((p) => p.fechadoEm);

  return (
    <div className="min-h-screen pb-10">
      <header className="border-b border-stone-200 dark:border-stone-800">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <Logo pequeno />
          <div className="flex items-center gap-1">
            <BotaoIdioma />
            <BotaoTema />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4">
        <div className="my-5 flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-bold">{t('osSeusPedidos')}</h1>
          <span className={`flex items-center gap-1.5 text-xs ${ligado ? 'text-emerald-600' : 'text-amber-600'}`}>
            <span className={`h-2 w-2 rounded-full ${ligado ? 'animate-pulse bg-emerald-500' : 'bg-amber-500'}`} />
            {ligado ? t('aoVivo') : t('aReligar')}
          </span>
        </div>

        {aCarregar && <p className="text-stone-500">{t('aCarregar')}</p>}
        {erro && <p className="text-red-600">{erro}</p>}
        {!aCarregar && pedidos.length === 0 && <p className="py-10 text-center text-stone-500">{t('semPedidos')}</p>}

        <div className="space-y-4">
          {pedidos.map((p) => {
            const atual = indiceEstado(p.estado);
            return (
              <article key={p.id} className="cartao p-5">
                <p className="text-sm text-stone-500">
                  {t('pedido')} #{p.id} · {t('mesa')} {p.mesa.numero} · {formatarHora(p.criadoEm)}
                </p>
                <p className="mt-1 text-lg font-semibold">
                  {EMOJIS[p.estado]} {t(`msg_${p.estado}` as ChaveTexto)}
                </p>

                <ol className="mt-5 grid grid-cols-4 gap-1.5" aria-label="Progresso">
                  {ESTADOS.map((e, i) => (
                    <li key={e.valor} className="text-center">
                      <div className={`h-2 rounded-full transition-colors duration-500 ${i <= atual ? e.cor : 'bg-stone-200 dark:bg-stone-800'} ${i === atual && p.estado !== 'entregue' ? 'animate-pulse' : ''}`} />
                      <span className={`mt-1.5 block text-[11px] sm:text-xs ${i === atual ? 'font-bold' : 'text-stone-500'}`}>{t(`estado_${e.valor}` as ChaveTexto)}</span>
                    </li>
                  ))}
                </ol>

                <ul className="mt-5 space-y-1 border-t border-stone-200 pt-4 text-sm dark:border-stone-800">
                  {p.itens.map((i) => (
                    <li key={i.id} className="flex justify-between gap-3">
                      <span>
                        {i.quantidade}× {traduzir(i.nome, i.nomeEn)}
                        {i.observacoes && <span className="italic text-stone-500"> — “{i.observacoes}”</span>}
                      </span>
                      <span className="tabular-nums text-stone-500">{formatarPreco(i.precoUnitario * i.quantidade)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="font-bold">
                    {t('total')}: {formatarPreco(p.total)}
                  </span>
                  {p.pagoEm ? (
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200">
                      {t('pago')} · {nomeMetodo(p.metodoPagamento)}
                    </span>
                  ) : (
                    PAGAMENTO_ONLINE &&
                    !p.fechadoEm && (
                      <button className="botao-primario py-2!" onClick={() => setAPagar(p)}>
                        {t('pagar')}
                      </button>
                    )
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {conta && conta.pedidos.length > 0 && <ContaDaMesa conta={conta} token={token} aoMudar={carregarConta} />}
        {contaFoiFechada && (
          <p className="cartao mt-6 p-5 text-center font-semibold text-emerald-700 dark:text-emerald-300">{t('contaFechada')}</p>
        )}

        <Link to={`/mesa/${token}`} className="botao-secundario mt-6 w-full py-3.5! text-base">
          {t('voltarMenu')}
        </Link>
        <Rodape />
      </main>

      <Modal aberto={PAGAMENTO_ONLINE && !!aPagar} aoFechar={() => setAPagar(null)} titulo={`${t('pagarPedido')} #${aPagar?.id ?? ''}`}>
        {aPagar && (
          <Pagamento
            pedido={aPagar}
            token={token}
            aoPagar={(p) => {
              setPedidos((l) => l.map((x) => (x.id === p.id ? p : x)));
              setAPagar(null);
              carregarConta();
            }}
          />
        )}
      </Modal>
    </div>
  );
}

// ---------- Conta da mesa ----------

/** Total da mesa (todos os telemóveis), "Pedir a conta" e dividir a conta entre várias pessoas. */
function ContaDaMesa({ conta, token, aoMudar }: { conta: ContaMesa; token: string; aoMudar: () => void }) {
  const { t } = useIdioma();
  const [pessoas, setPessoas] = useState(2);
  const [aPedir, setAPedir] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const aDividir = conta.emFalta > 0 ? conta.emFalta : conta.total;
  const partes = agruparPartes(dividirConta(aDividir, pessoas));

  async function pedirConta() {
    setErro(null);
    setAPedir(true);
    try {
      await api(`/mesas/${encodeURIComponent(token)}/pedir-conta`, { method: 'POST' });
      aoMudar();
    } catch (e) {
      setErro(mensagemErro(e));
    } finally {
      setAPedir(false);
    }
  }

  return (
    <section className="cartao mt-6 overflow-hidden" aria-labelledby="titulo-conta">
      <div className="fundo-marca relative px-5 py-4 text-white">
        <div className="padrao-azulejo absolute inset-0" aria-hidden />
        <div className="relative flex items-end justify-between gap-3">
          <div>
            <h2 id="titulo-conta" className="font-display text-xl font-semibold">
              🧾 {t('contaDaMesa')} · {t('mesa')} {conta.mesa.numero}
            </h2>
            <p className="text-xs text-azulejo-100">{t('contaDaMesaAjuda')}</p>
          </div>
        </div>
      </div>

      <div className="p-5">
        <dl className="space-y-1.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-stone-500">{t('total')}</dt>
            <dd className="tabular-nums">{formatarPreco(conta.total)}</dd>
          </div>
          {conta.pago > 0 && (
            <div className="flex justify-between text-emerald-700 dark:text-emerald-300">
              <dt>{t('jaPago')}</dt>
              <dd className="tabular-nums">− {formatarPreco(conta.pago)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-stone-200 pt-2 text-lg font-bold dark:border-stone-800">
            <dt>{t('emFalta')}</dt>
            <dd className="tabular-nums">{formatarPreco(conta.emFalta)}</dd>
          </div>
        </dl>

        {conta.emFalta === 0 ? (
          <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-center text-sm font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">{t('contaPaga')}</p>
        ) : (
          <>
            <div className="mt-5 rounded-2xl bg-stone-100 p-4 dark:bg-stone-800/60">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold">{t('dividirConta')}</span>
                <div className="flex items-center gap-1 rounded-full bg-white ring-1 ring-stone-200 dark:bg-stone-900 dark:ring-stone-700">
                  <button onClick={() => setPessoas((n) => Math.max(1, n - 1))} disabled={pessoas <= 1} className="h-9 w-9 rounded-full text-lg font-bold disabled:opacity-30" aria-label="−1">
                    −
                  </button>
                  <span className="min-w-20 text-center text-sm font-semibold tabular-nums" aria-live="polite">
                    {pessoas} {pessoas === 1 ? t('pessoa') : t('pessoas')}
                  </span>
                  <button onClick={() => setPessoas((n) => Math.min(20, n + 1))} disabled={pessoas >= 20} className="h-9 w-9 rounded-full text-lg font-bold disabled:opacity-30" aria-label="+1">
                    +
                  </button>
                </div>
              </div>
              <p className="mt-3 text-center text-2xl font-bold tabular-nums text-azulejo-700 dark:text-azulejo-300">
                {partes.map((g) => (
                  <span key={g.valor} className="block">
                    {partes.length > 1 && <span className="text-sm font-semibold text-stone-500">{g.vezes} × </span>}
                    {formatarPreco(g.valor)}
                    {partes.length === 1 && pessoas > 1 && <span className="text-sm font-semibold text-stone-500"> {t('cadaPessoa')}</span>}
                  </span>
                ))}
              </p>
            </div>

            {conta.contaPedidaEm ? (
              <p className="mt-4 rounded-xl bg-amber-50 p-3 text-center text-sm font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">{t('contaPedida')}</p>
            ) : (
              <button onClick={pedirConta} disabled={aPedir} className="botao-primario mt-4 w-full py-3.5! text-base">
                {t('pedirConta')}
              </button>
            )}
            {erro && <p className="mt-2 text-center text-sm text-red-600">{erro}</p>}
          </>
        )}
      </div>
    </section>
  );
}

// ---------- Pagamento simulado ----------

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * O pagamento é SIMULADO: os dados do cartão / telemóvel só são validados aqui no browser
 * e nunca são enviados para o servidor — só vai o método escolhido.
 */
function Pagamento({ pedido, token, aoPagar }: { pedido: Pedido; token: string; aoPagar: (p: Pedido) => void }) {
  const { t } = useIdioma();
  const [metodo, setMetodo] = useState<'mbway' | 'cartao'>('mbway');
  const [telefone, setTelefone] = useState('');
  const [cartao, setCartao] = useState('');
  const [validade, setValidade] = useState('');
  const [cvv, setCvv] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [fase, setFase] = useState<'form' | 'aguardar' | 'feito'>('form');

  async function submeter(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    if (metodo === 'mbway' && !telemovelValido(telefone)) return setErro(t('telemovelInvalido'));
    if (metodo === 'cartao') {
      if (!luhnValido(cartao)) return setErro(t('cartaoInvalido'));
      if (!validadeValida(validade)) return setErro(t('validadeInvalida'));
      if (!cvvValido(cvv)) return setErro(t('cvvInvalido'));
    }
    setFase('aguardar');
    try {
      await esperar(metodo === 'mbway' ? 2500 : 1500); // simula a confirmação na app / no banco
      const p = await api<Pedido>(`/pedidos/${pedido.id}/pagar`, { method: 'POST', json: { token, metodo } });
      setFase('feito');
      await esperar(1200);
      aoPagar(p);
    } catch (err) {
      setErro(mensagemErro(err));
      setFase('form');
    }
  }

  if (fase === 'feito') {
    return (
      <div className="py-6 text-center">
        <p className="text-5xl">✅</p>
        <p className="mt-3 font-semibold">{t('pagamentoConcluido')}</p>
      </div>
    );
  }

  const separador = (ativo: boolean) =>
    `flex-1 rounded-xl border-2 px-3 py-3 text-sm font-bold transition ${ativo ? 'border-azulejo-600 bg-azulejo-50 dark:bg-azulejo-900/30' : 'border-stone-200 dark:border-stone-700'}`;

  return (
    <form onSubmit={submeter}>
      <p className="mb-4 text-center text-3xl font-black tabular-nums">{formatarPreco(pedido.total)}</p>

      <div className="mb-4 flex gap-2" role="tablist">
        <button type="button" role="tab" aria-selected={metodo === 'mbway'} className={separador(metodo === 'mbway')} onClick={() => setMetodo('mbway')}>
          <span className="text-red-600">MB</span> WAY
        </button>
        <button type="button" role="tab" aria-selected={metodo === 'cartao'} className={separador(metodo === 'cartao')} onClick={() => setMetodo('cartao')}>
          💳 {t('cartao')}
        </button>
      </div>

      {fase === 'aguardar' ? (
        <div className="py-6 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-stone-200 border-t-azulejo-600" />
          <p className="mt-3 text-sm text-stone-600 dark:text-stone-300">{metodo === 'mbway' ? t('aguardarMbway') : t('aProcessar')}</p>
        </div>
      ) : (
        <>
          {metodo === 'mbway' ? (
            <div>
              <label htmlFor="tel" className="text-sm font-medium">
                {t('telemovel')}
              </label>
              <div className="mt-1 flex">
                <span className="flex items-center rounded-l-xl border border-r-0 border-stone-300 bg-stone-100 px-3 text-sm dark:border-stone-700 dark:bg-stone-800">+351</span>
                <input id="tel" inputMode="numeric" autoComplete="off" maxLength={11} placeholder="912 345 678" className="campo rounded-l-none!" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label htmlFor="cc" className="text-sm font-medium">
                  {t('numeroCartao')}
                </label>
                <input
                  id="cc"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={23}
                  placeholder="4242 4242 4242 4242"
                  className="campo mt-1 font-mono"
                  value={cartao}
                  onChange={(e) =>
                    setCartao(
                      e.target.value
                        .replace(/\D/g, '')
                        .slice(0, 19)
                        .replace(/(\d{4})(?=\d)/g, '$1 '),
                    )
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="val" className="text-sm font-medium">
                    {t('validade')}
                  </label>
                  <input
                    id="val"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={5}
                    placeholder="12/29"
                    className="campo mt-1 font-mono"
                    value={validade}
                    onChange={(e) => {
                      const d = e.target.value.replace(/\D/g, '').slice(0, 4);
                      setValidade(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="cvv" className="text-sm font-medium">
                    CVV
                  </label>
                  <input id="cvv" inputMode="numeric" autoComplete="off" maxLength={4} placeholder="123" className="campo mt-1 font-mono" value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))} />
                </div>
              </div>
            </div>
          )}

          {erro && (
            <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">
              {erro}
            </p>
          )}
          <button type="submit" className="botao-primario mt-5 w-full py-3.5! text-base">
            {t('pagarValor')} {formatarPreco(pedido.total)}
          </button>
        </>
      )}
      <p className="mt-3 rounded-lg bg-amber-50 p-2 text-center text-xs text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">🧪 {t('simulado')}</p>
    </form>
  );
}
