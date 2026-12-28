import { beforeEach, describe, expect, it } from "vitest";
import { consommerSaut, refletStore } from "./reflet-store";

describe("consommerSaut : le monde saute a sa face au passage du miroir", () => {
  beforeEach(() => {
    refletStore.sauter = null;
  });

  it("sans passage, la part de reflet glisse", () => {
    expect(consommerSaut("light")).toBe(false);
  });

  it("tant que la scene n'a pas pris la face du passage, le saut attend", () => {
    refletStore.sauter = "light";
    expect(consommerSaut("dark")).toBe(false);
    expect(refletStore.sauter).toBe("light");
  });

  it("le saut se fait une fois, a la premiere image dans la bonne face", () => {
    refletStore.sauter = "light";
    expect(consommerSaut("light")).toBe(true);
    expect(consommerSaut("light")).toBe(false);
  });
});
