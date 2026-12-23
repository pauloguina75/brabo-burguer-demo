import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState, FieldError, QuantityStepper, transformTyped } from '../components/Controls.jsx';
import { Icon } from '../components/Icon.jsx';
import { AppHeader, ClosedNotice, Screen } from '../components/Layout.jsx';
import { TotalsTable } from '../components/OrderSummary.jsx';
import { ProductImage } from '../components/ProductCard.jsx';
import { useToast } from '../components/Toast.jsx';
import { ASSETS } from '../data/assets.js';
import { getProduct } from '../data/catalog.js';
import { DEMO } from '../data/demoConfig.js';
import {
  cartSuggestions, computeTotals, describeLine, lineTotalCents, quickDrinkLine, upgradeLineToCombo,
} from '../lib/cart.js';
import { session } from '../lib/storage.js';
import { formatBRL } from '../lib/money.js';
import { useCart } from '../state/CartContext.jsx';
import { useCheckout } from '../state/CheckoutContext.jsx';

function CartLine({ line }) {
  const cart = useCart();
  const toast = useToast();
  const product = getProduct(line.productId);
  const { name, details } = describeLine(line);
  const editTo = `/produto/${line.baseProductId ?? line.productId}?editar=${line.id}`;

  const handleRemove = () => {
    const snapshot = cart.removeLine(line.id);
    toast.show({
      message: `${name} removido da sacola.`,
      actionLabel: 'Desfazer',
      onAction: () => cart.restoreLine(snapshot),
      duration: 5000,
    });
  };

  return (
    <li className="cart-line">
      <ProductImage product={product} className="cart-line-img" />
      <div className="cart-line-body">
        <div className="cart-line-head">
          <h3>{name}</h3>
          <span className="cart-line-price">{formatBRL(lineTotalCents(line))}</span>
        </div>
        {details.map((d) => <p key={d} className="cart-line-detail">{d}</p>)}
        <div className="cart-line-actions">
          <Link to={editTo} className="link-gold"><Icon name="pencil" size={16} /> Editar</Link>
          <QuantityStepper
            size="sm"
            label={`quantidade de ${name}`}
            value={line.quantity}
            min={DEMO.minLineQty}
            max={DEMO.maxLineQty}
            onChange={(q) => cart.setQuantity(line.id, q)}
            onBelowMin={handleRemove}
          />
        </div>
      </div>
    </li>
  );
}

/** Nome do primeiro lanche da sacola, para a sugestão falar com o cliente. */
function mainName(lines) {
  const main = lines.map((l) => getProduct(l.baseProductId ?? l.productId)).find((p) => p?.kind === 'burger');
  return main?.name ?? 'Brabo';
}

function SuggestionCard({ icon, image, title, text, onDismiss, children }) {
  return (
    <section className="nudge" aria-label={title}>
      <div className="nudge-head">
        {image
          ? <img src={image} alt="" width="64" height="64" className="nudge-img" loading="lazy" />
          : <span className="nudge-icon"><Icon name={icon} size={26} /></span>}
        <div className="nudge-copy">
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
        <button type="button" className="icon-btn nudge-close" onClick={onDismiss} aria-label="Agora não">
          <Icon name="close" size={18} />
        </button>
      </div>
      {children}
    </section>
  );
}

