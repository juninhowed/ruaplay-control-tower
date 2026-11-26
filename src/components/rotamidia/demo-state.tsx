import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { defaultTrackingSettings } from "./tracking-data";
import { useFieldOps } from "./field-ops-state";
import {
  initialAgents,
  initialTVs,
  initialAlerts,
  initialOrders,
  type Agent,
  type TV,
} from "./demo-data";
function useDemoValue() {
  const [agents, setAgents] = useState<Agent[]>(initialAgents);
  const [tvs, setTVs] = useState<TV[]>(initialTVs);
  const [alerts, setAlerts] = useState(initialAlerts);
  const [orders, setOrders] = useState(initialOrders);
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
  const fieldOps = useFieldOps({ agents, setAgents, orders, setOrders });
  return {
    ...fieldOps,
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
