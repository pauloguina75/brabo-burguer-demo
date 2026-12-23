// Persistência local versionada. Se o navegador bloquear o armazenamento, os dados
// ficam em memória e as escritas retornam false para a interface avisar.
const PREFIX = 'brabo.demo.v1.';
const memory = { local: new Map(), session: new Map() };

function probeArea(kind) {
  if (typeof window === 'undefined') return null;
  try {
    const area = kind === 'session' ? window.sessionStorage : window.localStorage;
    const key = `${PREFIX}__probe`;
    area.setItem(key, '1');
    area.removeItem(key);
    return area;
  } catch {
    return null;
  }
}

const areas = { local: probeArea('local'), session: probeArea('session') };

export const storageAvailable = Boolean(areas.local);

function readFrom(kind, key, fallback) {
  let raw = memory[kind].get(key) ?? null;
  const area = areas[kind];
  if (area) {
    try {
      raw = area.getItem(PREFIX + key) ?? raw;
    } catch {
      /* leitura bloqueada: usa a cópia em memória */
    }
  }
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback; // JSON corrompido volta ao padrão
  }
}

function writeTo(kind, key, value) {
  const raw = JSON.stringify(value);
  memory[kind].set(key, raw);
  const area = areas[kind];
  if (!area) return false;
  try {
    area.setItem(PREFIX + key, raw);
    return true;
  } catch {
    return false; // cota excedida ou bloqueio: dado permanece em memória
  }
}

function removeFrom(kind, key) {
  memory[kind].delete(key);
  try {
    areas[kind]?.removeItem(PREFIX + key);
  } catch {
    /* armazenamento indisponível: nada a remover */
  }
}

export const local = {
  read: (key, fallback) => readFrom('local', key, fallback),
  write: (key, value) => writeTo('local', key, value),
  remove: (key) => removeFrom('local', key),
};

export const session = {
  read: (key, fallback) => readFrom('session', key, fallback),
  write: (key, value) => writeTo('session', key, value),
  remove: (key) => removeFrom('session', key),
};

/** Remove todos os dados da demonstração (perfil, endereços, sacola, cupom, pedidos, rascunho). */
export function clearAllDemoData() {
  memory.local.clear();
  memory.session.clear();
  for (const area of [areas.local, areas.session]) {
    if (!area) continue;
    try {
      Object.keys(area).filter((k) => k.startsWith(PREFIX)).forEach((k) => area.removeItem(k));
    } catch {
      /* armazenamento indisponível */
    }
  }
}

export function newId(prefix = 'id') {
  const random = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}
