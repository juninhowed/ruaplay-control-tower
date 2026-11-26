import { useState, type Dispatch, type SetStateAction } from "react";
import type { Agent } from "./demo-data";
import { createNetworkOrder, findNearestAvailableAgent, type NetworkOrder } from "./network-data";
import {
  CENTRAL_STOCK_HUB,
  applyDelivery,
  initialAnnouncements,
  initialMaterials,
  initialMovements,
  initialRequests,
  initialRoutes,
  initialStockRows,
  stockBalance,
  type Announcement,
  type FlyerRoute,
  type Material,
  type Movement,
  type RestockRequest,
} from "./field-ops-data";

export function useFieldOps(deps: {
  agents: Agent[];
  setAgents: Dispatch<SetStateAction<Agent[]>>;
  orders: NetworkOrder[];
  setOrders: Dispatch<SetStateAction<NetworkOrder[]>>;
}) {
  const [materials, setMaterials] = useState(initialMaterials);
  const [stockRows, setStockRows] = useState(initialStockRows);
  const [requests, setRequests] = useState(initialRequests);
  const [movements, setMovements] = useState(initialMovements);
  const [flyerRoutes, setFlyerRoutes] = useState(initialRoutes);
  const [announcements, setAnnouncements] = useState(initialAnnouncements);

  function log(entry: Omit<Movement, "id" | "time">) {
    setMovements((list) => [{ ...entry, id: list.length + 1, time: "Agora" }, ...list]);
  }
  function moveStock(materialId: string, delta: number) {
    setMaterials((list) =>
      list.map((m) =>
        m.id === materialId ? { ...m, available: Math.max(0, m.available + delta) } : m,
      ),
    );
  }
  function addMaterial(material: Omit<Material, "id" | "available">) {
    const id = `m${Date.now()}`;
    setMaterials((list) => [...list, { ...material, id, available: material.total }]);
    log({
      materialId: id,
      who: "Junior Cirilo",
      kind: "Entrada",
      quantity: material.total,
      note: `Lote ${material.lot} cadastrado no estoque central`,
    });
  }
  function addEntry(materialId: string, quantity: number) {
    setMaterials((list) =>
      list.map((m) =>
        m.id === materialId
          ? { ...m, total: m.total + quantity, available: m.available + quantity }
          : m,
      ),
    );
    log({
      materialId,
      who: "Junior Cirilo",
      kind: "Entrada",
      quantity,
      note: "Entrada manual no estoque central",
    });
  }
  function confirmReceipt(rowId: string) {
    const row = stockRows.find((r) => r.id === rowId);
    if (!row || row.received) return;
    setStockRows((rows) => rows.map((r) => (r.id === rowId ? { ...r, received: true } : r)));
    moveStock(row.materialId, -row.initial);
    log({
      materialId: row.materialId,
      who: row.promoter,
      kind: "Retirada",
      quantity: row.initial,
      note: `Início do turno • ${row.point}`,
    });
  }
  function registerDelivery(rowId: string, quantity: number) {
    setStockRows((rows) => rows.map((r) => (r.id === rowId ? applyDelivery(r, quantity) : r)));
  }
  /** Fecha o material do promotor. Sem `returned`, devolve exatamente o saldo. */
  function closeStockRow(rowId: string, lost: number, returned?: number) {
    const row = stockRows.find((r) => r.id === rowId);
    if (!row) return;
    const extraLoss = Math.min(Math.max(0, lost), stockBalance(row));
    const next = { ...row, lost: row.lost + extraLoss };
    const back = returned ?? stockBalance(next);
    setStockRows((rows) =>
      rows.map((r) => (r.id === rowId ? { ...next, returned: back, closed: true } : r)),
    );
    if (extraLoss)
      log({
        materialId: row.materialId,
        who: row.promoter,
        kind: "Perda",
        quantity: extraLoss,
        note: `Material danificado • ${row.point}`,
      });
    if (back) {
      moveStock(row.materialId, back);
      log({
        materialId: row.materialId,
        who: row.promoter,
        kind: "Devolução",
        quantity: back,
        note: `Fechamento do turno • ${row.point}`,
      });
    }
  }
  function createRequest(input: Omit<RestockRequest, "id" | "status" | "time">) {
    setRequests((list) => [
      {
        ...input,
        id: Math.max(500, ...list.map((r) => r.id)) + 1,
        status: "Pendente",
        time: "Agora",
      },
      ...list,
    ]);
  }
  function updateRequest(id: number, patch: Partial<RestockRequest>) {
    setRequests((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }
  function approveRequest(id: number) {
    updateRequest(id, { status: "Aprovada" });
  }
  function refuseRequest(id: number, reason: string) {
    updateRequest(id, { status: "Recusada", reason: reason.trim() });
  }
  /** Cria um pedido no despacho existente e devolve o motoboy escolhido. */
  function dispatchRequest(id: number) {
    const request = requests.find((r) => r.id === id);
    if (!request || request.status !== "Aprovada") return undefined;
    const origin = request.hubId === CENTRAL_STOCK_HUB ? "fazendinha" : CENTRAL_STOCK_HUB;
    const courier = findNearestAvailableAgent(deps.agents, origin);
    if (!courier) return undefined;
    const orderId = Math.max(1000, ...deps.orders.map((o) => o.id)) + 1;
    const material = materials.find((m) => m.id === request.materialId);
    deps.setOrders((list) => [
      ...list,
      createNetworkOrder(
        orderId,
        origin,
        request.hubId,
        `Reposição de panfletos • ${request.quantity.toLocaleString("pt-BR")} unidades • ${request.promoter}`,
        "6,0 km",
        "19 min",
        "Em coleta",
        courier.name,
      ),
    ]);
    deps.setAgents((list) =>
      list.map((a) => (a.id === courier.id ? { ...a, status: "Em rota" } : a)),
    );
    updateRequest(id, { status: "Em transporte", orderId, courier: courier.name });
    moveStock(request.materialId, -request.quantity);
    log({
      materialId: request.materialId,
      who: courier.name,
      kind: "Reposição",
      quantity: request.quantity,
      note: `Pedido #${orderId} • ${request.promoter} • ${material?.name ?? "Material"}`,
    });
    return { courier: courier.name, orderId };
  }
  function deliverRequest(id: number) {
    const request = requests.find((r) => r.id === id);
    if (!request || request.status !== "Em transporte") return;
    updateRequest(id, { status: "Entregue" });
    setStockRows((rows) =>
      rows.map((r) =>
        r.promoter === request.promoter && r.materialId === request.materialId && !r.closed
          ? { ...r, initial: r.initial + request.quantity }
          : r,
      ),
    );
    if (request.orderId)
      deps.setOrders((list) =>
        list.map((o) => (o.id === request.orderId ? { ...o, status: "Concluído" } : o)),
      );
  }
  function updateRoute(id: number, patch: Partial<FlyerRoute>) {
    setFlyerRoutes((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }
  function addRoute(route: Omit<FlyerRoute, "id" | "status" | "reminders">) {
    setFlyerRoutes((list) => [
      ...list,
      {
        ...route,
        id: Math.max(300, ...list.map((r) => r.id)) + 1,
        status: "Rascunho",
        reminders: 0,
      },
    ]);
  }
  function assignRoute(id: number, promoter: string) {
    updateRoute(id, { promoter });
  }
  function publishRoute(id: number) {
    updateRoute(id, { status: "Aguardando resposta" });
  }
  function acceptRoute(id: number, acceptedAt: string) {
    updateRoute(id, { status: "Aceita", acceptedAt });
  }
  function refuseRoute(id: number, reason: string) {
    updateRoute(id, { status: "Recusada", reason: reason.trim() });
  }
  function remindRoute(id: number) {
    setFlyerRoutes((list) =>
      list.map((r) => (r.id === id ? { ...r, reminders: r.reminders + 1 } : r)),
    );
  }
  function reassignRoute(id: number, promoter: string) {
    setFlyerRoutes((list) =>
      list.map((r) => {
        if (r.id !== id) return r;
        const { reason: _reason, acceptedAt: _acceptedAt, ...rest } = r;
        return { ...rest, promoter, status: "Aguardando resposta", reminders: 0 };
      }),
    );
  }
  function sendAnnouncement(input: Omit<Announcement, "id" | "time">) {
    setAnnouncements((list) => [{ ...input, id: list.length + 1, time: "Agora" }, ...list]);
  }
  return {
    materials,
    stockRows,
    requests,
    movements,
    flyerRoutes,
    announcements,
    addMaterial,
    addEntry,
    confirmReceipt,
    registerDelivery,
    closeStockRow,
    createRequest,
    approveRequest,
    refuseRequest,
    dispatchRequest,
    deliverRequest,
    addRoute,
    assignRoute,
    publishRoute,
    acceptRoute,
    refuseRoute,
    remindRoute,
    reassignRoute,
    sendAnnouncement,
  };
}
