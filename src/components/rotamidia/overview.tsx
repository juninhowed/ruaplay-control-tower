import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Users,
  Bike,
  Files,
  Monitor,
  TriangleAlert,
  ArrowUpRight,
  ChevronRight,
  MapPin,
  RefreshCw,
  SlidersHorizontal,
  Clock,
  CheckCheck,
  CheckCircle2,
  Radio,
  Waypoints,
  Truck,
  Package,
  Scale,
  Zap,
  UserRoundPlus,
  BellRing,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { KPI, PageHeading, Status, DemoModal, PeriodPicker } from "./shared";
import { OperationMap } from "./operation-map";
import { getHub, matchesPolo } from "./network-data";
import { PoloSelector } from "./polo-selector";
import { toast } from "sonner";
import { isLowStock, quickAlerts, stockDivergence } from "./field-ops-data";
import { usePromoterPositions } from "./fences-panel";
import { ControlPanels } from "./control-panels";
export function Overview() {
  const {
    agents,
    alerts,
    setAlerts,
    selectedAgent,
    setSelectedAgent,
    orders,
    tvs,
    polo,
    setPolo,
    selectedHub,
    setSelectedHub,
    consultLocation,
    flyerRoutes,
    requests,
    materials,
    stockRows,
    fences,
    callReserve,
    dispatchOrder,
    networkHubs: hubs,
    networkPolos: polos,
  } = useDemo();
  const [period, setPeriod] = useState("Hoje, 26 nov.");
  const [agentFilter, setAgentFilter] = useState("Todos");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [agentQuery, setAgentQuery] = useState("");
  const [filters, setFilters] = useState(false);
  const [detail, setDetail] = useState<number | null>(null);
  const [notified, setNotified] = useState<string[]>([]);
  const positions = usePromoterPositions();
  const quick = quickAlerts({ routes: flyerRoutes, orders, fences, positions }).filter(
    (q) => !notified.includes(q.id),
  );
  function resolveQuick(q: (typeof quick)[number]) {
    if (q.kind === "rota" && q.routeId !== undefined) {
      const name = callReserve(q.routeId);
      if (name) toast.success(`Reserva ${name} convidado para a rota #${q.routeId}`);
      else toast.error("Não há reserva disponível para esta rota.");
    } else if (q.kind === "material" && q.orderId !== undefined) {
      const courier = dispatchOrder(q.orderId);
      if (courier) toast.success(`Pedido #${q.orderId} despachado para ${courier}`);
      else toast.error("Nenhum motoboy online disponível agora.");
    } else {
      setNotified((list) => [...list, q.id]);
      toast.success(`Aviso enviado para ${q.promoter ?? "o promotor"} voltar ao perímetro`);
    }
  }
  const regionalAgents = agents.filter((a) => matchesPolo(a.hubId, polo, hubs));
  const filteredAgents = regionalAgents.filter(
    (a) =>
      (agentFilter === "Todos" ||
        (agentFilter === "Motoboys" ? a.role === "Motoboy" : a.role === "Promotor")) &&
      (statusFilter === "Todos" || a.status === statusFilter) &&
      a.name.toLocaleLowerCase("pt-BR").includes(agentQuery.toLocaleLowerCase("pt-BR")),
  );
  const regionalTVs = tvs.filter((t) => matchesPolo(t.hubId, polo, hubs));
  const regionalHubs = hubs.filter((h) => polo === "todos" || h.polo === polo);
  const activeAlerts = alerts.filter((a) => !a.resolved);
  const selected = agents.find((a) => a.id === selectedAgent);
  const alert = alerts.find((a) => a.id === detail);
  const weekly = period === "Últimos 7 dias";
  const monthly = period === "Últimos 30 dias";
  return (
    <>
      <PageHeading
        title="Torre de Controle"
        eyebrow="MERCADÃO DOS CELULARES"
        description="Motorádio, panfletagem e mídia em Araucária, Curitiba e Fazenda Rio Grande."
      >
        <PeriodPicker value={period} onChange={setPeriod} />
        <Button
          variant="outline"
          size="icon"
          aria-label="Atualizar operação"
          title="Atualizar operação"
          onClick={() => toast.success("Operação atualizada")}
        >
          <RefreshCw />
        </Button>
        <Button onClick={() => setFilters(true)} className="text-xs">
          <SlidersHorizontal />
          Filtrar operação
        </Button>
      </PageHeading>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <PoloSelector />
        <Button asChild variant="link" className="p-0 text-xs">
          <Link to="/unidades">
            {regionalHubs.length} unidades • {polos.length} polos
            <ChevronRight />
          </Link>
        </Button>
      </div>
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <KPI
          label="Agentes ativos"
          value={String(regionalAgents.filter((a) => a.status !== "Offline").length)}
          change="+3"
          to="/equipe"
          icon={<Users className="size-4" />}
        />
        <KPI
          label={weekly ? "Entregas na semana" : monthly ? "Entregas no mês" : "Entregas hoje"}
          value={weekly ? "391" : monthly ? "1.684" : "148"}
          change="12,4%"
          to="/despacho"
          icon={<Bike className="size-4" />}
        />
        <KPI
          label="Panfletos distribuídos"
          value={weekly ? "20.100" : monthly ? "84.200" : "8.450"}
          change="18,2%"
          to="/rotas-panfletagem"
          icon={<Files className="size-4" />}
        />
        <KPI
          label="TVs online"
          value={String(regionalTVs.filter((t) => t.online).length)}
          change="+2"
          to="/tvs"
          icon={<Monitor className="size-4" />}
        />
        <KPI
          label="Alertas abertos"
          value={String(activeAlerts.length)}
          change={`${activeAlerts.length} prioritários`}
          warning
          onClick={() =>
            document.getElementById("alertas-da-operacao")?.scrollIntoView({ behavior: "smooth" })
          }
          icon={<TriangleAlert className="size-4" />}
        />
      </div>
      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {(
          [
            {
              label: "Rotas aguardando aceite",
              value: flyerRoutes.filter((r) => r.status === "Aguardando aceite").length,
              to: "/rotas-panfletagem",
              icon: Waypoints,
            },
            {
              label: "Reposições pendentes",
              value: requests.filter((r) => r.status === "Pendente").length,
              to: "/estoque",
              icon: Truck,
            },
            {
              label: "Estoque baixo",
              value: materials.filter(isLowStock).length,
              to: "/estoque",
              icon: Package,
            },
            {
              label: "Divergências de material",
              value: stockRows.filter((r) => stockDivergence(r) !== 0).length,
              to: "/estoque",
              icon: Scale,
            },
          ] as const
        ).map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="panel flex items-center gap-3 p-4 transition-colors hover:bg-accent"
          >
            <span
              className={`grid size-9 shrink-0 place-items-center rounded-md ${c.value ? "bg-warning-soft text-warning" : "bg-success-soft text-success"}`}
            >
              <c.icon className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-semibold">{c.value}</span>
              <span className="block text-[11px] text-muted-foreground">{c.label}</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          </Link>
        ))}
      </div>
      <div className="mb-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-5">
          <section className="panel">
            <div className="panel-head">
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" />
                <h2 className="panel-title">Mapa da operação</h2>
                <span className="ml-1 hidden text-[10px] text-muted-foreground sm:inline">
                  Curitiba e região, PR
                </span>
              </div>
              <span className="flex items-center gap-1.5 text-[10px] text-success">
                <span className="live-dot" />
                Ao vivo
              </span>
            </div>
            <OperationMap live agentIds={filteredAgents.map((a) => a.id)} />
            <div className="flex h-10 items-center justify-between px-4 text-[10px] text-muted-foreground">
              <span>
                {selected ? (
                  <span className="text-primary">
                    {selected.name} • {selected.role} • {selected.status}
                  </span>
                ) : (
                  `${regionalAgents.length} agentes • ${regionalTVs.filter((t) => t.online).length} TVs online • ${regionalHubs.length} hubs`
                )}
              </span>
              <span className="hidden sm:inline">Última atualização: agora</span>
            </div>
          </section>
          <ControlPanels />
        </div>
        <div className="space-y-5">
          <section className="panel" aria-label="Ações rápidas">
            <div className="panel-head">
              <div className="flex items-center gap-2">
                <Zap className="size-4 text-warning" />
                <h2 className="panel-title">Ações rápidas</h2>
              </div>
              <span className={`status ${quick.length ? "status-alert" : "status-online"}`}>
                {quick.length} {quick.length === 1 ? "alerta" : "alertas"}
              </span>
            </div>
            {quick.map((q) => (
              <div key={q.id} className="border-b px-4 py-3.5 last:border-0">
                <p className="text-[11px] font-semibold">{q.title}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">{q.body}</p>
                <Button
                  size="sm"
                  className="mt-2.5 h-7 w-full text-[11px]"
                  onClick={() => resolveQuick(q)}
                >
                  {q.kind === "rota" ? (
                    <UserRoundPlus />
                  ) : q.kind === "material" ? (
                    <Bike />
                  ) : (
                    <BellRing />
                  )}
                  {q.action}
                </Button>
              </div>
            ))}
            {!quick.length && (
              <p className="empty-note">Nada pendente: cercas, rotas e material em dia.</p>
            )}
          </section>
          <section className="panel">
            <div className="panel-head">
              <h2 className="panel-title">
                Agentes em campo{" "}
                <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                  {regionalAgents.length}
                </span>
              </h2>
              <Button asChild variant="link" className="h-auto p-0 text-[10px]">
                <Link to="/equipe">
                  Ver todos
                  <ChevronRight className="size-3" />
                </Link>
              </Button>
            </div>
            <div className="flex gap-1 border-b px-4 py-3">
              {["Todos", "Motoboys", "Promotores"].map((f) => (
                <Button
                  key={f}
                  variant="ghost"
                  size="sm"
                  className={`h-7 px-2 text-[10px] ${agentFilter === f ? "tab-active" : ""}`}
                  onClick={() => setAgentFilter(f)}
                >
                  {f}
                </Button>
              ))}
            </div>
            <div className="grid gap-2 border-b px-4 py-3">
              <input
                aria-label="Buscar agente no mapa"
                placeholder="Buscar por nome..."
                className="text-xs"
                value={agentQuery}
                onChange={(e) => setAgentQuery(e.target.value)}
              />
              <select
                aria-label="Filtrar status do agente"
                className="text-xs"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                {["Todos", "Online", "Em rota", "Em pausa", "Offline"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              {filteredAgents.map((a) => (
                <Button
                  key={a.id}
                  variant="ghost"
                  className={`flex h-auto w-full justify-start gap-3 rounded-none border-b px-4 py-3.5 ${selectedAgent === a.id ? "bg-accent" : ""}`}
                  onClick={() => consultLocation(a.id)}
                >
                  <img src={a.photo} alt={a.name} className="avatar" />
                  <div className="min-w-0 flex-1 text-left">
                    <div className="text-[11px] font-semibold">{a.name}</div>
                    <div className="mt-1 text-[10px] font-normal text-muted-foreground">
                      {a.role}
                    </div>
                  </div>
                  <Status value={a.status} />
                </Button>
              ))}
              {!filteredAgents.length && <p className="empty-note">Nenhum agente encontrado.</p>}
            </div>
            <div className="flex justify-center py-3">
              <span className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <Clock className="size-3" />
                Sincronizado há 10 segundos
              </span>
            </div>
          </section>
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <section className="panel scroll-mt-20" id="alertas-da-operacao">
          <div className="panel-head">
            <div className="flex items-center gap-2">
              <TriangleAlert className="size-4 text-warning" />
              <h2 className="panel-title">Alertas da operação</h2>
              <span className="status status-pause">{activeAlerts.length} novos</span>
            </div>
            <Button
              variant="ghost"
              className="h-auto p-0 text-[10px] text-muted-foreground"
              onClick={() => {
                setAlerts(alerts.map((a) => ({ ...a, resolved: true })));
                toast.success("Alertas marcados como tratados");
              }}
            >
              <CheckCheck className="size-3" />
              Marcar como lidos
            </Button>
          </div>
          {activeAlerts.length ? (
            activeAlerts.map((a) => (
              <div key={a.id} className="flex items-center gap-3 border-b px-5 py-4 last:border-0">
                <div
                  className={`grid size-8 shrink-0 place-items-center rounded-md ${a.kind === "media" ? "bg-media-soft text-media" : "bg-warning-soft text-warning"}`}
                >
                  {a.kind === "media" ? (
                    <Monitor className="size-4" />
                  ) : (
                    <TriangleAlert className="size-4" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold">{a.title}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">{a.body}</p>
                </div>
                <div className="text-right">
                  <p className="mb-1 text-[9px] text-muted-foreground">{a.time}</p>
                  <Button
                    variant="link"
                    className="h-auto p-0 text-[10px]"
                    onClick={() => setDetail(a.id)}
                  >
                    Ver detalhes
                    <ChevronRight className="size-3" />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="empty-note">Todos os alertas foram tratados.</p>
          )}
        </section>
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Últimas atividades</h2>
            <span className="text-[10px] text-muted-foreground">Hoje</span>
          </div>
          {[
            {
              title: "Entrega concluída",
              name: "João Silva",
              text: "Pedido #1041 · Araucária → Capela Velha",
              time: "14:32",
              icon: CheckCircle2,
              color: "text-success bg-success-soft",
            },
            {
              title: "Comprovação recebida",
              name: "Ana Oliveira",
              text: "Entorno Araucária · 250 panfletos",
              time: "14:28",
              icon: Files,
              color: "text-info bg-info-soft",
            },
            {
              title: "Playlist atualizada",
              name: "Junior Cirilo",
              text: "Conecta Sul • 8 telas do polo",
              time: "14:20",
              icon: Monitor,
              color: "text-media bg-media-soft",
            },
          ].map((a, i) => (
            <div key={i} className="flex items-start gap-3 border-b px-5 py-4 last:border-0">
              <div className={`grid size-8 shrink-0 place-items-center rounded-full ${a.color}`}>
                <a.icon className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium">
                  {a.title} <span className="font-normal text-muted-foreground">por {a.name}</span>
                </p>
                <p className="mt-1 text-[10px] text-muted-foreground">{a.text}</p>
              </div>
              <span className="text-[10px] text-muted-foreground">{a.time}</span>
            </div>
          ))}
        </section>
      </div>
      <DemoModal title="Filtrar operação" open={filters} onClose={() => setFilters(false)}>
        <label>
          Polo operacional
          <PoloSelector />
        </label>
        <label>
          Tipo de agente
          <select value={agentFilter} onChange={(e) => setAgentFilter(e.target.value)}>
            {["Todos", "Motoboys", "Promotores"].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
        <label>
          Período
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            {["Hoje, 26 nov.", "Últimos 7 dias", "Últimos 30 dias"].map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
        <Button onClick={() => setFilters(false)}>Aplicar filtros</Button>
      </DemoModal>
      <DemoModal
        title={alert?.title ?? "Alerta"}
        open={detail !== null}
        onClose={() => setDetail(null)}
      >
        <p className="text-sm">{alert?.body}</p>
        <p className="text-xs text-muted-foreground">
          Ocorrência registrada em 26/11/2026 às 14:30.
        </p>
        <Button
          onClick={() => {
            setAlerts(alerts.map((a) => (a.id === detail ? { ...a, resolved: true } : a)));
            setDetail(null);
            toast.success("Alerta tratado");
          }}
        >
          Marcar como tratado
        </Button>
      </DemoModal>
      <DemoModal
        title={getHub(selectedHub ?? undefined, hubs)?.name ?? "Hub"}
        open={!!selectedHub}
        onClose={() => setSelectedHub(null)}
      >
        <p className="text-xs">
          {getHub(selectedHub ?? undefined, hubs)?.address} •{" "}
          {getHub(selectedHub ?? undefined, hubs)?.city}
        </p>
        <p className="text-xs text-muted-foreground">
          {getHub(selectedHub ?? undefined, hubs)?.operation}
        </p>
        <Button asChild variant="outline">
          <Link to="/unidades" onClick={() => setSelectedHub(null)}>
            Ver unidades e polos
          </Link>
        </Button>
      </DemoModal>
    </>
  );
}
