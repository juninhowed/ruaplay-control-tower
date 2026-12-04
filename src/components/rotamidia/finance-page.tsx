import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  Download,
  Landmark,
  Minus,
  Plus,
  Scale,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { DataTable, DemoModal, PageHeading, Panel, StatCard, Status, TabButtons } from "./shared";
import { ABSENCE_DISCOUNT, formatBRL, weeklyPayroll } from "./field-ops-data";
import { useEarningRows } from "./agent-earnings";
import {
  DEMO_TODAY_INPUT,
  FINANCE_STATUSES,
  expenseCategories,
  financeStatus,
  financeSummary,
  fromInputDate,
  incomeCategories,
  type FinanceEntry,
} from "./backoffice-data";

export function FinancePage() {
  const { stockRows, materials, finance, addFinanceEntry, settleFinanceEntry, clients } = useDemo();
  const [tab, setTab] = useState("Visão Geral");
  const [status, setStatus] = useState("Todos");
  const [creating, setCreating] = useState<FinanceEntry["kind"] | null>(null);
  const summary = financeSummary(finance);
  const payroll = weeklyPayroll(stockRows, materials);
  const goals = useEarningRows().sort((a, b) => b.missing - a.missing);
  function exportPayroll() {
    const csv = [
      "Agente;Função;Quantidade;Valor unitário;Bruto;Desconto por falta;Desconto de material;Líquido",
      ...payroll.map((r) =>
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
    toast.success("Folha de pagamento exportada");
  }
  function entriesTable(kind: FinanceEntry["kind"], limit?: number) {
    const income = kind === "Receita";
    const list = finance
      .filter((e) => e.kind === kind && (status === "Todos" || financeStatus(e) === status))
      .slice(0, limit);
    return (
      <DataTable
        head={[
          "Descrição",
          income ? "Cliente" : "Favorecido",
          ...(limit ? [] : ["Categoria"]),
          "Vencimento",
          "Valor",
          "Status",
          "",
        ]}
        rows={list.map((e) => [
          <strong key="d">{e.description}</strong>,
          e.party,
          ...(limit ? [] : [e.category]),
          e.due,
          formatBRL(e.amount),
          <Status key="s" value={financeStatus(e)} />,
          e.paid ? (
            <span key="b" className="text-[10px] text-muted-foreground">
              {income ? "Recebido" : "Pago"}
            </span>
          ) : (
            <Button
              key="b"
              size="sm"
              variant="outline"
              className="text-xs"
              aria-label={`Marcar ${e.description} como ${income ? "recebido" : "pago"}`}
              onClick={() => {
                settleFinanceEntry(e.id);
                toast.success(income ? "Receita recebida" : "Despesa paga");
              }}
            >
              <CheckCircle2 />
              Marcar como {income ? "Recebido" : "Pago"}
            </Button>
          ),
        ])}
      />
    );
  }
  const statusFilter = (
    <select
      aria-label="Filtrar status do lançamento"
      className="w-auto text-xs"
      value={status}
      onChange={(e) => setStatus(e.target.value)}
    >
      {["Todos", ...FINANCE_STATUSES].map((s) => (
        <option key={s}>{s}</option>
      ))}
    </select>
  );
  return (
    <>
      <PageHeading
        title="Financeiro"
        description="Contas a receber de anunciantes e contas a pagar da operação em novembro de 2026."
      >
        <Button variant="outline" onClick={() => setCreating("Despesa")}>
          <Minus />
          Nova Despesa
        </Button>
        <Button onClick={() => setCreating("Receita")}>
          <Plus />
          Nova Receita
        </Button>
      </PageHeading>
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Saldo Atual"
          value={formatBRL(summary.balance)}
          note="Recebido menos pago"
          icon={<Landmark className="size-4" />}
        />
        <StatCard
          label="Receitas do Mês"
          value={formatBRL(summary.income)}
          note={`${formatBRL(summary.toReceive)} a receber`}
          icon={<TrendingUp className="size-4" />}
        />
        <StatCard
          label="Despesas do Mês"
          value={formatBRL(summary.expenses)}
          note={`${formatBRL(summary.toPay)} a pagar`}
          tone="warning"
          icon={<TrendingDown className="size-4" />}
        />
        <StatCard
          label="Resultado Operacional"
          value={formatBRL(summary.result)}
          note="Receitas menos despesas"
          tone={summary.result < 0 ? "alert" : "default"}
          icon={<Scale className="size-4" />}
        />
      </div>
      <TabButtons
        items={["Visão Geral", "Contas a Receber", "Contas a Pagar"]}
        value={tab}
        onChange={setTab}
      />
      {tab === "Visão Geral" ? (
        <div className="grid gap-5">
          <div className="grid gap-5">
            <Panel title="Próximos recebimentos" note={statusFilter}>
              {entriesTable("Receita", 5)}
            </Panel>
            <Panel title="Próximos pagamentos" note="Mesmo filtro de status">
              {entriesTable("Despesa", 5)}
            </Panel>
          </div>
          <Panel
            title="Metas de ganho dos agentes • novembro"
            note="Informadas por cada agente no aplicativo"
          >
            <DataTable
              head={[
                "Agente",
                "Função",
                "Ganho no mês",
                "Meta do mês",
                "Falta",
                "Para atingir",
                "",
              ]}
              rows={goals.map((g) => [
                <strong key="n">{g.name}</strong>,
                g.role,
                formatBRL(g.total),
                g.goal ? formatBRL(g.goal) : "Sem meta",
                g.reached || !g.goal ? (
                  "—"
                ) : (
                  <span key="f" className="text-warning">
                    {formatBRL(g.missing)}
                  </span>
                ),
                !g.goal ? (
                  "—"
                ) : g.reached ? (
                  <Status key="s" value="Meta atingida" />
                ) : (
                  `+${g.services} ${g.unit}`
                ),
                g.goal && !g.reached ? (
                  <Button key="b" asChild size="sm" variant="outline" className="text-xs">
                    <Link
                      to={g.role === "Promotor" ? "/rotas-panfletagem" : "/despacho"}
                      aria-label={`Incluir serviço para ${g.name}`}
                    >
                      <Plus />
                      Incluir serviço
                    </Link>
                  </Button>
                ) : (
                  ""
                ),
              ])}
            />
          </Panel>
          <Panel
            title="Fechamento por agente • 20 a 26/11"
            note={
              <Button size="sm" variant="outline" className="text-xs" onClick={exportPayroll}>
                <Download />
                Exportar folha de pagamento
              </Button>
            }
          >
            <DataTable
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
              rows={payroll.map((r) => [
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
        </div>
      ) : (
        <Panel
          title={tab === "Contas a Receber" ? "Clientes e anunciantes" : "Despesas da operação"}
          note={statusFilter}
        >
          {entriesTable(tab === "Contas a Receber" ? "Receita" : "Despesa")}
        </Panel>
      )}
      <DemoModal
        title={creating === "Receita" ? "Nova Receita" : "Nova Despesa"}
        open={creating !== null}
        onClose={() => setCreating(null)}
      >
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!creating) return;
            const f = new FormData(e.currentTarget);
            addFinanceEntry({
              kind: creating,
              description: String(f.get("description")),
              party: String(f.get("party")),
              category: String(f.get("category")),
              due: fromInputDate(String(f.get("due"))),
              amount: Number(f.get("amount")),
              paid: f.get("paid") === "on",
            });
            setTab(creating === "Receita" ? "Contas a Receber" : "Contas a Pagar");
            setStatus("Todos");
            setCreating(null);
            toast.success(creating === "Receita" ? "Receita lançada" : "Despesa lançada");
          }}
        >
          <label>
            Descrição
            <input name="description" required placeholder="Ex.: Campanha de dezembro" />
          </label>
          {creating === "Receita" ? (
            <label>
              Cliente
              <select name="party">
                {clients.map((c) => (
                  <option key={c.name}>{c.name}</option>
                ))}
              </select>
            </label>
          ) : (
            <label>
              Favorecido
              <input name="party" required placeholder="Fornecedor ou agente" />
            </label>
          )}
          <label>
            Categoria
            <select name="category">
              {(creating === "Receita" ? incomeCategories : expenseCategories).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label>
              Vencimento
              <input name="due" type="date" required defaultValue={DEMO_TODAY_INPUT} />
            </label>
            <label>
              Valor (R$)
              <input
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                required
                placeholder="850"
              />
            </label>
          </div>
          <label className="flex items-center gap-2 font-normal">
            <input type="checkbox" name="paid" className="size-4 w-4 shrink-0 p-0" />
            {creating === "Receita" ? "Já recebida" : "Já paga"}
          </label>
          <Button type="submit">Salvar lançamento</Button>
        </form>
      </DemoModal>
    </>
  );
}
