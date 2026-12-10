import { describe, expect, it } from "vitest";
import { seuilDeLaFace, seuilNuit } from "./seuil-face";

describe("seuilDeLaFace (la ligne de seuil suit la face, L3)", () => {
  it("face sombre : la ligne de nuit quand elle existe", () => {
    expect(seuilDeLaFace("Tu entres dans le midi.", "Tu entres dans le Sud quand la lune y veille.", "dark")).toBe("Tu entres dans le Sud quand la lune y veille.");
  });
  it("face claire : la ligne du jour, toujours", () => {
    expect(seuilDeLaFace("Tu entres dans le midi.", "Tu entres dans le Sud quand la lune y veille.", "light")).toBe("Tu entres dans le midi.");
  });
  it("sans ligne de nuit, la meme ligne dans les deux faces", () => {
    expect(seuilDeLaFace("Tu reviens au foyer.", undefined, "dark")).toBe("Tu reviens au foyer.");
    expect(seuilDeLaFace("Tu reviens au foyer.", "", "dark")).toBe("Tu reviens au foyer.");
  });
});

describe("seuilNuit", () => {
  it("lit la ligne de nuit d'une direction, et rien pour les autres", () => {
    const nuits = { turquoise: "la lune" } as const;
    expect(seuilNuit<"turquoise" | "jade">(nuits, "turquoise")).toBe("la lune");
    expect(seuilNuit<"turquoise" | "jade">(nuits, "jade")).toBeUndefined();
    expect(seuilNuit<"jade">(undefined, "jade")).toBeUndefined();
  });
});
