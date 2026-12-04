/**
 * Pagamento pelo telemóvel (simulado: MB WAY ou cartão). Desligado por enquanto:
 * o cliente paga no fim da refeição e a equipa regista o pagamento ao fechar a conta.
 * Para voltar a ligar: VITE_PAGAMENTO_ONLINE=1 no site e PAGAMENTO_ONLINE=1 na API.
 */
export const PAGAMENTO_ONLINE = import.meta.env.VITE_PAGAMENTO_ONLINE === '1';
