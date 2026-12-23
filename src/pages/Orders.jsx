import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState, Modal } from '../components/Controls.jsx';
import { Icon } from '../components/Icon.jsx';
import { AppHeader, Screen } from '../components/Layout.jsx';
import { useLoader, useToast } from '../components/Toast.jsx';
import { DEMO } from '../data/demoConfig.js';
import { orderStage, rebuildLine } from '../lib/cart.js';
import { formatBRL } from '../lib/money.js';
import { useCart } from '../state/CartContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';

const DATE_FMT = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export function formatOrderDate(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : DATE_FMT.format(d);
}

/**
 * "Pedir novamente": recria as linhas com preços atuais, sem reaplicar cupom.
 * Se a sacola já tem itens, pergunta se adiciona ou substitui.
 */
export function useReorder() {
  const cart = useCart();
  const toast = useToast();
  const { runLoader } = useLoader();
  const navigate = useNavigate();
  const [pending, setPending] = useState(null);

  const finish = async (lines, skipped, replace) => {
    setPending(null);
    await runLoader('Montando sua sacola de novo', DEMO.reorderLoaderMs);
    cart.addMany(lines, { replace });
    const note = skipped > 0 ? ` ${skipped} ${skipped === 1 ? 'item indisponível ficou' : 'itens indisponíveis ficaram'} de fora.` : '';
    toast.show({ message: `Itens adicionados com os preços atuais.${note}`, duration: 4000 });
    navigate('/sacola');
  };

  const start = (order) => {
    const lines = order.items.map(rebuildLine).filter(Boolean);
    const skipped = order.items.length - lines.length;
    if (lines.length === 0) {
      toast.show({ message: 'Os itens deste pedido não estão disponíveis no momento.', tone: 'error' });
      return;
    }
    if (cart.lines.length > 0) setPending({ lines, skipped });
    else finish(lines, skipped, false);
  };

  const dialog = (
    <Modal
      open={Boolean(pending)}
      title="Sua sacola já tem itens"
      onClose={() => setPending(null)}
      actions={(
        <>
          <button type="button" className="btn btn-secondary" onClick={() => finish(pending.lines, pending.skipped, true)}>Substituir</button>
          <button type="button" className="btn btn-primary" onClick={() => finish(pending.lines, pending.skipped, false)}>Adicionar</button>
        </>
      )}
    >
      <p>Deseja adicionar os itens deste pedido à sacola atual ou substituir o que já está nela?</p>
    </Modal>
  );
  return { start, dialog };
}

export default function Orders() {
  const { orders } = useProfile();
  const reorder = useReorder();

  return (
    <Screen nav width="narrow" header={<AppHeader title="Meus pedidos" />}>
      {orders.length === 0
        ? <EmptyState icon="clipboard" title="Nenhum pedido ainda" text="Seus pedidos de demonstração aparecem aqui." actionLabel="Ver cardápio" actionTo="/cardapio" />
        : (
          <ul className="order-list">
            {orders.map((o) => {
              const units = o.items.reduce((s, i) => s + i.quantity, 0);
              return (
                <li key={o.id} className="card order-card">
                  <Link to={`/pedidos/${o.id}`} className="order-card-link">
                    <div className="order-card-head">
                      <strong>{o.id}</strong>
                      <span className="status-chip">{orderStage(o).stage.label} · demo</span>
                    </div>
                    <p className="order-card-meta">{formatOrderDate(o.createdAt)} · {o.method === 'pickup' ? 'Retirada' : 'Entrega'}</p>
                    <p className="order-card-items">{o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}</p>
                    <div className="order-card-foot">
                      <span>{units} {units === 1 ? 'item' : 'itens'}</span>
                      <strong>{formatBRL(o.totals.total)}</strong>
                    </div>
                  </Link>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => reorder.start(o)}>
                    <Icon name="refresh" size={18} /> Pedir novamente
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      {reorder.dialog}
    </Screen>
  );
}
