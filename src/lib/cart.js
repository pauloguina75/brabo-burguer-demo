// Regras da sacola: preço de linha, totais, união de linhas e descrição das personalizações.
// Linha: { id, productId, baseProductId, quantity, drink, variantId, burger, note }
// burger: { removed: string[], sauces: {id: qtd}, addons: {id: qtd}, pacoca: 'sim'|'nao'|null } | null
import {
  INGREDIENTS, SAUCES, addonFor, drinksFor, getProduct, hasBurgerConfig, ingredientsFor, isOrderable, saucesFor,
} from '../data/catalog.js';
import { DEMO } from '../data/demoConfig.js';

export function emptyBurgerConfig() {
  return { removed: [], sauces: {}, addons: {}, pacoca: null };
}

export function countSauces(burger) {
  return Object.values(burger?.sauces ?? {}).reduce((sum, q) => sum + q, 0);
}

export function basePriceCents(product, variantId) {
  if (!product || product.priceCents == null) return 0;
  const variant = product.variants?.find((v) => v.id === variantId);
  return variant?.priceCents ?? product.priceCents;
}

/** Valor de molhos pagos e adicionais do hambúrguer, com os preços do produto efetivo. */
export function extrasCents(product, burger) {
  if (!burger) return 0;
  const sauces = Object.entries(burger.sauces ?? {}).reduce(
    (sum, [id, qty]) => sum + (SAUCES.find((s) => s.id === id)?.priceCents ?? 0) * qty, 0,
  );
  const addons = Object.entries(burger.addons ?? {}).reduce(
    (sum, [id, qty]) => sum + (addonFor(product, id)?.priceCents ?? 0) * qty, 0,
  );
  return sauces + addons;
}

/** preçoUnitário = preço do produto efetivo (ou sabor) + molhos pagos + adicionais. */
export function unitPriceCents(line) {
  const product = getProduct(line.productId);
  return basePriceCents(product, line.variantId) + extrasCents(product, line.burger);
}

export function lineTotalCents(line) {
  return unitPriceCents(line) * line.quantity;
}

export function computeTotals(lines, { couponCode = null, method = 'delivery' } = {}) {
  const subtotal = lines.reduce((sum, l) => sum + lineTotalCents(l), 0);
  const discount = couponCode === DEMO.coupon.code
    ? Math.min(subtotal, Math.round((subtotal * DEMO.coupon.percent) / 100))
    : 0;
  const delivery = method === 'pickup' || lines.length === 0 ? 0 : DEMO.deliveryFeeCents;
  return {
    subtotal,
    discount,
    delivery,
    total: subtotal - discount + delivery,
    units: lines.reduce((sum, l) => sum + l.quantity, 0),
  };
}

function normalizeCounts(map) {
  return Object.fromEntries(
    Object.entries(map ?? {}).filter(([, q]) => q > 0).sort(([a], [b]) => a.localeCompare(b)),
  );
}

function normalizeBurger(b) {
  if (!b) return null;
  return {
    removed: [...(b.removed ?? [])].sort(),
    sauces: normalizeCounts(b.sauces),
    addons: normalizeCounts(b.addons),
    pacoca: b.pacoca ?? null,
  };
}

/** Duas linhas só se unem quando toda a personalização é idêntica. */
export function lineKey(line) {
  return JSON.stringify({
    p: line.productId,
    b: line.baseProductId ?? null,
    d: line.drink ?? null,
    v: line.variantId ?? null,
    burger: normalizeBurger(line.burger),
    n: (line.note ?? '').trim(),
  });
}

export function cleanLine(line) {
  return {
    ...line,
    burger: normalizeBurger(line.burger),
    note: (line.note ?? '').trim().slice(0, DEMO.noteMaxLength),
  };
}

export function drinkLabel(product, drinkId) {
  return drinksFor(product).find((d) => d.id === drinkId)?.label ?? null;
}

function burgerParts(product, b) {
  const parts = [];
  for (const sauce of SAUCES) {
    const qty = b.sauces?.[sauce.id] ?? 0;
    if (qty > 0) parts.push(`${sauce.label} ×${qty}`);
  }
  for (const id of b.removed ?? []) parts.push(`Sem ${(INGREDIENTS[id] ?? id).toLowerCase()}`);
  for (const [id, qty] of Object.entries(b.addons ?? {})) {
    const addon = addonFor(product, id);
    if (qty > 0 && addon) parts.push(`+ ${addon.label} ×${qty}`);
  }
  if (b.pacoca) parts.push(`Paçoca: ${b.pacoca === 'sim' ? 'sim' : 'não'}`);
  return parts;
}

