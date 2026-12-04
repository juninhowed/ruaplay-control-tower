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
import { ShieldCheck, Lock, Play, Files, Monitor, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading, TabButtons, DemoModal, KPI, Status } from "./shared";
import { chartData, fieldPhoto } from "./demo-data";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { useDemo } from "./demo-state";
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
