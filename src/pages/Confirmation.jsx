import { Link, useLocation, useParams } from 'react-router-dom';
import { EmptyState } from '../components/Controls.jsx';
import { Icon } from '../components/Icon.jsx';
import { AppHeader, DemoNotice, Screen } from '../components/Layout.jsx';
import { OrderTracker } from '../components/OrderTracker.jsx';
import { SummaryLines, TotalsTable } from '../components/OrderSummary.jsx';
import { DEMO } from '../data/demoConfig.js';
import { PAYMENT_LABELS } from '../lib/cart.js';
import { formatBRL } from '../lib/money.js';
import { formatWhatsapp } from '../lib/validation.js';
import { useProfile } from '../state/ProfileContext.jsx';

export function PaymentLine({ order }) {
  const change = order.changeForCents != null ? ` · troco para ${formatBRL(order.changeForCents)}` : '';
  const noChange = order.payment === 'cash' && order.changeForCents == null ? ' · sem troco' : '';
  return <>{PAYMENT_LABELS[order.payment] ?? '—'}{change}{noChange}</>;
}

export default function Confirmation() {
  const { id } = useParams();
  const location = useLocation();
  const { getOrder } = useProfile();
  const order = getOrder(id);
  const contact = location.state?.contact ?? order?.customer ?? null;

  if (!order) {
    return (
      <Screen nav width="narrow" header={<AppHeader title="Pedido" />}>
        <EmptyState icon="receipt" title="Pedido não encontrado" text="Ele pode ter sido apagado deste dispositivo." actionLabel="Meus pedidos" actionTo="/pedidos" />
      </Screen>
    );
  }

  const isPickup = order.method === 'pickup';
  const actionBar = (
    <>
      <Link to="/pedidos" className="btn btn-secondary btn-grow">Meus pedidos</Link>
      <Link to="/" className="btn btn-primary btn-grow">Voltar ao início</Link>
    </>
  );

  return (
    <Screen width="narrow" header={<AppHeader title="Confirmado" />} actionBar={actionBar}>
      <div className="order-head" aria-live="polite">
        <p className="confirm-id">Pedido Nº {order.id}</p>
        <p className="confirm-eta">
          <Icon name={isPickup ? 'store' : 'moto'} size={18} />
          {isPickup ? `Pronto em ${DEMO.deliveryEta}` : DEMO.deliveryEta}
        </p>
      </div>
      <OrderTracker order={order} />

      <section className="card">
        <h2 className="section-title">Itens</h2>
        <SummaryLines items={order.items} />
        <TotalsTable totals={order.totals} method={order.method} />
      </section>

      <section className="card info-list">
        <div><span>Pagamento</span><strong><PaymentLine order={order} /></strong></div>
        {order.payment === 'pix' && <p className="section-hint">Pix simulado: nenhum pagamento foi cobrado.</p>}
        {contact && (
          <>
            <div><span>Cliente</span><strong>{contact.name} · {formatWhatsapp(contact.whatsapp)}</strong></div>
            <div><span>{isPickup ? 'Retirada' : 'Endereço'}</span><strong>{isPickup ? order.storeAddress ?? DEMO.storeAddress : contact.addressText}</strong></div>
          </>
        )}
      </section>

      <DemoNotice className="center" />
    </Screen>
  );
}
