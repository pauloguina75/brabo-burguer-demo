import { useParams } from 'react-router-dom';
import { EmptyState } from '../components/Controls.jsx';
import { Icon } from '../components/Icon.jsx';
import { AppHeader, DemoNotice, Screen } from '../components/Layout.jsx';
import { OrderTracker } from '../components/OrderTracker.jsx';
import { SummaryLines, TotalsTable } from '../components/OrderSummary.jsx';
import { DEMO } from '../data/demoConfig.js';
import { orderStage } from '../lib/cart.js';
import { formatWhatsapp } from '../lib/validation.js';
import { useProfile } from '../state/ProfileContext.jsx';
import { PaymentLine } from './Confirmation.jsx';
import { formatOrderDate, useReorder } from './Orders.jsx';

export default function OrderDetails() {
  const { id } = useParams();
  const { getOrder } = useProfile();
  const reorder = useReorder();
  const order = getOrder(id);
  const header = <AppHeader variant="back" title={order ? order.id : 'Pedido'} backFallback="/pedidos" />;

  if (!order) {
    return (
      <Screen width="narrow" header={header}>
        <EmptyState icon="receipt" title="Pedido não encontrado" actionLabel="Meus pedidos" actionTo="/pedidos" />
      </Screen>
    );
  }

  const isPickup = order.method === 'pickup';
  const actionBar = (
    <button type="button" className="btn btn-primary btn-grow" onClick={() => reorder.start(order)}>
      <Icon name="refresh" size={20} /> Pedir novamente
    </button>
  );

  return (
    <Screen width="narrow" header={header} actionBar={actionBar}>
      <OrderTracker order={order} />
      <section className="card info-list">
        <div><span>Data</span><strong>{formatOrderDate(order.createdAt)}</strong></div>
        <div><span>Status</span><strong>{orderStage(order).stage.label} (demonstração)</strong></div>
        <div><span>Recebimento</span><strong>{isPickup ? `Retirada · ${order.storeAddress ?? DEMO.storeAddress}` : 'Entrega'}</strong></div>
        <div><span>Pagamento</span><strong><PaymentLine order={order} /></strong></div>
        {order.customer && (
          <>
            <div><span>Cliente</span><strong>{order.customer.name} · {formatWhatsapp(order.customer.whatsapp)}</strong></div>
            {!isPickup && <div><span>Endereço</span><strong>{order.customer.addressText}</strong></div>}
          </>
        )}
      </section>
      <section className="card">
        <h2 className="section-title">Itens</h2>
        <SummaryLines items={order.items} />
        <TotalsTable totals={order.totals} method={order.method} />
      </section>
      <p className="section-hint center">“Pedir novamente” usa os preços atuais e não reaplica cupom.</p>
      <DemoNotice className="center" />
      {reorder.dialog}
    </Screen>
  );
}
