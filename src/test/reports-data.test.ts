import { describe, expect, it } from "vitest";
import {
  dailySeries,
  defaultReportFilters,
  filterReportFacts,
  groupReport,
  reportToday,
  shiftDate,
  summarize,
} from "@/components/rotamidia/reports-data";

describe("Filtros e análise compartilhada de Relatórios e BI", () => {
  it("applies period, campaign, point and agent together to every historical fact", () => {
    const rows = filterReportFacts({
      ...defaultReportFilters,
      campaign: "Conecta Sul",
      hubId: "izaac",
      agentId: "p4",
    });
    expect(rows.length).toBe(6);
    expect(
      rows.every(
        (r) =>
          r.campaign === "Conecta Sul" &&
          r.hubId === "izaac" &&
          r.promoterId === "p4" &&
          r.date >= "2026-11-20" &&
          r.date <= reportToday,
      ),
    ).toBe(true);
  });
  it("cross-filters all graphs to the clicked day", () => {
    const rows = filterReportFacts({ ...defaultReportFilters, day: "2026-11-25" });
    expect(rows.length).toBe(12);
    expect(dailySeries(rows, [], 7).map((r) => r.date)).toEqual(["2026-11-25"]);
    expect(groupReport(rows, [], "hubId").reduce((n, r) => n + r.leaflets, 0)).toBe(
      summarize(rows).leaflets,
    );
  });
  it("compares the same dimensions against the preceding nonoverlapping period", () => {
    const filters = { ...defaultReportFilters, day: "2026-11-25", hubId: "izaac" };
    const previous = filterReportFacts(filters, true);
    expect(previous.map((r) => r.date)).toEqual(["2026-11-18"]);
    expect(previous.every((r) => r.hubId === "izaac")).toBe(true);
    expect(shiftDate(reportToday, -30)).toBe("2026-10-27");
  });
  it("returns no data for incompatible campaign and point filters", () => {
    expect(
      filterReportFacts({ ...defaultReportFilters, campaign: "Conecta Sul", hubId: "araucaria" }),
    ).toEqual([]);
    expect(summarize([]).costPerLeaflet).toBe(0);
  });
  it("scopes the daily yield to the selected heatmap hour", () => {
    const base = filterReportFacts({ ...defaultReportFilters, day: "2026-11-26", hubId: "izaac" });
    const hourly = filterReportFacts({
      ...defaultReportFilters,
      day: "2026-11-26",
      hubId: "izaac",
      hour: 16,
    });
    expect(hourly[0]?.leaflets).toBe(Math.round((base[0]?.leaflets ?? 0) * 0.14));
    expect(hourly[0]?.plays).toBe(Math.round((base[0]?.plays ?? 0) * 0.14));
  });
  it("keeps route funnel stages monotonic", () => {
    const totals = summarize(filterReportFacts(defaultReportFilters));
    expect(totals.published).toBe(168);
    expect(totals.accepted).toBeLessThanOrEqual(totals.published);
    expect(totals.started).toBeLessThanOrEqual(totals.accepted);
    expect(totals.completed).toBeLessThanOrEqual(totals.started);
  });
});
