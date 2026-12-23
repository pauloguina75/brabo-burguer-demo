import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmModal, FieldError, transformTyped } from '../components/Controls.jsx';
import { Icon } from '../components/Icon.jsx';
import { AppHeader, CityPicker, DemoNotice, Screen } from '../components/Layout.jsx';
import { useToast } from '../components/Toast.jsx';
import { capitalizeWords, formatWhatsapp, hasErrors, normalizeWhatsapp, validateName, validateWhatsapp } from '../lib/validation.js';
import { storageAvailable } from '../lib/storage.js';
import { useProfile } from '../state/ProfileContext.jsx';

function ProfileForm() {
  const { profile, saveProfile } = useProfile();
  const toast = useToast();
  const [form, setForm] = useState(profile);
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    const n = validateName(form.name);
    const w = validateWhatsapp(form.whatsapp);
    if (n) next.name = n;
    if (w) next.whatsapp = w;
    setErrors(next);
    if (hasErrors(next)) return;
    saveProfile(form);
    toast.show({ message: 'Dados salvos neste dispositivo.' });
  };

  return (
    <form className="card profile-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="perfil-nome">Nome completo</label>
        <input
          id="perfil-nome"
          className={`input ${errors.name ? 'is-invalid' : ''}`}
          autoComplete="name"
          value={form.name}
          autoCapitalize="words"
          onChange={(e) => setForm({ ...form, name: transformTyped(e, capitalizeWords) })}
          aria-invalid={Boolean(errors.name)}
        />
        <FieldError message={errors.name} />
      </div>
      <div className="field">
        <label htmlFor="perfil-whats">WhatsApp</label>
        <input
          id="perfil-whats"
          className={`input ${errors.whatsapp ? 'is-invalid' : ''}`}
          type="tel"
          inputMode="tel"
          placeholder="(69) 99999-9999"
          value={formatWhatsapp(form.whatsapp)}
          onChange={(e) => setForm({ ...form, whatsapp: normalizeWhatsapp(e.target.value) })}
          aria-invalid={Boolean(errors.whatsapp)}
        />
        <FieldError message={errors.whatsapp} />
      </div>
      <button type="submit" className="btn btn-primary">Salvar dados</button>
    </form>
  );
}

const LINKS = [
  { to: '/perfil/enderecos', icon: 'pin', label: 'Meus endereços' },
  { to: '/perfil/cupons', icon: 'ticket', label: 'Cupons' },
  { to: '/pedidos', icon: 'clipboard', label: 'Meus pedidos' },
  { to: '/perfil/ajuda', icon: 'help', label: 'Ajuda e sobre a demonstração' },
];

export default function Profile() {
  const profile = useProfile();
  const toast = useToast();
  const [confirm, setConfirm] = useState(null);
  const [cityOpen, setCityOpen] = useState(false);
  const greeting = profile.consent && profile.profile.name ? `Olá, ${profile.profile.name.split(' ')[0]}!` : 'Olá!';

  const toggleConsent = (checked) => {
    if (checked) {
      profile.setConsent(true);
      toast.show({ message: 'Seus dados poderão ser salvos neste dispositivo.' });
    } else {
      setConfirm('consent');
    }
  };

  return (
    <Screen nav width="narrow" header={<AppHeader title="Perfil" />}>
      <section className="profile-head">
        <span className="avatar"><Icon name="user" size={30} /></span>
        <div>
          <h2>{greeting}</h2>
          <button type="button" className="link-gold profile-city" onClick={() => setCityOpen(true)}>
            <Icon name="pin" size={16} /> Unidade {profile.city.name}, {profile.city.uf} · Trocar
          </button>
        </div>
      </section>

      <label className="consent card">
        <input type="checkbox" checked={profile.consent} onChange={(e) => toggleConsent(e.target.checked)} />
        <span className="switch" aria-hidden="true" />
        <span>
          <strong>Salvar meus dados neste dispositivo</strong>
          <small>Nome, WhatsApp e endereços ficam apenas neste navegador. Nada é enviado.</small>
        </span>
      </label>
      {!storageAvailable && <p className="field-error">O armazenamento deste navegador está bloqueado; os dados valem só até fechar a página.</p>}

      {profile.consent && <ProfileForm key={profile.profile.name + profile.profile.whatsapp} />}

      <nav className="card link-list" aria-label="Opções do perfil">
        {LINKS.map((l) => (
          <Link key={l.to} to={l.to} className="link-row">
            <Icon name={l.icon} size={22} /> <span>{l.label}</span> <Icon name="chevronRight" size={20} />
          </Link>
        ))}
      </nav>

      <button type="button" className="btn btn-ghost-danger" onClick={() => setConfirm('reset')}>
        <Icon name="trashReset" size={20} /> Apagar dados da demonstração
      </button>
      <DemoNotice className="center" />

      <CityPicker open={cityOpen} onClose={() => setCityOpen(false)} />
      <ConfirmModal
        open={confirm === 'consent'}
        title="Parar de salvar dados?"
        message="Seu nome, WhatsApp e endereços salvos serão apagados deste dispositivo."
        confirmLabel="Apagar e desativar"
        danger
        onClose={() => setConfirm(null)}
        onConfirm={() => { profile.setConsent(false); setConfirm(null); toast.show({ message: 'Dados pessoais apagados.' }); }}
      />
      <ConfirmModal
        open={confirm === 'reset'}
        title="Apagar dados da demonstração?"
        message="Sacola, cupom, pedidos, perfil e endereços serão apagados deste dispositivo. Não dá para desfazer."
        confirmLabel="Apagar tudo"
        danger
        onClose={() => setConfirm(null)}
        onConfirm={profile.resetDemo}
      />
    </Screen>
  );
}
