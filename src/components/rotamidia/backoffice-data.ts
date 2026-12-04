import { getHub, type MapPoint } from "./network-data";
import { DEMO_TODAY, payrollBase, payrollNet } from "./field-ops-data";

/** dd/mm/aaaa → número comparável (aaaammdd). */
export function dateKey(date: string) {
  const [d, m, y] = date.split("/");
  return Number(`${y ?? "0000"}${m ?? "00"}${d ?? "00"}`);
}
/** aaaa-mm-dd (campo de data) → dd/mm/aaaa. */
export function fromInputDate(value: string) {
  return value.split("-").reverse().join("/");
}
export const DEMO_TODAY_INPUT = DEMO_TODAY.split("/").reverse().join("-");
function at(hubId: string, dx = 0, dy = 0): MapPoint {
  const hub = getHub(hubId);
  return { x: (hub?.x ?? 400) + dx, y: (hub?.y ?? 215) + dy };
}

/* ---------- Motorádio (propaganda volante) ---------- */
export type RadioStatus =
  "Aguardando Aceite" | "Aceita" | "Em Rota de Áudio" | "Recusada" | "Concluída";
export type RadioAction = "Aceitar" | "Recusar" | "Iniciar rota" | "Concluir";
export type RadioRoute = {
  id: number;
  name: string;
  spot: string;
  poloId: string;
  neighborhoods: string;
  waypoints: MapPoint[];
  date: string;
  start: string;
  end: string;
  fee: number;
  courier: string;
  status: RadioStatus;
};
/** O que o motoboy pode fazer no aplicativo em cada situação da rota. */
export function radioActions(status: RadioStatus): RadioAction[] {
  if (status === "Aguardando Aceite") return ["Aceitar", "Recusar"];
  if (status === "Aceita") return ["Iniciar rota"];
  if (status === "Em Rota de Áudio") return ["Concluir"];
  return [];
}
export function applyRadioAction(status: RadioStatus, action: RadioAction): RadioStatus {
  if (!radioActions(status).includes(action)) return status;
  return action === "Aceitar"
    ? "Aceita"
    : action === "Recusar"
      ? "Recusada"
      : action === "Iniciar rota"
        ? "Em Rota de Áudio"
        : "Concluída";
}
export function isRadioActive(status: RadioStatus) {
  return status === "Aguardando Aceite" || status === "Aceita" || status === "Em Rota de Áudio";
}
export const initialRadioRoutes: RadioRoute[] = [
  {
    id: 701,
    name: "Volante Centro de Araucária",
    spot: "Ofertas Araucária • Spot 30 s",
    poloId: "araucaria",
    neighborhoods: "Centro, Capela Velha, Iguaçu",
    waypoints: [at("araucaria"), at("araucaria", 18, -10), at("capela", -6, 8), at("capela")],
    date: DEMO_TODAY,
    start: "14:00",
    end: "17:00",
    fee: 180,
    courier: "João Silva",
    status: "Em Rota de Áudio",
  },
  {
    id: 702,
    name: "Volante Eixo Sul",
    spot: "Conecta Sul • Spot 20 s",
    poloId: "sul",
    neighborhoods: "CIC, Fazendinha, Sítio Cercado",
    waypoints: [at("cic"), at("fazendinha", -8, 6), at("fazendinha"), at("izaac", 6, -6)],
    date: DEMO_TODAY,
    start: "16:00",
    end: "19:00",
    fee: 210,
    courier: "Pedro Almeida",
    status: "Aguardando Aceite",
  },
  {
    id: 703,
    name: "Volante Portão e Água Verde",
    spot: "Vitrine Centro / Portão • Spot 30 s",
    poloId: "centro",
    neighborhoods: "Portão, Água Verde, Centro",
    waypoints: [at("palladium"), at("palladium", 12, -14), at("centro", -10, 6), at("centro")],
    date: "27/11/2026",
    start: "10:00",
    end: "13:00",
    fee: 195,
    courier: "Carlos Santos",
    status: "Aceita",
  },
];

