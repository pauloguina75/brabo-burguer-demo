import * as cartModule from './cart.js';
import { openingHoursText, storeStatus } from '../data/demoConfig.js';
import { describe, expect, test } from 'vitest';
import { computeTotals, describeLine, lineIsValid, lineKey, rebuildLine, unitPriceCents } from './cart.js';
import { formatBRL, parseMoneyInput } from './money.js';
import { matchesNeighborhood, matchesProduct, suggestStreets } from './search.js';
import {
  capitalizeFirst, capitalizeWords, formatWhatsapp, normalizeWhatsapp, validateAddress, validateName, validatePayment, validateWhatsapp,
} from './validation.js';
import { NEIGHBORHOODS, formatAddress, neighborhoodsFor, streetsFor } from '../data/neighborhoods.js';
import { getProduct } from '../data/catalog.js';

const burger = (over = {}) => ({ removed: [], sauces: {}, addons: {}, pacoca: null, ...over });

const comboDuplo = {
  productId: 'combo-duplo', baseProductId: 'brabo-duplo', quantity: 1, drink: 'coca-cola', variantId: null,
  burger: burger({ removed: ['tomate'], sauces: { verde: 1, barbecue: 1 } }), note: '',
};
const brabo = { productId: 'brabo', baseProductId: null, quantity: 1, drink: null, variantId: null, burger: burger(), note: '' };

describe('valores do cardápio importado', () => {
  test('preços dos itens principais', () => {
    expect(getProduct('brabo-duplo').priceCents).toBe(3800);
    expect(getProduct('combo-duplo').priceCents).toBe(5200);
    expect(getProduct('combo-brabo').priceCents).toBe(4500);
    expect(getProduct('combo-familia').available).toBe(false);
  });
});

describe('cálculos da sacola (centavos)', () => {
  test('Exemplo A: Combo Duplo + Brabo com entrega = R$ 91,00', () => {
    const totals = computeTotals([comboDuplo, brabo], { method: 'delivery' });
    expect(totals.subtotal).toBe(8300);
    expect(totals.delivery).toBe(800);
    expect(totals.total).toBe(9100);
  });

  test('Exemplo B: BRABO10 dá R$ 8,30 de desconto; total R$ 82,70; retirada R$ 74,70', () => {
    const delivery = computeTotals([comboDuplo, brabo], { couponCode: 'BRABO10', method: 'delivery' });
    expect(delivery.discount).toBe(830);
    expect(delivery.total).toBe(8270);
    expect(computeTotals([comboDuplo, brabo], { couponCode: 'BRABO10', method: 'pickup' }).total).toBe(7470);
  });

  test('Exemplo C com preços reais: Combo Duplo + bacon (R$ 4) + cheddar (R$ 3), 2 un. = R$ 118,00', () => {
    const line = { ...comboDuplo, quantity: 2, burger: burger({ addons: { bacon: 1, cheddar: 1 } }) };
    expect(unitPriceCents(line)).toBe(5900);
    expect(computeTotals([line]).subtotal).toBe(11800);
    expect(computeTotals([line]).total).toBe(12600);
  });

  test('retirar ingrediente e molhos grátis não alteram o preço; molho cheddar soma R$ 7', () => {
    expect(unitPriceCents(comboDuplo)).toBe(5200);
    expect(unitPriceCents({ ...brabo, burger: burger({ sauces: { cheddar: 1 } }) })).toBe(3800);
  });

  test('sabor de bebida define o preço', () => {
    expect(unitPriceCents({ ...brabo, productId: 'aguas', burger: null, variantId: 'agua-com-gas' })).toBe(500);
  });

  test('sacola vazia não cobra entrega', () => {
    expect(computeTotals([]).total).toBe(0);
  });
});

describe('linhas', () => {
  test('mesma personalização gera a mesma chave; diferente não', () => {
    expect(lineKey(brabo)).toBe(lineKey({ ...brabo, quantity: 3 }));
    expect(lineKey(brabo)).not.toBe(lineKey({ ...brabo, burger: burger({ removed: ['tomate'] }) }));
  });

  test('descrição mostra molhos e ingredientes retirados', () => {
    const { name, details } = describeLine(comboDuplo);
    expect(name).toBe('Combo Duplo');
    expect(details.join(' | ')).toContain('Molho Verde ×1');
    expect(details.join(' | ')).toContain('Sem tomate');
    expect(describeLine(brabo).details).toContain('Receita original');
  });

  test('combo exige refrigerante; produto indisponível é inválido', () => {
    expect(lineIsValid(comboDuplo)).toBe(true);
    expect(lineIsValid({ ...comboDuplo, drink: null })).toBe(false);
    expect(lineIsValid({ ...brabo, productId: 'tubaina', burger: null })).toBe(false);
  });

  test('pedir novamente recria itens válidos e descarta indisponíveis', () => {
    expect(rebuildLine(comboDuplo)).not.toBeNull();
    expect(rebuildLine({ ...brabo, productId: 'combo-familia' })).toBeNull();
  });
});

