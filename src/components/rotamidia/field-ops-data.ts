import { KM_PER_UNIT, getHub, type MapPoint } from "./network-data";

export const DEMO_TODAY = "26/11/2026";
export const CENTRAL_STOCK_HUB = "cic";
export const LOW_BALANCE_RATIO = 0.2;
/** Minutos que o promotor tem para aceitar antes de o convite ir ao reserva. */
export const ACCEPT_TIMEOUT_MIN = 15;
/** O material deve chegar esta quantidade de minutos antes do início da panfletagem. */
export const SUPPLY_LEAD_MIN = 30;
export const RESPONSE_WINDOW = `${ACCEPT_TIMEOUT_MIN} min após o convite`;

export type Fence = {
  id: string;
  name: string;
  hubId: string;
  polygon: MapPoint[];
  /** Margem de tolerância em metros. */
  tolerance: number;
  /** Leituras seguidas de GPS fora da cerca antes do alerta. */
  readings: number;
  promoter: string;
  time: string;
};

export type Material = {
  id: string;
  name: string;
  campaign: string;
  lot: string;
  total: number;
  available: number;
  minimum: number;
  unitCost: number;
};
export type StockRow = {
  id: string;
  promoter: string;
  point: string;
  hubId: string;
  materialId: string;
  initial: number;
  delivered: number;
  lost: number;
  returned: number;
  received: boolean;
  closed: boolean;
};
export type RequestStatus = "Pendente" | "Aprovada" | "Em transporte" | "Entregue" | "Recusada";
export type RestockRequest = {
  id: number;
  promoter: string;
  point: string;
  hubId: string;
  materialId: string;
  quantity: number;
  urgency: "Baixa" | "Média" | "Alta";
  status: RequestStatus;
  time: string;
  reason?: string;
  orderId?: number;
  courier?: string;
};
export type Movement = {
  id: number;
  materialId: string;
  time: string;
  who: string;
  kind: "Entrada" | "Retirada" | "Reposição" | "Devolução" | "Perda";
  quantity: number;
  note: string;
};
export type RouteStatus = "Rascunho" | "Aguardando aceite" | "Aceita" | "Recusada" | "Sem resposta";
export type FlyerRoute = {
  id: number;
  date: string;
  campaign: string;
  pointIds: string[];
  start: string;
  end: string;
  materialId: string;
  quantity: number;
  daily: number;
  deadline: string;
  promoter: string;
  status: RouteStatus;
  reason?: string;
  acceptedAt?: string;
  reminders: number;
  fenceId: string;
  /** Promotores reserva em ordem de prioridade. */
  reserves: string[];
  /** Quem já foi convidado e recusou ou não respondeu. */
  tried: string[];
  /** Segundo do relógio da operação em que o convite atual foi enviado. */
  publishedTick?: number;
  supplyOrderId?: number;
};
export type Announcement = {
  id: number;
  title: string;
  body: string;
  group: "Todos" | "Promotores" | "Motoboys";
  time: string;
};

