// Parâmetros da demonstração. Taxa, prazo e cupom são ilustrativos, não condições comerciais reais.
export const DEMO = Object.freeze({
  deliveryFeeCents: 800,
  deliveryEta: '25–40 min',
  storeName: 'Brabo Burguer',
  storeAddress: 'Av. Tancredo Neves, 2955 — Setor 03, Ariquemes–RO',
  city: 'Ariquemes',
  uf: 'RO',
  coupon: Object.freeze({ code: 'BRABO10', percent: 10 }),
  maxSaucesPerBurger: 2,
  maxAddonPerBurger: 3,
  minLineQty: 1,
  maxLineQty: 20,
  noteMaxLength: 150,
  confirmDelayMs: 1600,
  cityChangeLoaderMs: 2000,
  reorderLoaderMs: 1200,
  splashLoaderMs: 1400,
  menuSource: 'Cardápio público do Brabo Burguer no WhatsMenu, consultado em 23/12/2026',
  notice: 'Demonstração — pedidos e pagamentos simulados',
});

// ---------- Lojas (dados públicos, consultados em 23/12/2026) ----------
// Ariquemes: site oficial braboburguer.com + horário do cardápio no WhatsMenu.
// Ji-Paraná: cardápio oficial no MenuDino (braboburguerjipa.menudino.com), ligado pelo site oficial.
// Horário: por dia da semana (0 = domingo), intervalos do próprio dia, exatamente como publicados.
const ALL_WEEK = (intervals) => Object.freeze(Array.from({ length: 7 }, () => intervals));
const ARIQUEMES_HOURS = Object.freeze([
  [['00:00', '01:59'], ['18:00', '23:59']], // domingo
  [['00:00', '00:59'], ['18:00', '23:59']], // segunda
  [['00:00', '00:59'], ['18:00', '23:59']], // terça
  [['00:00', '00:59'], ['18:00', '23:59']], // quarta
  [['00:00', '00:59'], ['18:00', '23:59']], // quinta
  [['00:00', '00:59'], ['18:00', '23:59']], // sexta
  [['00:00', '01:59'], ['18:00', '23:59']], // sábado
]);

export const CITIES = Object.freeze([
  Object.freeze({
    id: 'ariquemes',
    name: 'Ariquemes',
    uf: 'RO',
    storeAddress: DEMO.storeAddress,
    phone: '(69) 99307-6801',
    instagram: 'burguer.brabo',
    hours: ARIQUEMES_HOURS,
    deliveryInfo: null,
    hoursSource: 'Cardápio do Brabo Burguer Ariquemes no WhatsMenu',
  }),
  Object.freeze({
    id: 'ji-parana',
    name: 'Ji-Paraná',
    uf: 'RO',
    storeAddress: 'Av. Cloves Arraes Chaves, 775 — Urupá, Ji-Paraná–RO (próximo ao Bar Bigode)',
    phone: '(69) 99361-4878',
    instagram: 'braboburguerjipa',
    hours: ALL_WEEK([['18:00', '23:30']]),
    deliveryInfo: 'Entrega de R$ 8 a R$ 20 conforme o bairro · 15–75 min · pedido mínimo R$ 25',
    hoursSource: 'Cardápio do Brabo Burguer Ji-Paraná no MenuDino',
  }),
]);

export const DEFAULT_CITY_ID = CITIES[0].id;
export const BRAND_EMAIL = 'braboburguer.ro@gmail.com';

export function getCity(id) {
  return CITIES.find((c) => c.id === id) ?? CITIES[0];
}

/** Endereço da loja da cidade. */
export function storeAddressFor(cityId) {
  return getCity(cityId).storeAddress;
}

// ---------- Aberto / fechado ----------
const WEEKDAYS = Object.freeze(['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']);
const DAY_MINUTES = 24 * 60;

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
/** Intervalo publicado "18:00 até 23:59" = aberto de 18:00 até 00:00 (fim exclusivo). */
const toRange = ([from, to]) => {
  const end = toMinutes(to);
  return [toMinutes(from), end % 60 === 59 ? end + 1 : end];
};
const formatMinutes = (minutes) => {
  const total = ((minutes % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, '0')}`;
};

/** Intervalos absolutos (minutos a partir do domingo 00:00 desta semana) por 2 semanas, já unidos. */
function weeklyRanges(hours) {
  const ranges = [];
  for (let day = 0; day < 14; day += 1) {
    for (const interval of hours[day % 7]) {
      const [a, b] = toRange(interval);
      ranges.push([day * DAY_MINUTES + a, day * DAY_MINUTES + b]);
    }
  }
  ranges.sort((x, y) => x[0] - y[0]);
  return ranges.reduce((merged, r) => {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([...r]);
    return merged;
  }, []);
}

/**
 * Situação da loja da cidade num instante.
 * @param {string} [cityId]
 * @param {Date} [now]
 * @returns {{ isOpen: boolean, label: string, detail: string }}
 */
export function storeStatus(cityId = DEFAULT_CITY_ID, now = new Date()) {
  const ranges = weeklyRanges(getCity(cityId).hours);
  const t = now.getDay() * DAY_MINUTES + now.getHours() * 60 + now.getMinutes();
  const current = ranges.find(([a, b]) => t >= a && t < b);
  if (current) return { isOpen: true, label: 'Aberto agora', detail: `até ${formatMinutes(current[1])}` };
  const next = ranges.find(([a]) => a > t);
  if (!next) return { isOpen: false, label: 'Fechado', detail: 'abre em breve' };
  const dayDiff = Math.floor(next[0] / DAY_MINUTES) - now.getDay();
  const when = dayDiff === 0 ? 'hoje' : dayDiff === 1 ? 'amanhã' : WEEKDAYS[Math.floor(next[0] / DAY_MINUTES) % 7];
  return { isOpen: false, label: 'Fechado', detail: `abre ${when} às ${formatMinutes(next[0])}` };
}

/** Horário em texto para a tela de ajuda: [{ days, text }]. */
export function openingHoursText(cityId) {
  const city = getCity(cityId);
  const describe = (day) => {
    const evening = city.hours[day].find(([from]) => from !== '00:00');
    if (!evening) return 'Fechado';
    const start = toMinutes(evening[0]);
    const [, end] = toRange(evening);
    const after = city.hours[(day + 1) % 7].find(([from]) => from === '00:00');
    const close = end === DAY_MINUTES && after ? toRange(after)[1] : end;
    return `${formatMinutes(start)} às ${formatMinutes(close)}`;
  };
  const rows = [];
  [1, 2, 3, 4, 5, 6, 0].forEach((day) => {
    const text = describe(day);
    const last = rows[rows.length - 1];
    if (last && last.text === text) last.days.push(day);
    else rows.push({ days: [day], text });
  });
  const short = (d) => WEEKDAYS[d].slice(0, 3);
  return rows.map(({ days, text }) => ({
    days: days.length === 1 ? WEEKDAYS[days[0]] : `${short(days[0])} a ${short(days[days.length - 1])}`,
    text,
  }));
}
