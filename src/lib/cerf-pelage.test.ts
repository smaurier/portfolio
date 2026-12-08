import { MeshBasicMaterial, MeshStandardMaterial } from "three";
import { describe, expect, it } from "vitest";
import { poserPelage } from "./cerf-pelage";

describe("le cerf porte un pelage, pas du metal", () => {
  it("ramene a 0 la metallicite heritee du modele (0,4)", () => {
    const corps = new MeshStandardMaterial({ metalness: 0.4, roughness: 0.415 });
    poserPelage([corps]);
    expect(corps.metalness).toBe(0);
    expect(corps.roughness).toBeCloseTo(0.415, 5);
  });

  it("laisse les materiaux sans metallicite tels quels", () => {
    const plat = new MeshBasicMaterial();
    expect(() => poserPelage([plat])).not.toThrow();
  });
});
