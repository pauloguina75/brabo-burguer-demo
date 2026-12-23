import { createContext, useContext, useEffect, useState } from 'react';
import { session } from '../lib/storage.js';
import { useProfile } from './ProfileContext.jsx';

// Rascunho do checkout: fica apenas na sessão da aba (sessionStorage), nunca no localStorage.
const CheckoutContext = createContext(null);

export const EMPTY_ADDRESS = Object.freeze({ street: '', number: '', neighborhoodId: '', otherNeighborhood: '', cityId: null });

const EMPTY_DRAFT = Object.freeze({
  method: 'delivery',
  name: '',
  whatsapp: '',
  address: EMPTY_ADDRESS,
  payment: null,
  changeNeeded: null,
  changeFor: '',
  saveData: false,
});

function loadDraft() {
  const saved = session.read('checkout', null);
  if (!saved || typeof saved !== 'object') return EMPTY_DRAFT;
  return { ...EMPTY_DRAFT, ...saved, address: { ...EMPTY_ADDRESS, ...(saved.address ?? {}) } };
}

export function CheckoutProvider({ children }) {
  const [draft, setDraft] = useState(loadDraft);
  const { cityId } = useProfile();

  useEffect(() => { session.write('checkout', draft); }, [draft]);

  // O endereço do rascunho segue a cidade escolhida; ao trocar de cidade o bairro é limpo.
  useEffect(() => {
    setDraft((d) => {
      if (d.address.cityId === cityId) return d;
      const keepNeighborhood = !d.address.cityId;
      return {
        ...d,
        address: { ...d.address, cityId, ...(keepNeighborhood ? {} : { neighborhoodId: '', otherNeighborhood: '' }) },
      };
    });
  }, [cityId]);

  const value = {
    draft,
    update(patch) {
      setDraft((d) => ({ ...d, ...patch }));
    },
    updateAddress(patch) {
      setDraft((d) => ({ ...d, address: { ...d.address, ...patch } }));
    },
    /** Após confirmar: limpa pagamento e troco, mantém modalidade. */
    finish() {
      setDraft((d) => ({ ...EMPTY_DRAFT, method: d.method }));
    },
    reset() {
      setDraft(EMPTY_DRAFT);
    },
  };
  return <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>;
}

export function useCheckout() {
  const ctx = useContext(CheckoutContext);
  if (!ctx) throw new Error('useCheckout precisa estar dentro de CheckoutProvider');
  return ctx;
}
