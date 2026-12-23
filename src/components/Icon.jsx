// Ícones vetoriais de traço simples (24×24, stroke 1.8), desenhados para o protótipo.
const c = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const PATHS = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  pin: `M12 21s-6.5-5.8-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21z${c(12, 9.8, 2.3)}`,
  bag: 'M5.5 8h13l-1.1 12.2a1 1 0 0 1-1 .8H7.6a1 1 0 0 1-1-.8L5.5 8zM9 8V6.8a3 3 0 0 1 6 0V8',
  back: 'M15 5l-7 7 7 7',
  chevronDown: 'M6 9l6 6 6-6',
  chevronUp: 'M6 15l6-6 6 6',
  chevronRight: 'M9 6l6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  search: `${c(11, 11, 6.5)}M16 16l4.5 4.5`,
  close: 'M6 6l12 12M18 6L6 18',
  home: 'M4 11.2L12 4l8 7.2V20h-5.2v-5.6H9.2V20H4z',
  burger: 'M4.5 11a7.5 5.5 0 0 1 15 0zM3.5 14h17M5 17h14l-.8 2.2a1 1 0 0 1-1 .8H6.8a1 1 0 0 1-1-.8L5 17zM9 8h.01M12 7h.01M15 8h.01',
  combo: 'M2.5 13.5a5.5 4.2 0 0 1 11 0zM2 16h12.5M3.3 18.5h10l-.4 1.5H3.7zM15.5 9h6l-1.1 11h-3.8zM18.5 9V5.5l2-1.5',
  fries: 'M6.5 10.5l1.4 9.5h8.2l1.4-9.5zM8 10.5L7 4.5M10.5 10.5l-.3-7M13.5 10.5l.3-7M16 10.5l1-6',
  drink: 'M7 8h10l-1.3 12.2a1 1 0 0 1-1 .8H9.3a1 1 0 0 1-1-.8zM12.5 8l1.3-4.5h3',
  dessert: 'M5.5 12h13l-2 8h-9zM6.5 12a5.5 5 0 0 1 11 0M12 4v2.5',
  candy: `${c(12, 12, 4.5)}M7.5 12L3 9v6zM16.5 12L21 9v6z`,
  clipboard: 'M8 5H6.5A1.5 1.5 0 0 0 5 6.5v13A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 17.5 5H16M9 3.5h6V6.5H9zM8.5 11h7M8.5 15h5',
  user: `${c(12, 8, 4)}M4.5 20.5a7.5 6.5 0 0 1 15 0`,
  sliders: `M4 8h9M17 8h3M4 16h3M11 16h9${c(15, 8, 2)}${c(9, 16, 2)}`,
  check: 'M5 12.5l4.5 4.5L19 7',
  trash: 'M4.5 7h15M10 7V4.5h4V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5',
  pencil: 'M4.5 19.5l1-4.2L16 4.8l3.2 3.2L8.7 18.5zM14 6.8l3.2 3.2',
  ticket: 'M3.5 7.5h17v3a1.5 1.5 0 0 0 0 3v3h-17v-3a1.5 1.5 0 0 0 0-3zM14 7.5v9',
  moto: `${c(6, 17, 2.6)}${c(18, 17, 2.6)}M8.6 17h6.2l2-6h-4M13.8 6.5h2.7l2 5M2.5 13h6.5l2.2 4`,
  store: 'M4 10l1.5-5h13L20 10M4 10a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5 11.5V20h14v-8.5M10 20v-5h4v5',
  receipt: 'M6 3.5h12V21l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z',
  info: `${c(12, 12, 9)}M12 11v5.5M12 7.8v.4`,
  alert: 'M12 4l9 16H3zM12 10v4.5M12 17.2v.3',
  chat: 'M4 5h16v11H9.5L5 20v-4H4z',
  pix: 'M12 3.5l8.5 8.5-8.5 8.5L3.5 12zM8.5 12h7',
  card: 'M3 6.5h18v11H3zM3 10h18M6.5 14.5h4',
  cash: `M3 7h18v10H3z${c(12, 12, 2.6)}M6 10v4M18 10v4`,
  arrowRight: 'M5 12h14M13 6l6 6-6 6',
  star: 'M12 4l2.5 5.1 5.5.8-4 3.9.9 5.5L12 16.7l-4.9 2.6.9-5.5-4-3.9 5.5-.8z',
  refresh: 'M4.5 12a7.5 7.5 0 0 1 13.2-4.9L20 9.5M20 4.5v5h-5M19.5 12a7.5 7.5 0 0 1-13.2 4.9L4 14.5M4 19.5v-5h5',
  help: `${c(12, 12, 9)}M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.7.3-1.2.9-1.2 1.6v.6M12 16.8v.3`,
  sauce: 'M5 13h14l-1.5 5.5a1 1 0 0 1-1 .7h-9a1 1 0 0 1-1-.7zM7.5 13c0-3 2-4.5 4.5-6 2.5 1.5 4.5 3 4.5 6',
  addon: `${c(12, 12, 8.5)}M12 8v8M8 12h8`,
  trashReset: 'M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13',
  clock: `${c(12, 12, 8.5)}M12 7.5V12l3 2`,
};

/**
 * @param {{ name: keyof typeof PATHS, size?: number, className?: string, title?: string, strokeWidth?: number }} props
 */
export function Icon({ name, size = 24, className = '', title, strokeWidth = 1.8 }) {
  const d = PATHS[name] ?? PATHS.info;
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      focusable="false"
    >
      {title && <title>{title}</title>}
      <path d={d} />
    </svg>
  );
}
