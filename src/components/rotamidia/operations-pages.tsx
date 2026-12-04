import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  MapPin,
  CalendarDays,
  Search,
  Route,
  Send,
  CheckCircle2,
  Navigation,
  ShieldCheck,
  Camera,
  Check,
  X,
  UserRound,
  Files,
  Download,
  PenTool,
  ChevronDown,
  Radio,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading, Status, DemoModal, TabButtons } from "./shared";
import { useDemo } from "./demo-state";
import { OperationMap } from "./operation-map";
import { fieldPhoto, points } from "./demo-data";
import { toast } from "sonner";
import { PoloSelector } from "./polo-selector";
import {
  ORDER_FLOW,
  getHub,
  matchesPolo,
  createNetworkOrder,
  estimateTrip,
  formatKm,
  orderEndpoints,
  rankCouriers,
} from "./network-data";
import { useRoadRoute } from "./road-route";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { blockedRiders } from "./backoffice-data";
import { RadioRouteCard, RadioRouteModal, routeKm } from "./radio-routes";
export function DispatchPage() {
  const {
    orders,
    setOrders,
    agents,
    polo,
    selectedHub,
    setSelectedHub,
    dispatchOrder,
    radioRoutes,
    bikes,
    networkHubs: hubs,
  } = useDemo();
  const [selected, setSelected] = useState<number | null>(null);
  const [radioOpen, setRadioOpen] = useState(false);
  const [radioId, setRadioId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState("araucaria");
  const [destination, setDestination] = useState("capela");
  const [purpose, setPurpose] = useState("Reposição de panfletos");
  const [kind, setKind] = useState("Todos");
  const [status, setStatus] = useState("Todos");
  const filtered = orders.filter(
    (o) =>
      (matchesPolo(o.originHub, polo, hubs) || matchesPolo(o.destinationHub, polo, hubs)) &&
      kind !== "Motorádio" &&
      (kind === "Todos" || (kind === "Abastecimento") === !!o.kind) &&
      (status === "Todos" || o.status === status),
  );
  const radioShown = radioRoutes.filter(
    (r) =>
      (kind === "Todos" || kind === "Motorádio") &&
      status === "Todos" &&
      (polo === "todos" || r.poloId === polo),
  );
  const radio = radioShown.find((r) => r.id === radioId);
  const blocked = blockedRiders(bikes);
  const current = filtered.find((o) => o.id === selected) ?? filtered[0];
  const ends = current ? orderEndpoints(current, hubs) : undefined;
  const road = useRoadRoute(ends?.from, ends?.to);
  const couriers = ends
    ? rankCouriers(
        agents.filter((a) => !blocked.includes(a.name)),
        ends.from,
      )
    : [];
  function dispatch(agentId?: number) {
    if (!current) return;
    const courier = dispatchOrder(current.id, agentId);
    if (courier) toast.success(`Pedido #${current.id} despachado para ${courier}`);
    else toast.error("Nenhum motoboy online disponível para este pedido.");
  }
  return (
    <>
      <PageHeading
        eyebrow="MERCADÃO DOS CELULARES"
        title="Roteirização e Despacho"
        description="Motorádio: pedidos avulsos entre unidades e abastecimento das rotas de panfletagem."
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Plus />
              Novo pedido
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuItem
              className="items-start gap-3 py-3"
              onSelect={() => setRadioOpen(true)}
            >
              <Radio className="mt-0.5 text-media" />
              <span>
                <span className="block text-xs font-semibold">Nova Rota de Motorádio</span>
                <span className="mt-1 block text-[10px] text-muted-foreground">
                  Propaganda volante com spot de áudio e trajeto no mapa.
                </span>
              </span>
            </DropdownMenuItem>
            <DropdownMenuItem className="items-start gap-3 py-3" onSelect={() => setOpen(true)}>
              <Package className="mt-0.5 text-primary" />
              <span>
                <span className="block text-xs font-semibold">Pedido Avulso / Abastecimento</span>
                <span className="mt-1 block text-[10px] text-muted-foreground">
                  Coleta e entrega entre unidades e pontos de panfletagem.
                </span>
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          disabled={!!radio || !current || current.status !== "Pendente"}
          onClick={() => dispatch()}
        >
          <Send />
          Despachar para o mais próximo
        </Button>
      </PageHeading>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <PoloSelector />
        <select
          aria-label="Filtrar tipo de pedido"
          className="w-auto text-xs"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          <option>Todos</option>
          <option>Motorádio</option>
          <option value="Abastecimento">Abastecimento Panfletagem</option>
          <option value="Avulsos">Pedidos avulsos</option>
        </select>
        <select
          aria-label="Filtrar status do pedido"
          className="w-auto text-xs"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {["Todos", ...ORDER_FLOW].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <span className="ml-auto text-[11px] text-muted-foreground">
          {orders.filter((o) => o.status === "Pendente").length} pendentes •{" "}
          {orders.filter((o) => o.status === "Em coleta" || o.status === "Em trânsito").length} em
          andamento
        </span>
      </div>
      <div className="grid gap-5 lg:grid-cols-[350px_minmax(0,1fr)]">
        <section>
          <h2 className="mb-3 text-sm font-semibold">
            Fila de rotas e pedidos{" "}
            <span className="text-muted-foreground">{filtered.length + radioShown.length}</span>
          </h2>
          <div className="space-y-3">
            {radioShown.map((r) => (
              <RadioRouteCard
                key={`radio-${r.id}`}
                route={r}
                selected={radio?.id === r.id}
                onSelect={() => setRadioId(r.id)}
              />
            ))}
            {filtered.map((o) => (
              <article
                className={`panel p-4 ${!radio && current?.id === o.id ? "ring-1 ring-primary" : ""}`}
                key={o.id}
              >
                <div className="mb-2 flex items-center justify-between">
                  <strong className="text-xs">Pedido #{o.id}</strong>
                  <Status value={o.status} />
                </div>
                {o.kind && (
                  <span className="mb-2 inline-block rounded bg-info-soft px-1.5 py-0.5 text-[9px] font-semibold text-info">
                    [{o.kind}]
                  </span>
                )}
                <p className="mb-4 text-[10px] text-primary">{o.purpose}</p>
                <div className="space-y-3 border-l-2 border-dashed pl-3 text-xs">
                  <p>
                    <span className="mb-1 block text-[9px] text-muted-foreground">
                      COLETA • {getHub(o.originHub, hubs)?.name}
                    </span>
                    {o.origin}
                  </p>
                  <p>
                    <span className="mb-1 block text-[9px] text-muted-foreground">
                      ENTREGA • {getHub(o.destinationHub, hubs)?.name}
                    </span>
                    {o.destination}
                  </p>
                </div>
                <div className="my-4 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
                  <span>{o.distance}</span>
                  <span>{o.eta}</span>
                  <span>{o.agent}</span>
                  {o.deadline && (
                    <span className="font-medium text-warning">Entregar até {o.deadline}</span>
                  )}
                </div>
                <Button
                  variant="outline"
                  className="w-full text-xs"
                  onClick={() => {
                    setSelected(o.id);
                    setRadioId(null);
                  }}
                >
                  <MapPin />
                  Ver rota
                </Button>
              </article>
            ))}
            {!filtered.length && !radioShown.length && (
              <p className="empty-note">Nenhuma rota ou pedido com estes filtros.</p>
            )}
          </div>
        </section>
        <section className="min-w-0 self-start">
          <div className="panel">
            <div className="panel-head">
              <h2 className="panel-title">
                {radio ? "Trajeto da rota de Motorádio" : "Trajeto do pedido"}
              </h2>
              <span className="text-xs text-primary">
                {radio ? `#${radio.id}` : current ? `#${current.id}` : "Rede Mercadão"}
              </span>
            </div>
            {radio ? (
              <OperationMap key="radio" pins={radio.waypoints} />
            ) : (
              <OperationMap key="pedido" route orderId={current?.id ?? 0} />
            )}
            {radio && (
              <div className="flex flex-wrap items-center justify-between gap-2 p-4 text-xs">
                <span>
                  {radio.name} • {radio.waypoints.length} pontos de passagem • {radio.courier}
                </span>
                <span className="font-medium">
                  {formatKm(routeKm(radio.waypoints))}
                  <span className="ml-2 font-normal text-muted-foreground">
                    {radio.start}–{radio.end}
                  </span>
                </span>
              </div>
            )}
            {!radio && current && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b p-4 text-xs">
                  <span>
                    {getHub(current.originHub, hubs)?.name} →{" "}
                    {current.dest
                      ? current.destination
                      : getHub(current.destinationHub, hubs)?.name}
                  </span>
                  <span className="font-medium">
                    {road ? `${formatKm(road.km)} • ${road.minutes} min` : "Calculando trajeto…"}
                    <span className="ml-2 font-normal text-muted-foreground">
                      {road?.byRoad ? "pelas ruas" : "estimativa"}
                    </span>
                  </span>
                </div>
                <ol className="grid grid-cols-4 gap-2 p-4" aria-label="Andamento do pedido">
                  {ORDER_FLOW.map((step, i) => {
                    const reached = ORDER_FLOW.indexOf(current.status as never) >= i;
                    return (
                      <li key={step} className="text-center text-[10px]">
                        <span
                          className={`mb-1.5 block h-1.5 rounded-full ${reached ? "bg-primary" : "bg-muted"}`}
                        />
                        <span className={reached ? "font-semibold" : "text-muted-foreground"}>
                          {step}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </>
            )}
          </div>
          {!radio && (
            <>
              <div className="panel mt-5">
                <div className="panel-head">
                  <h2 className="panel-title">Motoboys online por proximidade da coleta</h2>
                  <span className="text-[10px] text-muted-foreground">
                    {couriers.length} disponíveis
                  </span>
                </div>
                {couriers.map(({ agent, km }, i) => (
                  <div
                    key={agent.id}
                    className="flex items-center gap-3 border-b px-5 py-3 last:border-0"
                  >
                    <img src={agent.photo} alt={agent.name} className="avatar" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold">
                        {agent.name}
                        {i === 0 && <span className="ml-2 status status-online">Mais próximo</span>}
                      </p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {formatKm(km)} do ponto de coleta
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={i === 0 ? "default" : "outline"}
                      disabled={!!radio || current?.status !== "Pendente"}
                      onClick={() => dispatch(agent.id)}
                    >
                      Despachar
                    </Button>
                  </div>
                ))}
                {!couriers.length && (
                  <p className="empty-note">Nenhum motoboy online disponível.</p>
                )}
              </div>
              <div className="mt-5 border-y py-5">
                <h3 className="mb-3 text-sm font-semibold">Unidades do pedido</h3>
                {[current?.originHub, current?.destinationHub].map((id, i) => {
                  const h = getHub(id, hubs);
                  return h ? (
                    <Button
                      key={i}
                      variant="ghost"
                      className="h-auto w-full justify-start whitespace-normal py-3 text-left"
                      onClick={() => setSelectedHub(h.id)}
                    >
                      <MapPin />
                      <span>
                        <span className="block text-xs font-semibold">{h.name}</span>
                        <span className="mt-1 block text-[10px] font-normal text-muted-foreground">
                          {h.operation}
                        </span>
                      </span>
                    </Button>
                  ) : null;
                })}
              </div>
            </>
          )}
        </section>
      </div>
      <DemoModal
        title="Pedido Avulso / Abastecimento"
        description="Coleta e entrega entre unidades e pontos de panfletagem."
        open={open}
        onClose={() => setOpen(false)}
      >
        <label>
          Unidade de coleta
          <select value={origin} onChange={(e) => setOrigin(e.target.value)}>
            {hubs.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} • {h.city}
              </option>
            ))}
          </select>
        </label>
        <label>
          Unidade de entrega
          <select value={destination} onChange={(e) => setDestination(e.target.value)}>
            {hubs.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} • {h.city}
              </option>
            ))}
          </select>
        </label>
        <label>
          Serviço
          <select value={purpose} onChange={(e) => setPurpose(e.target.value)}>
            <option>Reposição de panfletos</option>
            <option>Transferência de aparelhos</option>
            <option>Entrega de acessórios</option>
            <option>Coleta de material de campanha</option>
          </select>
        </label>
        {origin === destination && (
          <p className="text-xs text-destructive">
            Selecione unidades diferentes para coleta e entrega.
          </p>
        )}
        <Button
          disabled={origin === destination}
          onClick={() => {
            const id = Math.max(...orders.map((o) => o.id)) + 1;
            const a = getHub(origin, hubs);
            const b = getHub(destination, hubs);
            const trip = a && b ? estimateTrip(a, b) : undefined;
            setOrders([
              ...orders,
              createNetworkOrder(
                id,
                origin,
                destination,
                purpose,
                trip ? formatKm(trip.km) : "A estimar",
                trip ? `${trip.minutes} min` : "A estimar",
                "Pendente",
                "Não atribuído",
                hubs,
              ),
            ]);
            setOpen(false);
            setSelected(id);
            setRadioId(null);
            setKind("Todos");
            setStatus("Todos");
            toast.success(`Pedido #${id} criado`);
          }}
        >
          Criar pedido
        </Button>
      </DemoModal>
      <RadioRouteModal
        open={radioOpen}
        onClose={() => setRadioOpen(false)}
        onCreated={(id) => {
          setRadioId(id);
          setKind("Todos");
          setStatus("Todos");
        }}
      />
      <DemoModal
        title={getHub(selectedHub ?? undefined, hubs)?.name ?? "Unidade"}
        description={getHub(selectedHub ?? undefined, hubs)?.city ?? ""}
        open={!!selectedHub}
        onClose={() => setSelectedHub(null)}
      >
        <p className="text-xs">{getHub(selectedHub ?? undefined, hubs)?.address}</p>
        <p className="text-xs text-muted-foreground">
          {getHub(selectedHub ?? undefined, hubs)?.operation}
        </p>
        <Button asChild variant="outline">
          <Link to="/unidades" onClick={() => setSelectedHub(null)}>
            Ver todas as unidades
          </Link>
        </Button>
      </DemoModal>
    </>
  );
}
const evidenceInitial = [
  {
    id: 1,
    agent: "Ana Oliveira",
    point: "Entorno • Av. Dr. Vítor do Amaral",
    time: "14:28",
    date: "2026-11-26",
    count: 250,
    status: "Pendente",
  },
  {
    id: 2,
    agent: "Mariana Costa",
    point: "Entorno • R. Mal. Deodoro",
    time: "13:45",
    date: "2026-11-26",
    count: 180,
    status: "Pendente",
  },
  {
    id: 3,
    agent: "Ana Oliveira",
    point: "Entorno • Av. Dr. Vítor do Amaral",
    time: "11:12",
    date: "2026-11-25",
    count: 220,
    status: "Aprovada",
  },
];
export function EvidencePage() {
  const [items, setItems] = useState(evidenceInitial);
  const [promoter, setPromoter] = useState("Todos");
  const [point, setPoint] = useState("Todos");
  const [date, setDate] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const current = items.find((i) => i.id === selected);
  function review(id: number, status: string) {
    setItems(items.map((i) => (i.id === id ? { ...i, status } : i)));
    toast.success(`Comprovação ${status.toLowerCase()}`);
  }
  return (
    <>
      <PageHeading
        title="Comprovações"
        description="Evidências de campo para uma operação transparente e confiável."
      >
        <span className="status status-online">
          <ShieldCheck className="size-3" />
          Verificação anti-fraude
        </span>
      </PageHeading>
      <div className="mb-5 flex flex-wrap items-end gap-3">
        <label>
          Data
          <input
            aria-label="Filtrar data"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label>
          Promotor
          <select value={promoter} onChange={(e) => setPromoter(e.target.value)}>
            <option>Todos</option>
            <option>Ana Oliveira</option>
            <option>Mariana Costa</option>
          </select>
        </label>
        <label>
          Ponto
          <select value={point} onChange={(e) => setPoint(e.target.value)}>
            <option>Todos</option>
            {points.slice(0, 2).map((p) => (
              <option key={p.id}>{p.name}</option>
            ))}
          </select>
        </label>
        <Button
          variant="ghost"
          onClick={() => {
            setDate("");
            setPromoter("Todos");
            setPoint("Todos");
          }}
        >
          Limpar filtros
        </Button>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {items
          .filter(
            (i) =>
              (!date || i.date === date) &&
              (promoter === "Todos" || i.agent === promoter) &&
              (point === "Todos" || i.point === point),
          )
          .map((i) => (
            <article className="panel" key={i.id}>
              <div className="relative aspect-video">
                <img
                  src={fieldPhoto}
                  alt={`Comprovação de ${i.agent}`}
                  className="size-full object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0 bg-overlay p-3 text-[9px] text-device-foreground">
                  {i.date.split("-").reverse().join("/")} • {i.time} • Localização • Araucária /
                  Curitiba
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">{i.agent}</h3>
                  <Status value={i.status} />
                </div>
                <p className="my-2 text-xs text-muted-foreground">
                  {i.point} • {i.count} panfletos
                </p>
                <EvidenceValidation />
                <div className="mt-4 flex gap-2">
                  {i.status === "Pendente" ? (
                    <>
                      <Button className="flex-1 text-xs" onClick={() => review(i.id, "Aprovada")}>
                        <Check />
                        Aprovar
                      </Button>
                      <Button
                        variant="outline"
                        className="flex-1 text-xs"
                        onClick={() => review(i.id, "Reprovada")}
                      >
                        <X />
                        Reprovar
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="outline"
                      className="w-full text-xs"
                      onClick={() => setSelected(i.id)}
                    >
                      Ver comprovação
                    </Button>
                  )}
                </div>
              </div>
            </article>
          ))}
      </div>
      <DemoModal
        title="Detalhes da comprovação"
        open={selected !== null}
        onClose={() => setSelected(null)}
      >
        {current && (
          <>
            <img
              src={fieldPhoto}
              alt="Evidência"
              className="aspect-video w-full rounded object-cover"
            />
            <p>
              {current.agent} • {current.point}
            </p>
            <Status value={current.status} />
            <EvidenceValidation />
            <p className="text-xs text-muted-foreground">
              {current.count} panfletos • {current.time} • Coordenadas: Localização • Araucária /
              Curitiba
            </p>
          </>
        )}
      </DemoModal>
    </>
  );
}
function EvidenceValidation() {
  return (
    <div className="grid gap-1.5 text-[10px] text-success">
      {["Dentro da cerca", "Horário do turno OK", "Verificação anti-fraude aprovada"].map(
        (label) => (
          <span key={label} className="flex items-center gap-1.5">
            <ShieldCheck className="size-3" />
            {label}
          </span>
        ),
      )}
    </div>
  );
}
