import { OTHER_NEIGHBORHOOD_ID, addressCityId, getNeighborhood } from '../data/neighborhoods.js';
import { parseMoneyInput } from './money.js';

// ---------- Maiúsculas automáticas (não altera o tamanho do texto, então o cursor não pula) ----------
const PARTICLES = new Set(['da', 'de', 'do', 'das', 'dos', 'e', 'di', 'du']);

function upperFirstLetter(word) {
  return word.replace(/(^|-)(\p{L})/gu, (_, sep, letter) => sep + letter.toLocaleUpperCase('pt-BR'));
}

/** "alguma observação" → "Alguma observação" */
export function capitalizeFirst(value) {
  return String(value ?? '').replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase('pt-BR'));
}

/** "rua das flores" → "Rua das Flores" (partículas só ficam minúsculas depois de completas). */
export function capitalizeWords(value) {
  const text = String(value ?? '');
  return text.replace(/\S+/g, (word, offset) => {
    const complete = offset + word.length < text.length;
    if (offset > 0 && complete && PARTICLES.has(word.toLocaleLowerCase('pt-BR'))) return word.toLocaleLowerCase('pt-BR');
    return upperFirstLetter(word);
  });
}

export function onlyDigits(value) {
  return String(value ?? '').replace(/\D/g, '');
}

/** Normaliza WhatsApp digitado ou colado (aceita +55, espaços, parênteses e hífens). */
export function normalizeWhatsapp(raw) {
  let digits = onlyDigits(raw);
  const hasCountryCode = digits.startsWith('55')
    && (digits.length === 13 || (digits.length === 12 && String(raw).includes('+')));
  if (hasCountryCode) digits = digits.slice(2);
  return digits.slice(0, 11);
}

/** Máscara progressiva: (69) 99999-9999 */
export function formatWhatsapp(digits) {
  const d = onlyDigits(digits).slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function validateWhatsapp(digits) {
  const d = onlyDigits(digits);
  if (!d) return 'Informe seu WhatsApp.';
  if (d.length !== 11 || d[0] === '0' || d[2] !== '9') {
    return 'Informe um celular com DDD (11 dígitos), ex.: (69) 99999-9999.';
  }
  return null;
}

export function validateName(name) {
  const parts = String(name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Informe seu nome completo.';
  if (parts.length < 2) return 'Informe nome e sobrenome.';
  return null;
}

const NUMBER_PATTERN = /^(s\s*\/?\s*n|\d+[a-z0-9 -]{0,6})$/i;

export function validateAddress(address) {
  const errors = {};
  const street = String(address?.street ?? '').trim();
  const number = String(address?.number ?? '').trim();
  if (street.length < 2) errors.street = 'Informe a rua.';
  if (!number) errors.number = 'Informe o número ou S/N.';
  else if (!NUMBER_PATTERN.test(number)) errors.number = 'Use números (ex.: 123, 45A) ou S/N.';
  const id = address?.neighborhoodId;
  if (!id) errors.neighborhood = 'Selecione o bairro.';
  else if (id === OTHER_NEIGHBORHOOD_ID) {
    if (String(address?.otherNeighborhood ?? '').trim().length < 2) errors.otherNeighborhood = 'Informe o nome do bairro.';
  } else if (!getNeighborhood(id, addressCityId(address))) errors.neighborhood = 'Selecione um bairro da lista.';
  return errors;
}

export function validateReceiving(draft) {
  const errors = {};
  const nameError = validateName(draft.name);
  if (nameError) errors.name = nameError;
  const phoneError = validateWhatsapp(draft.whatsapp);
  if (phoneError) errors.whatsapp = phoneError;
  if (draft.method === 'delivery') Object.assign(errors, validateAddress(draft.address));
  return errors;
}

export function validatePayment(draft, totalCents) {
  const errors = {};
  if (!['pix', 'card', 'cash'].includes(draft.payment)) {
    errors.payment = 'Escolha uma forma de pagamento.';
    return errors;
  }
  if (draft.payment === 'cash') {
    if (draft.changeNeeded == null) errors.changeNeeded = 'Informe se precisa de troco.';
    else if (draft.changeNeeded) {
      const cents = parseMoneyInput(draft.changeFor);
      if (cents == null) errors.changeFor = 'Informe o valor para troco, ex.: 100,00.';
      else if (cents < totalCents) errors.changeFor = 'O valor para troco deve ser igual ou maior que o total.';
    }
  }
  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
