import { useState, type ReactNode } from "react";
import {
  Plus,
  Download,
  Wallet,
  Clock,
  TriangleAlert,
  Trophy,
  Send,
  Wrench,
  Fuel,
  Handshake,
  UserRoundCheck,
  Megaphone,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { PageHeading, TabButtons, Status, DemoModal, StatCard } from "./shared";
import {
  ABSENCE_DISCOUNT,
  divergenceDiscount,
  formatBRL,
  payrollBase,
  payrollNet,
  reservePromoters,
} from "./field-ops-data";

const n = (v: number) => v.toLocaleString("pt-BR");
function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Panel({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2 className="panel-title">{title}</h2>
        {note && <span className="text-[10px] text-muted-foreground">{note}</span>}
      </div>
      {children}
    </section>
  );
}

/* ---------- Campanhas e Clientes ---------- */
const campaigns = [
  {
    name: "Ofertas Araucária",
    client: "Mercadão dos Celulares",
    period: "16/11 – 30/11",
    goal: 20000,
    done: 13600,
    points: 2,
    tvs: 2,
    cost: 4850,
    result: 412,
  },
  {
    name: "Conecta Sul",
    client: "ConectaMais Telecom",
    period: "09/11 – 06/12",
    goal: 30000,
    done: 27800,
    points: 3,
    tvs: 8,
    cost: 9200,
    result: 890,
  },
  {
    name: "Vitrine Centro / Portão",
    client: "Mercadão dos Celulares",
    period: "20/11 – 20/12",
    goal: 15000,
    done: 7200,
    points: 3,
    tvs: 2,
    cost: 5600,
    result: 305,
  },
  {
    name: "Troca Premiada",
    client: "Capas & Cia Acessórios",
    period: "23/11 – 05/12",
    goal: 8000,
    done: 7100,
    points: 2,
    tvs: 4,
    cost: 3100,
    result: 196,
  },
];
export function CampaignsPage() {
  const [tab, setTab] = useState("Campanhas");
  const [open, setOpen] = useState(false);
  const [clients, setClients] = useState([
    {
      name: "Mercadão dos Celulares",
      contact: "Junior Cirilo",
      contract: "Rede própria • vigente até 12/2027",
      value: 0,
    },
    {
      name: "ConectaMais Telecom",
      contact: "Patrícia Nogueira",
      contract: "CT-2026-014 • 09/11/2026 a 06/12/2026",
      value: 9200,
    },
    {
      name: "Capas & Cia Acessórios",
      contact: "Rodrigo Tavares",
      contract: "CT-2026-019 • 23/11/2026 a 05/12/2026",
      value: 3100,
    },
  ]);
  return (
    <>
      <PageHeading
        title="Campanhas e Clientes"
        description="Anunciantes, contratos e o resultado de cada campanha na rua e nas TVs."
      >
        <Button onClick={() => setOpen(true)}>
          <Plus />
          Cadastrar cliente
        </Button>
      </PageHeading>
      <TabButtons items={["Campanhas", "Clientes e contratos"]} value={tab} onChange={setTab} />
      {tab === "Campanhas" ? (
        <Panel title="Campanhas ativas" note="Custo versus resultado">
          <Table
            head={[
              "Campanha",
              "Cliente",
              "Período",
              "Meta de panfletos",
              "Distribuídos",
              "Pontos",
              "TVs",
              "Custo",
              "Visitas à loja",
              "Custo por visita",
            ]}
            rows={campaigns.map((c) => [
              <strong key="n">{c.name}</strong>,
              c.client,
              c.period,
              n(c.goal),
              <span key="d">
                {n(c.done)}{" "}
                <span className="text-muted-foreground">
                  ({Math.round((c.done / c.goal) * 100)}%)
                </span>
              </span>,
              c.points,
              c.tvs,
              formatBRL(c.cost),
              n(c.result),
              formatBRL(c.cost / c.result),
            ])}
          />
        </Panel>
      ) : (
        <Panel title="Clientes e contratos" note={`${clients.length} clientes`}>
          <Table
            head={["Cliente", "Contato", "Contrato", "Valor contratado", "Situação"]}
            rows={clients.map((c) => [
              <span key="n" className="flex items-center gap-2 font-semibold">
                <Handshake className="size-4 text-primary" />
                {c.name}
              </span>,
              c.contact,
              c.contract,
              c.value ? formatBRL(c.value) : "—",
              <Status key="s" value="Em dia" />,
            ])}
          />
        </Panel>
      )}
      <DemoModal title="Cadastrar cliente" open={open} onClose={() => setOpen(false)}>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            setClients([
              ...clients,
              {
                name: String(f.get("name")),
                contact: String(f.get("contact")),
                contract: `CT-2026-0${20 + clients.length} • em elaboração`,
                value: Number(f.get("value")) || 0,
              },
            ]);
            setOpen(false);
            setTab("Clientes e contratos");
            toast.success("Cliente cadastrado");
          }}
        >
          <label>
            Nome do cliente
            <input name="name" required placeholder="Ótica Boa Vista" />
          </label>
          <label>
            Contato
            <input name="contact" required placeholder="Nome do responsável" />
          </label>
          <label>
            Valor do contrato (R$)
            <input name="value" type="number" min="0" placeholder="2500" />
          </label>
          <Button type="submit">Salvar cliente</Button>
        </form>
      </DemoModal>
    </>
  );
}

