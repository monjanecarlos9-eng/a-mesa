// Ajudas para a conta da mesa (dividir a conta, juntar os pratos iguais).
import type { Pedido } from '../tipos';

/**
 * Divide um valor por várias pessoas, ao cêntimo, sem perder nem inventar cêntimos.
 * Ex.: 10 € por 3 → [3,34, 3,33, 3,33].
 */
export function dividirConta(valor: number, pessoas: number): number[] {
  const n = Math.max(1, Math.floor(pessoas));
  const centimos = Math.round(valor * 100);
  const base = Math.floor(centimos / n);
  const resto = centimos - base * n;
  return Array.from({ length: n }, (_, i) => (base + (i < resto ? 1 : 0)) / 100);
}

/** Junta as partes iguais: [3,34, 3,33, 3,33] → [{ valor: 3,34, vezes: 1 }, { valor: 3,33, vezes: 2 }]. */
export function agruparPartes(partes: number[]): { valor: number; vezes: number }[] {
  const grupos: { valor: number; vezes: number }[] = [];
  for (const p of partes) {
    const g = grupos.find((x) => x.valor === p);
    if (g) g.vezes++;
    else grupos.push({ valor: p, vezes: 1 });
  }
  return grupos;
}

export interface LinhaConta {
  nome: string;
  nomeEn: string | null;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

/** Junta os pratos iguais (mesmo prato e mesmo preço) de vários pedidos, como num talão. */
export function linhasDaConta(pedidos: Pedido[]): LinhaConta[] {
  const mapa = new Map<string, LinhaConta>();
  for (const p of pedidos) {
    for (const i of p.itens) {
      const chave = `${i.pratoId}:${i.precoUnitario}`;
      const linha = mapa.get(chave) ?? { nome: i.nome, nomeEn: i.nomeEn, quantidade: 0, precoUnitario: i.precoUnitario, subtotal: 0 };
      linha.quantidade += i.quantidade;
      linha.subtotal = Math.round(linha.quantidade * linha.precoUnitario * 100) / 100;
      mapa.set(chave, linha);
    }
  }
  return [...mapa.values()];
}
