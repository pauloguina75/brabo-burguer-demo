// Mapa central dos 12 ativos locais + logo real (cópias otimizadas em public/assets, geradas por
// `npm.cmd run images` a partir da pasta Assets/). Reutilize sempre pelo ID.
const base = `${import.meta.env.BASE_URL}assets/`;

export const ASSETS = Object.freeze({
  banner: `${base}banner-principal.webp`,
  hamburguer: `${base}hamburguer.webp`,
  combo: `${base}combo.webp`,
  upgradeCombo: `${base}upgrade-combo.webp`,
  batata: `${base}batata-frita.webp`,
  onion: `${base}onion-rings.webp`,
  bebida: `${base}bebida.webp`,
  molhoVerde: `${base}molho-verde.webp`,
  molhoBarbecue: `${base}molho-barbecue.webp`,
  maionese: `${base}maionese.webp`,
  catchup: `${base}catchup.webp`,
  mostarda: `${base}mostarda.webp`,
  molhoCheddar: `${base}molho-cheddar.webp`,
  bacon: `${base}bacon.webp`,
  cheddar: `${base}cheddar.webp`,
  paoAustraliano: `${base}adicional-pao-australiano.webp`,
  paoRosa: `${base}adicional-pao-rosa.webp`,
  paoAcai: `${base}adicional-pao-acai.webp`,
  hamburguer140: `${base}adicional-hamburguer-140.webp`,
  hamburguer180: `${base}adicional-hamburguer-180.webp`,
  mussarela: `${base}adicional-mussarela.webp`,
  banana: `${base}adicional-banana-da-terra.webp`,
  abacaxi: `${base}adicional-abacaxi.webp`,
  salada: `${base}adicional-salada.webp`,
  cebolaCaramelizada: `${base}adicional-cebola-caramelizada.webp`,
  tomateCereja: `${base}adicional-tomate-cereja.webp`,
  logo: `${base}logo.webp`,
});

/** @param {string|null|undefined} id */
export function assetUrl(id) {
  return id ? ASSETS[id] ?? null : null;
}
