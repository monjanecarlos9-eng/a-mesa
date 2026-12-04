// Conta da mesa: ver a conta, pedir a conta, dividir pagamentos e fechar a conta.
import { API_DEV, cliente, esperar, esperarQue, io, ok, terminar } from './util.mjs';

const api = cliente(API_DEV);
const login = async (email, password) => (await api('/auth/login', { method: 'POST', body: { email, password } })).d?.token;
const A = await login('admin@tascadoze.pt', 'admin123');
const C = await login('cozinha@tascadoze.pt', 'cozinha123');

// Uma mesa só para estes testes
const mesa = (await api('/mesas', { method: 'POST', token: A, body: { numero: 50 } })).d;
const T = mesa.qrToken;
const pratos = (await api('/menu')).d.flatMap((c) => c.pratos).filter((p) => p.disponivel);
const [p1, p2] = pratos;
const cent = (v) => Math.round(v * 100);

let conta = (await api(`/mesas/${T}/conta`)).d;
ok(conta.pedidos.length === 0 && conta.total === 0, 'mesa nova: conta vazia');
ok((await api(`/mesas/${T}/pedir-conta`, { method: 'POST' })).s === 409, 'não se pede a conta sem pedidos');
ok((await api('/mesas/nao-existe/conta')).s === 404, 'conta de um QR inválido → 404');

// Dois telemóveis da mesma mesa fazem pedidos
const pedidoA = (await api('/pedidos', { method: 'POST', body: { token: T, itens: [{ pratoId: p1.id, quantidade: 2 }, { pratoId: p2.id, quantidade: 1 }] } })).d;
const pedidoB = (await api('/pedidos', { method: 'POST', body: { token: T, itens: [{ pratoId: p1.id, quantidade: 1 }] } })).d;
const totalEsperado = (cent(pedidoA.total) + cent(pedidoB.total)) / 100;

conta = (await api(`/mesas/${T}/conta`)).d;
ok(conta.pedidos.length === 2 && conta.total === totalEsperado, 'a conta junta os pedidos de todos os telemóveis da mesa');
ok(conta.emFalta === totalEsperado && conta.porEntregar === 2, 'em falta = total; 2 pedidos por entregar');

// Um paga já no telemóvel
await api(`/pedidos/${pedidoB.id}/pagar`, { method: 'POST', body: { token: T, metodo: 'mbway' } });
conta = (await api(`/mesas/${T}/conta`)).d;
ok(conta.pago === pedidoB.total && conta.emFalta === pedidoA.total, 'o que já foi pago no telemóvel sai do valor em falta');

// Pedir a conta avisa a equipa
const cozinha = io(API_DEV, { auth: { token: C } });
await esperar(cozinha, 'connect');
const aviso = esperar(cozinha, 'conta_pedida');
let r = await api(`/mesas/${T}/pedir-conta`, { method: 'POST' });
ok(r.s === 200 && r.d.contaPedidaEm, 'pedir a conta');
ok((await aviso).mesa.numero === 50, 'a equipa recebe o aviso "pediu a conta" em tempo real');
ok((await api(`/mesas/${T}/pedir-conta`, { method: 'POST' })).d.repetido === true, 'pedir outra vez não repete o aviso');

// Página "Contas" da equipa
ok((await api('/contas')).s === 401, 'sem login não se veem as contas');
let contas = (await api('/contas', { token: C })).d;
const daMesa = contas.find((c) => c.mesa.id === mesa.id);
ok(contas[0].mesa.id === mesa.id && daMesa.contaPedidaEm && daMesa.emFalta === pedidoA.total, 'a cozinha vê a conta, com as mesas que pediram a conta primeiro');

// Fechar
ok((await api(`/contas/${mesa.id}/fechar`, { method: 'POST', token: C, body: { metodo: 'dinheiro' } })).s === 409, 'não se fecha a conta com pedidos por entregar');
ok((await api(`/contas/${mesa.id}/fechar`, { method: 'POST', token: C, body: { metodo: 'cheque' } })).s === 400, 'método de pagamento inválido → 400');
ok(
  (await api(`/contas/${mesa.id}/fechar`, { method: 'POST', token: C, body: { metodo: 'cartao', numero: '4242424242424242' } })).s === 400,
  'fechar a conta não aceita dados de cartão',
);
for (const p of [pedidoA, pedidoB]) await api(`/pedidos/${p.id}/estado`, { method: 'PATCH', token: C, body: { estado: 'entregue' } });

const antes = (await api('/estatisticas', { token: A })).d.hoje.pedidosPagosOnline;
const telemovel = io(API_DEV);
await esperar(telemovel, 'connect');
telemovel.emit('seguir_pedido', { pedidoId: pedidoA.id, token: T });
await new Promise((res) => setTimeout(res, 200));
const noTelemovel = esperarQue(telemovel, 'estado_atualizado', (p) => p.id === pedidoA.id && p.fechadoEm);
const fechada = esperar(cozinha, 'conta_fechada');

r = await api(`/contas/${mesa.id}/fechar`, { method: 'POST', token: C, body: { metodo: 'dinheiro' } });
ok(r.s === 200 && r.d.total === totalEsperado, 'fechar a conta em dinheiro');
ok((await fechada).mesa.id === mesa.id, 'a equipa recebe "conta fechada" em tempo real');
const atualizado = await noTelemovel;
ok(atualizado.pagoEm && atualizado.metodoPagamento === 'dinheiro' && !atualizado.pagoOnline, 'o telemóvel vê o pedido pago em dinheiro');

const b = (await api(`/pedidos/${pedidoB.id}?token=${T}`)).d;
ok(b.metodoPagamento === 'mbway' && b.pagoOnline && b.fechadoEm, 'o que foi pago no telemóvel continua como MB WAY');
ok((await api('/estatisticas', { token: A })).d.hoje.pedidosPagosOnline === antes, 'pagamentos ao balcão não contam como "pago no telemóvel"');

conta = (await api(`/mesas/${T}/conta`)).d;
ok(conta.pedidos.length === 0 && conta.contaPedidaEm === null, 'depois de fechar, a mesa fica livre');
contas = (await api('/contas', { token: C })).d;
ok(!contas.some((c) => c.mesa.id === mesa.id), 'a mesa sai da lista de contas abertas');
ok((await api(`/contas/${mesa.id}/fechar`, { method: 'POST', token: C, body: { metodo: 'dinheiro' } })).s === 409, 'fechar outra vez → 409');

// Os próximos clientes começam uma conta nova
const pedidoC = (await api('/pedidos', { method: 'POST', body: { token: T, itens: [{ pratoId: p2.id, quantidade: 1 }] } })).d;
conta = (await api(`/mesas/${T}/conta`)).d;
ok(conta.pedidos.length === 1 && conta.pedidos[0].id === pedidoC.id, 'um pedido novo abre uma conta nova, só com ele');

[cozinha, telemovel].forEach((s) => s.disconnect());
terminar();
