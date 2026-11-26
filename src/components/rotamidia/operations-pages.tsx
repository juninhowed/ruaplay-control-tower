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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading, Status, DemoModal, TabButtons } from "./shared";
import { useDemo } from "./demo-state";
import { OperationMap } from "./operation-map";
import { fieldPhoto, points, type Agent } from "./demo-data";
import { toast } from "sonner";
import { PoloSelector } from "./polo-selector";
import {
  hubs,
  polos,
  getHub,
  matchesPolo,
  createNetworkOrder,
  findNearestAvailableAgent,
} from "./network-data";
import { isExpiredLicense } from "./demo-rules";
export function TeamPage() {
  const { agents, setAgents, setSelectedAgent } = useDemo();
  const [tab, setTab] = useState("Equipe");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("Todos");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [newRole, setNewRole] = useState<"Motoboy" | "Promotor">("Motoboy");
  return (
    <>
      <PageHeading
        title="Equipe e Frota"
        description="Pessoas, documentos e escalas que movem sua operação."
      >
        <Button onClick={() => setOpen(true)}>
          <Plus />
          Cadastrar agente
        </Button>
      </PageHeading>
      <TabButtons items={["Equipe", "Escala semanal"]} value={tab} onChange={setTab} />
      {tab === "Equipe" ? (
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">
              Agentes cadastrados <span className="text-muted-foreground">{agents.length}</span>
            </h2>
            <div className="flex gap-2">
              <input
                aria-label="Buscar agente"
                placeholder="Buscar agente..."
                className="max-w-44 text-xs"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <select
                aria-label="Filtrar função"
                className="max-w-32 text-xs"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option>Todos</option>
                <option>Motoboy</option>
                <option>Promotor</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>AGENTE</th>
                  <th>FUNÇÃO</th>
                  <th>STATUS</th>
                  <th>TURNO</th>
                  <th>VALIDADE CNH</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {agents
                  .filter(
                    (a) =>
                      a.name.toLowerCase().includes(query.toLowerCase()) &&
                      (role === "Todos" || a.role === role),
                  )
                  .map((a) => (
                    <tr key={a.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <img src={a.photo} alt={a.name} className="avatar" />
                          <span className="font-medium">{a.name}</span>
                        </div>
                      </td>
                      <td>{a.role}</td>
                      <td>
                        <Status value={a.status} />
                      </td>
                      <td>{a.shift}</td>
                      <td>
                        {isExpiredLicense(a.cnh) ? (
                          <span className="status status-alert">{a.cnh} • Vencida</span>
                        ) : (
                          a.cnh
                        )}
                      </td>
                      <td>
                        <Button asChild variant="ghost" className="text-xs text-primary">
                          <Link to="/" onClick={() => setSelectedAgent(a.id)}>
                            <MapPin />
                            Ver no mapa
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>AGENTE</th>
                {["Seg 23", "Ter 24", "Qua 25", "Qui 26", "Sex 27", "Sáb 28", "Dom 29"].map((d) => (
                  <th key={d}>{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {agents.map((a) => (
                <tr key={a.id}>
                  <td>{a.name}</td>
                  {Array.from({ length: 7 }, (_, i) => (
                    <td key={i}>
                      {i < 5 ? (
                        <span className="status status-online">{a.shift}</span>
                      ) : (
                        <span className="text-muted-foreground">Folga</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <DemoModal title="Cadastrar agente" open={open} onClose={() => setOpen(false)}>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            const form = new FormData(e.currentTarget);
            const license = String(form.get("cnh") ?? "2027-08-20")
              .split("-")
              .reverse()
              .join("/");
            const photo = agents[0]?.photo ?? fieldPhoto;
            setAgents([
              ...agents,
              {
                id: Date.now(),
                name,
                role: newRole,
                status: "Offline",
                shift: "08:00 – 17:00",
                cnh: newRole === "Promotor" ? "Não se aplica" : license,
                photo,
                x: 400,
                y: 200,
              },
            ]);
            setOpen(false);
            setName("");
            toast.success("Agente cadastrado na demonstração");
          }}
        >
          <label>
            Nome completo
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome do agente"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label>
              E-mail
              <input type="email" placeholder="agente@exemplo.com" />
            </label>
            <label>
              Telefone
              <input type="tel" placeholder="(11) 99999-0000" />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label>
              Função
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value === "Motoboy" ? "Motoboy" : "Promotor")}
              >
                <option>Motoboy</option>
                <option>Promotor</option>
              </select>
            </label>
            <label>
              Tipo de vínculo
              <select>
                <option>CLT</option>
                <option>Autônomo</option>
                <option>PJ</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label>
              CPF
              <input placeholder="000.000.000-00" />
            </label>
            <label>
              Documento
              <input type="file" accept="image/*,.pdf" className="text-[10px]" />
            </label>
          </div>
          {newRole === "Motoboy" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <label>
                  Veículo
                  <input placeholder="Honda CG 160" />
                </label>
                <label>
                  Placa
                  <input placeholder="ABC1D23" />
                </label>
              </div>
              <label>
                Validade da CNH
                <input name="cnh" type="date" defaultValue="2027-08-20" />
              </label>
            </>
          )}
          <Button type="submit">
            <CheckCircle2 />
            Cadastrar agente
          </Button>
        </form>
      </DemoModal>
    </>
  );
}
export function DispatchPage() {
  const {
    orders,
    setOrders,
    agents,
    setAgents,
    polo,
    selectedHub,
    setSelectedHub,
    networkHubs: hubs,
  } = useDemo();
  const [optimized, setOptimized] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState("araucaria");
  const [destination, setDestination] = useState("capela");
  const [purpose, setPurpose] = useState("Reposição de panfletos");
  const filtered = orders.filter(
    (o) => matchesPolo(o.originHub, polo, hubs) || matchesPolo(o.destinationHub, polo, hubs),
  );
  const current = filtered.find((o) => o.id === selected) ?? filtered[0];
  function dispatch() {
    if (!current || current.status !== "Aguardando") return;
    const agent = findNearestAvailableAgent(agents, current.originHub, hubs);
    if (!agent) {
      toast.error("Nenhum motoboy online disponível para este despacho demonstrativo.");
      return;
    }
    setOrders(
      orders.map((o) =>
        o.id === current.id ? { ...o, status: "Em coleta", agent: agent.name } : o,
      ),
    );
    setAgents(agents.map((a) => (a.id === agent.id ? { ...a, status: "Em rota" } : a)));
    toast.success(`Pedido #${current.id} despachado para ${agent.name} • Simulação`);
  }
  return (
    <>
      <PageHeading
        eyebrow="MERCADÃO DOS CELULARES"
        title="Roteirização e Despacho"
        description="Motorádio entre unidades: entregas, coletas e reposição de material."
      >
        <Button variant="outline" onClick={() => setOpen(true)}>
          <Plus />
          Novo pedido
        </Button>
        <Button
          variant="outline"
          disabled={!current}
          onClick={() => {
            setOptimized(true);
            toast.success(
              "Trajeto reorganizado na demonstração • estimativas não calculadas por GPS",
            );
          }}
        >
          <Route />
          Otimizar rotas
        </Button>
        <Button disabled={!current || current.status !== "Aguardando"} onClick={dispatch}>
          <Send />
          Despachar para o mais próximo
        </Button>
      </PageHeading>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <PoloSelector />
        <span className="text-[11px] text-muted-foreground">
          {hubs.length} hubs • Distâncias e tempos ilustrativos
        </span>
      </div>
      <div className="grid gap-5 lg:grid-cols-[350px_minmax(0,1fr)]">
        <section>
          <h2 className="mb-3 text-sm font-semibold">
            Pedidos do polo <span className="text-muted-foreground">{filtered.length}</span>
          </h2>
          <div className="space-y-3">
            {filtered.map((o) => (
              <article
                className={`panel p-4 ${current?.id === o.id ? "ring-1 ring-primary" : ""}`}
                key={o.id}
              >
                <div className="mb-2 flex items-center justify-between">
                  <strong className="text-xs">Pedido #{o.id}</strong>
                  <Status value={o.status} />
                </div>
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
                </div>
                <Button
                  variant="outline"
                  className="w-full text-xs"
                  onClick={() => {
                    setSelected(o.id);
                    setOptimized(false);
                  }}
                >
                  <MapPin />
                  Ver rota
                </Button>
              </article>
            ))}
            {!filtered.length && <p className="empty-note">Nenhum pedido neste polo.</p>}
          </div>
        </section>
        <section className="min-w-0 self-start">
          <div className="panel">
            <div className="panel-head">
              <h2 className="panel-title">
                {optimized ? "Rota otimizada • Simulação" : "Planejamento entre hubs"}
              </h2>
              <span className="text-xs text-primary">
                {current ? `#${current.id}` : "Rede Mercadão"}
              </span>
            </div>
            <OperationMap route orderId={current?.id ?? 0} optimized={optimized} />
            <div className="flex flex-wrap items-center justify-between gap-2 p-4 text-xs">
              <span>
                {getHub(current?.originHub, hubs)?.name} →{" "}
                {getHub(current?.destinationHub, hubs)?.name}
              </span>
              <span className="text-muted-foreground">
                {current?.distance} • {current?.eta} • Estimativa fictícia
              </span>
            </div>
          </div>
          <div className="mt-5 border-y py-5">
            <h3 className="mb-3 text-sm font-semibold">Pontos de apoio da rota</h3>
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
        </section>
      </div>
      <DemoModal title="Novo pedido entre unidades" open={open} onClose={() => setOpen(false)}>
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
            setOrders([
              ...orders,
              createNetworkOrder(
                id,
                origin,
                destination,
                purpose,
                "A estimar",
                "A estimar",
                "Aguardando",
                "Não atribuído",
                hubs,
              ),
            ]);
            setOpen(false);
            setSelected(id);
            toast.success("Pedido criado na demonstração");
          }}
        >
          Criar pedido
        </Button>
      </DemoModal>
      <DemoModal
        title={getHub(selectedHub ?? undefined, hubs)?.name ?? "Ponto de apoio"}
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
export function FencesPage() {
  const { polo, networkHubs: hubs } = useDemo();
  const [list, setList] = useState(points);
  const [hubId, setHubId] = useState("araucaria");
  const [draw, setDraw] = useState(false);
  const [vertices, setVertices] = useState<{ x: number; y: number }[]>([]);
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);
  const [polygons, setPolygons] = useState<{ x: number; y: number }[][]>([]);
  const [fenceConfig, setFenceConfig] = useState<
    Record<number, { tolerance: number; readings: number }>
  >({});
  const [configPoint, setConfigPoint] = useState<number | null>(null);
  const [tolerance, setTolerance] = useState(25);
  const [readings, setReadings] = useState(3);
  return (
    <>
      <PageHeading
        title="Pontos e Cercas Virtuais"
        description="Hubs de apoio e perímetros propostos no entorno das unidades."
      >
        <Button
          onClick={() => {
            setDraw(!draw);
            setVertices([]);
          }}
        >
          <PenTool />
          {draw ? "Cancelar desenho" : "Desenhar nova cerca"}
        </Button>
      </PageHeading>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <PoloSelector />
        <span className="text-[10px] text-muted-foreground">
          Cercas ilustrativas • cruzamentos exatos ainda não informados
        </span>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Perímetros de atuação</h2>
            <span className="text-xs text-muted-foreground">{list.length} pontos cadastrados</span>
          </div>
          <OperationMap
            fence
            vertices={vertices}
            polygons={polygons}
            drawing={draw}
            onDraw={(x, y) => setVertices([...vertices, { x, y }])}
          />
          {draw && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
              <span>
                {vertices.length} vértices marcados •{" "}
                {vertices.length < 3
                  ? "Marque ao menos 3 pontos no mapa."
                  : "Perímetro pronto para salvar."}
              </span>
              <Button disabled={vertices.length < 3} onClick={() => setOpen(true)}>
                Salvar cerca
              </Button>
            </div>
          )}
        </section>
        <section className="space-y-3">
          {list
            .filter((p) => matchesPolo(p.hubId, polo, hubs))
            .map((p) => (
              <article key={p.id} className="panel p-4">
                <div className="flex items-center gap-2">
                  <MapPin className="size-4 text-primary" />
                  <h3 className="text-sm font-semibold">{p.name}</h3>
                </div>
                <p className="my-3 text-xs text-muted-foreground">
                  {getHub(p.hubId, hubs)?.name} • {p.agent} • {p.time}
                </p>
                <Status value={p.inside ? "Dentro do perímetro" : "Fora do perímetro"} />
                <p className="mt-3 text-[10px] text-muted-foreground">
                  Tolerância: {fenceConfig[p.id]?.tolerance ?? 25} m • Alerta após{" "}
                  {fenceConfig[p.id]?.readings ?? 3} leituras fora
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 w-full text-xs"
                  onClick={() => {
                    setConfigPoint(p.id);
                    setTolerance(fenceConfig[p.id]?.tolerance ?? 25);
                    setReadings(fenceConfig[p.id]?.readings ?? 3);
                  }}
                >
                  Configurar cerca
                </Button>
              </article>
            ))}
        </section>
      </div>
      <DemoModal
        title="Configurações da cerca"
        open={configPoint !== null}
        onClose={() => setConfigPoint(null)}
      >
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (configPoint === null) return;
            setFenceConfig((prev) => ({ ...prev, [configPoint]: { tolerance, readings } }));
            setConfigPoint(null);
            toast.success("Configurações da cerca salvas na sessão");
          }}
        >
          <label>
            Margem de tolerância (m)
            <input
              required
              type="number"
              min="0"
              max="500"
              value={tolerance}
              onChange={(e) => setTolerance(Number(e.target.value))}
            />
          </label>
          <label>
            Alertar após leituras seguidas fora do perímetro
            <input
              required
              type="number"
              min="1"
              max="20"
              value={readings}
              onChange={(e) => setReadings(Number(e.target.value))}
            />
          </label>
          <Button type="submit">Salvar configurações da cerca</Button>
        </form>
      </DemoModal>
      <DemoModal title="Nova cerca virtual" open={open} onClose={() => setOpen(false)}>
        <label>
          Hub de apoio
          <select value={hubId} onChange={(e) => setHubId(e.target.value)}>
            {hubs.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Nome do ponto
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Cruzamento / endereço"
          />
        </label>
        <label>
          Promotor escalado
          <select>
            <option>Ana Oliveira</option>
            <option>Mariana Costa</option>
          </select>
        </label>
        <label>
          Margem de tolerância (m)
          <input
            type="number"
            min="0"
            max="500"
            value={tolerance}
            onChange={(e) => setTolerance(Number(e.target.value))}
          />
        </label>
        <label>
          Leituras seguidas fora para alertar
          <input
            type="number"
            min="1"
            max="20"
            value={readings}
            onChange={(e) => setReadings(Number(e.target.value))}
          />
        </label>
        <Button
          disabled={!name.trim()}
          onClick={() => {
            const pointId = Date.now();
            setFenceConfig((prev) => ({ ...prev, [pointId]: { tolerance, readings } }));
            setList([
              ...list,
              {
                id: pointId,
                name,
                hubId,
                agent: "Ana Oliveira",
                time: "09:00 – 18:00",
                inside: true,
              },
            ]);
            setPolygons([...polygons, vertices]);
            setVertices([]);
            setOpen(false);
            setDraw(false);
            setName("");
            toast.success("Cerca demonstrativa cadastrada");
          }}
        >
          Confirmar cerca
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
          Verificação anti-fraude • Demo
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
                  {i.date.split("-").reverse().join("/")} • {i.time} • Localização simulada •
                  Araucária / Curitiba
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
              {current.count} panfletos • {current.time} • Coordenadas: Localização simulada •
              Araucária / Curitiba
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
