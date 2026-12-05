// Ajudas para o ecrã da cozinha, que fica ligado o dia todo.
import { useCallback, useEffect, useState } from 'react';

/**
 * Pede ao browser para não apagar o ecrã enquanto a página estiver aberta (Wake Lock).
 * O browser larga o pedido quando a página fica escondida, por isso volta a pedi-lo ao regressar.
 * Devolve true se o ecrã está a ser mantido ligado.
 */
export function useEcraSempreLigado(): boolean {
  const [ativo, setAtivo] = useState(false);

  useEffect(() => {
    if (!('wakeLock' in navigator)) return;
    let trinco: WakeLockSentinel | null = null;
    let terminado = false;

    const pedir = async () => {
      if (document.visibilityState !== 'visible' || terminado) return;
      try {
        trinco = await navigator.wakeLock.request('screen');
        setAtivo(true);
        trinco.addEventListener('release', () => setAtivo(false));
      } catch {
        setAtivo(false); // ex.: poupança de bateria ativa
      }
    };
    const aoMudarVisibilidade = () => {
      if (document.visibilityState === 'visible') pedir();
    };

    pedir();
    document.addEventListener('visibilitychange', aoMudarVisibilidade);
    return () => {
      terminado = true;
      document.removeEventListener('visibilitychange', aoMudarVisibilidade);
      trinco?.release().catch(() => {});
    };
  }, []);

  return ativo;
}

/** Ecrã inteiro (esconde a barra do browser). */
export function useEcraInteiro(): [boolean, () => void] {
  const [cheio, setCheio] = useState(() => !!document.fullscreenElement);

  useEffect(() => {
    const aoMudar = () => setCheio(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', aoMudar);
    return () => document.removeEventListener('fullscreenchange', aoMudar);
  }, []);

  const alternar = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }, []);

  return [cheio, alternar];
}

/** Uma escolha (sim/não) guardada neste aparelho, para o ecrã da cozinha a lembrar no dia seguinte. */
export function usePreferencia(chave: string, inicial = false): [boolean, (v: boolean) => void] {
  const [valor, setValor] = useState(() => {
    const guardado = localStorage.getItem(chave);
    return guardado === null ? inicial : guardado === '1';
  });
  const mudar = useCallback(
    (v: boolean) => {
      localStorage.setItem(chave, v ? '1' : '0');
      setValor(v);
    },
    [chave],
  );
  return [valor, mudar];
}
