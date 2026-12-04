-- Fechar a conta da mesa: pagamento em dinheiro, pedido de conta e contas fechadas
ALTER TYPE "MetodoPagamento" ADD VALUE 'dinheiro';

ALTER TABLE "mesas" ADD COLUMN "conta_pedida_em" TIMESTAMP(3);

ALTER TABLE "pedidos" ADD COLUMN "pago_online" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "fechado_em" TIMESTAMP(3);

CREATE INDEX "pedidos_mesa_id_fechado_em_idx" ON "pedidos"("mesa_id", "fechado_em");

-- Até agora, só existia pagamento pelo telemóvel
UPDATE "pedidos" SET "pago_online" = true WHERE "pago_em" IS NOT NULL;

-- Pedidos antigos já entregues: a conta considera-se fechada (não ficam mesas com contas antigas abertas)
UPDATE "pedidos" SET "fechado_em" = COALESCE("pago_em", "criado_em") WHERE "estado" = 'entregue';
