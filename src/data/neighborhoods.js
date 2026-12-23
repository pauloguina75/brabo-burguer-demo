import { DEFAULT_CITY_ID, getCity } from './demoConfig.js';

// Bairros, setores e áreas de Ariquemes para o seletor da demonstração.
// Compilação de fontes públicas (Câmara Municipal, recortes do Censo 2022 via MundiData,
// Lei Municipal nº 3.023/2026). Não é cadastro oficial nem área de cobertura de entrega.
const ARIQUEMES_NAMES = [
  '25 de Dezembro', 'Alto Jamari', 'Apoio da BR-421', 'Apoio Social', 'Área Especial 01',
  'Área Especial 02', 'Setor de Áreas Especiais', 'Bela Vista', 'Bom Jesus', 'Canteiro Central',
  'Colonial (Setor Colonial)', 'Coqueiral', 'Copamar', 'Dom Pedro I', 'Entre Rios', 'Flores',
  'Gerson Neco', 'Industrial Jamari', 'Jamari',
  'Jardim Alvorada', 'Jardim América', 'Jardim Bella Vista', 'Jardim das Flores',
  'Jardim das Palmeiras', 'Jardim das Pedras', 'Jardim do Vale', 'Jardim Eldorado',
  'Jardim Europa', 'Jardim Felicidade', 'Jardim Jorge Teixeira', 'Jardim Monte Alegre',
  'Jardim Paraná', 'Jardim Paulista', 'Jardim Paulista II', 'Jardim Paulistano',
  'Jardim Primavera', 'Jardim Rio de Janeiro', 'Jardim Vitória', 'Jardim Zona Sul',
  'Marechal Rondon', 'Marechal Rondon II', 'Monte Cristo', 'Monte Cristo II', 'Nova Londrina',
  'Nova União I', 'Nova União III', 'Parque das Gemas', 'Polo Moveleiro', 'Raio de Luz',
  'Recanto dos Pássaros', 'Renascer', 'Residencial Alvorada', 'Residencial de Ramos',
  'Residencial Eldorado', 'Rota do Sol', 'São Geraldo', 'São Geraldo II', 'São Luiz',
  'Sol Nascente', 'Trevo', 'Vida Nova', 'Vila do Sossego',
  'Setor 01', 'Setor 02', 'Setor 03', 'Setor 04', 'Setor 05', 'Setor 06', 'Setor 07',
  'Setor 08', 'Setor 09', 'Setor 10', 'Setor 11', 'Setor 12', 'Setor de Apoio Rodoviário',
  'Setor de Grandes Áreas', 'Setor Industrial',
  'Condomínio Ana Terra', 'Condomínio Bela Vista', 'Condomínio Duque de Caxias',
  'Condomínio Parque Tropical I', 'Condomínio Parque Tropical II', 'Condomínio Porto Belo',
  'Condomínio São Paulo', 'Condomínio Village Nipote', 'Condomínio Vila Bela',
];

// Ji-Paraná: compilação demonstrativa de bairros conhecidos, não é cadastro oficial
// nem área de entrega. O cliente sempre pode escolher "Outro bairro".
const JI_PARANA_NAMES = [
  'Centro', 'Nova Brasília', 'Urupá', 'Dois de Abril', 'Jardim dos Migrantes', 'Primavera',
  'Casa Preta', 'Nossa Senhora de Fátima', 'Jardim Aurélio Bernardi', 'Novo Ji-Paraná',
  'São Francisco', 'Bela Vista', 'Jardim Presidencial', 'Valparaíso', 'Boa Esperança',
  'Jorge Teixeira', 'Riachuelo', 'Jardim Capelasso', 'Parque São Pedro', 'Copas Verdes',
  'Alto Alegre', 'Vila Jotão', 'Habitar Brasil', 'BNH', 'Colina Park', 'Santiago',
  'Duque de Caxias', 'Jardim Vitória', 'São Bernardo', 'Mário Andreazza', 'Industrial',
  'Cafezinho', 'Liberdade', 'Novo Horizonte',
];

export const OTHER_NEIGHBORHOOD_ID = 'outro';

