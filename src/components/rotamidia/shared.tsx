import type { ReactNode } from "react";
import { Link, type LinkProps } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
const STATUS_KIND: Record<string, string> = {};
(
  [
    [
      "online",
      "Online|Entregue|Aprovada|Aceita|Em dia|Resolvida|Fechado|Presente|Dentro do perímetro|Pago|Recebido|Disponível|Atendida|Concluída|Enviado|Meta atingida",
    ],
    ["route", "Em rota|Em trânsito|Em coleta|Em transporte|Em campo|Em Rota de Áudio|Em Entrega"],
    [
      "pause",
      "Em pausa|Pendente|Aguardando aceite|Aguardando Aceite|Rascunho|Em análise|A vencer|Atraso|Manutenção Solicitada|Em Manutenção",
    ],
    [
      "alert",
      "Vencida|Reprovada|Fora do perímetro|Recusada|Divergência|Estoque baixo|Sem resposta|Aberta|Vencido|Falta|Atrasado|Nova",
    ],
  ] as const
).forEach(([kind, values]) => values.split("|").forEach((v) => (STATUS_KIND[v] = kind)));
export function Status({ value }: { value: string }) {
  return (
    <span className={`status status-${STATUS_KIND[value] ?? "offline"}`}>
      <span className="status-dot" />
      {value}
    </span>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <div className="mb-2 text-xs text-muted-foreground">{eyebrow}</div>}
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="mt-2 text-xs text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}
export function KPI({
  label,
  value,
  change,
  icon,
  warning = false,
  to,
  onClick,
}: {
  label: string;
  value: string;
  change: string;
  icon: ReactNode;
  warning?: boolean;
  /** Área aberta ao clicar no indicador. */
  to?: LinkProps["to"];
  onClick?: () => void;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
        <span className={warning ? "text-warning" : "text-muted-foreground"}>{icon}</span>
      </div>
      <div className="kpi-number">{value}</div>
      <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[10px]">
        <span
          className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap ${warning ? "text-warning" : "text-success"}`}
        >
          <ArrowUpRight className="size-3" />
          {change}
        </span>
        <span className="text-muted-foreground">
          {warning ? "precisam de atenção" : "vs. ontem"}
        </span>
      </div>
    </>
  );
  const action = "panel kpi block w-full text-left transition-colors hover:bg-accent";
  if (to)
    return (
      <Link to={to} className={action}>
        {body}
      </Link>
    );
  if (onClick)
    return (
      <button type="button" className={action} onClick={onClick}>
        {body}
      </button>
    );
  return <div className="panel kpi">{body}</div>;
}
export function DemoModal({
  title,
  description = "",
  open,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className={description ? "" : "sr-only"}>
            {description || title}
          </DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
export function PeriodPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (s: string) => void;
}) {
  return (
    <div className="relative">
      <CalendarDays className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
      <select
        aria-label="Período"
        className="h-9 appearance-none py-1 pl-9 pr-8 text-xs"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option>Hoje, 26 nov.</option>
        <option>Últimos 7 dias</option>
        <option>Últimos 30 dias</option>
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 top-3 size-3 text-muted-foreground" />
    </div>
  );
}
export function TabButtons({
  items,
  value,
  onChange,
}: {
  items: string[];
  value: string;
  onChange: (s: string) => void;
}) {
  return (
    <div className="tab-bar">
      {items.map((t) => (
        <Button
          key={t}
          variant="ghost"
          className={value === t ? "tab-active" : ""}
          onClick={() => onChange(t)}
        >
          {t}
        </Button>
      ))}
    </div>
  );
}

export function StatCard({
  label,
  value,
  note,
  icon,
  tone = "default",
}: {
  label: string;
  value: string;
  note: string;
  icon: ReactNode;
  tone?: "default" | "warning" | "alert";
}) {
  const color =
    tone === "alert" ? "text-destructive" : tone === "warning" ? "text-warning" : "text-primary";
  return (
    <div className="panel kpi">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
        <span className={color}>{icon}</span>
      </div>
      <div className={`kpi-number ${tone === "default" ? "" : color}`}>{value}</div>
      <p className="text-[10px] text-muted-foreground">{note}</p>
    </div>
  );
}
export function Bars({ rows, unit }: { rows: { label: string; value: number }[]; unit: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="space-y-4 p-5">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="mb-1.5 flex justify-between gap-3 text-[11px]">
            <span className="min-w-0 truncate">{r.label}</span>
            <strong className="shrink-0">
              {r.value.toLocaleString("pt-BR")} {unit}
            </strong>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${(r.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
      {!rows.length && <p className="text-xs text-muted-foreground">Sem registros.</p>}
    </div>
  );
}

export function DataTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i}>{h}</th>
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
      {!rows.length && <p className="empty-note">Nenhum registro com estes filtros.</p>}
    </div>
  );
}
export function Panel({
  title,
  note,
  children,
}: {
  title: string;
  note?: ReactNode;
  children: ReactNode;
}) {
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
