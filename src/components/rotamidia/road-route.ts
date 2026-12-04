import { useEffect, useState } from "react";
import { estimateTrip, project, unproject, type MapPoint } from "./network-data";

export type RoadRoute = { line: MapPoint[]; km: number; minutes: number; byRoad: boolean };
const cache = new Map<string, RoadRoute>();
const keyOf = (a: MapPoint, b: MapPoint) => [a.x, a.y, b.x, b.y].map((n) => n.toFixed(2)).join(",");

/** Linha reta com estimativa, usada até o trajeto por ruas chegar (ou se ele falhar). */
export function straightRoute(from: MapPoint, to: MapPoint): RoadRoute {
  return { line: [from, to], ...estimateTrip(from, to), byRoad: false };
}
/** Trajeto, distância e tempo pelas ruas entre dois pontos da operação. */
export function useRoadRoute(from?: MapPoint, to?: MapPoint) {
  const key = from && to ? keyOf(from, to) : "";
  const [route, setRoute] = useState<RoadRoute>();
  useEffect(() => {
    if (!from || !to) {
      setRoute(undefined);
      return;
    }
    const cached = cache.get(key);
    setRoute(cached ?? straightRoute(from, to));
    if (cached) return;
    let active = true;
    const [aLat, aLng] = unproject(from);
    const [bLat, bLng] = unproject(to);
    fetch(
      `https://router.project-osrm.org/route/v1/driving/${aLng},${aLat};${bLng},${bLat}?overview=full&geometries=geojson`,
    )
      .then((r) => r.json())
      .then(
        (data: {
          routes?: { distance: number; duration: number; geometry: { coordinates: number[][] } }[];
        }) => {
          const found = data.routes?.[0];
          if (!found) return;
          const result: RoadRoute = {
            line: found.geometry.coordinates.map((c) => project(c[1] ?? 0, c[0] ?? 0)),
            km: found.distance / 1000,
            minutes: Math.round(found.duration / 60),
            byRoad: true,
          };
          cache.set(key, result);
          if (active) setRoute(result);
        },
      )
      .catch(() => undefined);
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return route;
}
