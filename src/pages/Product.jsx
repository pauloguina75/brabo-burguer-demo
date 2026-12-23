import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BrushLine, EmptyState, QuantityStepper } from '../components/Controls.jsx';
import { Icon } from '../components/Icon.jsx';
import { AppHeader, Screen, flyToBag } from '../components/Layout.jsx';
import { PriceTag, ProductImage } from '../components/ProductCard.jsx';
import {
  AddonList, ChoiceGroup, ComboUpsell, IngredientAccordion, NoteField, SauceSelector,
} from '../components/ProductOptions.jsx';
import {
  addonFor, addonsFor, drinksFor, getProduct, hasBurgerConfig, ingredientsFor, isOrderable, saucesFor,
} from '../data/catalog.js';
import { DEMO } from '../data/demoConfig.js';
import { unitPriceCents } from '../lib/cart.js';
import { formatBRL } from '../lib/money.js';
import { useCart } from '../state/CartContext.jsx';
import { useToast } from '../components/Toast.jsx';

const PACOCA_OPTIONS = [
  { id: 'sim', label: 'Sim' },
  { id: 'nao', label: 'Não' },
];

function keepAvailable(map, isAvailable) {
  return Object.fromEntries(Object.entries(map).filter(([id, q]) => q > 0 && isAvailable(id)));
}

function initialState(product, line) {
  const b = line?.burger;
  return {
    asCombo: Boolean(line && line.productId !== product.id),
    drink: line?.drink ?? null,
    variantId: line?.variantId ?? (product.variants?.length === 1 ? product.variants[0].id : null),
    removed: b?.removed ?? [],
    sauces: b?.sauces ?? {},
    addons: b?.addons ?? {},
    pacoca: b?.pacoca ?? null,
    note: line?.note ?? '',
    quantity: line?.quantity ?? 1,
  };
}

