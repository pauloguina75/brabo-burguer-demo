import { useState } from 'react';
import { formatBRL } from '../lib/money.js';
import { Disclosure } from './Controls.jsx';

/** Linhas do pedido com personalizações (sacola, checkout, confirmação, histórico). */
export function SummaryLines({ items }) {
  return (
    <ul className="summary-lines">
      {items.map((it) => (
        <li key={it.id}>
          <div className="summary-line-head">
            <span><strong>{it.quantity}×</strong> {it.name}</span>
            <span className="summary-line-price">{formatBRL(it.totalCents)}</span>
          </div>
          {it.details.length > 0 && <p className="summary-line-details">{it.details.join(' · ')}</p>}
        </li>
      ))}
    </ul>
  );
}

/** Subtotal, desconto, entrega e total. */
export function TotalsTable({ totals, method, showTotal = true }) {
  return (
    <dl className="totals">
      <div><dt>Subtotal</dt><dd>{formatBRL(totals.subtotal)}</dd></div>
      {totals.discount > 0 && <div className="totals-discount"><dt>Desconto (BRABO10)</dt><dd>− {formatBRL(totals.discount)}</dd></div>}
      <div>
        <dt>{method === 'pickup' ? 'Retirada' : 'Entrega estimada'}</dt>
        <dd>{method === 'pickup' ? 'Grátis' : formatBRL(totals.delivery)}</dd>
      </div>
      {showTotal && <div className="totals-total"><dt>Total</dt><dd>{formatBRL(totals.total)}</dd></div>}
    </dl>
  );
}

/** Resumo recolhível; o total aparece mesmo recolhido. */
export function OrderSummary({ items, totals, method, defaultOpen = false, title = 'Resumo do pedido' }) {
  const [open, setOpen] = useState(defaultOpen);
  const units = items.reduce((s, i) => s + i.quantity, 0);
  return (
    <Disclosure
      icon="receipt"
      title={title}
      subtitle={`${units} ${units === 1 ? 'item' : 'itens'} · ${formatBRL(totals.total)}`}
      open={open}
      onToggle={() => setOpen((o) => !o)}
      className="order-summary"
    >
      <SummaryLines items={items} />
      <TotalsTable totals={totals} method={method} />
    </Disclosure>
  );
}
