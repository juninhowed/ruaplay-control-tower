import { useState } from "react";
import {
  ArrowRight,
  Bike,
  Clock3,
  Files,
  Monitor,
  Receipt,
  Route,
  TrendingUp,
  TriangleAlert,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ReportChart,
  ReportHeatmap,
  ReportMap,
  ReportPanel,
  Sparkline,
  GoalProgress,
  Change,
} from "./report-widgets";
import {
  dailySeries,
  dateLabel,
  groupReport,
  money,
  number,
  summarize,
  variation,
  type ReportFact,
  type ReportFilters,
} from "./reports-data";

type Props = {
  rows: ReportFact[];
  previous: ReportFact[];
  filters: ReportFilters;
  compare: boolean;
  select: (key: "hubId" | "campaign" | "agentId" | "day", value: string) => void;
  selectHour: (date: string, hour: number) => void;
};
const shortPoint = (label: string) =>
  label.replace("Fazenda Rio Grande • ", "").replace("Shopping ", "");
function FilterChoices({
  data,
  onSelect,
  selected = "",
}: {
  data: { id: string; label: string }[];
  onSelect: (id: string) => void;
  selected?: string;
}) {
  return (
    <div className="flex flex-wrap gap-1 border-t px-4 py-2">
      {data.map((r) => (
        <Button
          key={r.id}
          variant="ghost"
          size="sm"
          className={`h-auto min-h-7 whitespace-normal px-2 text-[10px] ${selected === r.id ? "tab-active" : "text-muted-foreground"}`}
          onClick={() => onSelect(r.id)}
          aria-pressed={selected === r.id}
        >
          {shortPoint(r.label)}
        </Button>
      ))}
    </div>
  );
}
function Avatar({ name, photo }: { name: string; photo: string }) {
  return photo ? (
    <img src={photo} alt={name} className="avatar size-8" />
  ) : (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-primary">
      {name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")}
    </span>
  );
}
export function PromoterRanking({
  rows,
  previous,
  filters,
  select,
  expanded = false,
}: Pick<Props, "rows" | "previous" | "filters" | "select"> & { expanded?: boolean }) {
  const [showAll, setShowAll] = useState(expanded);
  const ranked = groupReport(rows, previous, "promoterId").sort((a, b) => b.leaflets - a.leaflets);
  return (
    <ReportPanel title="Ranking de promotores" note="Realizado × meta do período">
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>POS.</th>
              <th>PROMOTOR</th>
              <th>META × REALIZADO</th>
              <th>EVOLUÇÃO</th>
              <th>DESEMPENHO</th>
            </tr>
          </thead>
          <tbody>
            {ranked.slice(0, showAll ? ranked.length : 5).map((r, i) => (
              <tr key={r.id}>
                <td>
                  <span className={i < 3 ? "font-bold text-primary" : "text-muted-foreground"}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </td>
                <td>
                  <Button
                    variant="ghost"
                    className="h-auto gap-2 p-0 text-xs"
                    onClick={() => select("agentId", r.id)}
                    aria-pressed={filters.agentId === r.id}
                  >
                    <Avatar name={r.label} photo={r.photo} />
                    {r.label}
                  </Button>
                </td>
                <td>
                  <GoalProgress value={r.leaflets} goal={r.goal} />
                </td>
                <td>
                  <Sparkline
                    values={dailySeries(
                      rows.filter((f) => f.promoterId === r.id),
                      [],
                      filters.period,
                    )
                      .slice(-7)
                      .map((f) => f.leaflets)}
                  />
                </td>
                <td>
                  {r.leaflets < r.goal * 0.85 ? (
                    <span className="status status-pause">Abaixo da meta</span>
                  ) : i < 3 ? (
                    <span className="status bg-accent text-primary">
                      <Trophy className="size-3" />
                      Top 3
                    </span>
                  ) : (
                    <span className="text-[10px] text-muted-foreground">Dentro da meta</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {ranked.length > 5 && (
        <div className="flex justify-center border-t py-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "Mostrar menos" : `Ver ${ranked.length} promotores`}
          </Button>
        </div>
      )}
    </ReportPanel>
  );
}
export function OperationReport(props: Props) {
  const { rows, previous, filters, compare, select, selectHour } = props;
  const total = summarize(rows);
  const prior = summarize(previous);
  const daily = dailySeries(rows, previous, filters.period);
  const points = groupReport(rows, previous, "hubId");
  const couriers = groupReport(rows, previous, "courierId").sort(
    (a, b) => b.deliveries - a.deliveries,
  );
  const latest = rows
    .map((r) => r.date)
    .sort()
    .at(-1);
  const previousLatest = previous
    .map((r) => r.date)
    .sort()
    .at(-1);
  const online = rows.filter((r) => r.date === latest && r.outageMinutes < 60).length;
  const priorOnline = previous.filter(
    (r) => r.date === previousLatest && r.outageMinutes < 60,
  ).length;
  const kpis = [
    {
      label: "Panfletos distribuídos",
      value: number(total.leaflets),
      current: total.leaflets,
      previous: prior.leaflets,
      values: daily.map((d) => d.leaflets),
      icon: Files,
    },
    {
      label: "Km rodados",
      value: number(total.km, 1),
      current: total.km,
      previous: prior.km,
      values: daily.map((d) => d.km),
      icon: Route,
    },
    {
      label: "Entregas concluídas",
      value: number(total.deliveries),
      current: total.deliveries,
      previous: prior.deliveries,
      values: daily.map((d) => d.deliveries),
      icon: Bike,
    },
    {
      label: "Pontualidade",
      value: `${number(total.punctuality, 1)}%`,
      current: total.punctuality,
      previous: prior.punctuality,
      values: daily.map((d) => d.punctuality),
      icon: Clock3,
    },
    {
      label: "Custo por panfleto",
      value: money(total.costPerLeaflet),
      current: total.costPerLeaflet,
      previous: prior.costPerLeaflet,
      values: daily.map((d) => d.costPerLeaflet),
      lower: true,
      icon: Receipt,
    },
    {
      label: "TVs online",
      value: `${online}/${new Set(rows.map((r) => r.hubId)).size}`,
      current: online,
      previous: priorOnline,
      values: daily.map(
        (d) => rows.filter((r) => r.date === d.date && r.outageMinutes < 60).length,
      ),
      icon: Monitor,
    },
  ];
  const lowPoint = [...points].sort(
    (a, b) => variation(a.stay, a.previousStay) - variation(b.stay, b.previousStay),
  )[0];
  const leader = couriers[0];
  const outages = points.reduce((n, p) => n + p.outages, 0);
  const insightRows = [
    {
      icon: TriangleAlert,
      warning: true,
      title: lowPoint
        ? `${shortPoint(lowPoint.label)}: ${number(lowPoint.stay, 1)} h de permanência`
        : "Permanência em análise",
      note: lowPoint
        ? `${number(Math.abs(variation(lowPoint.stay, lowPoint.previousStay)), 1)}% ${lowPoint.stay < lowPoint.previousStay ? "abaixo" : "acima"} do período anterior.`
        : "",
      action: () => lowPoint && select("hubId", lowPoint.id),
    },
    {
      icon: Trophy,
      title: `${leader?.label.split(" ")[0] ?? "Equipe"} lidera as entregas`,
      note: `${number(leader?.deliveries ?? 0)} concluídas • ${number(leader?.punctuality ?? 0, 1)}% no prazo.`,
      action: () => leader && select("agentId", leader.id),
    },
    {
      icon: Monitor,
      warning: outages > 0,
      title: outages ? `${outages} interrupções acima de 1 h` : "TVs sem interrupções longas",
      note: `${points.filter((p) => p.outages > 0).length} telas afetadas no período selecionado.`,
      action: () => {
        const p = points.find((p) => p.outages > 0);
        if (p) select("hubId", p.id);
      },
    },
  ];
  const stages = [
    { label: "Publicadas", value: total.published },
    { label: "Aceitas", value: total.accepted },
    { label: "Iniciadas", value: total.started },
    { label: "Concluídas", value: total.completed },
  ];
  const goal = total.goal / Math.max(1, daily.length);
  return (
    <div className="space-y-5 report-enter">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {kpis.map((k) => (
          <article key={k.label} className="panel p-4">
            <div className="flex min-h-8 items-start justify-between gap-2">
              <span className="text-[10px] font-medium text-muted-foreground">{k.label}</span>
              <k.icon className="size-3.5 shrink-0 text-muted-foreground" />
            </div>
            <strong
              className="mt-1 block whitespace-nowrap text-2xl font-semibold"
              data-testid={k.label === "Panfletos distribuídos" ? "report-leaflets" : undefined}
            >
              {k.value}
            </strong>
            <div className="mt-2 flex items-center justify-between gap-1">
              <div>
                <Change
                  current={k.current}
                  previous={k.previous}
                  lowerIsBetter={k.lower ?? false}
                />
                <span className="block text-[8px] text-muted-foreground">vs. período anterior</span>
              </div>
              <div className="hidden 2xl:block">
                <Sparkline values={k.values.slice(-7)} negative={k.lower ?? false} />
              </div>
            </div>
            <div className="mt-2 2xl:hidden">
              <Sparkline values={k.values.slice(-7)} negative={k.lower ?? false} />
            </div>
          </article>
        ))}
      </div>
      <section>
        <div className="mb-3 flex items-center gap-2">
          <TrendingUp className="size-4 text-primary" />
          <h2 className="text-xs font-semibold">
            Destaques {filters.period === 7 ? "da semana" : "do período"}
          </h2>
          <span className="ml-auto text-[9px] text-muted-foreground">
            Atualizado em {dateLabel(latest ?? "2026-11-26")}
          </span>
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          {insightRows.map((insight) => (
            <article
              key={insight.title}
              className="flex items-start gap-3 rounded-md border bg-card p-4"
            >
              <insight.icon
                className={`mt-0.5 size-4 shrink-0 ${insight.warning ? "text-warning" : "text-primary"}`}
              />
              <div className="min-w-0 flex-1">
                <h3 className="text-[11px] font-semibold">{insight.title}</h3>
                <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">
                  {insight.note}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="size-6 shrink-0"
                title="Detalhar destaque"
                aria-label={`Detalhar: ${insight.title}`}
                onClick={insight.action}
              >
                <ArrowRight className="size-3" />
              </Button>
            </article>
          ))}
        </div>
      </section>
      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <ReportPanel
          title="Panfletos distribuídos por dia"
          note={`${number(total.leaflets)} no período`}
        >
          <ReportChart
            data={daily}
            series={[{ key: "leaflets", label: "Panfletos distribuídos" }]}
            area
            compare={compare}
            goal={goal}
            unit="un."
            onSelect={(r) => r.date && select("day", r.date)}
          />
          <FilterChoices
            data={daily.map((d) => ({ id: d.date, label: d.label }))}
            selected={filters.day}
            onSelect={(date) => select("day", date)}
          />
        </ReportPanel>
        <ReportPanel title="Rendimento por dia e horário" note="Panfletos distribuídos">
          <ReportHeatmap rows={rows} onSelect={selectHour} />
        </ReportPanel>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <ReportPanel title="Distribuição por ponto" note={`${points.length} pontos no período`}>
          <ReportMap
            points={points}
            selected={filters.hubId}
            onSelect={(id) => select("hubId", id)}
          />
        </ReportPanel>
        <ReportPanel title="Funil de rotas" note="Conversão entre etapas">
          <div className="space-y-3 p-5">
            {stages.map((s, i) => (
              <div key={s.label}>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span>{s.label}</span>
                  <strong>{number(s.value)}</strong>
                </div>
                <progress
                  className="report-progress !h-6"
                  value={s.value}
                  max={Math.max(1, total.published)}
                  aria-label={s.label}
                />
                {i < 3 && (
                  <p className="mt-1 text-right text-[9px] text-muted-foreground">
                    ↓ {number(((stages[i + 1]?.value ?? 0) / Math.max(1, s.value)) * 100, 1)}%
                    avançaram
                  </p>
                )}
              </div>
            ))}
          </div>
        </ReportPanel>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <ReportPanel title="Entregas por motoboy" note="Concluídas e canceladas">
          <ReportChart
            data={couriers.map((r) => ({
              ...r,
              label: r.label.split(" ")[0] ?? r.label,
              goal: r.deliveries,
              previous:
                groupReport(previous, [], "courierId").find((p) => p.id === r.id)?.ontime ?? 0,
            }))}
            series={[
              { key: "ontime", label: "No prazo", stack: "deliveries" },
              { key: "late", label: "Atrasadas", tone: "warning", stack: "deliveries" },
              { key: "cancelled", label: "Canceladas", tone: "muted", stack: "deliveries" },
            ]}
            unit="entregas"
            onSelect={(r) => r.id && select("agentId", r.id)}
          />
          <FilterChoices
            data={couriers}
            selected={filters.agentId}
            onSelect={(id) => select("agentId", id)}
          />
        </ReportPanel>
        <ReportPanel title="Permanência por ponto (horas)" note="Média diária • meta 7 h">
          <ReportChart
            data={points.map((r) => ({ ...r, label: shortPoint(r.label), goal: 7 }))}
            series={[{ key: "stay", label: "Permanência média" }]}
            compare={compare}
            previousKey="previousStay"
            goal={7}
            unit="h"
            selected={filters.hubId}
            onSelect={(r) => r.id && select("hubId", r.id)}
          />
          <FilterChoices
            data={points}
            selected={filters.hubId}
            onSelect={(id) => select("hubId", id)}
          />
        </ReportPanel>
      </div>
      <PromoterRanking {...props} />
    </div>
  );
}

function CampaignTable({ rows, previous, filters, select }: Props) {
  const campaigns = groupReport(rows, previous, "campaign");
  return (
    <ReportPanel title="Resultados das campanhas" note={`${campaigns.length} campanhas`}>
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>CAMPANHA</th>
              <th>CUSTO</th>
              <th>META × REALIZADO</th>
              <th>ROI ESTIMADO</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((c) => (
              <tr key={c.id}>
                <td>
                  <Button
                    variant="ghost"
                    className="h-auto p-0 text-xs"
                    aria-pressed={filters.campaign === c.id}
                    onClick={() => select("campaign", c.id)}
                  >
                    {c.label}
                  </Button>
                </td>
                <td>{money(c.cost)}</td>
                <td>
                  <GoalProgress value={c.leaflets} goal={c.goal} />
                </td>
                <td className="font-semibold text-primary">{number(c.roi, 1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ReportPanel>
  );
}
export function CampaignReport(props: Props) {
  const { rows, previous, filters, select, compare } = props;
  const campaigns = groupReport(rows, previous, "campaign").map((c, i) => ({
    ...c,
    label: `Campanha ${i + 1}`,
  }));
  return (
    <div className="grid gap-5 lg:grid-cols-2 report-enter">
      <ReportPanel title="Custo × resultado por campanha" note="Receita atribuída estimada">
        <ReportChart
          data={campaigns}
          series={[
            { key: "cost", label: "Custo", tone: "muted" },
            { key: "revenue", label: "Receita atribuída" },
          ]}
          previousKey="previousCost"
          goalKey="budget"
          unit="R$"
          onSelect={(r) => r.id && select("campaign", r.id)}
        />
        <FilterChoices
          data={groupReport(rows, previous, "campaign")}
          selected={filters.campaign}
          onSelect={(id) => select("campaign", id)}
        />
      </ReportPanel>
      <ReportPanel title="Panfletos × meta" note="Meta do período">
        <ReportChart
          data={campaigns}
          series={[
            { key: "leaflets", label: "Realizado" },
            { key: "goal", label: "Meta", tone: "muted" },
          ]}
          unit="un."
          onSelect={(r) => r.id && select("campaign", r.id)}
        />
      </ReportPanel>
      <ReportPanel title="ROI por campanha" note="(Receita atribuída − custo) / custo">
        <ReportChart
          data={campaigns}
          series={[{ key: "roi", label: "ROI estimado" }]}
          compare={compare}
          previousKey="previousROI"
          goalKey="roiGoal"
          unit="%"
          onSelect={(r) => r.id && select("campaign", r.id)}
        />
      </ReportPanel>
      <CampaignTable {...props} />
    </div>
  );
}
export function StockReport({ rows, previous, filters, select, compare }: Props) {
  const daily = dailySeries(rows, previous, filters.period);
  const points = groupReport(rows, previous, "hubId");
  const divergent = points.filter((p) => p.divergence > 0);
  return (
    <div className="grid gap-5 lg:grid-cols-2 report-enter">
      <ReportPanel title="Consumo de material por dia" note="Distribuição confirmada">
        <ReportChart
          data={daily}
          series={[{ key: "leaflets", label: "Panfletos consumidos" }]}
          area
          compare={compare}
          unit="un."
          onSelect={(r) => r.date && select("day", r.date)}
        />
      </ReportPanel>
      <ReportPanel title="Saldo por ponto" note="Saldo ao final do último dia">
        <ReportChart
          data={points.map((p) => ({
            ...p,
            label: shortPoint(p.label),
            previous: groupReport(previous, [], "hubId").find((r) => r.id === p.id)?.stock ?? 0,
          }))}
          series={[{ key: "stock", label: "Saldo disponível" }]}
          goalKey="minimum"
          unit="un."
          onSelect={(r) => r.id && select("hubId", r.id)}
        />
      </ReportPanel>
      <ReportPanel title="Divergências de material" note="Pendências de conferência">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>PONTO</th>
                <th>QUANTIDADE</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {divergent.slice(0, 6).map((p) => (
                <tr key={p.id}>
                  <td>
                    <Button
                      variant="ghost"
                      className="h-auto p-0 text-xs"
                      onClick={() => select("hubId", p.id)}
                    >
                      {shortPoint(p.label)}
                    </Button>
                  </td>
                  <td className="font-semibold text-destructive">−{number(p.divergence)} un.</td>
                  <td>
                    <span className="status status-alert">Em conferência</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!divergent.length && <p className="empty-note">Nenhuma divergência neste período.</p>}
      </ReportPanel>
      <ReportPanel title="Reposições pendentes" note="Solicitações do período">
        <div className="divide-y">
          {points
            .filter((p) => p.pending > 0)
            .map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div>
                  <Button
                    variant="ghost"
                    className="h-auto p-0 text-xs"
                    onClick={() => select("hubId", p.id)}
                  >
                    {shortPoint(p.label)}
                  </Button>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {p.pending} solicitações em aberto
                  </p>
                </div>
                <span className="status status-pause">Pendente</span>
              </div>
            ))}
        </div>
        {!points.some((p) => p.pending > 0) && (
          <p className="empty-note">Nenhuma reposição pendente.</p>
        )}
      </ReportPanel>
    </div>
  );
}
export function TeamReport(props: Props) {
  const { rows, previous, filters, select, compare } = props;
  const promoters = groupReport(rows, previous, "promoterId");
  const couriers = groupReport(rows, previous, "courierId");
  const daily = dailySeries(rows, previous, filters.period);
  return (
    <div className="space-y-5 report-enter">
      <div className="grid gap-5 lg:grid-cols-3">
        <ReportPanel title="Pontualidade da equipe" note="Entregas no prazo">
          <ReportChart
            data={couriers.map((p) => ({
              ...p,
              label: p.label.split(" ")[0] ?? p.label,
              goal: 95,
              previous:
                groupReport(previous, [], "courierId").find((r) => r.id === p.id)?.punctuality ?? 0,
            }))}
            series={[{ key: "punctuality", label: "Pontualidade" }]}
            goal={95}
            compare={compare}
            unit="%"
            onSelect={(r) => r.id && select("agentId", r.id)}
          />
        </ReportPanel>
        <ReportPanel title="Faltas por dia" note={`${summarize(rows).absence} faltas registradas`}>
          <ReportChart
            data={daily}
            previousKey="previousAbsence"
            series={[{ key: "absence", label: "Faltas", tone: "warning" }]}
            goalKey="absenceGoal"
            onSelect={(r) => r.date && select("day", r.date)}
          />
        </ReportPanel>
        <ReportPanel title="Horas trabalhadas" note="Promotores no período">
          <ReportChart
            data={promoters.map((p) => ({
              ...p,
              label: p.label.split(" ")[0] ?? p.label,
              previous:
                groupReport(previous, [], "promoterId").find((r) => r.id === p.id)?.hours ?? 0,
            }))}
            series={[{ key: "hours", label: "Horas trabalhadas" }]}
            goalKey="hoursGoal"
            unit="h"
            onSelect={(r) => r.id && select("agentId", r.id)}
          />
        </ReportPanel>
      </div>
      <PromoterRanking {...props} expanded />
    </div>
  );
}
export function TVReport({ rows, previous, filters, select, selectHour, compare }: Props) {
  const campaigns = groupReport(rows, previous, "campaign");
  const points = groupReport(rows, previous, "hubId");
  return (
    <div className="grid gap-5 lg:grid-cols-2 report-enter">
      <ReportPanel title="Exibições por anúncio" note="Proof of Play • histórico simulado">
        <ReportChart
          data={campaigns.map((c, i) => ({
            ...c,
            label: `Anúncio ${i + 1}`,
            previous: groupReport(previous, [], "campaign").find((p) => p.id === c.id)?.plays ?? 0,
          }))}
          series={[{ key: "plays", label: "Exibições verificadas" }]}
          compare={compare}
          goalKey="playsGoal"
          unit="plays"
          onSelect={(r) => r.id && select("campaign", r.id)}
        />
        <FilterChoices
          data={campaigns}
          selected={filters.campaign}
          onSelect={(id) => select("campaign", id)}
        />
      </ReportPanel>
      <ReportPanel title="Exibições por horário" note="Dia da semana × hora">
        <ReportHeatmap rows={rows} metric="plays" onSelect={selectHour} />
      </ReportPanel>
      <ReportPanel title="Uptime por TV" note="Meta de disponibilidade: 99%">
        <ReportChart
          data={points.map((p) => ({
            ...p,
            label: shortPoint(p.label),
            goal: 99,
            previous: groupReport(previous, [], "hubId").find((r) => r.id === p.id)?.uptime ?? 0,
          }))}
          series={[{ key: "uptime", label: "Disponibilidade" }]}
          goal={99}
          compare={compare}
          unit="%"
          onSelect={(r) => r.id && select("hubId", r.id)}
        />
      </ReportPanel>
      <ReportPanel title="TVs com problemas" note="Interrupções e uptime abaixo da meta">
        <div className="divide-y">
          {points
            .filter((p) => p.uptime < 99)
            .map((p) => (
              <div key={p.id} className="flex items-start justify-between gap-3 p-4">
                <div className="flex gap-3">
                  <Monitor className="mt-1 size-4 text-warning" />
                  <div>
                    <Button
                      variant="ghost"
                      className="h-auto p-0 text-xs"
                      onClick={() => select("hubId", p.id)}
                    >
                      TV {shortPoint(p.label)}
                    </Button>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {p.outages} interrupções acima de 1 h • {number(p.uptime, 1)}% online
                    </p>
                  </div>
                </div>
                <span className="status status-pause">Revisar conexão</span>
              </div>
            ))}
        </div>
        {!points.some((p) => p.uptime < 99) && (
          <p className="empty-note">Todas as telas atingiram a meta de disponibilidade.</p>
        )}
      </ReportPanel>
    </div>
  );
}
export function FinanceReport({ rows, previous, filters, select, compare }: Props) {
  const daily = dailySeries(rows, previous, filters.period);
  const campaigns = groupReport(rows, previous, "campaign");
  const promoters = groupReport(rows, previous, "promoterId");
  const total = summarize(rows);
  return (
    <div className="space-y-5 report-enter">
      <div className="flex flex-wrap items-center justify-between gap-3 border-y py-5">
        <div>
          <p className="text-xs text-muted-foreground">Total previsto a pagar</p>
          <strong className="mt-1 block text-3xl font-semibold">{money(total.cost)}</strong>
        </div>
        <span className="status bg-accent text-primary">
          <Receipt className="size-3" />
          Prévia do período
        </span>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <ReportPanel title="Valores a pagar por dia" note="Custos operacionais estimados">
          <ReportChart
            data={daily}
            series={[{ key: "cost", label: "Valor previsto" }]}
            area
            compare={compare}
            previousKey="previousCost"
            goalKey="budget"
            unit="R$"
            onSelect={(r) => r.date && select("day", r.date)}
          />
        </ReportPanel>
        <ReportPanel title="Custo por campanha" note="Material, equipe e logística">
          <ReportChart
            data={campaigns.map((c, i) => ({
              ...c,
              label: `Campanha ${i + 1}`,
              previous: groupReport(previous, [], "campaign").find((p) => p.id === c.id)?.cost ?? 0,
            }))}
            series={[{ key: "cost", label: "Custo total" }]}
            goalKey="budget"
            unit="R$"
            onSelect={(r) => r.id && select("campaign", r.id)}
          />
          <FilterChoices
            data={campaigns}
            selected={filters.campaign}
            onSelect={(id) => select("campaign", id)}
          />
        </ReportPanel>
        <div className="min-w-0 lg:col-span-2">
          <ReportPanel title="Descontos por divergência" note="Estimativa • sujeita à conferência">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>PROMOTOR</th>
                    <th>MATERIAL EM CONFERÊNCIA</th>
                    <th>VALOR ESTIMADO</th>
                    <th>SITUAÇÃO</th>
                  </tr>
                </thead>
                <tbody>
                  {promoters
                    .filter((p) => p.divergence > 0)
                    .map((p) => (
                      <tr key={p.id}>
                        <td>
                          <Button
                            variant="ghost"
                            className="h-auto p-0 text-xs"
                            onClick={() => select("agentId", p.id)}
                          >
                            {p.label}
                          </Button>
                        </td>
                        <td>{number(p.divergence)} panfletos</td>
                        <td className="font-semibold text-destructive">{money(p.discount)}</td>
                        <td>
                          <span className="status status-pause">Aguardando conferência</span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            {!promoters.some((p) => p.divergence > 0) && (
              <p className="empty-note">Nenhum desconto estimado neste período.</p>
            )}
          </ReportPanel>
        </div>
      </div>
    </div>
  );
}
