import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEMO } from '../data/demoConfig.js';
import { cleanLine, lineIsValid, lineKey } from '../lib/cart.js';
import { local, newId } from '../lib/storage.js';

const CartContext = createContext(null);

function loadLines() {
  const saved = local.read('cart', []);
  if (!Array.isArray(saved)) return [];
  return saved.filter((l) => l && lineIsValid(l)).map((l) => ({ ...cleanLine(l), id: l.id ?? newId('linha') }));
}

export function normalizeCouponCode(raw) {
  return String(raw ?? '').replace(/\s/g, '').toUpperCase();
}

function mergeInto(lines, line) {
  const clean = cleanLine(line);
  const key = lineKey(clean);
  const existing = lines.find((l) => lineKey(l) === key);
  if (!existing) return { lines: [...lines, { ...clean, id: newId('linha') }], merged: false };
  const quantity = Math.min(DEMO.maxLineQty, existing.quantity + clean.quantity);
  return { lines: lines.map((l) => (l.id === existing.id ? { ...l, quantity } : l)), merged: true };
}

export function CartProvider({ children }) {
  const [lines, setLines] = useState(loadLines);
  const [couponCode, setCouponCode] = useState(() => (local.read('coupon', null) === DEMO.coupon.code ? DEMO.coupon.code : null));
  const [pendingCoupon, setPendingCoupon] = useState(() => local.read('couponIntent', false) === true);

  useEffect(() => { local.write('cart', lines); }, [lines]);
  useEffect(() => { local.write('coupon', couponCode); }, [couponCode]);
  useEffect(() => { local.write('couponIntent', pendingCoupon); }, [pendingCoupon]);

  const actions = {
    /** Adiciona (ou soma a uma linha idêntica). Retorna se o cupom pendente foi aplicado. */
    addLine(line) {
      setLines((current) => mergeInto(current, line).lines);
      if (pendingCoupon) {
        setCouponCode(DEMO.coupon.code);
        setPendingCoupon(false);
        return { couponApplied: true };
      }
      return { couponApplied: false };
    },
    updateLine(id, line) {
      setLines((current) => current.map((l) => (l.id === id ? { ...cleanLine(line), id } : l)));
    },
    setQuantity(id, quantity) {
      const q = Math.min(DEMO.maxLineQty, Math.max(DEMO.minLineQty, quantity));
      setLines((current) => current.map((l) => (l.id === id ? { ...l, quantity: q } : l)));
    },
    removeLine(id) {
      const index = lines.findIndex((l) => l.id === id);
      const removed = lines[index] ?? null;
      setLines((current) => current.filter((l) => l.id !== id));
      if (lines.length === 1) setCouponCode(null);
      return { line: removed, index, coupon: couponCode };
    },
    restoreLine({ line, index, coupon }) {
      if (!line) return;
      setLines((current) => {
        const next = [...current];
        next.splice(Math.min(index, next.length), 0, line);
        return next;
      });
      if (coupon) setCouponCode(coupon);
    },
    /** Pedir novamente: substitui ou acrescenta linhas já validadas. */
    addMany(newLines, { replace = false } = {}) {
      setLines((current) => newLines.reduce((acc, l) => mergeInto(acc, l).lines, replace ? [] : current));
      if (replace) setCouponCode(null);
    },
    clear() {
      setLines([]);
      setCouponCode(null);
    },
    applyCoupon(raw) {
      const code = normalizeCouponCode(raw);
      if (!code) return { ok: false, error: 'Digite um código de cupom.' };
      if (code !== DEMO.coupon.code) return { ok: false, error: 'Cupom inválido. Na demonstração, use BRABO10.' };
      setCouponCode(DEMO.coupon.code);
      setPendingCoupon(false);
      return { ok: true };
    },
    removeCoupon() {
      setCouponCode(null);
    },
    /** Perfil > Cupons: aplica agora ou guarda a intenção até o primeiro item. */
    requestCoupon() {
      if (lines.length > 0) {
        setCouponCode(DEMO.coupon.code);
        return { applied: true };
      }
      setPendingCoupon(true);
      return { applied: false };
    },
    cancelPendingCoupon() {
      setPendingCoupon(false);
    },
  };

  const units = lines.reduce((sum, l) => sum + l.quantity, 0);
  // As ações dependem do estado atual; o objeto é recriado a cada render de propósito.
  const value = { lines, units, couponCode, pendingCoupon, ...actions };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart precisa estar dentro de CartProvider');
  return ctx;
}

export function useCartLine(id) {
  const { lines } = useCart();
  return useMemo(() => lines.find((l) => l.id === id) ?? null, [lines, id]);
}
