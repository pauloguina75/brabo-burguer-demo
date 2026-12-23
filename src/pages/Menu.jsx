import { useEffect, useLayoutEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState, transformTyped } from '../components/Controls.jsx';
import { Icon } from '../components/Icon.jsx';
import { AppHeader, ClosedNotice, Screen } from '../components/Layout.jsx';
import { CategoryTabs, ProductRow } from '../components/ProductCard.jsx';
import { CATEGORIES, PRODUCTS, getCategory, productsByCategory } from '../data/catalog.js';
import { matchesProduct } from '../lib/search.js';
import { useProfile } from '../state/ProfileContext.jsx';
import { capitalizeFirst } from '../lib/validation.js';

const DEFAULT_CATEGORY = CATEGORIES[0].id;

/** Disponíveis primeiro, mantendo a ordem do cardápio. */
function availableFirst(list) {
  return [...list.filter((p) => p.available), ...list.filter((p) => !p.available)];
}

const REVEAL_STEP_MS = 60;
const REVEAL_MAX_STEPS = 6;

/**
 * Cards do cardápio aparecem um depois do outro conforme entram na tela.
 * Marca cada linha com data-revealed (atributo que o React não controla) e o atraso da cascata.
 */
function useRevealCascade(listRef, listKey) {
  useLayoutEffect(() => {
    const list = listRef.current;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!list || reduce || !('IntersectionObserver' in window)) return undefined;
    list.classList.add('reveal-ready');
    // A cada disparo, revela tudo o que já está na tela ou acima dela (cobre rolagens rápidas
    // em que uma linha passa sem nunca "intersectar").
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      let step = 0;
      list.querySelectorAll('.product-row:not([data-revealed])').forEach((row) => {
        if (row.getBoundingClientRect().top >= window.innerHeight) return;
        row.style.setProperty('--reveal-delay', `${Math.min(step, REVEAL_MAX_STEPS) * REVEAL_STEP_MS}ms`);
        row.dataset.revealed = '';
        observer.unobserve(row);
        step += 1;
      });
    });
    list.querySelectorAll('.product-row:not([data-revealed])').forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, [listRef, listKey]);
}

export default function Menu() {
  const { cityId, city } = useProfile();
  const [params, setParams] = useSearchParams();
  const searchRef = useRef(null);
  const query = params.get('q') ?? '';
  const category = getCategory(params.get('categoria'))?.id ?? DEFAULT_CATEGORY;
  const searching = query.trim().length > 0;
  const shouldFocus = params.get('busca') === '1';

  useEffect(() => {
    if (shouldFocus) searchRef.current?.focus();
  }, [shouldFocus]);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    next.delete('busca');
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const results = searching
    ? availableFirst(PRODUCTS.filter((p) => matchesProduct(p, query)))
    : availableFirst(productsByCategory(category));
  const categoryLabel = getCategory(category)?.label;
  const listRef = useRef(null);
  useRevealCascade(listRef, results.map((p) => p.id).join(','));

  return (
    <Screen nav header={<AppHeader title="Cardápio" />}>
      <ClosedNotice className="closed-notice-compact" />
      {cityId !== 'ariquemes' && (
        <p className="section-hint menu-source-note">
          <Icon name="info" size={16} /> <span>Cardápio e preços da loja de Ariquemes. A loja de {city.name} tem cardápio próprio.</span>
        </p>
      )}
      <div className="menu-sticky">
        <div className="search-field">
          <Icon name="search" size={20} />
          <input
            ref={searchRef}
            type="search"
            className="input"
            placeholder="Buscar hambúrguer, combo, bebida…"
            value={query}
            onChange={(e) => update({ q: transformTyped(e, capitalizeFirst) })}
            aria-label="Buscar no cardápio"
            enterKeyHint="search"
          />
          {searching && (
            <button type="button" className="search-clear" onClick={() => update({ q: '' })} aria-label="Limpar busca">
              <Icon name="close" size={18} />
            </button>
          )}
        </div>
        {!searching && <CategoryTabs value={category} onChange={(id) => update({ categoria: id })} />}
      </div>

      <h2 className="section-heading menu-heading" aria-live="polite">
        {searching ? `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'} para “${query.trim()}”` : categoryLabel}
      </h2>

      {results.length === 0
        ? (
          <EmptyState
            icon="search"
            title="Nada encontrado"
            text="Tente outro nome, como “duplo”, “combo” ou “batata”."
            actionLabel="Limpar busca"
            onAction={() => update({ q: '' })}
          />
        )
        : (
          <div className="product-list" ref={listRef}>
            {results.map((p) => <ProductRow key={p.id} product={p} showCategory={searching} />)}
          </div>
        )}
      <p className="menu-note">Cardápio e preços do Brabo Burguer (WhatsMenu). Fotos ilustrativas.</p>
    </Screen>
  );
}