/* ---------- Frota ---------- */
export type BikeStatus = "Disponível" | "Em Manutenção";
export type Bike = {
  plate: string;
  model: string;
  rider: string;
  kmL: number;
  liters: number;
  service: string;
  insurance: string;
  doc: string;
  status: BikeStatus;
};
export type Maintenance = {
  id: number;
  plate: string;
  date: string;
  kind: string;
  note: string;
  cost: number;
  /** A moto ficou parada por causa deste registro. */
  stopped: boolean;
};
export const maintenanceKinds = [
  "Troca de óleo",
  "Pneus",
  "Freios",
  "Relação e corrente",
  "Parte elétrica",
  "Revisão geral",
];
export const initialBikes: Bike[] = [
  {
    plate: "RPY-2A41",
    model: "Honda CG 160 Start",
    rider: "João Silva",
    kmL: 38.2,
    liters: 21,
    service: "Troca de óleo • 02/12/2026",
    insurance: "14/06/2027",
    doc: "Em dia",
    status: "Disponível",
  },
  {
    plate: "RPY-7C09",
    model: "Yamaha Factor 150",
    rider: "Carlos Santos",
    kmL: 35.6,
    liters: 24,
    service: "Relação e pastilhas • 28/11/2026",
    insurance: "10/12/2026",
    doc: "A vencer",
    status: "Disponível",
  },
  {
    plate: "RPY-4F63",
    model: "Honda Pop 110i",
    rider: "Pedro Almeida",
    kmL: 44.1,
    liters: 16,
    service: "Revisão geral • 15/12/2026",
    insurance: "22/09/2027",
    doc: "Em dia",
    status: "Disponível",
  },
  {
    plate: "RPY-9B27",
    model: "Honda CG 160 Fan",
    rider: "Lucas Ferreira",
    kmL: 33.9,
    liters: 19,
    service: "Pneu traseiro • atrasada desde 20/11",
    insurance: "05/11/2026",
    doc: "Vencido",
    status: "Disponível",
  },
];
export const initialMaintenances: Maintenance[] = [
  {
    id: 1,
    plate: "RPY-2A41",
    date: "12/11/2026",
    kind: "Troca de óleo",
    note: "Óleo e filtro trocados aos 18.400 km",
    cost: 95,
    stopped: false,
  },
  {
    id: 2,
    plate: "RPY-7C09",
    date: "05/11/2026",
    kind: "Freios",
    note: "Pastilhas dianteiras",
    cost: 140,
    stopped: false,
  },
];
/** Motoboys que não podem receber rota ou pedido porque a moto está parada. */
export function blockedRiders(bikes: Pick<Bike, "rider" | "status">[]) {
  return bikes.filter((b) => b.status === "Em Manutenção").map((b) => b.rider);
}

