import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { ASSETS } from '../data/assets.js';
import { CITIES, DEMO, getCity, storeAddressFor, storeStatus } from '../data/demoConfig.js';
import { useCart } from '../state/CartContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';
import { Modal } from './Controls.jsx';
import { Icon } from './Icon.jsx';
import { useLoader, useToast } from './Toast.jsx';

/** Logo real do Brabo Burguer (selo do perfil no WhatsMenu, recortado em círculo). */
export function Logo({ size = 46, className = '' }) {
  return <img className={`logo ${className}`} src={ASSETS.logo} width={size} height={size} alt="Brabo Burguer" decoding="async" />;
}

/** Selo "Aberto agora / Fechado", atualizado a cada minuto. */
/** Situação da loja da cidade escolhida, recalculada a cada minuto. */
export function useStoreStatus() {
  const { cityId } = useProfile();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);
  return storeStatus(cityId, now);
}

/** Aviso de loja fechada (na demonstração o pedido continua liberado). */
export function ClosedNotice({ className = '' }) {
  const status = useStoreStatus();
  const { city } = useProfile();
  if (status.isOpen) return null;
  return (
    <p className={`closed-notice ${className}`} role="note">
      <Icon name="clock" size={20} />
      <span><strong>Loja de {city.name} fechada agora</strong> ({status.detail}). Nesta demonstração você pode pedir mesmo assim.</span>
    </p>
  );
}

export function StoreStatusBadge({ className = '' }) {
  const status = useStoreStatus();
  return (
    <span className={`store-status ${status.isOpen ? 'is-open' : 'is-closed'} ${className}`}>
      <span className="store-status-dot" aria-hidden="true" />
      <strong>{status.label}</strong> · {status.detail}
    </span>
  );
}

/** Troca de cidade com o carregamento do hambúrguer (efeito visual da demonstração). */
export function useCityChange() {
  const profile = useProfile();
  const { runLoader } = useLoader();
  const toast = useToast();
  return async (id) => {
    if (id === profile.cityId) return;
    const city = getCity(id);
    const done = runLoader(`Levando o Brabo para ${city.name}`, DEMO.cityChangeLoaderMs);
    profile.setCity(id);
    await done;
    toast.show({ message: `Pronto! Você está em ${city.name}–${city.uf}.` });
  };
}

/** Seletor de cidade (Ariquemes / Ji-Paraná). */
export function CityPicker({ open, onClose }) {
  const { cityId } = useProfile();
  const changeCity = useCityChange();
  const choose = (id) => {
    onClose();
    changeCity(id);
  };
  return (
    <Modal open={open} title="Onde você está?" onClose={onClose}>
      <div className="city-list" role="radiogroup" aria-label="Cidade">
        {CITIES.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={c.id === cityId}
            className={`city-option ${c.id === cityId ? 'is-selected' : ''}`}
            onClick={() => choose(c.id)}
          >
            <span className="city-pin"><Icon name="pin" size={22} /></span>
            <span className="city-text">
              <strong>{c.name}, {c.uf}</strong>
              <small>{storeAddressFor(c.id)}</small>
            </span>
            {c.id === cityId && <Icon name="check" size={20} />}
          </button>
        ))}
      </div>
      <p className="section-hint">O cardápio e os preços são os mesmos nas duas cidades.</p>
    </Modal>
  );
}

function useBack(fallback = '/') {
  const navigate = useNavigate();
  return () => {
    if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
    else navigate(fallback, { replace: true });
  };
}

const MENU_LINKS = [
  { to: '/', label: 'Início', icon: 'home' },
  { to: '/cardapio', label: 'Cardápio', icon: 'burger' },
  { to: '/pedidos', label: 'Pedidos', icon: 'clipboard' },
  { to: '/perfil', label: 'Perfil', icon: 'user' },
  { to: '/perfil/ajuda', label: 'Sobre', icon: 'info' },
];

