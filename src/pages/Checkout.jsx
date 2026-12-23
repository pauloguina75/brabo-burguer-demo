import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AddressFields } from '../components/AddressFields.jsx';
import { FieldError, transformTyped } from '../components/Controls.jsx';
import { Icon } from '../components/Icon.jsx';
import { AppHeader, ClosedNotice, Screen } from '../components/Layout.jsx';
import { OrderSummary } from '../components/OrderSummary.jsx';
import { useLoader, useToast } from '../components/Toast.jsx';
import { DEMO, storeAddressFor } from '../data/demoConfig.js';
import { formatAddress } from '../data/neighborhoods.js';
import { PAYMENT_LABELS, buildOrderItems, computeTotals } from '../lib/cart.js';
import { formatBRL, parseMoneyInput } from '../lib/money.js';
import {
  capitalizeWords, formatWhatsapp, hasErrors, normalizeWhatsapp, validatePayment, validateReceiving,
} from '../lib/validation.js';
import { useCart } from '../state/CartContext.jsx';
import { EMPTY_ADDRESS, useCheckout } from '../state/CheckoutContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';

const STEPS = [
  { id: 'recebimento', label: 'Recebimento' },
  { id: 'pagamento', label: 'Pagamento' },
];

function Steps({ current }) {
  const index = STEPS.findIndex((s) => s.id === current);
  return (
    <ol className="steps" aria-label={`Etapa ${index + 1} de ${STEPS.length}`}>
      {STEPS.map((s, i) => (
        <li key={s.id} className={i < index ? 'is-done' : i === index ? 'is-current' : ''} aria-current={i === index ? 'step' : undefined}>
          <span className="step-dot">{i < index ? <Icon name="check" size={16} strokeWidth={2.6} /> : i + 1}</span>
          <span>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

function sameAddress(a, b) {
  const norm = (x) => [x.street, x.number, x.neighborhoodId, x.otherNeighborhood].map((v) => String(v ?? '').trim().toLowerCase()).join('|');
  return norm(a) === norm(b);
}

function focusFirstInvalid() {
  requestAnimationFrame(() => {
    const el = document.querySelector('[aria-invalid="true"]');
    el?.focus();
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

function ReceivingStep({ draft, update, updateAddress, showErrors, profile }) {
  const errors = showErrors ? validateReceiving(draft) : {};
  const isDelivery = draft.method === 'delivery';
  return (
    <>
      <fieldset className="option-section">
        <legend className="section-title">Como deseja receber?</legend>
        <div className="segmented">
          <label className={`segment ${isDelivery ? 'is-selected' : ''}`}>
            <input type="radio" name="metodo" checked={isDelivery} onChange={() => update({ method: 'delivery' })} />
            <Icon name="moto" size={26} />
            <span><strong>Entrega</strong><small>{formatBRL(DEMO.deliveryFeeCents)} · {DEMO.deliveryEta}</small></span>
          </label>
          <label className={`segment ${!isDelivery ? 'is-selected' : ''}`}>
            <input type="radio" name="metodo" checked={!isDelivery} onChange={() => update({ method: 'pickup' })} />
            <Icon name="store" size={26} />
            <span><strong>Retirada</strong><small>Grátis · no balcão</small></span>
          </label>
        </div>
      </fieldset>

      <section className="option-section">
        <h2 className="section-title">Seus dados</h2>
        <div className="field">
          <label htmlFor="nome">Nome completo</label>
          <input
            id="nome"
            className={`input ${errors.name ? 'is-invalid' : ''}`}
            autoComplete="name"
            placeholder="Nome e sobrenome"
            value={draft.name}
            autoCapitalize="words"
            onChange={(e) => update({ name: transformTyped(e, capitalizeWords) })}
            aria-invalid={Boolean(errors.name)}
          />
          <FieldError message={errors.name} />
        </div>
        <div className="field">
          <label htmlFor="whatsapp">WhatsApp</label>
          <input
            id="whatsapp"
            className={`input ${errors.whatsapp ? 'is-invalid' : ''}`}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="(69) 99999-9999"
            value={formatWhatsapp(draft.whatsapp)}
            onChange={(e) => update({ whatsapp: normalizeWhatsapp(e.target.value) })}
            aria-invalid={Boolean(errors.whatsapp)}
          />
          <FieldError message={errors.whatsapp} />
        </div>
      </section>

      {isDelivery
        ? (
          <section className="option-section">
            <h2 className="section-title">Endereço de entrega</h2>
            {profile.cityAddresses.length > 0 && (
              <div className="saved-addresses" role="group" aria-label="Endereços salvos">
                {profile.cityAddresses.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className={`chip ${sameAddress(a, draft.address) ? 'is-selected' : ''}`}
                    onClick={() => update({ address: { ...EMPTY_ADDRESS, ...a, cityId: profile.cityId } })}
                  >
                    {a.favorite && <Icon name="star" size={14} />} {a.street}, {a.number}
                  </button>
                ))}
              </div>
            )}
            <AddressFields value={draft.address} onChange={updateAddress} errors={errors} />
          </section>
        )
        : (
          <section className="card pickup-card">
            <Icon name="store" size={24} />
            <div>
              <strong>Retirar no balcão</strong>
              <p>{storeAddressFor(profile.cityId)}</p>
            </div>
          </section>
        )}

      <label className="consent">
        <input type="checkbox" checked={draft.saveData} onChange={(e) => update({ saveData: e.target.checked })} />
        <span className="check-box" aria-hidden="true">{draft.saveData && <Icon name="check" size={16} strokeWidth={2.4} />}</span>
        <span>
          <strong>Salvar meus dados neste dispositivo</strong>
          <small>Nome, WhatsApp e endereço ficam só neste navegador para os próximos pedidos.</small>
        </span>
      </label>
    </>
  );
}

function PaymentStep({ draft, update, showErrors, totals, items, onEdit, storeAddress }) {
  const errors = showErrors ? validatePayment(draft, totals.total) : {};
  const changeCents = parseMoneyInput(draft.changeFor);
  const options = [
    { id: 'pix', icon: 'pix', label: 'Pix', hint: 'Simulado: nenhum QR Code ou cobrança real é gerado.' },
    { id: 'card', icon: 'card', label: draft.method === 'pickup' ? 'Cartão na retirada' : 'Cartão na entrega', hint: 'Crédito ou débito na maquininha.' },
    { id: 'cash', icon: 'cash', label: 'Dinheiro', hint: 'Informe se precisa de troco.' },
  ];
  return (
    <>
      <OrderSummary items={items} totals={totals} method={draft.method} />

      <section className="card recap-card">
        <div>
          <span className="recap-label">{draft.method === 'pickup' ? 'Retirada' : 'Entrega'}</span>
          <strong>{draft.name.trim()}</strong>
          <p>{formatWhatsapp(draft.whatsapp)}</p>
          <p>{draft.method === 'pickup' ? storeAddress : formatAddress(draft.address)}</p>
        </div>
        <button type="button" className="link-gold" onClick={onEdit}>Alterar</button>
      </section>

      <fieldset className={`option-section ${errors.payment ? 'has-error' : ''}`}>
        <legend className="section-title">Forma de pagamento</legend>
        <div className="pay-list">
          {options.map((o) => (
            <label key={o.id} className={`pay-option ${draft.payment === o.id ? 'is-selected' : ''}`}>
              <input
                type="radio"
                name="pagamento"
                checked={draft.payment === o.id}
                onChange={() => update({ payment: o.id })}
                aria-invalid={Boolean(errors.payment)}
              />
              <span className="pay-icon"><Icon name={o.icon} size={24} /></span>
              <span className="pay-text"><strong>{o.label}</strong><small>{o.hint}</small></span>
              <span className="radio-dot" aria-hidden="true" />
            </label>
          ))}
        </div>
        <FieldError message={errors.payment} />
      </fieldset>

      {draft.payment === 'cash' && (
        <fieldset className="option-section">
          <legend className="section-title">Precisa de troco?</legend>
          <div className="segmented segmented-sm">
            {[{ v: false, l: 'Não' }, { v: true, l: 'Sim' }].map((o) => (
              <label key={o.l} className={`segment ${draft.changeNeeded === o.v ? 'is-selected' : ''}`}>
                <input
                  type="radio"
                  name="troco"
                  checked={draft.changeNeeded === o.v}
                  onChange={() => update({ changeNeeded: o.v })}
                  aria-invalid={Boolean(errors.changeNeeded)}
                />
                <span><strong>{o.l}</strong></span>
              </label>
            ))}
          </div>
          <FieldError message={errors.changeNeeded} />
          {draft.changeNeeded && (
            <div className="field">
              <label htmlFor="troco-valor">Troco para quanto?</label>
              <div className="input-prefix">
                <span>R$</span>
                <input
                  id="troco-valor"
                  className={`input ${errors.changeFor ? 'is-invalid' : ''}`}
                  inputMode="decimal"
                  placeholder="100,00"
                  value={draft.changeFor}
                  onChange={(e) => update({ changeFor: e.target.value })}
                  aria-invalid={Boolean(errors.changeFor)}
                />
              </div>
              <FieldError message={errors.changeFor} />
              {!errors.changeFor && changeCents != null && changeCents >= totals.total && (
                <p className="section-hint">Troco: {formatBRL(changeCents - totals.total)}</p>
              )}
            </div>
          )}
        </fieldset>
      )}
    </>
  );
}

export default function Checkout() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const cart = useCart();
  const checkout = useCheckout();
  const profile = useProfile();
  const toast = useToast();
  const { runLoader } = useLoader();
  const [showErrors, setShowErrors] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const placedRef = useRef(false);
  const prefilledRef = useRef(false);
  const { draft, update, updateAddress } = checkout;
  const step = params.get('etapa') === 'pagamento' ? 'pagamento' : 'recebimento';

  // Preenche com os dados salvos (só existem com consentimento), uma única vez.
  useEffect(() => {
    if (prefilledRef.current) return;
    prefilledRef.current = true;
    if (!profile.consent || draft.name || draft.whatsapp) return;
    const fav = profile.cityAddresses.find((a) => a.favorite) ?? profile.cityAddresses[0];
    update({
      name: profile.profile.name,
      whatsapp: profile.profile.whatsapp,
      saveData: true,
      address: fav ? { ...EMPTY_ADDRESS, ...fav, cityId: profile.cityId } : draft.address,
    });
  }, [profile, draft, update]);

  useEffect(() => { setShowErrors(false); }, [step]);

  if (placedRef.current) return null;
  if (cart.lines.length === 0) return <Navigate to="/sacola" replace />;
  if (step === 'pagamento' && hasErrors(validateReceiving(draft))) {
    return <Navigate to="/checkout?etapa=recebimento" replace />;
  }

  const totals = computeTotals(cart.lines, { couponCode: cart.couponCode, method: draft.method });
  const items = buildOrderItems(cart.lines);

  const goToPayment = () => {
    if (hasErrors(validateReceiving(draft))) {
      setShowErrors(true);
      focusFirstInvalid();
      return;
    }
    setParams({ etapa: 'pagamento' });
  };

  const saveConsentedData = () => {
    profile.setConsent(true);
    profile.saveProfile({ name: draft.name, whatsapp: draft.whatsapp });
    if (draft.method === 'delivery' && !profile.cityAddresses.some((a) => sameAddress(a, draft.address))) {
      profile.addAddress({ ...draft.address });
    }
  };

  const confirmOrder = () => {
    if (submitting) return;
    if (hasErrors(validatePayment(draft, totals.total))) {
      setShowErrors(true);
      focusFirstInvalid();
      return;
    }
    setSubmitting(true);
    // Carregamento visual ("mandando para a chapa"); nenhum dado sai do aparelho.
    runLoader('Mandando seu pedido para a chapa', DEMO.confirmDelayMs).then(() => {
      const contact = {
        name: draft.name.trim(),
        whatsapp: draft.whatsapp,
        addressText: draft.method === 'delivery' ? formatAddress(draft.address) : null,
      };
      const result = profile.placeOrder({
        createdAt: new Date().toISOString(),
        items,
        totals,
        couponCode: cart.couponCode,
        method: draft.method,
        payment: draft.payment,
        cityId: profile.cityId,
        storeAddress: storeAddressFor(profile.cityId),
        changeForCents: draft.payment === 'cash' && draft.changeNeeded ? parseMoneyInput(draft.changeFor) : null,
        customer: draft.saveData ? contact : null,
      });
      if (!result.ok) {
        setSubmitting(false);
        toast.show({ message: result.error, tone: 'error', duration: 5000 });
        return;
      }
      if (draft.saveData) saveConsentedData();
      placedRef.current = true;
      cart.clear();
      checkout.finish();
      navigate(`/pedido/${result.order.id}/confirmado`, { replace: true, state: { contact } });
    });
  };

  const isPayment = step === 'pagamento';
  const actionBar = isPayment
    ? (
      <button type="button" className="btn btn-primary btn-grow" onClick={confirmOrder} disabled={submitting} aria-busy={submitting}>
        {submitting
          ? <span className="btn-loading"><span className="spinner" aria-hidden="true" /> Confirmando…</span>
          : <><span>Confirmar pedido</span><span className="btn-price">{formatBRL(totals.total)}</span></>}
      </button>
    )
    : (
      <button type="button" className="btn btn-primary btn-grow" onClick={goToPayment}>
        <span>Ir para pagamento</span><span className="btn-price">{formatBRL(totals.total)}</span>
      </button>
    );

  return (
    <Screen
      width="narrow"
      header={<AppHeader variant="back" title="Finalizar" showBag={false} backFallback={isPayment ? '/checkout?etapa=recebimento' : '/sacola'} />}
      actionBar={actionBar}
    >
      <Steps current={step} />
      {!isPayment && <ClosedNotice />}
      {isPayment
        ? <PaymentStep draft={draft} update={update} showErrors={showErrors} totals={totals} items={items} storeAddress={storeAddressFor(profile.cityId)} onEdit={() => navigate('/checkout?etapa=recebimento')} />
        : <ReceivingStep draft={draft} update={update} updateAddress={updateAddress} showErrors={showErrors} profile={profile} />}
      <p className="section-hint center">
        <Icon name="lock" size={14} /> Demonstração: nenhum dado é enviado ao restaurante ou a terceiros.
        {' '}<Link to="/perfil/ajuda" className="link-gold">Saiba mais</Link>
      </p>
    </Screen>
  );
}
