import { useState } from "react";
import { Pencil, Target, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { ABSENCE_DISCOUNT, formatBRL, weeklyPayroll } from "./field-ops-data";
import { earnedBeforeWeek, goalProgress } from "./backoffice-data";

/** Ganhos e meta do mês de cada agente; o app e o Financeiro leem a mesma lista. */
export function useEarningRows() {
  const { stockRows, materials, earningGoals } = useDemo();
  return weeklyPayroll(stockRows, materials).map((p) => {
    const previous = earnedBeforeWeek[p.name] ?? 0;
    const goal = earningGoals[p.name] ?? 0;
    return { ...p, previous, goal, ...goalProgress({ previous, week: p.net, goal, rate: p.rate }) };
  });
}

export function AgentEarnings({ name }: { name: string }) {
  const { setEarningGoal } = useDemo();
  const row = useEarningRows().find((r) => r.name === name);
  const [editing, setEditing] = useState(false);
  if (!row)
    return <p className="mt-6 text-xs text-muted-foreground">Sem fechamento para este agente.</p>;
  const discounts = row.absences * ABSENCE_DISCOUNT + row.material;
  return (
    <>
      <h2 className="text-xl font-semibold">Meus ganhos</h2>
      <p className="mt-1 text-[10px] text-muted-foreground">
        Novembro de 2026 • Valores de exemplo
      </p>
      <div className="mt-5 rounded-lg bg-accent p-4">
        <p className="flex items-center gap-1 text-[10px] font-medium text-primary">
          <Wallet className="size-3" />A RECEBER EM 30/11
        </p>
        <p className="mt-2 text-2xl font-semibold" data-testid="agent-receivable">
          {formatBRL(row.net)}
        </p>
        <p className="mt-1 text-[10px] text-muted-foreground">
          Semana 20 a 26/11 • {row.quantity} {row.unit} × {formatBRL(row.rate)}
          {discounts > 0 && ` • descontos −${formatBRL(discounts)}`}
        </p>
      </div>
      <div className="mt-4 space-y-2 border-y py-4 text-xs">
        <p className="flex justify-between">
          <span className="text-muted-foreground">Já pago no mês (1 a 19/11)</span>
          <span>{formatBRL(row.previous)}</span>
        </p>
        <p className="flex justify-between font-semibold">
          <span>Total do mês</span>
          <span>{formatBRL(row.total)}</span>
        </p>
      </div>
      <div className="mt-4">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1 text-xs font-semibold">
            <Target className="size-4 text-primary" />
            Minha meta do mês
          </p>
          {!editing && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-[10px]"
              onClick={() => setEditing(true)}
            >
              <Pencil />
              {row.goal ? "Alterar meta" : "Definir meta"}
            </Button>
          )}
        </div>
        {editing ? (
          <form
            className="mt-3 grid gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const goal = Number(new FormData(e.currentTarget).get("goal"));
              if (!(goal > 0)) return;
              setEarningGoal(name, goal);
              setEditing(false);
              toast.success("Meta enviada ao gestor");
            }}
          >
            <label className="text-xs">
              Quanto quero receber no mês (R$)
              <input
                name="goal"
                type="number"
                min="1"
                step="1"
                required
                defaultValue={row.goal || ""}
              />
            </label>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                Salvar meta
              </Button>
              <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                Cancelar
              </Button>
            </div>
          </form>
        ) : row.goal ? (
          <>
            <p className="mt-2 text-lg font-semibold" data-testid="agent-goal">
              {formatBRL(row.goal)}
            </p>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label="Progresso da meta do mês"
              aria-valuenow={row.percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full bg-primary" style={{ width: `${row.percent}%` }} />
            </div>
            <p className="mt-2 text-xs" data-testid="agent-goal-gap">
              {row.reached
                ? "Meta do mês atingida 🎉"
                : `Faltam ${formatBRL(row.missing)} • cerca de ${row.services} ${row.unit}`}
            </p>
          </>
        ) : (
          <p className="mt-2 text-xs text-muted-foreground">Você ainda não definiu uma meta.</p>
        )}
        <p className="mt-3 text-[10px] text-muted-foreground">
          Seu gestor vê esta meta e pode incluir mais serviços para você chegar lá.
        </p>
      </div>
    </>
  );
}