/* ---------- Ocorrências ---------- */
export const INCIDENT_ORIGINS = ["App Promotor", "App Motorádio", "Alerta TV", "Gestão"] as const;
export type IncidentOrigin = (typeof INCIDENT_ORIGINS)[number];
export const INCIDENT_STATUSES = ["Aberta", "Em análise", "Resolvida"] as const;
export type IncidentStatus = (typeof INCIDENT_STATUSES)[number];
export const incidentTypes = [
  "Acidente",
  "Problema no ponto",
  "Material danificado",
  "Reclamação",
  "Equipamento parado",
];
export type Incident = {
  id: number;
  type: string;
  text: string;
  /** Agente ou equipamento envolvido. */
  owner: string;
  origin: IncidentOrigin;
  status: IncidentStatus;
  time: string;
  image?: string;
};
export function nextIncidentStatus(status: IncidentStatus): IncidentStatus {
  return status === "Aberta" ? "Em análise" : "Resolvida";
}
export const initialIncidents: Incident[] = [
  {
    id: 84,
    type: "Material danificado",
    text: "Chuva molhou 20 panfletos no entorno da R. Izaac Ferreira da Cruz",
    owner: "Beatriz Lima",
    origin: "App Promotor",
    status: "Em análise",
    time: "Hoje, 13:10",
  },
  {
    id: 83,
    type: "Problema no ponto",
    text: "Obra bloqueou a calçada na Av. Pres. Kennedy × Av. República Argentina",
    owner: "Camila Rocha",
    origin: "App Promotor",
    status: "Aberta",
    time: "Hoje, 10:42",
  },
  {
    id: 82,
    type: "Acidente",
    text: "Queda leve de moto na Av. das Araucárias, sem feridos",
    owner: "Carlos Santos",
    origin: "App Motorádio",
    status: "Resolvida",
    time: "24/11, 17:25",
  },
  {
    id: 81,
    type: "Reclamação",
    text: "Lojista pediu que a panfletagem não bloqueie a entrada na R. Mal. Deodoro",
    owner: "Mariana Costa",
    origin: "Gestão",
    status: "Resolvida",
    time: "23/11, 11:00",
  },
];
export type SimulatedSource = "Promotor" | "Motoboy" | "TV";
/** Ocorrência de teste, como se chegasse de um aplicativo ou de uma TV. */
export function simulatedIncident(source: SimulatedSource): Omit<Incident, "id"> {
  const base = { status: "Aberta" as const, time: "Agora" };
  if (source === "Promotor")
    return {
      ...base,
      type: "Problema no ponto",
      text: "Promotora relatou ponto bloqueado por evento na calçada e pediu novo local",
      owner: "Ana Oliveira",
      origin: "App Promotor",
    };
  if (source === "Motoboy")
    return {
      ...base,
      type: "Acidente",
      text: "Pneu furado durante a rota de áudio; moto parada no acostamento",
      owner: "Pedro Almeida",
      origin: "App Motorádio",
    };
  return {
    ...base,
    type: "Equipamento parado",
    text: "Tela sem sinal há mais de 10 minutos; player não responde",
    owner: "TV Fazendinha",
    origin: "Alerta TV",
  };
}

/* ---------- Campanhas, clientes e contratos ---------- */
export const SERVICES = ["Panfletagem", "Motorádio", "TV Indoor"] as const;
export type Service = (typeof SERVICES)[number];
export type Campaign = {
  id: number;
  name: string;
  client: string;
  services: Service[];
  period: string;
  goal: number;
  done: number;
  spots: number;
  videos: number;
  cost: number;
  result: number;
};
export type Client = { name: string; contact: string };
export type Contract = {
  id: number;
  code: string;
  client: string;
  start: string;
  end: string;
  value: number;
  services: Service[];
  file?: string;
};
export const initialCampaigns: Campaign[] = [
  {
    id: 1,
    name: "Ofertas Araucária",
    client: "Mercadão dos Celulares",
    services: ["Panfletagem", "Motorádio", "TV Indoor"],
    period: "16/11 – 30/11",
    goal: 20000,
    done: 13600,
    spots: 96,
    videos: 2,
    cost: 4850,
    result: 412,
  },
  {
    id: 2,
    name: "Conecta Sul",
    client: "ConectaMais Telecom",
    services: ["Panfletagem", "Motorádio", "TV Indoor"],
    period: "09/11 – 06/12",
    goal: 30000,
    done: 27800,
    spots: 140,
    videos: 3,
    cost: 9200,
    result: 890,
  },
  {
    id: 3,
    name: "Vitrine Centro / Portão",
    client: "Mercadão dos Celulares",
    services: ["Panfletagem", "TV Indoor"],
    period: "20/11 – 20/12",
    goal: 15000,
    done: 7200,
    spots: 0,
    videos: 2,
    cost: 5600,
    result: 305,
  },
  {
    id: 4,
    name: "Troca Premiada",
    client: "Capas & Cia Acessórios",
    services: ["Panfletagem", "TV Indoor"],
    period: "23/11 – 05/12",
    goal: 8000,
    done: 7100,
    spots: 0,
    videos: 1,
    cost: 3100,
    result: 196,
  },
];
export const initialClients: Client[] = [
  { name: "Mercadão dos Celulares", contact: "Junior Cirilo" },
  { name: "ConectaMais Telecom", contact: "Patrícia Nogueira" },
  { name: "Capas & Cia Acessórios", contact: "Rodrigo Tavares" },
];
export const initialContracts: Contract[] = [
  {
    id: 14,
    code: "CT-2026-014",
    client: "ConectaMais Telecom",
    start: "09/11/2026",
    end: "06/12/2026",
    value: 9200,
    services: ["Panfletagem", "Motorádio", "TV Indoor"],
    file: "contrato-conectamais-2026.pdf",
  },
  {
    id: 19,
    code: "CT-2026-019",
    client: "Capas & Cia Acessórios",
    start: "23/11/2026",
    end: "05/12/2026",
    value: 3100,
    services: ["Panfletagem", "TV Indoor"],
  },
];
export function contractCode(existing: Pick<Contract, "id">[]) {
  const id = Math.max(19, ...existing.map((c) => c.id)) + 1;
  return { id, code: `CT-2026-${String(id).padStart(3, "0")}` };
}

