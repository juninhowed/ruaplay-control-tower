import { useState } from "react";
import { Check, Flag, MapPin, Play, Undo2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { DemoModal, Status } from "./shared";
import { OperationMap } from "./operation-map";
import { formatBRL } from "./field-ops-data";
import { distanceKm, formatKm, type MapPoint } from "./network-data";
import {
  DEMO_TODAY_INPUT,
  blockedRiders,
  fromInputDate,
  radioActions,
  type RadioAction,
  type RadioRoute,
} from "./backoffice-data";

const actionIcon = { Aceitar: Check, Recusar: X, "Iniciar rota": Play, Concluir: Flag };
export function routeKm(points: MapPoint[]) {
  return points.reduce((km, p, i) => {
    const prev = points[i - 1];
    return km + (prev ? distanceKm(prev, p) * 1.3 : 0);
  }, 0);
}
/** Botões que simulam o que o motoboy faria no aplicativo. */
export function RadioSimButtons({ route }: { route: RadioRoute }) {
  const { actOnRadioRoute } = useDemo();
  const actions = radioActions(route.status);
  if (!actions.length) return null;
  const done: Record<RadioAction, string> = {
    Aceitar: `${route.courier} aceitou a rota #${route.id}`,
    Recusar: `${route.courier} recusou a rota #${route.id}`,
    "Iniciar rota": `Rota #${route.id} em rota de áudio`,
    Concluir: `Rota #${route.id} concluída`,
  };
  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((a) => {
        const Icon = actionIcon[a];
        const label = a === "Aceitar" ? "Simular aceite" : a === "Recusar" ? "Simular recusa" : a;
        return (
          <Button
            key={a}
            size="sm"
            variant={a === "Recusar" ? "outline" : "default"}
            className="h-7 flex-1 text-[11px]"
            aria-label={`${label} • rota ${route.id}`}
            onClick={() => {
              actOnRadioRoute(route.id, a);
              (a === "Recusar" ? toast.warning : toast.success)(done[a]);
            }}
          >
            <Icon />
            {label}
          </Button>
        );
      })}
    </div>
  );
}
export function RadioRouteCard({
  route,
  selected,
  onSelect,
}: {
  route: RadioRoute;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <article className={`panel p-4 ${selected ? "ring-1 ring-primary" : ""}`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <strong className="text-xs">Rota #{route.id}</strong>
        <Status value={route.status} />
      </div>
      <span className="mb-2 inline-block rounded bg-media-soft px-1.5 py-0.5 text-[9px] font-semibold text-media">
        [Motorádio]
      </span>
      <p className="text-xs font-semibold">{route.name}</p>
      <p className="mb-3 mt-1 text-[10px] text-primary">{route.spot}</p>
      <div className="mb-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
        <span>
          {route.date.slice(0, 5)} • {route.start}–{route.end}
        </span>
        <span>{route.neighborhoods}</span>
        <span>{route.courier}</span>
        <span>{formatBRL(route.fee)}</span>
      </div>
      <div className="grid gap-2">
        <RadioSimButtons route={route} />
        <Button variant="outline" className="w-full text-xs" onClick={onSelect}>
          <MapPin />
          Ver trajeto
        </Button>
      </div>
    </article>
  );
}
export function RadioRouteModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (id: number) => void;
}) {
  const { agents, bikes, campaigns, addRadioRoute, networkPolos: polos, polo, setPolo } = useDemo();
  const [points, setPoints] = useState<MapPoint[]>([]);
  const blocked = blockedRiders(bikes);
  const couriers = agents.filter((a) => a.role === "Motoboy");
  const firstFree = couriers.find((a) => !blocked.includes(a.name));
  const spots = campaigns.filter((c) => c.services.includes("Motorádio"));
  const close = () => {
    setPoints([]);
    onClose();
  };
  return (
    <DemoModal
      title="Nova Rota de Motorádio"
      description="Propaganda volante: o motoboy percorre o trajeto tocando o spot de áudio."
      open={open}
      onClose={close}
    >
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const start = String(f.get("start"));
          const end = String(f.get("end"));
          if (points.length < 2) {
            toast.error("Marque ao menos 2 pontos de passagem no mapa.");
            return;
          }
          if (end <= start) {
            toast.error("O horário de fim deve ser depois do início.");
            return;
          }
          const courier = String(f.get("courier"));
          const id = addRadioRoute({
            name: String(f.get("name")),
            spot: String(f.get("spot")),
            poloId: String(f.get("polo")),
            neighborhoods: String(f.get("neighborhoods")),
            waypoints: points,
            date: fromInputDate(String(f.get("date"))),
            start,
            end,
            fee: Number(f.get("fee")) || 0,
            courier,
          });
          close();
          onCreated(id);
          toast.success(`Rota #${id} criada • aguardando aceite de ${courier}`);
        }}
      >
        <label>
          Nome da Rota
          <input name="name" required placeholder="Volante Fazenda Rio Grande" />
        </label>
        <label>
          Campanha / Spot de Áudio
          <select name="spot">
            {spots.map((c) => (
              <option key={c.id}>{c.name} • Spot 30 s</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label>
            Polo
            <select
              name="polo"
              defaultValue={polo === "todos" ? polos[0]?.id : polo}
              onChange={(e) => setPolo(e.target.value)}
            >
              {polos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Bairros
            <input name="neighborhoods" required placeholder="Centro, Iguaçu" />
          </label>
        </div>
        <div>
          <p className="mb-2 text-xs font-medium">Trajeto / Pontos de passagem</p>
          <div className="fence-draft-map">
            <OperationMap
              hideAgents
              drawing
              vertices={points}
              onDraw={(x, y) => setPoints((list) => [...list, { x, y }])}
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span>
              {points.length} pontos •{" "}
              {points.length < 2
                ? "Clique no mapa na ordem do percurso."
                : `cerca de ${formatKm(routeKm(points))}`}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={!points.length}
              onClick={() => setPoints((list) => list.slice(0, -1))}
            >
              <Undo2 />
              Desfazer ponto
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <label>
            Data
            <input name="date" type="date" required defaultValue={DEMO_TODAY_INPUT} />
          </label>
          <label>
            Início
            <input name="start" type="time" required defaultValue="09:00" />
          </label>
          <label>
            Fim
            <input name="end" type="time" required defaultValue="12:00" />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label>
            Valor / Comissão (R$)
            <input name="fee" type="number" min="0" step="0.01" required defaultValue="180" />
          </label>
          <label>
            Motoboy designado
            <select name="courier" defaultValue={firstFree?.name}>
              {couriers.map((a) => (
                <option key={a.id} value={a.name} disabled={blocked.includes(a.name)}>
                  {a.name}
                  {blocked.includes(a.name) ? " • moto em manutenção" : ""}
                </option>
              ))}
            </select>
          </label>
        </div>
        <Button type="submit" disabled={!firstFree || !spots.length}>
          Criar rota e enviar ao motoboy
        </Button>
      </form>
    </DemoModal>
  );
}
