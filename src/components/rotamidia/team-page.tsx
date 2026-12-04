import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, MapPin, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { DemoModal, PageHeading, Status, TabButtons } from "./shared";
import { fieldPhoto, type Agent } from "./demo-data";
import { getHub } from "./network-data";
import { isExpiredLicense } from "./demo-rules";
import { fromInputDate } from "./backoffice-data";

type Draft = {
  id: number | null;
  name: string;
  role: Agent["role"];
  status: string;
  shift: string;
  hubId: string;
  vehicle: string;
  plate: string;
  cnh: string;
};
const STATUSES = ["Online", "Em rota", "Em pausa", "Offline"];
const toInput = (date: string) =>
  /^\d{2}\/\d{2}\/\d{4}$/.test(date) ? date.split("/").reverse().join("-") : "2027-08-20";

export function TeamPage() {
  const {
    agents,
    setAgents,
    setSelectedAgent,
    bikes,
    networkHubs: hubs,
    networkPolos: polos,
  } = useDemo();
  const [tab, setTab] = useState("Equipe");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("Todos");
  const [draft, setDraft] = useState<Draft | null>(null);
  const set = (patch: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...patch } : d));
  const bikeOf = (a: Agent) => bikes.find((b) => b.rider === a.name);
  const place = (hubId?: string) => {
    const hub = getHub(hubId, hubs);
    return hub
      ? { polo: polos.find((p) => p.id === hub.polo)?.name ?? hub.polo, hub: hub.name }
      : undefined;
  };
  function edit(a: Agent) {
    const bike = bikeOf(a);
    setDraft({
      id: a.id,
      name: a.name,
      role: a.role,
      status: a.status,
      shift: a.shift,
      hubId: a.hubId ?? hubs[0]?.id ?? "",
      vehicle: a.vehicle ?? bike?.model ?? "",
      plate: a.plate ?? bike?.plate ?? "",
      cnh: toInput(a.cnh),
    });
  }
  function save() {
    if (!draft || !draft.name.trim()) return;
    const hub = getHub(draft.hubId, hubs);
    const rider = draft.role === "Motoboy";
    const fields = {
      name: draft.name.trim(),
      role: draft.role,
      status: draft.status,
      shift: draft.shift,
      hubId: draft.hubId,
      cnh: rider ? fromInputDate(draft.cnh) : "Não se aplica",
      vehicle: rider ? draft.vehicle : "",
      plate: rider ? draft.plate : "",
    };
    if (draft.id === null)
      setAgents((list) => [
        ...list,
        {
          ...fields,
          id: Date.now(),
          photo: agents[0]?.photo ?? fieldPhoto,
          x: (hub?.x ?? 400) + 1,
          y: (hub?.y ?? 200) + 1,
        },
      ]);
    else {
      const id = draft.id;
      setAgents((list) =>
        list.map((a) =>
          a.id === id
            ? {
                ...a,
                ...fields,
                // Mudou de loja: o agente passa a operar a partir da nova base.
                ...(hub && a.hubId !== draft.hubId ? { x: hub.x + 1, y: hub.y + 1 } : {}),
              }
            : a,
        ),
      );
    }
    toast.success(draft.id === null ? "Agente cadastrado" : "Dados do agente salvos");
    setDraft(null);
  }
  return (
    <>
      <PageHeading
        title="Equipe e Frota"
        description="Pessoas, documentos e escalas que movem sua operação."
      >
        <Button
          onClick={() =>
            setDraft({
              id: null,
              name: "",
              role: "Motoboy",
              status: "Offline",
              shift: "08:00 – 17:00",
              hubId: hubs[0]?.id ?? "",
              vehicle: "",
              plate: "",
              cnh: "2027-08-20",
            })
          }
        >
          <Plus />
          Cadastrar agente
        </Button>
      </PageHeading>
      <TabButtons items={["Equipe", "Escala semanal"]} value={tab} onChange={setTab} />
      {tab === "Equipe" ? (
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">
              Agentes cadastrados <span className="text-muted-foreground">{agents.length}</span>
            </h2>
            <div className="flex gap-2">
              <input
                aria-label="Buscar agente"
                placeholder="Buscar agente..."
                className="max-w-44 text-xs"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <select
                aria-label="Filtrar função"
                className="max-w-32 text-xs"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option>Todos</option>
                <option>Motoboy</option>
                <option>Promotor</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>AGENTE</th>
                  <th>FUNÇÃO</th>
                  <th>POLO / LOJA VINCULADA</th>
                  <th>STATUS</th>
                  <th>TURNO</th>
                  <th>VEÍCULO</th>
                  <th>VALIDADE CNH</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {agents
                  .filter(
                    (a) =>
                      a.name.toLowerCase().includes(query.toLowerCase()) &&
                      (role === "Todos" || a.role === role),
                  )
                  .map((a) => {
                    const where = place(a.hubId);
                    const bike = bikeOf(a);
                    const vehicle = a.vehicle ?? bike?.model;
                    return (
                      <tr key={a.id}>
                        <td>
                          <div className="flex items-center gap-3">
                            <img src={a.photo} alt={a.name} className="avatar" />
                            <span className="font-medium">{a.name}</span>
                          </div>
                        </td>
                        <td>{a.role}</td>
                        <td>
                          {where ? (
                            <>
                              {where.hub}
                              <span className="mt-1 block text-[10px] text-muted-foreground">
                                {where.polo}
                              </span>
                            </>
                          ) : (
                            <span className="text-muted-foreground">Sem vínculo</span>
                          )}
                        </td>
                        <td>
                          <Status value={a.status} />
                        </td>
                        <td>{a.shift}</td>
                        <td>
                          {a.role === "Motoboy" && vehicle ? (
                            <>
                              {vehicle}
                              <span className="mt-1 block text-[10px] text-muted-foreground">
                                {a.plate ?? bike?.plate}
                                {bike?.status === "Em Manutenção" && " • Em Manutenção"}
                              </span>
                            </>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td>
                          {isExpiredLicense(a.cnh) ? (
                            <span className="status status-alert">{a.cnh} • Vencida</span>
                          ) : (
                            a.cnh
                          )}
                        </td>
                        <td>
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-xs"
                              aria-label={`Editar ${a.name}`}
                              onClick={() => edit(a)}
                            >
                              <Pencil />
                              Editar / Gerenciar
                            </Button>
                            <Button
                              asChild
                              variant="ghost"
                              size="sm"
                              className="text-xs text-primary"
                            >
                              <Link to="/" onClick={() => setSelectedAgent(a.id)}>
                                <MapPin />
                                Ver no mapa
                              </Link>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>AGENTE</th>
                {["Seg 23", "Ter 24", "Qua 25", "Qui 26", "Sex 27", "Sáb 28", "Dom 29"].map((d) => (
                  <th key={d}>{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {agents.map((a) => (
                <tr key={a.id}>
                  <td>{a.name}</td>
                  {Array.from({ length: 7 }, (_, i) => (
                    <td key={i}>
                      {i < 5 ? (
                        <span className="status status-online">{a.shift}</span>
                      ) : (
                        <span className="text-muted-foreground">Folga</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <DemoModal
        title={draft?.id === null ? "Cadastrar agente" : "Editar / Gerenciar agente"}
        open={draft !== null}
        onClose={() => setDraft(null)}
      >
        {draft && (
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <label>
              Nome completo
              <input
                required
                value={draft.name}
                onChange={(e) => set({ name: e.target.value })}
                placeholder="Nome do agente"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label>
                Função
                <select
                  value={draft.role}
                  onChange={(e) =>
                    set({ role: e.target.value === "Motoboy" ? "Motoboy" : "Promotor" })
                  }
                >
                  <option>Motoboy</option>
                  <option>Promotor</option>
                </select>
              </label>
              <label>
                Status
                <select value={draft.status} onChange={(e) => set({ status: e.target.value })}>
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Polo / Loja Vinculada
              <select value={draft.hubId} onChange={(e) => set({ hubId: e.target.value })}>
                {polos.map((p) => (
                  <optgroup key={p.id} label={p.name}>
                    {hubs
                      .filter((h) => h.polo === p.id)
                      .map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name} • {h.city}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <label>
              Turno
              <input
                required
                value={draft.shift}
                onChange={(e) => set({ shift: e.target.value })}
                placeholder="08:00 – 17:00"
              />
            </label>
            {draft.role === "Motoboy" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <label>
                    Veículo
                    <input
                      value={draft.vehicle}
                      onChange={(e) => set({ vehicle: e.target.value })}
                      placeholder="Honda CG 160"
                    />
                  </label>
                  <label>
                    Placa
                    <input
                      value={draft.plate}
                      onChange={(e) => set({ plate: e.target.value })}
                      placeholder="ABC1D23"
                    />
                  </label>
                </div>
                <label>
                  Validade da CNH
                  <input
                    type="date"
                    required
                    value={draft.cnh}
                    onChange={(e) => set({ cnh: e.target.value })}
                  />
                </label>
              </>
            )}
            {draft.id === null && (
              <label>
                Documento
                <input type="file" accept="image/*,.pdf" className="text-[10px]" />
              </label>
            )}
            <Button type="submit">
              <CheckCircle2 />
              {draft.id === null ? "Cadastrar agente" : "Salvar alterações"}
            </Button>
          </form>
        )}
      </DemoModal>
    </>
  );
}
