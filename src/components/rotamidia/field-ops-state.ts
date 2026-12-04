import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { toast } from "sonner";
import type { Agent } from "./demo-data";
import {
  createNetworkOrder,
  dispatchProgress,
  estimateTrip,
  formatKm,
  getHub,
  orderEndpoints,
  rankCouriers,
  findNearestAvailableAgent,
  type Hub,
  type NetworkOrder,
} from "./network-data";
import {
  CENTRAL_STOCK_HUB,
  applyDelivery,
  escalateRoute,
  initialAnnouncements,
  initialFences,
  inviteNext,
  isAcceptExpired,
  nextReserve,
  polygonCentroid,
  reservePromoters,
  supplyDeadline,
  supplyOrigin,
  type Fence,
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
  hubs: Hub[];
  tick: number;
  /** Motoboys com a moto parada: não recebem pedidos. */
  blocked: string[];
  notify: (title: string, body: string) => void;
}) {
  const { tick, hubs } = deps;
  const [fences, setFences] = useState(initialFences);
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
    const courier = findNearestAvailableAgent(
      deps.agents.filter((a) => !deps.blocked.includes(a.name)),
      origin,
      hubs,
    );
    if (!courier) return undefined;
    const a = getHub(origin, hubs);
    const b = getHub(request.hubId, hubs);
    const trip = a && b ? estimateTrip(a, b) : undefined;
    const orderId = Math.max(1000, ...deps.orders.map((o) => o.id)) + 1;
    const material = materials.find((m) => m.id === request.materialId);
    deps.setOrders((list) => [
      ...list,
      createNetworkOrder(
        orderId,
        origin,
        request.hubId,
        `Reposição de panfletos • ${request.quantity.toLocaleString("pt-BR")} unidades • ${request.promoter}`,
        trip ? formatKm(trip.km) : "A estimar",
        trip ? `${trip.minutes} min` : "A estimar",
        "Em coleta",
        courier.name,
        hubs,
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
        list.map((o) => (o.id === request.orderId ? { ...o, status: "Entregue" } : o)),
      );
  }
  function addFence(input: Omit<Fence, "id">) {
    const fence = { ...input, id: `c${Date.now()}` };
    setFences((list) => [...list, fence]);
    return fence;
  }
  function updateFence(id: string, patch: Partial<Omit<Fence, "id">>) {
    setFences((list) => list.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }
  function updateRoute(id: number, patch: Partial<FlyerRoute>) {
    setFlyerRoutes((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }
  function addRoute(route: Omit<FlyerRoute, "id" | "status" | "reminders" | "tried">) {
    const id = Math.max(300, ...flyerRoutes.map((r) => r.id)) + 1;
    setFlyerRoutes((list) => [
      ...list,
      { ...route, id, status: "Rascunho", reminders: 0, tried: [] },
    ]);
    return id;
  }
  function assignRoute(id: number, promoter: string) {
    updateRoute(id, { promoter });
  }
  /** Cria o pedido de entrega do material da rota na fila do despacho. */
  function createSupplyOrder(route: FlyerRoute) {
    const fence = fences.find((f) => f.id === route.fenceId);
    if (!fence) return undefined;
    const origin = supplyOrigin(fence.hubId);
    const base = getHub(origin, hubs);
    const dest = polygonCentroid(fence.polygon);
    const trip = base ? estimateTrip(base, dest) : undefined;
    const orderId = Math.max(1000, ...deps.orders.map((o) => o.id)) + 1;
    const deadline = `${supplyDeadline(route.start)} de ${route.date.slice(0, 5)}`;
    deps.setOrders((list) => [
      ...list,
      {
        ...createNetworkOrder(
          orderId,
          origin,
          fence.hubId,
          `Rota #${route.id} • ${route.quantity.toLocaleString("pt-BR")} panfletos • ${route.promoter}`,
          trip ? formatKm(trip.km) : "A estimar",
          trip ? `${trip.minutes} min` : "A estimar",
          "Pendente",
          "Não atribuído",
          hubs,
        ),
        destination: `Cerca ${fence.name}`,
        kind: "Abastecimento Panfletagem",
        routeId: route.id,
        dest,
        load: route.quantity,
        deadline,
      },
    ]);
    return orderId;
  }
  /** Publica e notifica; com `supply`, já gera o despacho do material. */
  function publishRoute(id: number, supply = false) {
    const route = flyerRoutes.find((r) => r.id === id);
    if (!route) return undefined;
    const orderId = supply && !route.supplyOrderId ? createSupplyOrder(route) : undefined;
    updateRoute(id, {
      status: "Aguardando aceite",
      publishedTick: tick,
      ...(orderId ? { supplyOrderId: orderId } : {}),
    });
    return orderId;
  }
  /** Gera o despacho do material de uma rota já publicada. */
  function requestSupply(id: number) {
    const route = flyerRoutes.find((r) => r.id === id);
    if (!route || route.supplyOrderId) return undefined;
    const orderId = createSupplyOrder(route);
    if (orderId) updateRoute(id, { supplyOrderId: orderId });
    return orderId;
  }
  function acceptRoute(id: number, acceptedAt: string) {
    updateRoute(id, { status: "Aceita", acceptedAt });
  }
  function announceEscalation(before: FlyerRoute, after: FlyerRoute, cause: string) {
    const invited = after.status === "Aguardando aceite";
    const title = `Rota #${before.id}: ${before.promoter} ${cause}`;
    const body = invited
      ? `Convite enviado automaticamente ao reserva ${after.promoter}.`
      : "Sem reserva disponível na lista. Acione um reserva manualmente.";
    deps.notify(title, body);
    (invited ? toast.info : toast.warning)(title, { description: body });
  }
  function refuseRoute(id: number, reason: string) {
    const route = flyerRoutes.find((r) => r.id === id);
    if (!route) return;
    const next = escalateRoute(route, tick, "Recusada", reason.trim());
    setFlyerRoutes((list) => list.map((r) => (r.id === id ? next : r)));
    announceEscalation(route, next, "recusou");
  }
  function remindRoute(id: number) {
    setFlyerRoutes((list) =>
      list.map((r) => (r.id === id ? { ...r, reminders: r.reminders + 1 } : r)),
    );
  }
  function reassignRoute(id: number, promoter: string) {
    setFlyerRoutes((list) => list.map((r) => (r.id === id ? inviteNext(r, promoter, tick) : r)));
  }
  /** Ação rápida: convida o próximo reserva (da rota ou da lista geral). */
  function callReserve(id: number) {
    const route = flyerRoutes.find((r) => r.id === id);
    if (!route) return undefined;
    const name =
      nextReserve(route) ??
      reservePromoters
        .map((r) => r.name)
        .find((n) => n !== route.promoter && !route.tried.includes(n));
    if (!name) return undefined;
    reassignRoute(id, name);
    return name;
  }
  /** Aciona o motoboy online mais próximo da coleta (ou o escolhido). */
  function dispatchOrder(orderId: number, agentId?: number) {
    const order = deps.orders.find((o) => o.id === orderId);
    const pickup = order ? getHub(order.originHub, hubs) : undefined;
    if (!order || !pickup || order.status !== "Pendente") return undefined;
    const ranked = rankCouriers(
      deps.agents.filter((a) => !deps.blocked.includes(a.name)),
      pickup,
    );
    const courier = (agentId === undefined ? ranked[0] : ranked.find((r) => r.agent.id === agentId))
      ?.agent;
    if (!courier) return undefined;
    deps.setOrders((list) =>
      list.map((o) =>
        o.id === orderId
          ? { ...o, status: "Em coleta", agent: courier.name, dispatchedTick: tick }
          : o,
      ),
    );
    deps.setAgents((list) =>
      list.map((a) => (a.id === courier.id ? { ...a, status: "Em rota" } : a)),
    );
    return courier.name;
  }
  // Relógio da operação: prazo de aceite das rotas e andamento dos pedidos despachados.
  useEffect(() => {
    const expired = flyerRoutes.filter((r) => isAcceptExpired(r, tick));
    if (expired.length) {
      setFlyerRoutes((list) =>
        list.map((r) => (isAcceptExpired(r, tick) ? escalateRoute(r, tick, "Sem resposta") : r)),
      );
      expired.forEach((r) =>
        announceEscalation(r, escalateRoute(r, tick, "Sem resposta"), "não respondeu em 15 min"),
      );
    }
    const moving = deps.orders.filter(
      (o) =>
        o.dispatchedTick !== undefined &&
        o.status !== "Entregue" &&
        dispatchProgress(tick - o.dispatchedTick) !== o.status,
    );
    if (!moving.length) return;
    deps.setOrders((list) =>
      list.map((o) =>
        moving.some((m) => m.id === o.id) && o.dispatchedTick !== undefined
          ? { ...o, status: dispatchProgress(tick - o.dispatchedTick) }
          : o,
      ),
    );
    moving
      .filter((o) => dispatchProgress(tick - (o.dispatchedTick ?? tick)) === "Entregue")
      .forEach((o) => {
        const end = orderEndpoints(o, hubs)?.to;
        deps.setAgents((list) =>
          list.map((a) =>
            a.name === o.agent ? { ...a, status: "Online", ...(end ? end : {}) } : a,
          ),
        );
        toast.success(`Pedido #${o.id} entregue por ${o.agent}`);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);
  function sendAnnouncement(input: Omit<Announcement, "id" | "time">) {
    setAnnouncements((list) => [{ ...input, id: list.length + 1, time: "Agora" }, ...list]);
  }
  return {
    materials,
    stockRows,
    requests,
    movements,
    flyerRoutes,
    fences,
    addFence,
    updateFence,
    callReserve,
    requestSupply,
    dispatchOrder,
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
