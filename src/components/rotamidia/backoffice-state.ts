import { useState, type Dispatch, type SetStateAction } from "react";
import type { TV } from "./demo-data";
import { DEMO_TODAY, formatBRL } from "./field-ops-data";
import {
  applyRadioAction,
  contractCode,
  initialAdvertiserMessages,
  initialAttendance,
  initialBikes,
  initialCampaigns,
  initialClients,
  initialContracts,
  initialEarningGoals,
  initialFinance,
  initialIncidents,
  initialMaintenances,
  initialRadioRoutes,
  payrollEntries,
  simulatedIncident,
  type AdvertiserMessage,
  type AttendanceRow,
  type Campaign,
  type Client,
  type Contract,
  type FinanceEntry,
  type Incident,
  type IncidentStatus,
  type Maintenance,
  type RadioAction,
  type RadioRoute,
  type SimulatedSource,
} from "./backoffice-data";

const nextId = (list: { id: number }[], floor = 0) => Math.max(floor, ...list.map((i) => i.id)) + 1;

/** Registros de gestão (motorádio, frota, ocorrências, comercial, financeiro e jornada). */
export function useBackoffice(deps: {
  tvs: TV[];
  setTVs: Dispatch<SetStateAction<TV[]>>;
  notify: (title: string, body: string, kind?: string) => void;
}) {
  const [radioRoutes, setRadioRoutes] = useState(initialRadioRoutes);
  const [bikes, setBikes] = useState(initialBikes);
  const [maintenances, setMaintenances] = useState(initialMaintenances);
  const [incidents, setIncidents] = useState(initialIncidents);
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [clients, setClients] = useState(initialClients);
  const [contracts, setContracts] = useState(initialContracts);
  const [advertiserMessages, setAdvertiserMessages] = useState(initialAdvertiserMessages);
  const [finance, setFinance] = useState(initialFinance);
  const [attendance, setAttendance] = useState(initialAttendance);
  const [earningGoals, setEarningGoals] = useState(initialEarningGoals);

  /** O agente informa no app quanto quer receber no mês; o gestor é avisado. */
  function setEarningGoal(name: string, goal: number) {
    setEarningGoals((goals) => ({ ...goals, [name]: goal }));
    deps.notify(
      `${name} definiu meta de ${formatBRL(goal)}`,
      "Veja no Financeiro quantos serviços faltam para atingir",
      "info",
    );
  }

  function addRadioRoute(input: Omit<RadioRoute, "id" | "status">) {
    const id = nextId(radioRoutes, 700);
    setRadioRoutes((list) => [{ ...input, id, status: "Aguardando Aceite" }, ...list]);
    return id;
  }
  function actOnRadioRoute(id: number, action: RadioAction) {
    setRadioRoutes((list) =>
      list.map((r) => (r.id === id ? { ...r, status: applyRadioAction(r.status, action) } : r)),
    );
  }
  /** Registra a manutenção; com `stopped`, a moto sai de circulação. */
  function registerMaintenance(input: Omit<Maintenance, "id" | "date">) {
    setMaintenances((list) => [{ ...input, id: nextId(list), date: DEMO_TODAY }, ...list]);
    if (input.stopped) {
      setBikes((list) =>
        list.map((b) => (b.plate === input.plate ? { ...b, status: "Em Manutenção" } : b)),
      );
      const bike = bikes.find((b) => b.plate === input.plate);
      deps.notify(
        `Moto ${input.plate} em manutenção`,
        `${bike?.rider ?? "Motoboy"} • ${input.kind} • fora das novas rotas`,
      );
    }
  }
  function releaseBike(plate: string) {
    setBikes((list) => list.map((b) => (b.plate === plate ? { ...b, status: "Disponível" } : b)));
  }
  function addIncident(input: Omit<Incident, "id">) {
    const id = nextId(incidents, 80);
    setIncidents((list) => [{ ...input, id }, ...list]);
    return id;
  }
  function setIncidentStatus(id: number, status: IncidentStatus) {
    setIncidents((list) => list.map((i) => (i.id === id ? { ...i, status } : i)));
  }
  function simulateIncident(source: SimulatedSource) {
    const incident = simulatedIncident(source);
    const id = addIncident(incident);
    deps.notify(
      `Ocorrência #${id}: ${incident.type}`,
      `${incident.owner} • ${incident.origin}`,
      source === "TV" ? "media" : "warning",
    );
    return { ...incident, id };
  }
  /** Marca a TV, abre a ocorrência e avisa a Torre de Controle. */
  function requestTvMaintenance(tvId: number, reason: string, note: string) {
    const tv = deps.tvs.find((t) => t.id === tvId);
    if (!tv) return undefined;
    deps.setTVs((list) => list.map((t) => (t.id === tvId ? { ...t, maintenance: reason } : t)));
    const id = addIncident({
      type: "Equipamento parado",
      text: `${reason}${note.trim() ? ` • ${note.trim()}` : ""} • ${tv.location}`,
      owner: tv.name,
      origin: "Alerta TV",
      status: "Aberta",
      time: "Agora",
    });
    deps.notify(`Manutenção solicitada: ${tv.name}`, `${reason} • Ocorrência #${id}`, "media");
    return id;
  }
  function addCampaign(input: Omit<Campaign, "id" | "done" | "result">) {
    setCampaigns((list) => [...list, { ...input, id: nextId(list), done: 0, result: 0 }]);
  }
  function addClient(input: Client) {
    setClients((list) => [...list, input]);
  }
  function addContract(input: Omit<Contract, "id" | "code">) {
    const created = { ...input, ...contractCode(contracts) };
    setContracts((list) => [...list, created]);
    return created.code;
  }
  function sendAdvertiserMessage(input: Omit<AdvertiserMessage, "id" | "time" | "status">) {
    setAdvertiserMessages((list) => [
      { ...input, id: nextId(list), time: "Agora", status: "Nova" },
      ...list,
    ]);
  }
  function answerAdvertiserMessage(id: number, reply: string) {
    setAdvertiserMessages((list) =>
      list.map((m) => (m.id === id ? { ...m, status: "Atendida", reply: reply.trim() } : m)),
    );
  }
  function addFinanceEntry(input: Omit<FinanceEntry, "id">) {
    setFinance((list) => [{ ...input, id: nextId(list) }, ...list]);
  }
  function settleFinanceEntry(id: number) {
    setFinance((list) => list.map((e) => (e.id === id ? { ...e, paid: true } : e)));
  }
  function adjustAttendance(name: string, patch: Partial<AttendanceRow>) {
    setAttendance((list) => list.map((r) => (r.name === name ? { ...r, ...patch } : r)));
  }
  /** Fecha a semana dos agentes informados e lança em Contas a Pagar. */
  function sendPayrollToFinance(names: string[]) {
    const entries = payrollEntries(attendance.filter((r) => names.includes(r.name)));
    if (!entries.length) return 0;
    setFinance((list) => {
      const first = nextId(list);
      return [...entries.map((e, i) => ({ ...e, id: first + i })), ...list];
    });
    const sent = entries.map((e) => e.party);
    setAttendance((list) => list.map((r) => (sent.includes(r.name) ? { ...r, sent: true } : r)));
    return entries.length;
  }
  return {
    radioRoutes,
    addRadioRoute,
    actOnRadioRoute,
    bikes,
    maintenances,
    registerMaintenance,
    releaseBike,
    incidents,
    addIncident,
    setIncidentStatus,
    simulateIncident,
    requestTvMaintenance,
    campaigns,
    addCampaign,
    clients,
    addClient,
    contracts,
    addContract,
    advertiserMessages,
    sendAdvertiserMessage,
    answerAdvertiserMessage,
    finance,
    addFinanceEntry,
    settleFinanceEntry,
    attendance,
    adjustAttendance,
    sendPayrollToFinance,
    earningGoals,
    setEarningGoal,
  };
}
