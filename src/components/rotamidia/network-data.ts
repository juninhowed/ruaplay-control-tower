/** Escala do mapa: 1 unidade de coordenada = 75 m no terreno. */
export const KM_PER_UNIT = 0.075;
const MAP_ORIGIN = { lat: -25.55, lng: -49.32 };
const KM_PER_DEG_LAT = 111.2;
const KM_PER_DEG_LNG = 100.4;
export type MapPoint = { x: number; y: number };
/** Converte latitude/longitude reais para as coordenadas planas usadas na operação. */
export function project(lat: number, lng: number): MapPoint {
  return {
    x: 400 + ((lng - MAP_ORIGIN.lng) * KM_PER_DEG_LNG) / KM_PER_UNIT,
    y: 215 - ((lat - MAP_ORIGIN.lat) * KM_PER_DEG_LAT) / KM_PER_UNIT,
  };
}
export function unproject(point: MapPoint): [number, number] {
  return [
    MAP_ORIGIN.lat - ((point.y - 215) * KM_PER_UNIT) / KM_PER_DEG_LAT,
    MAP_ORIGIN.lng + ((point.x - 400) * KM_PER_UNIT) / KM_PER_DEG_LNG,
  ];
}
/** Distância em linha reta, em km. */
export function distanceKm(a: MapPoint, b: MapPoint) {
  return Math.hypot(a.x - b.x, a.y - b.y) * KM_PER_UNIT;
}
export function formatKm(km: number) {
  return `${km.toFixed(1).replace(".", ",")} km`;
}
/** Estimativa de percurso por ruas (fator 1,3 sobre a linha reta) a 28 km/h, mais 3 min de parada. */
export function estimateTrip(a: MapPoint, b: MapPoint) {
  const km = distanceKm(a, b) * 1.3;
  return { km, minutes: Math.round((km / 28) * 60) + 3 };
}
export type Polo = {
  id: string;
  name: string;
  label: string;
  description: string;
  color: string;
};
export const polos: Polo[] = [
  {
    id: "araucaria",
    name: "Araucária",
    label: "Polo 1 • Araucária",
    description: "Base local e corredor Sul",
    color: "primary",
  },
  {
    id: "sul",
    name: "Sul / Fazenda Rio Grande",
    label: "Polo 2 • Sul / Fazenda Rio Grande",
    description: "Eixo Sul e Sudoeste de Curitiba",
    color: "info",
  },
  {
    id: "centro",
    name: "Centro / Portão",
    label: "Polo 3 • Centro / Portão",
    description: "Centro, comércio de rua e shopping",
    color: "media",
  },
];
export type PoloId = string;
export type Hub = {
  id: string;
  name: string;
  address: string;
  city: string;
  neighborhood: string;
  polo: PoloId;
  closing: string;
  rating: string;
  x: number;
  y: number;
  media: string;
  operation: string;
};
export const hubs: Hub[] = [
  {
    id: "araucaria",
    name: "Araucária",
    address: "Av. Dr. Vítor do Amaral, 33",
    city: "Araucária",
    neighborhood: "Centro",
    polo: "araucaria",
    closing: "20:00",
    rating: "5,0",
    ...project(-25.5802, -49.3961),
    media: "Comércio central e serviços locais",
    operation: "Base de despacho e reposição para ações no Centro.",
  },
  {
    id: "capela",
    name: "Capela Velha",
    address: "R. Avestruz, 321",
    city: "Araucária",
    neighborhood: "Capela Velha",
    polo: "araucaria",
    closing: "20:00",
    rating: "5,0",
    ...project(-25.5519, -49.3942),
    media: "Promoções direcionadas ao bairro",
    operation: "Ligação de motorádio com a base de Araucária.",
  },
  {
    id: "fazendinha",
    name: "Fazendinha",
    address: "R. Raul Pompéia, 377",
    city: "Curitiba",
    neighborhood: "Fazendinha",
    polo: "sul",
    closing: "20:00",
    rating: "5,0",
    ...project(-25.4774, -49.3345),
    media: "Campanhas de bairro e trânsito de passagem",
    operation: "Ponte entre Araucária, CIC e Portão.",
  },
  {
    id: "cic",
    name: "CIC",
    address: "Rua Lea Moreira de Souza Moura, 245 – Loja 01",
    city: "Curitiba",
    neighborhood: "Cidade Industrial de Curitiba",
    polo: "sul",
    closing: "20:00",
    rating: "4,9",
    ...project(-25.5112, -49.326),
    media: "Mensagens de alto volume para o público da CIC",
    operation: "Base para o entorno industrial e conexões com o Sul.",
  },
  {
    id: "izaac",
    name: "Izaac",
    address: "R. Izaac Ferreira da Cruz, 3230",
    city: "Curitiba",
    neighborhood: "Sítio Cercado",
    polo: "sul",
    closing: "20:00",
    rating: "4,9",
    ...project(-25.5361, -49.2719),
    media: "Varejo de rua e transporte local",
    operation: "Corredor comercial da Rua Izaac Ferreira da Cruz.",
  },
  {
    id: "bairro-novo",
    name: "Bairro Novo",
    address: "R. São José dos Pinhais, 1244",
    city: "Curitiba",
    neighborhood: "Sítio Cercado",
    polo: "sul",
    closing: "20:00",
    rating: "5,0",
    ...project(-25.5458, -49.2575),
    media: "Promoções segmentadas por bairro",
    operation: "Malha curta com Izaac e Xapinhal.",
  },
  {
    id: "xapinhal",
    name: "Xapinhal",
    address: "R. Marte, 648",
    city: "Curitiba",
    neighborhood: "Sítio Cercado",
    polo: "sul",
    closing: "20:00",
    rating: "5,0",
    ...project(-25.5334, -49.2743),
    media: "Ofertas relâmpago e serviços da rede",
    operation: "Apoio à panfletagem no entorno e entregas rápidas.",
  },
  {
    id: "osternack",
    name: "Osternack",
    address: "R. Eduardo Pinto da Rocha, 3664",
    city: "Curitiba",
    neighborhood: "Osternack",
    polo: "sul",
    closing: "20:00",
    rating: "4,9",
    ...project(-25.5578, -49.2556),
    media: "Comércio local e fluxo de bairro",
    operation: "Conexão entre Sítio Cercado e Fazenda Rio Grande.",
  },
  {
    id: "eucaliptos",
    name: "Fazenda Rio Grande • Eucaliptos",
    address: "Av. Brasil, 1686",
    city: "Fazenda Rio Grande",
    neighborhood: "Eucaliptos",
    polo: "sul",
    closing: "20:00",
    rating: "4,9",
    ...project(-25.6494, -49.3069),
    media: "Campanhas de alta visibilidade na Av. Brasil",
    operation: "Entregas e ações no entorno da Av. Brasil.",
  },
  {
    id: "santa-terezinha",
    name: "Fazenda Rio Grande • Santa Terezinha",
    address: "Av. Nossa Senhora Aparecida, 971",
    city: "Fazenda Rio Grande",
    neighborhood: "Santa Terezinha",
    polo: "sul",
    closing: "20:00",
    rating: "4,9",
    ...project(-25.6718, -49.3561),
    media: "Campanhas locais para Santa Terezinha",
    operation: "Rota circular com Eucaliptos para reposição de panfletos.",
  },
  {
    id: "centro",
    name: "Centro",
    address: "R. Mal. Deodoro, 08",
    city: "Curitiba",
    neighborhood: "Centro",
    polo: "centro",
    closing: "20:00",
    rating: "4,9",
    ...project(-25.4317, -49.2716),
    media: "Campanhas institucionais e ofertas rápidas",
    operation: "Alto fluxo de pedestres e transporte urbano.",
  },
  {
    id: "palladium",
    name: "Shopping Palladium",
    address: "Av. Pres. Kennedy, 4121 – Loja 3065, Piso L3",
    city: "Curitiba",
    neighborhood: "Portão",
    polo: "centro",
    closing: "23:00",
    rating: "5,0",
    ...project(-25.4779, -49.2909),
    media: "Mídia interna junto à praça de alimentação",
    operation: "Loja e TV internas; panfletagem externa nos acessos do Portão / Av. Kennedy.",
  },
];
function networkId(name: string, existingIds: string[]) {
  const base =
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("pt-BR")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "item";
  let id = base;
  let suffix = 2;
  while (existingIds.includes(id)) id = `${base}-${suffix++}`;
  return id;
}
export function createPolo(input: { name: string; description: string }, existing: Polo[]): Polo {
  const name = input.name.trim();
  return {
    id: networkId(
      name,
      existing.map((polo) => polo.id),
    ),
    name,
    label: `Polo ${existing.length + 1} • ${name}`,
    description: input.description.trim() || "Novo polo operacional",
    color: "media",
  };
}
export function createHub(
  input: {
    name: string;
    address: string;
    city: string;
    neighborhood: string;
    polo: string;
    closing: string;
  },
  existing: Hub[],
): Hub {
  const siblings = existing.filter((hub) => hub.polo === input.polo);
  const anchor = siblings[0] ?? existing[0];
  const offset = siblings.length;
  return {
    id: networkId(
      input.name.trim(),
      existing.map((hub) => hub.id),
    ),
    name: input.name.trim(),
    address: input.address.trim(),
    city: input.city.trim(),
    neighborhood: input.neighborhood.trim(),
    polo: input.polo,
    closing: input.closing,
    rating: "Novo",
    x: (anchor?.x ?? 400) + 6 + (offset % 3) * 4,
    y: (anchor?.y ?? 210) + 5 + (offset % 2) * 5,
    media: "TV e mídia disponíveis para configuração nesta sessão.",
    operation: "Nova base de apoio para despacho, reposição e operação de campo.",
  };
}
export function getHub(id: string | undefined, source: Hub[] = hubs) {
  return source.find((h) => h.id === id);
}
export function matchesPolo(hubId: string | undefined, polo: string, source: Hub[] = hubs) {
  return polo === "todos" || getHub(hubId, source)?.polo === polo;
}
export function formatHubAddress(id: string, source: Hub[] = hubs) {
  const h = getHub(id, source);
  return h ? `${h.address} – ${h.neighborhood}, ${h.city} - PR` : "";
}
export type NetworkOrder = {
  id: number;
  originHub: string;
  destinationHub: string;
  origin: string;
  destination: string;
  distance: string;
  eta: string;
  status: string;
  agent: string;
  purpose: string;
  /** Pedido criado automaticamente por uma rota de panfletagem. */
  kind?: "Abastecimento Panfletagem";
  routeId?: number;
  /** Ponto de entrega fora de uma unidade (centro da cerca). */
  dest?: MapPoint;
  load?: number;
  deadline?: string;
  /** Segundo do relógio da operação em que o motoboy foi acionado. */
  dispatchedTick?: number;
};
export const ORDER_FLOW = ["Pendente", "Em coleta", "Em trânsito", "Entregue"] as const;
/** Avanço do pedido depois do despacho: coleta, trânsito e entrega. */
export function dispatchProgress(elapsedSeconds: number) {
  return elapsedSeconds >= 45 ? "Entregue" : elapsedSeconds >= 20 ? "Em trânsito" : "Em coleta";
}
export function orderEndpoints(order: NetworkOrder, source: Hub[] = hubs) {
  const from = getHub(order.originHub, source);
  const to = order.dest ?? getHub(order.destinationHub, source);
  return from && to ? { from: { x: from.x, y: from.y }, to: { x: to.x, y: to.y } } : undefined;
}
/** Motoboys online ordenados pela distância até o ponto de coleta. */
export function rankCouriers<T extends { role: string; status: string; x: number; y: number }>(
  agents: T[],
  point: MapPoint,
) {
  return agents
    .filter((a) => a.role === "Motoboy" && a.status === "Online")
    .map((agent) => ({ agent, km: distanceKm(agent, point) }))
    .sort((a, b) => a.km - b.km);
}
export function createNetworkOrder(
  id: number,
  originHub: string,
  destinationHub: string,
  purpose: string,
  distance: string,
  eta: string,
  status = "Pendente",
  agent = "Não atribuído",
  source: Hub[] = hubs,
): NetworkOrder {
  return {
    id,
    originHub,
    destinationHub,
    origin: formatHubAddress(originHub, source),
    destination: formatHubAddress(destinationHub, source),
    distance,
    eta,
    status,
    agent,
    purpose,
  };
}
export function findNearestAvailableAgent<
  T extends { role: string; status: string; x: number; y: number },
>(agents: T[], hubId: string, source: Hub[] = hubs) {
  const hub = getHub(hubId, source);
  if (!hub) return undefined;
  return rankCouriers(agents, hub)[0]?.agent;
}
