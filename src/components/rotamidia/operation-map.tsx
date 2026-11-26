import { useState } from "react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { Bike, UserRound, Monitor, Plus, Minus, LocateFixed, Layers, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
import { hubs, getHub, matchesPolo, polos } from "./network-data";
import { livePosition, type TrackPoint } from "./tracking-data";
import { TrackingCard } from "./tracking-card";
export function OperationMap({
  route = false,
  fence = false,
  compact = false,
  drawing = false,
  onDraw,
  vertices = [],
  polygons = [],
  orderId = 0,
  optimized = false,
  live = false,
  agentIds,
  track = [],
  planned = [],
  replayPosition,
  hideAgents = false,
  selectedStop = -1,
  onStop,
  pins = [],
}: {
  route?: boolean;
  fence?: boolean;
  compact?: boolean;
  drawing?: boolean;
  onDraw?: (x: number, y: number) => void;
  vertices?: { x: number; y: number }[];
  polygons?: { x: number; y: number }[][];
  orderId?: number;
  optimized?: boolean;
  live?: boolean;
  agentIds?: number[];
  track?: TrackPoint[];
  planned?: { x: number; y: number }[];
  replayPosition?: { x: number; y: number };
  hideAgents?: boolean;
  selectedStop?: number;
  onStop?: (index: number) => void;
  pins?: { x: number; y: number }[];
}) {
  const {
    agents,
    tvs,
    consultLocation,
    selectedAgent,
    polo,
    orders,
    setSelectedHub,
    trackingTick,
    networkHubs: hubs,
    networkPolos: polos,
  } = useDemo();
  const [layer, setLayer] = useState("Todos");
  const visibleHubs = hubs.filter((h) => polo === "todos" || h.polo === polo);
  const order =
    orders.find((o) => o.id === orderId) ??
    orders.find((o) => matchesPolo(o.originHub, polo, hubs));
  const from = getHub(order?.originHub, hubs);
  const to = getHub(order?.destinationHub, hubs);
  return (
    <div className="map-surface">
      <TransformWrapper
        initialScale={1}
        minScale={1}
        maxScale={3}
        wheel={{ step: 0.06 }}
        panning={{ disabled: drawing }}
        doubleClick={{ disabled: drawing }}
        limitToBounds
        centerOnInit
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <TransformComponent>
              <svg
                role="img"
                aria-label="Mapa esquemático da rede Mercadão em Curitiba e região"
                className="map-svg"
                viewBox="0 0 800 430"
                preserveAspectRatio="xMidYMid meet"
                onClick={(e) => {
                  if (drawing && onDraw) {
                    const svg = e.currentTarget;
                    const matrix = svg.getScreenCTM();
                    if (matrix) {
                      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
                        matrix.inverse(),
                      );
                      onDraw(p.x, p.y);
                    }
                  }
                }}
              >
                <rect width="800" height="430" fill="var(--map)" />
                <g fill="var(--map-park)" fillOpacity=".5">
                  <path d="M30 20L276 20L246 122L22 135Z" />
                  <path d="M630 44L781 20L800 234L723 245L663 173Z" />
                  <path d="M55 320L265 287L327 430L10 430Z" />
                </g>
                <g className="map-roads" strokeWidth="3">
                  <path d="M0 86L800 86M0 124L800 124M0 167L800 167M0 205L800 205M0 250L800 250M0 295L800 295M0 337L800 337M0 380L800 380M85 0L85 430M158 0L158 430M232 0L232 430M308 0L308 430M384 0L384 430M458 0L458 430M535 0L535 430M612 0L612 430M687 0L687 430M760 0L760 430" />
                </g>
                <path
                  d="M80 285L195 210L320 175L454 145L490 78"
                  fill="none"
                  stroke="var(--map-road)"
                  strokeWidth="14"
                />
                <path
                  d="M80 285L195 210L320 175L454 145L490 78"
                  fill="none"
                  stroke="var(--warning)"
                  strokeOpacity=".2"
                  strokeWidth="7"
                />
                <path
                  d="M453 145L407 255L403 363L396 430"
                  fill="none"
                  stroke="var(--map-road)"
                  strokeWidth="14"
                />
                <path
                  d="M453 145L407 255L403 363L396 430"
                  fill="none"
                  stroke="var(--warning)"
                  strokeOpacity=".2"
                  strokeWidth="7"
                />
                <path
                  d="M0 291Q197 317 256 259T578 352T800 388"
                  fill="none"
                  stroke="var(--map-water)"
                  strokeWidth="7"
                />
                <g stroke="var(--border)" strokeWidth="1.5" strokeDasharray="5 5" fill="none">
                  <path d="M58 145L260 118L263 298L50 320Z" />
                  <path d="M292 109L653 173L687 389L323 416L260 298Z" />
                  <path d="M398 30L579 35L589 138L470 200L368 136Z" />
                </g>
                <g className="map-neighborhood">
                  <text x="77" y="195">
                    ARAUCÁRIA
                  </text>
                  <text x="263" y="202">
                    CIC
                  </text>
                  <text x="460" y="59">
                    CURITIBA • CENTRO
                  </text>
                  <text x="381" y="129">
                    PORTÃO
                  </text>
                  <text x="520" y="201">
                    SÍTIO CERCADO
                  </text>
                  <text x="347" y="409">
                    FAZENDA RIO GRANDE
                  </text>
                </g>
                <g className="map-street">
                  <text x="252" y="148">
                    Fazendinha
                  </text>
                  <text x="88" y="296">
                    Corredor Araucária / Curitiba
                  </text>
                  <text x="414" y="310">
                    Eixo Sul / BR-116
                  </text>
                  <text x="662" y="331">
                    Osternack
                  </text>
                  <text x="208" y="353">
                    Rio Iguaçu
                  </text>
                </g>
                {route && from && to && (
                  <g>
                    <path
                      d={
                        optimized
                          ? `M${from.x} ${from.y} L${(from.x + to.x) / 2} ${from.y} L${(from.x + to.x) / 2} ${to.y} L${to.x} ${to.y}`
                          : `M${from.x} ${from.y} Q${(from.x + to.x) / 2} ${Math.min(from.y, to.y) - 40} ${to.x} ${to.y}`
                      }
                      fill="none"
                      stroke="var(--info)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray="8 3"
                    />
                    <text
                      x={from.x - 8}
                      y={from.y - 24}
                      fill="var(--info)"
                      fontSize="10"
                      fontWeight="700"
                    >
                      A
                    </text>
                    <text
                      x={to.x - 8}
                      y={to.y - 24}
                      fill="var(--info)"
                      fontSize="10"
                      fontWeight="700"
                    >
                      B
                    </text>
                  </g>
                )}
                {fence &&
                  visibleHubs
                    .filter((h) => ["araucaria", "centro", "izaac", "palladium"].includes(h.id))
                    .map((h) => (
                      <polygon
                        key={h.id}
                        points={`${h.x - 24},${h.y - 20} ${h.x + 27},${h.y - 25} ${h.x + 31},${h.y + 22} ${h.x - 24},${h.y + 26}`}
                        fill="var(--success)"
                        fillOpacity=".12"
                        stroke="var(--success)"
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                      />
                    ))}
                {polygons.map((p, i) => (
                  <polygon
                    key={i}
                    points={p.map((v) => `${v.x},${v.y}`).join(" ")}
                    fill="var(--success)"
                    fillOpacity=".2"
                    stroke="var(--success)"
                    strokeWidth="2"
                  />
                ))}
                {drawing && (
                  <g>
                    <polyline
                      points={vertices.map((v) => `${v.x},${v.y}`).join(" ")}
                      fill="var(--success)"
                      fillOpacity=".15"
                      stroke="var(--success)"
                      strokeWidth="2"
                    />
                    {vertices.map((p, i) => (
                      <circle
                        key={i}
                        cx={p.x}
                        cy={p.y}
                        r="5"
                        fill="var(--success)"
                        stroke="var(--card)"
                        strokeWidth="2"
                      />
                    ))}
                  </g>
                )}
                {visibleHubs.map((h) => {
                  const i = hubs.indexOf(h) + 1;
                  const color =
                    h.polo === "araucaria"
                      ? "var(--primary)"
                      : h.polo === "sul"
                        ? "var(--info)"
                        : "var(--media)";
                  return (
                    <g
                      key={h.id}
                      role="button"
                      aria-label={`Hub ${h.name}`}
                      tabIndex={0}
                      className="map-marker"
                      transform={`translate(${h.x} ${h.y})`}
                      onClick={(e) => {
                        if (!drawing) {
                          e.stopPropagation();
                          setSelectedHub(h.id);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") setSelectedHub(h.id);
                      }}
                    >
                      <circle r="14" fill={color} stroke="var(--card)" strokeWidth="2" />
                      <text
                        textAnchor="middle"
                        y="3.5"
                        fill="var(--primary-foreground)"
                        fontSize="10"
                        fontWeight="700"
                      >
                        {i}
                      </text>
                    </g>
                  );
                })}
                {(layer === "Todos" || layer === "TVs") &&
                  visibleHubs.map((h) => {
                    const tv = tvs.find((t) => t.hubId === h.id);
                    return (
                      <g key={h.id} transform={`translate(${h.x + 18} ${h.y + 17})`}>
                        <rect
                          x="-7"
                          y="-6"
                          width="14"
                          height="12"
                          rx="3"
                          fill={tv?.online ? "var(--media)" : "var(--destructive)"}
                        />
                        <Monitor
                          x="-5"
                          y="-5"
                          width="10"
                          height="10"
                          color="var(--primary-foreground)"
                        />
                      </g>
                    );
                  })}
                {agents
                  .filter(
                    (a) =>
                      !hideAgents &&
                      (!agentIds || agentIds.includes(a.id)) &&
                      matchesPolo(a.hubId, polo, hubs) &&
                      (layer === "Todos" ||
                        layer === (a.role === "Motoboy" ? "Motoboys" : "Promotores")),
                  )
                  .map((a) => (
                    <g
                      key={a.id}
                      role="button"
                      aria-label={`Localizar ${a.name}`}
                      tabIndex={0}
                      className={`map-marker ${live ? "live-marker" : ""}`}
                      transform={`translate(${live ? livePosition(a, trackingTick).x : a.x} ${live ? livePosition(a, trackingTick).y : a.y})`}
                      onClick={(e) => {
                        if (!drawing) {
                          e.stopPropagation();
                          consultLocation(a.id);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          consultLocation(a.id);
                        }
                      }}
                    >
                      <circle
                        r={selectedAgent === a.id ? 20 : 15}
                        fill={a.role === "Motoboy" ? "var(--info)" : "var(--success)"}
                        fillOpacity=".15"
                      />
                      <circle
                        r="10"
                        fill={a.role === "Motoboy" ? "var(--info)" : "var(--success)"}
                        stroke="var(--card)"
                        strokeWidth="2"
                      />
                      {a.role === "Motoboy" ? (
                        <Bike
                          x="-6"
                          y="-6"
                          width="12"
                          height="12"
                          color="var(--primary-foreground)"
                        />
                      ) : (
                        <UserRound
                          x="-6"
                          y="-6"
                          width="12"
                          height="12"
                          color="var(--primary-foreground)"
                        />
                      )}
                    </g>
                  ))}
                {pins.length > 1 && (
                  <polyline
                    points={pins.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke="var(--warning)"
                    strokeWidth="3"
                    strokeDasharray="6 5"
                  />
                )}
                {pins.map((p, i) => (
                  <g key={`pin-${i}`} transform={`translate(${p.x} ${p.y})`}>
                    <circle r="11" fill="var(--warning)" stroke="var(--card)" strokeWidth="3" />
                    <text
                      textAnchor="middle"
                      dy="4"
                      fontSize="11"
                      fontWeight="700"
                      fill="var(--primary-foreground)"
                    >
                      {i + 1}
                    </text>
                  </g>
                ))}
                {planned.length > 0 && (
                  <polyline
                    points={planned.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke="var(--info)"
                    strokeWidth="4"
                    strokeDasharray="8 6"
                  />
                )}
                {track.length > 0 && (
                  <polyline
                    points={track.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />
                )}
                {planned.length > 0 && track[2] && track[3] && (
                  <path
                    d={`M${track[1]?.x ?? 0} ${track[1]?.y ?? 0} L${track[2].x} ${track[2].y} L${track[3].x} ${track[3].y}`}
                    fill="none"
                    stroke="var(--warning)"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                )}
                {track.map(
                  (p, i) =>
                    p.stopMinutes > 0 && (
                      <g
                        key={`stop-${i}`}
                        role="button"
                        aria-label={`Parada ${i + 1}: ${p.street}`}
                        tabIndex={0}
                        className="map-marker"
                        transform={`translate(${p.x} ${p.y})`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onStop?.(i);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") onStop?.(i);
                        }}
                      >
                        <circle
                          r={selectedStop === i ? 13 : 9}
                          fill="var(--card)"
                          stroke="var(--primary)"
                          strokeWidth="3"
                        />
                        <text y="3" textAnchor="middle" fontSize="9" fill="var(--primary)">
                          {i + 1}
                        </text>
                      </g>
                    ),
                )}
                {replayPosition && (
                  <g
                    aria-label="Posição do replay"
                    transform={`translate(${replayPosition.x} ${replayPosition.y})`}
                  >
                    <circle r="18" fill="var(--info)" fillOpacity=".18" />
                    <circle r="10" fill="var(--info)" stroke="var(--card)" strokeWidth="3" />
                    <Bike x="-6" y="-6" width="12" height="12" color="var(--primary-foreground)" />
                  </g>
                )}
              </svg>
            </TransformComponent>
            {!compact && (
              <>
                <div className="absolute left-4 top-4 rounded-md border bg-card px-3 py-2 text-[10px] shadow-sm">
                  {live
                    ? "Posições simuladas • Ao vivo"
                    : track.length
                      ? "Histórico demonstrativo"
                      : "Mapa esquemático • Sem GPS"}
                </div>
                <div className="absolute right-4 top-4">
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
                <div className="map-controls">
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Aumentar mapa"
                    onClick={() => zoomIn()}
                  >
                    <Plus />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Diminuir mapa"
                    onClick={() => zoomOut()}
                  >
                    <Minus />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Centralizar mapa"
                    onClick={() => resetTransform()}
                  >
                    <LocateFixed />
                  </Button>
                </div>
                <div className="map-legend">
                  <span className="flex items-center gap-1.5">
                    <Store className="size-3" />
                    {visibleHubs.length} hubs
                  </span>
                  {polos.map((p) => (
                    <span key={p.id} className="flex items-center gap-1.5">
                      <span
                        className={`size-1.5 rounded-full ${p.id === "araucaria" ? "bg-primary" : p.id === "sul" ? "bg-info" : "bg-media"}`}
                      />
                      {p.id === "sul" ? "Sul / FRG" : p.name}
                    </span>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </TransformWrapper>
      {live && <TrackingCard />}
    </div>
  );
}
