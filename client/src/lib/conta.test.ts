import { describe, expect, it } from 'vitest';
import { agruparPartes, dividirConta, linhasDaConta } from './conta';
import type { Pedido } from '../tipos';

describe('dividir a conta', () => {
  it('divide ao cêntimo sem perder nem inventar dinheiro', () => {
    const partes = dividirConta(10, 3);
    expect(partes).toEqual([3.34, 3.33, 3.33]);
    expect(Math.round(partes.reduce((s, p) => s + p, 0) * 100)).toBe(1000);
    expect(dividirConta(34.4, 4)).toEqual([8.6, 8.6, 8.6, 8.6]);
  });

  it('trata 1 pessoa, valores inválidos e zero', () => {
    expect(dividirConta(12.5, 1)).toEqual([12.5]);
    expect(dividirConta(12.5, 0)).toEqual([12.5]);
    expect(dividirConta(0, 2)).toEqual([0, 0]);
  });

  it('agrupa as partes iguais', () => {
    expect(agruparPartes([3.34, 3.33, 3.33])).toEqual([
      { valor: 3.34, vezes: 1 },
      { valor: 3.33, vezes: 2 },
    ]);
  });
});

describe('linhas da conta', () => {
  const item = (pratoId: number, nome: string, quantidade: number, precoUnitario: number) => ({
    id: Math.random(), pratoId, nome, nomeEn: null, quantidade, precoUnitario, observacoes: null,
  });
  const pedido = (itens: ReturnType<typeof item>[]) => ({ itens }) as unknown as Pedido;

  it('junta os pratos iguais de vários pedidos, como num talão', () => {
    const linhas = linhasDaConta([
      pedido([item(1, 'Caldo verde', 2, 3.5), item(2, 'Francesinha', 1, 12.9)]),
      pedido([item(1, 'Caldo verde', 1, 3.5)]),
    ]);
    expect(linhas).toEqual([
      { nome: 'Caldo verde', nomeEn: null, quantidade: 3, precoUnitario: 3.5, subtotal: 10.5 },
      { nome: 'Francesinha', nomeEn: null, quantidade: 1, precoUnitario: 12.9, subtotal: 12.9 },
    ]);
  });

  it('mantém separado o mesmo prato pedido a preços diferentes', () => {
    expect(linhasDaConta([pedido([item(1, 'Caldo verde', 1, 3.5)]), pedido([item(1, 'Caldo verde', 1, 3.8)])])).toHaveLength(2);
  });
});
