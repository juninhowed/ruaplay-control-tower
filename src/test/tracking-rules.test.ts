import { describe, expect, it } from "vitest";
import { initialAgents } from "@/components/rotamidia/demo-data";
import {
  canTrack,
  defaultTrackingSettings,
  gpsInterval,
  historyFor,
  isLowBattery,
  livePosition,
  outsideFenceAlert,
  pendingAfterConnection,
  positionAt,
  replayStep,
  summarizeTrack,
} from "@/components/rotamidia/tracking-data";

describe("Regras de localização demonstrativa", () => {
  it("alerta bateria estritamente abaixo de 15%", () => {
    expect(isLowBattery(12)).toBe(true);
    expect(isLowBattery(15)).toBe(false);
  });
  it("coleta de motoboy em movimento fica entre 5 e 10 segundos", () => {
    expect(gpsInterval("Motoboy", true, defaultTrackingSettings)).toBe(5);
    expect(gpsInterval("Motoboy", true, { ...defaultTrackingSettings, movingSeconds: 10 })).toBe(
      10,
    );
  });
  it("coleta de motoboy parado é de 30 segundos", () => {
    expect(gpsInterval("Motoboy", false, defaultTrackingSettings)).toBe(30);
  });
  it("coleta de promotor fica entre 30 e 60 segundos", () => {
    expect(gpsInterval("Promotor", true, defaultTrackingSettings)).toBe(30);
    expect(
      gpsInterval("Promotor", false, { ...defaultTrackingSettings, promoterSeconds: 60 }),
    ).toBe(60);
  });
  it("retém histórico demonstrativo por 90 dias inicialmente", () => {
    expect(defaultTrackingSettings.retentionDays).toBe(90);
  });
  it("só rastreia com consentimento durante o turno", () => {
    expect(canTrack(true, true, false)).toBe(true);
    expect(canTrack(false, true, false)).toBe(false);
    expect(canTrack(true, false, false)).toBe(false);
  });
  it("interrompe a coleta durante o intervalo", () => {
    expect(canTrack(true, true, true)).toBe(false);
  });
  it("alerta somente após leituras consecutivas configuradas", () => {
    expect(outsideFenceAlert(2, 3)).toBe(false);
    expect(outsideFenceAlert(3, 3)).toBe(true);
  });
  it("sincroniza os 12 pontos pendentes ao reconectar", () => {
    expect(pendingAfterConnection(false, 12)).toBe(12);
    expect(pendingAfterConnection(true, 12)).toBe(0);
  });
  it("replay avança a 1x, 2x e 4x sem ultrapassar o fim", () => {
    expect(replayStep(0, 1)).toBe(1);
    expect(replayStep(0, 2)).toBe(2);
    expect(replayStep(0, 4)).toBe(4);
    expect(replayStep(99, 4)).toBe(100);
  });
  it("movimenta agentes ativos e mantém pausados e offline na última posição", () => {
    const agent = initialAgents[0];
    if (!agent) throw new Error("Agente ausente");
    expect(livePosition(agent, 0)).not.toEqual(livePosition(agent, 8));
    expect(livePosition({ ...agent, status: "Em pausa" }, 8)).toEqual({ x: agent.x, y: agent.y });
    expect(livePosition({ ...agent, status: "Offline" }, 8)).toEqual({ x: agent.x, y: agent.y });
  });
  it("replay percorre do primeiro ao último ponto e resume as paradas", () => {
    const agent = initialAgents[0];
    if (!agent) throw new Error("Agente ausente");
    const points = historyFor(agent, "2026-11-26");
    expect(positionAt(points, 0).minute).toBe(480);
    expect(positionAt(points, 100).minute).toBe(575);
    const summary = summarizeTrack(points);
    expect(summary.stops).toBe(4);
    expect(summary.stopped).toBe(43);
    expect(summary.moving).toBe(52);
    expect(summary.maxSpeed).toBe(47);
  });
});
