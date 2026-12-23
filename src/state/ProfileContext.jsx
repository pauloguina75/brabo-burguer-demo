import { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_CITY_ID, getCity } from '../data/demoConfig.js';
import { clearAllDemoData, local, newId, storageAvailable } from '../lib/storage.js';

// Perfil e endereços só são gravados no dispositivo com o consentimento
// "Salvar meus dados neste dispositivo". Pedidos ficam no histórico local sem dados pessoais,
// a menos que o consentimento esteja ativo no momento do pedido.
const ProfileContext = createContext(null);
const EMPTY_PROFILE = Object.freeze({ name: '', whatsapp: '' });

function loadOrders() {
  const saved = local.read('orders', []);
  return Array.isArray(saved) ? saved.filter((o) => o && typeof o.id === 'string') : [];
}

export function ProfileProvider({ children }) {
  const [consent, setConsentState] = useState(() => local.read('consent', false) === true);
  const [profile, setProfile] = useState(() => (consent ? { ...EMPTY_PROFILE, ...local.read('profile', {}) } : EMPTY_PROFILE));
  const [addresses, setAddresses] = useState(() => {
    const saved = consent ? local.read('addresses', []) : [];
    return Array.isArray(saved) ? saved : [];
  });
  const [orders, setOrders] = useState(loadOrders);
  // Cidade escolhida no cabeçalho: preferência sem dado pessoal, sempre salva.
  const [cityId, setCityId] = useState(() => getCity(local.read('city', DEFAULT_CITY_ID)).id);

  useEffect(() => { local.write('city', cityId); }, [cityId]);

  useEffect(() => { local.write('consent', consent); }, [consent]);
  useEffect(() => {
    if (consent) local.write('profile', profile);
    else local.remove('profile');
  }, [consent, profile]);
  useEffect(() => {
    if (consent) local.write('addresses', addresses);
    else local.remove('addresses');
  }, [consent, addresses]);

  const value = {
    consent,
    cityId,
    city: getCity(cityId),
    setCity(id) {
      setCityId(getCity(id).id);
    },
    profile,
    addresses,
    orders,
    favoriteAddress: addresses.find((a) => a.favorite) ?? addresses[0] ?? null,
    /** Endereços salvos da cidade atual (os antigos, sem cidade, são de Ariquemes). */
    cityAddresses: addresses.filter((a) => (a.cityId || DEFAULT_CITY_ID) === cityId),
    /** Desligar o consentimento apaga perfil e endereços deste dispositivo. */
    setConsent(next) {
      setConsentState(Boolean(next));
      if (!next) {
        setProfile(EMPTY_PROFILE);
        setAddresses([]);
      }
    },
    saveProfile(next) {
      setProfile({ name: next.name.trim(), whatsapp: next.whatsapp });
    },
    addAddress(address) {
      const id = newId('end');
      setAddresses((list) => [...list, { ...address, id, favorite: list.length === 0 }]);
      return id;
    },
    updateAddress(id, address) {
      setAddresses((list) => list.map((a) => (a.id === id ? { ...a, ...address, id } : a)));
    },
    removeAddress(id) {
      setAddresses((list) => {
        const next = list.filter((a) => a.id !== id);
        if (next.length && !next.some((a) => a.favorite)) return next.map((a, i) => ({ ...a, favorite: i === 0 }));
        return next;
      });
    },
    setFavorite(id) {
      setAddresses((list) => list.map((a) => ({ ...a, favorite: a.id === id })));
    },
    /** Grava um pedido local com número DEMO-xxxx. */
    placeOrder(orderData) {
      const seq = (local.read('orderSeq', 0) || 0) + 1;
      const order = { ...orderData, id: `DEMO-${String(seq).padStart(4, '0')}` };
      const next = [order, ...orders];
      const saved = local.write('orders', next);
      if (!saved && storageAvailable) {
        return { ok: false, error: 'Não foi possível gravar o pedido no dispositivo. Libere espaço e tente novamente.' };
      }
      local.write('orderSeq', seq);
      setOrders(next);
      return { ok: true, order, persisted: saved };
    },
    /** Muda a etapa simulada do pedido (acompanhamento da demonstração). */
    setOrderStage(id, stage) {
      setOrders((list) => {
        const next = list.map((o) => (o.id === id ? { ...o, stage } : o));
        local.write('orders', next);
        return next;
      });
    },
    getOrder(id) {
      return orders.find((o) => o.id === id) ?? null;
    },
    /** Apaga todos os dados locais da demonstração e volta ao início. */
    resetDemo() {
      clearAllDemoData();
      window.location.hash = '#/';
      window.location.reload();
    },
  };
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile precisa estar dentro de ProfileProvider');
  return ctx;
}