function ProductForm({ product, editLine }) {
  const navigate = useNavigate();
  const cart = useCart();
  const toast = useToast();
  const [state, setState] = useState(() => initialState(product, editLine));
  const [errors, setErrors] = useState({});
  const [ingredientsOpen, setIngredientsOpen] = useState(false);
  const set = (patch) => setState((s) => ({ ...s, ...patch }));

  const comboProduct = product.kind === 'burger' && product.comboId ? getProduct(product.comboId) : null;
  const canUpsell = isOrderable(comboProduct);
  const effective = state.asCombo && canUpsell ? comboProduct : product;
  const isBurger = hasBurgerConfig(effective);
  const sauces = saucesFor(effective);
  const addons = addonsFor(effective);
  const drinks = drinksFor(effective);
  const orderable = isOrderable(effective);

  const line = {
    productId: effective.id,
    baseProductId: effective.id !== product.id ? product.id : null,
    quantity: state.quantity,
    drink: drinks.length ? state.drink : null,
    variantId: product.variants ? state.variantId : null,
    burger: isBurger
      ? {
        removed: state.removed.filter((id) => ingredientsFor(effective).includes(id)),
        sauces: keepAvailable(state.sauces, (id) => sauces.some((s) => s.id === id && s.available)),
        addons: keepAvailable(state.addons, (id) => addonFor(effective, id)?.available),
        pacoca: effective.pacoca ? state.pacoca : null,
      }
      : null,
    note: state.note,
  };
  const totalCents = unitPriceCents(line) * state.quantity;

  const toggleIngredient = (id) => set({
    removed: state.removed.includes(id) ? state.removed.filter((x) => x !== id) : [...state.removed, id],
  });

  const goBack = () => {
    if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
    else navigate(editLine ? '/sacola' : '/cardapio', { replace: true });
  };

  const handleSubmit = () => {
    const nextErrors = {};
    if (drinks.length && !drinks.some((d) => d.id === state.drink)) nextErrors.drink = 'Escolha o refrigerante do combo.';
    if (product.variants && !product.variants.some((v) => v.id === state.variantId)) nextErrors.variant = 'Escolha uma opção.';
    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      document.getElementById(`opt-${firstError}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (editLine) {
      cart.updateLine(editLine.id, line);
      toast.show({ message: 'Item atualizado na sacola.' });
      goBack();
      return;
    }
    const { couponApplied } = cart.addLine(line);
    flyToBag(document.querySelector('.product-hero-img'));
    toast.show({
      message: couponApplied ? 'Adicionado à sacola · cupom BRABO10 aplicado' : 'Adicionado à sacola',
      actionLabel: 'Ver sacola',
      onAction: () => navigate('/sacola'),
    });
    goBack();
  };

  const actionLabel = editLine ? 'Salvar' : 'Adicionar';
  const actionBar = (
    <>
      <QuantityStepper
        label="quantidade"
        value={state.quantity}
        min={DEMO.minLineQty}
        max={DEMO.maxLineQty}
        onChange={(q) => set({ quantity: q })}
      />
      <button type="button" className="btn btn-primary btn-grow" onClick={handleSubmit} disabled={!orderable}>
        {orderable ? <><span>{actionLabel}</span><span className="btn-price">{formatBRL(totalCents)}</span></> : 'Indisponível no momento'}
      </button>
    </>
  );

  return (
    <Screen
      width="narrow"
      header={<AppHeader variant="back" title={product.name} onBack={goBack} />}
      actionBar={actionBar}
      before={(
        <div className="product-hero">
          <ProductImage product={effective} className="product-hero-img" eager />
        </div>
      )}
    >
      <section className="product-info">
        <div className="product-title-wrap">
          <h2 className="product-title">{effective.name}</h2>
          <BrushLine />
        </div>
        <PriceTag product={effective} className="product-price" />
        {effective.description && <p className="product-description">{effective.description}</p>}
        {(product.illustrativeImage || effective.illustrativeNote) && (
          <p className="section-hint"><Icon name="info" size={14} /> {effective.illustrativeNote ?? 'Foto ilustrativa.'}</p>
        )}
        {product.adultOnly && <p className="notice-adult"><Icon name="alert" size={16} /> Venda proibida para menores de 18 anos.</p>}
        {!orderable && <p className="notice-unavailable">Este item está indisponível no cardápio no momento.</p>}
      </section>

      {canUpsell && (
        <ComboUpsell
          checked={state.asCombo}
          comboName={comboProduct.name}
          diffCents={comboProduct.priceCents - product.priceCents}
          onToggle={(checked) => set({ asCombo: checked })}
        />
      )}

      {drinks.length > 0 && (
        <ChoiceGroup
          id="opt-drink"
          title="Refrigerante do combo"
          subtitle="Escolha 1 refrigerante lata."
          required
          options={drinks}
          value={state.drink}
          onChange={(id) => { set({ drink: id }); setErrors((e) => ({ ...e, drink: undefined })); }}
          error={errors.drink}
        />
      )}

      {product.variants && (
        <ChoiceGroup
          id="opt-variant"
          title="Escolha a opção"
          required
          showPrice
          options={product.variants}
          value={state.variantId}
          onChange={(id) => { set({ variantId: id }); setErrors((e) => ({ ...e, variant: undefined })); }}
          error={errors.variant}
        />
      )}

      {isBurger && (
        <>
          <IngredientAccordion
            ingredientIds={ingredientsFor(effective)}
            removed={state.removed}
            onToggle={toggleIngredient}
            open={ingredientsOpen}
            onOpenChange={setIngredientsOpen}
          />
          {sauces.length > 0 && <SauceSelector sauces={sauces} value={state.sauces} onChange={(v) => set({ sauces: v })} />}
          {addons.length > 0 && <AddonList addons={addons} value={state.addons} onChange={(v) => set({ addons: v })} />}
          {effective.pacoca && (
            <ChoiceGroup
              id="opt-pacoca"
              title="Paçoca"
              subtitle="Deseja paçoca de cortesia? (opcional)"
              options={PACOCA_OPTIONS}
              value={state.pacoca}
              onChange={(id) => set({ pacoca: id })}
            />
          )}
        </>
      )}

      {orderable && <NoteField value={state.note} onChange={(note) => set({ note })} />}
    </Screen>
  );
}

export default function Product() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { lines } = useCart();
  const editId = params.get('editar');
  const product = getProduct(id);
  const editLine = editId ? lines.find((l) => l.id === editId) ?? null : null;

  if (!product) {
    return (
      <Screen width="narrow" header={<AppHeader variant="back" title="Produto" backFallback="/cardapio" />}>
        <EmptyState icon="burger" title="Produto não encontrado" text="Ele pode ter saído do cardápio." actionLabel="Ver cardápio" actionTo="/cardapio" />
      </Screen>
    );
  }
  return <ProductForm key={`${product.id}-${editLine?.id ?? 'novo'}`} product={product} editLine={editLine} />;
}
