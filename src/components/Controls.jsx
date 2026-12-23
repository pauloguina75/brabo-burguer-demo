import { useEffect, useId, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './Icon.jsx';

/**
 * Stepper − valor +. Se onBelowMin for passado, o "−" no mínimo continua ativo e o chama (ex.: remover).
 * @param {{ value: number, min?: number, max?: number, onChange: (v: number) => void, onBelowMin?: () => void,
 *   label: string, size?: 'sm'|'md', disabledPlus?: boolean }} props
 */
export function QuantityStepper({ value, min = 0, max = 99, onChange, onBelowMin, label, size = 'md', disabledPlus = false }) {
  const atMin = value <= min;
  const minusDisabled = atMin && !onBelowMin;
  const plusDisabled = value >= max || disabledPlus;
  const handleMinus = () => (atMin ? onBelowMin?.() : onChange(value - 1));
  return (
    <div className={`stepper stepper-${size}`} role="group" aria-label={label}>
      <button type="button" onClick={handleMinus} disabled={minusDisabled} aria-label={`Diminuir ${label}`}>
        <Icon name={atMin && onBelowMin ? 'trash' : 'minus'} size={size === 'sm' ? 16 : 20} />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={plusDisabled} aria-label={`Aumentar ${label}`}>
        <Icon name="plus" size={size === 'sm' ? 16 : 20} />
      </button>
    </div>
  );
}

/**
 * Diálogo simples (confirmações, cupom, seletor de bairro). Fecha com Esc e devolve o foco.
 * @param {{ open: boolean, title: string, onClose: () => void, children: React.ReactNode, actions?: React.ReactNode, sheet?: boolean }} props
 */
export function Modal({ open, title, onClose, children, actions = null, sheet = false }) {
  const titleId = useId();
  const panel = useRef(null);
  const opener = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    opener.current = document.activeElement;
    const focusable = panel.current?.querySelector('input, button:not([data-close]), [href]');
    (focusable ?? panel.current)?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.classList.add('no-scroll');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('no-scroll');
      opener.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className={`modal-layer ${sheet ? 'modal-sheet' : ''}`} role="presentation" onClick={onClose}>
      <div
        ref={panel}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-btn icon-btn-light" data-close onClick={onClose} aria-label="Fechar">
            <Icon name="close" />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {actions && <div className="modal-actions">{actions}</div>}
      </div>
    </div>
  );
}

export function ConfirmModal({ open, title, message, confirmLabel, cancelLabel = 'Cancelar', onConfirm, onClose, danger = false }) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      actions={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>{cancelLabel}</button>
          <button type="button" className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>{confirmLabel}</button>
        </>
      )}
    >
      <p>{message}</p>
    </Modal>
  );
}

/** @param {{ icon: string, title: string, text?: string, actionLabel?: string, actionTo?: string, onAction?: () => void }} props */
export function EmptyState({ icon, title, text, actionLabel, actionTo, onAction }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon name={icon} size={30} /></span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {actionLabel && actionTo && <Link to={actionTo} className="btn btn-primary">{actionLabel}</Link>}
      {actionLabel && onAction && !actionTo && (
        <button type="button" className="btn btn-primary" onClick={onAction}>{actionLabel}</button>
      )}
    </div>
  );
}

/** Seção recolhível com linha inteira clicável. */
export function Disclosure({ icon, title, subtitle, open, onToggle, children, className = '' }) {
  const id = useId();
  return (
    <section className={`disclosure ${open ? 'is-open' : ''} ${className}`}>
      <button type="button" className="disclosure-head" aria-expanded={open} aria-controls={id} onClick={onToggle}>
        {icon && <span className="disclosure-icon"><Icon name={icon} size={24} /></span>}
        <span className="disclosure-text">
          <strong>{title}</strong>
          {subtitle && <small>{subtitle}</small>}
        </span>
        <Icon name="chevronDown" className="disclosure-chevron" size={22} />
      </button>
      <div id={id} className="disclosure-panel" hidden={!open}>{children}</div>
    </section>
  );
}

export function FieldError({ id, message }) {
  if (!message) return null;
  return <p className="field-error" id={id} role="alert"><Icon name="alert" size={14} /> {message}</p>;
}

/** Pincelada dourada decorativa usada sob títulos (como nas referências visuais). */
export function BrushLine({ className = '' }) {
  return (
    <svg className={`brush-line ${className}`} viewBox="0 0 240 16" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M3 9C52 2.6 124 .6 235 1.8c3.6 0 4.4 4.6.8 5.2C160 9.6 92 11.8 7 15.2c-6 .3-7.6-5.4-4-6.2z" />
    </svg>
  );
}

/**
 * Aplica uma transformação ao texto digitado (ex.: maiúsculas) sem fazer o cursor pular.
 * A transformação precisa manter o tamanho do texto.
 * @param {React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>} event
 * @param {(value: string) => string} transform
 */
export function transformTyped(event, transform) {
  const el = event.target;
  const { selectionStart, selectionEnd } = el;
  const next = transform(el.value);
  if (next !== el.value && selectionStart != null) {
    requestAnimationFrame(() => {
      try { el.setSelectionRange(selectionStart, selectionEnd); } catch { /* campo sem seleção */ }
    });
  }
  return next;
}