export const initialMaterials: Material[] = [
  {
    id: "m1",
    name: "Panfleto Ofertas Araucária",
    campaign: "Ofertas Araucária",
    lot: "L-2611-A",
    total: 20000,
    available: 6400,
    minimum: 3000,
    unitCost: 0.12,
  },
  {
    id: "m2",
    name: "Panfleto Conecta Sul",
    campaign: "Conecta Sul",
    lot: "L-2611-B",
    total: 30000,
    available: 2200,
    minimum: 4000,
    unitCost: 0.1,
  },
  {
    id: "m3",
    name: "Panfleto Vitrine Centro / Portão",
    campaign: "Vitrine Centro / Portão",
    lot: "L-2411-C",
    total: 15000,
    available: 7800,
    minimum: 2500,
    unitCost: 0.14,
  },
  {
    id: "m4",
    name: "Flyer Troca Premiada",
    campaign: "Troca Premiada",
    lot: "L-1811-D",
    total: 8000,
    available: 900,
    minimum: 1500,
    unitCost: 0.22,
  },
];
export const initialStockRows: StockRow[] = [
  {
    id: "r1",
    promoter: "Ana Oliveira",
    point: "Entorno • Av. Dr. Vítor do Amaral",
    hubId: "araucaria",
    materialId: "m1",
    initial: 1000,
    delivered: 0,
    lost: 0,
    returned: 0,
    received: false,
    closed: false,
  },
  {
    id: "r2",
    promoter: "Mariana Costa",
    point: "Entorno • R. Mal. Deodoro",
    hubId: "centro",
    materialId: "m3",
    initial: 1200,
    delivered: 860,
    lost: 15,
    returned: 0,
    received: true,
    closed: false,
  },
  {
    id: "r3",
    promoter: "Beatriz Lima",
    point: "Entorno • R. Izaac Ferreira da Cruz",
    hubId: "izaac",
    materialId: "m2",
    initial: 1000,
    delivered: 780,
    lost: 20,
    returned: 150,
    received: true,
    closed: true,
  },
  {
    id: "r4",
    promoter: "Camila Rocha",
    point: "Acessos externos • Av. Pres. Kennedy",
    hubId: "palladium",
    materialId: "m3",
    initial: 800,
    delivered: 640,
    lost: 10,
    returned: 150,
    received: true,
    closed: true,
  },
];
export const initialRequests: RestockRequest[] = [
  {
    id: 501,
    promoter: "Mariana Costa",
    point: "Entorno • R. Mal. Deodoro",
    hubId: "centro",
    materialId: "m3",
    quantity: 500,
    urgency: "Alta",
    status: "Pendente",
    time: "14:21",
  },
  {
    id: 502,
    promoter: "Beatriz Lima",
    point: "Entorno • R. Izaac Ferreira da Cruz",
    hubId: "izaac",
    materialId: "m2",
    quantity: 300,
    urgency: "Média",
    status: "Aprovada",
    time: "13:48",
  },
  {
    id: 503,
    promoter: "Camila Rocha",
    point: "Acessos externos • Av. Pres. Kennedy",
    hubId: "palladium",
    materialId: "m3",
    quantity: 200,
    urgency: "Baixa",
    status: "Entregue",
    time: "11:05",
    courier: "João Silva",
  },
  {
    id: 504,
    promoter: "Beatriz Lima",
    point: "Entorno • R. Izaac Ferreira da Cruz",
    hubId: "izaac",
    materialId: "m4",
    quantity: 600,
    urgency: "Baixa",
    status: "Recusada",
    time: "10:12",
    reason: "Lote reservado para a ação de amanhã",
  },
];
export const initialMovements: Movement[] = [
  {
    id: 6,
    materialId: "m3",
    time: "11:20",
    who: "João Silva",
    kind: "Reposição",
    quantity: 200,
    note: "Pedido #503 • Camila Rocha • Acessos Av. Pres. Kennedy",
  },
  {
    id: 5,
    materialId: "m3",
    time: "09:52",
    who: "Mariana Costa",
    kind: "Retirada",
    quantity: 1200,
    note: "Início do turno • Entorno R. Mal. Deodoro",
  },
  {
    id: 4,
    materialId: "m3",
    time: "09:40",
    who: "Camila Rocha",
    kind: "Retirada",
    quantity: 800,
    note: "Início do turno • Acessos Av. Pres. Kennedy",
  },
  {
    id: 3,
    materialId: "m2",
    time: "07:55",
    who: "Beatriz Lima",
    kind: "Retirada",
    quantity: 1000,
    note: "Início do turno • Entorno R. Izaac Ferreira da Cruz",
  },
  {
    id: 2,
    materialId: "m1",
    time: "24/11 16:10",
    who: "Gráfica Pinheirinho",
    kind: "Entrada",
    quantity: 20000,
    note: "Lote L-2611-A recebido no estoque central",
  },
  {
    id: 1,
    materialId: "m2",
    time: "24/11 16:10",
    who: "Gráfica Pinheirinho",
    kind: "Entrada",
    quantity: 30000,
    note: "Lote L-2611-B recebido no estoque central",
  },
];
function around(hubId: string, dx: number, dy: number): MapPoint {
  const hub = getHub(hubId);
  return { x: (hub?.x ?? 400) + dx, y: (hub?.y ?? 215) + dy };
}
function square(hubId: string, radius = 1.2): MapPoint[] {
  return [
    around(hubId, -radius, -radius),
    around(hubId, radius, -radius),
    around(hubId, radius, radius),
    around(hubId, -radius, radius),
  ];
}
export const flyerPoints = [
  {
    id: "p1",
    name: "Av. Dr. Vítor do Amaral × R. Pedro Druszcz",
    hubId: "araucaria",
    ...around("araucaria", 0.6, -0.5),
  },
  {
    id: "p2",
    name: "Av. das Araucárias × R. Avestruz",
    hubId: "capela",
    ...around("capela", 0.5, 0.4),
  },
  {
    id: "p3",
    name: "R. Mal. Deodoro × R. Mal. Floriano Peixoto",
    hubId: "centro",
    ...around("centro", 0.7, -0.4),
  },
  {
    id: "p4",
    name: "Praça Rui Barbosa • sinaleiro da R. Des. Westphalen",
    hubId: "centro",
    ...around("centro", -0.8, 0.6),
  },
  {
    id: "p5",
    name: "Av. Pres. Kennedy × Av. República Argentina",
    hubId: "palladium",
    ...around("palladium", -0.6, 0.5),
  },
  {
    id: "p6",
    name: "R. Izaac Ferreira da Cruz × R. Tijucas do Sul",
    hubId: "izaac",
    ...around("izaac", -0.5, 0.5),
  },
  {
    id: "p7",
    name: "R. São José dos Pinhais × R. Marte",
    hubId: "bairro-novo",
    ...around("bairro-novo", -0.4, 0.6),
  },
  {
    id: "p8",
    name: "Av. Brasil × Av. Nossa Senhora Aparecida",
    hubId: "eucaliptos",
    ...around("eucaliptos", -0.7, -0.4),
  },
];
export const initialFences: Fence[] = [
  {
    id: "c1",
    name: "Matriz Araucária • Av. Dr. Vítor do Amaral",
    hubId: "araucaria",
    polygon: square("araucaria"),
    tolerance: 25,
    readings: 3,
    promoter: "Ana Oliveira",
    time: "09:00 – 18:00",
  },
  {
    id: "c2",
    name: "Capela Velha • R. Avestruz",
    hubId: "capela",
    polygon: square("capela"),
    tolerance: 25,
    readings: 3,
    promoter: "",
    time: "09:00 – 18:00",
  },
  {
    id: "c3",
    name: "Centro • R. Mal. Deodoro",
    hubId: "centro",
    polygon: square("centro", 1.6),
    tolerance: 25,
    readings: 3,
    promoter: "Mariana Costa",
    time: "10:00 – 19:00",
  },
  {
    id: "c4",
    name: "Sítio Cercado • R. Izaac Ferreira da Cruz",
    hubId: "izaac",
    polygon: square("izaac"),
    tolerance: 25,
    readings: 3,
    promoter: "Beatriz Lima",
    time: "08:00 – 17:00",
  },
  {
    id: "c5",
    name: "Palladium • acessos da Av. Pres. Kennedy",
    hubId: "palladium",
    polygon: square("palladium", 1.5),
    tolerance: 25,
    readings: 3,
    promoter: "Camila Rocha",
    time: "10:00 – 19:00",
  },
  {
    id: "c6",
    name: "Fazenda Rio Grande • Av. Brasil",
    hubId: "eucaliptos",
    polygon: square("eucaliptos"),
    tolerance: 25,
    readings: 3,
    promoter: "",
    time: "09:00 – 17:00",
  },
];
export const initialRoutes: FlyerRoute[] = [
  {
    id: 301,
    fenceId: "c1",
    reserves: ["Rafael Souza"],
    tried: [],
    publishedTick: -480,
    date: "27/11/2026",
    campaign: "Ofertas Araucária",
    pointIds: ["p1", "p2"],
    start: "09:00",
    end: "18:00",
    materialId: "m1",
    quantity: 1000,
    daily: 120,
    deadline: RESPONSE_WINDOW,
    promoter: "Ana Oliveira",
    status: "Aguardando aceite",
    reminders: 0,
  },
  {
    id: 302,
    fenceId: "c3",
    reserves: ["Thiago Pereira"],
    tried: [],
    date: "27/11/2026",
    campaign: "Vitrine Centro / Portão",
    pointIds: ["p3", "p4", "p5"],
    start: "10:00",
    end: "19:00",
    materialId: "m3",
    quantity: 1200,
    daily: 130,
    deadline: RESPONSE_WINDOW,
    promoter: "Mariana Costa",
    status: "Aceita",
    acceptedAt: "26/11/2026 às 11:42",
    reminders: 0,
  },
  {
    id: 303,
    fenceId: "c4",
    reserves: [],
    tried: [],
    date: "27/11/2026",
    campaign: "Conecta Sul",
    pointIds: ["p6", "p7"],
    start: "08:00",
    end: "17:00",
    materialId: "m2",
    quantity: 1000,
    daily: 120,
    deadline: RESPONSE_WINDOW,
    promoter: "Beatriz Lima",
    status: "Recusada",
    reason: "Consulta médica agendada para o período",
    reminders: 0,
  },
  {
    id: 304,
    fenceId: "c6",
    reserves: [],
    tried: [],
    date: "27/11/2026",
    campaign: "Conecta Sul",
    pointIds: ["p8"],
    start: "09:00",
    end: "17:00",
    materialId: "m2",
    quantity: 800,
    daily: 110,
    deadline: RESPONSE_WINDOW,
    promoter: "Camila Rocha",
    status: "Sem resposta",
    reminders: 2,
  },
  {
    id: 305,
    fenceId: "c5",
    reserves: ["Thiago Pereira"],
    tried: [],
    date: "28/11/2026",
    campaign: "Vitrine Centro / Portão",
    pointIds: ["p3", "p5"],
    start: "10:00",
    end: "19:00",
    materialId: "m3",
    quantity: 1000,
    daily: 130,
    deadline: RESPONSE_WINDOW,
    promoter: "Camila Rocha",
    status: "Aceita",
    acceptedAt: "26/11/2026 às 09:15",
    reminders: 0,
  },
  {
    id: 306,
    fenceId: "c4",
    reserves: ["Juliana Martins"],
    tried: [],
    date: "30/11/2026",
    campaign: "Troca Premiada",
    pointIds: ["p6", "p8"],
    start: "09:00",
    end: "18:00",
    materialId: "m4",
    quantity: 600,
    daily: 120,
    deadline: RESPONSE_WINDOW,
    promoter: "Não atribuído",
    status: "Rascunho",
    reminders: 0,
  },
];
export const reservePromoters = [
  { name: "Rafael Souza", region: "Araucária", note: "Disponível amanhã o dia todo" },
  {
    name: "Juliana Martins",
    region: "Sul / Fazenda Rio Grande",
    note: "Disponível das 08:00 às 14:00",
  },
  { name: "Thiago Pereira", region: "Centro / Portão", note: "Disponível amanhã o dia todo" },
];
export const promoterNames = ["Ana Oliveira", "Mariana Costa", "Beatriz Lima", "Camila Rocha"];
export const initialAnnouncements: Announcement[] = [
  {
    id: 2,
    title: "Uso do colete é obrigatório",
    body: "Todos os promotores devem usar o colete da rede durante o turno.",
    group: "Promotores",
    time: "Hoje, 08:10",
  },
  {
    id: 1,
    title: "Fechamento das lojas",
    body: "Lojas de rua fecham às 20:00 e o Shopping Palladium às 23:00.",
    group: "Todos",
    time: "Ontem, 17:30",
  },
];

