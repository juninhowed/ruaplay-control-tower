import { useState } from "react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import {
  Bike,
  UserRound,
  Monitor,
  TriangleAlert,
  Plus,
  Minus,
  LocateFixed,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./demo-state";
export function OperationMap({
  route = false,
  fence = false,
  compact = false,
  drawing = false,
  onDraw,
  vertices = [],
  polygons = [],
}: {
  route?: boolean;
  fence?: boolean;
  compact?: boolean;
  drawing?: boolean;
  onDraw?: (x: number, y: number) => void;
  vertices?: { x: number; y: number }[];
  polygons?: { x: number; y: number }[][];
}) {
  const { agents, setSelectedAgent, selectedAgent } = useDemo();
  const [layer, setLayer] = useState("Todos");
  const layers = ["Todos", "Motoboys", "Promotores", "TVs", "Alertas"];
  return (
    <div className="map-surface">
      <TransformWrapper
        initialScale={1}
        minScale={1}
        maxScale={3}
        wheel={{ step: 0.06 }}
        limitToBounds
        centerOnInit
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <TransformComponent>
              <svg
                role="img"
                aria-label="Mapa ilustrativo das operações em São Paulo"
                className="map-svg"
                viewBox="0 0 800 430"
                preserveAspectRatio="xMidYMid slice"
                onClick={(e) => {
                  if (drawing && onDraw) {
                    const r = e.currentTarget.getBoundingClientRect();
                    onDraw(
                      ((e.clientX - r.left) * 800) / r.width,
                      ((e.clientY - r.top) * 430) / r.height,
                    );
                  }
                }}
              >
                <rect width="800" height="430" fill="var(--map)" />
                <g fill="var(--map-park)">
                  <path d="M28 50L106 44L134 88L89 105L29 91Z" />
                  <path d="M604 19L711 0L751 66L650 85Z" />
                  <path d="M596 369L730 321L799 369L782 430L624 430Z" />
                  <path d="M355 375L391 367L413 398L389 426L356 412Z" />
                  <path d="M152 242L185 232L209 265L178 285Z" />
                </g>
                <g className="map-roads" strokeWidth="5">
                  <path d="M-30 94L805 413M-30 46L825 362M-50 145L744 447M-70 200L640 466M68 -15L850 283M191 -17L826 218M345 -8L823 155M475 -8L819 100M594 -15L820 63" />
                  <path d="M133 -30L-12 354M200 -30L18 448M263 -30L83 448M326 -30L151 448M391 -30L217 448M457 -30L281 448M524 -30L348 448M590 -30L415 448M655 -30L478 448M721 -30L545 448M788 -30L611 448M846 -15L678 448" />
                </g>
                <g className="map-roads" strokeWidth="2">
                  <path d="M0 126L800 432M0 173L670 430M0 222L550 430M0 75L800 376M102 0L800 265M236 0L800 206M371 0L800 156M510 0L800 106M165 0L0 418M229 0L67 430M294 0L132 430M359 0L197 430M423 0L262 430M490 0L327 430M555 0L392 430M620 0L457 430M685 0L522 430M750 0L587 430" />
                </g>
                <path
                  d="M-10 331Q205 222 309 288T541 215T820 138"
                  fill="none"
                  stroke="var(--map-road)"
                  strokeWidth="15"
                />
                <path
                  d="M-10 331Q205 222 309 288T541 215T820 138"
                  fill="none"
                  stroke="var(--warning)"
                  strokeOpacity=".21"
                  strokeWidth="7"
                />
                <path
                  d="M750 -20Q707 90 774 154T770 289T818 438"
                  stroke="var(--map-water)"
                  fill="none"
                  strokeWidth="18"
                />
                <g className="map-neighborhood">
                  <text x="150" y="71">
                    HIGIENÓPOLIS
                  </text>
                  <text x="490" y="72">
                    REPÚBLICA
                  </text>
                  <text x="278" y="182">
                    CONSOLAÇÃO
                  </text>
                  <text x="57" y="219">
                    PINHEIROS
                  </text>
                  <text x="338" y="355">
                    BELA VISTA
                  </text>
                  <text x="527" y="392">
                    PARAÍSO
                  </text>
                  <text x="650" y="245">
                    LIBERDADE
                  </text>
                  <text x="129" y="385">
                    JARDINS
                  </text>
                </g>
                <g className="map-street">
                  <text x="326" y="262" transform="rotate(-16 326 262)">
                    Av. Paulista
                  </text>
                  <text x="433" y="166" transform="rotate(-68 433 166)">
                    Rua da Consolação
                  </text>
                  <text x="226" y="255" transform="rotate(-67 226 255)">
                    Rua Augusta
                  </text>
                  <text x="102" y="348" transform="rotate(22 102 348)">
                    Rua Oscar Freire
                  </text>
                  <text x="466" y="296" transform="rotate(22 466 296)">
                    Alameda Santos
                  </text>
                  <text x="538" y="164">
                    Av. 9 de Julho
                  </text>
                  <text x="34" y="79" fontSize="8">
                    Parque Buenos Aires
                  </text>
                  <text x="662" y="56" fontSize="8">
                    Parque da Luz
                  </text>
                  <text x="640" y="401" fontSize="8">
                    Parque da Aclimação
                  </text>
                  <text x="368" y="399" fontSize="8">
                    Trianon
                  </text>
                </g>
                <g>
                  <circle
                    cx="340"
                    cy="282"
                    r="50"
                    fill="var(--success)"
                    fillOpacity=".09"
                    stroke="var(--success)"
                    strokeOpacity=".35"
                    strokeDasharray="4 4"
                  />
                  <circle
                    cx="580"
                    cy="174"
                    r="35"
                    fill="var(--success)"
                    fillOpacity=".09"
                    stroke="var(--success)"
                    strokeOpacity=".3"
                    strokeDasharray="4 4"
                  />
                </g>
                {fence && (
                  <g
                    stroke="var(--success)"
                    strokeWidth="2"
                    fill="var(--success)"
                    fillOpacity=".18"
                  >
                    <polygon points="284,245 348,220 391,294 332,325" />
                    <polygon points="526,127 585,108 620,186 555,211" />
                  </g>
                )}
                {polygons.map((polygon, i) => (
                  <polygon
                    key={i}
                    points={polygon.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="var(--success)"
                    fillOpacity=".2"
                    stroke="var(--success)"
                    strokeWidth="2"
                  />
                ))}
                {drawing && (
                  <g>
                    <polyline
                      points={vertices.map((p) => `${p.x},${p.y}`).join(" ")}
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
                {route && (
                  <path
                    d="M235 150L219 198L345 246L325 296L455 226L580 174"
                    fill="none"
                    stroke="var(--info)"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="9 3"
                  />
                )}
                {agents
                  .filter(
                    (a) =>
                      layer === "Todos" ||
                      (layer === "Motoboys" && a.role === "Motoboy") ||
                      (layer === "Promotores" && a.role === "Promotor"),
                  )
                  .map((a) => {
                    const color = a.role === "Motoboy" ? "var(--info)" : "var(--success)";
                    return (
                      <g
                        key={a.id}
                        className="map-marker"
                        role="button"
                        aria-label={`Localizar ${a.name}`}
                        tabIndex={0}
                        transform={`translate(${a.x} ${a.y})`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAgent(a.id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") setSelectedAgent(a.id);
                        }}
                      >
                        <circle
                          r={selectedAgent === a.id ? 27 : 22}
                          fill={color}
                          fillOpacity=".14"
                        />
                        <circle r="15" fill={color} stroke="var(--card)" strokeWidth="2.5" />
                        {a.role === "Motoboy" ? (
                          <Bike
                            x="-8"
                            y="-8"
                            width="16"
                            height="16"
                            color="var(--primary-foreground)"
                          />
                        ) : (
                          <UserRound
                            x="-7"
                            y="-8"
                            width="14"
                            height="16"
                            color="var(--primary-foreground)"
                          />
                        )}
                      </g>
                    );
                  })}
                {(layer === "Todos" || layer === "TVs") &&
                  [
                    [180, 103],
                    [511, 129],
                    [389, 321],
                    [667, 271],
                  ].map(([x, y], i) => (
                    <g key={i} transform={`translate(${x} ${y})`} className="map-marker">
                      <circle r="20" fill="var(--media)" fillOpacity=".14" />
                      <rect
                        x="-13"
                        y="-13"
                        width="26"
                        height="26"
                        rx="7"
                        fill="var(--media)"
                        stroke="var(--card)"
                        strokeWidth="2"
                      />
                      <Monitor
                        x="-7"
                        y="-7"
                        width="14"
                        height="14"
                        color="var(--primary-foreground)"
                      />
                    </g>
                  ))}
                {(layer === "Todos" || layer === "Alertas") && (
                  <g transform="translate(376 258)">
                    <circle r="22" fill="var(--destructive)" fillOpacity=".14" />
                    <circle r="13" fill="var(--destructive)" stroke="var(--card)" strokeWidth="2" />
                    <TriangleAlert
                      x="-7"
                      y="-7"
                      width="14"
                      height="14"
                      color="var(--primary-foreground)"
                    />
                  </g>
                )}
              </svg>
            </TransformComponent>
            {!compact && (
              <>
                <div className="absolute left-4 top-4 flex gap-2">
                  <span className="flex items-center gap-2 rounded-md border bg-card px-3 py-2 text-[10px] shadow-sm">
                    <span className="live-dot" />
                    Atualização em tempo real
                  </span>
                </div>
                <div className="absolute right-4 top-4">
                  <div className="relative">
                    <Layers className="pointer-events-none absolute left-2.5 top-2.5 size-3.5 text-muted-foreground" />
                    <select
                      aria-label="Camadas do mapa"
                      value={layer}
                      onChange={(e) => setLayer(e.target.value)}
                      className="h-9 w-36 py-1 pl-8 text-[11px] shadow-sm"
                    >
                      {layers.map((l) => (
                        <option key={l}>{l}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="map-controls">
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Aumentar mapa"
                    title="Aumentar mapa"
                    onClick={() => zoomIn()}
                  >
                    <Plus />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Diminuir mapa"
                    title="Diminuir mapa"
                    onClick={() => zoomOut()}
                  >
                    <Minus />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Centralizar mapa"
                    title="Centralizar mapa"
                    onClick={() => resetTransform()}
                  >
                    <LocateFixed />
                  </Button>
                </div>
                <div className="map-legend">
                  <span className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-info" />
                    Motoboys
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-success" />
                    Promotores
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-media" />
                    TVs
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-destructive" />
                    Alertas
                  </span>
                </div>
              </>
            )}
          </>
        )}
      </TransformWrapper>
    </div>
  );
}
