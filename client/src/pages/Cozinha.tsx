import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api, mensagemErro } from '../lib/api';
import { useAuth } from '../lib/auth';
import { criarSocket } from '../lib/socket';
import { formatarHora, formatarPreco, haQuantoTempo } from '../lib/formatar';
import { ativarSom, tocarAviso } from '../lib/som';
import { ESTADOS, indiceEstado, type Estado, type Pedido } from '../tipos';
import { Logo } from '../components/Logo';
import { BotaoTema } from '../components/BotaoTema';
import { useAvisos } from '../components/Aviso';
import { Modal } from '../components/Modal';
import { MudarSenha } from './AdminEquipa';
import { useEcraInteiro, useEcraSempreLigado, usePreferencia } from '../lib/ecraCozinha';

const MAX_ENTREGUES = 12;

/** Cor de cada estado: o fundo da coluna, a barra do cartão e o botão que leva a esse estado. */
const ESTILO: Record<Estado, { emoji: string; coluna: string; contador: string; barra: string; botao: string }> = {
  pendente: {
    emoji: '📨',
    coluna: 'bg-amber-50/70 ring-amber-200/70 dark:bg-amber-950/20 dark:ring-amber-900/40',
    contador: 'bg-amber-500 text-white',
    barra: 'bg-amber-400',
    botao: 'from-amber-500 to-amber-600',
  },
  em_preparacao: {
    emoji: '👨‍🍳',
    coluna: 'bg-terracota-50/70 ring-terracota-200/70 dark:bg-terracota-950/20 dark:ring-terracota-900/40',
    contador: 'bg-terracota-500 text-white',
    barra: 'bg-terracota-500',
    botao: 'from-terracota-500 to-terracota-600',
  },
  pronto: {
    emoji: '🛎️',
    coluna: 'bg-emerald-50/70 ring-emerald-200/70 dark:bg-emerald-950/20 dark:ring-emerald-900/40',
    contador: 'bg-emerald-600 text-white',
    barra: 'bg-emerald-500',
    botao: 'from-emerald-500 to-emerald-600',
  },
  entregue: {
    emoji: '✅',
    coluna: 'bg-stone-100/80 ring-stone-200 dark:bg-stone-900/50 dark:ring-stone-800',
    contador: 'bg-stone-500 text-white',
    barra: 'bg-stone-300 dark:bg-stone-600',
    botao: 'from-azulejo-600 to-azulejo-700',
  },
};

interface Chamada {
  mesa: { id: number; numero: number };
  em: string;
}

