import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';

const ToastContext = createContext(null);
const TOAST_MS = 2800;

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const hide = useCallback(() => setToast(null), []);

  /** @param {{message: string, actionLabel?: string, onAction?: () => void, tone?: 'success'|'error'|'info'}} t */
  const show = useCallback((t) => {
    clearTimeout(timer.current);
    setToast({ ...t, key: Date.now() });
    timer.current = setTimeout(() => setToast(null), t.duration ?? TOAST_MS);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const value = useMemo(() => ({ toast, show, hide }), [toast, show, hide]);
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast precisa estar dentro de ToastProvider');
  return ctx;
}

export function ToastHost() {
  const { toast, hide } = useToast();
  const tone = toast?.tone ?? 'success';
  const icon = tone === 'error' ? 'alert' : tone === 'info' ? 'info' : 'check';
  const handleAction = () => {
    toast.onAction?.();
    hide();
  };
  return (
    <div className="toast-region" aria-live="polite" role="status">
      {toast && (
        <div key={toast.key} className={`toast toast-${tone}`}>
          <Icon name={icon} size={20} />
          <span className="toast-message">{toast.message}</span>
          {toast.actionLabel && (
            <button type="button" className="toast-action" onClick={handleAction}>
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ---------- Carregamento "show" com hambúrguer montando ----------
const LoaderContext = createContext(null);

export function LoaderProvider({ children }) {
  const [loading, setLoading] = useState(null);
  const timer = useRef(null);

  /** Mostra o hambúrguer animado por `ms` e resolve quando some. */
  const runLoader = useCallback((message, ms) => new Promise((resolve) => {
    clearTimeout(timer.current);
    setLoading({ message, key: Date.now() });
    timer.current = setTimeout(() => {
      setLoading(null);
      resolve();
    }, ms);
  }), []);
  useEffect(() => {
    document.body.classList.toggle('no-scroll', Boolean(loading));
  }, [loading]);

  const value = useMemo(() => ({ loading, runLoader }), [loading, runLoader]);
  return <LoaderContext.Provider value={value}>{children}</LoaderContext.Provider>;
}

export function useLoader() {
  const ctx = useContext(LoaderContext);
  if (!ctx) throw new Error('useLoader precisa estar dentro de LoaderProvider');
  return ctx;
}

export function BurgerLoader({ message }) {
  return (
    <div className="burger-loader" role="status" aria-live="assertive" aria-busy="true">
      <svg className="bl-svg" viewBox="0 0 140 130" aria-hidden="true" focusable="false">
        <g className="bl-steam">
          <path d="M52 16c-5-6 5-9 0-15" />
          <path d="M70 13c-5-6 5-9 0-15" />
          <path d="M88 16c-5-6 5-9 0-15" />
        </g>
        <ellipse className="bl-shadow" cx="70" cy="121" rx="46" ry="5" />
        <g className="bl-layer bl-1"><path d="M22 98h96c0 10-8 16-18 16H40c-10 0-18-6-18-16z" fill="#C98A3E" /></g>
        <g className="bl-layer bl-2"><rect x="18" y="84" width="104" height="15" rx="7.5" fill="#5A2E1C" /><path d="M26 88h88" stroke="#3E1E12" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 7" /></g>
        <g className="bl-layer bl-3"><path d="M16 78h108l-8 9-7-5-9 9-8-7-9 8-8-7-9 7-8-8-9 9-8-6-8 6-9-8z" fill="#F2B33D" /></g>
        <g className="bl-layer bl-4"><rect x="22" y="70" width="96" height="9" rx="4.5" fill="#D9462E" /></g>
        <g className="bl-layer bl-5"><path d="M14 66c6-6 10 4 16-2s10 4 16-2 10 4 16-2 10 4 16-2 10 4 16-2 10 4 16-2 8 3 10 2v6H14z" fill="#6DB33F" /></g>
        <g className="bl-layer bl-6">
          <path d="M18 64c0-26 23-42 52-42s52 16 52 42z" fill="#D9984A" />
          <path d="M28 54c4-14 18-24 34-26" stroke="#E9B46A" strokeWidth="4" fill="none" strokeLinecap="round" />
          <g fill="#F6E3B4">
            <ellipse cx="50" cy="40" rx="3" ry="1.6" transform="rotate(-20 50 40)" />
            <ellipse cx="66" cy="33" rx="3" ry="1.6" transform="rotate(10 66 33)" />
            <ellipse cx="84" cy="38" rx="3" ry="1.6" transform="rotate(25 84 38)" />
            <ellipse cx="58" cy="50" rx="3" ry="1.6" transform="rotate(-5 58 50)" />
            <ellipse cx="78" cy="51" rx="3" ry="1.6" transform="rotate(15 78 51)" />
            <ellipse cx="96" cy="50" rx="3" ry="1.6" transform="rotate(30 96 50)" />
            <ellipse cx="40" cy="52" rx="3" ry="1.6" transform="rotate(-30 40 52)" />
          </g>
        </g>
      </svg>
      <p className="bl-message">{message}<span className="bl-dots" aria-hidden="true"><span>.</span><span>.</span><span>.</span></span></p>
      <p className="bl-brand">Brabo Burguer</p>
    </div>
  );
}

export function LoaderHost() {
  const { loading } = useLoader();
  return loading ? <BurgerLoader key={loading.key} message={loading.message} /> : null;
}