/* ---------- Portal do Anunciante ---------- */
export type AdvertiserMessage = {
  id: number;
  client: string;
  author: string;
  kind: "Mensagem" | "Solicitação";
  subject: string;
  body: string;
  time: string;
  status: "Nova" | "Atendida";
  reply?: string;
};
export const PORTAL_CLIENT = { client: "Mercadão dos Celulares", author: "Fernanda" };
export const initialAdvertiserMessages: AdvertiserMessage[] = [
  {
    id: 3,
    client: "ConectaMais Telecom",
    author: "Patrícia Nogueira",
    kind: "Solicitação",
    subject: "Novo serviço: Motorádio",
    body: "Queremos incluir carro de som no Sítio Cercado no sábado, das 10h às 13h.",
    time: "Há 6 min",
    status: "Nova",
  },
  {
    id: 2,
    client: "Capas & Cia Acessórios",
    author: "Rodrigo Tavares",
    kind: "Mensagem",
    subject: "Troca do vídeo da campanha",
    body: "Enviei a nova arte da Troca Premiada. Conseguem subir nas TVs ainda hoje?",
    time: "Há 24 min",
    status: "Nova",
  },
  {
    id: 1,
    client: "Mercadão dos Celulares",
    author: "Fernanda",
    kind: "Mensagem",
    subject: "Relatório de panfletagem",
    body: "Podem enviar as fotos de comprovação da ação de ontem em Araucária?",
    time: "Ontem, 17:40",
    status: "Atendida",
    reply: "Fotos disponíveis no portal, em Panfletagem com comprovação.",
  },
];

