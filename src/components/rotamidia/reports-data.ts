import { initialAgents } from "./demo-data";
import { initialMaterials } from "./field-ops-data";
import { hubs } from "./network-data";

export const reportCampaigns = [
  "Ofertas Araucária",
  "Conecta Sul",
  "Vitrine Centro / Portão",
  "Troca Premiada",
];
export const reportAgents = [
  ...initialAgents
    .filter((a) => a.role === "Motoboy")
    .map((a) => ({ id: String(a.id), name: a.name, photo: a.photo, role: "Motoboy" })),
  ...[
    "Ana Oliveira",
    "Renata Martins",
    "Paula Ribeiro",
    "Juliana Souza",
    "Beatriz Lima",
    "Gabriela Alves",
    "Luiza Rocha",
    "Sofia Santos",
    "Carolina Nunes",
    "Isabela Dias",
    "Mariana Costa",
    "Camila Rocha",
  ].map((name, i) => ({
    id: `p${i}`,
    name,
    role: "Promotor",
    photo: initialAgents.find((a) => a.name === name)?.photo ?? "",
  })),
];
export const reportTabs = [
  "Operação",
  "Campanhas",
  "Estoque",
  "Equipe",
  "TVs (Proof of Play)",
  "Financeiro",
];
export type ReportFilters = {
  period: number;
  campaign: string;
  hubId: string;
  agentId: string;
  day: string;
  hour: number | null;
};
export const defaultReportFilters: ReportFilters = {
  period: 7,
  campaign: "",
  hubId: "",
  agentId: "",
  day: "",
  hour: null,
};
export const reportToday = "2026-11-26";
export const reportHours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const hourlyWeights = [4, 7, 10, 12, 6, 5, 10, 13, 14, 10, 6, 3];
export function shiftDate(date: string, offset: number) {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + offset);
  return value.toISOString().slice(0, 10);
}
export function dateLabel(date: string, short = false) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(
    "pt-BR",
    short
      ? { weekday: "short", timeZone: "UTC" }
      : { day: "2-digit", month: "short", timeZone: "UTC" },
  );
}
export const number = (value: number, decimals = 0) =>
  value.toLocaleString("pt-BR", { maximumFractionDigits: decimals });
export const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export function variation(current: number, previous: number) {
  return previous ? ((current - previous) / previous) * 100 : 0;
}