/* ---------- Financeiro ---------- */
export function FinancePage() {
  const { stockRows, materials } = useDemo();
  const rows = payrollBase.map((p) => {
    const gross = p.quantity * p.rate;
    const material = divergenceDiscount(stockRows, materials, p.name);
    return { ...p, gross, material, net: payrollNet(gross, p.absences, material) };
  });
  const total = rows.reduce((t, r) => t + r.net, 0);
  const discounts = rows.reduce((t, r) => t + r.gross - r.net, 0);
  function exportPayroll() {
    const csv = [
      "Agente;Função;Quantidade;Valor unitário;Bruto;Desconto por falta;Desconto de material;Líquido",
      ...rows.map((r) =>
        [
          r.name,
          r.role,
          `${r.quantity} ${r.unit}`,
          r.rate.toFixed(2),
          r.gross.toFixed(2),
          (r.absences * ABSENCE_DISCOUNT).toFixed(2),
          r.material.toFixed(2),
          r.net.toFixed(2),
        ].join(";"),
      ),
    ].join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "folha-ruaplay-20-a-26-nov-2026.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Folha de pagamento exportada • Dados fictícios");
  }
  return (
    <>
      <PageHeading
        title="Financeiro"
        description="Fechamento de diárias e corridas do período de 20 a 26/11/2026."
      >
        <Button onClick={exportPayroll}>
          <Download />
          Exportar folha de pagamento
        </Button>
      </PageHeading>
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard
          label="A pagar no período"
          value={formatBRL(total)}
          note={`${rows.length} agentes`}
          icon={<Wallet className="size-4" />}
        />
        <StatCard
          label="Descontos aplicados"
          value={formatBRL(discounts)}
          note="Faltas e divergência de material"
          tone="warning"
          icon={<TriangleAlert className="size-4" />}
        />
        <StatCard
          label="Desconto por falta"
          value={formatBRL(ABSENCE_DISCOUNT)}
          note="Por dia de ausência não justificada"
          icon={<Clock className="size-4" />}
        />
      </div>
      <Panel title="Fechamento por agente" note="Valores fictícios">
        <Table
          head={[
            "Agente",
            "Função",
            "Quantidade",
            "Valor unitário",
            "Bruto",
            "Faltas",
            "Divergência de material",
            "Líquido a pagar",
          ]}
          rows={rows.map((r) => [
            <strong key="n">{r.name}</strong>,
            r.role,
            `${r.quantity} ${r.unit}`,
            formatBRL(r.rate),
            formatBRL(r.gross),
            r.absences ? (
              <span key="a" className="text-destructive">
                −{formatBRL(r.absences * ABSENCE_DISCOUNT)}
              </span>
            ) : (
              "—"
            ),
            r.material ? (
              <span key="m" className="text-destructive">
                −{formatBRL(r.material)}
              </span>
            ) : (
              "—"
            ),
            <strong key="l">{formatBRL(r.net)}</strong>,
          ])}
        />
      </Panel>
    </>
  );
}

