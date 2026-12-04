import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  Send,
  BellRing,
  UserRoundCog,
  MapPin,
  Clock,
  CalendarDays,
  Truck,
  UserRoundPlus,
  Timer,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { PageHeading, TabButtons, Status, DemoModal, StatCard } from "./shared";
import { OperationMap } from "./operation-map";
import { getHub } from "./network-data";
import {
  ACCEPT_TIMEOUT_MIN,
  RESPONSE_WINDOW,
  flyerPoints,
  formatBRL,
  minutesWaiting,
  nextReserve,
  promoterNames,
  reservePromoters,
  shortDate,
  supplyDeadline,
  supplyOrigin,
  upcomingDays,
  type RouteStatus,
} from "./field-ops-data";
import { FenceDraft, FencesPanel, emptyFenceDraft, isFenceDraftReady } from "./fences-panel";

const UNASSIGNED = "Não atribuído";
const NEW_FENCE = "nova";
const tracked: RouteStatus[] = ["Aguardando aceite", "Aceita", "Recusada", "Sem resposta"];
const TABS = ["Rotas", "Cercas", "Calendário", "Promotores reserva"];

export function FlyerRoutesPage({ initialTab = "Rotas" }: { initialTab?: string }) {
  const {
    flyerRoutes,
    materials,
    fences,
    orders,
    trackingTick,
    networkHubs: hubs,
    addRoute,
    addFence,
    assignRoute,
    publishRoute,
    remindRoute,
    reassignRoute,
    callReserve,
    requestSupply,
  } = useDemo();
  const [tab, setTab] = useState(TABS.includes(initialTab) ? initialTab : "Rotas");
  const [selected, setSelected] = useState(301);
  const [newOpen, setNewOpen] = useState(false);
  const [reassign, setReassign] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [withSupply, setWithSupply] = useState(true);
  const [newDate, setNewDate] = useState("28/11/2026");
  const [fenceChoice, setFenceChoice] = useState("c1");
  const [draft, setDraft] = useState(emptyFenceDraft);
  const [reserves, setReserves] = useState<string[]>([]);
  const route = flyerRoutes.find((r) => r.id === selected) ?? flyerRoutes[0];
  const points = (ids: string[]) => flyerPoints.filter((p) => ids.includes(p.id));
  const everyone = [...promoterNames, ...reservePromoters.map((r) => r.name)];
  const fence = fences.find((f) => f.id === route?.fenceId);
  const supplyOrder = orders.find((o) => o.id === route?.supplyOrderId);
  const left = route
    ? Math.max(0, Math.ceil(ACCEPT_TIMEOUT_MIN - minutesWaiting(route, trackingTick)))
    : 0;
  const upcoming = route ? nextReserve(route) : undefined;
  const origin = fence ? getHub(supplyOrigin(fence.hubId), hubs) : undefined;
  return (
    <>
      <PageHeading
        eyebrow="MERCADÃO DOS CELULARES"
        title="Panfletagem e Cercas"
        description="Monte a rota, escolha a cerca, publique e acompanhe aceite, reservas e material."
      >
        <Button
          onClick={() => {
            setReserves([]);
            setDraft(emptyFenceDraft);
            setFenceChoice(fences[0]?.id ?? NEW_FENCE);
            setNewOpen(true);
          }}
        >
          <Plus />
          Nova rota
        </Button>
      </PageHeading>
      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {tracked.map((s) => (
          <StatCard
            key={s}
            label={s}
            value={String(flyerRoutes.filter((r) => r.status === s).length)}
            note={
              s === "Aceita"
                ? "Rotas confirmadas"
                : s === "Aguardando aceite"
                  ? `Reserva acionado após ${ACCEPT_TIMEOUT_MIN} min`
                  : "Precisam de reserva"
            }
            tone={s === "Aceita" ? "default" : s === "Aguardando aceite" ? "warning" : "alert"}
            icon={<CalendarDays className="size-4" />}
          />
        ))}
      </div>
      <TabButtons items={TABS} value={tab} onChange={setTab} />
      {tab === "Cercas" && <FencesPanel />}
      {tab === "Rotas" && route && (
        <div className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
          <section className="panel self-start">
            <div className="panel-head">
              <h2 className="panel-title">Status por rota</h2>
              <span className="text-[10px] text-muted-foreground">{flyerRoutes.length} rotas</span>
            </div>
            {flyerRoutes.map((r) => (
              <Button
                key={r.id}
                variant="ghost"
                className={`flex h-auto w-full flex-col items-stretch gap-1.5 rounded-none border-b px-5 py-3.5 text-left last:border-0 ${r.id === route.id ? "bg-accent" : ""}`}
                onClick={() => setSelected(r.id)}
              >
                <span className="flex items-center justify-between gap-2">
                  <strong className="min-w-0 truncate text-xs">
                    #{r.id} • {shortDate(r.date)} • {r.campaign}
                  </strong>
                  <Status value={r.status} />
                </span>
                <span className="whitespace-normal text-[10px] font-normal text-muted-foreground">
                  {r.promoter} • {r.start} – {r.end} •{" "}
                  {fences.find((f) => f.id === r.fenceId)?.name ?? "Sem cerca"}
                </span>
              </Button>
            ))}
          </section>
          <section className="panel min-w-0 self-start">
            <div className="panel-head">
              <h2 className="panel-title">
                Rota #{route.id} • {route.date}
              </h2>
              <Status value={route.status} />
            </div>
            <OperationMap hideAgents fenceIds={[route.fenceId]} pins={points(route.pointIds)} />
            <div className="grid gap-5 p-5 md:grid-cols-2">
              <div>
                <h3 className="mb-3 text-xs font-semibold">Ponto e cerca</h3>
                <p className="flex items-start gap-2 text-xs">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-success" />
                  <span>
                    {fence?.name ?? "Cerca não definida"}
                    {fence && (
                      <span className="mt-1 block text-[10px] text-muted-foreground">
                        Tolerância {fence.tolerance} m • alerta após {fence.readings} leituras fora
                      </span>
                    )}
                  </span>
                </p>
                <ol className="mt-3 space-y-2.5">
                  {points(route.pointIds).map((p, i) => (
                    <li key={p.id} className="flex items-start gap-2 text-xs">
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-warning-soft text-[10px] font-semibold text-warning">
                        {i + 1}
                      </span>
                      {p.name}
                    </li>
                  ))}
                </ol>
              </div>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                {[
                  ["Campanha", route.campaign],
                  ["Janela de horário", `${route.start} – ${route.end}`],
                  ["Panfletos", route.quantity.toLocaleString("pt-BR")],
                  ["Valor da diária", formatBRL(route.daily)],
                  ["Promotor titular", route.tried[0] ?? route.promoter],
                  [
                    "Reservas (prioridade)",
                    route.reserves.length
                      ? route.reserves.map((r, i) => `${i + 1}º ${r}`).join(" • ")
                      : "Nenhum definido",
                  ],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[10px] text-muted-foreground">{k}</dt>
                    <dd className="mt-1 font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t px-5 py-4 text-xs">
              <Truck className="size-4 shrink-0 text-info" />
              {supplyOrder ? (
                <>
                  <span className="mr-auto">
                    <strong>Material • Pedido #{supplyOrder.id}</strong>
                    <span className="ml-2 text-muted-foreground">
                      {supplyOrder.agent} • entregar até {supplyOrder.deadline}
                    </span>
                  </span>
                  <Status value={supplyOrder.status} />
                  <Button asChild variant="link" className="h-auto p-0 text-xs">
                    <Link to="/despacho">Ver no despacho</Link>
                  </Button>
                </>
              ) : (
                <>
                  <span className="mr-auto text-muted-foreground">
                    Sem despacho de material para esta rota.
                  </span>
                  {route.status !== "Rascunho" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const id = requestSupply(route.id);
                        if (id) toast.success(`Pedido #${id} criado na fila do despacho`);
                      }}
                    >
                      Gerar despacho do material
                    </Button>
                  )}
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t p-5">
              {route.status === "Rascunho" ? (
                <>
                  <select
                    aria-label="Atribuir promotor"
                    className="w-auto text-xs"
                    value={route.promoter}
                    onChange={(e) => assignRoute(route.id, e.target.value)}
                  >
                    {[UNASSIGNED, ...everyone].map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                  <Button
                    disabled={route.promoter === UNASSIGNED}
                    onClick={() => {
                      setWithSupply(true);
                      setPublishing(true);
                    }}
                  >
                    <Send />
                    Publicar e notificar
                  </Button>
                </>
              ) : (
                <p className="mr-auto text-xs">
                  <strong>{route.promoter}</strong>
                  <span className="ml-2 text-muted-foreground">
                    {route.status === "Aceita"
                      ? `Aceite registrado em ${route.acceptedAt}`
                      : route.status === "Recusada"
                        ? `Motivo: ${route.reason}`
                        : route.status === "Sem resposta"
                          ? `Não respondeu em ${ACCEPT_TIMEOUT_MIN} min`
                          : route.publishedTick === undefined
                            ? `Responder ${RESPONSE_WINDOW}`
                            : ""}
                  </span>
                  {route.status === "Aguardando aceite" && route.publishedTick !== undefined && (
                    <span className="mt-1.5 flex items-center gap-1.5 text-[11px] text-warning">
                      <Timer className="size-3.5" />
                      Restam {left} min •{" "}
                      {upcoming
                        ? `depois o convite vai para ${upcoming}`
                        : "sem reserva na lista para assumir"}
                    </span>
                  )}
                  {route.tried.length > 0 && (
                    <span className="mt-1 block text-[10px] text-muted-foreground">
                      Já convidados: {route.tried.join(", ")}
                    </span>
                  )}
                </p>
              )}
              {(route.status === "Aguardando aceite" || route.status === "Sem resposta") && (
                <Button
                  variant="outline"
                  onClick={() => {
                    remindRoute(route.id);
                    toast.success(`Lembrete reenviado para ${route.promoter}`);
                  }}
                >
                  <BellRing />
                  Reenviar lembrete
                </Button>
              )}
              {route.status !== "Rascunho" && route.status !== "Aceita" && (
                <>
                  <Button
                    onClick={() => {
                      const name = callReserve(route.id);
                      if (name) toast.success(`Reserva ${name} convidado para a rota #${route.id}`);
                      else toast.error("Não há reserva disponível para esta rota.");
                    }}
                  >
                    <UserRoundPlus />
                    Acionar reserva
                  </Button>
                  <Button variant="outline" onClick={() => setReassign(true)}>
                    <UserRoundCog />
                    Escolher outro promotor
                  </Button>
                </>
              )}
            </div>
          </section>
        </div>
      )}
      {tab === "Calendário" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {upcomingDays.map((d) => {
            const list = flyerRoutes.filter((r) => r.date === d.date);
            return (
              <section key={d.date} className="panel min-h-40">
                <div className="panel-head">
                  <h2 className="panel-title">
                    {d.weekday} {shortDate(d.date)}
                  </h2>
                  <span className="text-[10px] text-muted-foreground">
                    {list.filter((r) => r.status === "Aceita").length}/{list.length}
                  </span>
                </div>
                <div className="space-y-2 p-3">
                  {list.map((r) => (
                    <Button
                      key={r.id}
                      variant="outline"
                      className="flex h-auto w-full flex-col items-start gap-1.5 p-2.5 text-left"
                      onClick={() => {
                        setSelected(r.id);
                        setTab("Rotas");
                      }}
                    >
                      <span className="text-[11px] font-semibold">{r.campaign}</span>
                      <span className="text-[10px] font-normal text-muted-foreground">
                        {r.promoter} • {r.start}
                      </span>
                      <Status value={r.status} />
                    </Button>
                  ))}
                  {!list.length && (
                    <p className="p-2 text-[10px] text-muted-foreground">Sem rotas criadas</p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
      {tab === "Promotores reserva" && (
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Lista de reserva para substituição</h2>
          </div>
          {reservePromoters.map((r) => (
            <div
              key={r.name}
              className="flex flex-wrap items-center gap-3 border-b px-5 py-4 last:border-0"
            >
              <span className="grid size-8 place-items-center rounded-full bg-accent text-[10px] font-semibold text-primary">
                {r.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")}
              </span>
              <div className="flex-1">
                <p className="text-xs font-semibold">{r.name}</p>
                <p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                  <MapPin className="size-3" />
                  {r.region}
                  <Clock className="ml-2 size-3" />
                  {r.note}
                </p>
              </div>
              <span className="text-[10px] text-muted-foreground">
                Reserva em {flyerRoutes.filter((f) => f.reserves.includes(r.name)).length} rotas •
                titular em {flyerRoutes.filter((f) => f.promoter === r.name).length}
              </span>
            </div>
          ))}
        </section>
      )}
      <DemoModal
        title="Nova rota de panfletagem"
        description="A rota nasce como rascunho; publique para notificar o promotor."
        open={newOpen}
        onClose={() => setNewOpen(false)}
      >
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const drawingNew = fenceChoice === NEW_FENCE;
            if (drawingNew && !isFenceDraftReady(draft)) {
              toast.error("Dê um nome à cerca e marque ao menos 3 pontos no mapa.");
              return;
            }
            const f = new FormData(e.currentTarget);
            const start = String(f.get("start"));
            const end = String(f.get("end"));
            const chosen = drawingNew
              ? addFence({
                  name: draft.name.trim(),
                  hubId: draft.hubId,
                  polygon: draft.vertices,
                  tolerance: draft.tolerance,
                  readings: draft.readings,
                  promoter: "",
                  time: `${start} – ${end}`,
                })
              : fences.find((x) => x.id === fenceChoice);
            if (!chosen) return;
            const materialId = String(f.get("material"));
            const promoter = String(f.get("promoter"));
            const id = addRoute({
              date: newDate,
              campaign: materials.find((m) => m.id === materialId)?.campaign ?? "Campanha",
              pointIds: flyerPoints.filter((p) => p.hubId === chosen.hubId).map((p) => p.id),
              start,
              end,
              materialId,
              quantity: Number(f.get("quantity")),
              daily: Number(f.get("daily")),
              deadline: RESPONSE_WINDOW,
              promoter,
              fenceId: chosen.id,
              reserves: reserves.filter((r) => r !== promoter),
            });
            setNewOpen(false);
            setSelected(id);
            setTab("Rotas");
            toast.success("Rota criada como rascunho • Publique para notificar o promotor");
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <label>
              Data
              <select value={newDate} onChange={(e) => setNewDate(e.target.value)}>
                {upcomingDays.map((d) => (
                  <option key={d.date} value={d.date}>
                    {d.weekday}, {d.date}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Campanha
              <select name="material">
                {materials.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.campaign}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Ponto / cerca
            <select value={fenceChoice} onChange={(e) => setFenceChoice(e.target.value)}>
              {fences.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
              <option value={NEW_FENCE}>+ Desenhar nova cerca no mapa</option>
            </select>
          </label>
          {fenceChoice === NEW_FENCE && (
            <div className="rounded-md border p-3">
              <FenceDraft value={draft} onChange={setDraft} compactMap />
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <label>
              Início
              <input name="start" type="time" defaultValue="09:00" required />
            </label>
            <label>
              Fim
              <input name="end" type="time" defaultValue="18:00" required />
            </label>
            <label>
              Qtd. de panfletos
              <input name="quantity" type="number" min="1" defaultValue="1000" required />
            </label>
            <label>
              Valor da diária (R$)
              <input name="daily" type="number" min="1" defaultValue="120" required />
            </label>
          </div>
          <label>
            Promotor titular
            <select name="promoter">
              {[UNASSIGNED, ...promoterNames].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <fieldset className="grid gap-2">
            <legend className="mb-2 text-xs font-medium">
              Promotores reserva (marque na ordem de prioridade)
            </legend>
            {reservePromoters.map((r) => {
              const order = reserves.indexOf(r.name);
              return (
                <label key={r.name} className="flex items-center gap-2 font-normal">
                  <input
                    type="checkbox"
                    className="size-4 w-4 shrink-0 p-0"
                    checked={order >= 0}
                    onChange={() =>
                      setReserves((list) =>
                        list.includes(r.name)
                          ? list.filter((n) => n !== r.name)
                          : [...list, r.name],
                      )
                    }
                  />
                  <span className="flex-1">
                    {r.name}
                    <span className="ml-2 text-[10px] text-muted-foreground">{r.region}</span>
                  </span>
                  {order >= 0 && <span className="status status-online">{order + 1}º reserva</span>}
                </label>
              );
            })}
          </fieldset>
          <Button type="submit">Criar rota</Button>
        </form>
      </DemoModal>
      <DemoModal
        title={`Publicar rota #${route?.id ?? ""}`}
        description={`${route?.promoter ?? ""} recebe o convite e tem ${ACCEPT_TIMEOUT_MIN} min para aceitar.`}
        open={publishing}
        onClose={() => setPublishing(false)}
      >
        <p className="text-xs text-muted-foreground">
          {upcoming
            ? `Se recusar ou não responder, o convite segue automaticamente para ${upcoming} e você é avisado.`
            : "Esta rota não tem reserva na lista; se o promotor não aceitar, você é avisado para acionar um reserva."}
        </p>
        <label className="flex items-start gap-2 rounded-md border p-3 font-normal">
          <input
            type="checkbox"
            className="mt-0.5 size-4 w-4 shrink-0 p-0"
            checked={withSupply}
            onChange={(e) => setWithSupply(e.target.checked)}
          />
          <span>
            <span className="block text-xs font-medium">
              Gerar despacho automático de entrega de material
            </span>
            <span className="mt-1.5 block text-[11px] text-muted-foreground">
              {route?.quantity.toLocaleString("pt-BR")} panfletos • de {origin?.name ?? "estoque"}{" "}
              até o centro da cerca {fence?.name ?? ""} • entregar até{" "}
              {route ? supplyDeadline(route.start) : ""} de {route ? shortDate(route.date) : ""}
            </span>
          </span>
        </label>
        <Button
          onClick={() => {
            if (!route) return;
            const orderId = publishRoute(route.id, withSupply);
            setPublishing(false);
            toast.success(
              orderId
                ? `Rota publicada • ${route.promoter} notificado • Pedido #${orderId} na fila do despacho`
                : `Rota publicada • ${route.promoter} notificado no aplicativo`,
            );
          }}
        >
          <Send />
          Confirmar publicação
        </Button>
      </DemoModal>
      <DemoModal
        title={`Escolher promotor para a rota #${route?.id ?? ""}`}
        description={`O novo promotor recebe o convite e o prazo de ${ACCEPT_TIMEOUT_MIN} min volta a contar.`}
        open={reassign}
        onClose={() => setReassign(false)}
      >
        {everyone
          .filter((p) => p !== route?.promoter)
          .map((p) => (
            <Button
              key={p}
              variant="outline"
              className="justify-between"
              onClick={() => {
                if (!route) return;
                reassignRoute(route.id, p);
                setReassign(false);
                toast.success(`Rota #${route.id} enviada para ${p}`);
              }}
            >
              {p}
              <span className="text-[10px] font-normal text-muted-foreground">
                {reservePromoters.find((r) => r.name === p)?.region ?? "Equipe fixa"}
              </span>
            </Button>
          ))}
      </DemoModal>
    </>
  );
}
