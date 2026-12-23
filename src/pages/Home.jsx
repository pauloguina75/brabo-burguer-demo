import { Link } from 'react-router-dom';
import { BrushLine } from '../components/Controls.jsx';
import { AppHeader, DemoNotice, Logo, Screen, StoreStatusBadge } from '../components/Layout.jsx';
import { Icon } from '../components/Icon.jsx';
import { ProductCard } from '../components/ProductCard.jsx';
import { ASSETS } from '../data/assets.js';
import { CATEGORIES, getProduct, isOrderable } from '../data/catalog.js';
import { DEMO, storeAddressFor } from '../data/demoConfig.js';
import { useProfile } from '../state/ProfileContext.jsx';
import { formatBRL } from '../lib/money.js';

const FEATURED_IDS = ['brabo-duplo', 'combo-duplo', 'brabo', 'tropical', 'burguer-do-cheff', 'onion-brabo'];

/** Faíscas da brasa: [posição % , atraso s, duração s, tamanho px, desvio lateral px]. */
const HERO_EMBERS = [
  [58, 0, 6.5, 4, -18], [63, 2.4, 7.2, 3, 14], [67, 4.1, 5.8, 5, -10], [71, 1.2, 6.9, 3, 22],
  [74, 3.3, 7.6, 4, -26], [77, 0.6, 6.1, 6, 12], [80, 5.0, 7.0, 3, -14], [83, 1.8, 5.6, 4, 18],
  [86, 3.9, 6.6, 5, -20], [89, 2.9, 7.4, 3, 10], [92, 0.3, 6.3, 4, -8], [69, 5.6, 6.8, 3, 26],
  [79, 4.6, 5.9, 2, -22], [61, 3.0, 7.8, 2, 8],
];

export default function Home() {
  const featured = FEATURED_IDS.map(getProduct).filter(isOrderable);
  const combo = getProduct('combo-brabo');
  const { cityId } = useProfile();
  return (
    <Screen
      nav
      header={<AppHeader variant="home" />}
      before={(
        <section className="hero" aria-labelledby="hero-title">
          <img
            className="hero-img"
            src={ASSETS.banner}
            alt="Hambúrguer artesanal grelhado no carvão — imagem ilustrativa"
            width="1280"
            height="720"
            fetchPriority="high"
          />
          <div className="hero-embers" aria-hidden="true">
            {HERO_EMBERS.map(([x, delay, duration, size, drift]) => (
              <span
                key={`${x}-${delay}`}
                style={{ '--x': `${x}%`, '--delay': `${delay}s`, '--dur': `${duration}s`, '--size': `${size}px`, '--drift': `${drift}px` }}
              />
            ))}
          </div>
          <Logo size={120} className="hero-logo" />
          <div className="hero-content container container-wide">
            <StoreStatusBadge />
            <h1 id="hero-title">O Brabo<br />tem nome.</h1>
            <BrushLine className="brush-hero" />
            <p className="hero-sub">Hambúrguer artesanal feito na brasa.</p>
            <Link to="/cardapio" className="btn btn-primary btn-hero">Fazer pedido <Icon name="chevronRight" size={20} /></Link>
          </div>
        </section>
      )}
    >
      <Link to="/cardapio?busca=1" className="search-link">
        <Icon name="search" size={20} /> Buscar no cardápio
      </Link>

      <section aria-labelledby="cat-title" className="home-section">
        <h2 id="cat-title" className="section-heading">Categorias</h2>
        <div className="category-shortcuts">
          {CATEGORIES.map((c) => (
            <Link key={c.id} to={`/cardapio?categoria=${c.id}`} className="category-shortcut">
              <span className="category-shortcut-icon"><Icon name={c.icon} size={28} /></span>
              <span>{c.short}</span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="top-title" className="home-section">
        <div className="section-heading-row">
          <div>
            <h2 id="top-title" className="section-heading">Escolha seu Brabo</h2>
            <BrushLine />
          </div>
          <Link to="/cardapio" className="link-gold">Ver todos <Icon name="chevronRight" size={16} /></Link>
        </div>
        <div className="product-grid">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {isOrderable(combo) && (
        <Link to={`/produto/${combo.id}`} className="promo-card">
          <img src={ASSETS.combo} alt="" width="640" height="640" loading="lazy" />
          <span className="promo-text">
            <small>Combo da casa</small>
            <strong>{combo.name}</strong>
            <span>Brabo, batata 100 g e refri lata por {formatBRL(combo.priceCents)}</span>
          </span>
          <Icon name="chevronRight" size={24} />
        </Link>
      )}

      <footer className="home-footer">
        <p><Icon name="store" size={18} /> {storeAddressFor(cityId)}</p>
        <p><Icon name="moto" size={18} /> Entrega estimada em {DEMO.deliveryEta} · retirada no balcão</p>
        <DemoNotice />
      </footer>
    </Screen>
  );
}
