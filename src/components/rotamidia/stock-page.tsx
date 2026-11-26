import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Package, Plus, TriangleAlert, Truck, PackageCheck, Scale, Bike } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { PageHeading, TabButtons, Status, DemoModal, StatCard, Bars } from "./shared";
import {
  canApproveRequest,
  canDispatchRequest,
  canRefuseRequest,
  formatBRL,
  isLowStock,
  stockBalance,
  stockDivergence,
  type StockRow,
} from "./field-ops-data";

const n = (v: number) => v.toLocaleString("pt-BR");
function sumBy<T>(items: T[], key: (i: T) => string, value: (i: T) => number) {
  const map = new Map<string, number>();
  items.forEach((i) => map.set(key(i), (map.get(key(i)) ?? 0) + value(i)));
  return [...map].map(([label, v]) => ({ label, value: v })).sort((a, b) => b.value - a.value);
}
function rowSituation(row: StockRow) {
  if (!row.received) return "Aguardando recebimento";
  if (!row.closed) return "Em campo";
  return stockDivergence(row) === 0 ? "Fechado" : "Divergência";
}

export function StockPage() {
  const {
    materials,
    stockRows,
    requests,
    movements,
    addMaterial,
    addEntry,
    closeStockRow,
    approveRequest,
    refuseRequest,
    dispatchRequest,
    deliverRequest,
  } = useDemo();
  const [tab, setTab] = useState("Controle do dia");
  const [newOpen, setNewOpen] = useState(false);
  const [entryFor, setEntryFor] = useState<string | null>(null);
  const [checkFor, setCheckFor] = useState<string | null>(null);
  const [refuseFor, setRefuseFor] = useState<number | null>(null);
  const [reason, setReason] = useState("");
  const [filter, setFilter] = useState("todos");
  const material = (id: string) => materials.find((m) => m.id === id);
  const low = materials.filter(isLowStock);
  const pending = requests.filter((r) => r.status === "Pendente");
  const divergent = stockRows.filter((r) => stockDivergence(r) !== 0);
  const checking = stockRows.find((r) => r.id === checkFor);
  const refusing = requests.find((r) => r.id === refuseFor);
  return (
    <>
      <PageHeading
        eyebrow="MERCADÃO DOS CELULARES"
        title="Estoque de Material"
        description="Do estoque central ao promotor: entregas, reposições e saldo de cada turno."
      >
        <Button onClick={() => setNewOpen(true)}>
          <Plus />
          Cadastrar material
        </Button>
      </PageHeading>
      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          label="Disponível no estoque central"
          value={n(materials.reduce((t, m) => t + m.available, 0))}
          note={`${materials.length} materiais cadastrados`}
          icon={<Package className="size-4" />}
        />
        <StatCard
          label="Estoque baixo"
          value={String(low.length)}
          note={low.map((m) => m.campaign).join(" • ") || "Nenhum material abaixo do mínimo"}
          tone={low.length ? "warning" : "default"}
          icon={<TriangleAlert className="size-4" />}
        />
        <StatCard
          label="Reposições pendentes"
          value={String(pending.length)}
          note="Aguardando aprovação"
          tone={pending.length ? "warning" : "default"}
          icon={<Truck className="size-4" />}
        />
        <StatCard
          label="Divergências de material"
          value={String(divergent.length)}
          note={divergent.map((r) => r.promoter).join(" • ") || "Todos os saldos fecharam"}
          tone={divergent.length ? "alert" : "default"}
          icon={<Scale className="size-4" />}
        />
      </div>
      <TabButtons
        items={["Controle do dia", "Estoque central", "Reposições", "Movimentações", "Consumo"]}
        value={tab}
        onChange={setTab}
      />
      {tab === "Controle do dia" && (
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Controle por promotor e ponto • 26/11/2026</h2>
            <span className="text-[10px] text-muted-foreground">
              Saldo = inicial − entregue − perda
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Promotor / ponto</th>
                  <th>Material</th>
                  <th>Qtd. inicial</th>
                  <th>Entregue</th>
                  <th>Perda</th>
                  <th>Saldo atual</th>
                  <th>Devolvido</th>
                  <th>Divergência</th>
                  <th>Situação</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {stockRows.map((r) => {
                  const diff = stockDivergence(r);
                  return (
                    <tr key={r.id} className={diff ? "bg-destructive/5" : ""}>
                      <td>
                        <strong className="block">{r.promoter}</strong>
                        <span className="text-[10px] text-muted-foreground">{r.point}</span>
                      </td>
                      <td>{material(r.materialId)?.campaign}</td>
                      <td>{n(r.initial)}</td>
                      <td>{n(r.delivered)}</td>
                      <td>{n(r.lost)}</td>
                      <td className="font-semibold">{n(stockBalance(r))}</td>
                      <td>{r.closed ? n(r.returned) : "—"}</td>
                      <td
                        className={
                          diff ? "font-semibold text-destructive" : "text-muted-foreground"
                        }
                      >
                        {r.closed
                          ? diff
                            ? `${diff > 0 ? "+" : "−"}${n(Math.abs(diff))}`
                            : "0"
                          : "—"}
                      </td>
                      <td>
                        <Status value={rowSituation(r)} />
                      </td>
                      <td>
                        {r.received && !r.closed && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs"
                            onClick={() => setCheckFor(r.id)}
                          >
                            Conferir
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {tab === "Estoque central" && (
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Estoque central • Hub CIC</h2>
            <span className="text-[10px] text-muted-foreground">Alerta ao atingir o mínimo</span>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Campanha</th>
                  <th>Lote</th>
                  <th>Entradas</th>
                  <th>Saídas</th>
                  <th>Disponível</th>
                  <th>Mínimo</th>
                  <th>Custo unitário</th>
                  <th>Situação</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {materials.map((m) => (
                  <tr key={m.id}>
                    <td className="font-semibold">{m.name}</td>
                    <td>{m.campaign}</td>
                    <td>{m.lot}</td>
                    <td>{n(m.total)}</td>
                    <td>{n(m.total - m.available)}</td>
                    <td className={isLowStock(m) ? "font-semibold text-warning" : "font-semibold"}>
                      {n(m.available)}
                    </td>
                    <td>{n(m.minimum)}</td>
                    <td>{formatBRL(m.unitCost)}</td>
                    <td>
                      <Status value={isLowStock(m) ? "Estoque baixo" : "Em dia"} />
                    </td>
                    <td>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs"
                        onClick={() => setEntryFor(m.id)}
                      >
                        Registrar entrada
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {tab === "Reposições" && (
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Fila de solicitações de reposição</h2>
            <Button asChild variant="link" className="h-auto p-0 text-[10px]">
              <Link to="/despacho">Abrir despacho</Link>
            </Button>
          </div>
          {requests.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b px-5 py-4 last:border-0"
            >
              <div className="min-w-[200px] flex-1">
                <p className="text-xs font-semibold">
                  #{r.id} • {r.promoter}
                </p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {r.point} • {r.time}
                </p>
              </div>
              <div className="text-xs">
                <strong>{n(r.quantity)}</strong> • {material(r.materialId)?.campaign}
                <p
                  className={`mt-1 text-[10px] ${r.urgency === "Alta" ? "font-semibold text-destructive" : r.urgency === "Média" ? "text-warning" : "text-muted-foreground"}`}
                >
                  Urgência {r.urgency.toLowerCase()}
                </p>
              </div>
              <Status value={r.status} />
              <div className="flex flex-wrap items-center gap-2">
                {canApproveRequest(r.status) && (
                  <Button
                    size="sm"
                    className="text-xs"
                    onClick={() => {
                      approveRequest(r.id);
                      toast.success(`Reposição #${r.id} aprovada`);
                    }}
                  >
                    Aprovar
                  </Button>
                )}
                {canDispatchRequest(r.status) && (
                  <Button
                    size="sm"
                    className="text-xs"
                    onClick={() => {
                      const result = dispatchRequest(r.id);
                      if (result)
                        toast.success(
                          `Pedido #${result.orderId} despachado para ${result.courier} • Simulação`,
                        );
                      else toast.error("Nenhum motoboy online disponível para este despacho.");
                    }}
                  >
                    <Bike />
                    Despachar motoboy
                  </Button>
                )}
                {r.status === "Em transporte" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs"
                    onClick={() => {
                      deliverRequest(r.id);
                      toast.success(`Reposição #${r.id} entregue a ${r.promoter}`);
                    }}
                  >
                    <PackageCheck />
                    Confirmar entrega
                  </Button>
                )}
                {(r.status === "Pendente" || r.status === "Aprovada") && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-xs text-destructive"
                    onClick={() => {
                      setReason("");
                      setRefuseFor(r.id);
                    }}
                  >
                    Recusar
                  </Button>
                )}
                {r.courier && (
                  <span className="text-[10px] text-muted-foreground">
                    {r.courier}
                    {r.orderId ? ` • Pedido #${r.orderId}` : ""}
                  </span>
                )}
                {r.reason && (
                  <span className="text-[10px] text-muted-foreground">Motivo: {r.reason}</span>
                )}
              </div>
            </div>
          ))}
        </section>
      )}
      {tab === "Movimentações" && (
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Extrato de movimentações</h2>
            <select
              aria-label="Filtrar material"
              className="w-auto py-1 text-xs"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="todos">Todos os materiais</option>
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Quando</th>
                  <th>Material</th>
                  <th>Tipo</th>
                  <th>Quem</th>
                  <th>Quantidade</th>
                  <th>Detalhe</th>
                </tr>
              </thead>
              <tbody>
                {movements
                  .filter((m) => filter === "todos" || m.materialId === filter)
                  .map((m) => (
                    <tr key={m.id}>
                      <td>{m.time}</td>
                      <td>{material(m.materialId)?.name}</td>
                      <td>{m.kind}</td>
                      <td>{m.who}</td>
                      <td className="font-semibold">
                        {m.kind === "Entrada" || m.kind === "Devolução" ? "+" : "−"}
                        {n(m.quantity)}
                      </td>
                      <td className="text-muted-foreground">{m.note}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {tab === "Consumo" && (
        <div className="grid gap-5 lg:grid-cols-3">
          {[
            {
              title: "Por campanha",
              rows: sumBy(
                stockRows,
                (r) => material(r.materialId)?.campaign ?? "—",
                (r) => r.delivered,
              ),
            },
            {
              title: "Por ponto",
              rows: sumBy(
                stockRows,
                (r) => r.point,
                (r) => r.delivered,
              ),
            },
            {
              title: "Por promotor",
              rows: sumBy(
                stockRows,
                (r) => r.promoter,
                (r) => r.delivered,
              ),
            },
          ].map((g) => (
            <section key={g.title} className="panel">
              <div className="panel-head">
                <h2 className="panel-title">{g.title}</h2>
                <span className="text-[10px] text-muted-foreground">Hoje</span>
              </div>
              <Bars rows={g.rows} unit="panfletos" />
            </section>
          ))}
          <p className="text-[10px] text-muted-foreground lg:col-span-3">
            Custo do material distribuído hoje:{" "}
            {formatBRL(
              stockRows.reduce(
                (t, r) => t + r.delivered * (material(r.materialId)?.unitCost ?? 0),
                0,
              ),
            )}
          </p>
        </div>
      )}
      <DemoModal title="Cadastrar material" open={newOpen} onClose={() => setNewOpen(false)}>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const total = Number(f.get("total"));
            addMaterial({
              name: String(f.get("name")),
              campaign: String(f.get("campaign")),
              lot: String(f.get("lot")),
              total,
              minimum: Math.round(total * 0.2),
              unitCost: Number(String(f.get("cost")).replace(",", ".")) || 0,
            });
            setNewOpen(false);
            setTab("Estoque central");
            toast.success("Material cadastrado no estoque central");
          }}
        >
          <label>
            Nome do material
            <input name="name" required placeholder="Panfleto Campanha de Natal" />
          </label>
          <label>
            Campanha vinculada
            <input name="campaign" required placeholder="Natal Mercadão" />
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label>
              Lote
              <input name="lot" required placeholder="L-0112-A" />
            </label>
            <label>
              Quantidade total
              <input name="total" type="number" min="1" required placeholder="10000" />
            </label>
            <label>
              Custo unitário (R$)
              <input name="cost" required placeholder="0,12" />
            </label>
          </div>
          <Button type="submit">Salvar material</Button>
        </form>
      </DemoModal>
      <DemoModal
        title={`Registrar entrada • ${material(entryFor ?? "")?.name ?? ""}`}
        open={!!entryFor}
        onClose={() => setEntryFor(null)}
      >
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const quantity = Number(new FormData(e.currentTarget).get("quantity"));
            if (entryFor && quantity > 0) addEntry(entryFor, quantity);
            setEntryFor(null);
            toast.success("Entrada registrada");
          }}
        >
          <label>
            Quantidade recebida
            <input name="quantity" type="number" min="1" required placeholder="5000" />
          </label>
          <Button type="submit">Confirmar entrada</Button>
        </form>
      </DemoModal>
      <DemoModal
        title={`Conferir devolução • ${checking?.promoter ?? ""}`}
        open={!!checking}
        onClose={() => setCheckFor(null)}
      >
        {checking && (
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              closeStockRow(
                checking.id,
                Number(f.get("lost")) || 0,
                Number(f.get("returned")) || 0,
              );
              setCheckFor(null);
              toast.success("Fechamento do material registrado");
            }}
          >
            <p className="text-xs text-muted-foreground">
              {checking.point} • Saldo esperado: <strong>{n(stockBalance(checking))}</strong>{" "}
              panfletos
            </p>
            <label>
              Perda / danificado informado agora
              <input name="lost" type="number" min="0" defaultValue="0" />
            </label>
            <label>
              Quantidade devolvida
              <input
                name="returned"
                type="number"
                min="0"
                required
                defaultValue={stockBalance(checking)}
              />
            </label>
            <p className="text-[10px] text-muted-foreground">
              Se o devolvido for diferente do saldo, a linha fica marcada como divergência.
            </p>
            <Button type="submit">Confirmar fechamento</Button>
          </form>
        )}
      </DemoModal>
      <DemoModal
        title={`Recusar reposição #${refusing?.id ?? ""}`}
        open={!!refusing}
        onClose={() => setRefuseFor(null)}
      >
        <label>
          Motivo da recusa
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explique ao promotor por que o pedido foi recusado"
          />
        </label>
        <Button
          variant="destructive"
          disabled={!refusing || !canRefuseRequest(refusing.status, reason)}
          onClick={() => {
            if (!refusing) return;
            refuseRequest(refusing.id, reason);
            setRefuseFor(null);
            toast.success("Solicitação recusada com motivo");
          }}
        >
          Recusar solicitação
        </Button>
      </DemoModal>
    </>
  );
}