/* ---------- Jornada e Presença ---------- */
const attendance = [
  ["Ana Oliveira", "Promotor", "38h 20min", 0, 0, "1h 10min", "Presente"],
  ["Mariana Costa", "Promotor", "41h 05min", 1, 0, "2h 30min", "Presente"],
  ["Beatriz Lima", "Promotor", "32h 40min", 2, 1, "—", "Atraso"],
  ["Camila Rocha", "Promotor", "40h 00min", 0, 0, "—", "Presente"],
  ["João Silva", "Motoboy", "42h 15min", 0, 0, "3h 15min", "Presente"],
  ["Carlos Santos", "Motoboy", "39h 50min", 1, 0, "—", "Presente"],
  ["Pedro Almeida", "Motoboy", "40h 30min", 0, 0, "0h 30min", "Presente"],
  ["Lucas Ferreira", "Motoboy", "27h 10min", 3, 1, "—", "Falta"],
] as const;
export function AttendancePage() {
  const [called, setCalled] = useState<string[]>([]);
  return (
    <>
      <PageHeading
        title="Jornada e Presença"
        description="Horas trabalhadas, atrasos, faltas e substituição rápida na semana."
      />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Panel title="Jornada da semana" note="20 a 26/11/2026">
          <Table
            head={[
              "Agente",
              "Função",
              "Horas trabalhadas",
              "Atrasos",
              "Faltas",
              "Hora extra",
              "Hoje",
            ]}
            rows={attendance.map((a) => [
              <strong key="n">{a[0]}</strong>,
              a[1],
              a[2],
              a[3],
              <span key="f" className={a[4] ? "font-semibold text-destructive" : ""}>
                {a[4]}
              </span>,
              a[5],
              <Status key="s" value={a[6]} />,
            ])}
          />
        </Panel>
        <Panel title="Promotores reserva" note="Substituição rápida">
          {reservePromoters.map((r) => (
            <div key={r.name} className="border-b px-5 py-4 last:border-0">
              <p className="text-xs font-semibold">{r.name}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                {r.region} • {r.note}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3 text-xs"
                disabled={called.includes(r.name)}
                onClick={() => {
                  setCalled([...called, r.name]);
                  toast.success(`${r.name} acionado para substituição • Simulação`);
                }}
              >
                <UserRoundCheck />
                {called.includes(r.name) ? "Acionado" : "Acionar substituição"}
              </Button>
            </div>
          ))}
        </Panel>
      </div>
    </>
  );
}