export function stockBalance(row: Pick<StockRow, "initial" | "delivered" | "lost">) {
  return Math.max(0, row.initial - row.delivered - row.lost);
}
/** Diferença entre o devolvido e o saldo esperado; só existe depois do fechamento. */
export function stockDivergence(row: StockRow) {
  return row.closed ? row.returned - stockBalance(row) : 0;
}
export function isLowStock(material: Pick<Material, "available" | "minimum">) {
  return material.available <= material.minimum;
}
export function isLowBalance(balance: number, initial: number) {
  return initial > 0 && balance <= initial * LOW_BALANCE_RATIO;
}
/** Nunca registra mais do que o promotor ainda tem em mãos. */
export function applyDelivery(row: StockRow, quantity: number): StockRow {
  const amount = Math.min(Math.max(0, Math.floor(quantity) || 0), stockBalance(row));
  return { ...row, delivered: row.delivered + amount };
}
export function canApproveRequest(status: RequestStatus) {
  return status === "Pendente";
}
export function canDispatchRequest(status: RequestStatus) {
  return status === "Aprovada";
}
export function canRefuseRequest(status: RequestStatus, reason: string) {
  return (status === "Pendente" || status === "Aprovada") && reason.trim().length > 0;
}
export function canAcceptRoute(status: RouteStatus, agreed: boolean) {
  return status === "Aguardando aceite" && agreed;
}
export function canRefuseRoute(status: RouteStatus, reason: string) {
  return status === "Aguardando aceite" && reason.trim().length > 0;
}
export function shortDate(date: string) {
  return date.slice(0, 5);
}
export function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
/** Prazo padrão de resposta: 20h do dia anterior à rota. */
export function defaultDeadline(date: string) {
  const [d, m, y] = date.split("/").map(Number);
  const prev = new Date(y ?? 2026, (m ?? 1) - 1, (d ?? 1) - 1);
  return `${String(prev.getDate()).padStart(2, "0")}/${String(prev.getMonth() + 1).padStart(2, "0")} às 20:00`;
}
export const upcomingDays = [
  { date: "27/11/2026", weekday: "Sex" },
  { date: "28/11/2026", weekday: "Sáb" },
  { date: "29/11/2026", weekday: "Dom" },
  { date: "30/11/2026", weekday: "Seg" },
  { date: "01/12/2026", weekday: "Ter" },
  { date: "02/12/2026", weekday: "Qua" },
  { date: "03/12/2026", weekday: "Qui" },
];
/** Desconto em folha pelo material que faltou na devolução (nunca por sobra). */
export function divergenceDiscount(rows: StockRow[], materials: Material[], promoter: string) {
  return rows
    .filter((r) => r.promoter === promoter)
    .reduce((total, r) => {
      const missing = Math.max(0, -stockDivergence(r));
      return total + missing * (materials.find((m) => m.id === r.materialId)?.unitCost ?? 0);
    }, 0);
}
export const ABSENCE_DISCOUNT = 90;
export function payrollNet(gross: number, absences: number, materialDiscount: number) {
  return Math.max(0, gross - absences * ABSENCE_DISCOUNT - materialDiscount);
}
export const payrollBase = [
  { name: "Ana Oliveira", role: "Promotor", unit: "diárias", quantity: 5, rate: 120, absences: 0 },
  { name: "Mariana Costa", role: "Promotor", unit: "diárias", quantity: 6, rate: 130, absences: 0 },
  { name: "Beatriz Lima", role: "Promotor", unit: "diárias", quantity: 5, rate: 120, absences: 1 },
  { name: "Camila Rocha", role: "Promotor", unit: "diárias", quantity: 6, rate: 130, absences: 0 },
  { name: "João Silva", role: "Motoboy", unit: "corridas", quantity: 62, rate: 9.5, absences: 0 },
  {
    name: "Carlos Santos",
    role: "Motoboy",
    unit: "corridas",
    quantity: 54,
    rate: 9.5,
    absences: 0,
  },
  {
    name: "Pedro Almeida",
    role: "Motoboy",
    unit: "corridas",
    quantity: 48,
    rate: 9.5,
    absences: 0,
  },
  {
    name: "Lucas Ferreira",
    role: "Motoboy",
    unit: "corridas",
    quantity: 31,
    rate: 9.5,
    absences: 1,
  },
];

