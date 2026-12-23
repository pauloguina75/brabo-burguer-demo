import { useState } from 'react';
import { Disclosure } from '../components/Controls.jsx';
import { Icon } from '../components/Icon.jsx';
import { AppHeader, DemoNotice, Screen, StoreStatusBadge } from '../components/Layout.jsx';
import { BRAND_EMAIL, DEMO, openingHoursText } from '../data/demoConfig.js';
import { useProfile } from '../state/ProfileContext.jsx';
import { formatBRL } from '../lib/money.js';

const FAQ = [
  {
    q: 'Este pedido chega no restaurante?',
    a: 'Não. Este app é uma demonstração: o pedido é simulado e fica salvo apenas neste dispositivo. Nada é enviado ao Brabo Burguer, ao WhatsApp ou a qualquer outro serviço.',
  },
  {
    q: 'O pagamento é cobrado?',
    a: 'Não. Pix, cartão e dinheiro são simulados. Nenhum QR Code real é gerado e nenhum dado de cartão é pedido.',
  },
  {
    q: 'Os preços são reais?',
    a: `Nomes, descrições, preços e adicionais vêm do cardápio público da loja de Ariquemes no WhatsMenu (a loja de Ji-Paraná tem cardápio próprio). Endereços, telefones e horários são os publicados pelas lojas. A taxa de entrega (${formatBRL(DEMO.deliveryFeeCents)}), o prazo (${DEMO.deliveryEta}) e o cupom ${DEMO.coupon.code} são apenas demonstrativos. As fotos são ilustrativas.`,
  },
  {
    q: 'Onde ficam meus dados?',
    a: 'Só neste navegador, e somente se você marcar “Salvar meus dados neste dispositivo”. Você pode apagar tudo em Perfil › Apagar dados da demonstração.',
  },
  {
    q: 'Como funciona o cupom?',
    a: `Use ${DEMO.coupon.code} na sacola para ${DEMO.coupon.percent}% de desconto nos produtos (a taxa de entrega não entra no desconto).`,
  },
  {
    q: 'A lista de bairros é a área de entrega?',
    a: 'Não. São listas compiladas de Ariquemes e Ji-Paraná apenas para a demonstração. Se o seu bairro não estiver nela, escolha “Outro bairro”.',
  },
];

export default function Help() {
  const [open, setOpen] = useState(0);
  const { cityId, city } = useProfile();
  const hours = openingHoursText(cityId);
  return (
    <Screen width="narrow" header={<AppHeader variant="back" title="Ajuda" backFallback="/perfil" />}>
      <section className="card store-card" aria-labelledby="store-title">
        <div className="store-card-head">
          <h2 id="store-title" className="section-title">{DEMO.storeName} · {city.name}</h2>
          <StoreStatusBadge className="store-status-light" />
        </div>
        <p><Icon name="store" size={18} /> {city.storeAddress}</p>
        <p><Icon name="chat" size={18} /> WhatsApp e telefone: {city.phone}</p>
        <p><Icon name="star" size={18} /> <span>Instagram: <a className="link-gold" href={`https://www.instagram.com/${city.instagram}/`} target="_blank" rel="noopener noreferrer">@{city.instagram}</a></span></p>
        <p><Icon name="info" size={18} /> {BRAND_EMAIL}</p>
        <p><Icon name="moto" size={18} /> {city.deliveryInfo ?? 'Entrega e retirada no balcão'}</p>
        <div className="store-hours">
          <h3><Icon name="clock" size={18} /> Horário de funcionamento</h3>
          <dl>
            {hours.map((h) => (
              <div key={h.days}><dt>{h.days}</dt><dd>{h.text}</dd></div>
            ))}
          </dl>
          <p className="section-hint">Fonte: {city.hoursSource}.</p>
        </div>
      </section>
      <h2 className="section-heading">Perguntas frequentes</h2>
      <div className="faq">
        {FAQ.map((item, i) => (
          <Disclosure key={item.q} title={item.q} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)}>
            <p>{item.a}</p>
          </Disclosure>
        ))}
      </div>
      <p className="section-hint center">{DEMO.menuSource}.</p>
      <DemoNotice className="center" />
    </Screen>
  );
}
