import { Link } from 'react-router-dom';
import { assetUrl } from '../data/assets.js';
import { CATEGORIES, getCategory, priceInfo } from '../data/catalog.js';
import { formatBRL } from '../lib/money.js';
import { Icon } from './Icon.jsx';

/** Foto local ilustrativa (reaproveitada por categoria) ou ícone quando não há ativo. */
export function ProductImage({ product, className = '', eager = false, sizes }) {
  const url = assetUrl(product.image);
  if (!url) {
    const icon = getCategory(product.category)?.icon ?? 'burger';
    return (
      <span className={`product-img product-img-placeholder ${className}`} role="img" aria-label={`${product.name} — sem foto`}>
        <Icon name={icon} size={34} />
      </span>
    );
  }
  return (
    <img
      className={`product-img ${className}`}
      src={url}
      alt={`${product.name} — imagem ilustrativa`}
      width="640"
      height="640"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      sizes={sizes}
    />
  );
}

export function PriceTag({ product, className = '' }) {
  const { cents, from } = priceInfo(product);
  if (!product.available) return <span className={`tag-unavailable ${className}`}>Indisponível</span>;
  if (cents == null) return null;
  return <span className={`price ${className}`}>{from && <small>a partir de </small>}{formatBRL(cents)}</span>;
}

/** Card da Home (duas colunas): foto, nome, preço e +. Tudo abre os detalhes. */
export function ProductCard({ product }) {
  const to = `/produto/${product.id}`;
  return (
    <article className="product-card">
      <Link to={to} className="product-card-link" aria-label={`${product.name}, ver detalhes`}>
        <ProductImage product={product} className="product-card-img" />
      </Link>
      <div className="product-card-body">
        <div>
          <h3 className="product-name"><Link to={to}>{product.name}</Link></h3>
          <PriceTag product={product} />
        </div>
        <Link to={to} className="add-btn" aria-label={`Escolher ${product.name}`}>
          <Icon name="plus" size={22} />
        </Link>
      </div>
    </article>
  );
}

/** Linha do Cardápio: foto quadrada, nome, descrição curta, preço e +. */
export function ProductRow({ product, showCategory = false }) {
  const to = `/produto/${product.id}`;
  const category = getCategory(product.category);
  return (
    <article className={`product-row ${product.available ? '' : 'is-unavailable'}`}>
      <Link to={to} className="product-row-link" aria-label={`${product.name}, ver detalhes`}>
        <ProductImage product={product} className="product-row-img" />
        <div className="product-row-text">
          {showCategory && <span className="product-row-cat">{category?.label}</span>}
          <h3 className="product-name">{product.name}</h3>
          {product.description && <p className="product-desc">{product.description}</p>}
          <PriceTag product={product} />
        </div>
      </Link>
      {product.available
        ? (
          <Link to={to} className="add-btn" aria-label={`Escolher ${product.name}`}>
            <Icon name="plus" size={22} />
          </Link>
        )
        : <span className="add-btn add-btn-off" aria-hidden="true"><Icon name="lock" size={18} /></span>}
    </article>
  );
}

/** Abas horizontais de categoria. */
export function CategoryTabs({ value, onChange, categories = CATEGORIES }) {
  return (
    <div className="category-tabs" role="tablist" aria-label="Categorias do cardápio">
      {categories.map((cat) => (
        <button
          key={cat.id}
          type="button"
          role="tab"
          aria-selected={value === cat.id}
          className={`category-tab ${value === cat.id ? 'is-active' : ''}`}
          onClick={() => onChange(cat.id)}
        >
          <Icon name={cat.icon} size={26} />
          <span>{cat.short}</span>
        </button>
      ))}
    </div>
  );
}