/** Centro geométrico da cerca; é o ponto de entrega do material. */
export function polygonCentroid(polygon: MapPoint[]): MapPoint {
  let area = 0;
  let cx = 0;
  let cy = 0;
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length] ?? a;
    const cross = a.x * b.y - b.x * a.y;
    area += cross;
    cx += (a.x + b.x) * cross;
    cy += (a.y + b.y) * cross;
  });
  if (Math.abs(area) < 1e-9) {
    const n = Math.max(1, polygon.length);
    return {
      x: polygon.reduce((t, p) => t + p.x, 0) / n,
      y: polygon.reduce((t, p) => t + p.y, 0) / n,
    };
  }
  return { x: cx / (3 * area), y: cy / (3 * area) };
}
export function pointInPolygon(point: MapPoint, polygon: MapPoint[]) {
  let inside = false;
  polygon.forEach((a, i) => {
    const b = polygon[(i + polygon.length - 1) % polygon.length] ?? a;
    if (
      a.y > point.y !== b.y > point.y &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
    )
      inside = !inside;
  });
  return inside;
}
function distanceToSegment(p: MapPoint, a: MapPoint, b: MapPoint) {
  const len = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
  const t = len
    ? Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / len))
    : 0;
  return Math.hypot(p.x - (a.x + t * (b.x - a.x)), p.y - (a.y + t * (b.y - a.y)));
}
/** Metros entre o ponto e a borda da cerca (0 quando está dentro). */
export function metersOutsideFence(point: MapPoint, polygon: MapPoint[]) {
  if (polygon.length < 3 || pointInPolygon(point, polygon)) return 0;
  const units = Math.min(
    ...polygon.map((a, i) => distanceToSegment(point, a, polygon[(i + 1) % polygon.length] ?? a)),
  );
  return units * KM_PER_UNIT * 1000;
}
/** Dentro da cerca, contando a margem de tolerância. */
export function isInsideFence(point: MapPoint, fence: Pick<Fence, "polygon" | "tolerance">) {
  return metersOutsideFence(point, fence.polygon) <= fence.tolerance;
}
export function minutesWaiting(route: Pick<FlyerRoute, "publishedTick">, tick: number) {
  return route.publishedTick === undefined ? 0 : (tick - route.publishedTick) / 60;
}
export function isAcceptExpired(route: FlyerRoute, tick: number) {
  return (
    route.status === "Aguardando aceite" &&
    route.publishedTick !== undefined &&
    minutesWaiting(route, tick) >= ACCEPT_TIMEOUT_MIN
  );
}
/** Próximo reserva da lista de prioridade que ainda não foi convidado. */
export function nextReserve(route: Pick<FlyerRoute, "reserves" | "tried" | "promoter">) {
  return route.reserves.find((name) => name !== route.promoter && !route.tried.includes(name));
}
/** Envia a rota a outro promotor e reinicia o prazo de aceite. */
export function inviteNext(route: FlyerRoute, promoter: string, tick: number): FlyerRoute {
  const { reason: _reason, acceptedAt: _acceptedAt, ...rest } = route;
  return {
    ...rest,
    promoter,
    tried: [...route.tried, route.promoter],
    status: "Aguardando aceite",
    publishedTick: tick,
    reminders: 0,
  };
}
/**
 * Recusa ou falta de resposta: convida o 1º reserva disponível;
 * sem reserva, a rota fica marcada para o gestor resolver.
 */
