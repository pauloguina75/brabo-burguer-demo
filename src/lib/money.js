// Toda operação monetária usa inteiros em centavos.
const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** @param {number} cents @returns {string} ex.: "R$ 31,00" */
export function formatBRL(cents) {
  return BRL.format((Number.isFinite(cents) ? cents : 0) / 100);
}

/**
 * Converte o que o usuário digitou ("100", "100,50", "R$ 1.200,00") em centavos.
 * @param {unknown} raw @returns {number|null} null quando inválido
 */
export function parseMoneyInput(raw) {
  if (raw == null) return null;
  const cleaned = String(raw).replace(/R\$/gi, '').replace(/\s/g, '').replace(/\./g, '').replace(',', '.');
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return null;
  const cents = Math.round(Number(cleaned) * 100);
  return Number.isFinite(cents) ? cents : null;
}