/** Texto da linha para sacola, checkout e pedidos. */
export function describeLine(line) {
  const product = getProduct(line.productId);
  const details = [];
  if (!product) return { name: 'Produto indisponível', details };
  if (product.kind === 'combo') {
    const linked = getProduct(product.linkedBurgerId);
    details.push(linked ? `${linked.name}, batata e refrigerante` : product.description);
    const drink = drinkLabel(product, line.drink);
    if (drink) details.push(`Refrigerante: ${drink}`);
  }
  const variant = product.variants?.find((v) => v.id === line.variantId);
  if (variant) details.push([variant.label, variant.detail].filter(Boolean).join(' '));
  if (line.burger) {
    const parts = burgerParts(product, line.burger);
    details.push(parts.length ? parts.join(' · ') : 'Receita original');
  }
  if (line.note) details.push(`Obs.: ${line.note}`);
  return { name: product.name, details };
}

/** Verifica se a linha ainda pode ser pedida com o catálogo atual. */
export function lineIsValid(line) {
  const product = getProduct(line.productId);
  if (!isOrderable(product)) return false;
  if (!Number.isInteger(line.quantity) || line.quantity < DEMO.minLineQty || line.quantity > DEMO.maxLineQty) return false;
  if (hasBurgerConfig(product) !== Boolean(line.burger)) return false;
  if (drinksFor(product).length > 0 && !drinkLabel(product, line.drink)) return false;
  if (product.variants && !product.variants.some((v) => v.id === line.variantId)) return false;
  return !line.burger || countSauces(line.burger) <= DEMO.maxSaucesPerBurger;
}

/** Recria a linha de um pedido antigo só com escolhas que ainda existem no catálogo. */
export function rebuildLine(snapshot) {
  const product = getProduct(snapshot.productId);
  if (!isOrderable(product)) return null;
  let burger = null;
  if (hasBurgerConfig(product)) {
    const b = snapshot.burger ?? emptyBurgerConfig();
    const ingredients = new Set(ingredientsFor(product));
    const sauces = new Set(saucesFor(product).filter((s) => s.available).map((s) => s.id));
    burger = {
      removed: (b.removed ?? []).filter((id) => ingredients.has(id)),
      sauces: Object.fromEntries(Object.entries(b.sauces ?? {}).filter(([id]) => sauces.has(id))),
      addons: Object.fromEntries(
        Object.entries(b.addons ?? {})
          .filter(([id]) => addonFor(product, id)?.available)
          .map(([id, q]) => [id, Math.min(q, DEMO.maxAddonPerBurger)]),
      ),
      pacoca: product.pacoca ? b.pacoca ?? null : null,
    };
  }
  const line = {
    productId: product.id,
    baseProductId: snapshot.baseProductId && getProduct(snapshot.baseProductId) ? snapshot.baseProductId : null,
    quantity: Math.min(Math.max(snapshot.quantity ?? 1, DEMO.minLineQty), DEMO.maxLineQty),
    drink: snapshot.drink ?? null,
    variantId: snapshot.variantId ?? null,
    burger,
    note: snapshot.note ?? '',
  };
  return lineIsValid(line) ? cleanLine(line) : null;
}

export const PAYMENT_LABELS = Object.freeze({
  pix: 'Pix (simulado)',
  card: 'Cartão na entrega/retirada',
  cash: 'Dinheiro',
});

/** Snapshot das linhas para o pedido: nome, descrição e valores congelados no momento da compra. */
export function buildOrderItems(lines) {
  return lines.map((line) => {
    const { name, details } = describeLine(line);
    const unitCents = unitPriceCents(line);
    return { ...cleanLine(line), name, details, unitCents, totalCents: unitCents * line.quantity };
  });
}

// ---------- Sugestões inteligentes da sacola ----------
// Olham o que já está na sacola e oferecem só o que falta, com itens disponíveis no cardápio.
const DRINK_PRODUCT_ID = 'refrigerantes-lata';
const QUICK_DRINKS = Object.freeze(['coca-cola', 'coca-cola-zero', 'guarana-zero']);
const SHARE_SIDES = Object.freeze(['onion-ring', 'batata-moda-brabo', 'fritas']);
const SIDE_FOR_COMBO_PRICE = 'batata-pequena';
const MAX_SUGGESTED_QTY = 4;
export const MAX_CART_SUGGESTIONS = 2;

function categoryUnits(lines, test) {
  return lines.reduce((sum, l) => (test(getProduct(l.productId)) ? sum + l.quantity : sum), 0);
}

/** Linha avulsa de bebida pronta para a sacola. */
export function quickDrinkLine(variantId, quantity = 1) {
  return { productId: DRINK_PRODUCT_ID, baseProductId: null, quantity, drink: null, variantId, burger: null, note: '' };
}

/** Converte uma linha de hambúrguer no combo correspondente, mantendo as personalizações. */
export function upgradeLineToCombo(line, drinkId = 'coca-cola') {
  const burgerProduct = getProduct(line.productId);
  if (burgerProduct?.kind !== 'burger' || !burgerProduct.comboId) return null;
  return rebuildLine({ ...line, productId: burgerProduct.comboId, baseProductId: burgerProduct.id, drink: drinkId });
}

