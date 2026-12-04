import { useEffect, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  TileLayer,
  Polygon,
  Polyline,
  Marker,
  CircleMarker,
  ZoomControl,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { Store } from "lucide-react";
import { useDemo } from "./demo-state";
import { matchesPolo, orderEndpoints, project, unproject, type MapPoint } from "./network-data";
import { isInsideFence } from "./field-ops-data";
import { livePosition } from "./tracking-data";
import { useRoadRoute } from "./road-route";
import type { OperationMapProps } from "./operation-map";

const BIKE =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>';
const PERSON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
const icons = new Map<string, L.DivIcon>();
function pin(tone: string, content: string, size = 26) {
  const key = `${tone}|${content}|${size}`;
  let icon = icons.get(key);
  if (!icon) {
    icon = L.divIcon({
      className: "",
      html: `<span class="pin pin-${tone}" style="width:${size}px;height:${size}px">${content}</span>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });
    icons.set(key, icon);
  }
  return icon;
}
const ll = (p: MapPoint) => unproject(p);

function Fit({ points }: { points: MapPoint[] }) {
  const map = useMap();
  const key = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(";");
  useEffect(() => {
    if (!points.length) return;
    const fit = () => {
      map.invalidateSize();
      map.fitBounds(L.latLngBounds(points.map(ll)), {
        padding: [36, 36],
        maxZoom: 16,
        animate: false,
      });
    };
    fit();
    // O mapa pode nascer antes de o painel ter o tamanho final (modais, abas, celular).
    const observer = new ResizeObserver(fit);
    observer.observe(map.getContainer());
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}
function DrawClicks({ onDraw }: { onDraw: (x: number, y: number) => void }) {
  useMapEvents({
    click(e) {
      const p = project(e.latlng.lat, e.latlng.lng);
      onDraw(p.x, p.y);
    },
  });
  return null;
}

export default function LeafletMap({
  route = false,
  orderId = 0,
  fence = false,
  fenceIds,
  compact = false,
  drawing = false,
  onDraw,
  vertices = [],
  live = false,
  agentIds,
  track = [],
  planned = [],
  replayPosition,
  hideAgents = false,
  selectedStop = -1,
  onStop,
  pins = [],
}: OperationMapProps) {
  const {
    agents,
    tvs,
    consultLocation,
    selectedAgent,
    polo,
    orders,
    setSelectedHub,
    trackingTick,
    fences,
    networkHubs: hubs,
    networkPolos: polos,
  } = useDemo();
  const [layer, setLayer] = useState("Todos");
  const visibleHubs = hubs.filter((h) => polo === "todos" || h.polo === polo);
  const order = route
    ? (orders.find((o) => o.id === orderId) ??
      orders.find((o) => matchesPolo(o.originHub, polo, hubs)))
    : undefined;
  const ends = order ? orderEndpoints(order, hubs) : undefined;
  const road = useRoadRoute(ends?.from, ends?.to);
  const shownFences = fenceIds
    ? fences.filter((f) => fenceIds.includes(f.id))
    : fence || live
      ? fences.filter((f) => matchesPolo(f.hubId, polo, hubs))
      : [];
  const shownAgents = hideAgents
    ? []
    : agents
        .filter(
          (a) =>
            (!agentIds || agentIds.includes(a.id)) &&
            matchesPolo(a.hubId, polo, hubs) &&
            (layer === "Todos" || layer === (a.role === "Motoboy" ? "Motoboys" : "Promotores")),
        )
        .map((a) => {
          const position = live ? livePosition(a, trackingTick) : { x: a.x, y: a.y };
          const own = fences.find((f) => f.promoter === a.name);
          const outside = a.role === "Promotor" && !!own && !isInsideFence(position, own);
          const tone =
            a.status === "Offline"
              ? "offline"
              : a.role === "Motoboy"
                ? "courier"
                : outside
                  ? "outside"
                  : "inside";
          const state =
            a.status === "Offline"
              ? "offline"
              : a.role === "Motoboy"
                ? a.status.toLocaleLowerCase("pt-BR")
                : outside
                  ? "fora da cerca"
                  : "dentro da cerca";
          return { agent: a, position, tone, state, outside };
        });
  const outsideNames = shownAgents.filter((a) => a.outside).map((a) => a.agent.name);
  const focus: MapPoint[] = ends
    ? [ends.from, ends.to]
    : pins.length || fenceIds?.length
      ? [...pins, ...shownFences.flatMap((f) => (fenceIds ? f.polygon : []))]
      : track.length
        ? track
        : visibleHubs;
  const start = visibleHubs[0] ?? hubs[0];
  return (
    <>
      <MapContainer
        center={start ? ll(start) : [-25.55, -49.32]}
        zoom={11}
        zoomControl={false}
        scrollWheelZoom={!compact}
        className="map-leaflet"
        attributionControl={!compact}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        {!compact && <ZoomControl position="bottomright" />}
        <Fit points={focus.length ? focus : visibleHubs} />
        {drawing && onDraw && <DrawClicks onDraw={onDraw} />}
        {shownFences.map((f) => {
          const alert = outsideNames.includes(f.promoter);
          return (
            <Polygon
              key={f.id}
              positions={f.polygon.map(ll)}
              pathOptions={{
                className: alert ? "fence-shape fence-alert" : "fence-shape",
                weight: 2,
                dashArray: "5 4",
              }}
            />
          );
        })}
        {drawing && vertices.length > 0 && (
          <>
            <Polyline
              positions={vertices.map(ll)}
              pathOptions={{ className: "fence-shape fence-draft", weight: 2 }}
            />
            {vertices.map((v, i) => (
              <CircleMarker
                key={i}
                center={ll(v)}
                radius={5}
                pathOptions={{ className: "fence-vertex", weight: 2 }}
              />
            ))}
          </>
        )}
        {road && ends && (
          <>
            <Polyline
              positions={road.line.map(ll)}
              pathOptions={{ className: "route-line", weight: 5 }}
            />
            <Marker position={ll(ends.from)} icon={pin("route", "A", 22)} title="Coleta" />
            <Marker position={ll(ends.to)} icon={pin("route", "B", 22)} title="Entrega" />
          </>
        )}
        {visibleHubs.map((h) => {
          const tv = tvs.find((t) => t.hubId === h.id);
          const tone =
            layer === "TVs"
              ? tv?.online
                ? "tv"
                : "tv-off"
              : h.polo === "araucaria"
                ? "hub-a"
                : h.polo === "sul"
                  ? "hub-b"
                  : "hub-c";
          return (
            <Marker
              key={h.id}
              position={ll(h)}
              icon={pin(tone, String(hubs.indexOf(h) + 1), 24)}
              title={`Hub ${h.name}`}
              eventHandlers={{ click: () => !drawing && setSelectedHub(h.id) }}
            />
          );
        })}
        {layer !== "TVs" &&
          shownAgents.map(({ agent, position, tone, state }) => (
            <Marker
              key={agent.id}
              position={ll(position)}
              zIndexOffset={500}
              icon={pin(
                `${tone}${selectedAgent === agent.id ? " pin-selected" : ""}`,
                agent.role === "Motoboy" ? BIKE : PERSON,
              )}
              title={`Localizar ${agent.name} • ${state}`}
              eventHandlers={{ click: () => !drawing && consultLocation(agent.id) }}
            />
          ))}
        {pins.length > 1 && (
          <Polyline
            positions={pins.map(ll)}
            pathOptions={{ className: "pin-path", weight: 3, dashArray: "6 5" }}
          />
        )}
        {pins.map((p, i) => (
          <Marker key={`pin-${i}`} position={ll(p)} icon={pin("point", String(i + 1), 22)} />
        ))}
        {planned.length > 0 && (
          <Polyline
            positions={planned.map(ll)}
            pathOptions={{ className: "route-line", weight: 4, dashArray: "8 6" }}
          />
        )}
        {track.length > 0 && (
          <Polyline
            positions={track.map(ll)}
            pathOptions={{ className: "track-line", weight: 4 }}
          />
        )}
        {planned.length > 0 && track[1] && track[2] && track[3] && (
          <Polyline
            positions={[track[1], track[2], track[3]].map(ll)}
            pathOptions={{ className: "pin-path", weight: 6 }}
          />
        )}
        {track.map(
          (p, i) =>
            p.stopMinutes > 0 && (
              <Marker
                key={`stop-${i}`}
                position={ll(p)}
                icon={pin(selectedStop === i ? "stop pin-selected" : "stop", String(i + 1), 22)}
                title={`Parada ${i + 1}: ${p.street}`}
                eventHandlers={{ click: () => onStop?.(i) }}
              />
            ),
        )}
        {replayPosition && (
          <Marker
            position={ll(replayPosition)}
            zIndexOffset={800}
            icon={pin("courier pin-selected", BIKE)}
            title="Posição do replay"
          />
        )}
      </MapContainer>
      {!compact && !drawing && (
        <>
          <div className="map-select">
            <select
              aria-label="Camadas do mapa"
              value={layer}
              onChange={(e) => setLayer(e.target.value)}
              className="h-9 w-32 py-1 text-[11px] shadow-sm"
            >
              {["Todos", "Motoboys", "Promotores", "TVs"].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
          <div className="map-legend">
            <span className="flex items-center gap-1.5">
              <Store className="size-3" />
              {visibleHubs.length} hubs
            </span>
            {live || fence ? (
              <>
                <span className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-success" />
                  Dentro da cerca
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-destructive" />
                  Fora
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-muted-foreground" />
                  Offline
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-info" />
                  Motoboy
                </span>
              </>
            ) : (
              polos.map((p) => (
                <span key={p.id} className="flex items-center gap-1.5">
                  <span
                    className={`size-1.5 rounded-full ${p.id === "araucaria" ? "bg-primary" : p.id === "sul" ? "bg-info" : "bg-media"}`}
                  />
                  {p.id === "sul" ? "Sul / FRG" : p.name}
                </span>
              ))
            )}
          </div>
        </>
      )}
    </>
  );
}
