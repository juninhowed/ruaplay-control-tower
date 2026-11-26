import { useState } from "react";
import { Plus, Send, BellRing, UserRoundCog, MapPin, Clock, CalendarDays } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { PageHeading, TabButtons, Status, DemoModal, StatCard } from "./shared";
import { OperationMap } from "./operation-map";
import {
  defaultDeadline,
  flyerPoints,
  formatBRL,
  promoterNames,
  reservePromoters,
  shortDate,
  upcomingDays,
  type RouteStatus,
} from "./field-ops-data";

const UNASSIGNED = "Não atribuído";
const tracked: RouteStatus[] = ["Aguardando resposta", "Aceita", "Recusada", "Sem resposta"];

export function FlyerRoutesPage() {
  const {
    flyerRoutes,
    materials,
    addRoute,
    assignRoute,
    publishRoute,
    remindRoute,
    reassignRoute,
  } = useDemo();
  const [tab, setTab] = useState("Rotas");
  const [selected, setSelected] = useState(301);
  const [newOpen, setNewOpen] = useState(false);
  const [reassign, setReassign] = useState(false);
  const [picked, setPicked] = useState<string[]>(["p1"]);
  const [newDate, setNewDate] = useState("28/11/2026");
  const route = flyerRoutes.find((r) => r.id === selected) ?? flyerRoutes[0];
  const points = (ids: string[]) => flyerPoints.filter((p) => ids.includes(p.id));
  const everyone = [...promoterNames, ...reservePromoters.map((r) => r.name)];
  return (
    <>
      <PageHeading
        eyebrow="MERCADÃO DOS CELULARES"
        title="Rotas de Panfletagem"
        description="Monte a rota do dia seguinte, publique e acompanhe o aceite de cada promotor."
      >
        <Button onClick={() => setNewOpen(true)}>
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
                : s === "Aguardando resposta"
                  ? "Dentro do prazo"
                  : "Precisam de reatribuição"
            }
            tone={s === "Aceita" ? "default" : s === "Aguardando resposta" ? "warning" : "alert"}
            icon={<CalendarDays className="size-4" />}
          />
        ))}
      </div>
      <TabButtons
        items={["Rotas", "Calendário", "Promotores reserva"]}
        value={tab}
        onChange={setTab}
      />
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
                  <strong className="text-xs">
                    #{r.id} • {shortDate(r.date)} • {r.campaign}
                  </strong>
                  <Status value={r.status} />
                </span>
                <span className="text-[10px] font-normal text-muted-foreground">
                  {r.promoter} • {r.start} – {r.end} • responder até {r.deadline}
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
            <OperationMap hideAgents pins={points(route.pointIds)} />
            <div className="grid gap-5 p-5 md:grid-cols-2">
              <div>
                <h3 className="mb-3 text-xs font-semibold">Pontos e sinaleiros</h3>
                <ol className="space-y-2.5">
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
                  ["Horário", `${route.start} – ${route.end}`],
                  ["Material previsto", `${route.quantity.toLocaleString("pt-BR")} panfletos`],
                  ["Valor da diária", formatBRL(route.daily)],
                  ["Prazo de resposta", route.deadline],
                  ["Lembretes enviados", String(route.reminders)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[10px] text-muted-foreground">{k}</dt>
                    <dd className="mt-1 font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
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
                      publishRoute(route.id);
                      toast.success(`Rota publicada • ${route.promoter} notificado no aplicativo`);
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
                          ? `Prazo encerrado em ${route.deadline}`
                          : `Responder até ${route.deadline}`}
                  </span>
                </p>
              )}
              {(route.status === "Aguardando resposta" || route.status === "Sem resposta") && (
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
                <Button variant="outline" onClick={() => setReassign(true)}>
                  <UserRoundCog />
                  Reatribuir a outro promotor
                </Button>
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
                      <Status value={r.status === "Aceita" ? "Aceita" : r.status} />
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
                {flyerRoutes.filter((f) => f.promoter === r.name).length} rotas atribuídas
              </span>
            </div>
          ))}
        </section>
      )}
      <DemoModal title="Nova rota de panfletagem" open={newOpen} onClose={() => setNewOpen(false)}>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!picked.length) {
              toast.error("Escolha ao menos um ponto para a rota.");
              return;
            }
            const f = new FormData(e.currentTarget);
            const materialId = String(f.get("material"));
            addRoute({
              date: newDate,
              campaign: materials.find((m) => m.id === materialId)?.campaign ?? "Campanha",
              pointIds: picked,
              start: String(f.get("start")),
              end: String(f.get("end")),
              materialId,
              quantity: Number(f.get("quantity")),
              daily: Number(f.get("daily")),
              deadline: String(f.get("deadline")),
              promoter: String(f.get("promoter")),
            });
            setNewOpen(false);
            setSelected(Math.max(...flyerRoutes.map((r) => r.id)) + 1);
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
              Campanha e material
              <select name="material">
                {materials.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.campaign}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <fieldset className="grid gap-2">
            <legend className="mb-2 text-xs font-medium">Pontos e sinaleiros</legend>
            {flyerPoints.map((p) => (
              <label key={p.id} className="flex items-center gap-2 font-normal">
                <input
                  type="checkbox"
                  className="size-4 w-4 shrink-0 p-0"
                  checked={picked.includes(p.id)}
                  onChange={() =>
                    setPicked((list) =>
                      list.includes(p.id) ? list.filter((i) => i !== p.id) : [...list, p.id],
                    )
                  }
                />
                {p.name}
              </label>
            ))}
          </fieldset>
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
              Material previsto (panfletos)
              <input name="quantity" type="number" min="1" defaultValue="1000" required />
            </label>
            <label>
              Valor da diária (R$)
              <input name="daily" type="number" min="1" defaultValue="120" required />
            </label>
            <label>
              Prazo de resposta
              <input
                name="deadline"
                key={newDate}
                defaultValue={defaultDeadline(newDate)}
                required
              />
            </label>
            <label>
              Promotor
              <select name="promoter">
                {[UNASSIGNED, ...everyone].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
          </div>
          <Button type="submit">Criar rota</Button>
        </form>
      </DemoModal>
      <DemoModal
        title={`Reatribuir rota #${route?.id ?? ""}`}
        open={reassign}
        onClose={() => setReassign(false)}
      >
        <p className="text-xs text-muted-foreground">
          O novo promotor recebe a notificação e o prazo de resposta volta a contar.
        </p>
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
                toast.success(`Rota #${route.id} reatribuída para ${p}`);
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
