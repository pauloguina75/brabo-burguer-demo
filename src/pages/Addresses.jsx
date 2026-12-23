import { useState } from 'react';
import { AddressFields } from '../components/AddressFields.jsx';
import { ConfirmModal, EmptyState } from '../components/Controls.jsx';
import { Icon } from '../components/Icon.jsx';
import { AppHeader, Screen } from '../components/Layout.jsx';
import { useToast } from '../components/Toast.jsx';
import { formatAddress } from '../data/neighborhoods.js';
import { hasErrors, validateAddress } from '../lib/validation.js';
import { EMPTY_ADDRESS } from '../state/CheckoutContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';

function AddressForm({ initial, defaultCityId, onSave, onCancel }) {
  const [value, setValue] = useState({ ...EMPTY_ADDRESS, cityId: defaultCityId, ...initial });
  const [showErrors, setShowErrors] = useState(false);
  const errors = showErrors ? validateAddress(value) : {};
  const handleSubmit = (e) => {
    e.preventDefault();
    if (hasErrors(validateAddress(value))) {
      setShowErrors(true);
      return;
    }
    const { street, number, neighborhoodId, otherNeighborhood } = value;
    onSave({ street: street.trim(), number: number.trim(), neighborhoodId, otherNeighborhood: otherNeighborhood.trim(), cityId: value.cityId });
  };
  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h2 className="section-title">{initial ? 'Editar endereço' : 'Novo endereço'}</h2>
      <AddressFields value={value} onChange={(patch) => setValue((v) => ({ ...v, ...patch }))} errors={errors} />
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="btn btn-primary">Salvar endereço</button>
      </div>
    </form>
  );
}

export default function Addresses() {
  const profile = useProfile();
  const toast = useToast();
  const [editing, setEditing] = useState(null); // null | 'novo' | id
  const [removing, setRemoving] = useState(null);
  const header = <AppHeader variant="back" title="Meus endereços" backFallback="/perfil" />;

  if (!profile.consent) {
    return (
      <Screen width="narrow" header={header}>
        <EmptyState
          icon="lock"
          title="Salvamento desativado"
          text="Para guardar endereços, ative “Salvar meus dados neste dispositivo”."
          actionLabel="Ativar salvamento"
          onAction={() => profile.setConsent(true)}
        />
      </Screen>
    );
  }

  const save = (address) => {
    if (editing === 'novo') profile.addAddress(address);
    else profile.updateAddress(editing, address);
    setEditing(null);
    toast.show({ message: 'Endereço salvo.' });
  };

  return (
    <Screen width="narrow" header={header}>
      {editing && (
        <AddressForm
          key={editing}
          initial={editing === 'novo' ? null : profile.addresses.find((a) => a.id === editing)}
          defaultCityId={profile.cityId}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}
      {!editing && (
        <button type="button" className="add-more" onClick={() => setEditing('novo')}>
          <Icon name="plus" size={20} /> Adicionar endereço
        </button>
      )}
      {profile.addresses.length === 0 && !editing && (
        <EmptyState icon="pin" title="Nenhum endereço salvo" text="Endereços usados no checkout com salvamento ativo aparecem aqui." />
      )}
      <ul className="address-list">
        {profile.addresses.map((a) => (
          <li key={a.id} className={`card address-card ${a.favorite ? 'is-favorite' : ''}`}>
            <div className="address-text">
              {a.favorite && <span className="status-chip"><Icon name="star" size={12} /> Favorito</span>}
              <p>{formatAddress(a)}</p>
            </div>
            <div className="address-actions">
              {!a.favorite && <button type="button" className="link-gold" onClick={() => profile.setFavorite(a.id)}>Tornar favorito</button>}
              <button type="button" className="icon-btn icon-btn-light" onClick={() => setEditing(a.id)} aria-label="Editar endereço"><Icon name="pencil" size={20} /></button>
              <button type="button" className="icon-btn icon-btn-light" onClick={() => setRemoving(a.id)} aria-label="Remover endereço"><Icon name="trash" size={20} /></button>
            </div>
          </li>
        ))}
      </ul>
      <ConfirmModal
        open={Boolean(removing)}
        title="Remover endereço?"
        message="Ele será apagado deste dispositivo."
        confirmLabel="Remover"
        danger
        onClose={() => setRemoving(null)}
        onConfirm={() => { profile.removeAddress(removing); setRemoving(null); }}
      />
    </Screen>
  );
}
