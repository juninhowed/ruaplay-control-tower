import { useState } from "react";
import { BellRing, ImageIcon, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDemo } from "./demo-state";
import { DataTable, DemoModal, PageHeading, Panel, Status, TabButtons } from "./shared";
import {
  INCIDENT_ORIGINS,
  INCIDENT_STATUSES,
  incidentTypes,
  nextIncidentStatus,
  type Incident,
  type IncidentOrigin,
  type IncidentStatus,
  type SimulatedSource,
} from "./backoffice-data";

export function IncidentsPage() {
  const { incidents, addIncident, setIncidentStatus, simulateIncident, agents, tvs } = useDemo();
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState("Todas");
  const [newOrigin, setNewOrigin] = useState<IncidentOrigin>("Gestão");
  const [image, setImage] = useState<{ name: string; url: string } | null>(null);
  const [viewing, setViewing] = useState<Incident | null>(null);
  const list = incidents.filter((i) => origin === "Todas" || i.origin === origin);
  const owners =
    newOrigin === "Alerta TV"
      ? tvs.map((t) => t.name)
      : agents
          .filter(
            (a) =>
              newOrigin === "Gestão" ||
              a.role === (newOrigin === "App Promotor" ? "Promotor" : "Motoboy"),
          )
          .map((a) => a.name);
  const close = () => {
    setOpen(false);
    setImage(null);
    setNewOrigin("Gestão");
  };
  return (
    <>
      <PageHeading
        title="Ocorrências"
        description="Registros vindos dos aplicativos, das TVs e da gestão, em um só lugar."
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <BellRing />
              Simular Alerta
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {(["Promotor", "Motoboy", "TV"] satisfies SimulatedSource[]).map((s) => (
              <DropdownMenuItem
                key={s}
                onSelect={() => {
                  const created = simulateIncident(s);
                  setOrigin("Todas");
                  toast.warning(`Nova ocorrência #${created.id} • ${created.origin}`, {
                    description: `${created.owner}: ${created.text}`,
                  });
                }}
              >
                Alerta de {s}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button onClick={() => setOpen(true)}>
          <Plus />
          Registrar ocorrência
        </Button>
      </PageHeading>
      <TabButtons items={["Todas", ...INCIDENT_ORIGINS]} value={origin} onChange={setOrigin} />
      <Panel
        title="Registro de ocorrências"
        note={`${list.filter((i) => i.status !== "Resolvida").length} em aberto de ${list.length}`}
      >
        <DataTable
          head={[
            "Nº",
            "Origem",
            "Tipo",
            "Descrição",
            "Agente / equipamento",
            "Quando",
            "Status",
            "",
          ]}
          rows={list.map((i) => [
            `#${i.id}`,
            <span key="o" className="status status-offline">
              {i.origin}
            </span>,
            <strong key="t">{i.type}</strong>,
            <span key="d">
              {i.text}
              {i.image && (
                <Button
                  variant="link"
                  className="ml-2 h-auto p-0 text-[10px]"
                  onClick={() => setViewing(i)}
                >
                  <ImageIcon className="size-3" />
                  Ver imagem
                </Button>
              )}
            </span>,
            i.owner,
            i.time,
            <Status key="s" value={i.status} />,
            <span key="a" className="flex items-center gap-2">
              <select
                aria-label={`Status da ocorrência ${i.id}`}
                className="h-8 w-auto py-1 text-[11px]"
                value={i.status}
                onChange={(e) => setIncidentStatus(i.id, e.target.value as IncidentStatus)}
              >
                {INCIDENT_STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {i.status !== "Resolvida" && (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => setIncidentStatus(i.id, nextIncidentStatus(i.status))}
                >
                  {i.status === "Aberta" ? "Iniciar análise" : "Resolver"}
                </Button>
              )}
            </span>,
          ])}
        />
      </Panel>
      <DemoModal title="Registrar ocorrência" open={open} onClose={close}>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const id = addIncident({
              type: String(f.get("type")),
              text: String(f.get("text")),
              owner: String(f.get("owner")),
              origin: newOrigin,
              status: String(f.get("status")) as IncidentStatus,
              time: "Agora",
              ...(image ? { image: image.url } : {}),
            });
            setOrigin("Todas");
            close();
            toast.success(`Ocorrência #${id} registrada`);
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <label>
              Origem
              <select
                value={newOrigin}
                onChange={(e) => setNewOrigin(e.target.value as IncidentOrigin)}
              >
                {INCIDENT_ORIGINS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <label>
              {newOrigin === "Alerta TV" ? "Equipamento" : "Agente"}
              <select name="owner" key={newOrigin}>
                {owners.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label>
              Tipo
              <select
                name="type"
                key={newOrigin}
                defaultValue={newOrigin === "Alerta TV" ? "Equipamento parado" : "Acidente"}
              >
                {incidentTypes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Status
              <select name="status">
                {INCIDENT_STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Descrição
            <textarea name="text" rows={3} required placeholder="O que aconteceu e onde" />
          </label>
          <label>
            Imagem da ocorrência
            <input
              type="file"
              accept="image/*"
              className="text-[10px]"
              onChange={(e) => {
                const file = e.target.files?.[0];
                setImage(file ? { name: file.name, url: URL.createObjectURL(file) } : null);
              }}
            />
          </label>
          {image && (
            <div className="flex items-center gap-3 text-xs text-primary">
              <img
                src={image.url}
                alt="Prévia da imagem"
                className="size-12 rounded object-cover"
              />
              {image.name}
            </div>
          )}
          <Button type="submit">Salvar ocorrência</Button>
        </form>
      </DemoModal>
      <DemoModal
        title={viewing ? `Ocorrência #${viewing.id}` : "Ocorrência"}
        open={viewing !== null}
        onClose={() => setViewing(null)}
      >
        {viewing?.image && (
          <img src={viewing.image} alt={viewing.text} className="w-full rounded object-contain" />
        )}
        <p className="text-xs text-muted-foreground">{viewing?.text}</p>
      </DemoModal>
    </>
  );
}