/* ---------- Ocorrências ---------- */
const incidentTypes = ["Acidente", "Problema no ponto", "Material danificado", "Reclamação"];
export function IncidentsPage() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([
    {
      id: 84,
      type: "Material danificado",
      text: "Chuva molhou 20 panfletos no entorno da R. Izaac Ferreira da Cruz",
      owner: "Beatriz Lima",
      status: "Em análise",
      time: "Hoje, 13:10",
    },
    {
      id: 83,
      type: "Problema no ponto",
      text: "Obra bloqueou a calçada na Av. Pres. Kennedy × Av. República Argentina",
      owner: "Camila Rocha",
      status: "Aberta",
      time: "Hoje, 10:42",
    },
    {
      id: 82,
      type: "Acidente",
      text: "Queda leve de moto na Av. das Araucárias, sem feridos",
      owner: "Carlos Santos",
      status: "Resolvida",
      time: "24/11, 17:25",
    },
    {
      id: 81,
      type: "Reclamação",
      text: "Lojista pediu que a panfletagem não bloqueie a entrada na R. Mal. Deodoro",
      owner: "Mariana Costa",
      status: "Resolvida",
      time: "23/11, 11:00",
    },
  ]);
  const next = (s: string) => (s === "Aberta" ? "Em análise" : "Resolvida");
  return (
    <>
      <PageHeading
        title="Ocorrências"
        description="Acidentes, problemas no ponto, material danificado e reclamações."
      >
        <Button onClick={() => setOpen(true)}>
          <Plus />
          Registrar ocorrência
        </Button>
      </PageHeading>
      <Panel
        title="Registro de ocorrências"
        note={`${items.filter((i) => i.status !== "Resolvida").length} em aberto`}
      >
        <Table
          head={["Nº", "Tipo", "Descrição", "Responsável", "Quando", "Status", ""]}
          rows={items.map((i) => [
            `#${i.id}`,
            <strong key="t">{i.type}</strong>,
            i.text,
            i.owner,
            i.time,
            <Status key="s" value={i.status} />,
            i.status !== "Resolvida" ? (
              <Button
                key="b"
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() =>
                  setItems(items.map((x) => (x.id === i.id ? { ...x, status: next(x.status) } : x)))
                }
              >
                {i.status === "Aberta" ? "Iniciar análise" : "Marcar como resolvida"}
              </Button>
            ) : null,
          ])}
        />
      </Panel>
      <DemoModal title="Registrar ocorrência" open={open} onClose={() => setOpen(false)}>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            setItems([
              {
                id: Math.max(...items.map((i) => i.id)) + 1,
                type: String(f.get("type")),
                text: String(f.get("text")),
                owner: String(f.get("owner")),
                status: "Aberta",
                time: "Agora",
              },
              ...items,
            ]);
            setOpen(false);
            toast.success("Ocorrência registrada");
          }}
        >
          <label>
            Tipo
            <select name="type">
              {incidentTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Descrição
            <textarea name="text" rows={3} required placeholder="O que aconteceu e onde" />
          </label>
          <label>
            Responsável
            <input name="owner" required placeholder="Nome de quem acompanha" />
          </label>
          <Button type="submit">Salvar ocorrência</Button>
        </form>
      </DemoModal>
    </>
  );
}

