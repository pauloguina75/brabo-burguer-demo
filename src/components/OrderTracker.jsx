// Acompanhamento do pedido com uma cena animada por etapa.
// Na demonstração quem avança as etapas é o botão; na versão real seria a loja.
import { orderStage } from '../lib/cart.js';
import { useProfile } from '../state/ProfileContext.jsx';
import { Icon } from './Icon.jsx';

function ReceivedScene() {
  return (
    <svg className="ts-svg ts-received" viewBox="0 0 160 120" aria-hidden="true" focusable="false">
      <g className="ts-paper">
        <rect x="52" y="14" width="56" height="78" rx="6" fill="#F5EFE3" />
        <rect x="66" y="8" width="28" height="12" rx="4" fill="#E3BF7C" />
        <path d="M62 34h36M62 44h30M62 54h34" stroke="#C9B9A0" strokeWidth="4" strokeLinecap="round" />
      </g>
      <circle className="ts-badge" cx="104" cy="84" r="20" fill="#2E9E57" />
      <path className="ts-tick" d="M95 84l6 6 12-13" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <g className="ts-sparks" stroke="#E3BF7C" strokeWidth="3" strokeLinecap="round">
        <path d="M128 62l7-5" /><path d="M131 80h9" /><path d="M128 98l7 5" />
      </g>
    </svg>
  );
}

function GrillScene() {
  return (
    <svg className="ts-svg ts-grill" viewBox="0 0 160 120" aria-hidden="true" focusable="false">
      <g className="ts-smoke" fill="none" stroke="rgba(245,239,227,.55)" strokeWidth="3" strokeLinecap="round">
        <path d="M62 40c-6-8 6-12 0-20" /><path d="M80 36c-6-8 6-12 0-20" /><path d="M98 40c-6-8 6-12 0-20" />
      </g>
      <g className="ts-patty">
        <ellipse cx="80" cy="61" rx="35" ry="10" fill="#8A4A2B" /><ellipse cx="74" cy="58" rx="18" ry="3" fill="#A8613A" />
        <path d="M50 62h60" stroke="#4A2414" strokeWidth="2.5" strokeDasharray="5 6" strokeLinecap="round" />
        <path className="ts-cheese" d="M48 54h64l-6 8-6-5-7 7-6-6-7 7-6-6-7 7-6-6-7 6z" fill="#F2B33D" />
      </g>
      <rect x="26" y="72" width="108" height="7" rx="3.5" fill="#3A332D" />
      <path d="M36 72v-2M56 72v-2M76 72v-2M96 72v-2M116 72v-2" stroke="#6B625A" strokeWidth="3" />
      <g className="ts-flames">
        <path className="ts-flame" d="M44 104c-8-8 0-14 4-22 4 8 12 14 4 22z" fill="#E8742A" />
        <path className="ts-flame ts-f2" d="M68 106c-9-9 0-16 5-26 5 10 13 17 5 26z" fill="#F29B32" />
        <path className="ts-flame ts-f3" d="M92 106c-9-9 0-16 5-26 5 10 13 17 5 26z" fill="#E8742A" />
        <path className="ts-flame ts-f4" d="M114 104c-8-8 0-14 4-22 4 8 12 14 4 22z" fill="#F29B32" />
        <path className="ts-flame ts-f2" d="M56 106c-5-5 0-9 3-14 3 5 8 9 3 14z" fill="#FFD36B" />
        <path className="ts-flame ts-f3" d="M102 106c-5-5 0-9 3-14 3 5 8 9 3 14z" fill="#FFD36B" />
      </g>
    </svg>
  );
}

/** Cores da Levai (bag e detalhes do motoboy). */
const LEVAI = { blue: '#0866F5', blueDark: '#0B3EA8', navy: '#071A46', green: '#3DD10F' };

