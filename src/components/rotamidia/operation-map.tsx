import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";
import type { MapPoint } from "./network-data";
import type { TrackPoint } from "./tracking-data";
import { TrackingCard } from "./tracking-card";

export type OperationMapProps = {
  /** Mostra o trajeto do pedido selecionado. */
  route?: boolean;
  orderId?: number;
  /** Mostra todas as cercas do polo. */
  fence?: boolean;
  /** Mostra e enquadra apenas estas cercas. */
  fenceIds?: string[];
  compact?: boolean;
  drawing?: boolean;
  onDraw?: (x: number, y: number) => void;
  vertices?: MapPoint[];
  live?: boolean;
  agentIds?: number[];
  track?: TrackPoint[];
  planned?: MapPoint[];
  replayPosition?: MapPoint;
  hideAgents?: boolean;
  selectedStop?: number;
  onStop?: (index: number) => void;
  pins?: MapPoint[];
};
// O mapa de ruas só existe no navegador, por isso é carregado depois da página.
const StreetMap = lazy(() => import("./leaflet-map"));

export function OperationMap(props: OperationMapProps) {
  const loading = <div className="map-loading">Carregando mapa…</div>;
  return (
    <div className={`map-surface ${props.drawing ? "map-drawing" : ""}`}>
      <ClientOnly fallback={loading}>
        <Suspense fallback={loading}>
          <StreetMap {...props} />
        </Suspense>
      </ClientOnly>
      {props.live && <TrackingCard />}
    </div>
  );
}