describe('validações', () => {
  test('WhatsApp: máscara, colagem com +55 e 11 dígitos', () => {
    expect(normalizeWhatsapp('+55 (69) 99999-1234')).toBe('69999991234');
    expect(formatWhatsapp('69999991234')).toBe('(69) 99999-1234');
    expect(validateWhatsapp('69999991234')).toBeNull();
    expect(validateWhatsapp('6999999123')).not.toBeNull();
  });

  test('nome exige duas partes e aceita acentos e hífens', () => {
    expect(validateName('Maria')).not.toBeNull();
    expect(validateName('João Ávila-Souza')).toBeNull();
  });

  test('endereço aceita S/N e exige bairro', () => {
    expect(validateAddress({ street: 'Rua A', number: 'S/N', neighborhoodId: 'setor-03' })).toEqual({});
    expect(validateAddress({ street: '', number: '', neighborhoodId: '' })).toHaveProperty('neighborhood');
    expect(validateAddress({ street: 'Rua A', number: '1', neighborhoodId: 'outro', otherNeighborhood: '' }))
      .toHaveProperty('otherNeighborhood');
  });

  test('troco menor que o total é recusado', () => {
    expect(validatePayment({ payment: 'cash', changeNeeded: true, changeFor: '50' }, 9100)).toHaveProperty('changeFor');
    expect(validatePayment({ payment: 'cash', changeNeeded: true, changeFor: '100,00' }, 9100)).toEqual({});
    expect(validatePayment({ payment: null }, 9100)).toHaveProperty('payment');
  });

  test('dinheiro: formata e interpreta', () => {
    expect(formatBRL(3100).replace(/\s/g, ' ')).toBe('R$ 31,00');
    expect(parseMoneyInput('R$ 1.200,50')).toBe(120050);
    expect(parseMoneyInput('abc')).toBeNull();
  });
});

describe('buscas', () => {
  test('"setor 3" encontra Setor 03 e não outros setores', () => {
    const found = NEIGHBORHOODS.filter((n) => matchesNeighborhood(n.name, 'setor 3')).map((n) => n.name);
    expect(found).toEqual(['Setor 03']);
    expect(NEIGHBORHOODS.filter((n) => matchesNeighborhood(n.name, 'st. 03')).map((n) => n.name)).toEqual(['Setor 03']);
  });

  test('bairros em ordem alfabética e com mais de 80 opções', () => {
    expect(NEIGHBORHOODS.length).toBeGreaterThan(80);
    expect(matchesNeighborhood('Nova União III', 'uniao 3')).toBe(true);
    expect(matchesNeighborhood('Nova União I', 'uniao 3')).toBe(false);
  });

  test('busca de produto ignora acentos e maiúsculas', () => {
    expect(matchesProduct(getProduct('brabo-duplo'), 'DUPLO')).toBe(true);
    expect(matchesProduct(getProduct('tropical'), 'tropical')).toBe(true);
    expect(matchesProduct(getProduct('especial'), 'rucula')).toBe(true);
  });
});

describe('cidades, maiúsculas e sugestões de rua', () => {
  test('primeira letra maiúscula sem mudar o tamanho do texto', () => {
    expect(capitalizeFirst('alguma observação')).toBe('Alguma observação');
    expect(capitalizeWords('maria da silva')).toBe('Maria da Silva');
    expect(capitalizeWords('rua d')).toBe('Rua D');
    expect(capitalizeWords('josé ji-paraná ')).toBe('José Ji-Paraná ');
    expect(capitalizeWords('rua das flores').length).toBe('rua das flores'.length);
  });

  test('"Rua jucel" sugere Rua Juscelino Kubitschek', () => {
    expect(suggestStreets('Rua jucel', streetsFor('ariquemes'))).toEqual(['Rua Juscelino Kubitschek']);
    expect(suggestStreets('jusc', streetsFor('ariquemes'))).toEqual(expect.arrayContaining(['Avenida Juscelino Kubitschek', 'Rua Juscelino Kubitschek']));
    expect(suggestStreets('av trans', streetsFor('ji-parana'))).toEqual(['Avenida Transcontinental']);
    expect(suggestStreets('r', streetsFor('ariquemes'))).toEqual([]);
  });

  test('bairro precisa ser da cidade do endereço', () => {
    expect(neighborhoodsFor('ji-parana').some((n) => n.name === 'Nova Brasília')).toBe(true);
    expect(validateAddress({ street: 'Rua A', number: '1', neighborhoodId: 'nova-brasilia', cityId: 'ji-parana' })).toEqual({});
    expect(validateAddress({ street: 'Rua A', number: '1', neighborhoodId: 'nova-brasilia', cityId: 'ariquemes' })).toHaveProperty('neighborhood');
    expect(formatAddress({ street: 'Rua A', number: '1', neighborhoodId: 'urupa', cityId: 'ji-parana' })).toBe('Rua A, 1 — Urupá, Ji-Paraná–RO');
  });
});