/* ---------- Frota de motos ---------- */
const bikes = [
  {
    rider: "João Silva",
    model: "Honda CG 160 Start",
    plate: "RPY-2A41",
    kmL: 38.2,
    liters: 21,
    service: "Troca de óleo • 02/12/2026",
    insurance: "14/06/2027",
    doc: "Em dia",
  },
  {
    rider: "Carlos Santos",
    model: "Yamaha Factor 150",
    plate: "RPY-7C09",
    kmL: 35.6,
    liters: 24,
    service: "Relação e pastilhas • 28/11/2026",
    insurance: "10/12/2026",
    doc: "A vencer",
  },
  {
    rider: "Pedro Almeida",
    model: "Honda Pop 110i",
    plate: "RPY-4F63",
    kmL: 44.1,
    liters: 16,
    service: "Revisão geral • 15/12/2026",
    insurance: "22/09/2027",
    doc: "Em dia",
  },
  {
    rider: "Lucas Ferreira",
    model: "Honda CG 160 Fan",
    plate: "RPY-9B27",
    kmL: 33.9,
    liters: 19,
    service: "Pneu traseiro • atrasada desde 20/11",
    insurance: "05/11/2026",
    doc: "Vencido",
  },
];
const checks = ["Pneus", "Freio", "Luz"];
export function FleetPage() {
  const [tab, setTab] = useState("Checklist diário");
  const [done, setDone] = useState<string[]>([
    "João Silva:Pneus",
    "João Silva:Freio",
    "João Silva:Luz",
    "Carlos Santos:Pneus",
    "Carlos Santos:Freio",
    "Pedro Almeida:Pneus",
  ]);
  return (
    <>
      <PageHeading
        title="Frota de motos"
        description="Checklist do dia, manutenção, combustível, documentos e seguro."
      />
      <TabButtons
        items={["Checklist diário", "Manutenção e combustível", "Documentos e seguro"]}
        value={tab}
        onChange={setTab}
      />
      {tab === "Checklist diário" && (
        <Panel title="Checklist de 26/11/2026" note="Marque o que foi conferido">
          {bikes.map((b) => {
            const ok = checks.every((c) => done.includes(`${b.rider}:${c}`));
            return (
              <div
                key={b.plate}
                className="flex flex-wrap items-center gap-4 border-b px-5 py-4 last:border-0"
              >
                <div className="min-w-[180px] flex-1">
                  <p className="text-xs font-semibold">
                    {b.model} • {b.plate}
                  </p>
                  <p className="mt-1 text-[10px] text-muted-foreground">{b.rider}</p>
                </div>
                {checks.map((c) => {
                  const key = `${b.rider}:${c}`;
                  return (
                    <label key={c} className="flex items-center gap-2 font-normal">
                      <input
                        type="checkbox"
                        className="size-4 w-4 shrink-0 p-0"
                        checked={done.includes(key)}
                        onChange={() =>
                          setDone(
                            done.includes(key) ? done.filter((d) => d !== key) : [...done, key],
                          )
                        }
                      />
                      {c}
                    </label>
                  );
                })}
                <Status value={ok ? "Em dia" : "Pendente"} />
              </div>
            );
          })}
        </Panel>
      )}
      {tab === "Manutenção e combustível" && (
        <Panel title="Manutenção programada e consumo" note="Semana de 20 a 26/11">
          <Table
            head={[
              "Moto",
              "Motoboy",
              "Próxima manutenção",
              "Combustível na semana",
              "Consumo médio",
            ]}
            rows={bikes.map((b) => [
              <strong key="m">
                {b.model} • {b.plate}
              </strong>,
              b.rider,
              <span key="s" className="flex items-center gap-2">
                <Wrench className="size-3.5 text-muted-foreground" />
                {b.service}
              </span>,
              <span key="f" className="flex items-center gap-2">
                <Fuel className="size-3.5 text-muted-foreground" />
                {b.liters} L
              </span>,
              `${b.kmL.toLocaleString("pt-BR")} km/L`,
            ])}
          />
        </Panel>
      )}
      {tab === "Documentos e seguro" && (
        <Panel title="Documentos e seguro" note="Vencimentos">
          <Table
            head={["Moto", "Motoboy", "Licenciamento", "Seguro vence em", "Situação"]}
            rows={bikes.map((b) => [
              <strong key="m">
                {b.model} • {b.plate}
              </strong>,
              b.rider,
              "Exercício 2026",
              b.insurance,
              <Status key="s" value={b.doc} />,
            ])}
          />
        </Panel>
      )}
    </>
  );
}

