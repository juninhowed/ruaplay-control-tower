import { useState } from "react";
import { Fuel, Plus, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { DataTable, DemoModal, PageHeading, Panel, Status, TabButtons } from "./shared";
import { formatBRL } from "./field-ops-data";
import { maintenanceKinds } from "./backoffice-data";

const checks = ["Pneus", "Freio", "Luz"];
export function FleetPage() {
  const { bikes, maintenances, registerMaintenance, releaseBike } = useDemo();
  const [tab, setTab] = useState("Motos");
  const [form, setForm] = useState<{ plate: string; stop: boolean } | null>(null);
  const [done, setDone] = useState<string[]>([
    "João Silva:Pneus",
    "João Silva:Freio",
    "João Silva:Luz",
    "Carlos Santos:Pneus",
    "Carlos Santos:Freio",
    "Pedro Almeida:Pneus",
  ]);
  const name = (plate: string) => {
    const b = bikes.find((x) => x.plate === plate);
    return b ? `${b.model} • ${b.plate}` : plate;
  };
  return (
    <>
      <PageHeading
        title="Frota de motos"
        description="Situação de cada moto, manutenção, checklist do dia, combustível e documentos."
      >
        <Button onClick={() => setForm({ plate: bikes[0]?.plate ?? "", stop: false })}>
          <Plus />
          Registrar Manutenção
        </Button>
      </PageHeading>
      <TabButtons
        items={["Motos", "Checklist diário", "Manutenção e combustível", "Documentos e seguro"]}
        value={tab}
        onChange={setTab}
      />
      {tab === "Motos" && (
        <Panel
          title="Motos da operação"
          note={`${bikes.filter((b) => b.status === "Em Manutenção").length} em manutenção`}
        >
          <DataTable
            head={["Moto", "Motoboy", "Situação", "Próxima manutenção", ""]}
            rows={bikes.map((b) => [
              <strong key="m">
                {b.model} • {b.plate}
              </strong>,
              b.rider,
              <span key="s">
                <Status value={b.status} />
                {b.status === "Em Manutenção" && (
                  <span className="mt-1 block text-[10px] text-muted-foreground">
                    Fora das novas rotas e pedidos
                  </span>
                )}
              </span>,
              b.service,
              b.status === "Disponível" ? (
                <Button
                  key="b"
                  size="sm"
                  variant="outline"
                  className="text-xs"
                  aria-label={`Solicitar manutenção da moto ${b.plate}`}
                  onClick={() => setForm({ plate: b.plate, stop: true })}
                >
                  <Wrench />
                  Solicitar Manutenção / Parar Moto
                </Button>
              ) : (
                <Button
                  key="b"
                  size="sm"
                  className="text-xs"
                  aria-label={`Liberar moto ${b.plate}`}
                  onClick={() => {
                    releaseBike(b.plate);
                    toast.success(`${b.plate} liberada para novas rotas`);
                  }}
                >
                  Liberar moto
                </Button>
              ),
            ])}
          />
        </Panel>
      )}
      {tab === "Checklist diário" && (
        <Panel title="Checklist de 26/11/2026" note="Marque o que foi conferido">
          {bikes.map((b) => {
            const ok = checks.every((c) => done.includes(`${b.rider}:${c}`));
            return (
              <div
                key={b.plate}
                className="flex flex-wrap items-center gap-4 border-b px-5 py-4 last:border-0"
              >
                <div className="min-w-[180px] flex-1">
                  <p className="text-xs font-semibold">
                    {b.model} • {b.plate}
                  </p>
                  <p className="mt-1 text-[10px] text-muted-foreground">{b.rider}</p>
                </div>
                {checks.map((c) => {
                  const key = `${b.rider}:${c}`;
                  return (
                    <label key={c} className="flex items-center gap-2 font-normal">
                      <input
                        type="checkbox"
                        className="size-4 w-4 shrink-0 p-0"
                        checked={done.includes(key)}
                        onChange={() =>
                          setDone(
                            done.includes(key) ? done.filter((d) => d !== key) : [...done, key],
                          )
                        }
                      />
                      {c}
                    </label>
                  );
                })}
                <Status
                  value={b.status === "Em Manutenção" ? b.status : ok ? "Em dia" : "Pendente"}
                />
              </div>
            );
          })}
        </Panel>
      )}
      {tab === "Manutenção e combustível" && (
        <div className="grid gap-5">
          <Panel title="Histórico de manutenção" note={`${maintenances.length} registros`}>
            <DataTable
              head={["Data", "Moto", "Serviço", "Observação", "Custo", "Moto parada"]}
              rows={maintenances.map((m) => [
                m.date,
                <strong key="m">{name(m.plate)}</strong>,
                m.kind,
                m.note || "—",
                m.cost ? formatBRL(m.cost) : "A orçar",
                m.stopped ? "Sim" : "Não",
              ])}
            />
          </Panel>
          <Panel title="Manutenção programada e consumo" note="Semana de 20 a 26/11">
            <DataTable
              head={["Moto", "Motoboy", "Próxima manutenção", "Combustível", "Consumo médio"]}
              rows={bikes.map((b) => [
                <strong key="m">
                  {b.model} • {b.plate}
                </strong>,
                b.rider,
                <span key="s" className="flex items-center gap-2">
                  <Wrench className="size-3.5 text-muted-foreground" />
                  {b.service}
                </span>,
                <span key="f" className="flex items-center gap-2">
                  <Fuel className="size-3.5 text-muted-foreground" />
                  {b.liters} L
                </span>,
                `${b.kmL.toLocaleString("pt-BR")} km/L`,
              ])}
            />
          </Panel>
        </div>
      )}
      {tab === "Documentos e seguro" && (
        <Panel title="Documentos e seguro" note="Vencimentos">
          <DataTable
            head={["Moto", "Motoboy", "Licenciamento", "Seguro vence em", "Situação"]}
            rows={bikes.map((b) => [
              <strong key="m">
                {b.model} • {b.plate}
              </strong>,
              b.rider,
              "Exercício 2026",
              b.insurance,
              <Status key="s" value={b.doc} />,
            ])}
          />
        </Panel>
      )}
      <DemoModal
        title={form?.stop ? "Solicitar Manutenção / Parar Moto" : "Registrar Manutenção"}
        description={
          form?.stop
            ? "A moto fica Em Manutenção e o motoboy sai das novas rotas e pedidos."
            : "Registro de um serviço realizado ou agendado."
        }
        open={form !== null}
        onClose={() => setForm(null)}
      >
        {form && (
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const stopped = form.stop || f.get("stop") === "on";
              registerMaintenance({
                plate: String(f.get("plate")),
                kind: String(f.get("kind")),
                note: String(f.get("note")),
                cost: Number(f.get("cost")) || 0,
                stopped,
              });
              setForm(null);
              setTab(stopped ? "Motos" : "Manutenção e combustível");
              toast.success(
                stopped ? "Moto parada para manutenção" : "Manutenção registrada no histórico",
              );
            }}
          >
            <label>
              Moto
              <select name="plate" defaultValue={form.plate}>
                {bikes.map((b) => (
                  <option key={b.plate} value={b.plate}>
                    {b.model} • {b.plate} • {b.rider}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label>
                Serviço
                <select name="kind">
                  {maintenanceKinds.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <label>
                Custo (R$)
                <input name="cost" type="number" min="0" step="0.01" placeholder="150" />
              </label>
            </div>
            <label>
              Observação
              <textarea name="note" rows={2} placeholder="O que precisa ser feito" />
            </label>
            {!form.stop && (
              <label className="flex items-center gap-2 font-normal">
                <input type="checkbox" name="stop" className="size-4 w-4 shrink-0 p-0" />
                Parar a moto até a liberação
              </label>
            )}
            <Button type="submit">
              <Wrench />
              {form.stop ? "Parar moto e solicitar" : "Salvar manutenção"}
            </Button>
          </form>
        )}
      </DemoModal>
    </>
  );
}