function CartSuggestions() {
  const cart = useCart();
  const toast = useToast();
  const [dismissed, setDismissed] = useState(() => session.read('nudgesDismissed', []));
  const suggestions = cartSuggestions(cart.lines, dismissed);
  if (suggestions.length === 0) return null;

  const dismiss = (id) => {
    const next = [...dismissed, id];
    setDismissed(next);
    session.write('nudgesDismissed', next);
  };
  const add = (line, message) => {
    cart.addLine(line);
    toast.show({ message, tone: 'success' });
  };
  const name = mainName(cart.lines);

  return (
    <div className="nudges">
      {suggestions.map((s) => {
        if (s.type === 'combo') {
          const upgrade = () => {
            cart.updateLine(s.line.id, upgradeLineToCombo(s.line));
            toast.show({ message: `Virou ${s.combo.name}! Refri: Coca-Cola — toque em Editar para trocar.`, tone: 'success', duration: 5000 });
          };
          return (
            <SuggestionCard
              key={s.id}
              image={ASSETS.upgradeCombo}
              title="Vira combo, vai!"
              text={`Seu ${s.burgerProduct.name} com batata e refri lata por + ${formatBRL(s.extraCents)}${s.savingsCents > 0 ? ` — economia de ${formatBRL(s.savingsCents)} sobre comprar separado` : ''}.`}
              onDismiss={() => dismiss(s.id)}
            >
              <button type="button" className="btn btn-primary btn-block nudge-cta" onClick={upgrade}>
                <Icon name="combo" size={20} /> Virar combo · + {formatBRL(s.extraCents * s.line.quantity)}
              </button>
            </SuggestionCard>
          );
        }
        if (s.type === 'drink') {
          return (
            <SuggestionCard
              key={s.id}
              icon="drink"
              title={`Vai encarar o ${name} a seco?`}
              text={s.quantity > 1 ? `Uma lata gelada pra cada um (${s.quantity}×) desce redondo com hambúrguer na brasa.` : 'Hambúrguer na brasa pede uma bebida bem gelada.'}
              onDismiss={() => dismiss(s.id)}
            >
              <div className="nudge-options">
                {s.options.map((o) => (
                  <button
                    key={o.variantId}
                    type="button"
                    className="nudge-chip"
                    onClick={() => add(quickDrinkLine(o.variantId, o.quantity), `${o.quantity}× ${o.label} adicionado à sacola`)}
                  >
                    <Icon name="plus" size={16} />
                    <span>{o.quantity > 1 ? `${o.quantity}× ` : ''}{o.label}</span>
                    <strong>{formatBRL(o.totalCents)}</strong>
                  </button>
                ))}
              </div>
              <Link to="/cardapio?categoria=bebidas" className="nudge-more">Ver todas as bebidas <Icon name="back" size={16} className="flip" /></Link>
            </SuggestionCard>
          );
        }
        return (
          <SuggestionCard
            key={s.id}
            icon="fries"
            title="Bora dividir uma porção?"
            text="Pra galera beliscar junto com os lanches."
            onDismiss={() => dismiss(s.id)}
          >
            <div className="nudge-options">
              {s.options.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="nudge-chip"
                  onClick={() => add({ productId: p.id, baseProductId: null, quantity: 1, drink: null, variantId: null, burger: null, note: '' }, `${p.name} adicionada à sacola`)}
                >
                  <Icon name="plus" size={16} />
                  <span>{p.name}</span>
                  <strong>{formatBRL(p.priceCents)}</strong>
                </button>
              ))}
            </div>
            <Link to="/cardapio?categoria=porcoes" className="nudge-more">Ver todas as porções <Icon name="back" size={16} className="flip" /></Link>
          </SuggestionCard>
        );
      })}
    </div>
  );
}

function CouponBox() {
  const cart = useCart();
  const [code, setCode] = useState('');
  const [error, setError] = useState(null);

  if (cart.couponCode) {
    return (
      <div className="coupon-applied">
        <Icon name="ticket" size={22} />
        <span><strong>{cart.couponCode}</strong> aplicado · {DEMO.coupon.percent}% de desconto nos produtos</span>
        <button type="button" className="link-gold" onClick={cart.removeCoupon}>Remover</button>
      </div>
    );
  }
  const handleApply = (e) => {
    e.preventDefault();
    const result = cart.applyCoupon(code);
    setError(result.ok ? null : result.error);
    if (result.ok) setCode('');
  };
  return (
    <form className="coupon-form" onSubmit={handleApply} noValidate>
      <label htmlFor="cupom" className="coupon-label"><Icon name="ticket" size={20} /> Cupom de desconto</label>
      <div className="coupon-row">
        <input
          id="cupom"
          className={`input ${error ? 'is-invalid' : ''}`}
          placeholder="Digite o cupom"
          value={code}
          onChange={(e) => setCode(transformTyped(e, (v) => v.toLocaleUpperCase('pt-BR')))}
          autoCapitalize="characters"
          autoComplete="off"
        />
        <button type="submit" className="btn btn-secondary">Aplicar</button>
      </div>
      <FieldError message={error} />
    </form>
  );
}

export default function Cart() {
  const cart = useCart();
  const { draft } = useCheckout();
  const navigate = useNavigate();
  const totals = computeTotals(cart.lines, { couponCode: cart.couponCode, method: draft.method });

  if (cart.lines.length === 0) {
    return (
      <Screen nav width="narrow" header={<AppHeader variant="back" title="Minha sacola" showBag={false} />}>
        <EmptyState
          icon="bag"
          title="Sua sacola está vazia"
          text="Escolha o seu Brabo para começar."
          actionLabel="Ver cardápio"
          actionTo="/cardapio"
        />
        {cart.pendingCoupon && <p className="section-hint center">O cupom BRABO10 será aplicado quando você adicionar o primeiro item.</p>}
      </Screen>
    );
  }

  const actionBar = (
    <button type="button" className="btn btn-primary btn-grow" onClick={() => navigate('/checkout?etapa=recebimento')}>
      <span>Continuar</span><span className="btn-price">{formatBRL(totals.total)}</span>
    </button>
  );

  return (
    <Screen width="narrow" header={<AppHeader variant="back" title="Minha sacola" showBag={false} />} actionBar={actionBar}>
      <ClosedNotice />
      <ul className="cart-lines">
        {cart.lines.map((l) => <CartLine key={l.id} line={l} />)}
      </ul>
      <CartSuggestions />
      <Link to="/cardapio" className="add-more"><Icon name="plus" size={20} /> Adicionar mais itens</Link>
      <CouponBox />
      <section className="card totals-card" aria-label="Valores">
        <TotalsTable totals={totals} method={draft.method} />
        {draft.method === 'delivery' && <p className="section-hint">Taxa de entrega demonstrativa. Retirada no balcão é grátis.</p>}
      </section>
    </Screen>
  );
}
