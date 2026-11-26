import type { ReactNode } from "react";
import { ArrowUpRight, ChevronDown, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
export function Status({ value }: { value: string }) {
  const kind =
    value === "Online" ||
    value === "Concluído" ||
    value === "Aprovada" ||
    value === "Dentro do perímetro"
      ? "online"
      : value === "Em rota" || value === "Em entrega" || value === "Em coleta"
        ? "route"
        : value === "Em pausa" || value === "Aguardando" || value === "Pendente"
          ? "pause"
          : value === "Vencida" || value === "Reprovada" || value === "Fora do perímetro"
            ? "alert"
            : "offline";
  return (
    <span className={`status status-${kind}`}>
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
}: {
  label: string;
  value: string;
  change: string;
  icon: ReactNode;
  warning?: boolean;
}) {
  return (
    <div className="panel kpi">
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
    </div>
  );
}
export function DemoModal({
  title,
  description = "Demonstração • alterações válidas apenas nesta sessão.",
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
          <DialogDescription>{description}</DialogDescription>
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
