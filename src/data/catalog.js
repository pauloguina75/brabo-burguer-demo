// Catálogo importado do cardápio público do Brabo Burguer no WhatsMenu (consulta de 23/12/2026):
// nomes, categorias, descrições, preços, molhos, adicionais, sabores e disponibilidade.
// Doces e Sobremesas (só itens indisponíveis) foram retirados a pedido do cliente.
// Fotos são ilustrativas (12 ativos reutilizados por categoria). O cardápio real pode mudar.

export const CATEGORIES = Object.freeze([
  { id: 'hamburgueres', label: 'Hambúrgueres', short: 'Burgers', icon: 'burger' },
  { id: 'combos', label: 'Combos', short: 'Combos', icon: 'combo' },
  { id: 'porcoes', label: 'Porções', short: 'Porções', icon: 'fries' },
  { id: 'bebidas', label: 'Bebidas', short: 'Bebidas', icon: 'drink' },
]);

// Ingredientes que podem ser retirados (extraídos das descrições). Pão e carne são a base da receita.
export const INGREDIENTS = Object.freeze({
  salada: 'Salada',
  molhos: 'Molhos',
  cheddar: 'Queijo cheddar',
  cheddar2: '2 queijos cheddar',
  mussarela: 'Queijo mussarela',
  queijos4: '4 queijos',
  queijo: 'Queijo',
  alface: 'Alface',
  tomate: 'Tomate',
  tomateCereja: 'Tomate cereja confitado',
  rucula: 'Rúcula',
  bacon: 'Bacon',
  baconDobro: 'Dobro de bacon',
  abacaxi: 'Abacaxi grelhado',
  cremeCheddar: 'Creme de cheddar injetável',
  picles: 'Picles',
  aneisCebola: 'Anéis de cebola',
  banana: 'Banana da terra',
  doceLeite: 'Doce de leite',
  barbecue: 'Molho barbecue da casa',
  maionese: 'Maionese',
});

// Grupo "Molhos." do cardápio: escolha até 2 por hambúrguer.
export const SAUCES = Object.freeze([
  { id: 'verde', label: 'Molho Verde', short: 'Verde', image: 'molhoVerde', priceCents: 0 },
  { id: 'catchup', label: "Catchup D'ajuda", short: 'Catchup', image: 'catchup', priceCents: 0 },
  { id: 'maionese', label: "Maionese D'ajuda", short: 'Maionese', image: 'maionese', priceCents: 0 },
  { id: 'barbecue', label: 'Barbecue', short: 'Barbecue', image: 'molhoBarbecue', priceCents: 0 },
  { id: 'mostarda', label: 'Mostarda', short: 'Mostarda', image: 'mostarda', priceCents: 0 },
  { id: 'cheddar', label: 'Molho cheddar', short: 'Cheddar', detail: '50ml', image: 'molhoCheddar', priceCents: 700 },
]);

/** Foto de cada adicional, pelo id (ids repetidos entre as tabelas usam a mesma foto). */
const ADDON_IMAGES = Object.freeze({
  'pao-acai': 'paoAcai', 'pao-australiano': 'paoAustraliano', 'pao-rosa': 'paoRosa',
  'hamburguer-140': 'hamburguer140', 'hamburguer-165': 'hamburguer180', 'hamburguer-180': 'hamburguer180',
  banana: 'banana', mussarela: 'mussarela', salada: 'salada', 'tomate-cereja': 'tomateCereja',
  abacaxi: 'abacaxi', 'cebola-caramelizada': 'cebolaCaramelizada', cheddar: 'cheddar', bacon: 'bacon',
});

const addon = (id, label, priceCents, extra = {}) => Object.freeze({
  id, label, priceCents, image: ADDON_IMAGES[id] ?? null, available: true, ...extra,
});

