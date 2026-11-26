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
  const { orders, setOrders, agents } = useDemo();
  const [optimized, setOptimized] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <>
      <PageHeading
        title="Roteirização e Despacho"
        description="Cada entrega no caminho certo. Cada agente no lugar certo."
      >
        <Button
          variant="outline"
          onClick={() => {
            setOptimized(true);
            toast.success("Rota otimizada na demonstração • economia estimada de 2,1 km");
          }}
        >
          <Route />
          Otimizar rotas
        </Button>
        <Button
          onClick={() => {
            const id = selected ?? orders.find((o) => o.status === "Aguardando")?.id;
            setOrders(
              orders.map((o) =>
                o.id === id ? { ...o, status: "Em coleta", agent: "Pedro Almeida" } : o,
              ),
            );
            toast.success("Pedido despachado para Pedro Almeida na demonstração");
          }}
        >
          <Send />
          Despachar para o mais próximo
        </Button>
      </PageHeading>
      <div className="grid gap-5 lg:grid-cols-[330px_minmax(0,1fr)]">
        <section>
          <h2 className="mb-3 text-sm font-semibold">
            Pedidos em andamento <span className="text-muted-foreground">{orders.length}</span>
          </h2>
          <div className="space-y-3">
            {orders.map((o) => (
              <article
                className={`panel p-4 ${selected === o.id ? "ring-1 ring-primary" : ""}`}
                key={o.id}
              >
                <div className="mb-4 flex items-center justify-between">
                  <strong className="text-xs">Pedido #{o.id}</strong>
                  <Status value={o.status} />
                </div>
                <div className="space-y-3 border-l-2 border-dashed pl-3 text-xs">
                  <p>
                    <span className="mb-1 block text-[10px] text-muted-foreground">COLETA</span>
                    {o.origin}
                  </p>
                  <p>
                    <span className="mb-1 block text-[10px] text-muted-foreground">ENTREGA</span>
                    {o.destination}
                  </p>
                </div>
                <div className="my-4 flex gap-4 text-[11px] text-muted-foreground">
                  <span>{o.distance}</span>
                  <span>{optimized ? "10 min" : o.eta}</span>
                  <span>{o.agent}</span>
                </div>
                <Button
                  variant="outline"
                  className="w-full text-xs"
                  onClick={() => setSelected(o.id)}
                >
                  <MapPin />
                  Ver rota
                </Button>
              </article>
            ))}
          </div>
        </section>
        <section className="panel self-start">
          <div className="panel-head">
            <h2 className="panel-title">{optimized ? "Rota otimizada" : "Planejamento de rota"}</h2>
            <span className="text-xs text-primary">
              {optimized ? "Economia: 2,1 km" : "São Paulo"}
            </span>
          </div>
          <OperationMap route />
          <div className="p-4 text-xs text-muted-foreground">
            {selected
              ? `Pedido #${selected} selecionado`
              : "Selecione um pedido para destacar sua rota."}{" "}
            • Roteirização demonstrativa
          </div>
        </section>
      </div>
    </>
  );
}
export function FencesPage() {
  const [list, setList] = useState(points);
  const [draw, setDraw] = useState(false);
  const [vertices, setVertices] = useState<{ x: number; y: number }[]>([]);
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);
  const [polygons, setPolygons] = useState<{ x: number; y: number }[][]>([]);
  return (
    <>
      <PageHeading
        title="Pontos e Cercas Virtuais"
        description="Acompanhe a presença da equipe nos pontos de atuação."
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
          {list.map((p) => (
            <article key={p.id} className="panel p-4">
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-primary" />
                <h3 className="text-sm font-semibold">{p.name}</h3>
              </div>
              <p className="my-3 text-xs text-muted-foreground">
                {p.agent} • {p.time}
              </p>
              <Status value={p.inside ? "Dentro do perímetro" : "Fora do perímetro"} />
            </article>
          ))}
        </section>
      </div>
      <DemoModal title="Nova cerca virtual" open={open} onClose={() => setOpen(false)}>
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
        <Button
          disabled={!name.trim()}
          onClick={() => {
            setList([
              ...list,
              { id: Date.now(), name, agent: "Ana Oliveira", time: "09:00 – 18:00", inside: true },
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
    point: "Paulista × Consolação",
    time: "14:28",
    date: "2026-11-26",
    count: 250,
    status: "Pendente",
  },
  {
    id: 2,
    agent: "Mariana Costa",
    point: "Augusta × Oscar Freire",
    time: "13:45",
    date: "2026-11-26",
    count: 180,
    status: "Pendente",
  },
  {
    id: 3,
    agent: "Ana Oliveira",
    point: "Paulista × Consolação",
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
                  {i.date.split("-").reverse().join("/")} • {i.time} • -23.5614, -46.6558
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
                <span className="flex items-center gap-1.5 text-[10px] text-success">
                  <ShieldCheck className="size-3" />
                  Localização e horário verificados • simulação
                </span>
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
            <p className="text-xs text-muted-foreground">
              {current.count} panfletos • {current.time} • Coordenadas: -23.5614, -46.6558
            </p>
          </>
        )}
      </DemoModal>
    </>
  );
}
