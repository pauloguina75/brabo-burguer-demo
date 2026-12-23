import { useId, useMemo, useState } from 'react';
import { getCity } from '../data/demoConfig.js';
import {
  OTHER_NEIGHBORHOOD_ID, addressCityId, neighborhoodLabel, neighborhoodsFor, streetsFor,
} from '../data/neighborhoods.js';
import { matchesNeighborhood, suggestStreets } from '../lib/search.js';
import { capitalizeFirst, capitalizeWords } from '../lib/validation.js';
import { FieldError, Modal, transformTyped } from './Controls.jsx';
import { Icon } from './Icon.jsx';

function NeighborhoodPicker({ id, cityId, value, otherName, onSelect, error }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const results = useMemo(
    () => neighborhoodsFor(cityId).filter((n) => matchesNeighborhood(n.name, query)),
    [cityId, query],
  );
  const label = value ? neighborhoodLabel({ neighborhoodId: value, otherNeighborhood: otherName, cityId }) || 'Outro bairro' : '';
  const choose = (nid) => {
    onSelect(nid);
    setOpen(false);
    setQuery('');
  };
  return (
    <>
      <button
        type="button"
        id={id}
        className={`input select-trigger ${error ? 'is-invalid' : ''} ${label ? '' : 'is-placeholder'}`}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-invalid={Boolean(error)}
      >
        <span>{label || 'Selecione seu bairro'}</span>
        <Icon name="chevronDown" size={20} />
      </button>
      <Modal open={open} title={`Bairro em ${getCity(cityId).name}`} onClose={() => setOpen(false)} sheet>
        <div className="search-field">
          <Icon name="search" size={20} />
          <input
            type="search"
            className="input"
            placeholder="Buscar bairro ou setor (ex.: setor 3)"
            value={query}
            onChange={(e) => setQuery(transformTyped(e, capitalizeFirst))}
            aria-label="Buscar bairro"
            autoComplete="off"
            autoCapitalize="words"
          />
        </div>
        <ul className="picker-list">
          {results.map((n) => (
            <li key={n.id}>
              <button type="button" className={`picker-item ${value === n.id ? 'is-selected' : ''}`} onClick={() => choose(n.id)}>
                {n.name}
                {value === n.id && <Icon name="check" size={18} />}
              </button>
            </li>
          ))}
          {results.length === 0 && <li className="picker-empty">Nenhum bairro encontrado com “{query}”.</li>}
          <li>
            <button type="button" className="picker-item picker-other" onClick={() => choose(OTHER_NEIGHBORHOOD_ID)}>
              Outro bairro (informar)
            </button>
          </li>
        </ul>
        <p className="section-hint">Lista demonstrativa; não representa área de entrega real.</p>
      </Modal>
    </>
  );
}

/** Campo de rua com sugestões enquanto digita ("Rua jucel" → "Rua Juscelino Kubitschek"). */
function StreetField({ id, cityId, value, onChange, error }) {
  const listId = useId();
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const [dismissed, setDismissed] = useState(false);
  const suggestions = useMemo(() => suggestStreets(value, streetsFor(cityId)), [value, cityId]);
  const open = focused && !dismissed && suggestions.length > 0;

  const pick = (street) => {
    onChange(street);
    setDismissed(true);
    setActive(-1);
  };

  const handleKeyDown = (e) => {
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      pick(suggestions[active]);
    } else if (e.key === 'Escape') {
      setDismissed(true);
    }
  };

  return (
    <div className="combo">
      <input
        id={id}
        name="street"
        className={`input ${error ? 'is-invalid' : ''}`}
        placeholder="Ex.: Rua Juscelino Kubitschek"
        autoComplete="off"
        autoCapitalize="words"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        aria-invalid={Boolean(error)}
        value={value}
        onChange={(e) => {
          onChange(transformTyped(e, capitalizeWords));
          setDismissed(false);
          setActive(-1);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={handleKeyDown}
      />
      {open && (
        <ul className="combo-list" id={listId} role="listbox" aria-label="Sugestões de rua">
          {suggestions.map((s, i) => (
            <li
              key={s}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={`combo-option ${i === active ? 'is-active' : ''}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(s)}
            >
              <Icon name="pin" size={16} /> {s}
            </li>
          ))}
          <li className="combo-hint" aria-hidden="true">Sugestões · você pode digitar qualquer rua</li>
        </ul>
      )}
    </div>
  );
}

/**
 * Campos de endereço reutilizados no checkout e em Meus endereços.
 * @param {{ value: object, onChange: (patch: object) => void, errors?: Record<string,string> }} props
 */
export function AddressFields({ value, onChange, errors = {} }) {
  const uid = useId();
  const f = (name) => `${uid}-${name}`;
  const cityId = addressCityId(value);
  const city = getCity(cityId);
  return (
    <div className="address-fields">
      <div className="field-row field-row-street">
        <div className="field">
          <label htmlFor={f('street')}>Logradouro (Rua)</label>
          <StreetField
            id={f('street')}
            cityId={cityId}
            value={value.street}
            onChange={(street) => onChange({ street })}
            error={errors.street}
          />
          <FieldError id={f('street-err')} message={errors.street} />
        </div>
        <div className="field">
          <label htmlFor={f('number')}>Número</label>
          <input
            id={f('number')}
            name="number"
            className={`input ${errors.number ? 'is-invalid' : ''}`}
            placeholder="Nº ou S/N"
            autoCapitalize="characters"
            value={value.number}
            onChange={(e) => onChange({ number: transformTyped(e, (v) => v.toLocaleUpperCase('pt-BR')) })}
            aria-invalid={Boolean(errors.number)}
            aria-describedby={errors.number ? f('number-err') : undefined}
          />
          <FieldError id={f('number-err')} message={errors.number} />
        </div>
      </div>
      <div className="field">
        <label htmlFor={f('neighborhood')}>Bairro</label>
        <NeighborhoodPicker
          id={f('neighborhood')}
          cityId={cityId}
          value={value.neighborhoodId}
          otherName={value.otherNeighborhood}
          onSelect={(id) => onChange({ neighborhoodId: id })}
          error={errors.neighborhood}
        />
        <FieldError message={errors.neighborhood} />
      </div>
      {value.neighborhoodId === OTHER_NEIGHBORHOOD_ID && (
        <div className="field">
          <label htmlFor={f('other')}>Nome do bairro</label>
          <input
            id={f('other')}
            name="otherNeighborhood"
            className={`input ${errors.otherNeighborhood ? 'is-invalid' : ''}`}
            placeholder="Informe o bairro"
            autoCapitalize="words"
            value={value.otherNeighborhood}
            onChange={(e) => onChange({ otherNeighborhood: transformTyped(e, capitalizeWords) })}
            aria-invalid={Boolean(errors.otherNeighborhood)}
          />
          <FieldError message={errors.otherNeighborhood} />
        </div>
      )}
      <div className="field-row field-row-city">
        <div className="field">
          <label htmlFor={f('city')}>Cidade</label>
          <div className="input input-locked" id={f('city')}><Icon name="lock" size={16} /> {city.name}</div>
        </div>
        <div className="field">
          <label htmlFor={f('uf')}>UF</label>
          <div className="input input-locked" id={f('uf')}><Icon name="lock" size={16} /> {city.uf}</div>
        </div>
      </div>
      <p className="section-hint">Para trocar de cidade, toque na localização no topo da tela inicial.</p>
    </div>
  );
}