function Wheel({ cx }) {
  return (
    <g className="ts-wheel">
      <circle cx={cx} cy="96" r="11" fill="#181512" stroke="#8A8178" strokeWidth="3" />
      <path d={`M${cx} 87v18M${cx - 9} 96h18`} stroke="#8A8178" strokeWidth="1.6" />
      <circle cx={cx} cy="96" r="3" fill="#C9D6EE" />
    </g>
  );
}

function OnTheWayScene() {
  return (
    <svg className="ts-svg ts-way ts-courier" viewBox="0 0 160 120" aria-hidden="true" focusable="false">
      <g className="ts-speed" stroke="rgba(245,239,227,.5)" strokeWidth="3" strokeLinecap="round">
        <path d="M4 50h12" /><path d="M0 64h14" /><path d="M6 78h10" />
      </g>
      <g className="ts-puff" fill="rgba(245,239,227,.55)">
        <circle cx="22" cy="95" r="3" /><circle cx="18" cy="92" r="4" />
      </g>
      <g className="ts-moto">
        {/* Bag de entrega */}
        <g className="ts-dbag">
          <rect x="20" y="38" width="36" height="32" rx="4" fill={LEVAI.blue} />
          <rect x="20" y="38" width="36" height="7" rx="3" fill={LEVAI.blueDark} />
          <rect x="20" y="58" width="36" height="4" fill={LEVAI.green} />
          <circle cx="38" cy="51" r="5.5" fill={LEVAI.green} />
          <path d="M36.4 48.4l3 2.6-3 2.6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* Scooter */}
        <path d="M28 88c0-12 8-18 20-18h30c6 0 8 6 8 12v6z" fill="#E6ECF5" />
        <rect x="52" y="64" width="24" height="6" rx="3" fill="#181512" />
        <rect x="84" y="82" width="26" height="6" rx="2" fill="#E6ECF5" />
        <path d="M104 88l6-28h6l-4 28z" fill={LEVAI.blue} />
        <path d="M114 60l8 36" stroke="#8A8178" strokeWidth="3" strokeLinecap="round" />
        <path d="M113 60v-8" stroke="#8A8178" strokeWidth="3" strokeLinecap="round" />
        <path d="M108 52l10-2" stroke="#181512" strokeWidth="4" strokeLinecap="round" />
        <circle className="ts-light" cx="119" cy="64" r="3.5" fill="#FFE7A0" />
        <path d="M111 86a11 11 0 0 1 22 0" fill="none" stroke={LEVAI.blue} strokeWidth="3.5" strokeLinecap="round" />
        <Wheel cx={46} />
        <Wheel cx={122} />
        {/* Motoboy */}
        <g className="ts-rider">
          <path d="M64 68l24 4 6 12" fill="none" stroke={LEVAI.navy} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="90" y="81" width="10" height="5" rx="2" fill="#181512" />
          <path d="M56 70l10-27 14 4-6 24z" fill={LEVAI.blueDark} />
          <path d="M61 60l15 4" stroke={LEVAI.green} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M75 48l21 8 14-3" fill="none" stroke={LEVAI.blueDark} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="110" cy="53" r="3" fill="#181512" />
          <circle cx="74" cy="34" r="10" fill={LEVAI.blue} />
          <path d="M66 30a10 10 0 0 1 13-6" fill="none" stroke={LEVAI.green} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M76 30h8a2 2 0 0 1 2 2v5H76z" fill="#0B1A33" />
        </g>
      </g>
      <path className="ts-road" d="M0 110h160" stroke="#E3BF7C" strokeWidth="3" strokeDasharray="14 12" />
    </svg>
  );
}

