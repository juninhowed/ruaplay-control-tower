import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { defaultTrackingSettings } from "./tracking-data";
import { useFieldOps } from "./field-ops-state";
import { useBackoffice } from "./backoffice-state";
import { blockedRiders } from "./backoffice-data";
import {
  initialAgents,
  initialTVs,
  initialAlerts,
  initialOrders,
  type Agent,
  type TV,
} from "./demo-data";
import { hubs, polos, createHub, createPolo, project, type Hub, type Polo } from "./network-data";
function useDemoValue() {
  const [agents, setAgents] = useState<Agent[]>(initialAgents);
  const [tvs, setTVs] = useState<TV[]>(initialTVs);
  const [alerts, setAlerts] = useState(initialAlerts);
  const [orders, setOrders] = useState(initialOrders);
  const [networkHubs, setNetworkHubs] = useState<Hub[]>(hubs);
  const [networkPolos, setNetworkPolos] = useState<Polo[]>(polos);
  const [polo, setPolo] = useState("todos");
  const [selectedHub, setSelectedHub] = useState<string | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<number | null>(null);
  const [trackingTick, setTrackingTick] = useState(0);
  const [trackingSettings, setTrackingSettings] = useState(defaultTrackingSettings);
  const [locationConsent, setLocationConsent] = useState(false);
  const [locationAudit, setLocationAudit] = useState([
    ["14:31", "Junior Cirilo", "Consultou a localização de João Silva", "Localização"],
    ["14:26", "Camila Rocha", "Consultou a localização de Carlos Santos", "Localização"],
  ]);
  useEffect(() => {
    const timer = window.setInterval(() => setTrackingTick((t) => t + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);
  function consultLocation(id: number) {
    setSelectedAgent(id);
    const agent = agents.find((a) => a.id === id);
    if (agent)
      setLocationAudit((rows) =>
        [
          ["Agora", "Junior Cirilo", `Consultou a localização de ${agent.name}`, "Localização"],
          ...rows,
        ].slice(0, 30),
      );
  }
  function addNetworkPolo(input: { name: string; description: string }) {
    const created = createPolo(input, networkPolos);
    setNetworkPolos((current) => [...current, created]);
    setPolo(created.id);
    return created;
  }
  function addNetworkHub(input: {
    name: string;
    address: string;
    city: string;
    neighborhood: string;
    polo: string;
    closing: string;
  }) {
    const created = createHub(input, networkHubs);
    setNetworkHubs((current) => [...current, created]);
    setTVs((current) => [
      ...current,
      {
        id: Date.now(),
        hubId: created.id,
        name: `TV ${created.name}`,
        location: `${created.address} • ${created.city}`,
        group: networkPolos.find((item) => item.id === created.polo)?.name ?? created.polo,
        online: false,
        signal: "Nunca conectada",
        content: "Sem conteúdo atribuído",
        temp: 0,
        memory: 0,
      },
    ]);
    setPolo(created.polo);
    // Localiza o endereço informado para posicionar a unidade na rua correta.
    void fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=${encodeURIComponent(`${created.address}, ${created.city}, PR`)}`,
    )
      .then((r) => r.json())
      .then((found: { lat?: string; lon?: string }[]) => {
        const hit = found[0];
        if (!hit?.lat || !hit.lon) return;
        const spot = project(Number(hit.lat), Number(hit.lon));
        setNetworkHubs((current) =>
          current.map((h) => (h.id === created.id ? { ...h, ...spot } : h)),
        );
      })
      .catch(() => undefined);
    return created;
  }
  const notify = (title: string, body: string, kind = "warning") =>
    setAlerts((list) => [
      { id: Date.now(), title, body, time: "Agora", kind, resolved: false },
      ...list,
    ]);
  const backoffice = useBackoffice({ tvs, setTVs, notify });
  const fieldOps = useFieldOps({
    agents,
    setAgents,
    orders,
    setOrders,
    hubs: networkHubs,
    tick: trackingTick,
    blocked: blockedRiders(backoffice.bikes),
    notify,
  });
  return {
    ...fieldOps,
    ...backoffice,
    networkHubs,
    networkPolos,
    addNetworkPolo,
    addNetworkHub,
    trackingTick,
    trackingSettings,
    setTrackingSettings,
    locationConsent,
    setLocationConsent,
    locationAudit,
    consultLocation,
    polo,
    setPolo,
    selectedHub,
    setSelectedHub,
    agents,
    setAgents,
    tvs,
    setTVs,
    alerts,
    setAlerts,
    orders,
    setOrders,
    selectedAgent,
    setSelectedAgent,
  };
}
const DemoContext = createContext<ReturnType<typeof useDemoValue> | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const value = useDemoValue();
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}
export function useDemo() {
  const value = useContext(DemoContext);
  if (!value) throw new Error("DemoProvider ausente");
  return value;
}
