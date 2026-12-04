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
  escalateRoute,
  isAcceptExpired,
  isInsideFence,
  metersOutsideFence,
  polygonCentroid,
  quickAlerts,
  supplyDeadline,
  type FlyerRoute,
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
    expect(canAcceptRoute("Aguardando aceite", false)).toBe(false);
    expect(canAcceptRoute("Aguardando aceite", true)).toBe(true);
    expect(canAcceptRoute("Sem resposta", true)).toBe(false);
  });
  it("requires a reason to refuse a route", () => {
    expect(canRefuseRoute("Aguardando aceite", "")).toBe(false);
    expect(canRefuseRoute("Aguardando aceite", "Consulta médica")).toBe(true);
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

describe("cercas, aceite com prazo e abastecimento", () => {
  const base: FlyerRoute = {
    id: 900,
    date: "27/11/2026",
    campaign: "Teste",
    pointIds: [],
    start: "09:00",
    end: "18:00",
    materialId: "m1",
    quantity: 1000,
    daily: 120,
    deadline: "",
    promoter: "Ana Oliveira",
    status: "Aguardando aceite",
    reminders: 0,
    fenceId: "c1",
    reserves: ["Rafael Souza", "Juliana Martins"],
    tried: [],
    publishedTick: 0,
  };
  const square = [
    { x: 0, y: 0 },
    { x: 4, y: 0 },
    { x: 4, y: 4 },
    { x: 0, y: 4 },
  ];

  it("keeps the invite open before 15 minutes and expires it at 15", () => {
    expect(isAcceptExpired(base, 14 * 60 + 59)).toBe(false);
    expect(isAcceptExpired(base, 15 * 60)).toBe(true);
    expect(isAcceptExpired({ ...base, status: "Aceita" }, 99 * 60)).toBe(false);
  });
  it("sends the invite to the first reserve after refusal or timeout", () => {
    const next = escalateRoute(base, 900, "Sem resposta");
    expect(next.promoter).toBe("Rafael Souza");
    expect(next.status).toBe("Aguardando aceite");
    expect(next.publishedTick).toBe(900);
    expect(next.tried).toEqual(["Ana Oliveira"]);
    const second = escalateRoute(next, 1000, "Recusada", "Doente");
    expect(second.promoter).toBe("Juliana Martins");
  });
  it("marks the route for the manager when no reserve is left", () => {
    const stuck = escalateRoute({ ...base, reserves: [] }, 900, "Recusada", "Consulta");
    expect(stuck.status).toBe("Recusada");
    expect(stuck.reason).toBe("Consulta");
    expect(stuck.promoter).toBe("Ana Oliveira");
  });
  it("sets the material deadline 30 minutes before the route starts", () => {
    expect(supplyDeadline("09:00")).toBe("08:30");
    expect(supplyDeadline("10:15")).toBe("09:45");
  });
  it("delivers material to the centroid of the fence", () => {
    expect(polygonCentroid(square)).toEqual({ x: 2, y: 2 });
  });
  it("applies the tolerance in meters around the fence", () => {
    const fence = { polygon: square, tolerance: 25 };
    expect(isInsideFence({ x: 2, y: 2 }, fence)).toBe(true);
    // 0,3 unidade = 22,5 m além da borda: ainda dentro da tolerância de 25 m.
    expect(isInsideFence({ x: 4.3, y: 2 }, fence)).toBe(true);
    // 1 unidade = 75 m além da borda.
    expect(isInsideFence({ x: 5, y: 2 }, fence)).toBe(false);
    expect(Math.round(metersOutsideFence({ x: 5, y: 2 }, square))).toBe(75);
  });
  it("lists one-click alerts for refused routes, supply without courier and promoters outside", () => {
    const alerts = quickAlerts({
      routes: [{ ...base, status: "Recusada" }],
      orders: [
        { id: 1, status: "Pendente", kind: "Abastecimento Panfletagem", purpose: "Rota #900" },
        { id: 2, status: "Pendente", purpose: "Avulso" },
        { id: 3, status: "Em coleta", kind: "Abastecimento Panfletagem", purpose: "Rota #901" },
      ],
      fences: [
        {
          id: "f",
          name: "F",
          hubId: "x",
          polygon: square,
          tolerance: 25,
          readings: 3,
          promoter: "Ana",
          time: "",
        },
      ],
      positions: { Ana: { x: 9, y: 9 } },
    });
    expect(alerts.map((a) => a.action)).toEqual([
      "Notificar promotor",
      "Acionar reserva",
      "Chamar motoboy",
    ]);
  });
});
