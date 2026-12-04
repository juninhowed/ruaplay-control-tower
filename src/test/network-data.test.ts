import { describe, expect, it } from "vitest";
import {
  hubs,
  polos,
  getHub,
  createNetworkOrder,
  createPolo,
  createHub,
  matchesPolo,
  findNearestAvailableAgent,
  rankCouriers,
  dispatchProgress,
  ORDER_FLOW,
  project,
  unproject,
} from "@/components/rotamidia/network-data";
import { initialTVs, initialOrders } from "@/components/rotamidia/demo-data";

describe("Rede Mercadão dos Celulares", () => {
  it("includes all 12 supplied units, grouped 2 / 8 / 2", () => {
    expect(hubs).toHaveLength(12);
    expect(hubs.filter((h) => h.polo === "araucaria")).toHaveLength(2);
    expect(hubs.filter((h) => h.polo === "sul")).toHaveLength(8);
    expect(hubs.filter((h) => h.polo === "centro")).toHaveLength(2);
  });
  it.each([
    ["araucaria", "Av. Dr. Vítor do Amaral, 33"],
    ["capela", "R. Avestruz, 321"],
    ["fazendinha", "R. Raul Pompéia, 377"],
    ["cic", "Rua Lea Moreira de Souza Moura, 245 – Loja 01"],
    ["izaac", "R. Izaac Ferreira da Cruz, 3230"],
    ["bairro-novo", "R. São José dos Pinhais, 1244"],
    ["xapinhal", "R. Marte, 648"],
    ["osternack", "R. Eduardo Pinto da Rocha, 3664"],
    ["eucaliptos", "Av. Brasil, 1686"],
    ["santa-terezinha", "Av. Nossa Senhora Aparecida, 971"],
    ["centro", "R. Mal. Deodoro, 08"],
    ["palladium", "Av. Pres. Kennedy, 4121 – Loja 3065, Piso L3"],
  ])("preserves the supplied address of %s", (id, address) =>
    expect(getHub(id)?.address).toBe(address),
  );
  it("keeps the two Fazenda Rio Grande locations distinct", () => {
    expect(getHub("eucaliptos")?.neighborhood).toBe("Eucaliptos");
    expect(getHub("santa-terezinha")?.neighborhood).toBe("Santa Terezinha");
    expect(getHub("eucaliptos")?.city).toBe("Fazenda Rio Grande");
    expect(getHub("santa-terezinha")?.city).toBe("Fazenda Rio Grande");
  });
  it("closes street units at 20h and Palladium at 23h", () => {
    expect(hubs.filter((h) => h.id !== "palladium").map((h) => h.closing)).toEqual(
      Array(11).fill("20:00"),
    );
    expect(getHub("palladium")?.closing).toBe("23:00");
  });
  it("assigns one demonstration TV to each supplied unit", () => {
    expect(initialTVs).toHaveLength(12);
    expect(new Set(initialTVs.map((t) => t.hubId)).size).toBe(12);
    expect(initialTVs.filter((t) => matchesPolo(t.hubId, "sul"))).toHaveLength(8);
  });
  it("uses the supplied Araucária and Capela addresses in a material replenishment order", () => {
    const order = createNetworkOrder(
      123,
      "araucaria",
      "capela",
      "Reposição de panfletos",
      "A estimar",
      "A estimar",
    );
    expect(order.origin).toBe("Av. Dr. Vítor do Amaral, 33 – Centro, Araucária - PR");
    expect(order.destination).toBe("R. Avestruz, 321 – Capela Velha, Araucária - PR");
    expect(order.status).toBe("Pendente");
    expect(initialOrders.every((o) => getHub(o.originHub) && getHub(o.destinationHub))).toBe(true);
  });
  it("dispatches only the nearest online motoboy, excluding busy and offline agents", () => {
    const base = getHub("araucaria") ?? { x: 0, y: 0 };
    const at = (dx: number, dy: number) => ({ x: base.x + dx, y: base.y + dy });
    const agents = [
      { name: "Offline", role: "Motoboy", status: "Offline", ...at(0, 0) },
      { name: "Ocupado", role: "Motoboy", status: "Em rota", ...at(0, 0) },
      { name: "Promotor", role: "Promotor", status: "Online", ...at(0, 0) },
      { name: "Perto", role: "Motoboy", status: "Online", ...at(2, 1) },
      { name: "Longe", role: "Motoboy", status: "Online", ...at(200, 60) },
    ];
    expect(findNearestAvailableAgent(agents, "araucaria")?.name).toBe("Perto");
    expect(
      findNearestAvailableAgent(
        agents.filter((a) => a.status !== "Online"),
        "araucaria",
      ),
    ).toBeUndefined();
  });
  it("creates a new polo with a unique readable ID", () => {
    const polo = createPolo({ name: "Norte / Boa Vista", description: "Corredor norte" }, polos);
    expect(polo.id).toBe("norte-boa-vista");
    expect(polo.label).toBe("Polo 4 • Norte / Boa Vista");
    expect(createPolo({ name: "Norte / Boa Vista", description: "" }, [...polos, polo]).id).toBe(
      "norte-boa-vista-2",
    );
  });
  it("creates a unit in the selected polo and uses its address in dispatch orders", () => {
    const unit = createHub(
      {
        name: "Boa Vista",
        address: "R. Nicola Pellanda, 100",
        city: "Curitiba",
        neighborhood: "Boa Vista",
        polo: "centro",
        closing: "21:00",
      },
      hubs,
    );
    const network = [...hubs, unit];
    const order = createNetworkOrder(
      1047,
      "centro",
      unit.id,
      "Reposição de material",
      "A estimar",
      "A estimar",
      "Pendente",
      "Não atribuído",
      network,
    );
    expect(unit.polo).toBe("centro");
    expect(order.destination).toBe("R. Nicola Pellanda, 100 – Boa Vista, Curitiba - PR");
    expect(matchesPolo(unit.id, "centro", network)).toBe(true);
    expect(matchesPolo(unit.id, "sul", network)).toBe(false);
  });
});

describe("despacho por proximidade e andamento", () => {
  it("ranks online couriers by distance to the pickup point", () => {
    const pickup = { x: 100, y: 100 };
    const ranked = rankCouriers(
      [
        { name: "Longe", role: "Motoboy", status: "Online", x: 140, y: 100 },
        { name: "Perto", role: "Motoboy", status: "Online", x: 104, y: 103 },
        { name: "Ocupado", role: "Motoboy", status: "Em rota", x: 100, y: 100 },
        { name: "Promotor", role: "Promotor", status: "Online", x: 100, y: 100 },
      ],
      pickup,
    );
    expect(ranked.map((r) => r.agent.name)).toEqual(["Perto", "Longe"]);
    // 5 unidades de mapa = 375 m.
    expect(ranked[0]?.km).toBeCloseTo(0.375);
  });
  it("moves a dispatched order through coleta, trânsito and entregue", () => {
    expect(ORDER_FLOW).toEqual(["Pendente", "Em coleta", "Em trânsito", "Entregue"]);
    expect(dispatchProgress(0)).toBe("Em coleta");
    expect(dispatchProgress(20)).toBe("Em trânsito");
    expect(dispatchProgress(45)).toBe("Entregue");
  });
  it("converts real coordinates to the operation plane and back", () => {
    const [lat, lng] = unproject(project(-25.5802, -49.3961));
    expect(lat).toBeCloseTo(-25.5802, 4);
    expect(lng).toBeCloseTo(-49.3961, 4);
  });
});