export function escalateRoute(
  route: FlyerRoute,
  tick: number,
  cause: "Recusada" | "Sem resposta",
  reason?: string,
): FlyerRoute {
  const reserve = nextReserve(route);
  if (reserve) return inviteNext(route, reserve, tick);
  return { ...route, status: cause, ...(reason ? { reason } : {}) };
}
/** Horário limite de entrega do material: 30 min antes do início. */
export function supplyDeadline(start: string) {
  const [h, m] = start.split(":").map(Number);
  const total = Math.max(0, (h ?? 0) * 60 + (m ?? 0) - SUPPLY_LEAD_MIN);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
/** Unidade base de onde sai o material. */
export function supplyOrigin(destinationHub: string) {
  return destinationHub === CENTRAL_STOCK_HUB ? "fazendinha" : CENTRAL_STOCK_HUB;
}
export type QuickAlert = {
  id: string;
  kind: "fora" | "rota" | "material";
  title: string;
  body: string;
  action: string;
  routeId?: number;
  orderId?: number;
  promoter?: string;
};
/** Alertas que o gestor resolve em um clique na Torre de Controle. */
export function quickAlerts(input: {
  routes: FlyerRoute[];
  orders: { id: number; status: string; kind?: string; deadline?: string; purpose: string }[];
  fences: Fence[];
  positions: Record<string, MapPoint | undefined>;
}): QuickAlert[] {
  const outside = input.fences.flatMap((fence): QuickAlert[] => {
    const position = input.positions[fence.promoter];
    if (!position || isInsideFence(position, fence)) return [];
    return [
      {
        id: `fora-${fence.id}`,
        kind: "fora",
        title: `${fence.promoter} fora do perímetro`,
        body: `${fence.name} • ${Math.round(metersOutsideFence(position, fence.polygon))} m além da cerca`,
        action: "Notificar promotor",
        promoter: fence.promoter,
      },
    ];
  });
  const routes = input.routes
    .filter((r) => r.status === "Recusada" || r.status === "Sem resposta")
    .map((r): QuickAlert => ({
      id: `rota-${r.id}`,
      kind: "rota",
      title: `Rota #${r.id} ${r.status === "Recusada" ? "recusada" : "sem resposta"}`,
      body: `${r.promoter} • ${r.campaign} • ${shortDate(r.date)} às ${r.start}`,
      action: "Acionar reserva",
      routeId: r.id,
    }));
  const supply = input.orders
    .filter((o) => o.kind === "Abastecimento Panfletagem" && o.status === "Pendente")
    .map((o): QuickAlert => ({
      id: `material-${o.id}`,
      kind: "material",
      title: `Material do pedido #${o.id} sem motoboy`,
      body: `${o.purpose}${o.deadline ? ` • entregar até ${o.deadline}` : ""}`,
      action: "Chamar motoboy",
      orderId: o.id,
    }));
  return [...outside, ...routes, ...supply];
}
/** Fechamento da semana por agente: bruto, desconto de material e líquido. */
export function weeklyPayroll(rows: StockRow[], materials: Material[]) {
  return payrollBase.map((p) => {
    const gross = p.quantity * p.rate;
    const material = divergenceDiscount(rows, materials, p.name);
    return { ...p, gross, material, net: payrollNet(gross, p.absences, material) };
  });
}
