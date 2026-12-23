import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon.jsx';
import { AppHeader, Screen } from '../components/Layout.jsx';
import { useToast } from '../components/Toast.jsx';
import { DEMO } from '../data/demoConfig.js';
import { useCart } from '../state/CartContext.jsx';

export default function Coupons() {
  const cart = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const { code, percent } = DEMO.coupon;
  const active = cart.couponCode === code;

  const handleUse = () => {
    const { applied } = cart.requestCoupon();
    if (applied) {
      toast.show({ message: `Cupom ${code} aplicado na sacola.`, actionLabel: 'Ver sacola', onAction: () => navigate('/sacola') });
    } else {
      toast.show({ message: `${code} será aplicado quando você adicionar o primeiro item.` });
      navigate('/cardapio');
    }
  };

  return (
    <Screen width="narrow" header={<AppHeader variant="back" title="Cupons" backFallback="/perfil" />}>
      <article className="coupon-card">
        <div className="coupon-card-left">
          <strong>{percent}%</strong>
          <span>OFF</span>
        </div>
        <div className="coupon-card-body">
          <h2>{code}</h2>
          <p>{percent}% de desconto nos produtos. Não vale para a taxa de entrega.</p>
          <small>Cupom demonstrativo · 1 por pedido</small>
          {active || cart.pendingCoupon
            ? <span className="status-chip"><Icon name="check" size={14} /> {active ? 'Aplicado na sacola' : 'Será aplicado no 1º item'}</span>
            : <button type="button" className="btn btn-primary btn-sm" onClick={handleUse}>Usar cupom</button>}
          {cart.pendingCoupon && (
            <button type="button" className="link-gold" onClick={cart.cancelPendingCoupon}>Cancelar</button>
          )}
        </div>
      </article>
    </Screen>
  );
}
