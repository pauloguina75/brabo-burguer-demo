import { useId } from 'react';
import { ASSETS, assetUrl } from '../data/assets.js';
import { INGREDIENTS } from '../data/catalog.js';
import { DEMO } from '../data/demoConfig.js';
import { formatBRL } from '../lib/money.js';
import { capitalizeFirst } from '../lib/validation.js';
import { Disclosure, FieldError, QuantityStepper, transformTyped } from './Controls.jsx';
import { Icon } from './Icon.jsx';

/** Accordion "Personalizar ingredientes": tocar retira (riscado), tocar de novo restaura. */
export function IngredientAccordion({ ingredientIds, removed, onToggle, open, onOpenChange }) {
  const count = removed.length;
  const subtitle = count === 0 ? 'Receita original' : `${count} ${count === 1 ? 'ingrediente retirado' : 'ingredientes retirados'}`;
  return (
    <Disclosure
      icon="sliders"
      title="Personalizar ingredientes"
      subtitle={subtitle}
      open={open}
      onToggle={() => onOpenChange(!open)}
      className="ingredients"
    >
      <p className="section-hint">Toque para retirar um ingrediente. Retirar não altera o preço.</p>
      <ul className="ingredient-list">
        {ingredientIds.map((id) => {
          const isRemoved = removed.includes(id);
          return (
            <li key={id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={!isRemoved}
                className={`ingredient ${isRemoved ? 'is-removed' : ''}`}
                onClick={() => onToggle(id)}
              >
                <span className="check-box">{!isRemoved && <Icon name="check" size={16} strokeWidth={2.4} />}</span>
                <span className="ingredient-label">{INGREDIENTS[id] ?? id}</span>
                {isRemoved && <span className="ingredient-tag">Sem</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </Disclosure>
  );
}

/** Card "Transforme em combo" com o ativo 04 (batata + refrigerante, fundo transparente). */
export function ComboUpsell({ checked, diffCents, onToggle, comboName }) {
  return (
    <label className={`upsell ${checked ? 'is-checked' : ''}`}>
      <img src={ASSETS.upgradeCombo} alt="" width="320" height="320" loading="lazy" className="upsell-img" />
      <span className="upsell-text">
        <strong>Transforme em combo</strong>
        <span className="upsell-price">+ {formatBRL(diffCents)}</span>
        <small>{comboName}: batata 100 g e refrigerante lata</small>
      </span>
      <input type="checkbox" checked={checked} onChange={(e) => onToggle(e.target.checked)} className="visually-hidden" />
      <span className="check-box check-box-lg" aria-hidden="true">{checked && <Icon name="check" size={18} strokeWidth={2.4} />}</span>
    </label>
  );
}

/**
 * Lista de escolha única (refrigerante do combo, sabor de bebida, paçoca).
 * @param {{ id: string, title: string, subtitle?: string, options: {id: string, label: string, detail?: string, priceCents?: number}[],
 *   value: string|null, onChange: (id: string) => void, error?: string, required?: boolean, showPrice?: boolean }} props
 */
export function ChoiceGroup({ id, title, subtitle, options, value, onChange, error, required = false, showPrice = false }) {
  const name = useId();
  return (
    <fieldset className={`option-section ${error ? 'has-error' : ''}`} id={id}>
      <legend className="section-title">
        {title}
        {required && <span className="badge-required">Obrigatório</span>}
      </legend>
      {subtitle && <p className="section-hint">{subtitle}</p>}
      <div className="choice-list">
        {options.map((opt) => (
          <label key={opt.id} className={`choice ${value === opt.id ? 'is-selected' : ''}`}>
            <input type="radio" name={name} value={opt.id} checked={value === opt.id} onChange={() => onChange(opt.id)} />
            <span className="radio-dot" aria-hidden="true" />
            <span className="choice-label">
              {opt.label}
              {opt.detail && <small> {opt.detail}</small>}
            </span>
            {showPrice && opt.priceCents != null && <span className="choice-price">{formatBRL(opt.priceCents)}</span>}
          </label>
        ))}
      </div>
      <FieldError message={error} />
    </fieldset>
  );
}

/** Molhos: até 2 por hambúrguer (mesmo ou diferentes). Ao atingir o limite, todos os "+" travam. */
export function SauceSelector({ sauces, value, onChange }) {
  const total = Object.values(value).reduce((s, q) => s + q, 0);
  const max = DEMO.maxSaucesPerBurger;
  const setQty = (id, qty) => onChange({ ...value, [id]: qty });
  return (
    <section className="option-section" aria-labelledby="molhos-title">
      <div className="section-title-row">
        <h2 className="section-title" id="molhos-title">Molhos <small>(escolha até {max})</small></h2>
        <span className={`counter ${total >= max ? 'is-full' : ''}`} aria-live="polite">{total} de {max}</span>
      </div>
      <div className="sauce-grid">
        {sauces.map((s) => {
          const qty = value[s.id] ?? 0;
          const url = assetUrl(s.image);
          return (
            <div key={s.id} className={`sauce ${qty > 0 ? 'is-selected' : ''} ${s.available ? '' : 'is-unavailable'}`}>
              {url
                ? <img src={url} alt="" width="96" height="96" loading="lazy" className="sauce-img" />
                : <span className="sauce-img sauce-img-icon"><Icon name="sauce" size={26} /></span>}
              <span className="sauce-name">{s.short}</span>
              <span className="sauce-price">
                {s.available ? (s.priceCents ? `+ ${formatBRL(s.priceCents)}${s.detail ? ` · ${s.detail}` : ''}` : 'Grátis') : 'Indisponível'}
              </span>
              {s.available && (
                <QuantityStepper
                  size="sm"
                  label={s.label}
                  value={qty}
                  min={0}
                  max={max}
                  disabledPlus={total >= max}
                  onChange={(q) => setQty(s.id, q)}
                />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Adicionais pagos: 0–3 de cada por hambúrguer (limite de interface da demonstração). */
export function AddonList({ addons, value, onChange }) {
  const setQty = (id, qty) => onChange({ ...value, [id]: qty });
  return (
    <section className="option-section" aria-labelledby="adicionais-title">
      <h2 className="section-title" id="adicionais-title">Adicionais</h2>
      <ul className="addon-list">
        {addons.map((a) => {
          const qty = value[a.id] ?? 0;
          const url = assetUrl(a.image);
          return (
            <li key={a.id} className={`addon ${qty > 0 ? 'is-selected' : ''} ${a.available ? '' : 'is-unavailable'}`}>
              {url
                ? <img src={url} alt="" width="80" height="80" loading="lazy" className="addon-img" />
                : <span className="addon-img addon-img-icon"><Icon name="addon" size={22} /></span>}
              <span className="addon-name">{a.label}</span>
              <span className="addon-price">{a.available ? `+ ${formatBRL(a.priceCents)}` : 'Indisponível'}</span>
              {a.available && (
                qty === 0
                  ? (
                    <button type="button" className="addon-add" onClick={() => setQty(a.id, 1)} aria-label={`Adicionar ${a.label}`}>
                      <Icon name="plus" size={20} />
                    </button>
                  )
                  : <QuantityStepper size="sm" label={a.label} value={qty} min={0} max={DEMO.maxAddonPerBurger} onChange={(q) => setQty(a.id, q)} />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function NoteField({ value, onChange }) {
  const id = useId();
  return (
    <section className="option-section note-field">
      <label htmlFor={id} className="note-label"><Icon name="chat" size={22} /> Alguma observação?</label>
      <textarea
        id={id}
        rows={2}
        maxLength={DEMO.noteMaxLength}
        placeholder="Ex.: ponto da carne, cortar ao meio…"
        value={value}
        autoCapitalize="sentences"
        onChange={(e) => onChange(transformTyped(e, capitalizeFirst))}
      />
      <span className="note-count">{value.length}/{DEMO.noteMaxLength}</span>
    </section>
  );
}