function comboUpgradeFor(lines) {
  const drink = getProduct(DRINK_PRODUCT_ID);
  const side = getProduct(SIDE_FOR_COMBO_PRICE);
  const candidates = lines
    .map((line) => {
      const burgerProduct = getProduct(line.productId);
      const combo = burgerProduct?.kind === 'burger' ? getProduct(burgerProduct.comboId) : null;
      if (!isOrderable(combo) || drinksFor(combo).length === 0 || !upgradeLineToCombo(line)) return null;
      const extraCents = combo.priceCents - burgerProduct.priceCents;
      const separateCents = (isOrderable(side) ? side.priceCents : 0) + (isOrderable(drink) ? drink.priceCents : 0);
      return { line, burgerProduct, combo, extraCents, savingsCents: Math.max(0, separateCents - extraCents) };
    })
    .filter(Boolean)
    .sort((a, b) => b.savingsCents - a.savingsCents || b.line.quantity - a.line.quantity);
  return candidates[0] ?? null;
}

/**
 * Decide o que sugerir na sacola, em ordem de prioridade.
 * 1. Hambúrguer avulso sem bebida nem porção → virar combo (resolve bebida e batata de uma vez).
 * 2. Ninguém com bebida → refrigerante (uma lata por hambúrguer/porção sem bebida).
 * 3. Dois ou mais lanches e nenhuma porção → porção para dividir.
 * @param {Array<object>} lines
 * @param {string[]} [dismissed] ids de sugestões dispensadas
 */
export function cartSuggestions(lines, dismissed = []) {
  if (!lines.length) return [];
  const isDrink = (p) => p?.category === 'bebidas';
  const isSide = (p) => p?.category === 'porcoes';
  const isComboWithDrink = (p) => p?.kind === 'combo' && drinksFor(p).length > 0;
  const isMain = (p) => p?.kind === 'burger' || p?.kind === 'combo';

  const drinkUnits = categoryUnits(lines, isDrink) + categoryUnits(lines, isComboWithDrink);
  const sideUnits = categoryUnits(lines, isSide) + categoryUnits(lines, (p) => p?.kind === 'combo');
  const mainUnits = categoryUnits(lines, isMain);
  const thirsty = categoryUnits(lines, (p) => isMain(p) && !isComboWithDrink(p)) + categoryUnits(lines, isSide);
  const out = [];

  const upgrade = drinkUnits === 0 && categoryUnits(lines, isSide) === 0 ? comboUpgradeFor(lines) : null;
  if (upgrade) {
    out.push({ id: 'combo', type: 'combo', ...upgrade });
  } else if (drinkUnits === 0 && thirsty > 0) {
    const drink = getProduct(DRINK_PRODUCT_ID);
    if (isOrderable(drink)) {
      const quantity = Math.min(MAX_SUGGESTED_QTY, thirsty);
      const options = QUICK_DRINKS
        .map((id) => drink.variants.find((v) => v.id === id))
        .filter(Boolean)
        .map((v) => ({ variantId: v.id, label: v.label, quantity, totalCents: v.priceCents * quantity }));
      out.push({ id: 'drink', type: 'drink', quantity, options });
    }
  }

  const sharing = (mainUnits >= 2 && sideUnits === 0) || (mainUnits >= 3 && categoryUnits(lines, isSide) === 0);
  if (sharing) {
    const options = SHARE_SIDES.map(getProduct).filter(isOrderable);
    if (options.length) out.push({ id: 'side', type: 'side', options });
  }

  return out.filter((s) => !dismissed.includes(s.id)).slice(0, MAX_CART_SUGGESTIONS);
}

// ---------- Etapas do pedido (simuladas; na versão real a loja atualizaria) ----------
const DELIVERY_STAGES = Object.freeze([
  { id: 'received', label: 'Recebido', title: 'Pedido recebido!', text: 'A loja já está com o seu pedido.' },
  { id: 'grill', label: 'Na chapa', title: 'Seu Brabo está na chapa', text: 'Carne na brasa, queijo derretendo…' },
  { id: 'onTheWay', label: 'A caminho', title: 'Saiu para entrega', text: 'O motoboy já está a caminho.' },
  { id: 'delivered', label: 'Entregue', title: 'Pedido entregue!', text: 'Bom apetite! Valeu por pedir no Brabo.' },
]);
const PICKUP_STAGES = Object.freeze([
  DELIVERY_STAGES[0],
  DELIVERY_STAGES[1],
  { id: 'ready', label: 'Pronto', title: 'Pronto para retirada', text: 'Pode vir buscar no balcão.' },
  { id: 'pickedUp', label: 'Retirado', title: 'Pedido retirado!', text: 'Bom apetite! Valeu por pedir no Brabo.' },
]);

export function orderStages(method) {
  return method === 'pickup' ? PICKUP_STAGES : DELIVERY_STAGES;
}

/** Etapa atual do pedido (pedidos antigos, sem etapa, começam em "Recebido"). */
export function orderStage(order) {
  const stages = orderStages(order.method);
  const index = Math.min(Math.max(order.stage ?? 0, 0), stages.length - 1);
  return { index, stage: stages[index], stages, isLast: index === stages.length - 1 };
}