/* ---------- Desempenho e Ranking ---------- */
const ranking = {
  Promotores: [
    { name: "Mariana Costa", volume: 6840, punctuality: 98, rating: 4.9 },
    { name: "Camila Rocha", volume: 6210, punctuality: 100, rating: 4.8 },
    { name: "Ana Oliveira", volume: 5980, punctuality: 96, rating: 4.9 },
    { name: "Beatriz Lima", volume: 4720, punctuality: 88, rating: 4.5 },
  ],
  Motoboys: [
    { name: "João Silva", volume: 62, punctuality: 97, rating: 4.9 },
    { name: "Carlos Santos", volume: 54, punctuality: 93, rating: 4.7 },
    { name: "Pedro Almeida", volume: 48, punctuality: 99, rating: 4.8 },
    { name: "Lucas Ferreira", volume: 31, punctuality: 81, rating: 4.2 },
  ],
};
export function RankingPage() {
  const { agents } = useDemo();
  const [tab, setTab] = useState<"Promotores" | "Motoboys">("Promotores");
  const [sort, setSort] = useState<"volume" | "punctuality" | "rating">("volume");
  const list = [...ranking[tab]].sort((a, b) => b[sort] - a[sort]);
  const metric = tab === "Promotores" ? "Panfletos distribuídos" : "Entregas";
  return (
    <>
      <PageHeading
        title="Desempenho e Ranking"
        description="Quem mais entregou, com pontualidade e boa avaliação, na semana."
      >
        <select
          aria-label="Ordenar ranking"
          className="w-auto text-xs"
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
        >
          <option value="volume">Ordenar por {metric.toLowerCase()}</option>
          <option value="punctuality">Ordenar por pontualidade</option>
          <option value="rating">Ordenar por avaliação</option>
        </select>
      </PageHeading>
      <TabButtons
        items={["Promotores", "Motoboys"]}
        value={tab}
        onChange={(t) => setTab(t as typeof tab)}
      />
      <Panel title={`Ranking de ${tab.toLowerCase()}`} note="20 a 26/11/2026">
        {list.map((r, i) => (
          <div
            key={r.name}
            className="flex flex-wrap items-center gap-4 border-b px-5 py-4 last:border-0"
          >
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${i === 0 ? "bg-warning-soft text-warning" : "bg-muted text-muted-foreground"}`}
            >
              {i === 0 ? <Trophy className="size-4" /> : `${i + 1}º`}
            </span>
            {agents.find((a) => a.name === r.name) && (
              <img
                src={agents.find((a) => a.name === r.name)?.photo}
                alt={r.name}
                className="avatar"
              />
            )}
            <p className="min-w-[130px] flex-1 text-xs font-semibold">{r.name}</p>
            {[
              [metric, n(r.volume)],
              ["Pontualidade", `${r.punctuality}%`],
              ["Avaliação", r.rating.toLocaleString("pt-BR", { minimumFractionDigits: 1 })],
            ].map(([k, v]) => (
              <div key={k} className="w-28 text-xs">
                <p className="text-[10px] text-muted-foreground">{k}</p>
                <p className="mt-1 font-semibold">{v}</p>
              </div>
            ))}
          </div>
        ))}
      </Panel>
    </>
  );
}

/* ---------- Comunicados ---------- */
export function AnnouncementsPage() {
  const { announcements, sendAnnouncement } = useDemo();
  return (
    <>
      <PageHeading
        title="Comunicados"
        description="Avisos gerais ou por grupo, entregues como notificação no aplicativo."
      />
      <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Panel title="Novo comunicado">
          <form
            className="grid gap-4 p-5"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              sendAnnouncement({
                title: String(f.get("title")),
                body: String(f.get("body")),
                group: String(f.get("group")) as "Todos" | "Promotores" | "Motoboys",
              });
              e.currentTarget.reset();
              toast.success("Comunicado enviado • Aparece no App do Agente");
            }}
          >
            <label>
              Título
              <input name="title" required placeholder="Mudança no horário de amanhã" />
            </label>
            <label>
              Mensagem
              <textarea name="body" rows={4} required placeholder="Escreva o aviso" />
            </label>
            <label>
              Enviar para
              <select name="group">
                <option>Todos</option>
                <option>Promotores</option>
                <option>Motoboys</option>
              </select>
            </label>
            <Button type="submit">
              <Send />
              Enviar comunicado
            </Button>
          </form>
        </Panel>
        <Panel title="Comunicados enviados" note={`${announcements.length} avisos`}>
          {announcements.map((a) => (
            <div key={a.id} className="flex items-start gap-3 border-b px-5 py-4 last:border-0">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-info-soft text-info">
                <Megaphone className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold">{a.title}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{a.body}</p>
              </div>
              <div className="text-right text-[10px] text-muted-foreground">
                <p>{a.time}</p>
                <p className="mt-1 font-medium text-foreground">{a.group}</p>
              </div>
            </div>
          ))}
        </Panel>
      </div>
    </>
  );
}
