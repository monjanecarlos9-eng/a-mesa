import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { HttpError, idDe } from '../erros';
import { equipa } from '../middleware/auth';
import { obterIo } from '../socket';
import { auditar } from '../auditoria';
import { incluirPedido, serializarPedido } from '../serializar';
import { contaAberta, resumoConta } from '../contas';

/** Contas das mesas (equipa: cozinha e admin). */
export const contasRouter = Router();
contasRouter.use(equipa);

/** Mesas com conta aberta. Primeiro as que pediram a conta (a mais antiga primeiro), depois por número. */
contasRouter.get('/', async (_req, res) => {
  const mesas = await prisma.mesa.findMany({
    where: { pedidos: { some: { fechadoEm: null } } },
    select: { id: true, numero: true, contaPedidaEm: true },
  });
  const contas = await Promise.all(mesas.map(resumoConta));
  contas.sort((a, b) => {
    if (a.contaPedidaEm && b.contaPedidaEm) return a.contaPedidaEm.localeCompare(b.contaPedidaEm);
    if (a.contaPedidaEm || b.contaPedidaEm) return a.contaPedidaEm ? -1 : 1;
    return a.mesa.numero - b.mesa.numero;
  });
  res.json(contas);
});

contasRouter.get('/:mesaId', async (req, res) => {
  const mesa = await prisma.mesa.findUnique({
    where: { id: idDe(req.params.mesaId) },
    select: { id: true, numero: true, contaPedidaEm: true },
  });
  if (!mesa) throw new HttpError(404, 'Mesa não encontrada.');
  res.json(await resumoConta(mesa));
});

/**
 * Fechar a conta: o que falta pagar fica pago com o método escolhido, todos os pedidos
 * ficam fechados e a mesa recomeça do zero para os próximos clientes.
 */
contasRouter.post('/:mesaId/fechar', async (req, res) => {
  const { metodo } = z.object({ metodo: z.enum(['dinheiro', 'cartao', 'mbway']) }).strict().parse(req.body);
  const mesa = await prisma.mesa.findUnique({ where: { id: idDe(req.params.mesaId) }, select: { id: true, numero: true } });
  if (!mesa) throw new HttpError(404, 'Mesa não encontrada.');

  const agora = new Date();
  const ids = await prisma.$transaction(async (tx) => {
    const abertos = await tx.pedido.findMany({ where: contaAberta(mesa.id), select: { id: true, estado: true } });
    if (abertos.length === 0) throw new HttpError(409, 'Esta mesa não tem nenhuma conta aberta.');
    if (abertos.some((p) => p.estado !== 'entregue')) {
      throw new HttpError(409, 'Ainda há pedidos por entregar nesta mesa. Entrega-os antes de fechar a conta.');
    }
    const lista = abertos.map((p) => p.id);
    // Primeiro o que falta pagar (fica pago ao balcão), depois fecha tudo
    await tx.pedido.updateMany({ where: { id: { in: lista }, pagoEm: null }, data: { metodoPagamento: metodo, pagoEm: agora } });
    await tx.pedido.updateMany({ where: { id: { in: lista }, fechadoEm: null }, data: { fechadoEm: agora } });
    await tx.mesa.update({ where: { id: mesa.id }, data: { contaPedidaEm: null } });
    return lista;
  });

  const pedidos = (await prisma.pedido.findMany({ where: { id: { in: ids } }, include: incluirPedido })).map(serializarPedido);
  const total = pedidos.reduce((s, p) => s + Math.round(p.total * 100), 0) / 100;

  // Os telemóveis da mesa veem "Pago", e a cozinha atualiza os pedidos
  const io = obterIo();
  for (const p of pedidos) io.to('equipa').to(`pedido:${p.id}`).emit('estado_atualizado', p);
  io.to('equipa').emit('conta_fechada', { mesa, total, metodo });
  auditar('conta_fechada', req, { mesa: mesa.numero, total, metodo, pedidos: ids.length });

  res.json({ mesa, total, metodo, pedidos });
});