export default function Cozinha() {
  const { token, utilizador, sair } = useAuth();
  const navegar = useNavigate();
  const { mostrar, elemento: avisos } = useAvisos();

  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [ligado, setLigado] = useState(false);
  const [somAtivo, setSomAtivo] = useState(false);
  const [novos, setNovos] = useState<Set<number>>(new Set());
  const [chamadas, setChamadas] = useState<Chamada[]>([]);
  const [agora, setAgora] = useState(Date.now());
  const [contaAberta, setContaAberta] = useState(false);
  const [jaLigou, setJaLigou] = useState(false);
  const somRef = useRef(false);
  somRef.current = somAtivo;

  // Ecrã da cozinha: fica ligado, lembra-se do som e do tamanho da letra
  const ecraSempreLigado = useEcraSempreLigado();
  const [ecraInteiro, alternarEcraInteiro] = useEcraInteiro();
  const [letraGrande, setLetraGrande] = usePreferencia('cozinha:letra-grande');
  const [querSom, setQuerSom] = usePreferencia('cozinha:som');

  // O browser só deixa tocar som depois de um toque no ecrã: se o som estava ligado ontem,
  // liga-o sozinho ao primeiro toque, sem ser preciso procurar o botão.
  useEffect(() => {
    if (!querSom || somAtivo) return;
    const aoTocar = () => {
      ativarSom().then((ok) => setSomAtivo(ok));
    };
    window.addEventListener('pointerdown', aoTocar, { once: true });
    return () => window.removeEventListener('pointerdown', aoTocar);
  }, [querSom, somAtivo]);

  const carregar = useCallback(() => {
    api<Pedido[]>('/pedidos')
      .then(setPedidos)
      .catch((e) => mostrar(mensagemErro(e), 'erro'));
  }, [mostrar]);

  useEffect(() => {
    const socket = criarSocket(token);
    socket.on('connect', () => {
      setLigado(true);
      setJaLigou(true);
      carregar(); // ressincroniza depois de uma quebra de ligação
    });
    // Quando a internet volta, tenta religar logo (sem esperar pela próxima tentativa automática)
    const aoVoltarInternet = () => {
      if (!socket.connected) socket.connect();
    };
    window.addEventListener('online', aoVoltarInternet);
    socket.on('disconnect', (motivo) => {
      setLigado(false);
      // O servidor cortou a ligação de propósito (conta suspensa, papel ou senha alterados).
      // Confirma a sessão: se já não for válida, a api() termina a sessão e volta ao login.
      if (motivo === 'io server disconnect') {
        api('/auth/eu')
          .then(() => socket.connect())
          .catch(() => {});
      }
    });
    socket.on('novo_pedido', (p: Pedido) => {
      setPedidos((lista) => (lista.some((x) => x.id === p.id) ? lista : [...lista, p]));
      setNovos((s) => new Set(s).add(p.id));
      setTimeout(() => setNovos((s) => {
        const n = new Set(s);
        n.delete(p.id);
        return n;
      }), 8000);
      if (somRef.current) tocarAviso();
    });
    socket.on('estado_atualizado', (p: Pedido) => setPedidos((lista) => lista.map((x) => (x.id === p.id ? p : x))));
    socket.on('conta_pedida', (c: Chamada) => {
      mostrar(`🧾 A mesa ${c.mesa.numero} pediu a conta`, 'info', 8000);
      if (somRef.current) tocarAviso([523, 659, 784]);
    });
    socket.on('chamar_empregado', (c: Chamada) => {
      setChamadas((lista) => [...lista.filter((x) => x.mesa.id !== c.mesa.id), c]);
      if (somRef.current) tocarAviso([660, 660, 660]);
    });
    return () => {
      window.removeEventListener('online', aoVoltarInternet);
      socket.disconnect();
    };
  }, [token, carregar, mostrar]);

  // Atualiza o "há X min" a cada 30 s
  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  async function mudarEstado(p: Pedido, estado: Estado) {
    const anterior = p.estado;
    setPedidos((l) => l.map((x) => (x.id === p.id ? { ...x, estado } : x))); // otimista
    try {
      await api(`/pedidos/${p.id}/estado`, { method: 'PATCH', json: { estado } });
    } catch (e) {
      setPedidos((l) => l.map((x) => (x.id === p.id ? { ...x, estado: anterior } : x)));
      mostrar(mensagemErro(e), 'erro');
    }
  }

  async function alternarSom() {
    if (somAtivo) {
      setSomAtivo(false);
      setQuerSom(false);
      return;
    }
    const ok = await ativarSom();
    setSomAtivo(ok);
    setQuerSom(ok);
    if (ok) tocarAviso();
  }

  const botaoFerramenta = (ativo: boolean) =>
    `botao py-1.5! ring-1 ${
      ativo
        ? 'bg-azulejo-50 text-azulejo-800 ring-azulejo-200 dark:bg-azulejo-900/50 dark:text-azulejo-100 dark:ring-azulejo-800'
        : 'bg-white text-stone-700 ring-stone-300 hover:bg-stone-100 dark:bg-stone-900 dark:text-stone-200 dark:ring-stone-700 dark:hover:bg-stone-800'
    }`;

  return (
    <div className="flex min-h-screen flex-col">
      {avisos}
      <header className="border-b border-stone-200/80 bg-white/90 backdrop-blur-md dark:border-stone-800 dark:bg-stone-900/90">
        <div className="fundo-marca h-1" aria-hidden />
        <div className="flex flex-wrap items-center gap-3 px-4 py-3">
          <Logo pequeno />
          <h1 className="font-display text-xl font-semibold tracking-tight text-stone-400">/ Cozinha</h1>
          <span
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
              ligado ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${ligado ? 'animate-pulse bg-emerald-500' : 'bg-red-500'}`} />
            {ligado ? 'Ao vivo' : 'Sem ligação'}
          </span>
          {ecraSempreLigado && (
            <span className="hidden rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 lg:inline dark:bg-amber-950 dark:text-amber-200" title="Este ecrã não se apaga sozinho enquanto a cozinha estiver aberta">
              ☀️ Ecrã sempre ligado
            </span>
          )}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <button
              onClick={alternarSom}
              className={somAtivo ? botaoFerramenta(true) : 'botao-primario animate-pulse py-1.5!'}
              title={somAtivo ? 'Desligar o som dos avisos' : 'Ligar o som dos avisos (pedidos novos, chamadas, contas)'}
            >
              {somAtivo ? '🔔 Som ligado' : '🔕 Ativar som'}
            </button>
            <button onClick={() => setLetraGrande(!letraGrande)} className={botaoFerramenta(letraGrande)} aria-pressed={letraGrande} title="Letra maior, para ler o ecrã à distância">
              <span className="font-display text-base leading-none">A</span>
              <span className="font-display text-lg leading-none">A</span> Letra grande
            </button>
            <button onClick={alternarEcraInteiro} className={botaoFerramenta(ecraInteiro)} aria-pressed={ecraInteiro} title="Esconder a barra do browser">
              {ecraInteiro ? '🗗 Sair do ecrã inteiro' : '⛶ Ecrã inteiro'}
            </button>
            <Link to="/contas" className="botao-secundario py-1.5!">
              🧾 Contas
            </Link>
            {utilizador?.papel === 'admin' && (
              <Link to="/admin/pratos" className="botao-secundario py-1.5!">
                Admin
              </Link>
            )}
            <button className="botao-secundario py-1.5!" onClick={() => setContaAberta(true)} title="Mudar a palavra-passe">
              👤 {utilizador?.nome}
            </button>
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

        {jaLigou && !ligado && (
          <div className="flex items-center justify-center gap-3 bg-red-600 px-4 py-3 text-center font-semibold text-white" role="alert">
            <span className="h-3 w-3 animate-ping rounded-full bg-white" aria-hidden />
            ⚠️ Sem ligação ao servidor: os pedidos novos podem não aparecer. A tentar religar…
          </div>
        )}
        {querSom && !somAtivo && (
          <div className="bg-azulejo-700 px-4 py-2 text-center text-sm font-semibold text-white">
            🔔 Toque em qualquer sítio do ecrã para ligar o som dos avisos
          </div>
        )}
        {chamadas.length > 0 && (
          <div className="flex flex-wrap gap-2 bg-amber-100 px-4 py-2 dark:bg-amber-950">
            {chamadas.map((c) => (
              <button
                key={c.mesa.id}
                onClick={() => setChamadas((l) => l.filter((x) => x.mesa.id !== c.mesa.id))}
                className="animar-entrada flex items-center gap-2 rounded-full bg-amber-500 px-3 py-1 text-sm font-bold text-white hover:bg-amber-600"
                title="Clicar quando a mesa for atendida"
              >
                🙋 Mesa {c.mesa.numero} chamou às {formatarHora(c.em)} <span aria-hidden>✓</span>
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="grid flex-1 gap-3 overflow-x-auto p-3 md:grid-cols-2 xl:grid-cols-4" style={{ zoom: letraGrande ? 1.25 : undefined }}>
        {ESTADOS.map((coluna) => {
          let lista = pedidos.filter((p) => p.estado === coluna.valor);
          if (coluna.valor === 'entregue') lista = lista.slice(-MAX_ENTREGUES).reverse();
          return (
            <section key={coluna.valor} className={`flex min-h-48 flex-col rounded-3xl ring-1 ${ESTILO[coluna.valor].coluna}`}>
              <h2 className="flex items-center justify-between px-4 pb-2 pt-3.5 font-semibold">
                <span className="flex items-center gap-2">
                  <span aria-hidden>{ESTILO[coluna.valor].emoji}</span>
                  {coluna.rotulo}
                </span>
                <span className={`min-w-7 rounded-full px-2 py-0.5 text-center text-sm font-bold tabular-nums shadow-sm ${ESTILO[coluna.valor].contador}`}>{lista.length}</span>
              </h2>
              <div className="flex flex-1 flex-col gap-2.5 px-2.5 pb-2.5">
                {lista.map((p) => (
                  <CartaoPedido key={p.id} pedido={p} novo={novos.has(p.id)} agora={agora} aoMudar={mudarEstado} />
                ))}
                {lista.length === 0 && (
                  <p className="my-2 rounded-2xl border-2 border-dashed border-stone-200 py-8 text-center text-sm text-stone-400 dark:border-stone-800">Nada por aqui</p>
                )}
              </div>
            </section>
          );
        })}
      </main>

      <Modal aberto={contaAberta} aoFechar={() => setContaAberta(false)} titulo="A minha conta">
        <MudarSenha
          aoErro={(m) => mostrar(m, 'erro')}
          aoSucesso={() => {
            setContaAberta(false);
            mostrar('Palavra-passe alterada. As outras sessões foram terminadas.', 'sucesso', 5000);
          }}
        />
      </Modal>
    </div>
  );
}

function CartaoPedido({ pedido: p, novo, agora, aoMudar }: { pedido: Pedido; novo: boolean; agora: number; aoMudar: (p: Pedido, e: Estado) => void }) {
  const i = indiceEstado(p.estado);
  const seguinte = ESTADOS[i + 1];
  const anterior = ESTADOS[i - 1];
  const minutos = (agora - new Date(p.criadoEm).getTime()) / 60000;
  const aCorrer = p.estado !== 'entregue' && p.estado !== 'pronto';
  const atrasado = aCorrer && minutos > 20;
  const demorado = aCorrer && minutos > 10;
  const tempo = atrasado
    ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
    : demorado
      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200'
      : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300';

  return (
    <article
      className={`cartao relative overflow-hidden p-3.5 pl-5 transition ${novo ? 'animar-entrada ring-4 ring-amber-400' : ''} ${atrasado ? 'ring-2 ring-red-400 dark:ring-red-700' : ''} ${
        p.estado === 'entregue' ? 'opacity-60' : ''
      }`}
    >
      <span className={`absolute inset-y-0 left-0 w-1.5 ${atrasado ? 'bg-red-500' : ESTILO[p.estado].barra}`} aria-hidden />
      <div className="flex items-start justify-between gap-2">
        <span className="font-display text-2xl font-semibold tracking-tight">Mesa {p.mesa.numero}</span>
        <span className="mt-1 text-xs tabular-nums text-stone-400">#{p.id}</span>
      </div>
      <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
        <span className={`rounded-full px-2 py-0.5 font-semibold tabular-nums ${tempo}`}>
          {atrasado && '⏰ '}
          {formatarHora(p.criadoEm)} · {haQuantoTempo(p.criadoEm, agora)}
        </span>
        {novo && <span className="rounded-full bg-amber-400 px-2 py-0.5 font-bold text-amber-950">NOVO</span>}
        {p.pagoEm && <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">PAGO</span>}
      </p>

      <ul className="my-2.5 space-y-1">
        {p.itens.map((item) => (
          <li key={item.id} className="leading-snug">
            <span className="font-bold tabular-nums">{item.quantidade}×</span> {item.nome}
            {item.observacoes && (
              <span className="mt-0.5 block rounded bg-amber-100 px-1.5 py-0.5 text-sm font-semibold text-amber-900 dark:bg-amber-900/50 dark:text-amber-100">
                ⚠ {item.observacoes}
              </span>
            )}
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-2">
        {anterior && (
          <button onClick={() => aoMudar(p, anterior.valor)} className="botao-secundario px-3!" title={`Voltar a "${anterior.rotulo}"`} aria-label={`Voltar a ${anterior.rotulo}`}>
            ←
          </button>
        )}
        {seguinte ? (
          <button
            onClick={() => aoMudar(p, seguinte.valor)}
            className={`botao flex-1 bg-linear-to-b text-white shadow-sm ring-1 ring-inset ring-white/15 hover:brightness-110 active:scale-[0.98] ${ESTILO[seguinte.valor].botao}`}
          >
            {seguinte.acao} →
          </button>
        ) : (
          <span className="flex-1 text-right text-sm text-stone-500">{formatarPreco(p.total)}</span>
        )}
      </div>
    </article>
  );
}
