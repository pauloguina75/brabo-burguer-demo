import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { LoaderHost, LoaderProvider, ToastHost, ToastProvider, useLoader } from './components/Toast.jsx';
import { DEMO } from './data/demoConfig.js';
import { session } from './lib/storage.js';
import { ScrollManager } from './components/Layout.jsx';
import { ProfileProvider } from './state/ProfileContext.jsx';
import { CartProvider } from './state/CartContext.jsx';
import { CheckoutProvider } from './state/CheckoutContext.jsx';
import Home from './pages/Home.jsx';
import Menu from './pages/Menu.jsx';
import Product from './pages/Product.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Confirmation from './pages/Confirmation.jsx';
import Orders from './pages/Orders.jsx';
import OrderDetails from './pages/OrderDetails.jsx';
import Profile from './pages/Profile.jsx';
import Addresses from './pages/Addresses.jsx';
import Coupons from './pages/Coupons.jsx';
import Help from './pages/Help.jsx';
import NotFound from './pages/NotFound.jsx';

/** Abertura com o hambúrguer montando, uma vez por sessão do navegador. */
function BootSplash() {
  const { runLoader } = useLoader();
  useEffect(() => {
    if (session.read('booted', false)) return;
    session.write('booted', true);
    runLoader('Acendendo a brasa', DEMO.splashLoaderMs);
  }, [runLoader]);
  return null;
}

export default function App() {
  return (
    <LoaderProvider>
    <ToastProvider>
      <ProfileProvider>
        <CartProvider>
          <CheckoutProvider>
            <ScrollManager />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/cardapio" element={<Menu />} />
              <Route path="/produto/:id" element={<Product />} />
              <Route path="/sacola" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/pedido/:id/confirmado" element={<Confirmation />} />
              <Route path="/pedidos" element={<Orders />} />
              <Route path="/pedidos/:id" element={<OrderDetails />} />
              <Route path="/perfil" element={<Profile />} />
              <Route path="/perfil/enderecos" element={<Addresses />} />
              <Route path="/perfil/cupons" element={<Coupons />} />
              <Route path="/perfil/ajuda" element={<Help />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <ToastHost />
            <LoaderHost />
            <BootSplash />
          </CheckoutProvider>
        </CartProvider>
      </ProfileProvider>
    </ToastProvider>
    </LoaderProvider>
  );
}
