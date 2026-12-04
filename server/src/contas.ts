import { Prisma } from '@prisma/client';
import { prisma } from './prisma';
import { incluirPedido, serializarPedido } from './serializar';

/**
 * A conta de uma mesa é o conjunto dos pedidos dessa mesa que ainda não foram fechados.
 * Quando a equipa fecha a conta, esses pedidos ficam com "fechadoEm" e a mesa recomeça do zero.
 */
export const contaAberta = (mesaId: number) => ({ mesaId, fechadoEm: null }) satisfies Prisma.PedidoWhereInput;

/** Soma em cêntimos, para não haver erros de arredondamento. */
const centimos = (valor: Prisma.Decimal | number) => Math.round(Number(valor) * 100);

export async function resumoConta(mesa: { id: number; numero: number; contaPedidaEm: Date | null }) {
  const pedidos = await prisma.pedido.findMany({
    where: contaAberta(mesa.id),
    orderBy: { criadoEm: 'asc' },
    include: incluirPedido,
  });
  let total = 0;
  let pago = 0;
  for (const p of pedidos) {
    total += centimos(p.total);
    if (p.pagoEm) pago += centimos(p.total);
  }
  return {
    mesa: { id: mesa.id, numero: mesa.numero },
    contaPedidaEm: mesa.contaPedidaEm?.toISOString() ?? null,
    pedidos: pedidos.map(serializarPedido),
    total: total / 100,
    pago: pago / 100,
    emFalta: (total - pago) / 100,
    porEntregar: pedidos.filter((p) => p.estado !== 'entregue').length,
    desde: pedidos[0]?.criadoEm.toISOString() ?? null,
  };
}

export type ResumoConta = Awaited<ReturnType<typeof resumoConta>>;