describe('sugestões da sacola', () => {
  const { cartSuggestions, quickDrinkLine, upgradeLineToCombo } = cartModule;
  const burgerLine = (id, quantity = 1) => ({ productId: id, baseProductId: null, quantity, drink: null, variantId: null, burger: { removed: ['tomate'], sauces: {}, addons: {}, pacoca: null }, note: '' });
  const comboLine = { productId: 'combo-brabo', baseProductId: 'brabo', quantity: 1, drink: 'coca-cola', variantId: null, burger: { removed: [], sauces: {}, addons: {}, pacoca: null }, note: '' };

  test('hambúrguer sozinho sugere virar combo, com economia calculada', () => {
    const [s] = cartSuggestions([burgerLine('brabo')]);
    expect(s.type).toBe('combo');
    expect(s.combo.id).toBe('combo-brabo');
    expect(s.extraCents).toBe(1400);
    expect(s.savingsCents).toBe(400);
  });

  test('virar combo mantém as personalizações', () => {
    const line = upgradeLineToCombo(burgerLine('brabo', 2));
    expect(line).toMatchObject({ productId: 'combo-brabo', baseProductId: 'brabo', drink: 'coca-cola', quantity: 2 });
    expect(line.burger.removed).toEqual(['tomate']);
  });

  test('sem bebida e sem combo possível sugere uma lata por lanche', () => {
    const s = cartSuggestions([burgerLine('diamante-negro', 2), { ...quickDrinkLine('x'), productId: 'fritas', variantId: null }]);
    expect(s[0].type).toBe('drink');
    expect(s[0].quantity).toBe(3);
    expect(s[0].options[0]).toMatchObject({ label: 'Coca-Cola', totalCents: 2400 });
  });

  test('combo já tem bebida; dois combos sugerem porção para dividir', () => {
    expect(cartSuggestions([comboLine])).toEqual([]);
    const s = cartSuggestions([{ ...comboLine, quantity: 2 }, burgerLine('brabo')]);
    expect(s.map((x) => x.type)).toEqual(['side']);
  });

  test('com bebida na sacola não insiste e respeita o que foi dispensado', () => {
    expect(cartSuggestions([burgerLine('diamante-negro'), quickDrinkLine('coca-cola')])).toEqual([]);
    expect(cartSuggestions([burgerLine('brabo')], ['combo'])).toEqual([]);
  });
});

describe('loja aberta/fechada e etapas do pedido', () => {
  const at = (h, m = 0) => new Date(2026, 11, 23, h, m);
  test('horário oficial de Ariquemes (vira a madrugada)', () => {
    const day = (d, h, m = 0) => new Date(2026, 11, d, h, m); // 21/12/2026 = segunda
    expect(storeStatus('ariquemes', day(21, 19))).toMatchObject({ isOpen: true, detail: 'até 1h' });
    expect(storeStatus('ariquemes', day(22, 0, 30))).toMatchObject({ isOpen: true, detail: 'até 1h' });
    expect(storeStatus('ariquemes', day(22, 1, 30))).toMatchObject({ isOpen: false, detail: 'abre hoje às 18h' });
    expect(storeStatus('ariquemes', day(25, 23))).toMatchObject({ isOpen: true, detail: 'até 2h' }); // sexta
    expect(storeStatus('ariquemes', day(26, 1, 30))).toMatchObject({ isOpen: true, detail: 'até 2h' }); // madrugada de sábado
    expect(openingHoursText('ariquemes')).toEqual([
      { days: 'seg a qui', text: '18h às 1h' },
      { days: 'sex a sáb', text: '18h às 2h' },
      { days: 'domingo', text: '18h às 1h' },
    ]);
  });
  test('horário oficial de Ji-Paraná', () => {
    const at = (h, m = 0) => new Date(2026, 11, 23, h, m);
    expect(storeStatus('ji-parana', at(19))).toMatchObject({ isOpen: true, detail: 'até 23h30' });
    expect(storeStatus('ji-parana', at(15))).toMatchObject({ isOpen: false, detail: 'abre hoje às 18h' });
    expect(storeStatus('ji-parana', at(23, 45))).toMatchObject({ isOpen: false, detail: 'abre amanhã às 18h' });
    expect(openingHoursText('ji-parana')).toEqual([{ days: 'seg a dom', text: '18h às 23h30' }]);
  });
  test('etapas de entrega e retirada', () => {
    const { orderStage } = cartModule;
    expect(orderStage({ method: 'delivery' }).stage.label).toBe('Recebido');
    expect(orderStage({ method: 'delivery', stage: 2 }).stage.label).toBe('A caminho');
    expect(orderStage({ method: 'pickup', stage: 9 })).toMatchObject({ isLast: true, index: 3 });
    expect(orderStage({ method: 'pickup', stage: 2 }).stage.label).toBe('Pronto');
  });
});
