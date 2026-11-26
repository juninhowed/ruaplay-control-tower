import { describe, expect, it } from "vitest";
import {
  applyDelivery,
  canAcceptRoute,
  canApproveRequest,
  canDispatchRequest,
  canRefuseRequest,
  canRefuseRoute,
  defaultDeadline,
  divergenceDiscount,
  initialMaterials,
  initialStockRows,
  isLowBalance,
  isLowStock,
  payrollNet,
  stockBalance,
  stockDivergence,
  type StockRow,
} from "@/components/rotamidia/field-ops-data";

const row: StockRow = {
  id: "t",
  promoter: "Ana Oliveira",
  point: "Ponto",
  hubId: "araucaria",
  materialId: "m1",
  initial: 1000,
  delivered: 660,
  lost: 0,
  returned: 0,
  received: true,
  closed: false,
};

describe("Estoque de material de panfletagem", () => {
  it("shows the live balance as initial minus delivered minus loss", () => {
    expect(stockBalance(row)).toBe(340);
    expect(stockBalance({ ...row, lost: 40 })).toBe(300);
  });
  it("adds each registered delivery to the distributed total", () => {
    expect(applyDelivery(row, 100).delivered).toBe(760);
  });
  it("never registers more leaflets than the promoter still holds", () => {
    expect(applyDelivery(row, 500).delivered).toBe(1000);
    expect(applyDelivery(row, -50).delivered).toBe(660);
  });
  it("flags a divergence only when the closed balance does not match the return", () => {
    expect(stockDivergence({ ...row, closed: true, returned: 340 })).toBe(0);
    expect(stockDivergence({ ...row, closed: true, returned: 290 })).toBe(-50);
    expect(stockDivergence({ ...row, returned: 0 })).toBe(0);
  });
  it("alerts low central stock at or below the minimum", () => {
    expect(isLowStock({ available: 3000, minimum: 3000 })).toBe(true);
    expect(isLowStock({ available: 3001, minimum: 3000 })).toBe(false);
  });
  it("alerts the promoter when the balance in hand is low", () => {
    expect(isLowBalance(200, 1000)).toBe(true);
    expect(isLowBalance(340, 1000)).toBe(false);
  });
  it("approves only pending requests and dispatches only approved ones", () => {
    expect(canApproveRequest("Pendente")).toBe(true);
    expect(canApproveRequest("Aprovada")).toBe(false);
    expect(canDispatchRequest("Aprovada")).toBe(true);
    expect(canDispatchRequest("Pendente")).toBe(false);
    expect(canDispatchRequest("Recusada")).toBe(false);
  });
  it("requires a reason to refuse a replenishment request", () => {
    expect(canRefuseRequest("Pendente", "   ")).toBe(false);
    expect(canRefuseRequest("Pendente", "Lote reservado")).toBe(true);
    expect(canRefuseRequest("Entregue", "Lote reservado")).toBe(false);
  });
});

describe("Rotas de panfletagem com aceite", () => {
  it("requires the agreement box before a route can be accepted", () => {
    expect(canAcceptRoute("Aguardando resposta", false)).toBe(false);
    expect(canAcceptRoute("Aguardando resposta", true)).toBe(true);
    expect(canAcceptRoute("Sem resposta", true)).toBe(false);
  });
  it("requires a reason to refuse a route", () => {
    expect(canRefuseRoute("Aguardando resposta", "")).toBe(false);
    expect(canRefuseRoute("Aguardando resposta", "Consulta médica")).toBe(true);
  });
  it("sets the response deadline to 20h of the previous day", () => {
    expect(defaultDeadline("27/11/2026")).toBe("26/11 às 20:00");
    expect(defaultDeadline("01/12/2026")).toBe("30/11 às 20:00");
  });
});

describe("Financeiro", () => {
  it("discounts missing material at unit cost and ignores promoters without divergence", () => {
    expect(divergenceDiscount(initialStockRows, initialMaterials, "Beatriz Lima")).toBeCloseTo(5);
    expect(divergenceDiscount(initialStockRows, initialMaterials, "Camila Rocha")).toBe(0);
  });
  it("subtracts absences and material divergence from the gross pay", () => {
    expect(payrollNet(600, 1, 5)).toBe(505);
    expect(payrollNet(600, 0, 0)).toBe(600);
  });
});