// Grupo "ADICIONAIS" do cardápio. P.C.Q e Combo King usam uma tabela própria.
export const ADDON_SETS = Object.freeze({
  padrao: Object.freeze([
    addon('pao-acai', 'Pão de Açaí', 100),
    addon('pao-australiano', 'Pão Australiano', 100),
    addon('pao-rosa', 'Pão Rosa', 100),
    addon('hamburguer-140', 'Hambúrguer de 140g', 700),
    addon('hamburguer-165', 'Hambúrguer de 165g', 1000),
    addon('banana', 'Banana da Terra', 400),
    addon('cheddar', 'Queijo Cheddar', 300, { image: 'cheddar' }),
    addon('mussarela', 'Queijo Mussarela', 300),
    addon('bacon', 'Bacon', 400, { image: 'bacon' }),
    addon('salada', 'Salada', 300),
    addon('tomate-cereja', 'Tomate Cereja Confitado', 400),
    addon('abacaxi', 'Abacaxi', 300),
    addon('cebola-caramelizada', 'Cebola caramelizada', 400, { available: false }),
  ]),
  pcq: Object.freeze([
    addon('pao-acai', 'Pão de Açaí', 100),
    addon('pao-australiano', 'Pão Australiano', 100),
    addon('pao-rosa', 'Pão Rosa', 100),
    addon('hamburguer-140', 'Hambúrguer de 140g', 700),
    addon('hamburguer-180', 'Hambúrguer de 180g', 1000),
    addon('banana', 'Banana da Terra', 300),
    addon('cheddar', 'Queijo Cheddar', 300, { image: 'cheddar' }),
    addon('mussarela', 'Queijo Mussarela', 300),
    addon('bacon', 'Bacon', 300, { image: 'bacon' }),
    addon('salada', 'Salada', 200),
    addon('tomate-cereja', 'Tomate Cereja Confitado', 300),
    addon('abacaxi', 'Abacaxi', 300),
  ]),
});

// Refrigerantes inclusos nos combos (apenas os sabores disponíveis na consulta).
export const COMBO_DRINKS = Object.freeze({
  padrao: Object.freeze([
    { id: 'coca-cola', label: 'Coca-Cola' },
    { id: 'coca-cola-zero', label: 'Coca-Cola Zero' },
    { id: 'fanta-laranja', label: 'Fanta Laranja' },
    { id: 'guarana-zero', label: 'Guaraná Antarctica Zero' },
    { id: 'sukita-uva', label: 'Sukita Uva' },
  ]),
  king: Object.freeze([
    { id: 'coca-cola', label: 'Coca-Cola' },
    { id: 'coca-cola-zero', label: 'Coca-Cola Zero' },
    { id: 'fanta-laranja', label: 'Fanta Laranja' },
    { id: 'guarana-zero', label: 'Guaraná Antarctica Zero' },
    { id: 'sukita-uva', label: 'Sukita Uva' },
    { id: 'fanta-zero', label: 'Fanta zero' },
  ]),
  familia: Object.freeze([{ id: 'guarana-zero', label: 'Guaraná Antárctica zero' }]),
});

const ALL_SAUCES = SAUCES.map((s) => s.id);

const burger = (id, name, priceReais, description, ingredients, opts = {}) => ({
  id,
  name,
  kind: 'burger',
  category: 'hamburgueres',
  priceCents: Math.round(priceReais * 100),
  description,
  image: 'hamburguer',
  available: true,
  ingredients,
  sauceIds: ALL_SAUCES,
  unavailableSauceIds: [],
  addonSet: 'padrao',
  pacoca: true,
  comboId: null,
  ...opts,
});

