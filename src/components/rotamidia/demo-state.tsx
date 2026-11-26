import { createContext, useContext, useState, type ReactNode } from "react";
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
  return {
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
