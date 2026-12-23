import { getCategory } from '../data/catalog.js';

export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const ROMAN = { i: '1', ii: '2', iii: '3', iv: '4' };

function tokenize(value) {
  return normalizeText(value)
    .replace(/\bst\.?(?=[\s\d]|$)/g, 'setor ')
    .replace(/([a-z])(\d)/g, '$1 $2')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((t) => (/^\d+$/.test(t) ? String(Number.parseInt(t, 10)) : ROMAN[t] ?? t));
}

/**
 * "setor 3" e "st 3" encontram "Setor 03". Números precisam coincidir exatamente e
 * palavras casam pelo início, para não misturar bairros distintos.
 */
export function matchesNeighborhood(name, query) {
  const q = tokenize(query);
  if (q.length === 0) return true;
  const n = tokenize(name);
  return q.every((qt) => (/^\d+$/.test(qt) ? n.includes(qt) : n.some((nt) => nt.startsWith(qt))));
}

// ---------- Sugestão de logradouro ----------
const STREET_TYPES = { rua: 'rua', r: 'rua', av: 'avenida', avenida: 'avenida', travessa: 'travessa', tv: 'travessa', trav: 'travessa', alameda: 'alameda', al: 'alameda' };

/** Aproxima grafias parecidas: "Jucelino" encontra "Juscelino", "Kubtscheck" encontra "Kubitschek". */
function phonetic(word) {
  return word
    .replace(/sc(?=[ei]|$)/g, 'c')
    .replace(/ç/g, 's')
    .replace(/k/g, 'c')
    .replace(/y/g, 'i')
    .replace(/w/g, 'v')
    .replace(/z/g, 's')
    .replace(/h/g, '')
    .replace(/(.)\1+/g, '$1');
}

function streetWords(value) {
  return normalizeText(value).split(/[^a-z0-9]+/).filter(Boolean);
}

/**
 * Sugere logradouros enquanto o cliente digita ("Rua jucel" → "Rua Juscelino Kubitschek").
 * @param {string} query @param {string[]} streets @param {number} [limit]
 */
export function suggestStreets(query, streets, limit = 6) {
  let words = streetWords(query);
  const typeHint = STREET_TYPES[words[0]] ?? null;
  if (typeHint) words = words.slice(1);
  if (words.length === 0 || words.join('').length < 2) return [];
  const wanted = words.map(phonetic);
  const typed = normalizeText(query);
  const matches = streets.filter((street) => {
    if (normalizeText(street) === typed) return false;
    const [type, ...nameWords] = streetWords(street);
    const name = nameWords.map(phonetic);
    if (typeHint && type !== typeHint) return false;
    return wanted.every((w) => name.some((n) => n.startsWith(w)));
  });
  return [...new Set(matches)].slice(0, limit);
}

/** Busca sem acento/caixa em nome, descrição e categoria. */
export function matchesProduct(product, query) {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = normalizeText([product.name, product.description, getCategory(product.category)?.label].join(' '));
  return words.every((w) => haystack.includes(w));
}