const BURGERS = [
  burger('baguete-costela', 'Baguete de costela', 36, 'Pão baguete, costela desfiada, molhos e salada.',
    ['salada', 'molhos'], { addonSet: null, illustrativeImage: true }),
  burger('burguer', 'Burguer', 25,
    'Pão selado na grelha, hambúrguer artesanal 165g, queijo cheddar, alface, tomate, molho barbecue da casa e maionese.',
    ['cheddar', 'alface', 'tomate', 'barbecue', 'maionese'], { comboId: 'combo-burguer' }),
  burger('especial', 'Especial', 28,
    'Pão selado na grelha, hambúrguer artesanal 165g, queijo cheddar, rúcula, tomate cereja confitado na manteiga e alecrim, molho barbecue da casa e maionese.',
    ['cheddar', 'rucula', 'tomateCereja', 'barbecue', 'maionese'], { comboId: 'combo-especial' }),
  burger('brabo', 'Brabo', 31,
    'Pão selado na grelha, hambúrguer artesanal 180g, queijo Cheddar, queijo Mussarela, alface, tomate, bacon, molho barbecue da casa e maionese.',
    ['cheddar', 'mussarela', 'alface', 'tomate', 'bacon', 'barbecue', 'maionese'], { comboId: 'combo-brabo' }),
  burger('brabo-duplo', 'Brabo Duplo', 38,
    'Pão selado na grelha, 2 hambúrgueres artesanais de 150g, 2 Queijos Cheddar, 1 queijo mussarela, alface, tomate, bacon, molho barbecue da casa e maionese.',
    ['cheddar2', 'mussarela', 'alface', 'tomate', 'bacon', 'barbecue', 'maionese'], { comboId: 'combo-duplo' }),
  burger('brabo-triplo', 'Brabo Triplo', 46,
    'Pão selado na grelha, 3 hambúrgueres artesanais de 150g, 4 queijos, alface, tomate, dobro de bacon, molho barbecue da casa e maionese.',
    ['queijos4', 'alface', 'tomate', 'baconDobro', 'barbecue', 'maionese'], { comboId: 'combo-triplo' }),
  burger('tropical', 'Tropical', 31,
    'Pão selado na grelha, hambúrguer artesanal 180g, rúcula, queijo cheddar, abacaxi grelhado, bacon, molho barbecue da casa e maionese.',
    ['rucula', 'cheddar', 'abacaxi', 'bacon', 'barbecue', 'maionese'], { comboId: 'combo-tropical' }),
  burger('burguer-do-cheff', 'Burguer do Cheff', 41,
    'Pão australiano selado na grelha, 2 hambúrgueres artesanais de 150 g, 50 ml de creme de cheddar injetável, 2 queijos cheddar, bacon, molho barbecue da casa e maionese.',
    ['cremeCheddar', 'cheddar2', 'bacon', 'barbecue', 'maionese'], { comboId: 'combo-do-cheff' }),
  burger('onion-brabo', 'Onion Brabo', 33,
    'Pão selado na grelha, hambúrguer artesanal 180g, queijo cheddar, queijo mussarela, picles, anéis de cebola, bacon, molho barbecue da casa e maionese.',
    ['cheddar', 'mussarela', 'picles', 'aneisCebola', 'bacon', 'barbecue', 'maionese'], { comboId: 'combo-onion-brabo' }),
  burger('brabo-king', 'Brabo king', 43,
    'Pão selado na grelha, costela defumada 180 g, hambúrguer artesanal 180g, queijo cheddar, rúcula, banana da terra, molho barbecue da casa e maionese.',
    ['cheddar', 'rucula', 'banana', 'barbecue', 'maionese'], { comboId: 'combo-king' }),
  burger('pcq', 'P.C.Q', 23, 'Pão, hambúrguer artesanal de 165g, queijo e molhos.',
    ['queijo', 'molhos'], { comboId: 'combo-pcq', addonSet: 'pcq', unavailableSauceIds: ['barbecue'] }),
  burger('diamante-negro', 'Diamante Negro', 32,
    'Pão (preto) selado na grelha, hambúrguer de 165g, cheddar, bacon e muito doce de leite!',
    ['cheddar', 'bacon', 'doceLeite'], { addonSet: null, pacoca: false }),
];

const combo = (id, name, priceReais, linkedBurgerId, description, opts = {}) => ({
  id,
  name,
  kind: 'combo',
  category: 'combos',
  priceCents: Math.round(priceReais * 100),
  description,
  image: 'combo',
  available: true,
  linkedBurgerId,
  drinks: 'padrao',
  sauceIds: ALL_SAUCES,
  unavailableSauceIds: [],
  addonSet: 'padrao',
  pacoca: true,
  ...opts,
});