function slugify(name) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const collator = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });

function buildList(names) {
  return Object.freeze(
    [...new Set(names)].sort(collator.compare).map((name) => Object.freeze({ id: slugify(name), name })),
  );
}

const BY_CITY = Object.freeze({
  ariquemes: buildList(ARIQUEMES_NAMES),
  'ji-parana': buildList(JI_PARANA_NAMES),
});

/** Lista de Ariquemes (mantida para compatibilidade). */
export const NEIGHBORHOODS = BY_CITY.ariquemes;

export function neighborhoodsFor(cityId) {
  return BY_CITY[cityId] ?? BY_CITY[DEFAULT_CITY_ID];
}

/** Endereços antigos não têm cityId: eram todos de Ariquemes. */
export function addressCityId(address) {
  return address?.cityId || DEFAULT_CITY_ID;
}

export function getNeighborhood(id, cityId = DEFAULT_CITY_ID) {
  return neighborhoodsFor(cityId).find((n) => n.id === id) ?? null;
}

export function neighborhoodLabel(address) {
  if (!address) return '';
  if (address.neighborhoodId === OTHER_NEIGHBORHOOD_ID) return address.otherNeighborhood?.trim() ?? '';
  return getNeighborhood(address.neighborhoodId, addressCityId(address))?.name ?? '';
}

export function formatAddress(address) {
  if (!address) return '';
  const city = getCity(addressCityId(address));
  return `${String(address.street ?? '').trim()}, ${String(address.number ?? '').trim()} — ${neighborhoodLabel(address)}, ${city.name}–${city.uf}`;
}

// ---------- Sugestões de logradouro ----------
// Nomes comuns de ruas brasileiras + avenidas conhecidas de cada cidade. Servem só para
// agilizar a digitação; o cliente pode escrever qualquer endereço.
const COMMON_STREETS = [
  'Rua Juscelino Kubitschek', 'Rua Tiradentes', 'Rua Sete de Setembro', 'Rua Dom Pedro II',
  'Rua Rui Barbosa', 'Rua Marechal Deodoro', 'Rua Getúlio Vargas', 'Rua Castelo Branco',
  'Rua Santos Dumont', 'Rua Duque de Caxias', 'Rua Princesa Isabel', 'Rua Barão do Rio Branco',
  'Rua Rio de Janeiro', 'Rua São Paulo', 'Rua Paraná', 'Rua Bahia', 'Rua Goiás', 'Rua Mato Grosso',
  'Rua Amazonas', 'Rua Acre', 'Rua Pernambuco', 'Rua Ceará', 'Rua Minas Gerais', 'Rua Espírito Santo',
  'Rua das Flores', 'Rua das Palmeiras', 'Rua dos Pioneiros', 'Rua Quinze de Novembro',
  'Rua Floriano Peixoto', 'Rua Benjamin Constant', 'Rua Joaquim Nabuco', 'Rua Padre Anchieta',
  'Rua Castro Alves', 'Rua Machado de Assis', 'Rua Tancredo Neves', 'Rua Presidente Médici',
  'Rua Marechal Rondon', 'Rua Ipê', 'Rua Jatobá', 'Rua Mogno', 'Rua Cerejeira', 'Rua Seringueira',
  'Travessa Tiradentes', 'Alameda das Acácias',
];

const CITY_STREETS = Object.freeze({
  ariquemes: [
    'Avenida Tancredo Neves', 'Avenida Capitão Sílvio', 'Avenida Canaã', 'Avenida Jamari',
    'Avenida Juscelino Kubitschek', 'Avenida Candeias', 'Avenida Machadinho', 'Avenida Guaporé',
  ],
  'ji-parana': [
    'Avenida Marechal Rondon', 'Avenida Transcontinental', 'Avenida Brasil', 'Avenida Dois de Abril',
    'Avenida Aracaju', 'Avenida Ji-Paraná', 'Rua Seis de Maio',
  ],
});

export function streetsFor(cityId) {
  return [...(CITY_STREETS[cityId] ?? []), ...COMMON_STREETS];
}