/* ---------- Financeiro ---------- */
export const FINANCE_STATUSES = ["Pago", "Pendente", "Atrasado"] as const;
export type FinanceStatus = (typeof FINANCE_STATUSES)[number];
export type FinanceEntry = {
  id: number;
  kind: "Receita" | "Despesa";
  description: string;
  /** Cliente (receita) ou favorecido (despesa). */
  party: string;
  category: string;
  due: string;
  amount: number;
  paid: boolean;
};
export const incomeCategories = ["Panfletagem", "Motorádio", "TV Indoor", "Pacote de mídia"];
export const expenseCategories = [
  "Diárias de promotores",
  "Motoboys",
  "Combustível",
  "Manutenção de motos",
  "Manutenção de TVs",
  "Custos fixos",
];
export const OPENING_BALANCE = 18400;
export function financeStatus(
  entry: Pick<FinanceEntry, "paid" | "due">,
  today = DEMO_TODAY,
): FinanceStatus {
  return entry.paid ? "Pago" : dateKey(entry.due) < dateKey(today) ? "Atrasado" : "Pendente";
}
/** Saldo considera só o que já foi pago/recebido; o resultado, tudo que foi lançado. */
export function financeSummary(entries: FinanceEntry[], opening = OPENING_BALANCE) {
  const sum = (kind: FinanceEntry["kind"], paidOnly: boolean) =>
    entries
      .filter((e) => e.kind === kind && (!paidOnly || e.paid))
      .reduce((total, e) => total + e.amount, 0);
  const income = sum("Receita", false);
  const expenses = sum("Despesa", false);
  return {
    balance: opening + sum("Receita", true) - sum("Despesa", true),
    income,
    expenses,
    result: income - expenses,
    toReceive: income - sum("Receita", true),
    toPay: expenses - sum("Despesa", true),
  };
}
export const initialFinance: FinanceEntry[] = [
  {
    id: 1,
    kind: "Receita",
    description: "Campanha Conecta Sul • parcela 1/2",
    party: "ConectaMais Telecom",
    category: "Pacote de mídia",
    due: "10/11/2026",
    amount: 4600,
    paid: true,
  },
  {
    id: 2,
    kind: "Receita",
    description: "Campanha Conecta Sul • parcela 2/2",
    party: "ConectaMais Telecom",
    category: "Pacote de mídia",
    due: "30/11/2026",
    amount: 4600,
    paid: false,
  },
  {
    id: 3,
    kind: "Receita",
    description: "Campanha Troca Premiada",
    party: "Capas & Cia Acessórios",
    category: "Panfletagem",
    due: "20/11/2026",
    amount: 3100,
    paid: false,
  },
  {
    id: 4,
    kind: "Receita",
    description: "Mídia interna • novembro",
    party: "Mercadão dos Celulares",
    category: "TV Indoor",
    due: "05/11/2026",
    amount: 5600,
    paid: true,
  },
  {
    id: 5,
    kind: "Despesa",
    description: "Diárias de promotores • 13 a 19/11",
    party: "Equipe de promotores",
    category: "Diárias de promotores",
    due: "21/11/2026",
    amount: 2640,
    paid: true,
  },
  {
    id: 6,
    kind: "Despesa",
    description: "Corridas de motoboys • 13 a 19/11",
    party: "Equipe de motoboys",
    category: "Motoboys",
    due: "21/11/2026",
    amount: 1810,
    paid: true,
  },
  {
    id: 7,
    kind: "Despesa",
    description: "Abastecimento da frota • quinzena",
    party: "Posto Araucária",
    category: "Combustível",
    due: "28/11/2026",
    amount: 486,
    paid: false,
  },
  {
    id: 8,
    kind: "Despesa",
    description: "Pneu traseiro • RPY-9B27",
    party: "Oficina Duas Rodas",
    category: "Manutenção de motos",
    due: "22/11/2026",
    amount: 320,
    paid: false,
  },
  {
    id: 9,
    kind: "Despesa",
    description: "Visita técnica • TV CIC",
    party: "TecnoTela Assistência",
    category: "Manutenção de TVs",
    due: "02/12/2026",
    amount: 250,
    paid: false,
  },
  {
    id: 10,
    kind: "Despesa",
    description: "Internet e plataforma • novembro",
    party: "Fornecedores fixos",
    category: "Custos fixos",
    due: "10/11/2026",
    amount: 890,
    paid: true,
  },
];