const COMBOS = [
  combo('combo-familia', 'Combo Família', 105, null, '3 burguer, 1 batata 400 gramas, 1 Refri 1 litro.', {
    available: false, drinks: 'familia', addonSet: null,
  }),
  combo('combo-burguer', 'Combo Burguer', 39, 'burguer', '1 Burguer, 1 Refrigerante lata e 1 porção de batata 100 g.'),
  combo('combo-brabo', 'Combo Brabo', 45, 'brabo', '1 Brabo, 1 Refrigerante lata e 1 porção de batata 100g.'),
  combo('combo-tropical', 'Combo Tropical', 45, 'tropical', '1 Tropical, 1 Refrigerante lata e 1 porção de batata 100g.'),
  combo('combo-especial', 'Combo Especial', 42, 'especial', '1 especial, 1 refri lata, 1 batata de 100g.'),
  combo('combo-onion-brabo', 'Combo Onion Brabo', 47, 'onion-brabo', '1 Onion brabo, 1 refri lata, 1 batata de 100g.'),
  combo('combo-duplo', 'Combo Duplo', 52, 'brabo-duplo', '1 Brabo Duplo, 1 Refrigerante lata e 1 Porção de batatas de 100g.'),
  combo('combo-triplo', 'Combo Triplo', 60, 'brabo-triplo', '1 Brabo Triplo, 1 Refrigerante lata, 1 batata de 100 g.'),
  combo('combo-do-cheff', 'Combo do Cheff', 55, 'burguer-do-cheff', '1 Burguer do Cheff, 1 refri lata, 1 batata 100 g.'),
  combo('combo-king', 'Combo King', 57, 'brabo-king', '1 Brabo King, 1 refrigerante lata, 1 batata de 100g.', {
    drinks: 'king', addonSet: 'pcq', sauceIds: ALL_SAUCES.filter((s) => s !== 'cheddar'),
  }),
  combo('combo-pcq', 'Combo P.C.Q', 37, 'pcq', '', {
    drinks: null, addonSet: null, pacoca: false, unavailableSauceIds: ['barbecue'],
    illustrativeNote: 'O cardápio não detalha a composição deste combo.',
  }),
];

const item = (id, name, category, priceReais, image, opts = {}) => ({
  id,
  name,
  kind: 'item',
  category,
  priceCents: priceReais == null ? null : Math.round(priceReais * 100),
  description: '',
  image,
  available: true,
  ...opts,
});

const variant = (id, label, priceReais, detail = '') => ({ id, label, detail, priceCents: Math.round(priceReais * 100) });

const PORCOES = [
  item('fritas', 'Fritas', 'porcoes', 25, 'batata', { description: '400g de palitos de batata frita.' }),
  item('batata-pequena', 'Batata pequena', 'porcoes', 10, 'batata', { description: '110g de palitos de batata frita.' }),
  item('onion-ring', 'Onion Ring', 'porcoes', 30, 'onion', { description: '400g de anéis de cebolas.' }),
  item('nuggets', 'Nuggets de Frango', 'porcoes', 20, 'batata', { description: '15 unidades de Nuggets.', illustrativeImage: true }),
  item('batata-moda-brabo', 'Batata a moda Brabo', 'porcoes', 40, 'batata', { description: '400g de palitos de batata frita, muito creme de queijo e bacon.' }),
  item('polenta', 'Polenta frita', 'porcoes', 15, 'batata', { description: '300g de palitos de polenta frita.', illustrativeImage: true }),
  item('calabresa', 'Calabresa Acebolada', 'porcoes', 30, 'batata', { illustrativeImage: true }),
];

