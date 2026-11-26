import agent0 from "@/assets/agent-0.asset.json";
import agent1 from "@/assets/agent-1.asset.json";
import agent2 from "@/assets/agent-2.asset.json";
import agent3 from "@/assets/agent-3.asset.json";
import agent4 from "@/assets/agent-4.asset.json";
import agent5 from "@/assets/agent-5.asset.json";
import field from "@/assets/field.asset.json";
export const fieldPhoto = field.url;
export type Agent = {
  id: number;
  name: string;
  role: "Motoboy" | "Promotor";
  status: string;
  shift: string;
  cnh: string;
  photo: string;
  x: number;
  y: number;
};
export const initialAgents: Agent[] = [
  {
    id: 1,
    name: "João Silva",
    role: "Motoboy",
    status: "Em rota",
    shift: "08:00 – 17:00",
    cnh: "20/08/2027",
    photo: agent0.url,
    x: 455,
    y: 226,
  },
  {
    id: 2,
    name: "Ana Oliveira",
    role: "Promotor",
    status: "Online",
    shift: "09:00 – 18:00",
    cnh: "Não se aplica",
    photo: agent1.url,
    x: 345,
    y: 286,
  },
  {
    id: 3,
    name: "Carlos Santos",
    role: "Motoboy",
    status: "Em rota",
    shift: "08:00 – 17:00",
    cnh: "12/10/2026",
    photo: agent2.url,
    x: 235,
    y: 150,
  },
  {
    id: 4,
    name: "Mariana Costa",
    role: "Promotor",
    status: "Em pausa",
    shift: "10:00 – 19:00",
    cnh: "Não se aplica",
    photo: agent3.url,
    x: 580,
    y: 174,
  },
  {
    id: 5,
    name: "Pedro Almeida",
    role: "Motoboy",
    status: "Online",
    shift: "08:00 – 17:00",
    cnh: "14/03/2028",
    photo: agent4.url,
    x: 630,
    y: 318,
  },
  {
    id: 6,
    name: "Lucas Ferreira",
    role: "Motoboy",
    status: "Offline",
    shift: "14:00 – 22:00",
    cnh: "18/11/2025",
    photo: agent5.url,
    x: 147,
    y: 312,
  },
];
export type TV = {
  id: number;
  name: string;
  location: string;
  group: string;
  online: boolean;
  signal: string;
  content: string;
  temp: number;
  memory: number;
};
export const initialTVs: TV[] = [
  {
    id: 1,
    name: "TV Paulista 01",
    location: "Shopping Cidade São Paulo",
    group: "Região Central",
    online: true,
    signal: "Há 12 segundos",
    content: "Campanha Verão • Natura",
    temp: 42,
    memory: 38,
  },
  {
    id: 2,
    name: "TV Consolação 02",
    location: "Galeria Consolação",
    group: "Região Central",
    online: true,
    signal: "Há 8 segundos",
    content: "Novos caminhos • Itaú",
    temp: 39,
    memory: 45,
  },
  {
    id: 3,
    name: "TV Pinheiros 03",
    location: "Mercado de Pinheiros",
    group: "Zona Oeste",
    online: false,
    signal: "Há 32 minutos",
    content: "Campanha Verão • Natura",
    temp: 0,
    memory: 0,
  },
  {
    id: 4,
    name: "TV Vila Mariana 04",
    location: "Centro Comercial Vila Mariana",
    group: "Zona Sul",
    online: true,
    signal: "Há 5 segundos",
    content: "Sabores da cidade • iFood",
    temp: 41,
    memory: 32,
  },
];
export const initialAlerts = [
  {
    id: 1,
    title: "Agente fora do perímetro",
    body: "Ana Oliveira • Av. Paulista × Consolação",
    time: "Há 2 min",
    kind: "warning",
    resolved: false,
  },
  {
    id: 2,
    title: "TV sem conexão",
    body: "TV Pinheiros 03 • Último sinal há 32 min",
    time: "Há 8 min",
    kind: "media",
    resolved: false,
  },
  {
    id: 3,
    title: "Documento vencido",
    body: "Lucas Ferreira • CNH venceu em 18/11/2025",
    time: "Há 15 min",
    kind: "warning",
    resolved: false,
  },
];
export const initialOrders = [
  {
    id: 1042,
    origin: "Rua Augusta, 1.200",
    destination: "Av. Paulista, 1.578",
    distance: "2,4 km",
    eta: "12 min",
    status: "Aguardando",
    agent: "Não atribuído",
  },
  {
    id: 1043,
    origin: "Rua Oscar Freire, 540",
    destination: "Rua dos Pinheiros, 870",
    distance: "3,8 km",
    eta: "18 min",
    status: "Em coleta",
    agent: "João Silva",
  },
  {
    id: 1044,
    origin: "Av. Brigadeiro Luís Antônio, 900",
    destination: "Rua Vergueiro, 1.000",
    distance: "4,1 km",
    eta: "21 min",
    status: "Em entrega",
    agent: "Carlos Santos",
  },
];
export const points = [
  {
    id: 1,
    name: "Paulista × Consolação",
    agent: "Ana Oliveira",
    time: "09:00 – 18:00",
    inside: false,
  },
  {
    id: 2,
    name: "Augusta × Oscar Freire",
    agent: "Mariana Costa",
    time: "10:00 – 19:00",
    inside: true,
  },
  {
    id: 3,
    name: "Vergueiro × Paraíso",
    agent: "Beatriz Lima",
    time: "08:00 – 17:00",
    inside: true,
  },
];
export function nextDeliveryStatus(status: string) {
  return status === "Em coleta" ? "Em entrega" : status === "Em entrega" ? "Concluído" : status;
}
export const chartData = [
  { day: "Seg", panfletos: 2200, km: 124, entregas: 48, permanencia: 6.4 },
  { day: "Ter", panfletos: 3100, km: 148, entregas: 62, permanencia: 7.1 },
  { day: "Qua", panfletos: 2800, km: 139, entregas: 56, permanencia: 6.7 },
  { day: "Qui", panfletos: 4200, km: 184, entregas: 78, permanencia: 7.6 },
  { day: "Sex", panfletos: 3600, km: 166, entregas: 71, permanencia: 7.2 },
  { day: "Sáb", panfletos: 2400, km: 110, entregas: 42, permanencia: 5.8 },
  { day: "Dom", panfletos: 1800, km: 86, entregas: 34, permanencia: 4.6 },
];
