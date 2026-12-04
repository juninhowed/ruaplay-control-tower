import { useEffect, useState, type ReactNode } from "react";
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowDownRight, ArrowUpRight, MapPin, Minus, Plus } from "lucide-react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { Button } from "@/components/ui/button";
import { hubs } from "./network-data";
import { heatmapValues, number, reportHours, variation, type ReportFact } from "./reports-data";

export function ReportPanel({
  title,
  note,
  children,
  className = "",
}: {
  title: string;
  note?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel min-w-0 ${className}`}>
      <div className="panel-head">
        <h2 className="panel-title">{title}</h2>
        {note && <span className="text-right text-[10px] text-muted-foreground">{note}</span>}
      </div>
      {children}
    </section>
  );
}
export function Sparkline({ values, negative = false }: { values: number[]; negative?: boolean }) {
  const max = Math.max(1, ...values);
  const min = Math.min(0, ...values);
  const plotted = values.length === 1 ? [values[0] ?? 0, values[0] ?? 0] : values;
  const points = plotted
    .map(
      (v, i) =>
        `${(i * 100) / Math.max(1, plotted.length - 1)},${29 - ((v - min) / (max - min)) * 25}`,
    )
    .join(" ");
  return (
    <svg
      viewBox="0 0 100 32"
      className={`h-8 w-24 shrink-0 ${negative ? "text-muted-foreground" : "text-primary"}`}
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function Change({
  current,
  previous,
  lowerIsBetter = false,
}: {
  current: number;
  previous: number;
  lowerIsBetter?: boolean;
}) {
  const change = variation(current, previous);
  const good = lowerIsBetter ? change <= 0 : change >= 0;
  const Icon = change < 0 ? ArrowDownRight : ArrowUpRight;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[10px] font-medium ${good ? "text-success" : "text-destructive"}`}
    >
      <Icon className="size-3" />
      {change > 0 ? "+" : ""}
      {number(change, 1)}%
    </span>
  );
}
export function GoalProgress({ value, goal }: { value: number; goal: number }) {
  const percent = goal ? (value / goal) * 100 : 0;
  return (
    <div className="min-w-28">
      <div className="mb-1.5 flex items-center justify-between gap-3 text-[10px]">
        <span>
          {number(value)} <span className="text-muted-foreground">/ {number(goal)}</span>
        </span>
        <strong className={percent < 85 ? "text-warning" : "text-primary"}>
          {number(percent)}%
        </strong>
      </div>
      <progress
        className="report-progress"
        max={100}
        value={Math.min(100, percent)}
        aria-label="Atingimento da meta"
      />
    </div>
  );
}
export type ReportChartRow = {
  label: string;
  id?: string;
  date?: string;
  [key: string]: string | number | undefined;
};
type Series = {
  key: string;
  label: string;
  tone?: "primary" | "warning" | "muted";
  stack?: string;
};
const toneColor = {
  primary: "var(--primary)",
  warning: "var(--warning)",
  muted: "var(--report-neutral)",
};
function RichTooltip({
  active,
  payload,
  label,
  metric,
  unit,
  goalKey,
  previousKey,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number; color?: string; payload?: ReportChartRow }[];
  label?: string | number;
  metric: string;
  unit: string;
  goalKey: string;
  previousKey: string;
}) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  const current = Number(row[metric] ?? 0);
  const previous = Number(row[previousKey] ?? 0);
  const goal = Number(row[goalKey] ?? 0);
  return (
    <div className="report-tooltip">
      <strong className="mb-3 block text-xs">{row["tooltipLabel"] ?? label}</strong>
      {payload
        ?.filter((p) => p.name !== "Período anterior")
        .map((p) => (
          <div key={p.name} className="mb-1 flex justify-between gap-6 text-xs">
            <span className="text-muted-foreground">{p.name}</span>
            <strong>
              {number(p.value ?? 0, 1)} {unit}
            </strong>
          </div>
        ))}
      <div className="mt-3 grid gap-1 border-t pt-2 text-[10px]">
        <span>
          Meta: <strong>{goal ? `${number(goal, 1)} ${unit}` : "Não se aplica"}</strong>
        </span>
        <span>
          Período anterior: {number(previous, 1)} {unit}
        </span>
        <span>
          Variação:{" "}
          <strong>
            {previous ? `${number(variation(current, previous), 1)}%` : "Sem base anterior"}
          </strong>
        </span>
      </div>
    </div>
  );
}
export function ReportChart({
  data,
  series,
  area = false,
  compare = false,
  goal,
  goalKey = "goal",
  previousKey = "previous",
  unit = "",
  selected = "",
  onSelect,
  height = 240,
}: {
  data: ReportChartRow[];
  series: Series[];
  area?: boolean;
  compare?: boolean;
  goal?: number;
  goalKey?: string;
  previousKey?: string;
  unit?: string;
  selected?: string;
  onSelect?: (row: ReportChartRow) => void;
  height?: number;
}) {
  const metric = series[0]?.key ?? "leaflets";
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(query.matches);
    const handleChange = () => setReducedMotion(query.matches);
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);
  return (
    <>
      <div className="min-w-0 px-2 py-4" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 15, right: 20, bottom: 0, left: 0 }}
            onClick={(state) => {
              const row = state?.activePayload?.[0]?.payload as ReportChartRow | undefined;
              if (row) onSelect?.(row);
            }}
          >
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              minTickGap={16}
            />
            <YAxis
              width={48}
              tickFormatter={(v: number) => (v >= 1000 ? `${number(v / 1000, 1)}k` : number(v, 1))}
              tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "var(--accent)" }}
              content={
                <RichTooltip
                  metric={metric}
                  unit={unit}
                  goalKey={goalKey}
                  previousKey={previousKey}
                />
              }
            />
            {series.map((s) =>
              area ? (
                <Area
                  key={s.key}
                  dataKey={s.key}
                  name={s.label}
                  type="monotone"
                  fill={toneColor[s.tone ?? "primary"]}
                  fillOpacity={0.1}
                  stroke={toneColor[s.tone ?? "primary"]}
                  strokeWidth={2.5}
                  animationDuration={600}
                  isAnimationActive={!reducedMotion}
                />
              ) : (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.label}
                  fill={toneColor[s.tone ?? "primary"]}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={38}
                  {...(s.stack ? { stackId: s.stack } : {})}
                  animationDuration={600}
                  isAnimationActive={!reducedMotion}
                >
                  {data.map((r, i) => (
                    <Cell
                      key={r.id ?? r.date ?? i}
                      opacity={!selected || selected === r.id || selected === r.date ? 1 : 0.3}
                    />
                  ))}
                </Bar>
              ),
            )}
            {compare && (
              <Line
                type="monotone"
                dataKey={previousKey}
                name="Período anterior"
                stroke="var(--report-neutral)"
                strokeDasharray="5 5"
                dot={false}
                strokeWidth={1.8}
                animationDuration={600}
                isAnimationActive={!reducedMotion}
              />
            )}
            {goal !== undefined && (
              <ReferenceLine
                y={goal}
                stroke="var(--muted-foreground)"
                strokeDasharray="3 4"
                label={{
                  value: `Meta ${number(goal, 1)}${unit ? ` ${unit}` : ""}`,
                  position: "insideTopRight",
                  fill: "var(--muted-foreground)",
                  fontSize: 10,
                }}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 pb-4 text-[10px] text-muted-foreground">
        {series.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <i
              className={`size-2 rounded-sm ${s.tone === "warning" ? "bg-warning" : s.tone === "muted" ? "bg-report-neutral" : "bg-primary"}`}
            />
            {s.label}
          </span>
        ))}
        {compare && (
          <span className="inline-flex items-center gap-1.5">
            <i className="w-4 border-t border-dashed border-muted-foreground" />
            Período anterior
          </span>
        )}
      </div>
    </>
  );
}
export function ReportHeatmap({
  rows,
  metric = "leaflets",
  onSelect,
}: {
  rows: ReportFact[];
  metric?: "leaflets" | "plays";
  onSelect: (date: string, hour: number) => void;
}) {
  const data = heatmapValues(rows, metric);
  const max = Math.max(1, ...data.flatMap((d) => d.cells.map((c) => c.value)));
  return (
    <div className="overflow-x-auto p-5">
      <div className="report-heatmap">
        <span />
        {reportHours.map((h) => (
          <span key={h} className="text-center text-[9px] text-muted-foreground">
            {h}h
          </span>
        ))}
        {data.map((day) => (
          <div className="contents" key={day.day}>
            <span className="self-center text-[10px] text-muted-foreground">{day.label}</span>
            {day.cells.map((c) => (
              <Button
                variant="ghost"
                key={c.hour}
                disabled={!c.date}
                className={`report-heat-cell heat-${c.value === 0 ? 0 : Math.max(1, Math.ceil((c.value / max) * 4))}`}
                aria-label={`${day.label}, ${c.hour}h: ${number(c.value)} ${metric === "plays" ? "exibições" : "panfletos"}`}
                title={`${day.label} • ${c.hour}h • ${number(c.value)} ${metric === "plays" ? "exibições" : "panfletos"}`}
                onClick={() => onSelect(c.date, c.hour)}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-end gap-1.5 text-[9px] text-muted-foreground">
        <span>Menor</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <i key={level} className={`size-3 rounded-sm heat-${level}`} />
        ))}
        <span>Maior rendimento</span>
      </div>
    </div>
  );
}
/** Encaixa as posições reais das unidades na área do esquema. */
function spot(hub: { x: number; y: number }) {
  return { x: 385 + (hub.x - 400) * 2.2, y: 70 + (hub.y - 34) * 0.9 };
}
export function ReportMap({
  points,
  onSelect,
  selected,
}: {
  points: { id: string; leaflets: number; goal: number; label: string }[];
  onSelect: (id: string) => void;
  selected: string;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const current = points.find((p) => p.id === hovered);
  return (
    <div className="report-map relative">
      <TransformWrapper minScale={1} maxScale={3} centerOnInit wheel={{ disabled: true }}>
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <TransformComponent wrapperClass="report-map-wrapper" contentClass="report-map-content">
              <svg
                viewBox="80 45 610 365"
                className="size-full"
                role="group"
                aria-label="Mapa de Curitiba, Araucária e Fazenda Rio Grande"
              >
                <path
                  d="M90 110 180 70 285 103 350 68 475 55 530 91 647 152 665 277 586 374 490 398 355 401 234 349 118 290Z"
                  fill="var(--report-map-land)"
                  stroke="var(--border)"
                />
                <g fill="none" stroke="var(--map-road)" strokeWidth="9">
                  <path d="M116 269 220 210 326 156 455 152 484 82" />
                  <path d="M282 224 410 241 499 230 624 294" />
                  <path d="M453 153 500 232 438 351 359 363" />
                  <path d="M282 224 325 157 435 104 580 166" />
                </g>
                <path
                  d="M300 50Q350 120 328 200T375 400"
                  fill="none"
                  stroke="var(--report-neutral)"
                  strokeWidth="2"
                  strokeDasharray="4 6"
                  opacity="0.4"
                />
                <g fill="var(--map-label)" fontSize="10">
                  <text x="100" y="330">
                    ARAUCÁRIA
                  </text>
                  <text x="470" y="65">
                    CURITIBA
                  </text>
                  <text x="362" y="397">
                    FAZENDA RIO GRANDE
                  </text>
                  <text x="320" y="205" fontSize="8">
                    BR-116
                  </text>
                </g>
                {points.map((p) => {
                  const hub = hubs.find((h) => h.id === p.id);
                  if (!hub) return null;
                  const radius =
                    7 + Math.sqrt(p.leaflets / Math.max(1, ...points.map((v) => v.leaflets))) * 13;
                  return (
                    <g
                      key={p.id}
                      className="report-map-point"
                      role="button"
                      tabIndex={0}
                      aria-label={`Filtrar ponto ${p.label}`}
                      onClick={() => onSelect(p.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelect(p.id);
                        }
                      }}
                      onMouseEnter={() => setHovered(p.id)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered(p.id)}
                      onBlur={() => setHovered(null)}
                    >
                      <title>
                        {p.label}: {number(p.leaflets)} panfletos •{" "}
                        {number((p.leaflets / Math.max(1, p.goal)) * 100)}% da meta
                      </title>
                      <circle
                        cx={spot(hub).x}
                        cy={spot(hub).y}
                        r={radius + 4}
                        fill={p.leaflets < p.goal * 0.85 ? "var(--warning)" : "var(--primary)"}
                        opacity="0.13"
                      />
                      <circle
                        cx={spot(hub).x}
                        cy={spot(hub).y}
                        r={radius}
                        fill={p.leaflets < p.goal * 0.85 ? "var(--warning)" : "var(--primary)"}
                        fillOpacity="0.65"
                        stroke={selected === p.id ? "var(--foreground)" : "var(--card)"}
                        strokeWidth="2"
                      />
                      <text
                        x={spot(hub).x}
                        y={spot(hub).y + 3}
                        fill="var(--primary-foreground)"
                        textAnchor="middle"
                        fontSize="8"
                      >
                        {number(p.leaflets / 1000, 1)}k
                      </text>
                    </g>
                  );
                })}
              </svg>
            </TransformComponent>
            <div className="absolute bottom-4 right-4 flex flex-col gap-1">
              <Button
                size="icon"
                variant="outline"
                className="size-7"
                title="Ampliar mapa"
                aria-label="Ampliar mapa"
                onClick={() => zoomIn()}
              >
                <Plus className="size-3" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="size-7"
                title="Reduzir mapa"
                aria-label="Reduzir mapa"
                onClick={() => zoomOut()}
              >
                <Minus className="size-3" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="size-7"
                title="Restaurar mapa"
                aria-label="Restaurar mapa"
                onClick={() => resetTransform()}
              >
                <MapPin className="size-3" />
              </Button>
            </div>
          </>
        )}
      </TransformWrapper>
      <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded border bg-card px-2 py-1 text-[9px] text-muted-foreground">
        <MapPin className="size-3" />
        Curitiba e região • Esquema
      </div>
      {current && (
        <div className="report-tooltip absolute bottom-12 left-4 max-w-56 pointer-events-none">
          <strong className="text-xs">{current.label}</strong>
          <p className="mt-1 text-[11px]">
            {number(current.leaflets)} panfletos •{" "}
            {number((current.leaflets / Math.max(1, current.goal)) * 100)}% da meta
          </p>
        </div>
      )}
      <div className="absolute bottom-3 left-4 flex flex-wrap gap-3 text-[9px] text-muted-foreground">
        <span>
          <i className="mr-1 inline-block size-2 rounded-full bg-primary" />≥ 85% da meta
        </span>
        <span>
          <i className="mr-1 inline-block size-2 rounded-full bg-warning" />
          Abaixo de 85%
        </span>
      </div>
    </div>
  );
}