// Bebidas: preço é o valor de cada sabor no cardápio (o item soma o sabor escolhido).
const BEBIDAS = [
  item('refrigerantes-lata', 'Refrigerantes Lata', 'bebidas', 8, 'bebida', {
    description: 'Escolha o refrigerante.',
    variants: [
      variant('coca-cola', 'Coca-Cola', 8), variant('coca-cola-zero', 'Coca-Cola Zero', 8),
      variant('fanta-laranja', 'Fanta Laranja', 8), variant('guarana-zero', 'Guaraná Antarctica Zero', 8),
      variant('fanta-laranja-zero', 'Fanta Laranja Zero', 8),
    ],
  }),
  item('refrigerante-600', 'Refrigerante 600ml', 'bebidas', 9, 'bebida', { available: false }),
  item('refrigerantes-1l', 'Refrigerantes 1L', 'bebidas', 12, 'bebida', { available: false }),
  item('refrigerantes-15l', 'Refrigerantes 1,5L', 'bebidas', 16, 'bebida', { available: false }),
  item('sucos-500', 'Sucos 500ml', 'bebidas', 14, 'bebida', {
    description: 'Escolha o suco.', variants: [variant('laranja-natural', 'Laranja Natural', 14, '500ml')],
  }),
  item('aguas', 'Águas', 'bebidas', 4, 'bebida', {
    description: 'Com ou sem gás.', variants: [variant('agua', 'Água', 4), variant('agua-com-gas', 'Água com Gás', 5)],
  }),
  item('energeticos', 'Energéticos', 'bebidas', 15, 'bebida', {
    description: 'Escolha o energético.', variants: [variant('monster', 'Energético Monster 473 ml', 15)],
  }),
  item('cervejas', 'Cervejas', 'bebidas', 12, 'bebida', {
    description: 'Venda proibida para menores de 18 anos.', adultOnly: true,
    variants: [variant('stella', 'Stella 330 ml', 12)],
  }),
  item('tubaina', 'Tubaina 300 ml', 'bebidas', 6, 'bebida', { available: false }),
  item('agua-de-coco', 'ÁGUA DE COCO 500 ML', 'bebidas', 12, 'bebida', { available: false }),
];

const BY_ID = new Map(
  [...BURGERS, ...COMBOS, ...PORCOES, ...BEBIDAS].map((p) => [p.id, Object.freeze(p)]),
);

export const PRODUCTS = Object.freeze([...BY_ID.values()]);

export function getProduct(id) {
  return BY_ID.get(id) ?? null;
}

export function getCategory(id) {
  return CATEGORIES.find((c) => c.id === id) ?? null;
}

export function productsByCategory(categoryId) {
  return PRODUCTS.filter((p) => p.category === categoryId);
}

export function isOrderable(product) {
  return Boolean(product && product.available && product.priceCents != null);
}

/** Produto tem configuração de hambúrguer (molhos, ingredientes, adicionais)? */
export function hasBurgerConfig(product) {
  return Boolean(product && (product.kind === 'burger' || (product.kind === 'combo' && product.linkedBurgerId)));
}

export function ingredientsFor(product) {
  if (!product) return [];
  if (product.kind === 'combo') return getProduct(product.linkedBurgerId)?.ingredients ?? [];
  return product.ingredients ?? [];
}

export function saucesFor(product) {
  if (!hasBurgerConfig(product)) return [];
  return SAUCES.filter((s) => product.sauceIds.includes(s.id)).map((s) => ({
    ...s,
    available: !product.unavailableSauceIds.includes(s.id),
  }));
}

export function addonsFor(product) {
  return product?.addonSet ? ADDON_SETS[product.addonSet] : [];
}

export function addonFor(product, addonId) {
  return addonsFor(product).find((a) => a.id === addonId) ?? null;
}

export function drinksFor(product) {
  return product?.kind === 'combo' && product.drinks ? COMBO_DRINKS[product.drinks] : [];
}

/** Menor preço entre variantes (para "a partir de"). */
export function priceInfo(product) {
  if (!product || product.priceCents == null) return { cents: null, from: false };
  if (!product.variants?.length) return { cents: product.priceCents, from: false };
  const prices = product.variants.map((v) => v.priceCents);
  const min = Math.min(...prices);
  return { cents: min, from: prices.some((p) => p !== min) };
}