export type ReportFact = {
  date: string;
  hubId: string;
  campaign: string;
  promoterId: string;
  courierId: string;
  leaflets: number;
  goal: number;
  km: number;
  ontime: number;
  late: number;
  cancelled: number;
  cost: number;
  revenue: number;
  plays: number;
  onlineMinutes: number;
  outageMinutes: number;
  stock: number;
  loss: number;
  divergence: number;
  discount: number;
  absence: number;
  hours: number;
  stay: number;
  hour?: number;
  published: number;
  accepted: number;
  started: number;
  completed: number;
  replenishments: number;
};
const couriers = ["1", "3", "5", "6"];
export const reportFacts: ReportFact[] = Array.from({ length: 60 }, (_, d) => {
  const date = shiftDate(reportToday, d - 59);
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  return hubs.map((hub, h) => {
    const seed = (d * 17 + h * 31) % 97;
    const absence = seed === 0 ? 1 : 0;
    const goal = weekday === 0 ? 320 : 550;
    const leaflets = absence ? 0 : Math.round(goal * (0.76 + seed / 210));
    const ontime = 4 + (seed % 7);
    const late = seed % 5 === 0 ? 2 : seed % 3 === 0 ? 1 : 0;
    const cancelled = seed % 11 === 0 ? 1 : 0;
    const outageMinutes =
      hub.id === "cic" && d % 7 === 3
        ? 95
        : hub.id === "izaac" && d % 7 === 2
          ? 72
          : seed % 9 === 0
            ? 18
            : 0;
    const campaign =
      weekday === 0
        ? "Troca Premiada"
        : hub.polo === "araucaria"
          ? "Ofertas Araucária"
          : hub.polo === "sul"
            ? "Conecta Sul"
            : "Vitrine Centro / Portão";
    const unitCost = initialMaterials.find((m) => m.campaign === campaign)?.unitCost ?? 0;
    const divergence = seed % 9 === 0 ? 5 + (seed % 30) : 0;
    return {
      date,
      hubId: hub.id,
      campaign,
      divergence,
      discount: divergence * unitCost,
      promoterId: `p${h}`,
      courierId: couriers[h % 4] ?? "1",
      leaflets,
      goal,
      km: 8 + (seed % 16),
      ontime,
      late,
      cancelled,
      cost: 110 + leaflets * unitCost + (ontime + late) * 7,
      revenue: leaflets * (0.8 + seed / 150),
      plays: 160 + seed * 3,
      onlineMinutes: 720 - outageMinutes,
      outageMinutes,
      stock: Math.max(0, 1200 - leaflets - seed),
      loss: seed % 7,
      absence,
      hours: absence ? 0 : 7 + (seed % 10) / 10,
      stay: absence ? 0 : hub.id === "izaac" ? 5.4 + (seed % 8) / 10 : 6.2 + (seed % 15) / 10,
      published: 2,
      accepted: seed % 7 === 0 ? 1 : 2,
      started: seed % 5 === 0 || seed % 7 === 0 ? 1 : 2,
      completed: seed % 5 === 0 || seed % 7 === 0 || seed % 4 === 0 ? 1 : 2,
      replenishments: seed % 6 === 0 ? 1 : 0,
    };
  });
}).flat();
export function filterReportFacts(filters: ReportFilters, previous = false) {
  const end = shiftDate(reportToday, previous ? -filters.period : 0);
  const start = shiftDate(end, 1 - filters.period);
  const selectedDay = filters.day ? shiftDate(filters.day, previous ? -filters.period : 0) : "";
  const rows = reportFacts.filter(
    (r) =>
      r.date >= start &&
      r.date <= end &&
      (!selectedDay || r.date === selectedDay) &&
      (!filters.campaign || r.campaign === filters.campaign) &&
      (!filters.hubId || r.hubId === filters.hubId) &&
      (!filters.agentId || r.promoterId === filters.agentId || r.courierId === filters.agentId),
  );
  if (filters.hour === null) return rows;
  const weight = (hourlyWeights[reportHours.indexOf(filters.hour)] ?? 0) / 100;
  return rows.map((r) => ({
    ...r,
    hour: filters.hour ?? 0,
    leaflets: Math.round(r.leaflets * weight),
    goal: Math.round(r.goal * weight),
    km: r.km * weight,
    ontime: Math.round(r.ontime * weight),
    late: Math.round(r.late * weight),
    cancelled: Math.round(r.cancelled * weight),
    cost: r.cost * weight,
    revenue: r.revenue * weight,
    plays: Math.round(r.plays * weight),
    onlineMinutes: r.onlineMinutes / 12,
    outageMinutes: r.outageMinutes / 12,
    hours: r.hours * weight,
    stay: r.stay * weight,
  }));
}
export function summarize(rows: ReportFact[]) {
  const sum = (key: keyof ReportFact) => rows.reduce((total, row) => total + Number(row[key]), 0);
  const deliveries = sum("ontime") + sum("late");
  return {
    leaflets: sum("leaflets"),
    goal: sum("goal"),
    km: sum("km"),
    deliveries,
    punctuality: deliveries ? (sum("ontime") / deliveries) * 100 : 0,
    cost: sum("cost"),
    costPerLeaflet: sum("leaflets") ? sum("cost") / sum("leaflets") : 0,
    plays: sum("plays"),
    hours: sum("hours"),
    absence: sum("absence"),
    loss: sum("loss"),
    divergence: sum("divergence"),
    discount: sum("discount"),
    uptime: rows.length
      ? (sum("onlineMinutes") / (sum("onlineMinutes") + sum("outageMinutes"))) * 100
      : 0,
    revenue: sum("revenue"),
    roi: sum("cost") ? ((sum("revenue") - sum("cost")) / sum("cost")) * 100 : 0,
    published: sum("published"),
    accepted: sum("accepted"),
    started: sum("started"),
    completed: sum("completed"),
  };
}
export function dailySeries(rows: ReportFact[], previous: ReportFact[], period: number) {
  return [...new Set(rows.map((r) => r.date))].sort().map((date) => {
    const current = summarize(rows.filter((r) => r.date === date));
    const prior = summarize(previous.filter((r) => r.date === shiftDate(date, -period)));
    return {
      ...current,
      date,
      label: dateLabel(date),
      previous: prior.leaflets,
      previousPlays: prior.plays,
      previousCost: prior.cost,
      previousAbsence: prior.absence,
    };
  });
}
export function groupReport(
  rows: ReportFact[],
  previous: ReportFact[],
  key: "hubId" | "campaign" | "promoterId" | "courierId",
) {
  return [...new Set(rows.map((r) => r[key]))].map((id) => {
    const slice = rows.filter((r) => r[key] === id);
    const total = summarize(slice);
    const prior = summarize(previous.filter((r) => r[key] === id));
    const hub = hubs.find((h) => h.id === id);
    const agent = reportAgents.find((a) => a.id === id);
    return {
      ...total,
      id,
      label: hub?.name ?? agent?.name ?? id,
      photo: agent?.photo ?? "",
      tooltipLabel: hub?.name ?? agent?.name ?? id,
      previous: prior.leaflets,
      previousCost: prior.cost,
      previousROI: prior.roi,
      previousHours: prior.hours,
      previousPunctuality: prior.punctuality,
      previousPlays: prior.plays,
      previousStay:
        previous.filter((r) => r[key] === id).reduce((n, r) => n + r.stay, 0) /
        Math.max(1, previous.filter((r) => r[key] === id).length),
      stay: slice.reduce((n, r) => n + r.stay, 0) / slice.length,
      ontime: slice.reduce((n, r) => n + r.ontime, 0),
      late: slice.reduce((n, r) => n + r.late, 0),
      cancelled: slice.reduce((n, r) => n + r.cancelled, 0),
      stock: slice
        .filter(
          (r) =>
            r.date ===
            slice
              .map((s) => s.date)
              .sort()
              .at(-1),
        )
        .reduce((n, r) => n + r.stock, 0),
      pending: slice.reduce((n, r) => n + r.replenishments, 0),
      outages: slice.filter((r) => r.outageMinutes > 60).length,
    };
  });
}
export function heatmapValues(rows: ReportFact[], metric: "leaflets" | "plays") {
  return [1, 2, 3, 4, 5, 6, 0].map((day) => ({
    day,
    label: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"][day] ?? "",
    cells: reportHours.map((hour, i) => {
      const slice = rows.filter((r) => new Date(`${r.date}T12:00:00Z`).getUTCDay() === day);
      const value = Math.round(
        slice.reduce(
          (n, r) =>
            n +
            (r.hour === undefined
              ? (r[metric] * (hourlyWeights[i] ?? 0)) / 100
              : r.hour === hour
                ? r[metric]
                : 0),
          0,
        ),
      );
      return {
        hour,
        value,
        date:
          slice
            .map((r) => r.date)
            .sort()
            .at(-1) ?? "",
      };
    }),
  }));
}
