import { useState } from "react";
import { ClipboardPen, Send, UserRoundCheck } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { DataTable, DemoModal, PageHeading, Panel, Status } from "./shared";
import { PoloSelector } from "./polo-selector";
import { getHub, matchesPolo } from "./network-data";
import { formatBRL, reservePromoters } from "./field-ops-data";
import {
  formatHours,
  payrollAmount,
  payrollEntries,
  workedMinutes,
  type AttendanceRow,
} from "./backoffice-data";

export function AttendancePage() {
  const { attendance, adjustAttendance, sendPayrollToFinance, polo, networkHubs: hubs } = useDemo();
  const [role, setRole] = useState("Todas");
  const [called, setCalled] = useState<string[]>([]);
  const [editing, setEditing] = useState<AttendanceRow | null>(null);
  const [picking, setPicking] = useState(false);
  const rows = attendance.filter(
    (r) => matchesPolo(r.hubId, polo, hubs) && (role === "Todas" || r.role === role),
  );
  const pending = payrollEntries(rows);
  const total = pending.reduce((t, e) => t + e.amount, 0);
  return (
    <>
      <PageHeading
        title="Jornada e Presença"
        description="Horários, atrasos, faltas e fechamento da semana de 20 a 26/11/2026."
      >
        <Button
          variant="outline"
          onClick={() => {
            setEditing(rows[0] ?? attendance[0] ?? null);
            setPicking(true);
          }}
        >
          <ClipboardPen />
          Registrar Ponto / Ajuste Manual
        </Button>
        <Button
          disabled={!pending.length}
          onClick={() => {
            const count = sendPayrollToFinance(rows.map((r) => r.name));
            toast.success(`${count} lançamentos enviados para Contas a Pagar`, {
              description: `Total de ${formatBRL(total)} com vencimento em 30/11/2026.`,
            });
          }}
        >
          <Send />
          Enviar para Contas a Pagar
        </Button>
      </PageHeading>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <PoloSelector />
        <select
          aria-label="Filtrar função"
          className="w-auto text-xs"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="Todas">Todas as funções</option>
          <option value="Promotor">Promotores</option>
          <option value="Motoboy">Motoboys</option>
        </select>
        <span className="ml-auto text-[11px] text-muted-foreground">
          {pending.length
            ? `${pending.length} fechamentos a enviar • ${formatBRL(total)}`
            : "Fechamento da semana já enviado"}
          {" • "}
          <Link to="/financeiro" className="text-primary underline-offset-2 hover:underline">
            Abrir Financeiro
          </Link>
        </span>
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <Panel title="Jornada da semana" note={`${rows.length} agentes`}>
          <DataTable
            head={[
              "Agente",
              "Função",
              "Loja",
              "Entrada hoje",
              "Saída hoje",
              "Horas na semana",
              "Atrasos",
              "Faltas",
              "Hora extra",
              "Hoje",
              "A pagar",
              "",
            ]}
            rows={rows.map((a) => [
              <span key="n">
                <strong>{a.name}</strong>
                {a.note && (
                  <span className="mt-1 block text-[10px] text-muted-foreground">
                    Ajuste: {a.note}
                  </span>
                )}
              </span>,
              a.role,
              getHub(a.hubId, hubs)?.name ?? "—",
              a.clockIn,
              a.clockOut,
              formatHours(a.minutes),
              a.late,
              <span key="f" className={a.absences ? "font-semibold text-destructive" : ""}>
                {a.absences}
              </span>,
              formatHours(a.overtime),
              <Status key="s" value={a.today} />,
              a.sent ? <Status key="p" value="Enviado" /> : formatBRL(payrollAmount(a)),
              <Button
                key="b"
                size="sm"
                variant="ghost"
                className="text-xs text-primary"
                aria-label={`Ajustar ponto de ${a.name}`}
                onClick={() => {
                  setEditing(a);
                  setPicking(false);
                }}
              >
                Ajustar
              </Button>,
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
                  toast.success(`${r.name} acionado para substituição`);
                }}
              >
                <UserRoundCheck />
                {called.includes(r.name) ? "Acionado" : "Acionar substituição"}
              </Button>
            </div>
          ))}
        </Panel>
      </div>
      <DemoModal
        title="Registrar Ponto / Ajuste Manual"
        description="O ajuste vale para o dia de hoje e fica anotado na jornada."
        open={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <form
            key={editing.name}
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const clockIn = String(f.get("in") || "—");
              const clockOut = String(f.get("out") || "—");
              const today = String(f.get("today")) as AttendanceRow["today"];
              if (clockIn !== "—" && clockOut !== "—" && !workedMinutes(clockIn, clockOut)) {
                toast.error("A saída deve ser depois da entrada.");
                return;
              }
              const wasAbsent = editing.today === "Falta";
              adjustAttendance(editing.name, {
                clockIn: today === "Falta" ? "—" : clockIn,
                clockOut: today === "Falta" ? "—" : clockOut,
                today,
                note: String(f.get("note")),
                absences: Math.max(
                  0,
                  editing.absences + (today === "Falta" ? 1 : 0) - (wasAbsent ? 1 : 0),
                ),
              });
              setEditing(null);
              toast.success(`Ponto de ${editing.name} ajustado`);
            }}
          >
            <label>
              Agente
              <select
                value={editing.name}
                disabled={!picking}
                onChange={(e) =>
                  setEditing(attendance.find((a) => a.name === e.target.value) ?? editing)
                }
              >
                {attendance.map((a) => (
                  <option key={a.name}>{a.name}</option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label>
                Entrada
                <input
                  name="in"
                  type="time"
                  defaultValue={editing.clockIn === "—" ? "" : editing.clockIn}
                />
              </label>
              <label>
                Saída
                <input
                  name="out"
                  type="time"
                  defaultValue={editing.clockOut === "—" ? "" : editing.clockOut}
                />
              </label>
            </div>
            <label>
              Situação de hoje
              <select name="today" defaultValue={editing.today}>
                <option>Presente</option>
                <option>Atraso</option>
                <option>Falta</option>
              </select>
            </label>
            <label>
              Motivo do ajuste
              <input name="note" required placeholder="Ex.: esqueceu de registrar a saída" />
            </label>
            <Button type="submit">Salvar ajuste</Button>
          </form>
        )}
      </DemoModal>
    </>
  );
}