function MenuDrawer({ open, onClose, onCity }) {
  const { city } = useProfile();
  const firstLink = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    firstLink.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.classList.add('no-scroll');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('no-scroll');
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="drawer-layer" role="presentation" onClick={onClose}>
      <nav className="drawer" aria-label="Menu principal" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <Logo size={44} />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar menu">
            <Icon name="close" />
          </button>
        </div>
        <button type="button" className="drawer-unit" onClick={() => { onClose(); onCity(); }}>
          <Icon name="pin" size={18} /> Unidade {city.name}, {city.uf} <span className="drawer-change">Trocar</span>
        </button>
        <ul>
          {MENU_LINKS.map((l, i) => (
            <li key={l.to}>
              <Link ref={i === 0 ? firstLink : undefined} to={l.to} onClick={onClose} className="drawer-link">
                <Icon name={l.icon} size={22} /> {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="drawer-note">{DEMO.notice}</p>
      </nav>
    </div>
  );
}

/**
 * @param {{ variant?: 'home'|'title'|'back', title?: string, showBag?: boolean, onBack?: () => void, backFallback?: string }} props
 */
export function AppHeader({ variant = 'title', title = '', showBag = true, onBack, backFallback = '/' }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const { units } = useCart();
  const { city } = useProfile();
  const back = useBack(backFallback);
  const left = variant === 'back'
    ? <button type="button" className="icon-btn" onClick={onBack ?? back} aria-label="Voltar"><Icon name="back" /></button>
    : <button type="button" className="icon-btn" onClick={() => setMenuOpen(true)} aria-label="Abrir menu"><Icon name="menu" /></button>;
  const label = variant === 'home'
    ? (
      <button type="button" className="header-location" onClick={() => setCityOpen(true)} aria-label={`Cidade: ${city.name}, ${city.uf}. Trocar cidade`}>
        <Icon name="pin" size={16} />
        <span className="header-city">{city.name}<span className="uf">, {city.uf}</span></span>
        <Icon name="chevronDown" size={16} className="header-chevron" />
      </button>
    )
    : <h1 className="header-title">{title}</h1>;
  const bag = (
    <Link to="/sacola" className="icon-btn bag-btn" aria-label={`Minha sacola, ${units} ${units === 1 ? 'item' : 'itens'}`}>
      <Icon name="bag" size={26} />
      <span className={`badge ${units > 0 ? 'badge-on' : ''}`}>{units}</span>
    </Link>
  );
  return (
    <header className={`app-header app-header-${variant}`}>
      <div className="app-header-inner">
        <div className="header-left">{left}{label}</div>
        <Link to="/" className="header-logo" aria-label="Brabo Burguer — início"><Logo /></Link>
        <div className="header-right">{showBag ? bag : null}</div>
      </div>
      <MenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} onCity={() => setCityOpen(true)} />
      <CityPicker open={cityOpen} onClose={() => setCityOpen(false)} />
    </header>
  );
}

const TABS = [
  { to: '/', label: 'Início', icon: 'home', end: true },
  { to: '/cardapio', label: 'Cardápio', icon: 'burger' },
  { to: '/pedidos', label: 'Pedidos', icon: 'clipboard' },
  { to: '/perfil', label: 'Perfil', icon: 'user' },
];

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Navegação principal">
      <div className="bottom-nav-inner">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className="tab">
            <Icon name={t.icon} size={24} />
            <span>{t.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export function DemoNotice({ className = '' }) {
  return (
    <p className={`demo-notice ${className}`}>
      <Icon name="info" size={16} /> {DEMO.notice}
    </p>
  );
}

const FLY_MS = 700;
const FLY_MAX_SIZE = 150;
const FLY_ARC_PX = 140;
const FLY_TOP_MARGIN = 12;
const FLY_STEPS = 12;
const BAG_WAIT_FRAMES = 20;

/** Faz o ícone da sacola "pular" (reinicia a animação se já estiver rodando). */
function bumpBag() {
  const bag = document.querySelector('.bag-btn');
  if (!bag) return;
  bag.classList.remove('bag-bump');
  void bag.offsetWidth;
  bag.classList.add('bag-bump');
}

/** Espera alguns quadros até o ícone da sacola existir (a tela muda logo depois de adicionar). */
function whenBagReady(callback, frames = BAG_WAIT_FRAMES) {
  const bag = document.querySelector('.bag-btn');
  if (bag || frames <= 0) { callback(bag); return; }
  requestAnimationFrame(() => whenBagReady(callback, frames - 1));
}

/**
 * Animação de "item voando para a sacola": uma cópia da foto faz um arco até o ícone da sacola,
 * que dá um pulinho ao receber. A cópia fica no <body>, então sobrevive à troca de tela.
 * @param {Element|null} sourceEl
 */
export function flyToBag(sourceEl) {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !sourceEl || typeof sourceEl.animate !== 'function') {
    whenBagReady(() => bumpBag());
    return;
  }
  const from = sourceEl.getBoundingClientRect();
  const size = Math.min(from.width, from.height, FLY_MAX_SIZE);
  const startX = from.left + from.width / 2 - size / 2;
  const startY = from.top + from.height / 2 - size / 2;
  const flyer = sourceEl.cloneNode(true);
  flyer.removeAttribute('id');
  flyer.setAttribute('aria-hidden', 'true');
  flyer.classList.add('fly-item');
  Object.assign(flyer.style, { left: `${startX}px`, top: `${startY}px`, width: `${size}px`, height: `${size}px` });
  document.body.appendChild(flyer);

  whenBagReady((bag) => {
    if (!bag) { flyer.remove(); return; }
    const to = bag.getBoundingClientRect();
    const dx = to.left + to.width / 2 - (startX + size / 2);
    const dy = to.top + to.height / 2 - (startY + size / 2);
    // Ponto de controle do arco; limitado para o topo da curva (≈ metade dele) não sair da tela.
    const minPeak = 2 * (FLY_TOP_MARGIN - startY - dy / 4);
    const peak = Math.max(Math.min(0, dy) - FLY_ARC_PX, minPeak);
    const endScale = 22 / size;
    const frames = Array.from({ length: FLY_STEPS + 1 }, (_, i) => {
      const t = i / FLY_STEPS;
      const x = dx * t;
      const y = 2 * (1 - t) * t * peak + t * t * dy;
      const scale = 1 + (endScale - 1) * t * t;
      return { transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity: t > 0.85 ? 0.7 : 1 };
    });
    const flight = flyer.animate(frames, { duration: FLY_MS, easing: 'cubic-bezier(.4, 0, .6, 1)', fill: 'forwards' });
    flight.onfinish = () => { flyer.remove(); bumpBag(); };
    flight.oncancel = () => flyer.remove();
  });
}

/**
 * Estrutura de tela: cabeçalho, conteúdo, e tab bar OU barra de ação fixa.
 * @param {{ header: React.ReactNode, children: React.ReactNode, nav?: boolean, actionBar?: React.ReactNode,
 *   width?: 'wide'|'narrow', before?: React.ReactNode, className?: string }} props
 */
export function Screen({ header, children, nav = false, actionBar = null, width = 'wide', before = null, className = '' }) {
  const bottom = nav ? 'has-nav' : actionBar ? 'has-action' : '';
  return (
    <div className={`screen ${bottom}`}>
      {header}
      {before}
      <main className={`screen-main container container-${width} ${className}`}>{children}</main>
      {nav && <BottomNav />}
      {actionBar && (
        <div className="action-bar">
          <div className={`action-bar-inner container container-${width}`}>{actionBar}</div>
        </div>
      )}
    </div>
  );
}

const scrollPositions = new Map();

/** Restaura a rolagem ao voltar (POP) e sobe ao topo em navegação nova. */
export function ScrollManager() {
  const location = useLocation();
  const navType = useNavigationType();
  const keyRef = useRef(location.key);

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const onScroll = () => scrollPositions.set(keyRef.current, window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    keyRef.current = location.key;
    const saved = scrollPositions.get(location.key);
    if (navType === 'POP' && saved != null) {
      requestAnimationFrame(() => window.scrollTo(0, saved));
    } else if (navType !== 'REPLACE' || location.pathname !== '/cardapio') {
      window.scrollTo(0, 0);
    }
  }, [location.key, location.pathname, navType]);

  return null;
}
