import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  CalendarDays,
  Download,
  FileSpreadsheet,
  FilterX,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoModal, PageHeading, TabButtons } from "./shared";
import { hubs } from "./network-data";
import {
  defaultReportFilters,
  dateLabel,
  filterReportFacts,
  reportAgents,
  reportCampaigns,
  reportTabs,
  reportToday,
  shiftDate,
  type ReportFilters,
} from "./reports-data";
import {
  CampaignReport,
  FinanceReport,
  OperationReport,
  StockReport,
  TeamReport,
  TVReport,
} from "./report-sections";

export function ReportsPage() {
  const [tab, setTab] = useState("Operação");
  const [filters, setFilters] = useState<ReportFilters>(defaultReportFilters);
  const [compare, setCompare] = useState(true);
  const [loading, setLoading] = useState(true);
  const [exportType, setExportType] = useState("");
  useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 320);
    return () => window.clearTimeout(timer);
  }, [filters, tab]);
  const rows = filterReportFacts(filters);
  const previous = filterReportFacts(filters, true);
  function update<K extends keyof ReportFilters>(key: K, value: ReportFilters[K]) {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      ...(key === "period" ? { day: "", hour: null } : {}),
    }));
  }
  function select(key: "hubId" | "campaign" | "agentId" | "day", value: string) {
    setFilters((prev) => ({
      ...prev,
      [key]: prev[key] === value ? "" : value,
      ...(key === "day" ? { hour: null } : {}),
    }));
  }
  function selectHour(date: string, hour: number) {
    setFilters((prev) => ({
      ...prev,
      day: date,
      hour: prev.day === date && prev.hour === hour ? null : hour,
    }));
  }
  const active = [
    { key: "campaign" as const, label: filters.campaign },
    { key: "hubId" as const, label: hubs.find((h) => h.id === filters.hubId)?.name ?? "" },
    {
      key: "agentId" as const,
      label: reportAgents.find((a) => a.id === filters.agentId)?.name ?? "",
    },
    {
      key: "day" as const,
      label: filters.day
        ? `${dateLabel(filters.day)}${filters.hour !== null ? ` • ${filters.hour}h` : ""}`
        : "",
    },
  ].filter((f) => f.label);
  const props = { rows, previous, filters, compare, select, selectHour };
  return (
    <>
      <PageHeading
        eyebrow="INTELIGÊNCIA DA OPERAÇÃO"
        title="Relatórios e BI"
        description="Mercadão dos Celulares • Curitiba e região"
      >
        <Button variant="outline" onClick={() => setExportType("PDF")}>
          <Download />
          Exportar PDF
        </Button>
        <Button onClick={() => setExportType("Excel")}>
          <FileSpreadsheet />
          Exportar Excel
        </Button>
      </PageHeading>
      <TabButtons items={reportTabs} value={tab} onChange={setTab} />
      <section aria-label="Filtros dos relatórios" className="mb-5 border-b pb-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium">
            <SlidersHorizontal className="size-3.5 text-muted-foreground" />
            Filtros
            <span className="ml-2 text-[10px] font-normal text-muted-foreground">
              {dateLabel(shiftDate(reportToday, 1 - filters.period))} – {dateLabel(reportToday)}{" "}
              2026
            </span>
          </div>
          <span className="text-[9px] text-muted-foreground">Histórico demonstrativo</span>
        </div>
        <div className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1.2fr_1.2fr_1fr_auto]">
          <label>
            Período
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-3 top-3 size-3.5 text-muted-foreground" />
              <select
                className="h-10 py-1 pl-9 text-xs"
                aria-label="Período"
                value={filters.period}
                onChange={(e) => update("period", Number(e.target.value))}
              >
                <option value={1}>Hoje, 26 nov.</option>
                <option value={7}>Últimos 7 dias</option>
                <option value={30}>Últimos 30 dias</option>
              </select>
            </div>
          </label>
          <label>
            Campanha
            <select
              className="h-10 py-1 text-xs"
              aria-label="Campanha"
              value={filters.campaign}
              onChange={(e) => update("campaign", e.target.value)}
            >
              <option value="">Todas as campanhas</option>
              {reportCampaigns.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Ponto / sinaleiro
            <select
              className="h-10 py-1 text-xs"
              aria-label="Ponto / sinaleiro"
              value={filters.hubId}
              onChange={(e) => update("hubId", e.target.value)}
            >
              <option value="">Todos os pontos</option>
              {hubs.map((h) => (
                <option value={h.id} key={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Agente
            <select
              className="h-10 py-1 text-xs"
              aria-label="Agente"
              value={filters.agentId}
              onChange={(e) => update("agentId", e.target.value)}
            >
              <option value="">Todos os agentes</option>
              {reportAgents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <Button
            variant="outline"
            className={`h-10 whitespace-normal text-left text-[10px] sm:col-span-2 xl:col-span-1 ${compare ? "border-primary bg-accent text-primary" : ""}`}
            aria-pressed={compare}
            onClick={() => setCompare(!compare)}
          >
            <ArrowLeftRight className="size-3.5 shrink-0" />
            <span>
              Comparar com
              <br />
              período anterior
            </span>
          </Button>
        </div>
        {!!active.length && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {active.map((f) => (
              <Button
                variant="secondary"
                size="sm"
                key={f.key}
                className="h-auto min-h-7 whitespace-normal text-[10px]"
                aria-label={`Remover filtro ${f.label}`}
                onClick={() => select(f.key, filters[f.key])}
              >
                {f.label}
                <X className="size-3 shrink-0" />
              </Button>
            ))}
            <Button
              variant="ghost"
              size="sm"
              className="text-[10px] text-muted-foreground"
              onClick={() => setFilters(defaultReportFilters)}
            >
              <FilterX className="size-3" />
              Limpar filtros
            </Button>
          </div>
        )}
        {compare && (
          <p className="mt-3 text-[10px] text-muted-foreground">
            Comparação: {dateLabel(shiftDate(reportToday, 1 - filters.period * 2))} –{" "}
            {dateLabel(shiftDate(reportToday, -filters.period))} 2026
          </p>
        )}
      </section>
      {loading ? (
        <div role="status" aria-label="Carregando relatórios" className="space-y-5">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="h-40 animate-pulse rounded-md bg-muted" />
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-72 animate-pulse rounded-md bg-muted" />
            ))}
          </div>
        </div>
      ) : !rows.length ? (
        <div
          className="flex min-h-80 flex-col items-center justify-center gap-3 text-center"
          role="status"
        >
          <FilterX className="size-8 text-muted-foreground" />
          <h2 className="text-base font-semibold">Nenhum resultado para esta combinação</h2>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            Não encontramos registros no período e nos pontos selecionados. Tente outra campanha ou
            remova os filtros.
          </p>
          <Button variant="outline" onClick={() => setFilters(defaultReportFilters)}>
            Limpar filtros
          </Button>
        </div>
      ) : tab === "Operação" ? (
        <OperationReport {...props} />
      ) : tab === "Campanhas" ? (
        <CampaignReport {...props} />
      ) : tab === "Estoque" ? (
        <StockReport {...props} />
      ) : tab === "Equipe" ? (
        <TeamReport {...props} />
      ) : tab === "TVs (Proof of Play)" ? (
        <TVReport {...props} />
      ) : (
        <FinanceReport {...props} />
      )}
      <p className="mt-6 border-t pt-4 text-[10px] text-muted-foreground">
        Dados fictícios • Histórico de análise independente dos registros do dia • Nenhum dado real
        de localização é coletado.
      </p>
      <DemoModal
        title={`Exportação ${exportType}`}
        open={!!exportType}
        onClose={() => setExportType("")}
      >
        <div className="flex items-center gap-3 text-primary">
          <FileSpreadsheet />
          <p>Prévia de {tab} preparada.</p>
        </div>
        <p className="text-sm text-muted-foreground">
          Exportação demonstrativa com {rows.length} registros e os filtros selecionados. Nenhum
          arquivo {exportType} real foi gerado.
        </p>
        <Button onClick={() => setExportType("")}>Concluir</Button>
      </DemoModal>
    </>
  );
}