/* ---------- Jornada e presença ---------- */
export type AttendanceRow = {
  name: string;
  role: "Promotor" | "Motoboy";
  hubId: string;
  /** Minutos trabalhados na semana. */
  minutes: number;
  late: number;
  absences: number;
  overtime: number;
  today: "Presente" | "Atraso" | "Falta";
  clockIn: string;
  clockOut: string;
  note?: string;
  /** Fechamento já enviado para Contas a Pagar. */
  sent: boolean;
};
const row = (
  name: string,
  role: AttendanceRow["role"],
  hubId: string,
  minutes: number,
  late: number,
  absences: number,
  overtime: number,
  today: AttendanceRow["today"],
  clockIn: string,
  clockOut: string,
): AttendanceRow => ({
  name,
  role,
  hubId,
  minutes,
  late,
  absences,
  overtime,
  today,
  clockIn,
  clockOut,
  sent: false,
});
export const initialAttendance: AttendanceRow[] = [
  row("Ana Oliveira", "Promotor", "araucaria", 2300, 0, 0, 70, "Presente", "08:58", "—"),
  row("Mariana Costa", "Promotor", "centro", 2465, 1, 0, 150, "Presente", "10:04", "—"),
  row("Beatriz Lima", "Promotor", "izaac", 1960, 2, 1, 0, "Atraso", "08:27", "—"),
  row("Camila Rocha", "Promotor", "palladium", 2400, 0, 0, 0, "Presente", "09:59", "—"),
  row("João Silva", "Motoboy", "araucaria", 2535, 0, 0, 195, "Presente", "07:55", "—"),
  row("Carlos Santos", "Motoboy", "cic", 2390, 1, 0, 0, "Presente", "08:02", "—"),
  row("Pedro Almeida", "Motoboy", "eucaliptos", 2430, 0, 0, 30, "Presente", "07:58", "—"),
  row("Lucas Ferreira", "Motoboy", "palladium", 1630, 3, 1, 0, "Falta", "—", "—"),
];
export function formatHours(minutes: number) {
  if (!minutes) return "—";
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}min`;
}
/** Minutos entre a entrada e a saída (0 quando falta um dos horários). */
export function workedMinutes(clockIn: string, clockOut: string) {
  const parse = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return h === undefined || m === undefined || Number.isNaN(h) || Number.isNaN(m)
      ? undefined
      : h * 60 + m;
  };
  const a = parse(clockIn);
  const b = parse(clockOut);
  return a === undefined || b === undefined ? 0 : Math.max(0, b - a);
}
/** Valor da semana de cada agente, já com o desconto por falta. */
export function payrollAmount(row: Pick<AttendanceRow, "name" | "absences">) {
  const base = payrollBase.find((p) => p.name === row.name);
  return base ? payrollNet(base.quantity * base.rate, row.absences, 0) : 0;
}
/** Lançamentos de Contas a Pagar do fechamento da semana (um por agente ainda não enviado). */
export function payrollEntries(rows: AttendanceRow[]): Omit<FinanceEntry, "id">[] {
  return rows
    .filter((r) => !r.sent && payrollAmount(r) > 0)
    .map((r) => ({
      kind: "Despesa",
      description: `${r.role === "Promotor" ? "Diárias" : "Corridas"} • 20 a 26/11 • ${formatHours(r.minutes)}`,
      party: r.name,
      category: r.role === "Promotor" ? "Diárias de promotores" : "Motoboys",
      due: "30/11/2026",
      amount: payrollAmount(r),
      paid: false,
    }));
}

/** Ganhos de novembro já fechados antes da semana atual (1 a 19/11). */
export const earnedBeforeWeek: Record<string, number> = {
  "Ana Oliveira": 1560,
  "Mariana Costa": 1950,
  "Beatriz Lima": 1320,
  "Camila Rocha": 1820,
  "João Silva": 1653,
  "Carlos Santos": 1472.5,
  "Pedro Almeida": 1330,
  "Lucas Ferreira": 950,
};
/** Meta de ganho do mês informada por cada agente no aplicativo. */
export const initialEarningGoals: Record<string, number> = {
  "Ana Oliveira": 2600,
  "Mariana Costa": 2700,
  "Beatriz Lima": 2400,
  "Camila Rocha": 2600,
  "João Silva": 2800,
  "Carlos Santos": 1900,
  "Pedro Almeida": 2200,
  "Lucas Ferreira": 1800,
};
/** Quanto falta para a meta do mês e quantos serviços (diárias ou corridas) cobrem a diferença. */
export function goalProgress(input: {
  previous: number;
  week: number;
  goal: number;
  rate: number;
}) {
  const total = input.previous + input.week;
  const missing = Math.max(0, Math.round((input.goal - total) * 100) / 100);
  return {
    total,
    missing,
    percent: input.goal > 0 ? Math.min(100, Math.round((total / input.goal) * 100)) : 0,
    services: input.rate > 0 ? Math.ceil(missing / input.rate) : 0,
    reached: input.goal > 0 && missing === 0,
  };
}