function ReadyScene() {
  return (
    <svg className="ts-svg ts-ready" viewBox="0 0 160 120" aria-hidden="true" focusable="false">
      <rect x="20" y="92" width="120" height="10" rx="3" fill="#6C3924" />
      <g className="ts-bag">
        <path d="M54 46h52l-4 46H58z" fill="#C98A3E" />
        <path d="M68 46v-6a12 12 0 0 1 24 0v6" fill="none" stroke="#80521E" strokeWidth="4" />
        <circle cx="80" cy="68" r="9" fill="#181512" />
        <path d="M76 68l3 3 5-6" fill="none" stroke="#E3BF7C" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <g className="ts-bell">
        <path d="M120 60a10 10 0 0 1 20 0v6h-20z" fill="#E3BF7C" />
        <rect x="116" y="66" width="28" height="4" rx="2" fill="#E3BF7C" />
        <circle cx="130" cy="47" r="3" fill="#E3BF7C" />
      </g>
      <g className="ts-sparks" stroke="#FFD36B" strokeWidth="3" strokeLinecap="round">
        <path d="M40 40l-6-6" /><path d="M36 58h-9" /><path d="M120 34l5-7" />
      </g>
    </svg>
  );
}

const CONFETTI = [
  [30, '#E3BF7C', 0], [50, '#B23A2B', 0.15], [70, '#3FCB6B', 0.3], [90, '#F2B33D', 0.05],
  [110, '#E3BF7C', 0.25], [130, '#B23A2B', 0.4], [40, '#F2B33D', 0.5], [120, '#3FCB6B', 0.6],
];

function DoneScene() {
  return (
    <svg className="ts-svg ts-done" viewBox="0 0 160 120" aria-hidden="true" focusable="false">
      {CONFETTI.map(([x, color, delay]) => (
        <rect key={`${x}-${color}`} className="ts-confetti" x={x} y="-8" width="6" height="10" rx="1.5" fill={color}
          style={{ animationDelay: `${delay}s` }} />
      ))}
      <circle className="ts-badge" cx="80" cy="62" r="34" fill="#2E9E57" />
      <path className="ts-tick ts-tick-lg" d="M64 62l11 11 21-23" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path className="ts-heart" d="M122 32c-4-6-12-3-10 3 1 4 10 9 10 9s9-5 10-9c2-6-6-9-10-3z" fill="#E0675A" />
    </svg>
  );
}

const SCENES = {
  received: ReceivedScene,
  grill: GrillScene,
  onTheWay: OnTheWayScene,
  ready: ReadyScene,
  delivered: DoneScene,
  pickedUp: DoneScene,
};

/** @param {{ order: object }} props */
export function OrderTracker({ order }) {
  const { setOrderStage } = useProfile();
  const { index, stage, stages, isLast } = orderStage(order);
  const Scene = SCENES[stage.id] ?? ReceivedScene;
  const progress = index / (stages.length - 1);

  return (
    <section className="tracker" aria-labelledby="tracker-title">
      <div className="tracker-stage" key={stage.id}>
        <div className="tracker-scene"><Scene /></div>
        <h2 id="tracker-title" className="tracker-title">{stage.title}</h2>
        <p className="tracker-text" aria-live="polite">{stage.text}</p>
      </div>

      <ol className="tracker-steps" style={{ '--progress': progress }}>
        {stages.map((s, i) => (
          <li key={s.id} className={`${i < index ? 'is-done' : ''} ${i === index ? 'is-current' : ''}`}>
            <span className="tracker-dot">{i < index ? <Icon name="check" size={14} strokeWidth={3} /> : i + 1}</span>
            <span className="tracker-label">{s.label}</span>
          </li>
        ))}
      </ol>

      {isLast ? (
        <button type="button" className="btn btn-secondary btn-block tracker-btn" onClick={() => setOrderStage(order.id, 0)}>
          <Icon name="refresh" size={18} /> Ver a simulação de novo
        </button>
      ) : (
        <button type="button" className="btn btn-primary btn-block tracker-btn" onClick={() => setOrderStage(order.id, index + 1)}>
          Avançar etapa: {stages[index + 1].label} <Icon name="chevronRight" size={18} />
        </button>
      )}
      <p className="tracker-hint">Simulação: na versão real, a loja atualiza cada etapa.</p>
    </section>
  );
}
