import { useState } from "react";
import { MapPin, PenTool, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { DemoModal, Status } from "./shared";
import { OperationMap } from "./operation-map";
import { PoloSelector } from "./polo-selector";
import { getHub, matchesPolo, type MapPoint } from "./network-data";
import { isInsideFence, promoterNames, reservePromoters } from "./field-ops-data";
import { livePosition } from "./tracking-data";

/** Posição atual de cada promotor em campo, pelo nome. */
export function usePromoterPositions() {
  const { agents, trackingTick } = useDemo();
  const positions: Record<string, MapPoint | undefined> = {};
  agents
    .filter((a) => a.role === "Promotor" && a.status !== "Offline")
    .forEach((a) => {
      positions[a.name] = livePosition(a, trackingTick);
    });
  return positions;
}
export type FenceDraftValue = {
  name: string;
  hubId: string;
  tolerance: number;
  readings: number;
  vertices: MapPoint[];
};
export const emptyFenceDraft: FenceDraftValue = {
  name: "",
  hubId: "araucaria",
  tolerance: 25,
  readings: 3,
  vertices: [],
};
export function isFenceDraftReady(draft: FenceDraftValue) {
  return draft.vertices.length >= 3 && draft.name.trim().length > 0;
}
/** Campos e mapa para desenhar uma cerca; usado na aba Cercas e dentro de "Nova rota". */
export function FenceDraft({
  value,
  onChange,
  compactMap = false,
}: {
  value: FenceDraftValue;
  onChange: (next: FenceDraftValue) => void;
  compactMap?: boolean;
}) {
  const { networkHubs: hubs, setPolo, polo } = useDemo();
  const hub = getHub(value.hubId, hubs);
  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-3">
        <label>
          Unidade base
          <select
            value={value.hubId}
            onChange={(e) => {
              onChange({ ...value, hubId: e.target.value, vertices: [] });
              if (polo !== "todos") setPolo("todos");
            }}
          >
            {hubs.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Nome da cerca
          <input
            value={value.name}
            onChange={(e) => onChange({ ...value, name: e.target.value })}
            placeholder="Cruzamento / endereço"
          />
        </label>
      </div>
      <div className={compactMap ? "fence-draft-map" : ""}>
        <OperationMap
          hideAgents
          drawing
          vertices={value.vertices}
          pins={hub ? [{ x: hub.x, y: hub.y }] : []}
          onDraw={(x, y) => onChange({ ...value, vertices: [...value.vertices, { x, y }] })}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span>
          {value.vertices.length} pontos marcados •{" "}
          {value.vertices.length < 3
            ? "Clique no mapa para marcar ao menos 3 pontos."
            : "Perímetro pronto."}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!value.vertices.length}
          onClick={() => onChange({ ...value, vertices: value.vertices.slice(0, -1) })}
        >
          <Undo2 />
          Desfazer ponto
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label>
          Raio de tolerância (m)
          <input
            type="number"
            min="0"
            max="500"
            value={value.tolerance}
            onChange={(e) => onChange({ ...value, tolerance: Number(e.target.value) })}
          />
        </label>
        <label>
          Alertar após leituras GPS fora
          <input
            type="number"
            min="1"
            max="20"
            value={value.readings}
            onChange={(e) => onChange({ ...value, readings: Number(e.target.value) })}
          />
        </label>
      </div>
    </div>
  );
}
export function FencesPanel() {
  const { polo, networkHubs: hubs, fences, addFence, updateFence, flyerRoutes } = useDemo();
  const positions = usePromoterPositions();
  const [drawOpen, setDrawOpen] = useState(false);
  const [draft, setDraft] = useState(emptyFenceDraft);
  const [editing, setEditing] = useState<string | null>(null);
  const current = fences.find((f) => f.id === editing);
  const visible = fences.filter((f) => matchesPolo(f.hubId, polo, hubs));
  const people = [...promoterNames, ...reservePromoters.map((r) => r.name)];
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <PoloSelector />
        <Button
          onClick={() => {
            setDraft(emptyFenceDraft);
            setDrawOpen(true);
          }}
        >
          <PenTool />
          Desenhar nova cerca
        </Button>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="panel self-start">
          <div className="panel-head">
            <h2 className="panel-title">Perímetros de atuação</h2>
            <span className="text-xs text-muted-foreground">{visible.length} cercas</span>
          </div>
          <OperationMap fence live />
        </section>
        <section className="space-y-3">
          {visible.map((f) => {
            const position = positions[f.promoter];
            return (
              <article key={f.id} className="panel p-4">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                  <h3 className="text-sm font-semibold">{f.name}</h3>
                </div>
                <p className="my-3 text-xs text-muted-foreground">
                  {getHub(f.hubId, hubs)?.name} • {f.promoter || "Sem promotor fixo"} • {f.time}
                </p>
                {position ? (
                  <Status
                    value={isInsideFence(position, f) ? "Dentro do perímetro" : "Fora do perímetro"}
                  />
                ) : (
                  <Status value="Sem promotor em campo" />
                )}
                <p className="mt-3 text-[10px] text-muted-foreground">
                  Tolerância: {f.tolerance} m • Alerta após {f.readings} leituras fora •{" "}
                  {flyerRoutes.filter((r) => r.fenceId === f.id).length} rotas
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 w-full text-xs"
                  onClick={() => setEditing(f.id)}
                >
                  Configurar cerca
                </Button>
              </article>
            );
          })}
          {!visible.length && <p className="empty-note">Nenhuma cerca neste polo.</p>}
        </section>
      </div>
      <DemoModal
        title="Configurações da cerca"
        description={current?.name ?? ""}
        open={!!current}
        onClose={() => setEditing(null)}
      >
        {current && (
          <form
            key={current.id}
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              updateFence(current.id, {
                tolerance: Number(f.get("tolerance")),
                readings: Number(f.get("readings")),
                promoter: String(f.get("promoter")),
              });
              setEditing(null);
              toast.success("Configurações da cerca salvas");
            }}
          >
            <label>
              Promotor fixo
              <select name="promoter" defaultValue={current.promoter}>
                <option value="">Sem promotor fixo</option>
                {people.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label>
              Raio de tolerância (m)
              <input
                name="tolerance"
                required
                type="number"
                min="0"
                max="500"
                defaultValue={current.tolerance}
              />
            </label>
            <label>
              Alertar após leituras GPS seguidas fora
              <input
                name="readings"
                required
                type="number"
                min="1"
                max="20"
                defaultValue={current.readings}
              />
            </label>
            <Button type="submit">Salvar configurações da cerca</Button>
          </form>
        )}
      </DemoModal>
      <DemoModal
        title="Nova cerca virtual"
        description="Marque os cantos do perímetro no mapa."
        open={drawOpen}
        onClose={() => setDrawOpen(false)}
      >
        <FenceDraft value={draft} onChange={setDraft} compactMap />
        <Button
          disabled={!isFenceDraftReady(draft)}
          onClick={() => {
            addFence({
              name: draft.name.trim(),
              hubId: draft.hubId,
              polygon: draft.vertices,
              tolerance: draft.tolerance,
              readings: draft.readings,
              promoter: "",
              time: "09:00 – 18:00",
            });
            setDrawOpen(false);
            toast.success("Cerca salva • já pode ser usada em novas rotas");
          }}
        >
          Salvar cerca
        </Button>
      </DemoModal>
    </>
  );
}
