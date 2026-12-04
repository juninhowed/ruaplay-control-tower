import { useState } from "react";
import { FilePlus2, Handshake, Paperclip, Plus, UserRoundPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { DataTable, DemoModal, PageHeading, Panel, Status, TabButtons } from "./shared";
import { formatBRL } from "./field-ops-data";
import { SERVICES, dateKey, fromInputDate, type Service } from "./backoffice-data";

const n = (v: number) => v.toLocaleString("pt-BR");
function ServiceTags({ services }: { services: Service[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {services.map((s) => (
        <span
          key={s}
          className="rounded bg-info-soft px-1.5 py-0.5 text-[9px] font-semibold text-info"
        >
          {s}
        </span>
      ))}
    </span>
  );
}
function ServiceChecks() {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 text-xs font-medium">Serviços</legend>
      <div className="flex flex-wrap gap-4">
        {SERVICES.map((s) => (
          <label key={s} className="flex items-center gap-2 font-normal">
            <input
              type="checkbox"
              name="services"
              value={s}
              defaultChecked={s === "Panfletagem"}
              className="size-4 w-4 shrink-0 p-0"
            />
            {s}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
const readServices = (f: FormData) =>
  f.getAll("services").filter((s): s is Service => SERVICES.some((x) => x === s));

export function CampaignsPage() {
  const { campaigns, addCampaign, clients, addClient, contracts, addContract } = useDemo();
  const [tab, setTab] = useState("Campanhas");
  const [modal, setModal] = useState<"" | "campanha" | "cliente" | "contrato">("");
  const [fileName, setFileName] = useState("");
  const close = () => {
    setModal("");
    setFileName("");
  };
  return (
    <>
      <PageHeading
        title="Campanhas e Clientes"
        description="Anunciantes, contratos e o resultado de cada campanha na rua e nas TVs."
      >
        {tab === "Campanhas" ? (
          <Button onClick={() => setModal("campanha")}>
            <Plus />
            Nova Campanha
          </Button>
        ) : (
          <>
            <Button variant="outline" onClick={() => setModal("cliente")}>
              <UserRoundPlus />
              Novo Cliente
            </Button>
            <Button onClick={() => setModal("contrato")}>
              <FilePlus2 />
              Cadastrar Contrato
            </Button>
          </>
        )}
      </PageHeading>
      <TabButtons items={["Campanhas", "Clientes e contratos"]} value={tab} onChange={setTab} />
      {tab === "Campanhas" ? (
        <Panel title="Campanhas ativas" note={`${campaigns.length} campanhas`}>
          <DataTable
            head={[
              "Campanha",
              "Cliente",
              "Serviços",
              "Período",
              "Meta de panfletos",
              "Distribuídos",
              "Spots de áudio",
              "Vídeos de TV",
              "Valor",
              "Visitas à loja",
            ]}
            rows={campaigns.map((c) => [
              <strong key="n">{c.name}</strong>,
              c.client,
              <ServiceTags key="s" services={c.services} />,
              c.period,
              c.goal ? n(c.goal) : "—",
              c.goal ? (
                <span key="d">
                  {n(c.done)}{" "}
                  <span className="text-muted-foreground">
                    ({Math.round((c.done / c.goal) * 100)}%)
                  </span>
                </span>
              ) : (
                "—"
              ),
              c.spots || "—",
              c.videos || "—",
              formatBRL(c.cost),
              c.result ? n(c.result) : "Aguardando início",
            ])}
          />
        </Panel>
      ) : (
        <div className="grid gap-5">
          <Panel title="Clientes" note={`${clients.length} clientes`}>
            <DataTable
              head={["Cliente", "Contato", "Contratos", "Valor contratado", "Situação"]}
              rows={clients.map((c) => {
                const own = contracts.filter((x) => x.client === c.name);
                return [
                  <span key="n" className="flex items-center gap-2 font-semibold">
                    <Handshake className="size-4 text-primary" />
                    {c.name}
                  </span>,
                  c.contact,
                  own.length || "Sem contrato",
                  own.length ? formatBRL(own.reduce((t, x) => t + x.value, 0)) : "—",
                  <Status key="s" value={own.length ? "Em dia" : "Pendente"} />,
                ];
              })}
            />
          </Panel>
          <Panel title="Contratos" note={`${contracts.length} contratos`}>
            <DataTable
              head={["Contrato", "Cliente", "Vigência", "Serviços", "Valor", "Arquivo"]}
              rows={contracts.map((c) => [
                <strong key="c">{c.code}</strong>,
                c.client,
                `${c.start} a ${c.end}`,
                <ServiceTags key="s" services={c.services} />,
                formatBRL(c.value),
                c.file ? (
                  <span key="f" className="flex items-center gap-1.5 text-primary">
                    <Paperclip className="size-3.5" />
                    {c.file}
                  </span>
                ) : (
                  <span key="f" className="text-muted-foreground">
                    Sem anexo
                  </span>
                ),
              ])}
            />
          </Panel>
        </div>
      )}
      <DemoModal title="Nova Campanha" open={modal === "campanha"} onClose={close}>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const services = readServices(f);
            if (!services.length) {
              toast.error("Escolha ao menos um serviço.");
              return;
            }
            const start = fromInputDate(String(f.get("start")));
            const end = fromInputDate(String(f.get("end")));
            if (dateKey(end) < dateKey(start)) {
              toast.error("O fim do período deve ser depois do início.");
              return;
            }
            addCampaign({
              name: String(f.get("name")),
              client: String(f.get("client")),
              services,
              period: `${start.slice(0, 5)} – ${end.slice(0, 5)}`,
              goal: services.includes("Panfletagem") ? Number(f.get("goal")) || 0 : 0,
              spots: services.includes("Motorádio") ? Number(f.get("spots")) || 0 : 0,
              videos: services.includes("TV Indoor") ? Number(f.get("videos")) || 0 : 0,
              cost: Number(f.get("cost")) || 0,
            });
            close();
            toast.success("Campanha criada");
          }}
        >
          <label>
            Nome da campanha
            <input name="name" required placeholder="Volta às Aulas" />
          </label>
          <label>
            Cliente
            <select name="client">
              {clients.map((c) => (
                <option key={c.name}>{c.name}</option>
              ))}
            </select>
          </label>
          <ServiceChecks />
          <div className="grid grid-cols-2 gap-3">
            <label>
              Início
              <input name="start" type="date" required defaultValue="2026-12-01" />
            </label>
            <label>
              Fim
              <input name="end" type="date" required defaultValue="2026-12-20" />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <label>
              Meta de panfletos
              <input name="goal" type="number" min="0" placeholder="10000" />
            </label>
            <label>
              Spots de áudio
              <input name="spots" type="number" min="0" placeholder="60" />
            </label>
            <label>
              Vídeos de TV
              <input name="videos" type="number" min="0" placeholder="2" />
            </label>
          </div>
          <label>
            Valor (R$)
            <input name="cost" type="number" min="0" step="0.01" required placeholder="4500" />
          </label>
          <Button type="submit">Salvar campanha</Button>
        </form>
      </DemoModal>
      <DemoModal title="Novo Cliente" open={modal === "cliente"} onClose={close}>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const name = String(f.get("name")).trim();
            if (clients.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
              toast.error("Já existe um cliente com este nome.");
              return;
            }
            addClient({ name, contact: String(f.get("contact")) });
            close();
            toast.success("Cliente cadastrado");
          }}
        >
          <label>
            Nome do cliente
            <input name="name" required placeholder="Ótica Boa Vista" />
          </label>
          <label>
            Contato
            <input name="contact" required placeholder="Nome do responsável" />
          </label>
          <Button type="submit">Salvar cliente</Button>
        </form>
      </DemoModal>
      <DemoModal title="Cadastrar Contrato" open={modal === "contrato"} onClose={close}>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const services = readServices(f);
            if (!services.length) {
              toast.error("Escolha ao menos um serviço.");
              return;
            }
            const start = fromInputDate(String(f.get("start")));
            const end = fromInputDate(String(f.get("end")));
            if (dateKey(end) < dateKey(start)) {
              toast.error("O fim da vigência deve ser depois do início.");
              return;
            }
            const code = addContract({
              client: String(f.get("client")),
              start,
              end,
              value: Number(f.get("value")) || 0,
              services,
              ...(fileName ? { file: fileName } : {}),
            });
            close();
            toast.success(`Contrato ${code} cadastrado`);
          }}
        >
          <label>
            Cliente
            <select name="client">
              {clients.map((c) => (
                <option key={c.name}>{c.name}</option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label>
              Início da vigência
              <input name="start" type="date" required defaultValue="2026-12-01" />
            </label>
            <label>
              Fim da vigência
              <input name="end" type="date" required defaultValue="2027-05-31" />
            </label>
          </div>
          <label>
            Valor (R$)
            <input name="value" type="number" min="0" step="0.01" required placeholder="12000" />
          </label>
          <ServiceChecks />
          <label>
            Arquivo do contrato
            <input
              type="file"
              accept=".pdf,.doc,.docx,image/*"
              className="text-[10px]"
              onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
            />
          </label>
          {fileName && (
            <p className="flex items-center gap-1.5 text-xs text-primary">
              <Paperclip className="size-3.5" />
              Anexado: {fileName}
            </p>
          )}
          <Button type="submit">Salvar contrato</Button>
        </form>
      </DemoModal>
    </>
  );
}
