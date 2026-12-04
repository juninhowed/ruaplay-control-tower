import { describe, expect, it } from "vitest";
import {
  applyRadioAction,
  blockedRiders,
  financeStatus,
  financeSummary,
  goalProgress,
  initialAttendance,
  initialBikes,
  nextIncidentStatus,
  payrollEntries,
  radioActions,
  simulatedIncident,
  type FinanceEntry,
} from "@/components/rotamidia/backoffice-data";

const entry = (patch: Partial<FinanceEntry>): FinanceEntry => ({
  id: 1,
  kind: "Receita",
  description: "x",
  party: "y",
  category: "z",
  due: "30/11/2026",
  amount: 100,
  paid: false,
  ...patch,
});

describe("Rota de Motorádio", () => {
  it("nasce aguardando aceite e segue aceite → início → conclusão", () => {
    expect(radioActions("Aguardando Aceite")).toEqual(["Aceitar", "Recusar"]);
    const accepted = applyRadioAction("Aguardando Aceite", "Aceitar");
    expect(accepted).toBe("Aceita");
    const started = applyRadioAction(accepted, "Iniciar rota");
    expect(started).toBe("Em Rota de Áudio");
    expect(applyRadioAction(started, "Concluir")).toBe("Concluída");
  });
  it("recusa encerra a rota e não permite iniciar", () => {
    const refused = applyRadioAction("Aguardando Aceite", "Recusar");
    expect(refused).toBe("Recusada");
    expect(applyRadioAction(refused, "Iniciar rota")).toBe("Recusada");
  });
  it("não inicia antes do aceite", () => {
    expect(applyRadioAction("Aguardando Aceite", "Iniciar rota")).toBe("Aguardando Aceite");
  });
});

describe("Moto em manutenção", () => {
  it("bloqueia o motoboy nas novas rotas", () => {
    expect(blockedRiders(initialBikes)).toEqual([]);
    const stopped = initialBikes.map((b) =>
      b.plate === "RPY-2A41" ? { ...b, status: "Em Manutenção" as const } : b,
    );
    expect(blockedRiders(stopped)).toEqual(["João Silva"]);
  });
});

describe("Financeiro", () => {
  it("classifica como Pago, Pendente ou Atrasado", () => {
    expect(financeStatus(entry({ paid: true, due: "01/11/2026" }), "26/11/2026")).toBe("Pago");
    expect(financeStatus(entry({ due: "26/11/2026" }), "26/11/2026")).toBe("Pendente");
    expect(financeStatus(entry({ due: "25/11/2026" }), "26/11/2026")).toBe("Atrasado");
    expect(financeStatus(entry({ due: "02/12/2026" }), "26/11/2026")).toBe("Pendente");
  });
  it("recalcula o resumo quando há novo lançamento ou baixa", () => {
    const list = [
      entry({ id: 1, amount: 1000, paid: true }),
      entry({ id: 2, kind: "Despesa", amount: 300 }),
    ];
    expect(financeSummary(list, 500)).toMatchObject({
      balance: 1500,
      income: 1000,
      expenses: 300,
      result: 700,
    });
    const paid = list.map((e) => (e.id === 2 ? { ...e, paid: true } : e));
    expect(financeSummary(paid, 500).balance).toBe(1200);
    const more = [...paid, entry({ id: 3, amount: 200 })];
    expect(financeSummary(more, 500)).toMatchObject({ balance: 1200, income: 1200, result: 900 });
  });
});

describe("Jornada → Contas a Pagar", () => {
  it("gera um lançamento pendente por agente, com desconto por falta", () => {
    const entries = payrollEntries(initialAttendance);
    expect(entries).toHaveLength(initialAttendance.length);
    expect(entries.every((e) => e.kind === "Despesa" && !e.paid)).toBe(true);
    const beatriz = entries.find((e) => e.party === "Beatriz Lima");
    expect(beatriz?.amount).toBe(5 * 120 - 90);
    expect(beatriz?.category).toBe("Diárias de promotores");
    expect(entries.find((e) => e.party === "João Silva")?.category).toBe("Motoboys");
  });
  it("não reenvia quem já foi fechado", () => {
    const sent = initialAttendance.map((r) => ({ ...r, sent: true }));
    expect(payrollEntries(sent)).toEqual([]);
  });
});

describe("Ocorrências", () => {
  it("avança Aberta → Em análise → Resolvida", () => {
    expect(nextIncidentStatus("Aberta")).toBe("Em análise");
    expect(nextIncidentStatus("Em análise")).toBe("Resolvida");
  });
  it("alerta simulado chega aberto e com a origem certa", () => {
    expect(simulatedIncident("Promotor")).toMatchObject({
      origin: "App Promotor",
      status: "Aberta",
    });
    expect(simulatedIncident("Motoboy").origin).toBe("App Motorádio");
    expect(simulatedIncident("TV").origin).toBe("Alerta TV");
  });
});

describe("Meta de ganho do agente", () => {
  it("mostra quanto falta e quantos serviços cobrem a diferença", () => {
    expect(goalProgress({ previous: 1560, week: 600, goal: 2600, rate: 120 })).toMatchObject({
      total: 2160,
      missing: 440,
      services: 4,
      percent: 83,
      reached: false,
    });
  });
  it("marca a meta como atingida quando o ganho alcança o valor", () => {
    expect(goalProgress({ previous: 1472.5, week: 513, goal: 1900, rate: 9.5 })).toMatchObject({
      missing: 0,
      services: 0,
      percent: 100,
      reached: true,
    });
  });
});
