import { useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Download,
  FileSpreadsheet,
  ShieldCheck,
  Lock,
  Check,
  Play,
  Files,
  Monitor,
  ArrowUpRight,
  Users,
  CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading, TabButtons, DemoModal, KPI, Status, PeriodPicker } from "./shared";
import { chartData, fieldPhoto } from "./demo-data";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { useDemo } from "./demo-state";
const proofRows = [
  { campaign: "Ofertas Araucária • Mercadão", tv: "TV Araucária", plays: 1248, time: "3h 28min" },
  { campaign: "Conecta Sul • Mercadão", tv: "TV Izaac", plays: 864, time: "2h 24min" },
  {
    campaign: "Vitrine Centro / Portão • Mercadão",
    tv: "TV Shopping Palladium",
    plays: 734,
    time: "2h 02min",
  },
];
function Chart({
  title,
  metric,
  color = "var(--primary)",
  bar = false,
  data = chartData,
}: {
  title: string;
  metric: string;
  color?: string;
  bar?: boolean;
  data?: Record<string, string | number>[];
}) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2 className="panel-title">{title}</h2>
        <span className="text-[10px] text-muted-foreground">23–29 nov.</span>
      </div>
      <div className="h-60 p-4">
        <ResponsiveContainer width="100%" height="100%">
          {bar ? (
            <BarChart data={data}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis
                dataKey="day"
                tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                width={40}
                tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  borderColor: "var(--border)",
                  borderRadius: 6,
                  color: "var(--foreground)",
                  fontSize: 12,
                }}
              />
              <Bar dataKey={metric} fill={color} radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          ) : (
            <AreaChart data={data}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis
                dataKey="day"
                tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                width={40}
                tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  borderColor: "var(--border)",
                  borderRadius: 6,
                  color: "var(--foreground)",
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey={metric}
                stroke={color}
                fill={color}
                fillOpacity={0.09}
                strokeWidth={2.5}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
}
export function ReportsPage() {
  const [tab, setTab] = useState("Visão analítica");
  const [period, setPeriod] = useState("Últimos 7 dias");
  const [exportType, setExportType] = useState("");
  return (
    <>
      <PageHeading
        title="Relatórios e BI"
        description="Transforme os resultados da sua operação em decisões."
      >
        <PeriodPicker value={period} onChange={setPeriod} />
        <Button variant="outline" onClick={() => setExportType("PDF")}>
          <Download />
          Exportar PDF
        </Button>
        <Button onClick={() => setExportType("Excel")}>
          <FileSpreadsheet />
          Exportar Excel
        </Button>
      </PageHeading>
      <TabButtons items={["Visão analítica", "Proof of Play"]} value={tab} onChange={setTab} />
      {tab === "Visão analítica" ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <Chart title="Panfletos distribuídos por dia" metric="panfletos" />
          <Chart title="Quilômetros rodados" metric="km" color="var(--info)" />
          <Chart
            title="Permanência por ponto (horas)"
            metric="horas"
            color="var(--warning)"
            bar
            data={[
              { day: "Araucária", horas: 7.6 },
              { day: "Centro", horas: 6.8 },
              { day: "Izaac", horas: 7.1 },
              { day: "Palladium", horas: 5.9 },
            ]}
          />
          <Chart
            title="Entregas por motoboy"
            metric="entregas"
            color="var(--media)"
            bar
            data={[
              { day: "João", entregas: 48 },
              { day: "Carlos", entregas: 42 },
              { day: "Pedro", entregas: 36 },
              { day: "Lucas", entregas: 22 },
            ]}
          />
        </div>
      ) : (
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Comprovantes de exibição</h2>
            <span className="text-xs text-muted-foreground">2.846 exibições hoje</span>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>CAMPANHA</th>
                  <th>TELA</th>
                  <th>EXIBIÇÕES</th>
                  <th>TEMPO TOTAL</th>
                  <th>VERIFICAÇÃO</th>
                </tr>
              </thead>
              <tbody>
                {proofRows.map((r) => (
                  <tr key={r.tv}>
                    <td>{r.campaign}</td>
                    <td>{r.tv}</td>
                    <td className="font-semibold">{r.plays.toLocaleString("pt-BR")}</td>
                    <td>{r.time}</td>
                    <td>
                      <span className="status status-online">
                        <ShieldCheck className="size-3" />
                        Verificado • Demo
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <DemoModal
        title={`Exportação ${exportType}`}
        open={!!exportType}
        onClose={() => setExportType("")}
      >
        <div className="flex items-center gap-3 text-primary">
          <FileSpreadsheet />
          <p>Prévia do relatório preparada.</p>
        </div>
        <p className="text-sm text-muted-foreground">
          Esta é uma exportação simulada. Nenhum arquivo {exportType} real foi gerado.
        </p>
        <Button onClick={() => setExportType("")}>Concluir</Button>
      </DemoModal>
    </>
  );
}
const audit = [
  ["14:20", "Junior Cirilo", "Atualizou a playlist Ofertas Araucária", "Mídia"],
  ["14:12", "Camila Rocha", "Despachou o pedido #1043 para João Silva", "Logística"],
  ["13:58", "Junior Cirilo", "Aprovou a comprovação #003", "Campo"],
  ["13:40", "Rafael Lima", "Pareou TV Shopping Palladium", "Mídia"],
  ["13:15", "Junior Cirilo", "Atualizou escala semanal", "Equipe"],
];
export function SecurityPage() {
  const {
    locationAudit,
    locationConsent,
    setLocationConsent,
    trackingSettings,
    setTrackingSettings,
  } = useDemo();
  const [tab, setTab] = useState("Auditoria");
  const [mfa, setMfa] = useState(true);
  const [modal, setModal] = useState(false);
  return (
    <>
      <PageHeading
        title="Segurança e Auditoria"
        description="Controle de acesso, rastreabilidade e proteção dos seus dados."
      >
        <span className="status status-online">
          <ShieldCheck className="size-3" />
          Ambiente protegido • Demo
        </span>
      </PageHeading>
      <TabButtons
        items={["Auditoria", "Usuários e perfis", "Privacidade e LGPD"]}
        value={tab}
        onChange={setTab}
      />
      {tab === "Auditoria" ? (
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Registro de atividades</h2>
            <span className="text-xs text-muted-foreground">26 de novembro de 2026</span>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>HORÁRIO</th>
                  <th>USUÁRIO</th>
                  <th>AÇÃO</th>
                  <th>MÓDULO</th>
                </tr>
              </thead>
              <tbody>
                {[...locationAudit, ...audit].map((a, i) => (
                  <tr key={i}>
                    {a.map((v, j) => (
                      <td key={j}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : tab === "Usuários e perfis" ? (
        <>
          <section className="panel mb-5">
            <div className="panel-head">
              <h2 className="panel-title">Usuários da operação</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>NOME</th>
                    <th>E-MAIL</th>
                    <th>PERFIL</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Junior Cirilo", "junior@ruaplay.example", "Admin"],
                    ["Camila Rocha", "camila@ruaplay.example", "Supervisor de Logística"],
                    ["Rafael Lima", "rafael@ruaplay.example", "Operador de Mídia"],
                    ["Fernanda Souza", "fernanda@mercadao.example", "Anunciante"],
                  ].map((u) => (
                    <tr key={u[0]}>
                      {u.map((v, i) => (
                        <td key={i}>{v}</td>
                      ))}
                      <td>
                        <Status value="Online" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="flex flex-wrap items-center justify-between gap-4 border-y py-6">
            <div className="flex items-center gap-3">
              <Lock className="size-6 text-primary" />
              <div>
                <h2 className="font-semibold">Autenticação em dois fatores</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  MFA {mfa ? "ativo" : "inativo"} • Estado demonstrativo, sem autenticação real.
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={() => setModal(true)}>
              {mfa ? "Gerenciar MFA" : "Ativar MFA"}
            </Button>
          </section>
        </>
      ) : (
        <div className="max-w-3xl">
          <div className="border-b py-5">
            <h2 className="mb-3 text-lg font-semibold">Consentimento de localização</h2>
            <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
              Durante o turno, a localização seria utilizada exclusivamente para despacho,
              comprovação de presença e segurança dos agentes. Neste mockup, nenhuma localização
              real é coletada.
            </p>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                className="mt-0.5 size-4"
                checked={locationConsent}
                onChange={(e) => setLocationConsent(e.target.checked)}
              />
              <span>
                Consentimento demonstrativo para uso de dados de localização durante o turno.
              </span>
            </label>
          </div>
          <Button asChild variant="outline" className="mt-4">
            <Link to="/consentimento">
              <ShieldCheck />
              Abrir consentimento LGPD
            </Link>
          </Button>
          <div className="py-6">
            <h2 className="mb-3 text-lg font-semibold">Retenção dos dados</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              Política ilustrativa: após o período escolhido, dados de localização seriam apagados.
              Nenhuma exclusão real será executada.
            </p>
            <label className="max-w-xs">
              Período de retenção
              <select
                value={trackingSettings.retentionDays}
                onChange={(e) =>
                  setTrackingSettings((prev) => ({
                    ...prev,
                    retentionDays: Number(e.target.value),
                  }))
                }
              >
                {[...new Set([30, 90, 180, trackingSettings.retentionDays])]
                  .sort((a, b) => a - b)
                  .map((days) => (
                    <option key={days} value={days}>
                      {days} dias
                    </option>
                  ))}
              </select>
            </label>
            <Button
              className="mt-4"
              onClick={() => toast.success("Preferências salvas na demonstração")}
            >
              Salvar preferências
            </Button>
          </div>
        </div>
      )}
      <DemoModal title="Autenticação em dois fatores" open={modal} onClose={() => setModal(false)}>
        <p className="text-sm text-muted-foreground">
          A configuração abaixo altera apenas o estado visual desta demonstração.
        </p>
        <Button
          onClick={() => {
            setMfa(!mfa);
            setModal(false);
            toast.success("Estado demonstrativo de MFA atualizado");
          }}
        >
          {mfa ? "Desativar na demonstração" : "Ativar na demonstração"}
        </Button>
      </DemoModal>
    </>
  );
}
export function AdvertiserPage() {
  const [detail, setDetail] = useState("");
  return (
    <>
      <PageHeading
        eyebrow="PORTAL DO ANUNCIANTE"
        title="Olá, Fernanda"
        description="Veja como suas campanhas estão chegando mais longe."
      >
        <span className="rounded-md border bg-card px-3 py-2 text-xs font-semibold">
          Mercadão dos Celulares • Conta demonstrativa
        </span>
      </PageHeading>
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KPI label="Campanhas ativas" value="2" change="+1" icon={<Files className="size-4" />} />
        <KPI
          label="Exibições nas TVs"
          value="1.248"
          change="22,4%"
          icon={<Play className="size-4" />}
        />
        <KPI
          label="Panfletos entregues"
          value="4.250"
          change="18,2%"
          icon={<Files className="size-4" />}
        />
        <KPI
          label="Telas da campanha"
          value="12"
          change="+2"
          icon={<Monitor className="size-4" />}
        />
      </div>
      <h2 className="mb-4 text-base font-semibold">Suas campanhas</h2>
      <div className="mb-6 grid gap-5 md:grid-cols-2">
        {["Ofertas Araucária", "Conecta Sul"].map((name, i) => (
          <article key={name} className="panel">
            <div className="relative h-40 overflow-hidden">
              <img
                src={fieldPhoto}
                alt="Ação de panfletagem da campanha"
                className="size-full object-cover"
              />
              <span className="absolute bottom-3 left-4 rounded bg-card px-2 py-1 text-[10px] text-primary">
                MERCADÃO • {i === 0 ? "TV + PANFLETAGEM" : "PANFLETAGEM"}
              </span>
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{name}</h3>
                <Status value="Online" />
              </div>
              <p className="my-3 text-xs text-muted-foreground">
                01 nov. – 30 nov. 2026 • Araucária / Curitiba
              </p>
              <div className="flex justify-between border-t pt-4 text-xs">
                <span>{i === 0 ? "1.248 exibições" : "2.000 panfletos"}</span>
                <Button
                  variant="link"
                  className="h-auto p-0 text-xs"
                  onClick={() => setDetail(name)}
                >
                  Ver resultados
                  <ArrowUpRight />
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <Chart title="Panfletos entregues nesta semana" metric="panfletos" />
      <DemoModal title={detail} open={!!detail} onClose={() => setDetail("")}>
        <p className="text-sm">Campanha em andamento • Curitiba e região • 3 polos</p>
        <div className="grid grid-cols-2 gap-4 border-y py-4">
          <p>
            <strong className="text-xl">1.248</strong>
            <span className="block text-xs text-muted-foreground">Exibições verificadas</span>
          </p>
          <p>
            <strong className="text-xl">4.250</strong>
            <span className="block text-xs text-muted-foreground">Panfletos entregues</span>
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          TV Araucária • TV Izaac • 12 telas da rede. Resultados fictícios.
        </p>
      </DemoModal>
    </>
  );
}
