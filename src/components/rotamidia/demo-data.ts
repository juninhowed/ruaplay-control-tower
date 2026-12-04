import agent0 from "@/assets/agent-0.asset.json";
import agent1 from "@/assets/agent-1.asset.json";
import agent2 from "@/assets/agent-2.asset.json";
import agent3 from "@/assets/agent-3.asset.json";
import agent4 from "@/assets/agent-4.asset.json";
import agent5 from "@/assets/agent-5.asset.json";
import field from "@/assets/field.asset.json";
import { hubs, polos, getHub, createNetworkOrder, type NetworkOrder } from "./network-data";
function near(hubId: string, dx: number, dy: number) {
  const hub = getHub(hubId);
  return { x: (hub?.x ?? 400) + dx, y: (hub?.y ?? 215) + dy };
}
export const fieldPhoto = field.url;
export type Agent = {
  id: number;
  name: string;
  role: "Motoboy" | "Promotor";
  status: string;
  shift: string;
  cnh: string;
  photo: string;
  hubId?: string;
  vehicle?: string;
  plate?: string;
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
    ...near("araucaria", 6, -3),
    hubId: "araucaria",
  },
  {
    id: 2,
    name: "Ana Oliveira",
    role: "Promotor",
    status: "Online",
    shift: "09:00 – 18:00",
    cnh: "Não se aplica",
    photo: agent1.url,
    ...near("araucaria", 3, 1.5),
    hubId: "araucaria",
  },
  {
    id: 3,
    name: "Carlos Santos",
    role: "Motoboy",
    status: "Em rota",
    shift: "08:00 – 17:00",
    cnh: "12/10/2026",
    photo: agent2.url,
    ...near("cic", 4, 2),
    hubId: "cic",
  },
  {
    id: 4,
    name: "Mariana Costa",
    role: "Promotor",
    status: "Em pausa",
    shift: "10:00 – 19:00",
    cnh: "Não se aplica",
    photo: agent3.url,
    ...near("centro", 0.3, 0.2),
    hubId: "centro",
  },
  {
    id: 5,
    name: "Pedro Almeida",
    role: "Motoboy",
    status: "Online",
    shift: "08:00 – 17:00",
    cnh: "14/03/2028",
    photo: agent4.url,
    ...near("eucaliptos", 3, -2),
    hubId: "eucaliptos",
  },
  {
    id: 6,
    name: "Lucas Ferreira",
    role: "Motoboy",
    status: "Offline",
    shift: "14:00 – 22:00",
    cnh: "18/11/2025",
    photo: agent5.url,
    ...near("palladium", 2, 1),
    hubId: "palladium",
  },
];
export type TV = {
  hubId?: string;
  id: number;
  name: string;
  location: string;
  group: string;
  online: boolean;
  signal: string;
  content: string;
  temp: number;
  memory: number;
  /** Motivo da manutenção solicitada; ausente quando a TV está em operação normal. */
  maintenance?: string;
};
export const initialTVs: TV[] = hubs.map((hub, i) => ({
  id: i + 1,
  hubId: hub.id,
  name: `TV ${hub.name}`,
  location: `${hub.address} • ${hub.city}`,
  group: polos.find((p) => p.id === hub.polo)?.name ?? hub.polo,
  online: hub.id !== "cic",
  signal: hub.id === "cic" ? "Há 32 minutos" : `Há ${5 + i} segundos`,
  content:
    hub.polo === "araucaria"
      ? "Ofertas Araucária • Mercadão"
      : hub.polo === "sul"
        ? "Conecta Sul • Mercadão"
        : "Vitrine Centro / Portão • Mercadão",
  temp: hub.id === "cic" ? 0 : 38 + (i % 5),
  memory: hub.id === "cic" ? 0 : 28 + i * 2,
}));
export const initialAlerts = [
  {
    id: 4,
    title: "Mariana com bateria em 12%",
    body: "Mariana Costa • Carregar o celular no hub Centro",
    time: "Agora",
    kind: "warning",
    resolved: false,
  },
  {
    id: 5,
    title: "Carlos sem sinal GPS há 3 min",
    body: "Carlos Santos • Última posição conhecida no CIC",
    time: "Há 3 min",
    kind: "warning",
    resolved: false,
  },
  {
    id: 6,
    title: "Possível GPS falso detectado",
    body: "Lucas Ferreira • Salto de posição incompatível com o trajeto • Revisão pendente",
    time: "Há 5 min",
    kind: "warning",
    resolved: false,
  },
  {
    id: 1,
    title: "Agente fora do perímetro",
    body: "Ana Oliveira • Entorno da base Araucária",
    time: "Há 2 min",
    kind: "warning",
    resolved: false,
  },
  {
    id: 2,
    title: "TV sem conexão",
    body: "TV CIC • Último sinal há 32 min",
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
export const initialOrders: NetworkOrder[] = [
  createNetworkOrder(
    1042,
    "araucaria",
    "capela",
    "Reposição de panfletos • 1.500 unidades",
    "6,2 km",
    "18 min",
  ),
  createNetworkOrder(
    1043,
    "cic",
    "fazendinha",
    "Transferência de aparelhos • 3 volumes",
    "5,8 km",
    "20 min",
    "Em coleta",
    "João Silva",
  ),
  createNetworkOrder(
    1044,
    "izaac",
    "bairro-novo",
    "Entrega de acessórios • 2 volumes",
    "2,1 km",
    "9 min",
    "Em trânsito",
    "Carlos Santos",
  ),
  createNetworkOrder(
    1045,
    "eucaliptos",
    "santa-terezinha",
    "Reposição de panfletos • 800 unidades",
    "4,3 km",
    "14 min",
  ),
  createNetworkOrder(
    1046,
    "centro",
    "palladium",
    "Material de campanha • 1 kit",
    "7,4 km",
    "24 min",
  ),
];
export const points = [
  {
    id: 1,
    hubId: "araucaria",
    name: "Entorno • Av. Dr. Vítor do Amaral",
    agent: "Ana Oliveira",
    time: "09:00 – 18:00",
    inside: false,
  },
  {
    id: 2,
    hubId: "centro",
    name: "Entorno • R. Mal. Deodoro",
    agent: "Mariana Costa",
    time: "10:00 – 19:00",
    inside: true,
  },
  {
    id: 3,
    hubId: "izaac",
    name: "Entorno • R. Izaac Ferreira da Cruz",
    agent: "Beatriz Lima",
    time: "08:00 – 17:00",
    inside: true,
  },
  {
    id: 4,
    hubId: "palladium",
    name: "Acessos externos • Av. Pres. Kennedy",
    agent: "Camila Rocha",
    time: "10:00 – 19:00",
    inside: true,
  },
];
export function nextDeliveryStatus(status: string) {
  return status === "Em coleta" ? "Em trânsito" : status === "Em trânsito" ? "Entregue" : status;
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
