import { describe, expect, it } from "vitest";
import {
  isValidPairingPin,
  isExpiredLicense,
  changeLeaflets,
} from "@/components/rotamidia/demo-rules";
import { nextDeliveryStatus } from "@/components/rotamidia/demo-data";
describe("Demonstração RotaMídia", () => {
  it("requires six numeric PIN digits for pairing", () => {
    expect(isValidPairingPin("482691")).toBe(true);
    expect(isValidPairingPin("48269")).toBe(false);
    expect(isValidPairingPin("4826917")).toBe(false);
    expect(isValidPairingPin("48269A")).toBe(false);
  });
  it("flags expired CNH against the demonstration date", () => {
    expect(isExpiredLicense("18/11/2025")).toBe(true);
    expect(isExpiredLicense("12/10/2026")).toBe(true);
    expect(isExpiredLicense("20/08/2027")).toBe(false);
    expect(isExpiredLicense("26/11/2026")).toBe(false);
    expect(isExpiredLicense("Não se aplica")).toBe(false);
  });
  it("moves a collected delivery to delivery in progress", () => {
    expect(nextDeliveryStatus("Em coleta")).toBe("Em entrega");
  });
  it("moves a delivered order to completed", () => {
    expect(nextDeliveryStatus("Em entrega")).toBe("Concluído");
    expect(nextDeliveryStatus("Concluído")).toBe("Concluído");
  });
  it("keeps leaflet counters nonnegative", () => {
    expect(changeLeaflets(250, 50)).toBe(300);
    expect(changeLeaflets(20, -50)).toBe(0);
  });
});
