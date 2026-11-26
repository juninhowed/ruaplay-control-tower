import type { Agent } from "./demo-data";
import { getHub } from "./network-data";

export const defaultTrackingSettings = {
  movingSeconds: 5,
  stoppedSeconds: 30,
  promoterSeconds: 30,
  noSignalMinutes: 3,
  speedLimit: 60,
  retentionDays: 90,
  lowBattery: true,
  noSignal: true,
  outsideFence: true,
  speeding: true,
  fakeGPS: true,
  shiftOnly: true,
};
export type TrackingSettings = typeof defaultTrackingSettings;
export type TrackPoint = {
  x: number;
  y: number;
  minute: number;
  speed: number;
  street: string;
  stopMinutes: number;
};
export function isLowBattery(battery: number) {
  return battery < 15;
}
export function outsideFenceAlert(outsideReadings: number, requiredReadings: number) {
  return outsideReadings >= requiredReadings;
}
export function canTrack(consented: boolean, active: boolean, paused: boolean) {
  return consented && active && !paused;
}
export function pendingAfterConnection(online: boolean, pending: number) {
  return online ? 0 : pending;
}
export function gpsInterval(role: Agent["role"], moving: boolean, settings: TrackingSettings) {
  return role === "Promotor"
    ? settings.promoterSeconds
    : moving
      ? settings.movingSeconds
      : settings.stoppedSeconds;
}
export function replayStep(progress: number, speed: number) {
  return Math.min(100, progress + speed);
}
export function livePosition(agent: Agent, tick: number) {
  if (agent.status === "Offline" || agent.status === "Em pausa" || agent.id === 3)
    return { x: agent.x, y: agent.y };
  const phase = Math.floor(tick / 4) * 0.35 + agent.id;
  return {
    x: agent.x + Math.sin(phase) * (agent.role === "Motoboy" ? 26 : 7),
    y: agent.y + Math.cos(phase) * (agent.role === "Motoboy" ? 8 : 5),
  };
}
export function telemetry(agent: Agent, tick: number) {
  const moving = agent.status === "Em rota";
  return {
    ...livePosition(agent, tick),
    battery: agent.id === 4 ? 12 : 84 - agent.id * 7,
    gps: agent.id === 3 ? "Fraco" : "Bom",
    speed: moving && agent.id !== 3 ? 26 + (Math.floor(tick / 4) % 8) : 0,
    age:
      agent.status === "Offline"
        ? 840 + tick
        : agent.id === 3
          ? 180 + tick
          : agent.status === "Em pausa"
            ? 65 + tick
            : tick % 4,
  };
}
export function historyFor(agent: Agent, date: string): TrackPoint[] {
  const hub = getHub(agent.hubId);
  const x = hub?.x ?? agent.x;
  const y = hub?.y ?? agent.y;
  const variation = Number(date.slice(-2)) % 3;
  const scale = agent.role === "Motoboy" ? 1 : 0.24;
  const street = hub?.address ?? "Av. Dr. Vítor do Amaral";
  return [
    { x, y, minute: 480, speed: 0, street, stopMinutes: 8 },
    {
      x: x + 50 * scale,
      y,
      minute: 490,
      speed: 28,
      street: `Acesso • ${hub?.name ?? "Centro"}`,
      stopMinutes: 0,
    },
    {
      x: x + 50 * scale,
      y: y - (36 + variation * 5) * scale,
      minute: 500,
      speed: 35,
      street: "Cruzamento de apoio • trajeto ilustrativo",
      stopMinutes: 12,
    },
    {
      x: x + 104 * scale,
      y: y - 36 * scale,
      minute: 522,
      speed: 42,
      street: "Corredor de reposição",
      stopMinutes: 0,
    },
    {
      x: x + 104 * scale,
      y: y + 36 * scale,
      minute: 535,
      speed: 47,
      street: "Parada de entrega • Mercadão",
      stopMinutes: 18,
    },
    {
      x: x + 55 * scale,
      y: y + 36 * scale,
      minute: 561,
      speed: 30,
      street: "Retorno ao hub de apoio",
      stopMinutes: 0,
    },
    { x, y, minute: 575, speed: 0, street, stopMinutes: 5 },
  ].map((p) => ({ ...p, speed: agent.role === "Promotor" ? Math.min(p.speed, 5) : p.speed }));
}
export function summarizeTrack(points: TrackPoint[]) {
  const km = points.reduce((sum, p, i) => {
    const prev = points[i - 1];
    return sum + (prev ? Math.hypot(p.x - prev.x, p.y - prev.y) * 0.025 : 0);
  }, 0);
  const stopped = points.reduce((sum, p) => sum + p.stopMinutes, 0);
  const duration = (points.at(-1)?.minute ?? 0) - (points[0]?.minute ?? 0);
  return {
    km,
    stopped,
    moving: Math.max(0, duration - stopped),
    stops: points.filter((p) => p.stopMinutes > 0).length,
    maxSpeed: Math.max(0, ...points.map((p) => p.speed)),
  };
}
export function positionAt(points: TrackPoint[], progress: number) {
  const segment = (Math.max(0, Math.min(100, progress)) / 100) * Math.max(0, points.length - 1);
  const a = points[Math.floor(segment)];
  if (!a) return { x: 0, y: 0, minute: 0 };
  const b = points[Math.min(points.length - 1, Math.floor(segment) + 1)] ?? a;
  const fraction = segment % 1;
  return {
    x: a.x + (b.x - a.x) * fraction,
    y: a.y + (b.y - a.y) * fraction,
    minute: a.minute + (b.minute - a.minute) * fraction,
  };
}
export function timeLabel(minute: number) {
  return `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(Math.floor(minute % 60)).padStart(2, "0")}`;
}
